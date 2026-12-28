/* numbers, prices, hours, dates and ages for the listening practice, built with the app's own code */
const fs=require('fs'),W=process.argv[2],e=fs.readFileSync(W+'/pwa/src/2engine.js','utf8'),c=fs.readFileSync(W+'/pwa/src/1core.js','utf8');
const a=e.indexOf('const N1='),b=e.indexOf('/* ---------- what to study'),mg=/const MG=\[[^\]]*\]/.exec(c)[0];
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const f=new Function('Math','pick','pad',mg+';'+e.slice(a,b)+';return{numItem,num}');const M=Object.create(Math);['floor'].forEach(k=>M[k]=Math[k]);M.random=rnd;const {numItem,num}=f(M,a=>a[rnd()*a.length|0],n=>String(n).padStart(2,'0'));
const out=[],seen=new Set(),put=t=>{if(!seen.has(t)){seen.add(t);out.push(t);return 1}return 0};
for(let i=0;i<=20;i++)put(num(i));for(let i=30;i<100;i+=10)put(num(i));for(let i=100;i<=1000;i+=100)put(num(i));
[[0,130],[1,110],[2,12],[3,160],[4,80]].forEach(([k,n])=>{let g=0;for(let i=0;i<20000&&g<n;i++)g+=put(numItem(k).say)});
fs.writeFileSync(W+'/tts/nums.json',JSON.stringify(out));console.log(out.length,out.filter((x,i)=>i%45===0).join(' | '));
