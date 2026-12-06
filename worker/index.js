const json=(value,status=200)=>new Response(JSON.stringify(value),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store'}});
const fields=new Set(['done','bookmarks','homeworkDone','reviewAt','cardReview','cardRound','personalTemplateUrl','lastId']);
const validValue=(field,value)=>{
 if(['done','bookmarks','homeworkDone'].includes(field))return typeof value==='boolean';
 if(field==='reviewAt')return value===null||typeof value==='string'&&value.length<50&&!Number.isNaN(Date.parse(value));
 if(field==='cardReview')return value===null||typeof value==='string'&&value.length<2000;
 if(field==='cardRound')return value===null||typeof value==='string'&&value.length<20000;
 if(field==='lastId')return value===null||typeof value==='string'&&/^h\.[a-z0-9]+$/.test(value);
 if(field==='personalTemplateUrl'){
  if(value===null)return true;
  if(typeof value!=='string'||value.length>500)return false;
  try{const url=new URL(value);return url.protocol==='https:'&&url.hostname==='docs.google.com'&&/^\/document\/d\/[a-zA-Z0-9_-]{20,}\/edit$/.test(url.pathname)}catch{return false}
 }
 return false;
};
const validOp=(op)=>{
 if(!op||typeof op!=='object'||typeof op.opId!=='string'||!/^[0-9a-f-]{36}$/i.test(op.opId)||!fields.has(op.field)||!validValue(op.field,op.value))return false;
 if(op.field==='homeworkDone')return typeof op.itemId==='string'&&/^hw-[a-z0-9-]+$/.test(op.itemId)&&op.itemId.length<=100;
 if(op.field==='cardReview')return typeof op.itemId==='string'&&/^[a-z0-9-]{3,80}$/.test(op.itemId);
 if(['done','bookmarks','reviewAt'].includes(op.field))return typeof op.itemId==='string'&&/^h\.[a-z0-9]+$/.test(op.itemId)&&op.itemId.length<=100;
 return op.itemId==='';
};
const bytesToHex=bytes=>Array.from(bytes,byte=>byte.toString(16).padStart(2,'0')).join('');
const hexToBytes=hex=>Uint8Array.from(hex.match(/../g),part=>parseInt(part,16));
const base64url=bytes=>btoa(String.fromCharCode(...bytes)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const fromBase64url=text=>Uint8Array.from(atob(text.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-text.length%4)%4)),char=>char.charCodeAt(0));
const hash=async value=>bytesToHex(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))));
const randomToken=()=>base64url(crypto.getRandomValues(new Uint8Array(32)));
const signingKey=expected=>crypto.subtle.importKey('raw',hexToBytes(expected),{name:'HMAC',hash:'SHA-256'},false,['sign','verify']);
async function deviceCredential(expected){
 const nonce=randomToken();
 const signature=await crypto.subtle.sign('HMAC',await signingKey(expected),new TextEncoder().encode(nonce));
 return `sa1.${nonce}.${base64url(new Uint8Array(signature))}`;
}
async function validSyncKey(request,env){
 const key=request.headers.get('x-sa-sync-key');
 const expected=env.SA_SYNC_KEY_HASH;
 if(!key||key.length<24||key.length>256||!expected||!/^[a-f0-9]{64}$/.test(expected))return false;
 if(key.startsWith('sa1.')){
  const parts=key.split('.');
  if(parts.length!==3||!/^[-_A-Za-z0-9]{43}$/.test(parts[1])||!/^[-_A-Za-z0-9]{43}$/.test(parts[2]))return false;
  try{return await crypto.subtle.verify('HMAC',await signingKey(expected),fromBase64url(parts[2]),new TextEncoder().encode(parts[1]))}catch{return false}
 }
 const actual=hexToBytes(await hash(key)),stored=hexToBytes(expected);
 let difference=0;
 for(let i=0;i<32;i++)difference|=actual[i]^stored[i];
 return difference===0;
}

export default {
 async fetch(request,env){
  const url=new URL(request.url);
  const path=url.pathname;
  if(path.startsWith('/api/')&&!['/api/progress','/api/pair','/api/pair/redeem'].includes(path))return json({error:'Not found'},404);
  if(!path.startsWith('/api/'))return env.ASSETS.fetch(request);
  if(request.method!=='GET'&&request.method!=='POST')return json({error:'Method not allowed'},405);
  const owner='personal';
  const db=env.DB;
  if(!db)return json({error:'D1 is not configured'},503);
  if(path==='/api/pair/redeem'){
   if(request.method!=='POST')return json({error:'Method not allowed'},405);
   if(request.headers.get('origin')!==url.origin)return json({error:'Invalid origin'},403);
   if(!request.headers.get('content-type')?.startsWith('application/json'))return json({error:'JSON required'},415);
   try{
    const body=await request.text();
    if(body.length>200)return json({error:'Request too large'},413);
    const {token}=JSON.parse(body);
    if(typeof token!=='string'||!/^[-_A-Za-z0-9]{43}$/.test(token))return json({error:'Invalid code'},400);
    const now=Date.now();
    const claimed=await db.prepare('UPDATE pairing_tokens SET used_at=?1 WHERE token_hash=?2 AND used_at IS NULL AND expires_at>?1').bind(now,await hash(token)).run();
    if(claimed.meta.changes!==1)return json({error:'Code expired or already used'},410);
    return json({deviceKey:await deviceCredential(env.SA_SYNC_KEY_HASH)});
   }catch{return json({error:'Pairing unavailable'},500)}
  }
  if(!await validSyncKey(request,env))return json({error:'Sync key required'},403);
  if(path==='/api/pair'){
   if(request.method!=='POST')return json({error:'Method not allowed'},405);
   if(request.headers.get('origin')!==url.origin)return json({error:'Invalid origin'},403);
   try{
    const token=randomToken(),expiresAt=Date.now()+120000;
    await db.prepare('DELETE FROM pairing_tokens WHERE expires_at<?1 OR used_at IS NOT NULL').bind(Date.now()).run();
    await db.prepare('INSERT INTO pairing_tokens (token_hash,expires_at) VALUES (?1,?2)').bind(await hash(token),expiresAt).run();
    return json({token,expiresAt});
   }catch{return json({error:'Pairing unavailable'},500)}
  }
  try{
   if(request.method==='GET'){
    const result=await db.prepare('SELECT field,item_id,value FROM progress_events AS e WHERE owner=?1 AND seq=(SELECT MAX(seq) FROM progress_events WHERE owner=?1 AND field=e.field AND item_id=e.item_id)').bind(owner).all();
    return json({records:result.results.map(row=>({field:row.field,itemId:row.item_id,value:JSON.parse(row.value)}))});
   }
   if(request.headers.get('origin')!==url.origin)return json({error:'Invalid origin'},403);
   if(!request.headers.get('content-type')?.startsWith('application/json'))return json({error:'JSON required'},415);
   const bodyText=await request.text();
   if(bodyText.length>100000)return json({error:'Request too large'},413);
   const body=JSON.parse(bodyText);
   if(!Array.isArray(body.ops)||body.ops.length<1||body.ops.length>500||!body.ops.every(validOp))return json({error:'Invalid operations'},400);
   await db.batch(body.ops.map(op=>db.prepare('INSERT OR IGNORE INTO progress_events (owner,op_id,field,item_id,value) VALUES (?1,?2,?3,?4,?5)').bind(owner,op.opId,op.field,op.itemId,JSON.stringify(op.value))));
   return json({saved:body.ops.length});
  }catch{return json({error:'Progress storage unavailable'},500)}
 }
};
