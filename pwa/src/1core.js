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
