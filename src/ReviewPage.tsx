import {useEffect,useState} from 'react';
import {flashcards} from './flashcards';
import {readCardReview,type Grade} from './cardSchedule';

type Props={done:string[];cardReview:Record<string,string>;open:(id:string)=>void;grade:(id:string,grade:Grade)=>void;skip:(id:string)=>void};

export default function ReviewPage({done,cardReview,open,grade,skip}:Props){
 const [flipped,setFlipped]=useState(false);
 const [selectedId,setSelectedId]=useState<string|null>(null);
 const now=Date.now();
 const unlocked=flashcards.filter(card=>done.includes(card.sectionId));
 const due=unlocked.filter(card=>{const state=readCardReview(cardReview[card.id]);return state&&!state.skippedAt&&Date.parse(state.dueAt)<=now});
 const unanswered=unlocked.filter(card=>{const state=readCardReview(cardReview[card.id]);return state?.skippedAt&&Date.parse(state.dueAt)<=now}).sort((a,b)=>Date.parse(readCardReview(cardReview[a.id])!.skippedAt!)-Date.parse(readCardReview(cardReview[b.id])!.skippedAt!));
 const newCards=unlocked.filter(card=>!cardReview[card.id]);
 const card=(selectedId&&[...due,...newCards,...unanswered].find(item=>item.id===selectedId))||due[0]||newCards[0]||unanswered[0];
 const nextNew=newCards.find(item=>item.id!==card?.id);
 const nextInQueue=[...due,...newCards,...unanswered].find(item=>item.id!==card?.id);
 useEffect(()=>setFlipped(false),[card?.id]);
 const showNew=()=>{if(!nextNew)return;if(card)skip(card.id);setFlipped(false);setSelectedId(nextNew.id)};
 const skipCurrent=()=>{if(!card||!nextInQueue)return;skip(card.id);setFlipped(false);setSelectedId(nextInQueue.id)};
 const rate=(value:Grade)=>{if(!card)return;grade(card.id,value);setFlipped(false);setSelectedId(null)};
 return <main className="review-page flashcard-page">
  <h1 className="flashcard-title">Anki Cards</h1>
  {card?<>
   <div className="flashcard-scene" key={card.id}>
    <div className={flipped?'flashcard-flipper is-flipped':'flashcard-flipper'}>
     <button className="flashcard-face flashcard-front" type="button" onClick={()=>setFlipped(true)} tabIndex={flipped?-1:0} aria-hidden={flipped}>
      <span className="flashcard-side">{readCardReview(cardReview[card.id])?.skippedAt?'НЕ ОТВЕТИЛ':'QUESTION'}</span><strong>{card.question}</strong><span className="flashcard-flip-hint">Показать ответ ↗</span>
     </button>
     <div className="flashcard-face flashcard-back" aria-hidden={!flipped}>
      <span className="flashcard-side">ANSWER</span><p>{card.answer}</p><button className="flashcard-source" type="button" onClick={()=>open(card.sectionId)} tabIndex={flipped?0:-1}>Открыть тему ↗</button>
     </div>
    </div>
   </div>
   {flipped&&<div className="flashcard-grades">{([['again','Не вспомнил'],['hard','С трудом'],['good','Вспомнил'],['easy','Легко']] as const).map(([value,label])=><button key={value} onClick={()=>rate(value)}>{label}</button>)}</div>}
  </>:<p className="review-empty">На сегодня карточек нет.</p>}
  <div className="flashcard-actions"><button className="flashcard-skip" type="button" onClick={skipCurrent} disabled={!nextInQueue}>Пропустить</button><button className="flashcard-next" type="button" onClick={showNew} disabled={!nextNew}>Новая карточка <span aria-hidden="true">→</span></button></div>
 </main>;
}
