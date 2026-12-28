const {open}=require('./lib');const fs=require('fs');const MIN=process.argv[2]||'60',DARK=process.argv[3]==='dark';
(async()=>{const st=fs.readFileSync('/tmp/claude-0/s/891800786319/scratchpad/test/state.json','utf8');const s=JSON.parse(st);
 // make many things due
 const t=Date.now()/864e5;for(const k in s.u)if(s.u[k][0])s.u[k][3]=t-1;for(const k in s.w)s.w[k][3]=t-1;let i=0;for(const k in s.w){if(i++%2)s.w[k]=[12,5,t-12,t-1,3,0,0]}
 s.u.accadj=[9,5,t-9,t-1,3,0,0,1];s.u.prep1=[9,5,t-9,t-1,3,0,0,1];s.u.v1=[9,5,t-9,t-1,3,0,0,1];s.log={};
 const T=await open({dark:DARK,init:"try{if(!sessionStorage.getItem('x')){sessionStorage.setItem('x',1);localStorage.setItem('russian-diary-1',"+JSON.stringify(JSON.stringify(s))+")}}catch(e){}"});const{p,errs}=T;const S='/tmp/claude-0/s/891800786319/scratchpad/shots/'+(DARK?'d':'l')+MIN+'-';let n=0;const seen={};
 const shot=async k=>{if(seen[k])return;seen[k]=1;await p.waitForTimeout(350);await p.screenshot({path:S+k+'.png'})};
 await p.click('[data-a=min][data-v="'+MIN+'"]');await shot('today');console.log(await p.evaluate(()=>JSON.stringify(V.plan0)));await p.click('[data-a=start]');await p.waitForTimeout(500);
 while(n++<1500){const q=await p.evaluate(()=>{const h=s=>!!document.querySelector(s);return{fin:h('#foot [data-a=quit]'),flip:h('[data-a=flip]'),grade:h('[data-a=grade]'),lesq:h('[data-a=lesq]'),opt:h('#foot [data-a=opt]:not([disabled])'),typ:h('[data-a=typedone]'),next:h('[data-a=nextq]'),tc:h('[data-a=tcheck]'),mean:h('[data-a=mean]:not([disabled])'),nl:h('[data-a=nextl]'),tq:h('[data-a=tq]'),tans:h('[data-a=tans]:not([disabled])'),role:h('[data-a=role]'),dd:h('[data-a=ddone]'),chk:h('[data-a=check]'),nx:h('[data-a=nexts]'),k:ses.steps[ses.i]&&ses.steps[ses.i].k}});
  if(q.fin){await shot('finish');break}
  if(q.flip){await shot('w-front');const prod=await p.evaluate(()=>WQ.prod);if(prod)await shot('w-prod');await p.click('[data-a=flip]');continue}
  if(q.grade){await shot('w-back');await p.evaluate(()=>{const o=document.querySelectorAll('[data-a=grade]');o[Math.random()<.25?0:2].click()});continue}
  if(q.lesq){await shot('lesson'+(await p.evaluate(()=>LS1.k)));await p.click('[data-a=lesq]');continue}
  if(q.typ){await shot('type');const right=Math.random()<.6;await p.evaluate(r=>{const a=plain(Q.p.ans).toLowerCase();if(r)for(const c of a.slice(Q.buf.length))key(c);else{key('а')}},right);if(right)await shot('typed');await p.click('[data-a=typedone]');await shot(right?'type-ok':'type-bad');continue}
  if(q.opt){await shot('choose');const r=await p.evaluate(()=>{const o=[...document.querySelectorAll('#foot .opt:not([disabled])')];const w=Math.random()<.35;const a=o.find(x=>norm(x.dataset.v)===norm(Q.p.ans)),b=o.find(x=>x!==a);(w?b:a).click();return w});await shot(r?'choose-bad':'choose-ok');continue}
  if(q.next){await p.click('[data-a=nextq]');continue}
  if(q.tc){await p.evaluate(()=>{const u=[];LQ.a=LQ.w.map(x=>{const i=LQ.t.findIndex((y,i)=>y===x&&!u.includes(i));u.push(i);return i});drawT()});await shot('tiles');await p.click('[data-a=tcheck]');await shot('heard');continue}
  if(q.mean){await shot('mean');await p.click('[data-a=mean]:not([disabled])');await p.waitForTimeout(1350);continue}
  if(q.nl){await p.click('[data-a=nextl]');await p.waitForTimeout(60);continue}
  if(q.tq){await p.click('.ln .w:nth-child(1)');await p.waitForTimeout(150);await shot('gloss');await p.evaluate(()=>closePop());await p.click('.ln:nth-child(2) p.ru',{position:{x:330,y:8}}).catch(()=>{});await shot('text');await p.click('[data-a=tq]');continue}
  if(q.tans){await shot('tq');await p.click('[data-a=tans]:not([disabled])');await p.waitForTimeout(1600);continue}
  if(q.role){await shot('dialog');await p.click('[data-a=role]');continue}
  if(q.dd){await shot('role');await p.click('[data-a=ddone]');continue}
  if(q.nx){await shot('checked');await p.click('[data-a=nexts]');continue}
  if(q.chk){await p.fill('#mytext','вчера я был в университет и говорил с друг');await shot('talk');await p.click('[data-a=check]');await p.waitForTimeout(500);continue}
  await p.waitForTimeout(150)}
 console.log('loops',n,'shots',Object.keys(seen).join(' '),'errors',errs);console.log(await p.evaluate(()=>JSON.stringify({log:S.log,err:S.err.length,wr:S.wr.length,u:Object.keys(S.u).length,sum:summary()})));
 await p.click('#foot [data-a=quit]').catch(()=>{});await p.waitForTimeout(600);await shot('after');console.log(errs);await T.close()})().catch(e=>{console.error(e);process.exit(1)})
