import {readFileSync,writeFileSync,rmSync} from 'node:fs';
import {spawnSync} from 'node:child_process';

const configPath='.wrangler-deploy.jsonc';
const config=JSON.parse(readFileSync('wrangler.jsonc','utf8'));
const databaseId=process.env.SA_D1_DATABASE_ID?.trim();
const teamDomain=process.env.SA_ACCESS_TEAM_DOMAIN?.trim().replace(/\/$/,'');
const audience=process.env.SA_ACCESS_AUD?.trim();
if((databaseId||teamDomain||audience)&&!(databaseId&&teamDomain&&audience))throw new Error('Для облачной синхронизации нужны SA_D1_DATABASE_ID, SA_ACCESS_TEAM_DOMAIN и SA_ACCESS_AUD');
if(databaseId){
 if(!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(databaseId))throw new Error('SA_D1_DATABASE_ID должен быть UUID базы D1');
 config.d1_databases=[{binding:'DB',database_name:'sa-roadmap-progress',database_id:databaseId,migrations_dir:'migrations'}];
}
if(teamDomain&&audience){
 const domain=new URL(teamDomain);
 if(domain.protocol!=='https:'||!domain.hostname.endsWith('.cloudflareaccess.com')||domain.pathname!=='/')throw new Error('SA_ACCESS_TEAM_DOMAIN должен быть адресом Cloudflare Access');
 config.vars={...config.vars,SA_ACCESS_TEAM_DOMAIN:teamDomain,SA_ACCESS_AUD:audience};
}
writeFileSync(configPath,JSON.stringify(config,null,2));

const run=(args)=>{
 const child=spawnSync(process.platform==='win32'?'npx.cmd':'npx',['wrangler',...args],{stdio:'inherit',shell:process.platform==='win32'});
 if(child.error)throw child.error;
 if(child.status!==0)throw new Error(`Wrangler завершился с кодом ${child.status}`);
};
try{
 if(databaseId)run(['d1','migrations','apply','DB','--remote','--config',configPath]);
 run(['deploy','--config',configPath]);
}finally{rmSync(configPath,{force:true})}
