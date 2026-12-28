/* ---------- grammar items ---------- */
const BL=/\{([^{}]*)\}/;
function parseItem(it){const m=BL.exec(it.r),b=m[1],pre=it.r.slice(0,m.index),post=it.r.slice(m.index+m[0].length);
  /* a gap at the beginning of a sentence takes a capital letter */
  const up=/^\s*$|[.!?…]\s*$/.test(pre)?x=>x.charAt(0).toUpperCase()+x.slice(1):x=>x;
  if(b[0]==='='){const o=b.slice(1).split('|').map(up);return{pre,post,ans:o[0],opts:o,base:'',it}}
  const k=b.indexOf('>'),base=b.slice(0,k),ans=up(b.slice(k+1));return{pre,post,ans,base,opts:[ans].concat((it.o||[]).map(up).filter(x=>x!==ans).slice(0,3)),it}}
const full=it=>it.r.replace(BL,(_,b)=>b[0]==='='?b.slice(1).split('|')[0]:b.slice(b.indexOf('>')+1));
/* rotate through a unit's sentences so the same ones don't come back too soon */
function unitItems(id,n){const u=UX[id],L=u.d.length,st=S.u[id]||[],a=[];let k=(st[6]||0);
  const perm=seeded(L,id.length*7+id.charCodeAt(0)+Math.floor(k/L));for(let i=0;i<Math.min(n,L);i++)a.push(u.d[perm[(k+i)%L]]);
  const g=gymFor(id,Math.random()<.75?1:0);const out=a.map(it=>({u:id,it}));if(g.length&&out.length>2)out[out.length-1]={u:id,it:g[0],gen:1};return out}
function seeded(n,seed){let s=seed*9301+49297;const a=[...Array(n).keys()];for(let i=n-1;i>0;i--){s=(s*9301+49297)%233280;const j=Math.floor(s/233280*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
/* ---------- endless sentences built from checked tables ---------- */
const C6=['nom','gen','dat','acc','ins','prep'];
const GC={prep1:['prep',0,'s'],prep2:['prep',0,'s'],prepadj:['prep',1,'s'],accinan:['acc',0,'s','TR'],accanim:['acc',0,'s','PKA'],accadj:['acc',1,'s'],gensg:['gen',0,'s'],genprep:['gen',0,'s'],genadj:['gen',1,'s'],genpl1:['gen',0,'p'],genpl2:['gen',0,'p'],accpl:['acc',1,'p'],datsg:['dat',0,'s'],datprep:['dat',0,'s'],datadj:['dat',1,'s'],inssg:['ins',0,'s'],insprep:['ins',0,'s'],insadj:['ins',1,'s'],plends:['*',0,'p'],pladj:['*',1,'p']};
const nform=(n,c,pl,an)=>{const f=n[2],o=pl?6:0;let k=C6.indexOf(c);if(c==='acc'&&(pl||n[1]==='m'))k=an?1:0;return f[o+k]};
const aform=(a,g,c,pl,an)=>{const f=a[1],o=pl?18:g==='m'?0:g==='f'?6:12;let k=C6.indexOf(c);if(c==='acc'&&(pl||g==='m'))k=an?1:0;if(c==='acc'&&g==='n'&&!pl)k=0;return f[o+k]};
function esNP(n,a,pl,bare){const g=n[4],w=pl?n[5]:n[3],art=pl?(g==='f'?'las':'los'):(g==='f'?'la':'el');let adj='',det=art+' ';
  if(a){const t=a[0][1][(g==='f'?1:0)+(pl?2:0)];if(t[0]==='*'){det=t.slice(1)+' ';adj=''}else if(t[0]==='^'){det+=t.slice(1)+' '}else adj=' '+t}
  if(bare)return(w+adj);return det+w+adj}
const esFix=s=>s.replace(/\bde el /g,'del ').replace(/\ba el /g,'al ').replace(/^./,c=>c.toUpperCase());
function gymItem(cs,withAdj,num,only){if(!GY)return null;
  for(let tr=0;tr<30;tr++){const fr=pick(GY.f.filter(f=>(cs==='*'?['gen','dat','ins','prep'].includes(f[0]):cs.includes?cs.includes(f[0]):cs===f[0])&&(num==='b'||f[2]==='b'||f[2]===num)));if(!fr)return null;
    const [c,cl,nn,ru,es]=fr;const ns=GY.n.filter(n=>cl.includes(n[0])&&(!only||only.includes(n[0])));if(!ns.length)continue;const n=pick(ns);
    const pl=num==='p'||nn==='p'?1:num==='s'?0:(nn==='b'&&Math.random()<.35?1:0);if(nn==='s'&&pl)continue;
    if(pl&&/встре|идём на|иду/.test(plain(ru))&&!'PK'.includes(n[0]))continue;
    let a=null;if(withAdj){const as=GY.a.filter(x=>x[0][0].includes(n[0])&&!(nn==='p'&&x[0][1][0][0]==='*'));a=pick(as)}
    const an='PKA'.includes(n[0]);const nf=nform(n,c,pl,an),af=a?aform(a,n[1],c,pl,an):'';const ans=(af?af+' ':'')+nf;
    const bn=n[2][0],ba=a?aform(a,n[1],'nom',0,an):'';const base=(ba?ba+' ':'')+bn;
    let t=ru;const f1=plain(ans)[0].toLowerCase(),f2=(plain(ans)[1]||'').toLowerCase(),cons=/[бвгджзйклмнпрстфхцчшщ]/;
    if(/ о́? ?#/.test(t)||/ о #/.test(t))t=t.replace(' о #',/[аэиоу]/.test(f1)?' об #':' о #');
    if(/[сзшж]/.test(f1)&&cons.test(f2))t=t.replace(' с #',' со #');if(/[вф]/.test(f1)&&cons.test(f2))t=t.replace(' в #',' во #');
    if(c==='prep'&&!a&&/^(в|на)$/.test((t.match(/ (в|на|во) #/)||[])[1]||'')&&/сад|лес|мост/.test(plain(bn)))continue;
    const w=new Set(),keep=norm(ans);[ 'nom','gen','dat','acc','ins','prep'].forEach(x=>{const y=(a?aform(a,n[1],x,pl,an)+' ':'')+nform(n,x,pl,an);if(norm(y)!==keep)w.add(y)});
    if(pl)w.add(base);const seen=new Set([keep]),o=[];shuffle([...w]).forEach(y=>{if(!seen.has(norm(y))){seen.add(norm(y));o.push(y)}});if(o.length<2)continue;
    const many=(n[4]==='f'?'muchas ':'muchos ')+esNP(n,a,1,1);const tr2=esFix(es.replace('{bare}',esNP(n,a,1,1)).replace('{many}',many).replace('{}',esNP(n,a,pl)));
    return{r:t.replace('#','{'+base+(pl?', several':'')+'>'+ans+'}'),e:tr2,o:o.slice(0,3),cs:c}}
  return null}
function gymFor(id,n){const g=GC[id],o=[];if(!g||!GY)return o;for(let i=0;i<n;i++){const x=gymItem(g[0]==='*'?'*':[g[0]],g[1],g[2],g[3]);if(x)o.push(x)}return o}
const PN=['я','ты','он','мы','вы','они́'],PP=['он','она́','оно́','они́'];
function verbItem(mode){const pool=GY.v.filter(v=>mode==='fut'?v[2]:mode==='pres'?!v[2]:true);const v=pick(pool);let i,ans,who,all;
  if(mode==='past'){i=pick([0,1,3]);ans=v[4][i];who=PP[i];all=v[4]}
  else if(mode==='imp'){const bad=/^(мочь|хоте́ть|ви́деть|слы́шать|е́хать|пое́хать|стоя́ть|уви́деть|поня́ть)$/;if(bad.test(v[0]))return verbItem(mode);i=pick([0,1]);ans=v[5][i];who=i?'вы':'ты';all=v[5].concat(v[3][1],v[3][4])}
  else{i=Math.random()*6|0;ans=v[3][i];who=PN[i];all=v[3]}
  if(!ans)return verbItem(mode);const seen=new Set([norm(ans)]),o=[];shuffle(all.concat(v[0])).forEach(y=>{if(y&&!seen.has(norm(y))){seen.add(norm(y));o.push(y)}});
  const lab={pres:'present',fut:'future, one finished action',past:'past',imp:'give the order'}[mode];
  return{r:(mode==='imp'?'':who+' ')+'{'+v[0]+(mode==='imp'?', '+who:'')+'>'+ans+'}'+(mode==='imp'?'!':''),e:v[1]+' · '+lab,o:o.slice(0,3)}}
/* numbers in words */
const N1=['ноль','оди́н','два','три','четы́ре','пять','шесть','семь','во́семь','де́вять','де́сять','оди́ннадцать','двена́дцать','трина́дцать','четы́рнадцать','пятна́дцать','шестна́дцать','семна́дцать','восемна́дцать','девятна́дцать'],N10=['','','два́дцать','три́дцать','со́рок','пятьдеся́т','шестьдеся́т','се́мьдесят','во́семьдесят','девяно́сто'],N100=['','сто','две́сти','три́ста','четы́реста','пятьсо́т','шестьсо́т','семьсо́т','восемьсо́т','девятьсо́т'];
function num(n,fem){if(n<20){if(fem&&n===1)return'одна́';if(fem&&n===2)return'две';return N1[n]}if(n<100)return N10[n/10|0]+(n%10?' '+num(n%10,fem):'');if(n<1000)return N100[n/100|0]+(n%100?' '+num(n%100,fem):'');
  const k=n/1000|0,r=n%1000;return(k===1?'ты́сяча':num(k,1)+' '+plur(k,'ты́сяча','ты́сячи','ты́сяч'))+(r?' '+num(r,fem):'')}
const plur=(n,a,b,c)=>{const x=n%100,y=n%10;return x>10&&x<15?c:y===1?a:y>1&&y<5?b:c};
const ORDG=['','пе́рвого','второ́го','тре́тьего','четвёртого','пя́того','шесто́го','седьмо́го','восьмо́го','девя́того','деся́того','оди́ннадцатого','двена́дцатого','трина́дцатого','четы́рнадцатого','пятна́дцатого','шестна́дцатого','семна́дцатого','восемна́дцатого','девятна́дцатого','двадца́того'];
const ORDN=ORDG.map(s=>s.replace(/тьего$/,'тье').replace(/ого$/,'ое').replace(/о́го$/,'о́е'));
const ordd=(n,g)=>{const A=g?ORDG:ORDN;return n<=20?A[n]:n===30?(g?'тридца́того':'тридца́тое'):(n>30?'три́дцать ':'два́дцать ')+A[n%10]};
function numItem(kind){const k=kind==null?Math.random()*5|0:kind;
  if(k===0){const n=pick([Math.random()*20|0,Math.random()*100|0,Math.random()*1000|0,(Math.random()*90|0)*100+100]);return{say:num(n),ans:String(n),q:'Which number is it?',ru:num(n)}}
  if(k===1){const n=pick([Math.random()*90+10|0,(Math.random()*95|0)*10+50]);const t=num(n)+' '+plur(n,'рубль','рубля́','рубле́й');return{say:'Э́то сто́ит '+t,ans:String(n),q:'What does it cost?',ru:'Э́то сто́ит '+t+'.'}}
  if(k===2){const h=1+(Math.random()*12|0);const t=(h===1?'':num(h)+' ')+plur(h,'час','часа́','часо́в');return{say:'Сейча́с '+t,ans:String(h),q:'What time is it? Type the hour.',ru:'Сейча́с '+t+'.'}}
  if(k===3){const d=1+(Math.random()*28|0),m=Math.random()*12|0;return{say:'Сего́дня '+ordd(d)+' '+MG[m],ans:d+'.'+(m+1),alt:[pad(d)+'.'+pad(m+1),d+'/'+(m+1)],q:'What date is it? Type day.month, like 8.1',ru:'Сего́дня '+ordd(d)+' '+MG[m]+'.'}}
  const n=5+(Math.random()*80|0);const t=num(n)+' '+plur(n,'год','го́да','лет');return{say:'Мне '+t,ans:String(n),q:'How old is this person?',ru:'Мне '+t+'.'}}
/* ---------- what to study ---------- */
const st=id=>S.u[id];
const unitState=id=>{const s=st(id);return!s||(!s[0]&&!s[7])?'new':!s[0]?'weak':s[0]<2.5?'weak':s[0]<12?'growing':'solid'};
const isExam=(k=dkey())=>!!S.p.xuntil&&k<=S.p.xuntil;
const goal=(k=dkey())=>isExam(k)?S.p.xmin:S.p.min;
const level=()=>{for(let i=0;i<4;i++){const a=U.filter(u=>u.lv===LVN[i]);if(!a.length)return 0;const ok=a.filter(u=>{const s=st(u.id);return s&&s[0]>=2.5}).length/a.length;if(ok<.75)return i}return 3};
function nextUnit(skip=[]){
  const free=id=>UX[id]&&!skip.includes(id)&&!(st(id)&&st(id)[8]===dkey()),todo=id=>{const k=unitState(id);return k==='new'||k==='weak'};
  if(S.p.cls&&free(S.p.cls)&&todo(S.p.cls))return S.p.cls;
  const L=level(),ok=id=>free(id)&&LVN.indexOf(UX[id]?UX[id].lv:'B2')<=L;
  /* what the test showed as forgotten comes first, then what was never studied */
  for(const id of ORDER)if(ok(id)&&unitState(id)==='weak')return id;for(const id of ORDER)if(ok(id)&&todo(id))return id;
  return ORDER.find(id=>free(id)&&todo(id))||null}
/* grade a whole topic and keep its extra fields: 6 rotation, 7 asked before, 8 day of last lesson */
function rateUnit(id,g){const o=S.u[id]||[];const n=remember(o,g,75);n[6]=o[6]||0;n[7]=1;if(o[8])n[8]=o[8];S.u[id]=n;save()}
const dueUnits=()=>{const t=now();return Object.keys(S.u).filter(id=>UX[id]&&S.u[id][0]&&S.u[id][3]<=t).sort((a,b)=>recall(S.u[a][0],t-S.u[a][2])-recall(S.u[b][0],t-S.u[b][2]))};
const allW=()=>S.my.length?W.concat(S.my):W;
const dueWords=()=>{const t=now(),o=[];for(const id in S.w){const s=S.w[id];if(s[0]&&s[3]<=t&&(WX[id]||S.my.some(m=>m.i==id)))o.push(+id)}return o.sort((a,b)=>recall(S.w[a][0],t-S.w[a][2])-recall(S.w[b][0],t-S.w[b][2]))};
const word=id=>WX[id]||S.my.find(m=>m.i==id);
function newWords(n){const o=[];for(const m of S.my)if(!S.w[m.i]&&o.length<n)o.push(m.i);const L=level();for(const w of W){if(o.length>=n)break;if(S.w[w.i]||w.l==='P')continue;if(LVN.indexOf(w.l)>L+1)break;o.push(w.i)}return o}
function newPhrases(n){const o=[];for(const w of W){if(o.length>=n)break;if(w.l==='P'&&!S.w[w.i])o.push(w.i)}return o}
const KN={words:['Слова́','words'],lesson:['Но́вый пара́граф','new section'],drill:['Упражне́ния','exercises'],listen:['Слух','listening'],echo:['Вслух','aloud'],text:['Чте́ние','reading'],dialog:['Диало́г','dialogue'],talk:['Расска́з','telling'],write:['Письмо́','writing']};
function buildPlan(min){const L=level(),P=[],due=dueUnits(),dw=dueWords(),known=Object.keys(S.w).length;
  const share={5:.42,10:.36,20:.3,40:.24,60:.2}[min]||.3;let slots=Math.round(min*60*share/9);
  const rev=dw.slice(0,slots);let left=slots-rev.length;const backlog=dw.length>rev.length*1.5;
  /* A1 words only need a quick check, really new ones are rationed so the reviews stay manageable */
  const cap={5:[5,2],10:[10,3],20:[16,5],40:[22,8],60:[25,10]}[min]||[10,3];const a1=newWords(400).filter(i=>{const w=word(i);return w&&(w.b||w.l==='A1')}),rest=newWords(1200).filter(i=>{const w=word(i);return w&&!w.b&&w.l!=='A1'});
  const nc=backlog?0:clamp(left,2,cap[0]);const nw=backlog?[]:a1.slice(0,nc).concat(a1.length>=nc?[]:rest.slice(0,cap[1]));const np=backlog?[]:newPhrases(min>=20?2:1);
  P.push({k:'words',rev,nw:nw.concat(np)});
  const lessonToday=min>=20||(min===10&&due.length<=4&&kdate(dkey()).getDate()%2===0);
  const nu=lessonToday?nextUnit():null;if(nu)P.push({k:'lesson',u:nu});
  const nd={5:2,10:nu?1:3,20:3,40:5,60:7}[min]||3;let du=due.slice(0,nd);
  if(du.length<nd){const soft=Object.keys(S.u).filter(i=>UX[i]&&S.u[i][0]&&!du.includes(i)&&i!==nu&&now()-S.u[i][2]>.6).sort((a,b)=>S.u[a][3]-S.u[b][3]);du=du.concat(soft.slice(0,nd-du.length))}
  if(!du.length&&!nu){const f=nextUnit();if(f)P.push({k:'lesson',u:f})}else if(du.length)P.push({k:'drill',us:du});
  if(min>=10){P.push({k:'listen',n:{10:4,20:6,40:9,60:12}[min]||4});P.push({k:'echo',n:{10:2,20:4,40:6,60:8}[min]||2})}
  const d=kdate(dkey()),odd=Math.floor(d/DAY)%2;
  if(min>=20){const t=nextText(L),g=nextDialog(L);if(min===20){if(odd&&t)P.push({k:'text',id:t.id});else if(g)P.push({k:'dialog',id:g.id})}else{if(t)P.push({k:'text',id:t.id});if(g&&min>=60)P.push({k:'dialog',id:g.id})}}
  if(min>=40)P.push({k:'talk'});if(min>=60)P.push({k:'write'});
  return P}
const rl=x=>LVN.indexOf(x.lv);
const nextText=L=>TX.filter(t=>rl(t)<=L+1).sort((a,b)=>(S.tx[a.id]||0)-(S.tx[b.id]||0)||rl(a)-rl(b))[0];
const nextDialog=L=>DG.filter(t=>rl(t)<=L+1).sort((a,b)=>(S.tx[a.id]||0)-(S.tx[b.id]||0)||rl(a)-rl(b))[0];
function nextClips(n){const L=level(),o=[],lp=S.p.lp;const byL=[[],[],[],[]];LC.forEach((c,i)=>byL[c[4]].push(i));
  for(let i=0;i<n;i++){const l=clamp(L===0?(i%5===4?1:0):(i%4===3?L+0:i%4===0?L-1:L),0,3);const a=byL[l];if(!a.length)continue;o.push(a[(lp[l]+o.filter(x=>LC[x][4]===l).length)%a.length])}return o}
/* ---------- the log ---------- */
function logDay(f){const k=dkey(),d=S.log[k]||(S.log[k]={s:0,q:0,r:0,n:0,l:[]});f(d);save()}
const dayMin=k=>S.log[k]?S.log[k].s/60:0;
const didDay=k=>dayMin(k)>=4;
function mark(k){const d=S.log[k];if(!d)return'';if(!didDay(k))return'';const g=goal(k),acc=d.q?d.r/d.q:1;return dayMin(k)>=g*.85&&acc>=.85?'5':dayMin(k)>=g*.5||acc>=.8?'4':'3'}
/* a missed day can be made good by doing twice the page the day after */
const madeUp=k=>!didDay(k)&&dayMin(addD(k,1))>=2*goal(addD(k,1));
const began=()=>Object.keys(S.log).sort()[0]||null;
function emptyDays(){const b=began();if(!b)return 0;let k=addD(dkey(),-1),n=0;while(k>=b&&!didDay(k)&&n<60){n++;k=addD(k,-1)}return didDay(dkey())?0:n}
function weekInfo(m){const o={n:0,t:0,q:0,r:0,w:0};for(let i=0;i<7;i++){const k=addD(m,i),d=S.log[k];if(!d)continue;if(didDay(k))o.n++;o.t+=d.s/60;o.q+=d.q;o.r+=d.r;o.w+=d.n||0}o.t=Math.round(o.t);return o}
/* what went wrong most in a week: the topic, and up to two of your own sentences */
function weekErr(m){const a=kdate(m).getTime()-8*36e5,b=a+7*DAY,c={};S.err.forEach(e=>{if(e.k==='g'&&e.t>=a&&e.t<b&&UX[e.u])(c[e.u]=c[e.u]||[]).push(e)});const id=Object.keys(c).sort((x,y)=>c[y].length-c[x].length)[0];if(!id||c[id].length<2)return null;const s={},o=[];c[id].slice().reverse().forEach(e=>{if(!s[e.q]&&o.length<2){s[e.q]=1;o.push(e)}});return{id,n:c[id].length,ex:o}}
const wordStats=()=>{let l=0,s=0;for(const id in S.w){const x=S.w[id];if(x[0]>=21)s++;else if(x[0]>0)l++}return{l,s}};
function addErr(e){S.err.push(Object.assign({t:Date.now()},e));if(S.err.length>300)S.err=S.err.slice(-250);save()}
/* sentences to say after the recording: short ones first, always a little below what you can read */
function echoClips(n){const L=level(),a=[];LC.forEach((c,i)=>{const k=norm(c[1]).split(' ').length;if(c[4]<=L&&k>=2&&k<=7)a.push(i)});const o=[];for(let i=0;i<n&&a.length;i++)o.push(a[(S.p.ep+i)%a.length]);return o}
