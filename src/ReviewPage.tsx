import {useEffect,useState} from 'react';
import {flashcards} from './flashcards';
import {readCardReview,type Grade} from './cardSchedule';

type Props={done:string[];cardReview:Record<string,string>;open:(id:string)=>void;grade:(id:string,grade:Grade)=>void};

export default function ReviewPage({done,cardReview,open,grade}:Props){
 const [revealed,setRevealed]=useState(false);
 const now=Date.now();
 const unlocked=flashcards.filter(card=>done.includes(card.sectionId));
 const due=unlocked.filter(card=>{const state=readCardReview(cardReview[card.id]);return state&&Date.parse(state.dueAt)<=now});
 const startedToday=Object.values(cardReview).map(value=>readCardReview(value)).filter(state=>state&&new Date(state.startedAt).toDateString()===new Date().toDateString()).length;
 const newCards=unlocked.filter(card=>!cardReview[card.id]).slice(0,Math.max(0,5-startedToday));
 const card=due[0]||newCards[0];
 useEffect(()=>setRevealed(false),[card?.id]);
 const future=unlocked.filter(item=>{const state=readCardReview(cardReview[item.id]);return state&&Date.parse(state.dueAt)>now}).length;
 return <main className="review-page flashcard-page">
  <p className="eyebrow">ПОВТОРЕНИЕ</p><h1>Вспомнить без подсказки</h1>
  <p className="review-lead">Карточки открываются после отметки темы прочитанной. Сначала ответь мысленно, затем открой ответ и оцени, насколько легко вспомнил.</p>
  <div className="review-stats"><span>К повторению <strong>{due.length}</strong></span><span>Новые сегодня <strong>{newCards.length}</strong></span><span>Позже <strong>{future}</strong></span></div>
  {card?<section className="flashcard" key={card.id}>
   <div className="flashcard-meta"><span>{cardReview[card.id]?'ПОВТОРЕНИЕ':'НОВАЯ КАРТОЧКА'}</span><button onClick={()=>open(card.sectionId)}>Открыть тему ↗</button></div>
   <h2>{card.question}</h2>
   {revealed?<><div className="flashcard-answer"><p className="eyebrow">ОТВЕТ</p><p>{card.answer}</p></div><div className="flashcard-grades">{([['again','Не вспомнил'],['hard','С трудом'],['good','Вспомнил'],['easy','Легко']] as const).map(([value,label])=><button key={value} onClick={()=>{grade(card.id,value);setRevealed(false)}}>{label}</button>)}</div></>:<button className="flashcard-reveal" onClick={()=>setRevealed(true)}>Показать ответ</button>}
  </section>:<div className="review-empty">На сегодня карточек нет. Прочитай следующую тему или возвращайся к повторению позже.</div>}
  <p className="flashcard-note">Прогресс карты считается по прочитанным темам; повторение ведётся отдельно.</p>
 </main>;
}
