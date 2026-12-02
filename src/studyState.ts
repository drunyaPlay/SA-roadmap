export type StudyState={
 version:2;
 done:string[];
 bookmarks:string[];
 notes:Record<string,string>;
 reviewAt:Record<string,string>;
 mastered:string[];
 lastId:string|null;
};
const key='sa-study-v2';
const validId=(value:unknown):value is string=>typeof value==='string'&&/^s\d{1,4}$/.test(value);
const ids=(value:unknown)=>Array.isArray(value)?[...new Set(value.filter(validId))]:[];
const strings=(value:unknown)=>Object.fromEntries(Object.entries(value&&typeof value==='object'&&!Array.isArray(value)?value:{}).filter(([id,text])=>validId(id)&&typeof text==='string'&&text.length<=100000));
export function readStudy():StudyState{
 try{
  const saved=JSON.parse(localStorage.getItem(key)||'null');
  if(saved?.version===2)return normalize(saved);
  const legacy=JSON.parse(localStorage.getItem('sa-progress')||'[]');
  return {...empty(),done:ids(legacy)};
 }catch{return empty()}
}
export const empty=():StudyState=>({version:2,done:[],bookmarks:[],notes:{},reviewAt:{},mastered:[],lastId:null});
export function normalize(value:unknown):StudyState{
 if(!value||typeof value!=='object')throw new Error('Файл не содержит данные SA Roadmap');
 const data=value as Record<string,unknown>;
 if(data.version!==2)throw new Error('Неподдерживаемая версия файла прогресса');
 return {version:2,done:ids(data.done),bookmarks:ids(data.bookmarks),notes:strings(data.notes),reviewAt:strings(data.reviewAt),mastered:ids(data.mastered),lastId:validId(data.lastId)?data.lastId:null};
}
export function mergeStudy(current:StudyState,imported:StudyState):StudyState{
 return {version:2,done:[...new Set([...current.done,...imported.done])],bookmarks:[...new Set([...current.bookmarks,...imported.bookmarks])],notes:{...imported.notes,...current.notes},reviewAt:{...imported.reviewAt,...current.reviewAt},mastered:[...new Set([...current.mastered,...imported.mastered])],lastId:current.lastId||imported.lastId};
}
export function saveStudy(state:StudyState){localStorage.setItem(key,JSON.stringify(state))}
export function exportStudy(state:StudyState){
 const payload={...state,exportedAt:new Date().toISOString()};
 const url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}));
 const anchor=document.createElement('a');anchor.href=url;anchor.download='sa-roadmap-progress.json';anchor.click();
 setTimeout(()=>URL.revokeObjectURL(url),1000);
}
export const afterDays=(days:number)=>new Date(Date.now()+days*86400000).toISOString();
