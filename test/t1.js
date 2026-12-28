const {open}=require('./lib');(async()=>{const t=await open();const{p,errs}=t;const S='/tmp/claude-0/s/891800786319/scratchpad/shots/';
await p.screenshot({path:S+'01-first.png'});
await p.click('[data-a=place].btn');await p.waitForTimeout(500);await p.screenshot({path:S+'02-place0.png'});await p.click('[data-a=pgo]');await p.waitForTimeout(200);await p.screenshot({path:S+'03-place1.png'});
let n=0;const T0=Date.now();
while(n<260){const st=await p.evaluate(()=>({done:!!document.querySelector('#foot [data-a=quit]'),opt:!!document.querySelector('#foot .opt:not([disabled])'),lq:typeof LQ!=='undefined'&&!!LQ&&LQ.c&&LQ.got===null&&!!document.querySelector('[data-a=tcheck]'),nextl:!!document.querySelector('[data-a=nextl]')}));
 if(st.done)break;if(st.nextl){await p.click('[data-a=nextl]');n++;await p.waitForTimeout(150);continue}
 if(st.lq){await p.evaluate(()=>{const w=LQ.w.slice();LQ.a=w.map(x=>{for(let i=0;i<LQ.t.length;i++)if(LQ.t[i]===x&&!(LQ.u||(LQ.u=[])).includes(i)){LQ.u.push(i);return i}});LQ.u=null});await p.click('[data-a=tcheck]');n++;await p.waitForTimeout(100);continue}
 if(st.opt){await p.evaluate(()=>{const o=[...document.querySelectorAll('#foot .opt:not([disabled])')];let r=null;if(Q&&Q.p&&Q.ok===null){const id=Q.list[Q.i].u;const A1=UX[id]&&UX[id].lv==='A1';if(Math.random()<(A1?.75:.3))r=o.find(x=>norm(x.dataset.v)===norm(Q.p.ans))}(r||o[Math.random()*o.length|0]).click()});n++;await p.waitForTimeout(80);continue}
 await p.waitForTimeout(150)}
console.log('answers',n,'errors',errs);await p.waitForTimeout(400);await p.screenshot({path:S+'04-result.png',fullPage:false});
console.log(await p.evaluate(()=>JSON.stringify({u:Object.keys(S.u).length,w:Object.keys(S.w).length,lvl:level(),pl:S.p.pl,placed:S.p.placed,log:S.log})));
await p.click('[data-a=quit]');await p.waitForTimeout(2500);await p.screenshot({path:S+'05-today.png'});
console.log(await p.evaluate(()=>JSON.stringify({plan:V.plan0,docs:Object.keys(window.__M),w:window.__W,state:storeState})));
await require('fs').promises.writeFile('/tmp/claude-0/s/891800786319/scratchpad/test/state.json',await p.evaluate(()=>JSON.stringify(S)));
console.log(errs);await t.close()})().catch(e=>{console.error(e);process.exit(1)})
