import {readFileSync} from 'node:fs';

const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');
const html=read('../public/materials/content.html');
const material=read('../src/material.ts');
const practice=read('../src/practice.ts');
const quiz=read('../src/quiz.ts');
const referenceBlock=material.match(/const referenceIds=new Set\(\[([^\]]+)\]\)/)?.[1];
if(!referenceBlock)throw new Error('Не найдена классификация справочных разделов');
const references=new Set([...referenceBlock.matchAll(/'([^']+)'/g)].map(m=>m[1]));
const headings=[...html.matchAll(/<h([1-4])[^>]*>(.*?)<\/h[1-4]>/gs)];
const chapters=[];
for(let i=0;i<headings.length;i++){
 const match=headings[i];
 const title=match[2].replace(/<[^>]*>/g,'').replace(/&nbsp;/g,' ').trim();
 const body=html.slice(match.index+match[0].length,headings[i+1]?.index??html.length);
 if(Number(match[1])<=2&&title)chapters.push({id:`s${i}`,body});
 else if(chapters.length)chapters.at(-1).body+=(title?`<h3>${title}</h3>`:'')+body;
}
const kinds={lesson:[],reference:[],empty:[]};
for(const chapter of chapters){
 const text=chapter.body.replace(/<[^>]*>/g,'').replace(/&nbsp;/g,' ').trim();
 const kind=!text&&!/<(img|table|svg)\b/i.test(chapter.body)?'empty':references.has(chapter.id)?'reference':'lesson';
 kinds[kind].push(chapter.id);
}
const tasks=new Set([...practice.matchAll(/\b(s\d+):(?:task\(|\{task:)/g)].map(m=>m[1]));
const questions=new Set([...quiz.matchAll(/\b(s\d+):\{question:/g)].map(m=>m[1]));
const lessons=new Set(kinds.lesson);
const missing=kinds.lesson.filter(id=>!tasks.has(id));
const wrongTasks=[...tasks].filter(id=>!lessons.has(id));
const wrongQuestions=[...questions].filter(id=>!lessons.has(id));
if(missing.length||wrongTasks.length||wrongQuestions.length){
 console.error({missing,wrongTasks,wrongQuestions});
 process.exitCode=1;
}else console.log(`${kinds.lesson.length} учебных тем с заданиями, ${kinds.reference.length} справочных разделов, ${kinds.empty.length} заголовков без материала, ${questions.size} вопросов`);
