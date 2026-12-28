/* every sentence that the app can say, exactly as the app builds it: node strings.js W > out */
const fs=require('fs'),W=process.argv[2],rd=f=>fs.readFileSync(W+'/pwa/src/'+f,'utf8');
const AC='\u0301',plain=s=>String(s).replace(/\u0301/g,'');
const e=rd('2engine.js'),a=e.indexOf('const BL='),b=e.indexOf('\nconst full=');
const src=(a>=0?'':'')+e.slice(a>=0?a:0,b);let parseItem;try{parseItem=new Function('plain','shuffle','pick','AC',src+';return parseItem')(plain,x=>x,x=>x[0],AC)}catch(x){console.error('cannot read parseItem',x.message,src.slice(0,300));process.exit(1)}
const J=n=>JSON.parse(fs.readFileSync(W+'/out/data/'+n+'.json','utf8')),U=J('units'),T=J('texts'),out=[];
const put=(t,k,x)=>out.push({t,k,x});
for(const u of U){for(const p of u.steps){for(const x of p.x||[])put(x[0].replace(/→/g,', '),'ex',u.id);for(const q of p.q||[]){const r=parseItem(q);put(r.pre+r.ans+r.post,'q',u.id)}}for(const d of u.d||[]){const r=parseItem(d);put(r.pre+r.ans+r.post,'d',u.id)}}
for(const p of ['texts','dialogs'])for(const t of T[p])for(const l of t.l)put(l[l.length-2],p,t.id+(l.length===3?':'+l[0]:''));
const seen=new Set(),o=out.filter(x=>!seen.has(x.t)&&seen.add(x.t));fs.writeFileSync(W+'/tts/sentences.json',JSON.stringify(o));console.log(out.length,'strings,',o.length,'different; letters',o.reduce((a,x)=>a+plain(x.t).length,0));
for(const k of ['ex','q','d','texts','dialogs']){const s=o.filter(x=>x.k===k);console.log(k,s.length,s.slice(0,3).map(x=>x.t).join(' | '),'|| odd:',s.filter(x=>/[^А-Яа-яЁё\u0301 .,!?…:;«»—–-]/.test(x.t)).slice(0,14).map(x=>x.t).join(' | '))}
