type Direction='out'|'in';

function createSnapshot(stage:HTMLElement):HTMLElement{
 const copy=createSnapshot(stage);
 const sourceNodes=stage.querySelectorAll<HTMLElement>('*');
 const copiedNodes=copy.querySelectorAll<HTMLElement>('*');
 for(let index=0;index<sourceNodes.length;index++){
  const source=sourceNodes[index],cloned=copiedNodes[index];
  if(!cloned)break;
  if(source.scrollTop)cloned.dataset.genieScrollTop=String(source.scrollTop);
  if(source.scrollLeft)cloned.dataset.genieScrollLeft=String(source.scrollLeft);
 }
 const reader=stage.querySelector<HTMLElement>('.reading');
 const original=reader?.querySelector<HTMLElement>('.content');
 const article=copy.querySelector<HTMLElement>('.reading .content');
 if(reader&&original&&article){
  const visible=reader.getBoundingClientRect();
  const sourceChildren=Array.from(original.children);
  const copiedChildren=Array.from(article.children);
  sourceChildren.forEach((source,index)=>{
   const cloned=copiedChildren[index];
   const bounds=source.getBoundingClientRect();
   if(!cloned||bounds.height===0||!(bounds.bottom<visible.top-80||bounds.top>visible.bottom+80))return;
   const style=getComputedStyle(source);
   const spacer=document.createElement('div');
   spacer.style.height=bounds.height+'px';
   spacer.style.marginTop=style.marginTop;
   spacer.style.marginBottom=style.marginBottom;
   spacer.style.boxSizing='border-box';
   cloned.replaceWith(spacer);
  });
 }
 copy.querySelectorAll('iframe,video,audio').forEach(node=>node.remove());
 return copy;
}

function restoreScroll(copy:HTMLElement):void{
 copy.querySelectorAll<HTMLElement>('[data-genie-scroll-top],[data-genie-scroll-left]').forEach(node=>{
  if(node.dataset.genieScrollTop)node.scrollTop=Number(node.dataset.genieScrollTop);
  if(node.dataset.genieScrollLeft)node.scrollLeft=Number(node.dataset.genieScrollLeft);
 });
}

/**
 * Warps a frozen copy of the visible page into a navigation tab.
 * Each horizontal strip follows the same destination with a slight delay.
 * The live page is hidden only after the copies are mounted.
 */
async function animateCompactGenie(stage:HTMLElement,target:HTMLElement,direction:Direction):Promise<void>{
 const page=stage.getBoundingClientRect();
 const tab=target.getBoundingClientRect();
 const overlay=document.createElement('div');
 overlay.className='genie-overlay';
 overlay.setAttribute('aria-hidden','true');
 const surface=document.createElement('div');
 surface.className='genie-mobile-surface';
 const copy=stage.cloneNode(true) as HTMLElement;
 copy.classList.remove('view-stage-switching');
 copy.classList.add('genie-copy');
 Object.assign(copy.style,{position:'absolute',left:page.left+'px',top:page.top+'px',width:page.width+'px',minHeight:page.height+'px',visibility:'visible'});
 surface.appendChild(copy);
 overlay.appendChild(surface);
 document.body.appendChild(overlay);
 restoreScroll(copy);
 stage.style.visibility='hidden';
 const dx=tab.left+tab.width/2-window.innerWidth/2;
 const dy=tab.top+tab.height/2;
 const small='translate('+dx+'px,'+dy+'px) scale(.13,.045)';
 const middle='translate('+(dx*.35)+'px,'+(dy*.17)+'px) scale(.82,.93)';
 const openShape='polygon(0 0,100% 0,100% 100%,0 100%)';
 const bendShape='polygon(32% 0,68% 0,100% 100%,0 100%)';
 const closeShape='polygon(44% 0,56% 0,56% 100%,44% 100%)';
 const frames:Keyframe[]=direction==='out'
  ?[{transform:'translate(0,0) scale(1)',clipPath:openShape,opacity:1,offset:0},
    {transform:middle,clipPath:bendShape,opacity:1,offset:.55},
    {transform:small,clipPath:closeShape,opacity:0,offset:1}]
  :[{transform:small,clipPath:closeShape,opacity:0,offset:0},
    {transform:middle,clipPath:bendShape,opacity:1,offset:.45},
    {transform:'translate(0,0) scale(1)',clipPath:openShape,opacity:1,offset:1}];
 try{
  const animation=surface.animate(frames,{duration:520,easing:direction==='out'?'cubic-bezier(.42,0,.7,.58)':'cubic-bezier(.2,.7,.23,1)',fill:'both'});
  await animation.finished;
 }finally{overlay.remove()}
}

export async function animateGenie(stage:HTMLElement,target:HTMLElement,direction:Direction):Promise<void>{
 const viewportWidth=window.innerWidth;
 if(viewportWidth<850){await animateCompactGenie(stage,target,direction);return}
 const viewportHeight=window.innerHeight;
 const page=stage.getBoundingClientRect();
 const tab=target.getBoundingClientRect();
 const rows=viewportWidth<640?14:20;
 const rowHeight=viewportHeight/rows;
 const overlap=8;
 const targetX=Math.max(16,Math.min(viewportWidth-16,tab.left+tab.width/2));
 const targetY=tab.top+tab.height/2;
 const snapshot=createSnapshot(stage);
 const overlay=document.createElement('div');
 overlay.className='genie-overlay';
 overlay.setAttribute('aria-hidden','true');
 const strips:HTMLElement[]=[];
 try{
  for(let row=0;row<rows;row++){
   const top=row*rowHeight-overlap;
   const strip=document.createElement('div');
   strip.className='genie-strip';
   strip.style.top=top+'px';
   strip.style.height=rowHeight+overlap*2+'px';
   const copy=snapshot.cloneNode(true) as HTMLElement;
   copy.style.position='absolute';
   copy.style.left=page.left+'px';
   copy.style.top=page.top-top+'px';
   copy.style.width=page.width+'px';
   copy.style.minHeight=page.height+'px';
   copy.style.visibility='visible';
   strip.appendChild(copy);
   overlay.appendChild(strip);
   strips.push(strip);
  }
  document.body.appendChild(overlay);
  strips.forEach(strip=>restoreScroll(strip.firstElementChild as HTMLElement));
  stage.style.visibility='hidden';
  const animations=strips.map((strip,row)=>{
   const centerY=row*rowHeight+rowHeight/2;
   const dx=targetX-viewportWidth/2;
   const dy=targetY-centerY;
   const scaleX=Math.max(.035,Math.min(.13,tab.width/viewportWidth));
   const scaleY=Math.max(.08,Math.min(.28,tab.height/rowHeight));
   const halfway='translate('+(dx*.42)+'px,'+(dy*.23)+'px) scale(.64,.94) skewX(-1deg)';
   const end='translate('+dx+'px,'+dy+'px) scale('+scaleX+','+scaleY+')';
   const frames:Keyframe[]=direction==='out'
    ?[{transform:'translate(0,0) scale(1)',opacity:1,offset:0},
      {transform:halfway,opacity:1,offset:.46},
      {transform:end,opacity:0,offset:1}]
    :[{transform:end,opacity:0,offset:0},
      {transform:halfway,opacity:1,offset:.54},
      {transform:'translate(0,0) scale(1)',opacity:1,offset:1}];
   return strip.animate(frames,{
    duration:590,
    delay:(direction==='out'?row:rows-1-row)*3,
    easing:direction==='out'?'cubic-bezier(.42,0,.7,.58)':'cubic-bezier(.2,.7,.23,1)',
    fill:'both'
   });
  });
  await Promise.all(animations.map(animation=>animation.finished));
 }finally{
  overlay.remove();
 }
}
