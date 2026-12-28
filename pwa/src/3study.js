/* ---------- the page: a line for how far you are, a running head, the text, the answers ---------- */
const R=$('#app'); let TAP=null,timer=null,turnK=0;
const TRI='<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M1.6.9v8.2L9 5z"/></svg>';
const CK='<svg viewBox="0 0 12 12" width="13" height="13" role="img" aria-label="done"><path d="M1.5 6.6 4.6 10 10.8 1.6" fill="none" stroke="currentColor" stroke-width="1.1"/></svg>';
const snd=(o,cls)=>'<button class="snd '+(cls||'')+'" data-a="snd" aria-label="Listen" '+(o.c!=null?'data-c="'+o.c+'"':'data-t="'+H(o.t)+'"')+'>'+TRI+'</button>';
/* the interface is in Russian, and each word loses its translation once you have used it a few times */
const gl=(ru,en)=>en&&S.p.gl&&(S.g[ru]||0)<7?'<small>'+en+'</small>':'';
const btn=(c,a,ru,en,v,x)=>'<button class="'+c+'" data-a="'+a+'" data-w="'+ru+'"'+(v!=null?' data-v="'+H(v)+'"':'')+(x||'')+'>'+ru+gl(ru,en)+'</button>';
/* a short instruction above the page; it too loses its translation with use */
const tx=(ru,en)=>{const h='<i>'+ru+gl(ru,en)+'</i>';S.g[ru]=(S.g[ru]||0)+.34;return h};
const goB=(a,ru,en,v)=>btn('go',a,ru,en,v), nxB=(a,ru,en,v)=>btn('nx',a,ru,en,v), lk=(a,ru,en,v,x)=>btn('lk',a,ru,en,v,x);
function frame(){R.innerHTML='<div class="line"><i></i></div><header></header><p class="lab"></p><main><div class="pg"></div></main><footer></footer>'}
function head(l,m,r){$('header').innerHTML=(l||'<button aria-hidden="true" tabindex="-1"></button>')+'<span>'+(m||'')+'</span>'+(r||'<button aria-hidden="true" tabindex="-1"></button>')}
function stage(h,o){o=o||{};turnK++;clearTimeout(timer);TAP=o.tap||null;R.className=o.mid?'mid':'';$('.lab').innerHTML=o.lab||'';const p=$('.pg');p.className='pg'+(o.cls?' '+o.cls:'');p.innerHTML=h;$('main').scrollTop=0}
const foot=h=>{$('footer').innerHTML=h||''};
const later=(fn,ms)=>{clearTimeout(timer);const k=turnK;timer=setTimeout(()=>{if(k===turnK)fn()},ms)};
let toastT;function toast(m){let t=$('.toast');if(!t){t=document.createElement('div');t.className='toast';t.setAttribute('role','status');R.append(t)}t.textContent=m;clearTimeout(toastT);toastT=setTimeout(()=>{const x=$('.toast');if(x)x.remove()},2800)}
function slip(h){noSlip();const v=document.createElement('div');v.className='veil';const p=document.createElement('div');p.className='slip';p.innerHTML='<div>'+h+'</div>';R.append(v,p)}
function noSlip(){$$('.slip,.veil').forEach(e=>e.remove())}
function soundB(b,rate){const c=b.dataset.c;const was=b.classList.contains('on');hush();if(was)return;const p=c!=null&&c!==''?playClip(+c,rate||1):say(b.dataset.t);b.classList.add('on');p.then(ok=>{b.classList.remove('on');if(!ok&&!voices()&&(c==null||c===''))noVoice()})}
const noVoice=()=>toast('This phone has no Russian voice yet. See Настройки.');
/* ---------- a sitting: one run through the steps of the day ---------- */
const ses={on:false,steps:[],i:0,q:0,r:0,t:0,wrongs:[],free:false};
let tick=0;
/* counts working time only: a long silence between taps doesn't count as study */
const CAP={text:240,dialog:240,talk:300,write:600,isl:600,lesson:150,heart:300};
function clock(){if(!ses.on||document.hidden)return;const n=Date.now(),sk=ses.steps[ses.i];const d=Math.min(sk&&CAP[sk.k]||45,(n-tick)/1000);tick=n;if(d>0){ses.t+=d;logDay(x=>{x.s=Math.round((x.s+d)*10)/10})}}
function openSession(steps,free){hush();noSlip();ses.on=true;ses.steps=steps;ses.i=0;ses.q=ses.r=ses.t=0;ses.wrongs=[];ses.free=!!free;progF=null;tick=Date.now();frame();runStep()}
const X=()=>btn('','quit','закры́ть','close');
let progF=null;
const prog=(a,b)=>{const n=ses.steps.length,l=$('.line i');if(l)l.style.width=Math.min(100,100*(progF?progF(b?a/b:0):(ses.i+(b?a/b:0))/n))+'%'};
const NEEDS={words:['words','listen'],lesson:['units','gym'],drill:['units','gym'],listen:['listen'],echo:['listen'],text:['texts','words'],dialog:['texts','words'],talk:['speak','units'],write:['speak','units'],isl:['speak','units'],heart:['speak','units'],place:['units','words','listen'],gym:['gym','units']};
async function runStep(){const s=ses.steps[ses.i];if(!s)return finish();prog(0,1);head(X());
  const need=(NEEDS[s.k]||[]).filter(n=>!loading[n]||!loading[n].ok);if(need.length){stage('',{});foot('');try{await Promise.all(need.map(load))}catch(e){stage('<p class="c">This part didn’t load. Check the connection once, and after that it works without one.</p>',{mid:1});foot(goB('retry','Ещё раз','try again'));return}}
  if(!ses.on)return;
  ({words:runWords,lesson:runLesson,drill:runDrill,listen:runListen,echo:runEcho,text:runText,dialog:runDialog,talk:runTalk,write:runWrite,num:runNum,place:runPlace,gym:runGym,isl:x=>runIsland(x.id),heart:x=>runHeart(x.id)}[s.k])(s)}
function nextStep(){hush();clock();const s=ses.steps[ses.i];if(s&&!ses.free&&KN[s.k]){logDay(d=>{if(!d.l.includes(s.k))d.l.push(s.k)});if(S.day&&S.day.k===dkey()&&!S.day.done.includes(s.k)){S.day.done.push(s.k);save()}}ses.i++;runStep()}
function count(ok){ses.q++;if(ok)ses.r++;logDay(d=>{d.q++;if(ok)d.r++})}
function quit(){hush();clock();stopRec();ses.on=false;Q=null;LQ=null;saveNow();frame();render()}
function finish(){clock();hush();saveNow();const k=dkey(),m=mark(k),acc=ses.q?Math.round(100*ses.r/ses.q):null,min=Math.round(ses.t/60),wr=ses.wrongs.filter((w,i,a)=>a.findIndex(x=>x.h===w.h)===i).slice(0,5);
  prog(1,1);head('','');
  stage('<p class="c" style="font-size:86px;line-height:1">'+(m||'·')+'</p><p class="c">'+(m?({5:'Отли́чно.',4:'Хорошо́.',3:'Есть.'})[m]:'Есть.')+'</p><p class="c dim">'+(min<1?'Under a minute':min+(min===1?' minute':' minutes'))+(acc!==null?', '+acc+'% right':'')+'. Today: '+Math.round(dayMin(k))+' of '+goal()+' minutes.</p>'+
   (wr.length?'<div class="rule"></div><p class="dim"><i>These come back by themselves:</i></p>'+wr.map(w=>'<div><p>'+w.h+'</p><p class="es">'+H(w.e)+'</p></div>').join(''):''),{mid:wr.length<3});
  foot(goB('quit','Гото́во','done')+(ses.free||dayMin(k)<goal()?'':'<p class="c">'+lk('more5','ещё пять мину́т','five more minutes')+'</p>'))}
/* ---------- one question ---------- */
let Q=null; const AB=['а','б','в','г','д'];
const bsT=b=>H(b.replace(', several',', pl.'));
function ask(list,opt){Q={list,i:0,done:opt.done,typed:opt.typed,by:{},re:{},opt};showQ()}
function showQ(){const e=Q.list[Q.i];if(!e){const d=Q.done,b=Q.by;Q=null;return d(b)}prog(Q.i,Q.list.length);
  const p=parseItem(e.it);Q.p=p;Q.ok=null;if(S.p.voice)ahead(p.pre+p.ans+p.post);const u=UX[e.u],t=Q.opt.test;
  Q.type=!!(p.base&&(e.again?false:Q.typed===true||(Q.typed==='auto'&&S.p.type&&(st(e.u)||[])[0]>=5))&&!/ /.test(p.ans.trim())||(p.base&&p.opts.length<3));
  /* the topic is not named, because noticing which rule is needed is half of the exercise */
  head(X(),e.lab?H(e.lab):'',u&&!t&&!e.quiet?btn('','rule','пра́вило','rule'):'');
  const sm=p.pre.length+p.post.length>66;
  stage('<p class="q'+(sm?' s':'')+'" id="sent">'+H(p.pre)+(Q.type?'<span class="in" id="ty"></span>':'<span class="gap">…</span>')+H(p.post)+(p.base?' <span class="bs">('+bsT(p.base)+')</span>':'')+'</p><p class="es">'+H(e.it.e)+'</p><div id="fb"></div>',{mid:1});
  if(Q.type){Q.buf=pre0(p.base,p.ans);drawKb()}
  else foot('<div>'+shuffle(p.opts).map((x,i)=>'<button class="opt" data-a="opt" data-v="'+H(x)+'"><i>'+AB[i]+')</i><span>'+H(x)+'</span></button>').join('')+(Q.opt.idk?'<button class="opt" data-a="idk"><i>—</i><span class="dim">не зна́ю'+gl('не зна́ю','I don’t know').replace('<small>',' <small>')+'</span></button>':'')+'</div>')}
/* what base and answer share is written for you, the ending is yours */
function pre0(b,a){b=plain(b.split(',')[0]).trim();a=plain(a);let i=0;while(i<b.length&&i<a.length&&b[i].toLowerCase()===a[i].toLowerCase())i++;if(i>=a.length)i=Math.max(0,a.length-1);if(i<2)i=0;return a.slice(0,i)}
const KB=['йцукенгшщзхъ','фывапролджэ','ячсмитьбюё'];
function drawKb(){$('#ty').textContent=Q.buf;foot('<div class="kb">'+KB.map((r,i)=>'<div>'+Array.from(r).map(c=>'<button data-a="key" data-v="'+c+'">'+c+'</button>').join('')+(i===2?'<button class="wd" data-a="key" data-v="&lt;" aria-label="Delete">←</button>':'')+'</div>').join('')+'</div>'+nxB('typed','Прове́рить','check'))}
function key(c){if(!Q||!Q.type||Q.ok!==null)return;if(c==='<')Q.buf=Q.buf.slice(0,-1);else Q.buf+=c;const t=$('#ty');if(t)t.textContent=Q.buf}
/* a right answer turns the page by itself, a wrong one waits until you have read it */
function turnPage(fn,txt,voice){const k=turnK,t0=Date.now(),min=Math.max(1000,plain(txt).length*40);const nextP=()=>{if(k!==turnK)return;hush();fn()};TAP=nextP;
  const end=()=>{if(k===turnK&&S.p.turn)later(nextP,Math.max(260,min-(Date.now()-t0)))};if(voice&&S.p.voice&&canHear(txt))say(txt).then(end);else end();if(!S.p.turn)foot(nxB('tap','Да́льше','next'))}
const nextQ=()=>{Q.i++;showQ()};
function answer(v){if(!Q||Q.ok!==null)return;const e=Q.list[Q.i],p=Q.p,ok=v!==null&&(Q.type?norm(v)===norm(p.ans):v===p.ans);Q.ok=ok;clock();count(ok);
  const b=Q.by[e.u]||(Q.by[e.u]=[0,0,0]);if(!e.again){b[1]++;if(ok)b[0]++}else if(ok)b[2]++;
  $('#sent').innerHTML=H(p.pre)+(ok?'<b>'+H(p.ans)+'</b>':(v?'<s>'+H(v)+'</s>':'')+'<b class="red">'+H(p.ans)+'</b>')+H(p.post);
  $$('footer .opt').forEach(x=>{x.removeAttribute('data-a');const r=x.dataset.v===p.ans;x.classList.add(r?'yes':x.dataset.v===v?'no':'dim')});
  if(Q.opt.test){const q=Q;later(()=>{if(Q===q&&ses.on)nextQ()},ok?420:1000);TAP=null;return}
  const full=p.pre+p.ans+p.post;
  if(!ok){ses.wrongs.push({h:H(p.pre)+'<span class="red">'+H(p.ans)+'</span>'+H(p.post),e:e.it.e});addErr({k:'g',u:e.u,q:e.it.r,g:v||'',a:p.ans});if(!e.again&&!Q.re[Q.i]){Q.re[Q.i]=1;Q.list.splice(Math.min(Q.list.length,Q.i+4),0,Object.assign({},e,{again:1}))}}
  if(ok){if(Q.type)foot('');return turnPage(nextQ,full,1)}
  const u=UX[e.u],why=e.it.w||(e.it.cs?CNM[e.it.cs]+': '+p.base.replace(', several','')+' → '+p.ans:u&&u.rule)||'';
  $('#fb').innerHTML=why?'<p class="why">'+(u&&u.no?'<span class="dim">§ '+u.no+'.</span> ':'')+H(why)+'</p>':'';
  if(S.p.voice&&canHear(full))say(full);foot(nxB('nextq','Да́льше','next'));TAP=()=>A.nextq()}
const accGrade=(a,n)=>{const x=n?a/n:0;return x>=.75?3:x>=.5?2:1};
/* ---------- exercises, topics mixed ---------- */
function runDrill(s){const per=s.us.length===1?8:s.us.length===2?5:4;let L=[];s.us.forEach(id=>{L=L.concat(unitItems(id,per))});
  if(s.us.length>1)L=shuffle(L);ask(L,{typed:'auto',done:by=>{for(const id in by){if(!UX[id])continue;const a=by[id];rateUnit(id,accGrade(a[0],a[1]));S.u[id][6]=(S.u[id][6]||0)+a[1]}save();nextStep()}})}
/* ---------- a section of the book: idea, examples, a question on each idea, then practice ---------- */
let L1=null;
function runLesson(s){const u=UX[s.u];L1={u,k:0,by:[0,0]};if(!S.u[u.id])S.u[u.id]=[0,0,0,0,0,0,0,1];lessonPart()}
/* wide rows are set the way a textbook sets them: я, ты, он on the left, мы, вы, они on the right */
function fit(r){const w=r[0].length,a=[].concat.apply([],r);if(r.length===1&&w===6)return[0,1,2].map(i=>[a[i],a[i+3]]);if(r.length===1&&w>3)return a.map(x=>[x]);
  if(w>=4&&(a.every(x=>/^\d/.test(x))||plain(a[0])==='первый')){const h=Math.ceil(a.length/2);return a.slice(0,h).map((x,i)=>[x,a[i+h]||''])}if(w>=5&&r.length<=3)return r[0].map((x,i)=>r.map(y=>y[i]));return r}
const tab=(rows0,eq,rows=fit(rows0))=>'<div class="tw"><table'+(eq?' class="eq"':'')+'>'+rows.map(r=>'<tr>'+r.map(c=>'<td>'+H(c)+'</td>').join('')+'</tr>').join('')+'</table></div>';
const exL=(ru,es,c)=>'<div class="ex">'+snd(c!=null?{c}:{t:ru.replace(/→/g,', ')})+'<div><p>'+H(ru)+'</p>'+(es?'<p class="es">'+H(es)+'</p>':'')+'</div></div>';
const partH=p=>'<p>'+H(p.s)+'</p>'+(p.t?tab(p.t,1):'')+((p.x||[]).length?'<div>'+p.x.map(x=>exL(x[0],x[1])).join('')+'</div>':'');
function lessonPart(){const u=L1.u,k=L1.k,p=u.steps[k];if(p)(p.x||[]).forEach(x=>ahead(x[0].replace(/→/g,', ')));if(!p){return ask(unitItems(u.id,8),{typed:false,done:by=>{const a=by[u.id]||[0,1];rateUnit(u.id,accGrade(a[0]+L1.by[0],a[1]+L1.by[1]));S.u[u.id][8]=dkey();S.u[u.id][6]=(S.u[u.id][6]||0)+a[1];save();nextStep()}})}
  prog(k,u.steps.length+4);head(X(),'§ '+u.no);stage((k===0?'<div><h1>'+H(u.ru)+'</h1><p class="dim"><i>'+H(u.t)+'</i></p></div>':'')+partH(p));
  foot(nxB('lesq',p.q&&p.q.length?'Попро́бовать':'Да́льше',p.q&&p.q.length?'try it':'next'))}
function lessonQ(){const u=L1.u,p=u.steps[L1.k];L1.k++;if(!p.q||!p.q.length)return lessonPart();ask(p.q.map(it=>({u:u.id,it,quiet:1,lab:'§ '+u.no})),{typed:false,done:by=>{const b=by[u.id]||[0,0];L1.by[0]+=b[0];L1.by[1]+=b[1];lessonPart()}})}
/* ---------- words ---------- */
let WQ=null;
function runWords(s){const L=[];s.rev.forEach(id=>L.push({id}));const ins=s.nw.map(id=>({id,nw:1})),gap=Math.max(1,Math.floor(L.length/(ins.length+1)));ins.forEach((x,i)=>L.splice(Math.min(L.length,(i+1)*gap+i),0,x));
  if(!L.length)return nextStep();WQ={L,i:0};showW()}
const GEN={m:'он',f:'она́',n:'оно́',pl:'они́'};
/* the forms, set the way a dictionary sets them */
function wForms(w){const o=[];if(w.k==='v'&&w.f)w.f.filter(Boolean).forEach(f=>o.push(f.slice(0,3).join(', ')+(f[3]?'; '+f.slice(3).join(', '):'')));
  if(w.k==='n')o.push([w.s?GEN[w.s]:'',w.x?'не меня́ется':'',w.f&&w.f[0]?'нет '+w.f[0]:'',w.f&&w.f[1]?'мн. '+w.f[1]:'',w.f&&w.f[2]?'мно́го '+w.f[2]:''].filter(Boolean).join(', '));
  if(w.k==='a'&&w.f)o.push(w.f.slice(0,3).join(', ')+(w.f[3]?'; '+w.f[3]:''));return o.filter(Boolean).map(x=>'<p class="dim c"><i>'+H(x)+'</i></p>').join('')}
function exOf(w,n){const o=[];if(w.c!=null&&LC[w.c])o.push({r:LC[w.c][1],e:LC[w.c][2],c:w.c});(w.x2||[]).forEach(x=>o.push({r:x[0],e:x[1]}));return o.slice(0,n||1)}
const cd=x=>x.replace(/ – /g,', ');
/* the word can be heard as often as you like, on both sides of the card */
const hearW=w=>canHear(cd(w.r))?'<p class="c hw">'+snd({t:cd(w.r)})+'</p>':'';
function cardH(w,n){return'<div><p class="big'+(w.r.length>13?' m':'')+'">'+H(w.r)+'</p>'+hearW(w)+wForms(w)+'</div><div class="rule"></div><p class="mean">'+H(w.e)+'</p>'+(w.g?'<p class="c dim"><i>'+H(w.g)+'</i></p>':'')+(exOf(w).length?'<div style="padding-top:8px">'+exOf(w,n||1).map(x=>exL(x.r,x.e,x.c)).join('')+'</div>':'')}
function showW(){const e=WQ.L[WQ.i];if(!e){WQ=null;return nextStep()}prog(WQ.i,WQ.L.length);const w=word(e.id);if(!w){WQ.i++;return showW()}WQ.w=w;const s=S.w[e.id];
  const prod=!e.nw&&!e.again&&s&&s[0]>=7&&w.k!=='o';WQ.prod=prod;const x=exOf(w)[0];head(X(),'');const lab=e.nw?(w.b||w.l==='A1'?tx('по́мнишь?','do you remember it?'):tx('но́вое','new')):prod?tx('как по-ру́сски?','how do you say it in Russian?'):tx('что э́то?','what does it mean?');
  stage(prod?'<p class="big m">'+H(w.e)+'</p>'+(x?'<p class="c dim">'+H(x.e)+'</p>':''):'<div><p class="big'+(w.r.length>13?' m':'')+'">'+H(w.r)+'</p>'+hearW(w)+'</div>'+(x&&w.k!=='p'?'<p class="c dim">'+H(x.r)+'</p>':''),{mid:1,tap:flip,lab});
  foot(nxB('flip','Показа́ть','show'));if(!prod&&S.p.voice&&canHear(cd(w.r)))say(cd(w.r));if(x)x.c!=null?getPack(LC[x.c][5]).catch(()=>{}):ahead(x.r);[1,2].forEach(k=>{const n=WQ.L[WQ.i+k],q=n&&word(n.id);if(q)ahead(cd(q.r))})}
function flip(){const w=WQ&&WQ.w;if(!w)return;hush();stage(cardH(w),{mid:1});if(S.p.voice){const x=exOf(w)[0];if(x&&x.c!=null)playClip(x.c);else if(WQ.prod&&canHear(cd(w.r)))say(cd(w.r))}
  foot('<div class="w3">'+btn('','grade','нет','no',1)+btn('','grade','почти́','almost',2)+btn('','grade','да','yes',3)+'</div>')}
function grade(g){const e=WQ.L[WQ.i],id=e.id,o=S.w[id];clock();
  if(!e.again){S.w[id]=remember(o,e.nw&&!o&&g===3?4:g);save();if(!e.nw||g===3)count(g>1);if(e.nw)logDay(d=>d.n=(d.n||0)+1);if(g===1&&o)ses.wrongs.push({h:H(WQ.w.r),e:WQ.w.e})}
  if(g===1&&(e.again||0)<2)WQ.L.splice(Math.min(WQ.L.length,WQ.i+5),0,{id,again:(e.again||0)+1});WQ.i++;showW()}
/* ---------- listening ---------- */
let LQ=null;
function runListen(s){const c=s.clips||nextClips(s.n);LQ={c,i:0,done:s.done||(()=>{c.forEach(i=>{S.p.lp[LC[i][4]]=(S.p.lp[LC[i][4]]||0)+1});save();LQ=null;nextStep()})};c.slice(0,3).forEach(i=>getPack(LC[i][5]).catch(()=>{}));showL()}
function showL(){const i=LQ.c[LQ.i];if(i==null)return LQ.done();prog(LQ.i,LQ.c.length);const c=LC[i],n=norm(c[1]).split(' ').length;LQ.m=n>=3&&n<=8&&LQ.i%3!==0?'tiles':'mean';
  const nx=LQ.c[LQ.i+1];if(nx!=null)getPack(LC[nx][5]).catch(()=>{});head(X(),'');const lab=LQ.m==='tiles'?tx('собери́ фра́зу','listen and build the sentence'):tx('что э́то зна́чит?','listen, what does it mean?');
  const play='<div class="c">'+snd({c:i},'xl')+'</div><p class="c">'+btn('lk','slow','ме́дленно','slowly',i)+'</p>';
  if(LQ.m==='tiles'){const w=plain(c[1]).replace(/[«»"“”,.!?…:;()]/g,'').replace(/\s[–—-]\s/g,' ').split(/\s+/).filter(Boolean).map(x=>x.toLowerCase());const extra=shuffle(plain(LC[(i*7+13)%LC.length][1]).replace(/[^А-Яа-яЁё\s-]/g,'').toLowerCase().split(/\s+/).filter(x=>x.length>1&&!w.includes(x))).slice(0,2);LQ.w=w;LQ.t=shuffle(w.concat(extra));LQ.a=[];stage(play+'<div class="al"></div>',{mid:1,lab});drawT()}
  else{const o=shuffle([i].concat(shuffle(LC.map((x,j)=>j).filter(j=>j!==i&&LC[j][4]===c[4]&&LC[j][3]===c[3]&&Math.abs(LC[j][2].length-c[2].length)<18)).slice(0,2)));stage(play,{mid:1,lab});foot(o.map((j,q)=>'<button class="opt l" data-a="mean" data-v="'+j+'"><i>'+AB[q]+')</i><span>'+H(LC[j][2])+'</span></button>').join(''))}
  later(()=>{const b=$('.snd.xl');if(b)soundB(b)},260)}
function drawT(){$('.al').innerHTML=LQ.a.map((k,j)=>'<button data-a="tdel" data-v="'+j+'">'+H(LQ.t[k])+'</button>').join('');foot('<div class="tl">'+LQ.t.map((w,k)=>'<button data-a="tadd" data-v="'+k+'"'+(LQ.a.includes(k)?' disabled':'')+'>'+H(w)+'</button>').join('')+'</div>'+nxB('tcheck','Прове́рить','check'))}
function doneL(ok){const i=LQ.c[LQ.i],c=LC[i];clock();count(ok);if(!ok){ses.wrongs.push({h:H(c[1]),e:c[2]});addErr({k:'l',c:c[0],q:c[1],a:c[2]})}
  head(X(),'');stage((ok?'':'<p class="c red"><i>'+(LQ.m==='tiles'&&LQ.a.length?H(LQ.a.map(k=>LQ.t[k]).join(' ')):'не то')+'</i></p>')+'<p class="q c">'+H(c[1])+'</p><p class="es c">'+H(c[2])+'</p><div class="c">'+snd({c:i},'xl')+'</div>',{mid:1});
  foot(nxB('nextl','Да́льше','next'));TAP=()=>A.nextl();later(()=>{const b=$('.snd.xl');if(b)soundB(b)},200)}
/* ---------- aloud: hear it, say it, hear both ---------- */
let EQ=null,rec=null,srOff=null;
const SRC=window.SpeechRecognition||window.webkitSpeechRecognition;
const canRec=()=>!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&window.MediaRecorder);
function runEcho(s){const own=!s.clips;EQ={c:s.clips||echoClips(s.n),i:0,done:()=>{if(own)S.p.ep+=EQ.c.length;save();dropRec();EQ=null;nextStep()}};if(!EQ.c.length)return nextStep();EQ.c.slice(0,2).forEach(i=>getPack(LC[i][5]).catch(()=>{}));showE()}
function dropRec(){if(EQ&&EQ.url){URL.revokeObjectURL(EQ.url);EQ.url=null}}
function showE(){const i=EQ.c[EQ.i];if(i==null)return EQ.done();dropRec();EQ.heard=0;prog(EQ.i,EQ.c.length);const c=LC[i];head(X(),'');
  stage('<p class="q c" id="sent">'+H(c[1])+'</p><p class="es c">'+H(c[2])+'</p><div class="c">'+snd({c:i},'xl')+'</div><p class="c dim" id="est">&nbsp;</p>',{mid:1,lab:tx('повтори́ вслух','listen, then say it out loud')});echoFoot();later(()=>{const b=$('.snd.xl');if(b)soundB(b)},260)}
function echoFoot(){if(EQ.heard&&!EQ.url)return foot('<div class="w3">'+btn('','esr','ещё раз','again')+(canRec()&&!EQ.norec?btn('','erec','записа́ть','record'):'<span></span>')+btn('','enext','да́льше','next')+'</div>');
  foot((EQ.url?'<div class="w3">'+btn('','erec','ещё раз','again')+btn('','ecmp','сравни́ть','compare')+btn('','enext','да́льше','next')+'</div>':canRec()&&!EQ.norec?nxB('erec','Записа́ть себя́','record yourself'):nxB('enext','Сказа́л','I said it'))+
  '<p class="c">'+(SRC&&!EQ.nosr?lk('esr','спроси́ телефо́н','let the phone check'):'')+(EQ.url||EQ.norec||!canRec()?'':' '+lk('enext','без за́писи','just say it'))+'</p>')}
function stopRec(){if(rec){const r=rec;rec=null;clearTimeout(r.t);try{if(r.mr.state!=='inactive')r.mr.stop()}catch(e){}r.quiet=true}}
async function startRec(){hush();const q=EQ;let st;try{st=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){if(EQ===q){EQ.norec=1;$('#est').textContent='The microphone is off for this app. Say it out loud anyway.';echoFoot()}return}
  if(EQ!==q||!ses.on){st.getTracks().forEach(t=>t.stop());return}
  const ch=[];let mr;try{mr=new MediaRecorder(st)}catch(e){st.getTracks().forEach(t=>t.stop());EQ.norec=1;echoFoot();return}
  const me=rec={mr,quiet:false};mr.ondataavailable=e=>{if(e.data&&e.data.size)ch.push(e.data)};
  mr.onstop=()=>{st.getTracks().forEach(t=>t.stop());if(me.quiet||EQ!==q||!ses.on)return;dropRec();EQ.url=URL.createObjectURL(new Blob(ch,{type:mr.mimeType||'audio/mp4'}));clock();echoFoot();setTimeout(compare,250)};
  mr.start();$('#est').innerHTML='<span class="red">говори́…</span>';foot(nxB('estop','Стоп','stop'));me.t=setTimeout(()=>{if(rec===me)A.estop()},9000)}
async function compare(){const q=EQ,k=turnK;if(!q||!q.url)return;const s=$('#est');s.textContent='запи́сь';await playClip(q.c[q.i]);if(k!==turnK||EQ!==q)return;await new Promise(r=>setTimeout(r,250));if(k!==turnK||EQ!==q)return;s.textContent='ты';await playSrc(q.url);if(k===turnK&&s)s.innerHTML='&nbsp;'}
function phoneListen(){hush();const q=EQ,k=turnK,i=q.c[q.i],c=LC[i];let r;try{r=new SRC()}catch(e){q.nosr=1;return echoFoot()}
  r.lang='ru-RU';r.interimResults=false;r.maxAlternatives=3;let got=false;const s=$('#est');const off=m=>{if(k!==turnK)return;q.nosr=1;s.textContent=m;echoFoot()};
  r.onresult=e=>{got=true;if(k!==turnK)return;const alts=Array.from(e.results[0]).map(a=>norm(a.transcript).split(' ')),w=c[1].split(/\s+/).filter(x=>/[а-яё]/i.test(x));let best=null;alts.forEach(a=>{const hit=w.map(x=>norm(x).split(' ').every(y=>a.includes(y)));const n=hit.filter(Boolean).length;if(!best||n>best.n)best={n,hit}});
    $('#sent').innerHTML=w.map((x,j)=>best.hit[j]?H(x):'<span class="red">'+H(x)+'</span>').join(' ');const ok=best.n/w.length>=.7;count(ok);clock();s.textContent=best.n===w.length?'The phone understood every word.':'The phone understood '+best.n+' of '+w.length+' words. The red ones need another try.';EQ.heard=1;echoFoot()};
  r.onerror=e=>{got=true;if(e.error==='no-speech'){s.textContent='I heard nothing. Try again.';echoFoot()}else off('This phone can’t listen inside an app. Record yourself instead.')};
  r.onend=()=>{if(!got&&k===turnK){s.textContent='I heard nothing. Try again.';echoFoot()}};
  try{r.start();s.innerHTML='<span class="red">говори́…</span>';foot(nxB('esrx','Стоп','stop'));srOff=()=>{srOff=null;try{r.stop()}catch(e){}setTimeout(()=>{if(!got&&k===turnK){got=true;try{r.abort()}catch(e){}s.textContent='I heard nothing. Try again.';echoFoot()}},1500)};const me=srOff;setTimeout(()=>{if(srOff===me&&!got&&k===turnK)me()},9000)}catch(e){off('This phone can’t listen inside an app. Record yourself instead.')}}
