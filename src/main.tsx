import {useEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';
import MindMap from './MindMap';
import './styles.css';

type Topic={name:string;keys:string[];children?:Topic[]};
type Section={id:string;title:string;html:string;topic:string;topics:string[];legacyIds:string[]};
const topics:Topic[]=[
 {name:'Работа над проектом',keys:['системный аналитик','методолог','agile','scrum','kanban','сбор требований','стейкхолдер'],children:[{name:'Методологии разработки',keys:['методолог','agile','scrum','kanban','водопад'],children:[{name:'Agile и Scrum',keys:['agile','scrum']},{name:'Kanban',keys:['kanban']},{name:'Waterfall',keys:['водопад','каскадная модель']}]},{name:'Сбор требований',keys:['сбор требований','стейкхолдер','выявление требований'],children:[{name:'Стейкхолдеры',keys:['стейкхолдер']},{name:'Выявление требований',keys:['выявление требований','процесс сбора требований']},{name:'Качество требований',keys:['критерии качества требований','согласование и утверждение']}]}]},
 {name:'Моделирование',keys:['uml','bpmn','erd','диаграмм','бизнес-процесс'],children:[{name:'UML',keys:['uml','диаграмма'],children:[{name:'Последовательности',keys:['диаграмма последовательности']},{name:'Состояния и действия',keys:['диаграмма состояний','диаграмма деятельности']}]},{name:'BPMN',keys:['bpmn','бизнес-процесс'],children:[{name:'Элементы BPMN',keys:['элементы bpmn']}]},{name:'ERD и модели данных',keys:['erd','модели данных'],children:[{name:'Проектирование ERD',keys:['пример проектирования erd','erd']},{name:'Типы данных',keys:['типы данных и пример']}]}]},
 {name:'Работа с требованиями',keys:['функциональные требования','нефункциональные требования','user story','use case','артефакты'],children:[{name:'ФТ и НФТ',keys:['функциональные требования','нефункциональные требования','фт и нфт'],children:[{name:'Функциональные требования',keys:['функциональные требования','фт (']},{name:'Нефункциональные требования',keys:['нефункциональные требования','нфт (']}]},{name:'User Story и Use Case',keys:['user story','use case','invest','критерии приемки'],children:[{name:'User Story',keys:['user story','invest']},{name:'Use Case',keys:['use case','актор','границы системы']},{name:'Критерии приёмки',keys:['критерии приемки','acceptance criteria']}]}]},
 {name:'Интеграции систем',keys:['интеграц','rest','soap','grpc','graphql','api','брокер','kafka','http'],children:[{name:'API, REST и SOAP',keys:['api','rest','soap','http','swagger'],children:[{name:'HTTP',keys:['http','идемпотентность','коды http']},{name:'REST',keys:['rest','query params','path params']},{name:'SOAP',keys:['soap']},{name:'OpenAPI',keys:['swagger','openapi','документирование api']}]},{name:'Обмен сообщениями',keys:['брокер','очеред','kafka','доставк'],children:[{name:'Брокеры сообщений',keys:['брокер','очередь сообщений']},{name:'Kafka',keys:['kafka']},{name:'Гарантии доставки',keys:['гарантия доставки','pull и push']}]}]},
 {name:'Базы данных',keys:['sql','баз данных','бд','транзакц','нормализац','реляцион','join','where','group by','mongodb','redis'],children:[{name:'SQL',keys:['sql','select','where','join','group by','having'],children:[{name:'SELECT и фильтрация',keys:['select','where','having']},{name:'JOIN',keys:['join']},{name:'Группировка и агрегаты',keys:['group by','агрегатные функции']}]},{name:'Теория БД',keys:['баз данных','бд','транзакц','нормализац','реляцион','mongodb','redis'],children:[{name:'Реляционные БД',keys:['реляцион','виды связей','ограничения']},{name:'Нереляционные БД',keys:['нереляцион','mongodb','redis']},{name:'Модели данных',keys:['модели данных','erd','концептуальн','логическ','физическ']},{name:'Транзакции и нормализация',keys:['транзакц','нормализац','нормальн','денормализац']},{name:'Масштабирование БД',keys:['репликац','шардирован','партиционирован','индексы']}]}]},
 {name:'Архитектура',keys:['архитектур','монолит','микросервис','soa','оркестрац','хореограф','масштабирован'],children:[{name:'Монолит и микросервисы',keys:['монолит','микросервис','soa','serverless'],children:[{name:'Монолит',keys:['монолит']},{name:'Микросервисы',keys:['микросервис','msa']},{name:'SOA',keys:['soa','service-oriented']},{name:'Оркестрация и хореография',keys:['оркестрация','хореография']}]},{name:'Масштабирование',keys:['масштабирован','репликац','шардирован'],children:[{name:'Отказоустойчивость',keys:['отказоустойчив','балансировка нагрузки','вопросы про масштабирование']},{name:'Репликация и шардинг',keys:['репликац','шардирован','шардирование']}]}]},
 {name:'UX/UI',keys:['wireframe','mockup','макет','прототип','ux','ui']},
 {name:'Собеседование',keys:['собеседован','вопросы','повторение']}
];
const flat=topics.flatMap(t=>[t,...(t.children||[]).flatMap(c=>[c,...(c.children||[])])]);
function match(title:string){
 const s=title.toLowerCase();let best=topics[0].name,depth=-1,weight=0;
 const visit=(node:Topic,level:number)=>{for(const key of node.keys)if(s.includes(key)&&(level>depth||(level===depth&&key.length>=weight))){best=node.name;depth=level;weight=key.length}node.children?.forEach(child=>visit(child,level+1))};
 topics.forEach(node=>visit(node,0));return best;
}
function App(){
 const [sections,setSections]=useState<Section[]>([]),[done,setDone]=useState<string[]>(()=>{try{return JSON.parse(localStorage.getItem('sa-progress')||'[]')}catch{return []}});
 const [view,setView]=useState<'map'|'reader'>('map'),[topic,setTopic]=useState('Все разделы'),[index,setIndex]=useState(0),[search,setSearch]=useState(''),[dark,setDark]=useState(()=>localStorage.getItem('sa-theme')==='dark');
 useEffect(()=>{fetch('/materials/content.html').then(r=>r.text()).then(html=>{
  const doc=new DOMParser().parseFromString('<main>'+html+'</main>','text/html');
  doc.querySelectorAll('img').forEach(img=>{const src=img.getAttribute('src');if(src?.startsWith('./'))img.src='/materials/'+src.slice(2);img.loading='lazy'});
  doc.querySelectorAll('a[href^="http"]').forEach(a=>{a.setAttribute('target','_blank');a.setAttribute('rel','noopener noreferrer')});
  doc.querySelectorAll('p').forEach(p=>{const text=p.textContent?.trim()||'';if(!text&&p.querySelectorAll('img').length===0)p.remove();else if(/^(важно|пример|определение|запомни|итог|ответ)\s*[:：]/i.test(text))p.classList.add('note-paragraph')});
  doc.querySelectorAll('table').forEach(table=>{
   const first=table.querySelector('tr');first?.querySelectorAll('td').forEach(td=>{const th=doc.createElement('th');th.scope='col';th.innerHTML=td.innerHTML;td.replaceWith(th)});
   const wrap=doc.createElement('div');wrap.className='table-scroll';wrap.tabIndex=0;wrap.setAttribute('role','region');wrap.setAttribute('aria-label','Таблица с горизонтальной прокруткой');table.replaceWith(wrap);wrap.append(table);
  });
  const nodes=Array.from(doc.querySelectorAll('main h1,main h2,main h3,main h4'));
  const groups:Section[]=[];let chapter:Section|null=null;
  nodes.forEach((h,i)=>{
   const title=(h.textContent||'').replace(/[💡😀😃😄]/g,'').trim();let body='',n=h.nextSibling;
   while(n&&!(n.nodeType===1&&/^H[1-4]$/.test((n as Element).tagName))){body+=(n as Element).outerHTML||n.textContent||'';n=n.nextSibling}
   if((h.tagName==='H1'||h.tagName==='H2')&&title){if(chapter)groups.push(chapter);chapter={id:'s'+i,title,html:body,topic:match(title),topics:[match(title)],legacyIds:['s'+i]}}
   else if(chapter){chapter.legacyIds.push('s'+i);if(title)chapter.topics.push(match(title));chapter.html+=(title?'<h3>'+title+'</h3>':'')+body}
  });
  if(chapter)groups.push(chapter);
  setSections(groups);
  setDone(previous=>{const migrated=groups.filter(g=>g.legacyIds.length>1&&g.legacyIds.every(id=>previous.includes(id))).map(g=>g.id);return [...new Set([...previous,...migrated])]});
 }).catch(()=>{})},[]);
 useEffect(()=>localStorage.setItem('sa-progress',JSON.stringify(done)),[done]);
 useEffect(()=>{document.documentElement.dataset.theme=dark?'dark':'light';localStorage.setItem('sa-theme',dark?'dark':'light')},[dark]);
 const belongs=(s:Section,t:string)=>{if(t==='Все разделы')return true;const node=flat.find(x=>x.name===t);const names=[t,...(node?.children||[]).flatMap(c=>[c.name,...(c.children||[]).map(g=>g.name)])];return s.topics.some(name=>names.includes(name))};
 const scoped=sections.filter(s=>belongs(s,topic));const visible=scoped.filter(s=>!search||s.title.toLowerCase().includes(search.toLowerCase())||new DOMParser().parseFromString(s.html,'text/html').body.textContent?.toLowerCase().includes(search.toLowerCase()));const current=visible[Math.min(index,visible.length-1)];
 const progress=(t:string)=>{const a=sections.filter(s=>belongs(s,t));return a.length?Math.round(a.filter(s=>done.includes(s.id)).length/a.length*100):0};
 const open=(t:string)=>{setTopic(t);setSearch('');setIndex(0);setView('reader');window.scrollTo(0,0)};
 const move=(i:number)=>{setIndex(i);window.scrollTo(0,0)};
 if(view==='map')return <><header className="top"><div className="brand"><b>SA</b> Roadmap</div><nav aria-label="Режим"><button className="selected">Карта</button><button onClick={()=>open('Все разделы')}>Чтение</button></nav><button className="theme" onClick={()=>setDark(!dark)} aria-label={dark?'Светлая тема':'Тёмная тема'}>{dark?'☀':'☾'}</button></header><MindMap topics={topics} progress={progress} count={name=>sections.filter(s=>belongs(s,name)).length} open={open} completed={sections.filter(s=>done.includes(s.id)).length} total={sections.length} dark={dark}/></>;
 return <><header className="top"><div className="brand"><b>SA</b> Roadmap</div><nav aria-label="Режим"><button onClick={()=>setView('map')}>Карта</button><button className="selected" onClick={()=>open('Все разделы')}>Чтение</button></nav><button className="theme" onClick={()=>setDark(!dark)} aria-label={dark?'Светлая тема':'Тёмная тема'}>{dark?'☀':'☾'}</button></header>
 <main className="reader"><aside><button className="back" onClick={()=>setView('map')}>← К карте</button><label className="search"><span>⌕</span><input aria-label="Поиск по материалу" placeholder="Поиск по материалу" value={search} onChange={e=>{setSearch(e.target.value);setIndex(0)}}/></label><div className="side-title">{topic} · {visible.length}</div><div className="toc">{visible.map((s,i)=><button key={s.id} className={current?.id===s.id?'active':''} onClick={()=>move(i)}><span className={done.includes(s.id)?'check done':'check'}>{done.includes(s.id)?'✓':''}</span>{s.title}</button>)}</div></aside><div className="reading"><div className="reading-bar"><span>{topic}</span><span>{current?index+1:0} / {visible.length}</span></div>{current?<article><p className="eyebrow">РАЗДЕЛ {index+1} / {visible.length}</p><h1>{current.title}</h1><div className="content" dangerouslySetInnerHTML={{__html:current.html}}/><div className="checkpoint"><div><strong>Контрольная точка</strong><p>Отметка обновит эту ветку на карте.</p></div><button onClick={()=>setDone(d=>d.includes(current.id)?d.filter(x=>x!==current.id):[...d,current.id])}>{done.includes(current.id)?'✓ Пройдено':'Отметить пройденным'}</button></div><div className="pager"><button disabled={index===0} onClick={()=>move(index-1)}>← Назад</button><button disabled={index===visible.length-1} onClick={()=>move(index+1)}>Дальше →</button></div></article>:<div className="empty">{sections.length?'Здесь пока нет разделов. Выбери другую ветку или полный материал.':'Загружаю материал…'}</div>}</div></main></>
}
createRoot(document.getElementById('root')!).render(<App/>);
