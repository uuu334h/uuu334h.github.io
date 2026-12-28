'use strict';
/* ---------- helpers ---------- */
const $=(s,r)=>(r||document).querySelector(s), $$=(s,r)=>Array.from((r||document).querySelectorAll(s)), AC='\u0301';
const H=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const plain=s=>String(s).replace(/\u0301/g,'');
const norm=s=>plain(s).toLowerCase().replace(/ё/g,'е').replace(/[«»"“”„.,!?…:;()—–]/g,' ').replace(/\s+/g,' ').trim();
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;const t=a[i];a[i]=a[j];a[j]=t}return a};
const pick=a=>a[Math.random()*a.length|0];
const DAY=864e5, now=()=>Date.now()/DAY, pad=n=>String(n).padStart(2,'0');
/* a study day ends at four in the morning */
const dkey=(t=Date.now())=>{const d=new Date(t-4*36e5);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
const kdate=k=>{const a=k.split('-').map(Number);return new Date(a[0],a[1]-1,a[2],12)};
const addD=(k,n)=>{const d=kdate(k);d.setDate(d.getDate()+n);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
const WD=['Воскресе́нье','Понеде́льник','Вто́рник','Среда́','Четве́рг','Пя́тница','Суббо́та'], WS=['Вс','Пн','Вт','Ср','Чт','Пт','Сб'];
const MG=['января́','февраля́','ма́рта','апре́ля','ма́я','ию́ня','ию́ля','а́вгуста','сентября́','октября́','ноября́','декабря́'];
const EM=['January','February','March','April','May','June','July','August','September','October','November','December'];
const fdate=k=>{const d=kdate(k);return d.getDate()+' '+EM[d.getMonth()]+(d.getFullYear()!==new Date().getFullYear()?' '+d.getFullYear():'')};
const monday=k=>{const d=kdate(k);return addD(k,-((d.getDay()+6)%7))};
/* five in the morning of the next study day */
const tomorrow=()=>+((kdate(addD(dkey(),1)).getTime()-7*36e5)/DAY).toFixed(3);
/* ---------- data ---------- */
let U=[],UX={},W=[],WX={},LC=[],TX=[],DG=[],GY=null,GD=null,SP=null;
const loading={};
function load(n){return loading[n]||(loading[n]=fetch('data/'+n+'.json').then(r=>{if(!r.ok)throw new Error(n);return r.json()}).then(j=>{
  if(n==='units'){U=j;U.forEach(u=>UX[u.id]=u);ORDER.forEach((id,i)=>{if(UX[id])UX[id].no=i+1})}
  if(n==='words'){W=j;W.forEach((w,i)=>{w.o=i;WX[w.i]=w})}
  if(n==='listen')LC=j.c;if(n==='voice')setVO(j);
  if(n==='texts'){TX=j.texts;DG=j.dialogs}
  if(n==='gym')GY=j;if(n==='guide')GD=j;if(n==='speak')SP=j;loading[n].ok=1;return j}).catch(e=>{delete loading[n];throw e}))}
const ORDER=('sounds gender casemap v1 v2 eto poss adj plural quest v2mut v1b prep1 prep2 umenya accinan accanim accpron conj1 nums gensg genno adv vrefl past virr vova gdekuda motion1 noone gennum prepadj prepabout accadj acctime instime clock ordnum genprep pastirr uchit budu '+
 'asp1 datpron datsg inssg asp2 genadj modal insbe asp3 genpl1 genpl2 datimp datprep comp motion2 conj2 imper1 insprep plends accpl motion3 asp4 datadj insadj place kotor svoi timeago imper2 superl partit pladj pronall carry '+
 'cond chtoby indef li motion4 verbgov verbprep asp5 prefverb timecl shortadj impers2 negpron parenth comp2 cause passive recip numdecl collect names partpas wordorder particles wordbuild dimin gerund partact '+
 'nelzya connect prepform tochto evenif figmotion prefsya partlong nomstyle register idioms').split(' ');
const LVN=['A1','A2','B1','B2'];
/* ---------- what you did: it lives on this phone, in two places ---------- */
const P0={ts:0,min:20,xmin:10,xuntil:'2027-01-24',voice:1,turn:1,type:1,gl:1,paper:'white',placed:null,cls:'',lp:[0,0,0,0],ep:0,days:5};
const S0=()=>({p:Object.assign({},P0,{lp:[0,0,0,0]}),u:{},w:{},log:{},err:[],my:[],wr:[],tx:{},tr:null,sig:{},il:{},g:{},pls:[],day:null,ts:0});
let S=S0(); const LS='bukvar-1';
const whole=j=>{const s=Object.assign(S0(),j);s.p=Object.assign({},P0,j.p||{});return s};
try{const j=JSON.parse(localStorage.getItem(LS)||'null');if(j&&j.p)S=whole(j)}catch(e){}
let idb=null,saveT=null;
function openIdb(){return new Promise(res=>{try{const q=indexedDB.open('bukvar',1);q.onupgradeneeded=()=>q.result.createObjectStore('kv');q.onsuccess=()=>{idb=q.result;res(idb)};q.onerror=()=>res(null)}catch(e){res(null)}})}
function idbGet(){return new Promise(res=>{if(!idb)return res(null);try{const q=idb.transaction('kv').objectStore('kv').get('state');q.onsuccess=()=>res(q.result||null);q.onerror=()=>res(null)}catch(e){res(null)}})}
function saveNow(){clearTimeout(saveT);S.ts=Date.now();let t='';try{t=JSON.stringify(S)}catch(e){return}try{localStorage.setItem(LS,t)}catch(e){}if(idb)try{idb.transaction('kv','readwrite').objectStore('kv').put(t,'state')}catch(e){}}
function save(){clearTimeout(saveT);saveT=setTimeout(saveNow,250)}
async function recover(){await openIdb();const t=await idbGet();if(!t)return false;try{const j=JSON.parse(t);if(j&&j.p&&(j.ts||0)>(S.ts||0)+2000){S=whole(j);return true}}catch(e){}return false}
/* ---------- memory model (FSRS 4.5, default weights) ---------- */
const FW=[0.4872,1.4003,3.7145,13.8206,5.1618,1.2298,0.8975,0.031,1.6474,0.1367,1.0461,2.1072,0.0793,0.3246,1.587,0.2272,2.8755];
/* st = [stability, difficulty, last, due, reviews, lapses, extra] */
const recall=(s,t)=>Math.pow(1+19/81*Math.max(0,t)/s,-0.5);
function remember(st,g,max=240){const t=now();let s,d,n=1,l=0,x=0;
  if(!st||!st[0]){s=FW[g-1];d=clamp(FW[4]-(g-3)*FW[5],1,10);if(st)x=st[6]||0;if(g===1)l=1}
  else{s=st[0];d=st[1];n=(st[4]||0)+1;l=st[5]||0;x=st[6]||0;const R=recall(s,t-st[2]);
    if(g===1){s=Math.min(s,Math.max(.4,FW[11]*Math.pow(d,-FW[12])*(Math.pow(s+1,FW[13])-1)*Math.exp(FW[14]*(1-R))));l++}
    else s=s*(1+Math.exp(FW[8])*(11-d)*Math.pow(s,-FW[9])*(Math.exp(FW[10]*(1-R))-1)*(g===2?FW[15]:1)*(g===4?FW[16]:1));
    d=clamp(FW[7]*FW[4]+(1-FW[7])*(d-FW[6]*(g-3)),1,10)}
  const iv=clamp(s*(.95+Math.random()*.1),g===1?.02:.8,max);
  return[+s.toFixed(2),+d.toFixed(2),+t.toFixed(3),+(t+iv).toFixed(3),n,l,x]}
const strength=st=>!st||!st[0]?0:clamp(Math.log2(1+st[0])/5.2,.06,1)*recall(st[0],now()-st[2]);
/* ---------- sound: recordings of people first, then the recorded computer voice, then the phone's Russian voice ---------- */
/* one player for everything, because a phone only lets a player start by itself after a tap has started it once */
const AU=new Audio(),SIL='data:audio/mpeg;base64,//NExAAAAANIAAAAAExBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMu//NExFMAAANIAAAAADEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMu//NExKYAAANIAAAAADEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//NExKwAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//NExKwAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV';
let unlocked=false,cur=null,tok=0,curU=null,ruVoice=null;const packs={};
function unlock(){if(unlocked)return;unlocked=true;try{AU.src=SIL;const p=AU.play();if(p)p.catch(e=>{if(e&&e.name==='NotAllowedError')unlocked=false})}catch(e){}try{const u=new SpeechSynthesisUtterance(' ');u.volume=0;u.lang='ru-RU';speechSynthesis.speak(u)}catch(e){}}
const packUrl=(n,d)=>(d||'a1')+'/'+String(n).padStart(3,'0')+'.mp3';
const getPack=(n,d)=>{const u=packUrl(n,d);return packs[u]||(packs[u]=fetch(u).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).catch(e=>{delete packs[u];throw e}))};
/* what the computer voice has read: a short sum of the text leads to its pack and its place in it */
let VO=null;
const vk=t=>{t=String(t).replace(/[«»]/g,'').trim();let h=2166136261;for(let i=0;i<t.length;i++)h=Math.imul(h^t.charCodeAt(i),16777619);return(h>>>0).toString(36)};
function setVO(j){VO=new Map();for(const d in j)j[d].forEach((s,p)=>{let o=0;const a=s.split(' ');for(let i=0;i<a.length;i+=2){const l=parseInt(a[i+1],36);VO.set(a[i],[p,o,l,d]);o+=l}})}
const read=t=>VO&&VO.get(vk(t))||null, canHear=t=>!!(read(t)||ruVoice), ahead=t=>{const v=read(t);if(v)getPack(v[0],v[3]).catch(()=>{})};
function b64(buf){const u=new Uint8Array(buf);let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s)}
const canSay=()=>typeof speechSynthesis!=='undefined'&&typeof SpeechSynthesisUtterance!=='undefined';
function voices(){if(!canSay())return null;try{const v=speechSynthesis.getVoices().filter(v=>/^ru/i.test(v.lang)),q=x=>/enhanced|premium|улучш|премиум|mejorad/i.test(x.name)?1:0;v.sort((a,b)=>q(b)-q(a));ruVoice=v[0]||null}catch(e){ruVoice=null}return ruVoice}
if(canSay()){try{speechSynthesis.onvoiceschanged=voices}catch(e){}voices()}
function hush(){tok++;try{if(canSay()&&(speechSynthesis.speaking||speechSynthesis.pending))speechSynthesis.cancel()}catch(e){}if(cur){try{cur.pause()}catch(e){}cur=null}$$('.snd.on').forEach(b=>b.classList.remove('on'))}
/* on a slow line the phone's voice steps in after three seconds, and the recording is there the next time */
const within=(p,ms)=>new Promise((res,rej)=>{const t=setTimeout(rej,ms);p.then(x=>{clearTimeout(t);res(x)},e=>{clearTimeout(t);rej(e)})});
async function say(t,rate){const v=read(t);if(!v)return speak(t,rate);hush();const k=tok;let buf;try{buf=await within(getPack(v[0],v[3]),3000)}catch(e){return k===tok?speak(t,rate):false}
  if(k!==tok)return false;return playSrc('data:audio/mpeg;base64,'+b64(buf.slice(v[1],v[1]+v[2])))}
function speak(t,rate=.88){return new Promise(res=>{hush();if(!canSay())return res(false);const v=voices();
  const u=new SpeechSynthesisUtterance(plain(t).replace(/[«»]/g,''));u.lang='ru-RU';if(v)u.voice=v;u.rate=rate;curU=u;let done=false;const end=ok=>{if(!done){done=true;res(ok)}};u.onend=()=>end(true);u.onerror=()=>end(false);
  try{speechSynthesis.speak(u)}catch(e){end(false)}setTimeout(()=>end(false),2500+plain(t).length*160)})}
function playSrc(src,rate=1){return new Promise(res=>{const a=AU;cur=a;a.src=src;a.playbackRate=rate;try{a.preservesPitch=true}catch(e){}a.onended=()=>res(true);a.onerror=()=>res(false);const p=a.play();if(p)p.catch(()=>res(false))})}
async function playClip(i,rate=1){const c=LC[i];if(!c)return false;hush();const k=tok;let buf;try{buf=await getPack(c[5])}catch(e){return k===tok?say(c[1]):false}
  if(k!==tok)return false;const ok=await playSrc('data:audio/mpeg;base64,'+b64(buf.slice(c[6],c[6]+c[7])),rate);return ok}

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

/* ---------- pages outside a sitting ---------- */
const V={};let route='now',arg=null,selMin=null,openL=null,ready=false;
const backB=(v,ru)=>btn('','go',ru||'оглавле́ние','',v||'contents');
function view(o){head(o.l||'',o.m||'',o.r||'');stage(o.body,{mid:o.mid,cls:o.cls});foot(o.foot||'')}
/* a line of the contents: title, dots, number */
const tl=(a,v,ru,en,p,k)=>'<button data-a="'+a+'" data-v="'+H(v)+'"><span class="t">'+ru+(en?' <i>'+en+'</i>':'')+'</span><span class="d"></span><span class="p'+(k?' k':'')+'">'+(p==null?'':p)+'</span></button>';
const title=(ru,en,n)=>'<div><h1>'+ru+'</h1>'+(en?'<p class="dim"><i>'+en+'</i></p>':'')+'</div>'+(n?'<p>'+n+'</p>':'');
const standalone=()=>navigator.standalone===true||(window.matchMedia&&matchMedia('(display-mode: standalone)').matches);
const isIOS=()=>/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
/* ---------- today: the title page, with one thing to do ---------- */
const jrow=(m,k)=>{let h='';const b=began();for(let i=0;i<7;i++){const x=addD(m,i),mk=mark(x),t=x===dkey(),miss=!mk&&b&&x>=b&&x<dkey();h+='<td class="'+(t?'now ':'')+(mk?'':'o')+'">'+(mk||(miss?(madeUp(x)?'+':'н'):t?'·':'&nbsp;'))+'</td>'}return'<tr>'+h+'</tr>'};
const jhead='<tr>'+WS.slice(1).concat(WS[0]).map(x=>'<th>'+x+'</th>').join('')+'</tr>';
const plural=(n,a,b)=>n+' '+(n===1?a:b);
V.now=()=>{const k=dkey(),d=kdate(k),wd=d.getDay(),day='<p class="c cap">Буква́рь</p><div class="rule"></div><div><h1 class="c">'+WD[wd]+'</h1><p class="c dim"><i>'+d.getDate()+' '+MG[d.getMonth()]+'</i></p></div>';
  if(!ready){view({mid:1,body:'<p class="c cap">Буква́рь</p>'});return}
  const cont='<p class="c">'+btn('lk','go','оглавле́ние','contents','contents')+'</p>';
  if(!S.p.placed){const h=S.tr&&S.tr.i;view({mid:1,body:'<p class="c cap">Буква́рь</p><div class="rule"></div><h1 class="c">'+(h?'Прове́рка':'Где ты?')+'</h1><p class="c">'+(h?'You are part of the way through. It goes on where you stopped.':'First a test, about 12 minutes. It finds what you still know and what has to come back. From tomorrow there is one short page a day, already filled in.')+'</p><div style="height:6px"></div>'+goB('place',h?'Продо́лжить':'Нача́ть',h?'continue':'start'),
    foot:'<p class="c">'+lk('skipplace','без прове́рки','skip it, begin at the first section')+'</p>'});return}
  const g=goal(),e=emptyDays();if(selMin==null)selMin=e>=2?5:wd===3&&g>5?5:[5,10,20,40,60].reduce((a,b)=>Math.abs(b-g)<Math.abs(a-g)?b:a);
  if(!S.day||S.day.k!==k||(S.day.min!==selMin&&!S.day.done.length)||!S.day.plan){S.day={k,min:selMin,plan:buildPlan(selMin),done:[]};save()}else selMin=S.day.min;
  const P=S.day.plan,dn=S.day.done,all=P.every(s=>dn.includes(s.k)),m0=monday(k),lw=addD(m0,-7),open_=wd===0&&!S.sig[m0]&&weekInfo(m0).n?m0:!S.sig[lw]&&weekInfo(lw).n?lw:null;
  const note=e>=2?plural(e,'day','days')+' empty. Five minutes today is enough to be back.':isExam(k)?'Exams until '+fdate(S.p.xuntil).replace(/ \d{4}$/,'')+'. Ten minutes is the whole plan.':wd===3?'Class today. Five minutes to warm up.':'';
  view({mid:1,body:day+(all?'<p class="big">'+(mark(k)||CK)+'</p><p class="c dim">The page for today is done. '+Math.round(dayMin(k))+' minutes.</p>':(note&&!dn.length?'<p class="c dim">'+H(note.replace('Ten minutes is',({5:'Five',10:'Ten',20:'Twenty'}[S.p.xmin]||S.p.xmin)+' minutes is'))+'</p>':'')+'<p class="c">'+P.map(s=>'<span'+(dn.includes(s.k)?' class="dim" style="text-decoration:line-through;text-decoration-thickness:1px"':'')+'>'+KN[s.k][0].toLowerCase()+'</span>').join(', ')+'</p>'+
     (dn.length?'':'<div><div class="pickr" role="group" aria-label="Minutes">'+[5,10,20,40,60].map(m=>'<button data-a="min" data-v="'+m+'" aria-pressed="'+(m===selMin)+'">'+m+'</button>').join('')+'</div><p class="c dim"><i>мину́т</i></p></div>')+goB('start',dn.length?'Продо́лжить':'Нача́ть',dn.length?'continue':'start'))+
     '<table class="jr">'+jhead+jrow(m0)+'</table>'+(open_?'<p class="c">'+btn('lk','go','подписа́ть неде́лю','sign the week','journal')+'</p>':'')+(all?'<p class="c">'+lk('newpage','ещё страни́ца','another page')+'</p>':''),foot:cont})};
/* ---------- contents ---------- */
V.contents=()=>{const g=ORDER.filter(id=>UX[id]&&['solid','growing'].includes(unitState(id))).length,ws=wordStats();
  view({l:btn('','go','сего́дня','today','now'),m:'',body:'<h1 class="c">Оглавле́ние</h1><div class="rule"></div><div class="toc">'+
   tl('go','grammar','Грамма́тика','grammar',g+' / '+U.length)+tl('go','tables','Табли́цы','all the tables')+tl('go','practice','Упражне́ния','without end')+tl('go','words','Слова́','words',(ws.s+ws.l)+' / '+W.length)+tl('go','reading','Чте́ние, диало́ги','reading',TX.length+DG.length)+tl('go','listening','Слух','listening',LC.length)+tl('go','speaking','Речь','speaking',SP?SP.islands.length+SP.talk.length:'')+tl('go','writing','Письмо́','writing',SP?SP.write.length:'')+
   '</div><div class="rule"></div><div class="toc">'+tl('go','journal','Журна́л','marks, mistakes, signature')+tl('go','road','Доро́га','the road to fluent')+tl('go','library','Библиоте́ка','channels, books')+tl('go','why','Почему́ так','why it works')+tl('go','errata','Попра́вки','corrections')+tl('go','options','Настро́йки','settings')+tl('go','sources','Исто́чники','sources')+'</div>'})};
/* ---------- grammar ---------- */
const MK={solid:'5',growing:'4',weak:'3'};
const uMark=id=>{const k=unitState(id),s=st(id);return k==='new'?'':k==='weak'&&!(s&&s[0])?'2':MK[k]};
V.grammar=()=>{if(openL==null)openL=level();const nu=nextUnit();view({l:backB(),body:title('Грамма́тика','115 sections, in the order that works','The number is a school mark: 5 stands, 2 has fallen over, nothing means not yet studied.')+LVN.map((L,i)=>{const a=ORDER.filter(id=>UX[id]&&UX[id].lv===L),ok=a.filter(id=>['growing','solid'].includes(unitState(id))).length;
   return'<div class="toc">'+tl('lev',i,'<span style="font-size:26px">'+L+'</span>','',ok+' / '+a.length)+(openL===i?'<div class="toc two">'+a.map(id=>{const u=UX[id],m=uMark(id);return'<button data-a="unit" data-v="'+id+'"><span class="par"><span class="no">§ '+u.no+'</span><span class="t">'+H(u.ru)+' <i>'+H(u.t)+(id===nu?', next':'')+(S.p.cls===id?', in class now':'')+'</i></span></span><span class="d"></span><span class="p'+(m==='2'?' red':' k')+'">'+m+'</span></button>'}).join('')+'</div>':'')+'</div>'}).join('')})};
V.unit=id=>{const u=UX[id],s=st(id);if(!u)return goTo('grammar');view({l:backB('grammar','пара́графы'),m:'§ '+u.no,r:'<span>'+u.lv+'</span>',body:'<div><h1>'+H(u.ru)+'</h1><p class="dim"><i>'+H(u.t)+(s&&s[0]?', comes back '+(s[3]<=now()?'today':'on '+fdate(dkey(s[3]*DAY))):'')+'</i></p></div><p class="why">'+H(u.rule)+'</p><div class="hr"></div>'+u.steps.map(partH).join('')+'<p>'+lk('cls','прохо́дим в кла́ссе','we’re doing this in class',id,' aria-pressed="'+(S.p.cls===id)+'"')+'</p>',
   foot:'<div class="w3" style="grid-template-columns:1fr 1fr">'+btn('','lesson','Уро́к','step by step',id)+btn('','prac','Упражне́ния','exercises',id)+'</div>'})};
/* a table with too many columns for a phone becomes two */
const shT=t=>t.h.length>7?shT({h:t.h.slice(0,5),r:t.r.map(r=>r.slice(0,5))})+shT({h:[t.h[0]].concat(t.h.slice(5)),r:t.r.map(r=>[r[0]].concat(r.slice(5)))}):'<div class="tw"><table'+(t.h.length>4?' class="n5"':'')+'><tr>'+t.h.map(c=>'<th>'+H(c)+'</th>').join('')+'</tr>'+t.r.map(r=>'<tr>'+r.map(c=>'<td>'+H(c)+'</td>').join('')+'</tr>').join('')+'</table></div>';
V.tables=()=>{view({l:backB(),body:title('Табли́цы','all the endings on one page')+'<div class="toc">'+GD.sheets.map(s=>tl('jump','sh-'+s.id,H(s.t),'')).join('')+'</div>'+GD.sheets.map(s=>'<div class="hr" id="sh-'+s.id+'"></div><h2>'+H(s.t)+'</h2>'+(s.n?'<p class="dim">'+H(s.n)+'</p>':'')+(s.tb||[]).map(shT).join('')+(s.f?'<p class="dim">'+H(s.f)+'</p>':'')+
   (s.cu?'<div class="cu">'+s.cu.map(c=>'<div><span class="cur">'+c+'</span><br><small>'+c+'</small></div>').join('')+'</div>'+s.cx.map(x=>'<div><p class="cur" style="font-size:27px">'+H(plain(x))+'</p><p class="dim">'+H(x)+'</p></div>').join(''):'')).join('')})};
const VNM={pres:'present',past:'past',fut:'future, finished',imp:'orders'},CRU={prep:'предло́жный',acc:'вини́тельный',gen:'роди́тельный',dat:'да́тельный',ins:'твори́тельный'};
V.practice=()=>{const b=(k,v,ru,on)=>'<button class="lk" data-a="gset" data-k="'+k+'" data-v="'+v+'" aria-pressed="'+on+'"'+(on?'':' style="color:var(--dim)"')+'>'+ru+'</button>',g=(t,h)=>'<div><p class="dim">'+t+'</p><div class="row">'+h+'</div></div>';
  view({l:backB(),body:title('Упражне́ния без конца́','new sentences every time, built from checked tables')+g('Cases',Object.keys(CRU).map(c=>b('c',c,CRU[c],GS.c.includes(c))).join(''))+g('With an adjective',b('a',1,'always',GS.a===1)+b('a',2,'sometimes',GS.a===2)+b('a',0,'never',GS.a===0))+g('One or several',b('n','s','one',GS.n==='s')+b('n','p','several',GS.n==='p')+b('n','b','both',GS.n==='b'))+g('Verbs',Object.keys(VNM).map(c=>b('v',c,VNM[c],GS.v.includes(c))).join(''))+g('How you answer',b('t',0,'choose',!GS.t)+b('t',1,'write it',!!GS.t)),foot:goB('gymgo','Нача́ть','ten sentences')})};
/* ---------- words ---------- */
let wf={q:'',f:'all'};
const WF={all:'все',book:'из уче́бника',learning:'учу́',v:'глаго́лы',n:'существи́тельные',a:'прилага́тельные',o:'ма́ленькие слова́',p:'фра́зы',mine:'мои́'};
const wfil=()=>{const q=norm(wf.q);return allW().filter(w=>{if(wf.f==='book'&&!w.b)return false;if(wf.f==='learning'&&!(S.w[w.i]&&S.w[w.i][0]))return false;if(wf.f==='mine'&&!w.mine)return false;if('vanop'.includes(wf.f)&&w.k!==wf.f)return false;return!q||norm(w.r).includes(q)||w.e.toLowerCase().includes(wf.q.trim().toLowerCase())||(w.f&&q.length>2&&norm(JSON.stringify(w.f)).includes(q))})};
function wlist(){const a=wfil(),el=$('#wl');if(el)el.innerHTML='<div class="toc">'+(a.slice(0,90).map(w=>{const s=S.w[w.i];return tl('wpop',w.i,H(w.r),'',H(w.e.length>26?w.e.slice(0,24)+'…':w.e),s&&s[0])}).join('')||'<p class="dim">Nothing here yet.</p>')+'</div>'+(a.length>90?'<p class="dim"><i>The first 90 of '+a.length+'. Write a few letters to find the rest.</i></p>':'')}
V.words=()=>{const w=wordStats(),d=dueWords().length;view({l:backB(),body:title('Слова́',w.s+' stand, '+w.l+' on the way')+'<div class="toc two">'+tl('wrev','',d?'Повтори́ть':'Учи́ть да́льше',d?'review what is due':'nothing due, learn ahead',d||'')+tl('wsort','','Два́дцать бы́стро','check twenty words fast')+tl('addform','','Записа́ть своё сло́во','add your own word')+'</div><div id="af"></div><input type="search" id="wq" placeholder="ру́сский, español" value="'+H(wf.q)+'" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-label="Search">'+'<div class="row">'+Object.keys(WF).map(f=>'<button class="lk" data-a="wf" data-v="'+f+'" aria-pressed="'+(wf.f===f)+'"'+(wf.f===f?'':' style="color:var(--dim)"')+'>'+WF[f]+'</button>').join('')+'</div><div id="wl"></div>'});wlist()};
/* ---------- reading, listening, speaking, writing ---------- */
const seen=id=>S.tx[id]?CK:'';
V.reading=()=>view({l:backB(),body:title('Чте́ние','tap a word for its meaning')+'<div class="toc two">'+TX.map(t=>tl('text',t.id,H(t.ru),H(t.t)+', '+t.lv,seen(t.id),1)).join('')+'</div><h2>Диало́ги</h2><p class="dim"><i>read them, then play one of the parts</i></p><div class="toc two">'+DG.map(t=>tl('dialog',t.id,H(t.ru),H(t.t)+', '+t.lv,seen(t.id),1)).join('')+'</div>'});
V.listening=()=>view({l:backB(),body:title('Слух','sentences read by Russians, from two words to eleven')+'<div class="toc">'+LVN.map((l,i)=>tl('lgo',i,l,'ten recordings',LC.filter(c=>c[4]===i).length)).join('')+tl('numgo','','Чи́сла на слух','prices, dates')+'</div><h2>Вслух</h2><p class="dim"><i>hear a sentence, say it, then hear both</i></p><div class="toc">'+LVN.map((l,i)=>tl('ego',i,l,'eight sentences')).join('')+'</div>'});
V.speaking=()=>view({l:backB(),body:title('Мои́ расска́зы','twelve short talks about your own life','Write one, have it corrected, learn it by heart. They carry you through most first conversations.')+'<div class="toc">'+SP.islands.map(t=>tl('isl',t.id,H(t.t),t.lv,S.il[t.id]?CK:'',1)).join('')+'</div><h2>Зада́ния</h2><p class="dim"><i>say something out loud</i></p><div class="toc">'+SP.talk.map((t,i)=>tl('talkgo',i,H(t.t),t.lv)).join('')+'</div>'});
V.writing=()=>view({l:backB(),body:title('Письмо́','short texts, and about how many words')+'<div class="toc">'+SP.write.map((t,i)=>tl('writego',i,H(t.t),t.lv,t.n)).join('')+'</div>'+(S.wr.length?'<h2>Что ты написа́л</h2><p class="dim"><i>what you wrote</i></p><div class="toc">'+S.wr.slice().reverse().slice(0,40).map(w=>tl('wrpop',w.t,H(w.h),'',fdate(dkey(w.t)).replace(/ \d{4}$/,''))).join('')+'</div>':'')});
/* ---------- the class register: marks, mistakes, a signature every week ---------- */
const sigSvg=s=>'<svg class="sgv" viewBox="0 0 300 112" aria-label="signature">'+s.split(';').map(p=>'<polyline points="'+H(p)+'"/>').join('')+'</svg>';
V.journal=()=>{const k=dkey(),m0=monday(k),wd=kdate(k).getDay();let rows='';for(let i=4;i>=0;i--){const m=addD(m0,-7*i);if(!began()||addD(m,6)>=began())rows+=jrow(m)}
  const lw=addD(m0,-7),w=wd===0||!weekInfo(lw).t?m0:lw,over=w===lw||wd===0,a=weekInfo(w),b=weekInfo(addD(w,-7)),er=weekErr(w),nu=UX[nextUnit()],ex=isExam(k);
  const rep=[a.n+' of '+S.p.days+' days, '+a.t+' minutes'+(b.t?' (the week before: '+b.t+')':'')+(a.q?', '+Math.round(100*a.r/a.q)+'% right':'')+(a.w?', '+plural(a.w,'new word','new words'):'')+'.',a.n>=S.p.days?'You did what you said you would.':!over?'The week isn’t over.':a.n>=3?'Close. On the hard days take five minutes and stop there.':'A thin week. What counts is not leaving two days empty in a row.'];
  view({l:backB(),body:title('Журна́л','the class register')+'<table class="jr">'+jhead+rows+'</table><p class="dim"><i>5, 4, 3 are marks for the minutes and the right answers. н means absent, + means made up the day after with a double page.</i></p><h2>Неде́ля с '+kdate(w).getDate()+' '+MG[kdate(w).getMonth()]+'</h2><p>'+rep.join(' ')+'</p>'+
   (er?'<p>What failed most: <button class="lk" data-a="unit" data-v="'+er.id+'">§ '+UX[er.id].no+', '+H(UX[er.id].t)+'</button>, '+er.n+' times.</p>'+er.ex.map(e=>{const p=parseItem({r:e.q});return'<p>'+H(p.pre)+(e.g?'<s class="dim">'+H(e.g)+'</s> ':'')+'<span class="red">'+H(e.a)+'</span>'+H(p.post)+'</p>'}).join('')+'<p class="dim">'+H(UX[er.id].rule)+'</p>':'')+(nu?'<p>Next: § '+nu.no+', '+H(nu.t)+'. '+(ex?'Until your exams end, '+S.p.xmin+' minutes a day is the whole plan.':S.p.min+' minutes a day.')+'</p>':'')+
   (S.sig[w]?'<div>'+(S.sig[w].length>12?sigSvg(S.sig[w]):'')+'<p class="c dim"><i>подпи́сано</i></p></div>':over&&a.t?'<div><p class="dim"><i>По́дпись. Sign with your finger: this is the week as it was.</i></p><canvas class="sg" id="sg"></canvas><p class="row j">'+lk('sgclear','стере́ть','clear')+lk('sgsave','подписа́ть','sign',w)+'</p></div>':'')+
   '<div class="hr"></div><h2>Прове́рка</h2>'+(S.pls.length?plsH(S.pls.length-1):'')+'<p>'+lk('retest','прове́рить ещё раз','take the test again')+'</p>'+(S.pls.length>1?'<p class="dim">The left column is the test before.</p>':'')+(began()?'<p>'+lk('shrep','отпра́вить неде́лю','send this week to someone',w)+'</p>':'')});
  const c=$('#sg');if(c)signPad(c)};
let SG=[];
function signPad(c){SG=[];const r=c.getBoundingClientRect(),q=Math.min(2,window.devicePixelRatio||1);c.width=r.width*q;c.height=r.height*q;const x=c.getContext('2d');x.scale(q,q);x.lineWidth=2;x.lineCap=x.lineJoin='round';x.strokeStyle=getComputedStyle(document.body).color;let on=false;
  const at=e=>{const b=c.getBoundingClientRect(),t=e.touches?e.touches[0]:e;return[t.clientX-b.left,t.clientY-b.top,b.width]};
  const dn=e=>{e.preventDefault();on=true;const p=at(e);SG.push([[Math.round(p[0]/p[2]*300),Math.round(p[1])]]);x.beginPath();x.moveTo(p[0],p[1])},mv=e=>{if(!on)return;e.preventDefault();const p=at(e),s=SG[SG.length-1],n=[Math.round(p[0]/p[2]*300),Math.round(p[1])],l=s[s.length-1];if(Math.abs(n[0]-l[0])+Math.abs(n[1]-l[1])<2)return;s.push(n);x.lineTo(p[0],p[1]);x.stroke()},up=()=>{on=false};
  if('ontouchstart' in window){c.addEventListener('touchstart',dn,{passive:false});c.addEventListener('touchmove',mv,{passive:false});c.addEventListener('touchend',up)}else{c.addEventListener('mousedown',dn);c.addEventListener('mousemove',mv);window.addEventListener('mouseup',up)}}
const repText=w=>{const a=weekInfo(w),er=weekErr(w);return'Русский, week of '+fdate(w)+': '+a.n+' of '+S.p.days+' days, '+a.t+' minutes'+(a.q?', '+Math.round(100*a.r/a.q)+'% right':'')+'.'+(er?' Weakest: '+UX[er.id].t+'.':'')};
/* ---------- the road ---------- */
const PLAN=[
 {l:'Сейча́с',t:'Find out where you are',w:'today, 12 minutes',b:'The test marks every topic as standing, shaky or gone, and the daily pages follow from that.',o:'you have a first map of your Russian'},
 {l:'A1',t:'Bring A1 back',w:'until the end of February 2027',b:'Ten minutes a day until your exams end on 24 January, then 20 to 40. Cases in the singular, the present and the past, 780 words. From February, one hour a week with a teacher who only talks with you.',o:'three quarters of the A1 sections stand, and the St Petersburg A1 sample exam goes well'},
 {l:'A2',t:'All six cases, both verbs of a pair',w:'March to July 2027',b:'Dative, instrumental, plurals, aspect, verbs of motion, 1,300 words. Four of your own talks known by heart. One slow video a day. Official course length for this step: 180 to 200 hours.',o:'you pass the A2 exam in Madrid, on 17 or 18 July 2027'},
 {l:'B1',t:'Hold a conversation',w:'August 2027 to summer 2028',b:'Longer sentences, conditions, what other people said, 2,300 words. Two hours of talking a week, one graded book a month, everything you write corrected. Official length: 160 to 180 hours more.',o:'you pass the B1 exam, the level Russia asks foreign students for'},
 {l:'B2',t:'Live in it',w:'about two more years',b:'From here words come from reading and people, not from cards: the exam list has 10,000. Series, podcasts, one book after another, and a longer stay in a Russian-speaking place. At least four of the twelve people in «Почему́ так» spent time in one.',o:'you pass the B2 exam'},
 {l:'C1',t:'Work in it',w:'then',b:'Study, work or a relationship in Russian, long texts, writing corrected by someone strict. The US Foreign Service counts about 1,100 class hours to professional level, for people who study full time.',o:'you pass the C1 exam'}];
V.road=()=>{const h=Object.keys(S.log).reduce((a,k)=>a+S.log[k].s,0)/3600;let m=0;for(let i=0;i<14;i++)m+=dayMin(addD(dkey(),-i));const pw=m/2/60,L=S.p.placed?level()+1:0;
  view({l:backB(),body:title('Доро́га','the road to fluent','Nobody can promise you a date. These are the official course hours, and what each stage has to leave standing.')+'<p class="dim">Hours here so far: '+h.toFixed(1)+'. Last two weeks: '+pw.toFixed(1)+' a week, plus your class.'+(pw>.3?' At that pace the 190 hours of A2 take about '+Math.round(190/(pw+3)/4.3)+' months.':'')+'</p>'+
   PLAN.map((p,i)=>'<div class="hr"></div><div><p class="row j"><span style="font-size:26px">'+p.l+'</span><span class="dim"><i>'+(i===L?'<span class="red">you are here</span>, ':'')+H(p.w)+'</i></span></p><h2 style="padding:6px 0">'+H(p.t)+'</h2><p>'+H(p.b)+'</p><p class="dim">Done when '+H(p.o)+'.</p></div>').join('')+
   '<div class="hr"></div><h2>A normal week after the exams</h2><div class="tw"><table class="eq"><tr><td>Пн, Вт, Чт</td><td>daily page, 40 minutes, and a slow video on the metro</td></tr><tr><td>Ср</td><td>five minutes to warm up, then class</td></tr><tr><td>Пт</td><td>daily page, 20 minutes, and an hour talking with a teacher</td></tr><tr><td>Сб</td><td>one long thing you enjoy: a film, a text, a phone call</td></tr><tr><td>Вс</td><td>free, or five minutes. Sign the week</td></tr></table></div>'+
   '<h2>The exam in Madrid</h2><p>TRKI at Instituto Ruso Pushkin, 17 and 18 July 2027. Registration from 3 May to 5 July. There is a mock exam on 25 June at 10:00. The exam costs 140 €.</p><p><a href="https://institutorusopushkin.com/examenes-trki" target="_blank" rel="noopener">institutorusopushkin.com</a></p><p class="dim">The Escuela Oficial de Idiomas Madrid-Jesús Maestro also certifies Russian for people who don’t study there. Its 2027 dates weren’t out on 28 December 2026.</p>'})};
V.library=()=>view({l:backB(),body:title('Библиоте́ка','one channel, one teacher and one book at a time are enough')+GD.library.map(s=>'<div class="hr"></div><div><h2>'+H(s.t)+'</h2><p class="dim"><i>'+H(s.n)+'</i></p></div>'+s.i.map(x=>'<div><p><a href="'+H(x.u)+'" target="_blank" rel="noopener">'+H(x.n)+'</a> <span class="dim"><i>'+H(x.l)+', '+H(x.c)+'</i></span></p><p>'+H(x.d)+' <span class="dim">'+H(x.w)+'</span></p></div>').join('')).join('')+'<p class="dim">Checked on 28 December 2026. '+H(GD.libnote)+'</p>'});
const LOOK=[['Nothing on the page that isn’t Russian','Interesting extras next to the lesson make people learn less. That is the result of 58 studies with more than 7,500 students. So there are no pictures, points or badges.','Sundararajan and Adesope 2020','https://doi.org/10.1007/s10648-020-09522-4'],['Black on white','People find more mistakes in dark text on a light page than in light text on a dark one. You can still change the paper in Настро́йки.','Piepenbrock, Mayr and Buchner 2014','https://doi.org/10.1080/00140139.2014.948496'],['No streak','Seven studies found that showing people a broken streak makes them do less afterwards, and that it hurts less if they can repair it. So nothing counts days in a row, and a missed day can be made up.','Silverman and Barasch','https://doi.org/10.1093/jcr/ucac029'],['No translation where you no longer need it','The buttons are in Russian. Each one shows its meaning the first times and then drops it.','','']];
V.why=()=>view({l:backB(),body:title('Почему́ так','why it works','No method works for everyone every time. What there is: results that were measured, and people who wrote down what they did.')+GD.evidence.map(e=>'<div class="hr"></div><div><h2>'+H(e.h)+'</h2><p>'+H(e.b)+(e.w?' '+H(e.w):'')+'</p>'+(e.l?'<p class="dim">'+H(e.l)+'</p>':'')+'<p>'+H(e.d)+'</p><p class="dim"><a href="'+H(e.u)+'" target="_blank" rel="noopener">'+H(e.s)+'</a></p></div>').join('')+
   '<div class="hr"></div><h1>Why it looks like this</h1>'+LOOK.map(e=>'<div><h2>'+H(e[0])+'</h2><p>'+H(e[1])+'</p>'+(e[3]?'<p class="dim"><a href="'+e[3]+'" target="_blank" rel="noopener">'+H(e[2])+'</a></p>':'')+'</div>').join('')+
   '<div class="hr"></div><h1>People who got there</h1><p>Twelve accounts. Those who reached C1 or C2 all describe three things: a structured course at the start, one person who corrected them, and years of real reading and talking. The one who skipped grammar and speaking understands well and talks least well. People who quit don’t write articles, so read these as a pattern, not as odds.</p>'+GD.learners.map(e=>'<div><p class="row j"><span style="font-size:23px">'+H(e.n)+'</span><span class="dim"><i>'+H(e.r)+(e.y?', '+H(e.y):'')+'</i></span></p><p>'+H(e.b)+' <a class="dim" href="'+H(e.u)+'" target="_blank" rel="noopener">source</a></p></div>').join('')+'<p class="dim">These papers and pages were read through a tool that summarises them, so check an exact number in the original before you quote it.</p>'});
V.errata=()=>view({l:backB(),body:title('Попра́вки','errata','Things you were told wrong when you asked before. This is the right version.')+GD.fix.map(f=>'<div class="hr"></div><div><p>'+H(f[0])+'</p><p class="dim">'+H(f[1])+'</p></div>').join('')});
/* ---------- settings ---------- */
let packN=null;
async function countPacks(){try{const c=await caches.open('bukvar-audio-1');const p=new Set(packList().map(packPath));packN=(await c.keys()).filter(r=>p.has(new URL(r.url).pathname)).length}catch(e){packN=null}const el=$('#pk'),all=packList().length;if(el&&packN!=null)el.textContent=packN>=all?'All the recordings are on this phone.':Math.floor(100*packN/all)+'% of the recordings are on this phone. The rest arrives by itself while the app is open.'}
V.options=()=>{const n=(k,a)=>'<div class="pickr l">'+a.map(m=>'<button data-a="pset" data-k="'+k+'" data-v="'+m+'" aria-pressed="'+(S.p[k]==m)+'">'+m+'</button>').join('')+'</div>',o=(k,t)=>'<p class="row j nw"><span>'+t+'</span><button class="lk" data-a="ptog" data-k="'+k+'" aria-pressed="'+!!S.p[k]+'">'+(S.p[k]?'да':'нет')+'</button></p>';
  view({l:backB(),body:title('Настро́йки','settings')+'<div><p>Minutes on a normal day</p>'+n('min',[5,10,20,40,60])+'<p>Days a week</p>'+n('days',[3,4,5,6,7])+'</div><div><p>Exam weeks until</p><input type="date" id="xu" value="'+H(S.p.xuntil||'')+'" aria-label="Exam weeks end on"><p style="padding-top:12px">Minutes until then</p>'+n('xmin',[5,10,20])+'</div><div class="hr"></div><div>'+o('voice','Read words and answers aloud')+o('turn','Turn the page after a right answer')+o('type','Write the ending once a topic is firm')+o('gl','English under the Russian buttons')+'</div><div><p>Paper</p><div class="row">'+[['white','white'],['night','black'],['auto','like the phone']].map(x=>'<button class="lk" data-a="paper" data-v="'+x[0]+'" aria-pressed="'+(S.p.paper===x[0])+'"'+(S.p.paper===x[0]?'':' style="color:var(--dim)"')+'>'+x[1]+'</button>').join('')+'</div></div><div class="hr"></div>'+
   '<div><h2>Голос</h2><p>The listening sentences are read by people. '+(PKN.s1?'Words, lessons, texts, dialogues and numbers':'Words and phrases')+' are read by a computer voice that is stored in the app.</p><p class="dim">'+(PKN.s1?'The endless sentences, a few examples and what you write yourself use':'Everything else uses')+' the phone’s own voice. '+(voices()?'Yours is '+H(ruVoice.name)+'.':'This phone has no Russian one yet. In Ajustes, open Accesibilidad and look for the voices of the spoken content, then download a Russian one.')+'</p><p>'+snd({t:'Приве́т! Как у тебя́ дела́?'})+' <span class="dim">Try the phone’s voice. No sound? Check the switch on the side of the phone.</span></p></div>'+
   '<div><h2>Напомина́ния</h2><p class="dim">The reminders are in your phone’s own Reminders app and calendar. Change the hour there and nothing here breaks. To keep other apps quiet meanwhile, add a Focus in Ajustes, Concentración, for the same hour.</p></div>'+
   '<div><h2>Без се́ти</h2><p class="dim">Everything except the links works without a connection. <span id="pk"></span></p><p>'+lk('packs','скача́ть все за́писи','download all recordings, 72 MB')+'</p></div>'+
   '<div><h2>Ко́пия</h2><p class="dim">What you do is kept only on this phone. Deleting the app deletes it, so save a copy now and then.</p><p class="row">'+lk('bk','сохрани́ть','save a copy')+lk('rs','верну́ть','bring one back')+lk('zero','стере́ть всё','erase everything')+'</p><div id="bx"></div></div>'});countPacks()};
V.sources=()=>view({l:backB(),body:title('Исто́чники','sources')+'<p>Sentences and recordings come from <a href="https://tatoeba.org" target="_blank" rel="noopener">Tatoeba</a>, a public collection written and read by volunteers. Text: CC BY 2.0 FR. Recordings: CC BY 4.0 by Inego, fjay69, EugeneGS and Alex_M, and CC0 by retr0ra1n. Stress marks were added and silences shortened.</p><p>The other voice is not a person. It is a computer voice, <a href="https://huggingface.co/TeraSpace/TeraTTSv2" target="_blank" rel="noopener">TeraTTSv2</a> by TeraSpace, under an Open RAIL-M licence. It was told the stress of every word. Each recording was then checked by a speech recogniser, <a href="https://huggingface.co/ai-sage/GigaAM-v3" target="_blank" rel="noopener">GigaAM</a>, and by a program that finds the stressed vowel. No person has listened to them all, so if one sounds wrong, trust the stress mark on the page.</p><p>Word tables and stress come from <a href="https://en.openrussian.org" target="_blank" rel="noopener">OpenRussian</a>, CC BY-SA 4.0, checked against Wiktionary and the stress dictionary of <a href="https://github.com/Den4ikAI/ruaccent" target="_blank" rel="noopener">RUAccent</a>. The word and exercise files of this app are shared under the same licence.</p><p>The order of words follows how often they appear in film subtitles (<a href="https://github.com/hermitdave/FrequencyWords" target="_blank" rel="noopener">FrequencyWords</a>, CC BY-SA 4.0).</p><p>The letter is Old Standard by Alexey Kryukov, drawn after the school and science books of around 1900. SIL Open Font License.</p><p>Lessons, texts, dialogues and Spanish meanings were written by an AI. Every Russian word was checked against these dictionaries for spelling and stress. The sentences had no human editor, so if your teacher says otherwise, believe your teacher.</p><p class="dim">Example sentences by '+H((GD.people||[]).join(', '))+'.</p>'});
/* ---------- how to install it ---------- */
const SHR='<svg viewBox="0 0 24 24" width="24" height="24" style="vertical-align:-5px" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><path d="M8 9H5.5v12h13V9H16M12 15V2.5M8.3 6.2 12 2.5l3.7 3.7"/></svg>';
V.install=()=>view({mid:1,body:'<p class="c cap">Буква́рь</p><div class="rule"></div><p class="c">Three taps and it is an app on your phone:</p><ol class="n"><li>Tap '+SHR+' <i>Compartir</i>, at the bottom of Safari.</li><li>Choose <i>Añadir a pantalla de inicio</i>.</li><li>Tap <i>Añadir</i>, close Safari and open Букварь from its icon.</li></ol><p class="c dim">Begin only from the icon. What you do here in Safari stays in Safari.</p><p class="c dim">No <i>Añadir a pantalla de inicio</i>? Then this is open inside another app. Copy the address into Safari.</p>',foot:'<p class="c">'+lk('here','откры́ть здесь','open it here anyway')+'</p>'});
/* ---------- moving about ---------- */
const NEED={now:['units','words','texts','listen'],contents:['units','words','texts','listen','speak'],grammar:['units'],unit:['units','gym'],tables:['guide'],practice:['gym','units'],words:['words','listen'],reading:['texts','listen','words'],listening:['listen'],speaking:['speak','units'],writing:['speak'],journal:['units'],road:['units'],library:['guide'],why:['guide'],errata:['guide'],sources:['guide'],options:[]};
function goTo(r,a){hush();noSlip();const h=r==='unit'?'u-'+a:r;if(location.hash.slice(1)===h)render();else location.hash=h}
function readHash(){const h=location.hash.slice(1);if(h.startsWith('u-')){route='unit';arg=h.slice(2)}else{route=V[h]&&h!=='unit'?h:'now';arg=null}}
let here=false;const inst=()=>isIOS()&&!standalone()&&!here;
async function render(keep){if(ses.on)return;if(inst()){V.install();return}const r=route,a=arg,need=(NEED[r]||[]).filter(n=>!loading[n]||!loading[n].ok);
  if(need.length){if(r==='now'){V.now()}else view({l:backB(),body:''});try{await Promise.all(need.map(load))}catch(e){if(route===r)view({mid:1,body:'<p class="c">This page didn’t load. Check the connection once, and after that it works without one.</p>',foot:goB('reload','Ещё раз','try again')});return}if(route!==r||arg!==a||ses.on)return}
  if(r==='now')ready=true;const m=$('main'),y=m?m.scrollTop:0;V[r](a);if(keep)$('main').scrollTop=y}
addEventListener('hashchange',()=>{if(ses.on)return;readHash();render()});
/* ---------- every tap ---------- */
const free=s=>openSession(Array.isArray(s)?s:[s],true);
const A={
 go:v=>goTo(v),unit:v=>goTo('unit',v),reload:()=>render(),here:()=>{here=true;render()},snd:(v,b)=>soundB(b),slow:v=>{const b=$('.snd.xl');hush();playClip(+v,.72).then(()=>b&&b.classList.remove('on'));if(b)b.classList.add('on')},tap:()=>{if(TAP)TAP()},
 min:v=>{selMin=+v;S.day=null;render(1)},start:()=>{const P=S.day.plan,l=P.filter(s=>!S.day.done.includes(s.k));openSession(l.length?l:P)},newpage:()=>{S.day={k:dkey(),min:selMin,plan:buildPlan(selMin),done:[]};openSession(S.day.plan)},
 place:()=>openSession([{k:'place'}],true),skipplace:()=>{S.p.placed=dkey();selMin=null;save();render()},pgo:()=>{PT.ok=1;placeNext()},pw:v=>PT.ans(v),retest:()=>{S.tr=null;openSession([{k:'place'}],true)},
 quit:()=>quit(),retry:()=>runStep(),more5:()=>openSession(buildPlan(5),true),
 rule:()=>{const e=Q&&Q.list[Q.i],u=e&&UX[e.u];if(u){hush();slip('<p class="dim">§ '+u.no+'. '+H(u.ru)+'</p><p>'+H(u.rule)+'</p>'+(u.steps.find(p=>p.t)?tab(u.steps.find(p=>p.t).t,1):'')+nxB('noslip','Наза́д','back'))}},noslip:()=>noSlip(),
 opt:v=>answer(v),idk:()=>answer(null),key:v=>key(v),typed:()=>{if(Q&&Q.ok===null)answer(Q.buf)},nextq:()=>{hush();nextQ()},
 lesq:()=>{hush();lessonQ()},flip:()=>flip(),grade:v=>{hush();grade(+v)},
 tadd:v=>{LQ.a.push(+v);drawT()},tdel:v=>{LQ.a.splice(+v,1);drawT()},tcheck:()=>doneL(norm(LQ.a.map(k=>LQ.t[k]).join(' '))===norm(LQ.w.join(' '))),
 mean:v=>{const ok=+v===LQ.c[LQ.i];hush();$$('footer .opt').forEach(x=>{x.removeAttribute('data-a');x.classList.add(+x.dataset.v===LQ.c[LQ.i]?'yes':x.dataset.v===v?'no':'dim')});later(()=>doneL(ok),ok?420:1200)},nextl:()=>{hush();LQ.i++;showL()},
 erec:()=>startRec(),estop:()=>{if(rec){const r=rec;rec=null;clearTimeout(r.t);try{r.mr.stop()}catch(e){}}},ecmp:()=>compare(),enext:()=>{hush();stopRec();if(ses.on&&EQ){count(true);EQ.i++;showE()}},esr:()=>phoneListen(),esrx:()=>{if(srOff)srOff()},
 alles:()=>{if(!RT)return;RT.es=!RT.es;$$('.ln .es').forEach(x=>{if(!RT.r||!x.parentNode.querySelector('[data-a=rev]'))x.hidden=!RT.es})},gl:(v,b)=>gloss(v,b),rev:(v,b)=>reveal(+v,b),readall:()=>readAll(),tq:()=>{if(RT)RT.play=false;textQ()},retext:()=>{const t=RT.t;slip('<div class="rd">'+t.l.map(l=>'<p class="ru">'+H(l[l.length-2])+'</p>').join('')+'</div>'+nxB('noslip','Наза́д','back'))},tans:v=>textA(v),role:v=>role(v),ddone:()=>{S.tx[RT.t.id]=+now().toFixed(2);RT=null;save();nextStep()},
 addw:(v,b)=>{S.w[v]=remember(null,1);S.w[v][3]=tomorrow();save();b.outerHTML='<span>kept, it comes back tomorrow</span>'},addown:(v,b)=>{addMine(v,b.dataset.e);b.outerHTML='<span>kept, it comes back tomorrow</span>'},
 addform:()=>{const f=$('#af');f.innerHTML=f.innerHTML?'':'<input type="text" id="nr" lang="ru" placeholder="по-ру́сски" autocomplete="off" autocapitalize="off"><input type="text" id="ne" lang="es" placeholder="en español" autocomplete="off" autocapitalize="off">'+nxB('addmine','Записа́ть','add it')},
 addmine:()=>{const r=$('#nr').value.trim(),e=$('#ne').value.trim();if(!/[а-яё]/i.test(r)||!e)return toast('Write the Russian word and its meaning.');addMine(r,e);wf={q:'',f:'mine'};render(1)},
 tsave:()=>taskSave(),nexts:()=>{hush();nextStep()},heart:v=>{ses.steps.splice(ses.i+1,0,{k:'heart',id:v});nextStep()},hnext:()=>{if(HT.k<3){HT.k++;heartUI()}else{count(true);nextStep()}},hshow:()=>slip('<div class="rd">'+HT.x.split(/\n+/).map(p=>'<p class="ru">'+H(p)+'</p>').join('')+'</div>'+nxB('noslip','Наза́д','back')),
 fixcopy:()=>copy(fixAsk(TK.task,S.wr[S.wr.length-1].x),'Copied. Paste it wherever you get corrected.'),
 nkey:v=>numKey(v),ncheck:()=>numCheck(),
 lesson:v=>free({k:'lesson',u:v}),prac:v=>free({k:'drill',us:[v]}),cls:v=>{S.p.cls=S.p.cls===v?'':v;save();render(1);toast(S.p.cls?'This section goes to the front of your pages.':'Back to the usual order.')},lev:v=>{openL=openL===+v?-1:+v;render(1)},
 jump:v=>{const e=document.getElementById(v);if(e)e.scrollIntoView({behavior:'smooth'})},
 gset:(v,b)=>{const k=b.dataset.k;if(k==='c'||k==='v'){const a=GS[k],i=a.indexOf(v);if(i<0)a.push(v);else a.splice(i,1)}else GS[k]=k==='n'?v:+v;render(1)},gymgo:()=>{if(!GS.c.length&&!GS.v.length)return toast('Choose at least one case or tense.');free({k:'gym',n:10})},numgo:()=>free({k:'num',n:10}),
 wf:v=>{wf.f=v;$$('[data-a=wf]').forEach(b=>{const on=b.dataset.v===v;b.setAttribute('aria-pressed',on);b.style.color=on?'':'var(--dim)'});wlist()},
 wpop:v=>{const w=word(+v),s=S.w[v];if(!w)return;slip(cardH(w,2)+'<p class="c dim"><i>'+(s&&s[0]?'comes back '+(s[3]<=now()?'today':'on '+fdate(dkey(s[3]*DAY))):'<button class="lk" data-a="addw" data-v="'+w.i+'">запо́мнить'+gl('запо́мнить','keep this word')+'</button>')+(w.mine?' &nbsp; <button class="lk" data-a="delmine" data-v="'+w.i+'">стере́ть<small>delete</small></button>':'')+'</i></p>'+nxB('noslip','Наза́д','back'));if(S.p.voice&&canHear(cd(w.r)))say(cd(w.r))},
 delmine:v=>{S.my=S.my.filter(m=>m.i!=v);delete S.w[v];save();noSlip();render(1)},
 wrev:()=>{const d=dueWords().slice(0,30);free({k:'words',rev:d,nw:d.length?[]:newWords(8).concat(newPhrases(2))})},wsort:()=>{const L=W.filter(w=>w.b&&!S.w[w.i]).slice(0,20).map(w=>w.i);free({k:'words',rev:[],nw:L.length?L:newWords(20)})},
 lgo:v=>{const l=+v,a=LC.map((c,i)=>i).filter(i=>LC[i][4]===l),p=S.p.lp[l]||0,c=[];for(let i=0;i<10;i++)c.push(a[(p+i)%a.length]);S.p.lp[l]=p+10;free({k:'listen',clips:c,done:()=>{save();LQ=null;nextStep()}})},
 ego:v=>{const a=LC.map((c,i)=>i).filter(i=>LC[i][4]===+v&&norm(LC[i][1]).split(' ').length<=8);free({k:'echo',clips:shuffle(a).slice(0,8)})},
 text:v=>free({k:'text',id:v}),dialog:v=>free({k:'dialog',id:v}),isl:v=>S.il[v]?slip('<h2>'+H(SP.islands.find(t=>t.id===v).t)+'</h2><div class="rd"><p class="ru">'+H(S.il[v]).replace(/\n+/g,'</p><p class="ru">')+'</p></div><div class="w3">'+btn('','islh','Вы́учить','by heart',v)+btn('','islw','Измени́ть','edit',v)+btn('','noslip','Наза́д','back')+'</div>'):free({k:'isl',id:v}),islh:v=>free({k:'heart',id:v}),islw:v=>free({k:'isl',id:v}),talkgo:v=>free({k:'talk',task:SP.talk[+v]}),writego:v=>free({k:'write',task:SP.write[+v]}),
 wrpop:v=>{const w=S.wr.find(x=>x.t==v);if(w)slip('<h2>'+H(w.h)+'</h2><p>'+H(w.x)+'</p><p>'+lk('wrcopy','скопи́ровать','copy it with the request',w.t)+'</p>'+nxB('noslip','Наза́д','back'))},wrcopy:v=>{const w=S.wr.find(x=>x.t==v);if(w)copy(fixAsk(w.q||w.h,w.x),'Copied. Paste it wherever you get corrected.')},
 sgclear:()=>signPad($('#sg')),sgsave:v=>{const n=SG.reduce((a,s)=>a+s.length,0);if(n<6)return toast('Sign on the line first.');let step=Math.ceil(n/420);S.sig[v]=SG.map(s=>s.filter((p,i)=>i%step===0||i===s.length-1).map(p=>p.join(',')).join(' ')).join(';');save();render(1)},
 shrep:v=>{const t=repText(v);if(navigator.share)navigator.share({text:t}).catch(()=>{});else copy(t,'Copied.')},
 pset:(v,b)=>{S.p[b.dataset.k]=+v;selMin=null;S.day=null;save();render(1)},ptog:(v,b)=>{const k=b.dataset.k;S.p[k]=S.p[k]?0:1;if(k==='gl'&&S.p.gl)S.g={};save();render(1)},paper:v=>{S.p.paper=v;paper();save();render(1)},
 packs:async()=>{toast('Downloading. You can go on using the app.');const t=setInterval(countPacks,1500),ok=await allPacks(true);clearInterval(t);countPacks();toast(ok?'All recordings are on this phone.':'The download stopped. Tap again when you have a connection.')},
 bk:()=>backup(),rs:()=>{$('#bx').innerHTML='<p><input type="file" id="rf" aria-label="Choose the copy"></p><textarea id="rt" placeholder="or paste it here" style="min-height:96px"></textarea>'+nxB('rsgo','Верну́ть','bring it back')},rsgo:()=>restore($('#rt').value),
 zero:()=>{$('#bx').innerHTML='<p class="red">This erases every mark, word and section you have done. Save a copy first if you might want it back.</p>'+nxB('zeroyes','Стере́ть всё','erase everything')},zeroyes:()=>{S=S0();selMin=null;saveNow();paper();goTo('now')}};
function copy(t,m){const f=()=>{slip('<p class="dim">Select this text and copy it.</p><textarea readonly id="cpt">'+H(t)+'</textarea>'+nxB('noslip','Наза́д','back'));const x=$('#cpt');x.focus();x.setSelectionRange(0,t.length)};try{navigator.clipboard.writeText(t).then(()=>toast(m),f)}catch(e){f()}}
async function backup(){saveNow();const t=JSON.stringify(S),n='bukvar-'+dkey()+'.json';try{const f=new File([t],n,{type:'application/json'});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f]});return}}catch(e){if(e&&e.name==='AbortError')return}copy(t,'Copied. Paste it into a note.')}
function restore(t){try{const j=JSON.parse(t);if(!j.p||!j.u||!j.w)throw 0;S=whole(j);selMin=null;saveNow();paper();goTo('now');toast('Everything is back.')}catch(e){toast('That isn’t a complete copy.')}}
function addMine(r,e){const i=9000+S.my.reduce((a,m)=>Math.max(a,m.i-9000),0)+1;S.my.push({i,k:'m',r,e,l:'A1',mine:1});S.w[i]=remember(null,1);S.w[i][3]=tomorrow();save()}
function paper(){const c=document.documentElement.classList;c.toggle('night',S.p.paper==='night');c.toggle('auto',S.p.paper==='auto');const m=$('meta[name=theme-color]');if(m)m.content=getComputedStyle(document.documentElement).getPropertyValue('--paper').trim()||'#ffffff'}
/* recordings are fetched quietly, one at a time, so that they work on the metro */
const PKN={"w1": 245, "a1": 136, "s1": 305};let fetching=false;
/* the kinds of recordings take turns, the first lessons first */
const packList=()=>{const o=[],D=Object.keys(PKN);for(let i=0;i<Math.max(...D.map(d=>PKN[d]));i++)D.forEach(d=>{if(i<PKN[d])o.push(packUrl(i,d))});return o},packPath=u=>new URL(u,location.href).pathname;
async function allPacks(now_){if(typeof caches==='undefined')return false;if(fetching){if(!now_)return false;fast=true;while(fetching)await new Promise(r=>setTimeout(r,500))}fetching=true;fast=!!now_;let ok=true;try{const c=await caches.open('bukvar-audio-1'),L=packList(),P=new Set(L.map(packPath));for(const r of await c.keys())if(!P.has(new URL(r.url).pathname))await c.delete(r);for(const f of L){const u=packPath(f);if(await c.match(u))continue;while(ses.on&&!fast)await new Promise(r=>setTimeout(r,4000));const r=await fetch(f);if(!r.ok){ok=false;break}if(!(await c.match(u)))await c.put(u,r);if(!fast)await new Promise(r=>setTimeout(r,350))}}catch(e){ok=false}fetching=false;return ok}
let fast=false;
document.addEventListener('click',ev=>{unlock();const b=ev.target.closest('[data-a]');if(b){if(b.disabled)return;const w=b.dataset.w;if(w){S.g[w]=(S.g[w]||0)+1;save()}const f=A[b.dataset.a];if(f){ev.preventDefault();f(b.dataset.v,b)}return}
  if(ev.target.closest('.veil')){noSlip();return}if(ev.target.closest('a,input,textarea,label,canvas,.slip,.toast'))return;if(TAP&&!$('.slip'))TAP()});
document.addEventListener('input',ev=>{if(ev.target.id==='wq'){wf.q=ev.target.value;clearTimeout(wlist.t);wlist.t=setTimeout(wlist,180)}});
document.addEventListener('change',ev=>{const t=ev.target;if(t.id==='xu'){S.p.xuntil=t.value;selMin=null;S.day=null;save();toast('Saved.')}if(t.id==='rf'&&t.files&&t.files[0]){const r=new FileReader();r.onload=()=>restore(String(r.result));r.readAsText(t.files[0])}});
document.addEventListener('keydown',ev=>{if(ev.target.matches&&ev.target.matches('input,textarea'))return;if(ev.key==='Escape'){noSlip();return}if(!ses.on)return;
  if(ev.key==='Enter'&&!ev.target.matches('button')){const b=$('footer .nx,footer .go');if(b){ev.preventDefault();b.click()}return}
  if(Q&&Q.type&&Q.ok===null){if(ev.key==='Backspace')key('<');else if(/^[а-яё]$/i.test(ev.key))key(ev.key.toLowerCase())}else if(NQ&&!NQ.done&&(/^[\d.]$/.test(ev.key)||ev.key==='Backspace'))numKey(ev.key==='Backspace'?'<':ev.key);else if(/^[1-5]$/.test(ev.key)){const o=$$('footer [data-a=opt],footer [data-a=mean],footer [data-a=grade],footer [data-a=pw],footer [data-a=tans],footer [data-a=idk]')[+ev.key-1];if(o)o.click()}});
document.addEventListener('visibilitychange',()=>{if(document.hidden){hush();stopRec();if(ses.on){const d=Math.min(45,(Date.now()-tick)/1000);if(d>1){ses.t+=d;logDay(x=>{x.s=Math.round((x.s+d)*10)/10})}}saveNow()}else{tick=Date.now();if(!ses.on&&route==='now'&&S.day&&S.day.k!==dkey()){selMin=null;render()}}});
addEventListener('pagehide',saveNow);
/* while the keyboard is up the page is exactly as tall as what is left of the screen */
if(window.visualViewport){const vv=visualViewport,f=()=>{const up=window.innerHeight-vv.height>120;R.style.top=up?vv.offsetTop+'px':'';R.style.bottom=up?'auto':'';R.style.height=up?vv.height+'px':''};vv.addEventListener('resize',f);vv.addEventListener('scroll',f)}
document.addEventListener('focusout',()=>setTimeout(()=>{if(!document.activeElement||document.activeElement===document.body)window.scrollTo(0,0)},60));
frame();paper();readHash();render();load('voice').catch(()=>{});
recover().then(ch=>{if(ch&&!ses.on){paper();selMin=null;render()}else saveNow()});
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js').catch(()=>{});
try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{})}catch(e){}
setTimeout(()=>{if(standalone()||here||!isIOS())allPacks()},25000);
