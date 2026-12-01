import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {transformWithOxc} from 'vite';

const source=readFileSync(new URL('../src/main.tsx',import.meta.url),'utf8');
const part=source.slice(source.indexOf('const topics:Topic[]='),source.indexOf('function App()'));
const compiled=(await transformWithOxc(part,'topics.ts')).code;
const {topics,match}=vm.runInNewContext(compiled+';({topics,match})');
const html=readFileSync(new URL('../public/materials/content.html',import.meta.url),'utf8');
const headings=[...html.matchAll(/<h([1-4])[^>]*>(.*?)<\/h[1-4]>/gs)].map((m,i)=>({level:Number(m[1]),title:m[2].replace(/<[^>]*>/g,'').replace(/&nbsp;/g,' ').trim(),id:i}));
const chapters=[];let chapter;
for(const h of headings){
 if(h.title&&h.level<=2){chapter={title:h.title,topics:[match(h.title)]};chapters.push(chapter)}
 else if(chapter&&h.title)chapter.topics.push(match(h.title));
}
const all=topics.flatMap(t=>[t,...(t.children||[]).flatMap(c=>[c,...(c.children||[])])]);
const names=node=>[node.name,...(node.children||[]).flatMap(names)];
for(const topic of all){
 const related=chapters.filter(c=>c.topics.some(name=>names(topic).includes(name)));
 if(!related.length)console.log('EMPTY',topic.name);
 else if(topic.name==='Agile и Scrum')console.log('Agile и Scrum:',related.map(x=>x.title).join(', '));
}
console.log(`${chapters.length} checkpoints from ${headings.length} headings`);
