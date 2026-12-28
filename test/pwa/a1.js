const {open,OUT}=require('./lib');const fs=require('fs');(async()=>{const x=await open();const {p,errs}=x;const shot=n=>p.screenshot({path:OUT+n+'.png'});
await shot('a-first');await p.click('[data-a=place]');await p.waitForTimeout(500);await shot('a-test0');await p.click('[data-a=pgo]');await p.waitForTimeout(400);await shot('a-test1');
let n=0,seen={};for(let i=0;i<400;i++){const st=await p.evaluate(()=>{const f=document.querySelector('footer');return{o:!!f.querySelector('[data-a=opt]'),pw:!!f.querySelector('[data-a=pw]'),mean:!!f.querySelector('[data-a=mean]'),tc:!!f.querySelector('[data-a=tcheck]'),nl:!!f.querySelector('[data-a=nextl]'),done:!!f.querySelector('[data-a=quit]'),ans:window.eval('Q&&Q.p&&Q.p.ans'),i:window.eval('PT&&PT.i')}});
 if(st.done)break;
 if(st.o){n++;const know=Math.random()<(st.i<6?.8:st.i<10?.35:.12);if(know)await p.evaluate(a=>{[...document.querySelectorAll('[data-a=opt]')].find(b=>b.dataset.v===a).click()},st.ans);else await p.click('[data-a=idk]');if(n===3)await shot('a-test-ans');await p.waitForTimeout(know?480:1060)}
 else if(st.pw){n++;if(!seen.pw){seen.pw=1;await shot('a-testw')}await p.evaluate(()=>{const b=[...document.querySelectorAll('[data-a=pw]')];b[Math.random()*b.length|0].click()});await p.waitForTimeout(1060)}
 else if(st.mean){if(!seen.m){seen.m=1;await shot('a-testl')}await p.click('[data-a=mean]');await p.waitForTimeout(1300)}
 else if(st.tc){if(!seen.t){seen.t=1;await shot('a-testt')}const k=await p.$$('[data-a=tadd]:not([disabled])');if(k[0])await k[0].click();await p.waitForTimeout(80);await p.click('[data-a=tcheck]');await p.waitForTimeout(300)}
 else if(st.nl){await p.click('[data-a=nextl]');await p.waitForTimeout(300)}
 else await p.waitForTimeout(200)}
await p.waitForTimeout(500);await shot('a-result');await p.evaluate(()=>{document.querySelector('main').scrollTop=9999});await p.waitForTimeout(200);await shot('a-result2');await p.click('[data-a=quit]');await p.waitForTimeout(700);await shot('a-now');
const S=await p.evaluate(()=>localStorage.getItem('bukvar-1'));fs.writeFileSync('/tmp/claude-0/s/891800786319/scratchpad/test/pwa/state.json',S);console.log('questions',n,'state',S.length,'errors',errs);await x.close()})();
