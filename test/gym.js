// check the sentence generator without a browser: print samples and count problems
const fs=require('fs');const W='/tmp/claude-0/s/891800786319/scratchpad/';global.window={};global.document={addEventListener(){},querySelector(){return null},querySelectorAll(){return[]}};global.localStorage={getItem(){return null},setItem(){}};
const src=['1core.js','2engine.js'].map(f=>fs.readFileSync(W+'app/'+f,'utf8')).join('\n').replace("'use strict';",'');
const J=n=>JSON.parse(fs.readFileSync(W+'out/data/'+n+'.json'));
eval(src+`;U=J('units');U.forEach(u=>UX[u.id]=u);W=J('words');W.forEach((w,i)=>{w.o=i;WX[w.i]=w});GY=J('gym');
const seen={};for(const c of ['prep','acc','gen','dat','ins'])for(let i=0;i<9;i++){const x=gymItem([c],i%3!==0,'b');console.log(c,plain(x.r),'|',x.e,'|',x.o.map(plain).join(', '))}
for(const m of ['pres','past','fut','imp'])for(let i=0;i<4;i++){const x=verbItem(m);console.log(m,plain(x.r),'|',x.e,'|',x.o.map(plain).join(', '))}
for(let i=0;i<14;i++){const x=numItem();console.log(plain(x.ru),'=>',x.ans)}
let bad=0;for(let i=0;i<20000;i++){const x=gymItem(pick(C6.slice(1)),Math.random()<.7,pick(['s','p','b']));if(!x||x.o.length<2||/undefined|NaN/.test(JSON.stringify(x))||x.o.some(o=>norm(o)===norm(parseItem(x).ans)))bad++}console.log('bad',bad);
const miss=ORDER.filter(id=>!UX[id]),extra=U.filter(u=>!ORDER.includes(u.id)).map(u=>u.id);console.log('order missing',miss,'not in order',extra,ORDER.length);
for(const n of [1,2,11,21,45,99,100,101,115,1999,2027,5000,12345])console.log(n,plain(num(n)));
let s=null,o=[];for(const g of [3,3,3,3,1,3,3]){s=remember(s,g);o.push(s[0]);s[2]=now()-s[0];}console.log('stability after each review',o)`)
