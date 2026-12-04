import {homework} from './homework';
import type {Topic} from './catalog';
import {useEffect,useState} from 'react';
import type {CSSProperties} from 'react';
import './home.css';

type Props={topics:Topic[];progress:(name:string)=>number;mastered:number;total:number;reading:{title:string;group:string}|null;due:{title:string}|null;homeworkDone:string[];onMap:()=>void;onRead:()=>void;onReview:()=>void;onHomework:()=>void};

export default function HomePage({topics,progress,mastered,total,reading,due,homeworkDone,onMap,onRead,onReview,onHomework}:Props){
 const next=homework.flatMap(item=>item.steps.map(step=>({item,step}))).find(({step})=>!homeworkDone.includes(step.id));
 const homeworkFinished=homework.filter(item=>item.steps.every(step=>homeworkDone.includes(step.id))).length;
 const percentage=total?Math.round(mastered/total*100):0;
 const [displayPercentage,setDisplayPercentage]=useState(0);
 useEffect(()=>{
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){setDisplayPercentage(percentage);return;}
  setDisplayPercentage(0);
  let frame=0;
  const start=performance.now();
  const animate=(now:number)=>{
   const elapsed=now-start;
   const progress=Math.min(1,Math.max(0,(elapsed-1900)/900));
   setDisplayPercentage(Math.round(percentage*(1-Math.pow(1-progress,3))));
   if(progress<1)frame=requestAnimationFrame(animate);
  };
  frame=requestAnimationFrame(animate);
  return ()=>cancelAnimationFrame(frame);
 },[percentage]);
 const gaugeStyle={'--gauge-progress':percentage,'--gauge-angle':`${-90+percentage*1.8}deg`} as CSSProperties;
 return <main className="home-page">
  <div className="home-intro"><div><p className="home-kicker">ПУТЬ К УРОВНЮ SENIOR</p><h1>Systems<br/>Analyst<span className="home-senior">Senior track</span></h1><p>Продолжай с того места, где остановился. Материал, карта навыков и практика доступны отдельно.</p></div><div className="home-gauge" style={gaugeStyle} role="progressbar" aria-label="Освоение тем по тестам" aria-valuenow={mastered} aria-valuemax={total||1} aria-valuemin={0} aria-valuetext={`${mastered} из ${total} тем освоено`}><div className="home-gauge-face"><svg viewBox="0 0 240 155" aria-hidden="true"><path className="gauge-arc gauge-arc-base" d="M 26 125 A 94 94 0 0 1 214 125" pathLength="100"/><path className="gauge-arc gauge-arc-light" d="M 26 125 A 94 94 0 0 1 214 125" pathLength="100"/>{Array.from({length:21},(_,i)=>{const a=Math.PI+i*Math.PI/20;const x1=120+77*Math.cos(a),y1=125+77*Math.sin(a),x2=120+(i%5===0?91:86)*Math.cos(a),y2=125+(i%5===0?91:86)*Math.sin(a);return <line key={i} className="gauge-tick" style={{animationDelay:`${.18+i*.018}s`}} x1={x1} y1={y1} x2={x2} y2={y2}/>})}<text className="gauge-label" x="22" y="145">0</text><text className="gauge-label" x="112" y="22">50</text><text className="gauge-label" x="205" y="145">100</text><g className="gauge-needle"><line x1="120" y1="136" x2="120" y2="47"/><circle cx="120" cy="125" r="7"/></g></svg><div className="gauge-readout"><strong>{displayPercentage}<span>%</span></strong><small>{mastered} из {total} тем</small></div></div><p>ОСВОЕНО</p></div></div>
  <div className="home-grid"><section className="home-next" aria-labelledby="home-next-title"><div className="home-card-top"><span>01 / ПРОДОЛЖИТЬ</span><span className="home-status">{reading?'В процессе':'Начало пути'}</span></div><div><p className="home-overline">{reading?.group||'УЧЕБНЫЙ МАТЕРИАЛ'}</p><h2 id="home-next-title">{reading?.title||'Начать изучение'}</h2><p>{reading?'Открой последнюю тему и продолжи читать материал.':'Открой первую тему учебного материала.'}</p></div><button className="home-primary" onClick={onRead}>{reading?'Вернуться к теме':'Начать чтение'} <span aria-hidden="true">↗</span></button></section>
  <section className="home-map-card" aria-labelledby="home-map-title"><div className="home-card-top"><span>02 / КАРТА НАВЫКОВ</span><span>{topics.length} направлений</span></div><h2 id="home-map-title">Весь маршрут</h2><button className="home-map-preview" onClick={onMap} aria-label="Открыть полную интерактивную карту навыков"><span className="home-map-spine" aria-hidden="true"/>{topics.map((item,index)=><span key={item.name} className="home-map-node" style={{top:`${10+(index%4)*22}%`,left:index<4?'5%':'53%','--node-progress':`${progress(item.name)}%`} as CSSProperties}><span className="home-map-node-dot"/><span className="home-map-node-label">{item.name}</span></span>)}</button><button className="home-link" onClick={onMap}>Открыть карту <span aria-hidden="true">→</span></button></section>
  <section className="home-small-card" aria-labelledby="home-review-title"><div className="home-card-top"><span>03 / ПОВТОРЕНИЕ</span><span className="home-status">{due?'Пора повторить':'По расписанию'}</span></div><h2 id="home-review-title">{due?.title||'Закрепить изученное'}</h2><p>{due?'Вернись к теме и ответь на контрольный вопрос.':'Прочитанные темы появятся здесь, когда придёт время повторения.'}</p><button className="home-link" onClick={onReview}>К повторению <span aria-hidden="true">→</span></button></section>
  <section className="home-small-card" aria-labelledby="home-practice-title"><div className="home-card-top"><span>04 / ПРАКТИКА</span><span className="home-status">{homeworkFinished} / {homework.length} готово</span></div><h2 id="home-practice-title">{next?next.item.title:'Домашние задания'}</h2><p>{next?`Следующий шаг: ${next.step.title}.`:'Все текущие шаги отмечены. Новые задания появятся здесь отдельно от карты.'}</p><button className="home-link" onClick={onHomework}>Открыть практику <span aria-hidden="true">→</span></button></section></div>
  <p className="home-note">Карта показывает освоение по тестам. Отметки домашней работы учитываются отдельно.</p>
 </main>;
}
