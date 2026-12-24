// Run before publishing a new opportunities.json:  node check-list.mjs new.json old.json
import {readFile} from 'node:fs/promises';
const [a,b]=process.argv.slice(2),bad=[],N=JSON.parse(await readFile(a,'utf8')),O=JSON.parse(await readFile(b,'utf8'));
const S=['ME','NH','VT','MA','RI','CT','NY','NJ','PA','US','INT','EU','All'],L=['Middle school','High school','College','Pro'],K=['College camp','Showcase','Pro tryout','Europe','Tournament','Tryout','Clinic','Plan ahead'],day=v=>v===null||typeof v==='string'&&/^\d{4}-\d\d-\d\d$/.test(v)&&!isNaN(Date.parse(v));
if(!Array.isArray(N.items)||typeof N.updated!=='string'||!day(N.updated)||N.updated<O.updated)bad.push('updated or items is wrong');
const today=new Date().toLocaleDateString('en-CA',{timeZone:'America/New_York'}),ids=new Set();
for(const o of N.items||[]){const e=m=>bad.push((o?.id||'?')+': '+m);
  for(const k of ['id','title','place','when','who','cost','what','step','url','kind','seen','added'])if(typeof o[k]!=='string'||o[k].length>400||k!=='seen'&&!o[k].trim())e(k+' is missing or too long');
  if(ids.has(o.id))e('used twice');ids.add(o.id);
  if(!/^https:\/\/[^\s"'<>]+$/.test(o.url||''))e('url');if(!K.includes(o.kind))e('kind');
  if(!Array.isArray(o.states)||!o.states.length||!o.states.every(s=>S.includes(s)))e('states');if(!Array.isArray(o.levels)||!o.levels.length||!o.levels.every(l=>L.includes(l)))e('levels');
  if(!['solo','team'].includes(o.entry))e('entry');if(!['open','watch'].includes(o.status))e('status');
  if(![o.starts,o.ends,o.deadline].every(day))e('a date is not YYYY-MM-DD');if(o.starts&&o.ends&&o.starts>o.ends)e('starts after it ends');if(o.ends&&o.ends<today)e('already over')}
// Only events that are over may disappear.
for(const o of O.items)if(!ids.has(o.id)&&!(o.ends&&o.ends<today))bad.push(o.id+': removed before it ended');
const fresh=(N.items||[]).filter(o=>!O.items.some(x=>x.id===o.id));if(fresh.length>20)bad.push('too many new events at once: '+fresh.length);
if(bad.length){console.error('DO NOT PUBLISH\n- '+bad.join('\n- '));process.exit(1)}
console.log('OK: '+N.items.length+' events, '+fresh.length+' new');
