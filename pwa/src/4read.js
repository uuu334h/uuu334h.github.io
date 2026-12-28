/* ---------- reading: a word you tap gets a footnote ---------- */
let RT=null;
const wspan=t=>H(t).replace(/[А-Яа-яЁё\u0301]+(?:-[А-Яа-яЁё\u0301]+)*/g,m=>'<span class="wd" data-a="gl" data-v="'+plain(m).toLowerCase()+'">'+m+'</span>');
function linesH(t,hide){return'<div class="rd'+(t.l[0].length===3?' dg':'')+'">'+t.l.map((l,i)=>{const d=l.length===3,ru=l[l.length-2],es=l[l.length-1],h=hide&&d&&l[0]===hide,who=d?'<span class="who">'+l[0]+'.</span>':'';
  return'<div class="ln" data-l="'+i+'">'+(h?'<p class="ru">'+who+'<button class="lk" data-a="rev" data-v="'+i+'">скажи́ сам'+gl('скажи́ сам','say it, then tap').replace('<small>',' <small>')+'</button></p><p class="es">'+H(es)+'</p>':'<p class="ru">'+who+wspan(ru)+'</p><p class="es"'+(RT&&RT.es?'':' hidden')+'>'+H(es)+'</p>')+'</div>'}).join('')+'</div>'}
const textHead=t=>'<div><h1>'+H(t.ru)+'</h1><p class="dim"><i>'+H(t.t)+(t.f?'. '+H(t.f):'')+'</i></p></div>';
const fnFoot=(acts,note)=>foot('<div class="fn"><div id="fn">'+(note||'<p class="dim"><i>Tap a word and its meaning appears here.</i></p>')+'</div></div>'+acts);
const w3=(...b)=>'<div class="w3" style="grid-template-columns:'+b.map(()=>'auto').join(' ')+'">'+b.join('')+'</div>';
function runText(s){const t=TX.find(x=>x.id===s.id);if(!t)return nextStep();RT={t,q:0,es:false};prog(0,3);head(X(),t.lv);stage(textHead(t)+linesH(t));
  fnFoot(w3(btn('','readall','слу́шать','listen'),btn('','alles','перево́д','Spanish'),btn('','tq','вопро́сы','questions')))}
function textQ(){const t=RT.t,q=t.q[RT.q];hush();if(!q){S.tx[t.id]=+now().toFixed(2);save();RT=null;return nextStep()}prog(RT.q+1,t.q.length+1);head(X(),H(t.ru),btn('','retext','текст','text'));
  stage('<p class="q">'+H(q[0])+'</p>',{mid:1});foot(shuffle(q.slice(1)).map((x,i)=>'<button class="opt" data-a="tans" data-v="'+H(x)+'"><i>'+AB[i]+')</i><span>'+H(x)+'</span></button>').join(''))}
function textA(v){const q=RT.t.q[RT.q],ok=v===q[1];clock();count(ok);$$('footer .opt').forEach(x=>{x.removeAttribute('data-a');x.classList.add(x.dataset.v===q[1]?'yes':x.dataset.v===v?'no':'dim')});RT.q++;TAP=textQ;later(textQ,ok?800:1700)}
async function readAll(){const t=RT&&RT.t;if(!t)return;if(RT.play){RT.play=false;hush();$$('.pl').forEach(x=>x.classList.remove('pl'));return}if(!canHear(t.l[0][t.l[0].length-2])&&!voices())return noVoice();RT.play=true;const me=RT;
  for(let i=0;i<t.l.length&&RT===me&&me.play;i++){const el=$('.ln[data-l="'+i+'"]');if(!el)break;$$('.pl').forEach(x=>x.classList.remove('pl'));el.classList.add('pl');el.scrollIntoView({block:'nearest',behavior:'smooth'});if(t.l[i+1])ahead(t.l[i+1][t.l[i+1].length-2]);const ok=await say(t.l[i][t.l[i].length-2],.9);if(!ok)break;if(RT===me&&me.play)await new Promise(r=>setTimeout(r,220))}if(RT===me)me.play=false;$$('.pl').forEach(x=>x.classList.remove('pl'))}
function gloss(k,el){const t=RT&&RT.t,g=t&&(t.g[k]||k.split('-').map(x=>t.g[x]).find(Boolean)),f=$('#fn');$$('.wd.on').forEach(x=>x.classList.remove('on'));if(el)el.classList.add('on');if(!f)return;if(RT)RT.play=false;hush();
  if(!g){f.innerHTML='<p class="dim">'+H(k)+' — no entry</p>';return}
  const w=typeof g==='number'?WX[g]:null,r=w?w.r:g[0],e=w?w.e:g[1],inR=w&&S.w[g]&&S.w[g][0];
  f.innerHTML='<p>'+snd({t:cd(r)})+H(r)+' — '+H(e)+'</p><p class="dim"><i>'+(inR?'already among your words':'<button class="lk" data-a="'+(w?'addw':'addown')+'" data-v="'+(w?g:H(r))+'" data-e="'+H(e)+'">запо́мнить'+gl('запо́мнить','keep this word')+'</button>')+'</i></p>';if(S.p.voice&&canHear(cd(r)))say(cd(r))}
/* ---------- dialogues: read, then take a part ---------- */
function runDialog(s){const t=DG.find(x=>x.id===s.id);if(!t)return nextStep();RT={t,dlg:1,es:false};prog(0,2);head(X(),t.lv);stage(textHead(t)+linesH(t));
  fnFoot(w3(btn('','readall','слу́шать','listen'),btn('','alles','перево́д','Spanish'),btn('','role','я — A','play A','A'),btn('','role','я — B','play B','B')),'<p class="dim"><i>Read it first. Then take one of the two parts and say its lines.</i></p>')}
function role(r){const t=RT.t;RT.r=r;RT.es=false;prog(1,2);hush();stage('<div><h1>'+H(t.ru)+'</h1><p class="dim"><i>You are '+r+'. The Spanish tells you what to say.</i></p></div>'+linesH(t,r));fnFoot(nxB('ddone','Гото́во','done'),'<p class="dim"><i>Say your line out loud, then tap it to check.</i></p>')}
function reveal(i,el){const l=RT.t.l[i],p=el.closest('p');p.innerHTML='<span class="who">'+l[0]+'.</span>'+wspan(l[1]);if(S.p.voice&&canHear(l[1]))say(l[1]);count(true)}
/* ---------- telling and writing ---------- */
let TK=null;
const DICT='<p class="dim"><i>To speak: tap the lines, switch to the Russian keyboard and use its microphone.</i></p>';
const TASK={t:['Расска́з','telling'],w:['Письмо́','writing'],i:['Мой расска́з','my own story']};
function runTalk(s){const L=level(),done=S.wr.filter(w=>w.k==='t').map(w=>w.h),a=SP.talk.filter(t=>rl(t)<=L+(L?1:0)),t=s.task||a.find(t=>!done.includes(t.t))||pick(a);TK={k:'t',task:t.t+'. '+t.d,h:t.t};taskUI(t.t,t.d,t.w)}
function runWrite(s){const L=level(),done=S.wr.filter(w=>w.k==='w').map(w=>w.h),a=SP.write.filter(t=>rl(t)<=L+(L?1:0)),t=s.task||a.find(t=>!done.includes(t.t))||pick(a);TK={k:'w',task:t.t+'. '+plain(t.d)+' About '+t.n+' words.',h:t.t};taskUI(t.t,t.d+' About '+t.n+' words.',null)}
function runIsland(id){const t=SP.islands.find(x=>x.id===id);TK={k:'i',task:'A short prepared talk: '+t.t+'. Questions to cover: '+t.q.map(plain).join(' '),h:t.t,id};
  taskUI(t.t,'Answer these questions in one go, with what is true for you.',null,'<ol class="n">'+t.q.map(q=>'<li>'+H(q)+'</li>').join('')+'</ol><p class="dim">'+t.f.map(H).join(' ')+'</p>',S.il[id]||'')}
function taskUI(h,d,w,extra,val){prog(0,1);head(X(),TASK[TK.k][0]);stage('<div><h1>'+H(h)+'</h1></div><p>'+H(d)+'</p>'+(w?'<p><i>'+w.map(H).join(', ')+'</i></p>':'')+(extra||'')+'<textarea id="mt" lang="ru" autocapitalize="sentences" class="'+(TK.k==='t'?'':'lg')+'">'+H(val||'')+'</textarea>'+DICT,{lab:''});
  foot(nxB('tsave','Гото́во','done'));const x=$('#mt');if(x)x.addEventListener('input',()=>{x.style.height='auto';x.style.height=x.scrollHeight+'px'})}
/* no machine marks it here: you get the text with an exact request, ready to paste for whoever corrects you */
const fixAsk=(task,txt)=>'You are a kind and exact Russian teacher. I speak Spanish natively and English fluently, and my Russian is around '+LVN[level()]+'.\nTask: '+task+'\nMy text (it may come from dictation, so ignore punctuation):\n'+txt+'\n\nPlease: 1) say in one sentence what works; 2) give the whole text corrected, keeping my words where you can; 3) list at most six mistakes, each with the rule in one plain English sentence; 4) give one richer sentence I could add, with its Spanish translation.';
function taskSave(){const t=$('#mt').value.trim();if(t){if(TK.k==='i')S.il[TK.id]=t;S.wr.push({t:Date.now(),k:TK.k,h:TK.h,x:t,q:TK.task});if(S.wr.length>60)S.wr=S.wr.slice(-60);save()}clock();count(true);
  if(!t)return nextStep();stage('<p class="c">Saved.</p><p class="c dim">To have it corrected, copy it with a ready-made request and paste it to your teacher or any assistant.</p>'+(TK.k==='i'?'<p class="c dim">Then come back, write in the corrections and learn it by heart.</p>':''),{mid:1});
  foot('<p class="c">'+lk('fixcopy','скопи́ровать','copy it with the request')+(TK.k==='i'?' &nbsp; '+lk('heart','вы́учить','learn it by heart',TK.id):'')+'</p>'+nxB('nexts','Да́льше','next'))}
/* ---------- by heart: the text fades until only first letters are left ---------- */
let HT=null;
function runHeart(id){const x=S.il[id],t=SP.islands.find(y=>y.id===id);if(!x)return runIsland(id);HT={x,t,k:0};heartUI()}
function heartUI(){const k=HT.k,h=['Read it aloud twice.','A third of the words are gone. Say it all.','Two thirds are gone.','Only first letters. Say it without stopping.'][k];let n=0;prog(k,4);head(X(),H(HT.t.t));
  const body=HT.x.split(/\n+/).map(p=>'<p class="ru">'+p.split(/(\s+)/).map(w=>{if(!/[а-яё]/i.test(w))return H(w);n++;const hide=k===3||(k===1&&n%3===0)||(k===2&&n%3!==1);if(!hide)return H(w);const m=/^([^а-яё]*)([а-яё])(.*?)([^а-яё\u0301]*)$/i.exec(w);return m?H(m[1])+(k===3?m[2]:'')+'<span class="dim">'+'·'.repeat(Math.min(7,plain(m[3]).length+(k===3?0:1)))+'</span>'+H(m[4]):H(w)}).join('')+'</p>').join('');
  stage('<div class="rd">'+body+'</div>',{mid:HT.x.length<260,lab:'<i>'+h+'</i>'});foot('<p class="c">'+lk('hshow','посмотре́ть','look at the text')+'</p>'+nxB('hnext',k<3?'Да́льше':'Гото́во',k<3?'next':'done'))}
/* ---------- numbers, prices, dates by ear ---------- */
let NQ=null;
function runNum(s){NQ={n:s.n||10,i:0};showNum()}
/* one of the recorded numbers of that kind, if there are any */
function heardNum(){const k=Math.random()*5|0;let q;for(let i=0;i<150;i++){q=numItem(k);if(read(q.say)&&!(NQ&&NQ.seen||[]).includes(q.say))break}if(NQ)(NQ.seen=NQ.seen||[]).push(q.say);return q}
function showNum(){if(NQ.i>=NQ.n){NQ=null;return nextStep()}prog(NQ.i,NQ.n);NQ.q=heardNum();NQ.buf='';NQ.done=false;head(X(),'');stage('<div class="c">'+snd({t:NQ.q.say},'xl')+'</div><p class="big" id="nb">&nbsp;</p>'+(canHear(NQ.q.say)||voices()?'':'<p class="c">'+H(NQ.q.say)+'</p>'),{mid:1,lab:'<i>'+NQ.q.q+'</i>'});
  foot('<div class="kb">'+['123','456','789','.0<'].map(r=>'<div>'+Array.from(r).map(c=>'<button style="max-width:none" data-a="nkey" data-v="'+(c==='<'?'&lt;':c)+'">'+(c==='<'?'←':c)+'</button>').join('')+'</div>').join('')+'</div>'+nxB('ncheck','Прове́рить','check'));if(canHear(NQ.q.say)||voices())later(()=>{const b=$('.snd.xl');if(b)soundB(b)},260)}
function numKey(c){if(!NQ||NQ.done)return;NQ.buf=c==='<'?NQ.buf.slice(0,-1):(NQ.buf+c).slice(0,6);$('#nb').innerHTML=H(NQ.buf)||'&nbsp;'}
function numCheck(){const q=NQ.q;if(!NQ.buf||NQ.done)return;NQ.done=true;const v=NQ.buf.replace(/^0+(?=\d)/,''),ok=v===q.ans||(q.alt||[]).includes(NQ.buf);clock();count(ok);const nextN=()=>{hush();NQ.i++;showNum()};
  stage('<p class="big">'+(ok?'':'<s class="dim">'+H(NQ.buf)+'</s> ')+'<span'+(ok?'':' class="red"')+'>'+H(q.ans)+'</span></p><p class="q c">'+H(q.ru)+'</p>',{mid:1});if(ok){foot('');turnPage(nextN,q.say,1)}else{foot(nxB('tap','Да́льше','next'));TAP=nextN;if(canHear(q.say))say(q.say)}}
/* ---------- endless practice ---------- */
const CNM={prep:'Prepositional',acc:'Accusative',gen:'Genitive',dat:'Dative',ins:'Instrumental'};
let GS={c:['prep','acc','gen'],a:1,n:'b',v:[],t:0};
function runGym(s){const g=GS,L=[];for(let i=0;i<(s.n||10);i++){let it=null;if(g.v.length&&(!g.c.length||Math.random()<g.v.length/(g.v.length+g.c.length)))it=verbItem(pick(g.v));else it=gymItem(g.c,g.a===2?Math.random()<.5:g.a,g.n);if(it)L.push({u:'',it})}ask(L,{typed:!!g.t,done:()=>nextStep()})}
/* ---------- the test ---------- */
const PG=[['Nouns and adjectives','gender plural eto poss adj adv'],['Present tense','v1 v2 v2mut v1b virr vova vrefl'],['Past and future','past pastirr budu'],['Questions and short sentences','quest umenya noone conj1'],['Prepositional','prep1 prep2 prepadj prepabout'],['Accusative','accinan accanim accadj accpron gdekuda acctime'],['Genitive','gensg genno genprep gennum'],['Numbers, dates, clock','nums ordnum clock instime'],['Genitive in the plural','genadj genpl1 genpl2 accpl'],['Dative','datpron datsg datimp datprep datadj'],['Instrumental','inssg insbe insprep insadj'],['Pairs of verbs','asp1 asp3 asp4 imper1'],['Going and coming','motion1 motion2 motion3'],['Longer sentences','conj2 kotor comp modal'],['B1 topics','cond chtoby indef verbgov timecl'],['B2 topics','nelzya prepform connect evenif']].map(x=>[x[0],x[1].split(' ')]);
let PT=null;
function runPlace(){if(!S.tr)S.tr={i:0,r:{},w:{}};PT=S.tr;progF=f=>PT?(PT.i+f*.96)/(PG.length+2):1;placeNext()}
/* the second test asks different sentences from the first */
const pq=(id,n)=>{const a=UX[id].d.filter(d=>d.p);return a[(n+S.pls.length)%a.length]};
function placeNext(){save();const T=PG.length;ses.i=0;ses.steps=[{k:'place'}];
  if(PT.i===0&&!PT.ok){head(X(),'');stage('<h1 class="c">Прове́рка</h1><div class="rule"></div><p>First sentences with a gap, then some words, then a few recordings. It takes about 12 minutes, and you can stop halfway and go on later.</p><p>Don’t guess. «Не зна́ю» is the most useful answer here, because whatever you admit to comes back first.</p>',{mid:1});foot(goB('pgo','Нача́ть','start'));return}
  if(PT.i<T){const us=PG[PT.i][1];
    if(PT.i>=14){const s=[8,9,10,11,12,13].map(g=>PG[g][1].filter(u=>PT.r[u]===2).length/PG[g][1].length).reduce((a,b)=>a+b,0)/6;if(s<(PT.i===14?.55:.75)){PT.i=16;return placeNext()}}
    const later_=PT.i>=8,first=later_?us.slice(0,2):us,mk=(u,n)=>({u,it:pq(u,n),quiet:1});
    ask(first.map(u=>mk(u,0)),{test:1,idk:1,typed:false,done:by=>{const bad=[];first.forEach(u=>{const b=by[u]||[0,1];PT.r[u]=b[0]?2:0;if(!b[0])bad.push(u)});
      if(later_&&bad.length>=2){us.slice(2).forEach(u=>PT.r[u]=-1);PT.i++;return placeNext()}
      const again=bad.map(u=>mk(u,1)).concat((later_?us.slice(2):[]).map(u=>mk(u,0)));if(!again.length){PT.i++;return placeNext()}
      ask(again,{test:1,idk:1,typed:false,done:b2=>{for(const u in b2)PT.r[u]=bad.includes(u)?(b2[u][0]?1:0):(b2[u][0]?2:0);PT.i++;placeNext()}})}});return}
  if(PT.i<T+1)return placeWords();
  if(PT.i<T+2){const c=[];[0,0,1,1,2].forEach((l,j)=>{const a=LC.map((x,i)=>i).filter(i=>LC[i][4]===l&&LC[i][3]===0&&norm(LC[i][1]).split(' ').length>=3);c.push(a[(j*37+11+S.pls.length*17)%a.length])});return runListen({clips:c,done:()=>{LQ=null;PT.i++;placeDone()}})}
  placeDone()}
function placeWords(){const A4=[W.filter(w=>w.b),W.filter(w=>w.l==='A1'&&!w.b),W.filter(w=>w.l==='A2'),W.filter(w=>w.l==='B1')],n=[10,5,6,4],L=[];A4.forEach((a,i)=>{const d=a.length/n[i];for(let j=0;j<n[i];j++)L.push([i,a[Math.min(a.length-1,Math.floor(j*d+Math.random()*d))]])});let i=0;
  const show=()=>{const x=L[i];if(!x){PT.w=[0,1,2,3].map(g=>L.filter(y=>y[0]===g&&y[2]).length/n[g]);PT.wl=L.map(y=>[y[1].i,y[2]?1:0]);PT.i++;return placeNext()}const w=x[1],o=shuffle([w.e].concat(shuffle(W.filter(y=>y.k===w.k&&y.e!==w.e)).slice(0,3).map(y=>y.e)));
    head(X(),'');stage('<p class="big'+(w.r.length>13?' m':'')+'">'+H(w.r)+'</p>',{mid:1});prog(i,L.length);
    foot(o.map((e,j)=>'<button class="opt l" data-a="pw" data-v="'+H(e)+'"><i>'+AB[j]+')</i><span>'+H(e)+'</span></button>').join('')+'<button class="opt l" data-a="pw" data-v=""><i>—</i><span class="dim">не зна́ю</span></button>')};
  PT.ans=v=>{const x=L[i];if(!x)return;const ok=v===x[1].e;x[2]=ok;clock();count(ok);$$('footer .opt').forEach(b=>{b.removeAttribute('data-a');b.classList.add(b.dataset.v===x[1].e?'yes':b.dataset.v===v?'no':'dim')});i++;later(show,ok?380:1000)};show()}
function placeDone(){const t=now(),r=PT.r,before=S.pls.length?S.pls[S.pls.length-1]:null,f=x=>+x.toFixed(3);
  for(const u in r){if(!UX[u])continue;const v=r[u],o=S.u[u],has=o&&o[0];
    if(v===2){if(!has||o[0]<12)S.u[u]=[12,5,f(t),f(t+2+Math.random()*9),1,0,has?o[6]:0,1]}
    else if(v===1){if(!has||o[0]>3)S.u[u]=[3,6,f(t),f(t+1+Math.random()*2),1,0,has?o[6]:0,1]}
    else if(v===0)S.u[u]=[0,0,f(t),0,0,0,has?o[6]:0,1]}
  (PT.wl||[]).forEach(x=>{if(!S.w[x[0]])S.w[x[0]]=remember(null,x[1]?4:1)});
  const pct=PG.map(g=>{const a=g[1].filter(u=>r[u]!=null);return[g[0],a.length?Math.round(100*a.reduce((s,u)=>s+Math.max(0,r[u]),0)/(2*g[1].length)):null]});
  const kn=PT.w||[0,0,0,0],est=Math.round(kn[0]*W.filter(w=>w.b).length+kn[1]*W.filter(w=>w.l==='A1'&&!w.b).length+kn[2]*W.filter(w=>w.l==='A2').length+kn[3]*W.filter(w=>w.l==='B1').length);
  S.pls.push({d:dkey(),p:pct,w:est});S.p.placed=dkey();S.tr=null;S.day=null;PT=null;clock();saveNow();
  const lv=level();head('','');$('.line i').style.width='100%';
  stage('<div><h1 class="c">'+(lv===0?'You are inside A1':lv===1?'A1 stands, you are inside A2':lv===2?'You are inside B1':'You are at B2')+'</h1></div><div class="rule"></div>'+plsH(S.pls.length-1)+'<p>You recognise about '+est+' of the '+W.length+' words in this book. The official exam expects 780 for A1 and 1,300 for A2. It is an estimate from 25 words.</p><p>What fell over comes back first, one thing at a time. You don’t have to choose anything.</p>');foot(goB('quit','Гото́во','done'))}
/* one test, with the one before it alongside */
function plsH(i){const a=S.pls[i],b=S.pls[i-1];if(!a)return'';const dt=d=>'<th style="text-align:right">'+fdate(d).replace(/ \d{4}$/,'')+'</th>';return'<div class="tw"><table>'+(b?'<tr><th></th>'+dt(b.d)+dt(a.d)+'</tr>':'')+a.p.map((x,j)=>x[1]==null&&!(b&&b.p[j][1]!=null)?'':'<tr><td style="color:var(--ink)">'+H(x[0])+'</td>'+(b?'<td class="dim" style="text-align:right">'+(b.p[j][1]==null?'':b.p[j][1]+'%')+'</td>':'')+'<td style="text-align:right"'+(x[1]!=null&&x[1]<50?' class="red"':'')+'>'+(x[1]==null?'':x[1]+'%')+'</td></tr>').join('')+'</table></div>'}
