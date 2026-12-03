import {useRef,useState,type ReactNode} from 'react';
import './mindmap.css';

type Topic={name:string;children?:Topic[]};
type Props={topics:Topic[];progress:(name:string)=>number;count:(name:string)=>number;reference:(name:string)=>boolean;open:(name:string)=>void;completed:number;total:number;dark:boolean;footer?:ReactNode};
const W=3000,H=2200;
const root={x:1385,y:1060,w:230,h:74};
const rows=[235,735,1235,1735];
function curve(x1:number,y1:number,x2:number,y2:number){const bend=(x1+x2)/2;return `M${x1} ${y1} C${bend} ${y1},${bend} ${y2},${x2} ${y2}`}
const blend=(from:number[],to:number[],ratio:number)=>`rgb(${from.map((part,i)=>Math.round(part+(to[i]-part)*ratio)).join(' ')})`;
const state=(percent:number,reference:boolean)=>reference?'Справочник':percent===0?'Не освоено':percent===100?'Освоено':'В процессе';
function colors(percent:number,dark:boolean){
 const ratio=Math.max(0,Math.min(1,percent/100));
 return dark?{
  backgroundColor:blend([42,48,46],[25,121,70],ratio),
  borderColor:blend([74,83,79],[75,211,124],ratio),
  color:blend([218,225,220],[255,255,255],ratio),
  line:blend([85,96,90],[68,203,113],ratio)
 }:{
  backgroundColor:blend([235,238,236],[53,204,108],ratio),
  borderColor:blend([198,205,200],[27,151,73],ratio),
  color:blend([66,76,71],[15,64,35],ratio),
  line:blend([190,198,193],[31,172,78],ratio)
 };
}
export default function MindMap({topics,progress,count,reference,open,completed,total,dark,footer}:Props){
 const [scale,setScale]=useState(.72),[offset,setOffset]=useState({x:0,y:0}),[dragging,setDragging]=useState(false);
 const [search,setSearch]=useState(''),[selected,setSelected]=useState('');
 const start=useRef({x:0,y:0,ox:0,oy:0,moved:false});const stage=useRef<HTMLDivElement>(null);
 const reset=()=>{setScale(Math.min(.8,Math.max(.43,(stage.current?.clientWidth||1200)/W)));setOffset({x:0,y:0})};
 const zoom=(factor:number)=>setScale(s=>Math.min(1.6,Math.max(.35,Math.round(s*factor*100)/100)));
 const onPointerDown=(e:React.PointerEvent)=>{if((e.target as HTMLElement).closest('button'))return;e.preventDefault();start.current={x:e.clientX,y:e.clientY,ox:offset.x,oy:offset.y,moved:false};setDragging(true);e.currentTarget.setPointerCapture(e.pointerId)};
 const onPointerMove=(e:React.PointerEvent)=>{if(!dragging)return;const dx=e.clientX-start.current.x,dy=e.clientY-start.current.y;if(Math.abs(dx)+Math.abs(dy)>4)start.current.moved=true;setOffset({x:start.current.ox+dx,y:start.current.oy+dy})};
 const branches=topics.map((topic,i)=>{const left=i<4,slot=i%4,branch={x:left?820:1925,y:rows[slot],w:255,h:68};const kids=topic.children||[];
  const childPositions=kids.map((_,j)=>({x:left?440:2305,y:branch.y+(j-(kids.length-1)/2)*150,w:245,h:48}));
  const grandchildren=kids.flatMap((child,j)=>(child.children||[]).map(grandchild=>({grandchild,parentIndex:j})));
  const grandPositions=grandchildren.map((_,j)=>({x:left?55:2690,y:branch.y+(j-(grandchildren.length-1)/2)*52,w:255,h:42}));
  return {topic,branch,kids,childPositions,grandchildren,grandPositions,left};
 });
 const nodes=branches.flatMap(({topic,branch,kids,childPositions,grandchildren,grandPositions})=>[
  {name:topic.name,position:branch},
  ...kids.map((child,j)=>({name:child.name,position:childPositions[j]})),
  ...grandchildren.map(({grandchild},j)=>({name:grandchild.name,position:grandPositions[j]}))
 ]);
 const matches=search.trim()?nodes.filter(node=>node.name.toLocaleLowerCase('ru').includes(search.trim().toLocaleLowerCase('ru'))).slice(0,8):[];
 const locate=(node:typeof nodes[number])=>{setOffset({x:(W/2-node.position.x-node.position.w/2)*scale,y:(H/2-node.position.y-node.position.h/2)*scale});setSelected(node.name);setSearch('')};
 const pan=(x:number,y:number)=>setOffset(current=>({x:current.x+x,y:current.y+y}));
 const fill=(percent:number)=>{const {line,...paint}=colors(percent,dark);return paint};
 return <main className="mind-page"><div className="mind-intro"><div><p className="mind-kicker">КАРТА НАВЫКОВ / SA ROADMAP</p><h1>Путь системного аналитика</h1><p>Перемещай карту мышью, увеличивай масштаб и открывай ветки навыков.</p></div><div className="mind-overall"><strong>{total?Math.round(completed/total*100):0}%</strong><span>{completed} / {total} освоено</span></div></div>
 <div className="mind-shell"><div className="mind-tools"><span>Карта навыков</span><div className="mind-search"><input type="search" value={search} onChange={event=>setSearch(event.target.value)} onKeyDown={event=>{if(event.key==='Enter'&&matches[0])locate(matches[0]);if(event.key==='Escape')setSearch('')}} placeholder="Найти навык" aria-label="Найти навык на карте"/>{search.trim()&&<div className="mind-search-results" role="listbox">{matches.length?matches.map(node=><button key={node.name} role="option" aria-selected={selected===node.name} onClick={()=>locate(node)}>{node.name}</button>):<span>Ничего не найдено</span>}</div>}</div><div className="mind-legend" aria-label="Обозначения прогресса"><span><i className="legend-zero"/> Не освоено</span><span><i className="legend-active"/> В процессе</span><span><i className="legend-done"/> Освоено</span></div><div className="mind-controls"><button onClick={()=>pan(120,0)} aria-label="Сдвинуть карту вправо">←</button><button onClick={()=>pan(0,120)} aria-label="Сдвинуть карту вниз">↑</button><button onClick={()=>pan(0,-120)} aria-label="Сдвинуть карту вверх">↓</button><button onClick={()=>pan(-120,0)} aria-label="Сдвинуть карту влево">→</button><button onClick={()=>zoom(1.2)} aria-label="Увеличить карту">＋</button><button onClick={()=>zoom(1/1.2)} aria-label="Уменьшить карту">－</button><button onClick={reset}>По центру</button></div></div>
 <div className={'mind-stage '+(dragging?'dragging':'')} ref={stage} tabIndex={0} aria-label="Интерактивная карта навыков. Для перемещения используй стрелки клавиатуры" onKeyDown={e=>{if(e.target!==e.currentTarget)return;const direction:{[key:string]:[number,number]}={ArrowLeft:[120,0],ArrowRight:[-120,0],ArrowUp:[0,120],ArrowDown:[0,-120]};if(direction[e.key]){e.preventDefault();pan(...direction[e.key])}}} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={()=>setDragging(false)} onPointerCancel={()=>setDragging(false)} onWheel={e=>{if(e.ctrlKey){e.preventDefault();zoom(e.deltaY<0?1.1:1/1.1)}}}>
 <div className="mind-world" style={{width:W,height:H,left:`calc(50% - ${W*scale/2}px + ${offset.x}px)`,top:`calc(50% - ${H*scale/2}px + ${offset.y}px)`,transform:`scale(${scale})`,transformOrigin:'top left'}}>
 <svg className="mind-lines" width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true"><g fill="none" strokeWidth="2">{branches.map(({topic,branch,kids,childPositions,grandchildren,grandPositions,left})=><g key={topic.name}><path stroke={colors(progress(topic.name),dark).line} d={curve(left?root.x:root.x+root.w,root.y+root.h/2,left?branch.x+branch.w:branch.x,branch.y+branch.h/2)}/>{kids.map((c,j)=><path key={c.name} stroke={colors(progress(c.name),dark).line} d={curve(left?branch.x:branch.x+branch.w,branch.y+branch.h/2,left?childPositions[j].x+childPositions[j].w:childPositions[j].x,childPositions[j].y+childPositions[j].h/2)}/>)}{grandchildren.map(({grandchild,parentIndex},j)=><path key={grandchild.name} stroke={colors(progress(grandchild.name),dark).line} d={curve(left?childPositions[parentIndex].x:childPositions[parentIndex].x+childPositions[parentIndex].w,childPositions[parentIndex].y+childPositions[parentIndex].h/2,left?grandPositions[j].x+grandPositions[j].w:grandPositions[j].x,grandPositions[j].y+grandPositions[j].h/2)}/>)}</g>)}</g></svg>
 <button className="mind-node mind-root" style={{left:root.x,top:root.y,width:root.w,height:root.h}} onClick={()=>open('Все разделы')}><small>ЦЕЛЬ</small><strong>Системный аналитик</strong></button>
 {branches.map(({topic,branch,kids,childPositions,grandchildren,grandPositions})=><div key={topic.name}><button className="mind-node mind-branch" data-found={selected===topic.name} data-state={state(progress(topic.name),reference(topic.name))} aria-label={`${topic.name}: ${state(progress(topic.name),reference(topic.name))}, ${reference(topic.name)?'справочные материалы':progress(topic.name)+'%'}, ${count(topic.name)} разделов`} style={{left:branch.x,top:branch.y,width:branch.w,height:branch.h,...fill(progress(topic.name))}} onClick={()=>open(topic.name)}><strong>{topic.name}</strong><span>{state(progress(topic.name),reference(topic.name))} · {count(topic.name)} разделов{reference(topic.name)?'':` · ${progress(topic.name)}%`}</span><i style={{width:progress(topic.name)+'%'}}/></button>{kids.map((child,j)=><button key={child.name} className="mind-node mind-leaf" data-found={selected===child.name} data-state={state(progress(child.name),reference(child.name))} aria-label={`${child.name}: ${state(progress(child.name),reference(child.name))}, ${reference(child.name)?'справочные материалы':progress(child.name)+'%'}`} style={{left:childPositions[j].x,top:childPositions[j].y,width:childPositions[j].w,height:childPositions[j].h,...fill(progress(child.name))}} onClick={()=>open(child.name)}><span>{child.name}</span><b>{reference(child.name)?'i':progress(child.name)===100?'✓':progress(child.name)+'%'}</b></button>)}{grandchildren.map(({grandchild},j)=><button key={grandchild.name} className="mind-node mind-grandchild" data-found={selected===grandchild.name} data-state={state(progress(grandchild.name),reference(grandchild.name))} aria-label={`${grandchild.name}: ${state(progress(grandchild.name),reference(grandchild.name))}, ${reference(grandchild.name)?'справочные материалы':progress(grandchild.name)+'%'}`} style={{left:grandPositions[j].x,top:grandPositions[j].y,width:grandPositions[j].w,height:grandPositions[j].h,...fill(progress(grandchild.name))}} onClick={()=>open(grandchild.name)}><span>{grandchild.name}</span><b>{reference(grandchild.name)?'i':progress(grandchild.name)===100?'✓':progress(grandchild.name)+'%'}</b></button>)}</div>)}
 </div></div><div className="mind-hint">Перетаскивай карту или используй стрелки · Ctrl + колесо для масштаба · нажми на узел для чтения</div></div>{footer}</main>
}
