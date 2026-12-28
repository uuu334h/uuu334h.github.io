/* two hundred days of use, simulated: does the plan stay the size it promises, and does everything come round? */
const {open}=require('./lib');const fs=require('fs');const st=fs.readFileSync(__dirname+'/state.json','utf8');
(async()=>{const x=await open({init:`{const D=Date;window.__off=0;class N extends D{constructor(...a){a.length?super(...a):super(D.now()+window.__off)}static now(){return D.now()+window.__off}}window.Date=N;localStorage.setItem('bukvar-1',${JSON.stringify(JSON.stringify(JSON.parse(st)))})}`});const p=x.p;await p.waitForTimeout(500);await p.evaluate(()=>{location.hash='contents'});await p.waitForTimeout(800);await p.evaluate(()=>window.eval("load('gym')"));
const out=await p.evaluate(()=>{const e=s=>window.eval(s);const rows=[];let min=0;const nx={};
 for(let d=0;d<200;d++){window.__off+=864e5;const k=e('dkey()');if(Math.random()<.14)continue;const g=e('goal()');window.__min=g;const P=e('buildPlan(window.__min)');let items=0,rev=0,nw=0;
  for(const s of P){if(s.k==='words'){rev=s.rev.length;nw=s.nw.length;for(const id of s.rev.concat(s.nw)){items++;const g2=Math.random()<(s.rev.includes(id)?.88:.55)?3:1;window.__a=[id,g2];e('S.w[window.__a[0]]=remember(S.w[window.__a[0]],window.__a[1]===3&&!S.w[window.__a[0]]?4:window.__a[1])')}}
   if(s.k==='lesson'){items+=14;nx[s.u]=(nx[s.u]||0)+1;window.__a=[s.u,Math.random()<.8?3:2];e('if(!S.u[window.__a[0]])S.u[window.__a[0]]=[0,0,0,0,0,0,0,1];rateUnit(window.__a[0],window.__a[1]);S.u[window.__a[0]][8]=dkey()')}
   if(s.k==='drill'){for(const u of s.us){items+=4;window.__a=[u,Math.random()<.85?3:Math.random()<.5?2:1];e('rateUnit(window.__a[0],window.__a[1])')}}
   if(s.k==='listen')items+=s.n;if(s.k==='echo')items+=s.n}
  window.__s=[g*60*(.8+Math.random()*.4),items];e('logDay(d=>{d.s=window.__s[0];d.q=window.__s[1];d.r=Math.round(window.__s[1]*.85);d.l=["words"]})');
  if(d%12===0||d<3)rows.push([k,'goal '+g,P.map(s=>s.k).join('+'),'rev '+rev,'new '+nw,'items '+items,'due left '+e('dueWords().length'),'units due '+e('dueUnits().length'),'units '+e("ORDER.filter(i=>['solid','growing'].includes(unitState(i))).length"),'words '+e('Object.keys(S.w).length'),'level '+e('LVN[level()]')].join(' | '))}
 return{rows,rep:Object.entries(nx).filter(a=>a[1]>3).slice(0,12)}});
console.log(out.rows.join('\n'));console.log('sections taught more than three times:',JSON.stringify(out.rep));console.log(x.errs);await x.close()})();
