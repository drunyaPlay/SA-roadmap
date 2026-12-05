import type {Section} from './material';

type Props={due:Section[];upcoming:Section[];reviewAt:Record<string,string>;completed:number;open:(id:string)=>void};

export default function ReviewPage({due,upcoming,reviewAt,completed,open}:Props){
 return <main className="review-page">
  <p className="eyebrow">ПОВТОРЕНИЕ</p><h1>Вернуться к важному</h1>
  <p className="review-lead">Прочитанные темы появляются здесь для повторения. Формат карточек для этого раздела настроим отдельно.</p>
  <div className="review-stats"><span>Освоено <strong>{completed}</strong></span><span>Пора повторить <strong>{due.length}</strong></span></div>
  <h2>Пора повторить</h2>
  {due.length?due.map(section=><button className="review-item" key={section.id} onClick={()=>open(section.id)}><span>{section.title}</span><small>Вернуться к материалу</small><b>Открыть →</b></button>):<p className="review-empty">Пока нет тем, которые пора повторить. Отмеченные разделы появятся здесь на следующий день.</p>}
  <h2>Позже</h2>
  {upcoming.length?upcoming.map(section=><button className="review-item" key={section.id} onClick={()=>open(section.id)}><span>{section.title}</span><small>{new Date(reviewAt[section.id]).toLocaleDateString('ru-RU')}</small><b>Открыть →</b></button>):<p className="review-empty">Предстоящих повторений пока нет.</p>}
 </main>;
}
