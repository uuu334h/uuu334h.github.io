const {open,OUT}=require('./lib');const fs=require('fs');const MIN=process.argv[2]||'60',DARK=process.argv[3]==='dark',SM=process.argv[3]==='small',T=(DARK?'d':SM?'s':'b');
(async()=>{const st=fs.readFileSync(__dirname+'/state.json','utf8');
const x=await open({dark:DARK,vp:SM?{width:375,height:647}:{width:390,height:797},init:`if(!localStorage.getItem('bukvar-1')){const s=${st};s.p.paper='${DARK?'night':'white'}';${process.argv[4]||''};localStorage.setItem('bukvar-1',JSON.stringify(s))}`});const {p,errs}=x;const seen={};const shot=async(n)=>{if(seen[n])return;seen[n]=1;await p.waitForTimeout(120);await p.screenshot({path:OUT+T+'-'+n+'.png'})};
await shot('now');if(MIN!=='0')await p.click('[data-a=min][data-v="'+MIN+'"]');await p.waitForTimeout(300);await p.click('[data-a=start]');await p.waitForTimeout(500);
let loops=0,last='',same=0;const has=s=>p.evaluate(s=>!!document.querySelector(s),s);
for(;loops<900;loops++){const s=await p.evaluate(()=>{const g=q=>!!document.querySelector(q);const st=window.eval('ses.on&&ses.steps[ses.i]&&ses.steps[ses.i].k');return{k:st,on:window.eval('ses.on'),flip:g('[data-a=flip]'),grade:g('footer [data-a=grade]'),opt:g('footer [data-a=opt]'),typed:g('footer [data-a=typed]'),nextq:g('footer [data-a=nextq]'),lesq:g('footer [data-a=lesq]'),mean:g('footer [data-a=mean]'),tc:g('footer [data-a=tcheck]'),nextl:g('footer [data-a=nextl]'),erec:g('footer [data-a=erec]'),estop:g('footer [data-a=estop]'),ecmp:g('footer [data-a=ecmp]'),tq:g('footer [data-a=tq]'),tans:g('footer [data-a=tans]'),role:g('footer [data-a=role]'),ddone:g('footer [data-a=ddone]'),tsave:g('footer [data-a=tsave]'),nexts:g('footer [data-a=nexts]'),quit:g('footer [data-a=quit]'),ans:window.eval('Q&&Q.p&&Q.p.ans'),sent:(document.querySelector('.pg')||{}).textContent}});
 if(s.quit){await shot('finish');break}
 const key=JSON.stringify([s.k,s.sent&&s.sent.slice(0,60)]);same=key===last?same+1:0;last=key;if(same>40){errs.push('STUCK '+key);await shot('stuck');break}
 if(s.flip){await shot('word');await p.click('[data-a=flip]')}
 else if(s.grade){await shot('word-back');await p.click('footer [data-a=grade][data-v="'+(Math.random()<.75?3:Math.random()<.5?2:1)+'"]')}
 else if(s.lesq){await shot('lesson');await p.click('footer [data-a=lesq]')}
 else if(s.opt){await shot('q');const ok=Math.random()<.65;await p.evaluate(([a,ok])=>{const b=[...document.querySelectorAll('footer [data-a=opt]')];(ok?b.find(z=>z.dataset.v===a):b.find(z=>z.dataset.v!==a)||b[0]).click()},[s.ans,ok]);await p.waitForTimeout(60);if(ok)await shot('q-ok')}
 else if(s.typed){await shot('type');const buf=await p.evaluate(()=>window.eval('Q.buf'));const a=s.ans.replace(/\u0301/g,'').toLowerCase();const rest=Math.random()<.6?a.slice(buf.length):'а';for(const c of rest)await p.evaluate(c=>{const b=[...document.querySelectorAll('[data-a=key]')].find(z=>z.dataset.v===c);b&&b.click()},c);await p.click('footer [data-a=typed]');await p.waitForTimeout(60);await shot('typed')}
 else if(s.nextq){await shot('q-bad');await p.click('footer [data-a=nextq]')}
 else if(s.mean){await shot('mean');const bs=await p.$$('footer [data-a=mean]');await bs[Math.random()*bs.length|0].click();await p.waitForTimeout(500)}
 else if(s.tc){const w=await p.evaluate(()=>window.eval('LQ.w'));const t=await p.evaluate(()=>window.eval('LQ.t'));const used=[];for(const z of w){const i=t.findIndex((y,j)=>y===z&&!used.includes(j));used.push(i);await p.click('footer [data-a=tadd][data-v="'+i+'"]');if(used.length===2)await shot('tiles')}await p.click('footer [data-a=tcheck]')}
 else if(s.nextl){await shot('heard');await p.click('footer [data-a=nextl]')}
 else if(s.ecmp){await p.waitForTimeout(500);await shot('echo-after');await p.click('footer [data-a=enext]')}
 else if(s.erec){await shot('echo');await p.click('footer [data-a=erec]');await p.waitForTimeout(350)}
 else if(s.estop){await shot('echo-rec');await p.waitForTimeout(500);await p.click('footer [data-a=estop]');await p.waitForTimeout(500)}
 else if(s.role){await shot('dialog');await p.click('footer [data-a=role][data-v=A]')}
 else if(s.ddone){const r=await p.$('[data-a=rev]');if(r){await shot('role');await r.click();await p.waitForTimeout(80)}else{await shot('role-done');await p.click('footer [data-a=ddone]')}}
 else if(s.tq){await shot('text');await p.click('.wd >> nth=7');await p.waitForTimeout(150);await shot('text-word');await p.click('footer [data-a=alles]');await p.waitForTimeout(100);await shot('text-es');await p.click('footer [data-a=tq]')}
 else if(s.tans){await shot('tq');await p.click('footer [data-a=tans]');await p.waitForTimeout(400)}
 else if(s.tsave){await shot(s.k);await p.fill('#mt','Вчера я был дома и читал интересную книгу. Потом я пошёл в магазин.');await p.click('footer [data-a=tsave]')}
 else if(s.nexts){await shot('saved');await p.click('footer [data-a=nexts]')}
 else await p.waitForTimeout(150)}
await p.waitForTimeout(300);if(await has('footer [data-a=quit]'))await p.click('footer [data-a=quit]');await p.waitForTimeout(500);await shot('after');
const plan=await p.evaluate(()=>window.eval('JSON.stringify({d:S.day,log:S.log,err:S.err.length,wr:S.wr.length})'));fs.writeFileSync(__dirname+'/state2.json',await p.evaluate(()=>localStorage.getItem('bukvar-1')));console.log(plan.slice(0,900));console.log('loops',loops,Object.keys(seen).join(' '),'errors',errs);await x.close()})();
