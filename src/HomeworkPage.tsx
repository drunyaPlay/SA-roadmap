import {useEffect,useState} from 'react';
import {documentUrl,homework,TEMPLATE_URL} from './homework';
import './homework.css';

type Props={personalUrl:string|null;done:string[];onSave:(url:string|null)=>void;onToggle:(stepId:string)=>void};

export function HomeworkSummary({done,onOpen}:{done:string[];onOpen:()=>void}){
 const finished=homework.filter(item=>item.steps.every(step=>done.includes(step.id))).length;
 return <section className="map-homework" aria-label="Домашние задания"><div><span className="homework-kicker">ПРАКТИКА</span><strong>Домашние задания</strong><small>{finished} из {homework.length} завершено · отдельно от карты навыков</small></div><div className="map-homework-actions"><a href={TEMPLATE_URL} target="_blank" rel="noopener noreferrer">Шаблон ↗</a><button onClick={onOpen}>Задания <span aria-hidden="true">↗</span></button></div></section>;
}

export default function HomeworkPage({personalUrl,done,onSave,onToggle}:Props){
 const [draft,setDraft]=useState(personalUrl||'');
 const [error,setError]=useState('');
 useEffect(()=>setDraft(personalUrl||''),[personalUrl]);
 const finished=homework.filter(item=>item.steps.every(step=>done.includes(step.id))).length;
 const totalSteps=homework.reduce((sum,item)=>sum+item.steps.length,0);
 const completedSteps=homework.reduce((sum,item)=>sum+item.steps.filter(step=>done.includes(step.id)).length,0);
 const save=()=>{
  if(!draft.trim()){onSave(null);setError('');return}
  const url=documentUrl(draft);
  if(!url){setError('Вставь ссылку на свою копию Google Документа.');return}
  if(url===documentUrl(TEMPLATE_URL)){setError('Это исходный шаблон. Сначала создай свою копию и вставь ссылку на неё.');return}
  onSave(url);setError('');
 };
 return <main className="homework-page"><header className="homework-header"><p className="homework-kicker">SA ROADMAP / ПРАКТИКА</p><h1>Домашние задания</h1><p>Здесь собраны задания, которые ты добавляешь по мере обучения. Их выполнение учитывается отдельно от чтения и тестов.</p><div className="homework-overall"><strong>{finished} / {homework.length}</strong><span>заданий завершено</span><div className="homework-meter"><i style={{width:totalSteps?completedSteps/totalSteps*100+'%':'0%'}}/></div><small>{completedSteps} из {totalSteps} шагов выполнено</small></div></header>
 <section className="homework-docs" aria-label="Документы для домашней работы"><div><span className="homework-kicker">ИСХОДНИК</span><h2>Шаблон оформления</h2><p>Открой образец и сделай собственную копию для ответов.</p><div className="homework-actions"><a href={TEMPLATE_URL} target="_blank" rel="noopener noreferrer">Открыть шаблон ↗</a><a href={TEMPLATE_URL.replace(/\/edit.*/, '/copy')} target="_blank" rel="noopener noreferrer">Создать копию ↗</a></div></div><div><span className="homework-kicker">МОЙ ДОКУМЕНТ</span><h2>{personalUrl?'Копия привязана':'Привязать свою копию'}</h2><p>Вставь ссылку на Google Документ, в котором выполняешь задания.</p><div className="homework-connect"><input type="url" value={draft} onChange={event=>{setDraft(event.target.value);setError('')}} placeholder="https://docs.google.com/document/d/…" aria-label="Ссылка на мою копию шаблона" aria-invalid={Boolean(error)}/><button onClick={save}>{personalUrl?'Обновить':'Привязать'}</button></div>{error&&<p className="homework-error" role="alert">{error}</p>}{personalUrl&&<div className="homework-connected"><a href={personalUrl} target="_blank" rel="noopener noreferrer">Открыть мою копию ↗</a><button onClick={()=>{onSave(null);setDraft('')}}>Отвязать</button></div>}</div></section>
 <div className="homework-list-heading"><div><span className="homework-kicker">МОИ ЗАДАНИЯ</span><h2>Практика по шагам</h2></div><span>{homework.length} заданий</span></div>
 {homework.map((item,index)=>{const completed=item.steps.filter(step=>done.includes(step.id)).length;const status=completed===item.steps.length?'Готово':completed?'В работе':'Не начато';return <article className="homework-item" key={item.id}><div className="homework-item-head"><span className="homework-index">{String(index+1).padStart(2,'0')}</span><div><h3>{item.title}</h3><p>{item.description}</p></div><span className="homework-status" data-status={status}>{status}</span></div><div className="homework-steps">{item.steps.map(step=><div className="homework-step" key={step.id}><label><input type="checkbox" checked={done.includes(step.id)} onChange={()=>onToggle(step.id)}/><span><strong>{step.title}</strong><small>{step.detail}</small></span></label>{step.url&&<a href={step.url} target="_blank" rel="noopener noreferrer">{step.action||'Открыть'} ↗</a>}</div>)}</div><div className="homework-item-foot"><span>{completed} / {item.steps.length} шагов</span>{personalUrl?<a href={personalUrl} target="_blank" rel="noopener noreferrer">Работать в моей копии ↗</a>:<span>Привяжи копию шаблона для оформления ответов</span>}</div></article>})}
 <p className="homework-privacy">Отметки выполнения сохраняются в этом браузере и входят в экспорт прогресса. Сайт не читает содержимое твоего Google Документа.</p></main>;
}
