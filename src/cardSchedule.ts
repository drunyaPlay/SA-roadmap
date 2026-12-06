export type Grade='again'|'hard'|'good'|'easy';
export type CardReview={dueAt:string;intervalDays:number;startedAt:string;repetitions:number;skippedAt?:string};

export function readCardReview(value:string|undefined):CardReview|null{
 if(!value)return null;
 try{
  const data=JSON.parse(value);
  if(typeof data.dueAt!=='string'||!Number.isFinite(Date.parse(data.dueAt))||typeof data.intervalDays!=='number'||typeof data.startedAt!=='string'||typeof data.repetitions!=='number')return null;
  return data;
 }catch{return null}
}

export function scheduleCard(previous:CardReview|null,grade:Grade,now=new Date()):CardReview{
 const old=previous?.intervalDays||0;
 const intervalDays=grade==='again'?10/1440:grade==='hard'?Math.max(1,old*1.2):grade==='good'?Math.max(3,old*2.2):Math.max(5,old*3.2);
 return {dueAt:new Date(now.getTime()+intervalDays*86400000).toISOString(),intervalDays,startedAt:previous?.startedAt||now.toISOString(),repetitions:(previous?.repetitions||0)+1};
}

export function skipCard(previous:CardReview|null,now=new Date()):CardReview{
 return {dueAt:previous?.dueAt||now.toISOString(),intervalDays:previous?.intervalDays||0,startedAt:previous?.startedAt||now.toISOString(),repetitions:previous?.repetitions||0,skippedAt:now.toISOString()};
}
