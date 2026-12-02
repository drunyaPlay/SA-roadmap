import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {transformWithOxc} from 'vite';

const source=readFileSync(new URL('../src/catalog.ts',import.meta.url),'utf8');
const part=source.replaceAll('export ','');
const compiled=(await transformWithOxc(part,'topics.ts')).code;
const {topics,match}=vm.runInNewContext(compiled+';({topics,match})');
const html=readFileSync(new URL('../public/materials/content.html',import.meta.url),'utf8');
const headings=[...html.matchAll(/<h([1-4])[^>]*>(.*?)<\/h[1-4]>/gs)].map((m,i)=>({level:Number(m[1]),title:m[2].replace(/<[^>]*>/g,'').replace(/&nbsp;/g,' ').trim(),id:i}));
const chapters=[];let chapter;
for(const h of headings){
 if(h.title&&h.level<=2){chapter={id:'s'+h.id,title:h.title,headings:[{title:h.title,topic:match(h.title)}]};chapters.push(chapter)}
 else if(chapter&&h.title)chapter.headings.push({title:h.title,topic:match(h.title)});
}
const all=topics.flatMap(t=>[t,...(t.children||[]).flatMap(c=>[c,...(c.children||[])])]);
const names=node=>[node.name,...(node.children||[]).flatMap(names)];
const links={};
for(const topic of all){
 const related=chapters.filter(c=>c.headings.some(h=>names(topic).includes(h.topic)));
 links[topic.name]=related.map(c=>({id:c.id,heading:c.headings.find(h=>h.topic===topic.name)?.title||''}));
 if(!related.length)console.log('EMPTY',topic.name);
 else if(topic.name==='Agile и Scrum')console.log('Agile и Scrum:',related.map(x=>x.title).join(', '));
}
console.log(`${chapters.length} checkpoints from ${headings.length} headings`);
const pinned=JSON.parse(readFileSync(new URL('../src/topicLinks.json',import.meta.url),'utf8'));
if(JSON.stringify(pinned)!==JSON.stringify(links)){
 console.error('Pinned topic links differ from the current material. Regenerate and review src/topicLinks.json.');
 process.exitCode=1;
}
if(process.argv.includes('--json'))console.log(JSON.stringify(links,null,2));
