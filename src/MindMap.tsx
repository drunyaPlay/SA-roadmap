import {useRef,useState} from 'react';
import './mindmap.css';

type Topic={name:string;children?:Topic[]};
type Props={topics:Topic[];progress:(name:string)=>number;count:(name:string)=>number;open:(name:string)=>void;completed:number;total:number};
const W=3000,H=2200;
const root={x:1385,y:1060,w:230,h:74};
const rows=[235,735,1235,1735];
function curve(x1:number,y1:number,x2:number,y2:number){const bend=(x1+x2)/2;return `M${x1} ${y1} C${bend} ${y1},${bend} ${y2},${x2} ${y2}`}
export default function MindMap({topics,progress,count,open,completed,total}:Props){
 const [scale,setScale]=useState(.72),[offset,setOffset]=useState({x:0,y:0}),[dragging,setDragging]=useState(false);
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
 return <main className="mind-page"><div className="mind-intro"><div><p className="mind-kicker">КАРТА НАВЫКОВ / SA ROADMAP</p><h1>Путь системного аналитика</h1><p>Перемещай карту мышью, увеличивай масштаб и открывай ветки навыков.</p></div><div className="mind-overall"><strong>{total?Math.round(completed/total*100):0}%</strong><span>{completed} / {total} разделов</span></div></div>
 <div className="mind-shell"><div className="mind-tools"><span>Карта навыков</span><div><button onClick={()=>zoom(1.2)} aria-label="Увеличить карту">＋</button><button onClick={()=>zoom(1/1.2)} aria-label="Уменьшить карту">－</button><button onClick={reset}>По центру</button></div></div>
 <div className={'mind-stage '+(dragging?'dragging':'')} ref={stage} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={()=>setDragging(false)} onPointerCancel={()=>setDragging(false)} onWheel={e=>{if(e.ctrlKey){e.preventDefault();zoom(e.deltaY<0?1.1:1/1.1)}}}>
 <div className="mind-world" style={{width:W,height:H,left:`calc(50% - ${W*scale/2}px + ${offset.x}px)`,top:`calc(50% - ${H*scale/2}px + ${offset.y}px)`,transform:`scale(${scale})`,transformOrigin:'top left'}}>
 <svg className="mind-lines" width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true"><g fill="none" stroke="currentColor" strokeWidth="2">{branches.map(({topic,branch,kids,childPositions,grandchildren,grandPositions,left})=><g key={topic.name}><path d={curve(left?root.x:root.x+root.w,root.y+root.h/2,left?branch.x+branch.w:branch.x,branch.y+branch.h/2)}/>{kids.map((c,j)=><path key={c.name} d={curve(left?childPositions[j].x+childPositions[j].w:branch.x+branch.w,childPositions[j].y+childPositions[j].h/2,left?branch.x:childPositions[j].x,branch.y+branch.h/2)}/>)}{grandchildren.map(({grandchild,parentIndex},j)=><path key={grandchild.name} d={curve(left?grandPositions[j].x+grandPositions[j].w:childPositions[parentIndex].x+childPositions[parentIndex].w,grandPositions[j].y+grandPositions[j].h/2,left?childPositions[parentIndex].x:grandPositions[j].x,childPositions[parentIndex].y+childPositions[parentIndex].h/2)}/>)}</g>)}</g></svg>
 <button className="mind-node mind-root" style={{left:root.x,top:root.y,width:root.w,height:root.h}} onClick={()=>open('Все разделы')}><small>ЦЕЛЬ</small><strong>Системный аналитик</strong></button>
 {branches.map(({topic,branch,kids,childPositions,grandchildren,grandPositions})=><div key={topic.name}><button className="mind-node mind-branch" style={{left:branch.x,top:branch.y,width:branch.w,height:branch.h}} onClick={()=>open(topic.name)}><strong>{topic.name}</strong><span>{count(topic.name)} разделов · {progress(topic.name)}%</span><i style={{width:progress(topic.name)+'%'}}/></button>{kids.map((child,j)=><button key={child.name} className="mind-node mind-leaf" style={{left:childPositions[j].x,top:childPositions[j].y,width:childPositions[j].w,height:childPositions[j].h}} onClick={()=>open(child.name)}><span>{child.name}</span><b>{progress(child.name)}%</b></button>)}{grandchildren.map(({grandchild},j)=><button key={grandchild.name} className="mind-node mind-grandchild" style={{left:grandPositions[j].x,top:grandPositions[j].y,width:grandPositions[j].w,height:grandPositions[j].h}} onClick={()=>open(grandchild.name)}><span>{grandchild.name}</span><b>{progress(grandchild.name)}%</b></button>)}</div>)}
 </div></div><div className="mind-hint">Удерживай и перетаскивай пустое место · Ctrl + колесо для масштаба · нажми на узел для чтения</div></div></main>
}
