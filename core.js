// Versione pubblica: i dati restano nel browser di chi usa la pagina
{const P='ua:',L=[],S=localStorage,keys=()=>Object.keys(S).filter(k=>k.startsWith(P)).map(k=>k.slice(P.length)),
 leggi=k=>{try{return JSON.parse(S.getItem(P+k))||{}}catch{return{}}},
 snap=c=>({docs:keys().filter(k=>k.startsWith(c+'/')&&!k.slice(c.length+1).includes('/')).map(k=>({id:k.slice(c.length+1),exists:true,data:()=>leggi(k)})),metadata:{fromCache:false}}),
 avvisa=p=>{const c=p&&p.slice(0,p.lastIndexOf('/'));setTimeout(()=>L.slice().forEach(([q,f])=>(!c||q===c)&&f(snap(q))),0)};
 let ok=true;try{S.setItem('ua-prova','1');S.removeItem('ua-prova')}catch{ok=false}
 addEventListener('storage',e=>{if(!e.key||e.key.startsWith(P))avvisa(e.key&&e.key.slice(P.length))});
 const db={doc:p=>({async set(d){try{S.setItem(P+p,JSON.stringify(d))}catch{throw{code:'quota_exceeded'}}avvisa(p)},async delete(){S.removeItem(P+p);avvisa(p)}}),
  collection:c=>({onSnapshot(f){const e=[c,f];L.push(e);setTimeout(()=>f(snap(c)),0);return()=>{const i=L.indexOf(e);if(i>=0)L.splice(i,1)}}})};
 const downloads={async save({filename,data}){const u=URL.createObjectURL(new Blob([data])),a=Object.assign(document.createElement('a'),{href:u,download:filename});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),6e4)}};
 window.PUB={backup:()=>JSON.stringify({programma:'ufficio-acquisti',dati:Object.fromEntries(keys().map(k=>[k,leggi(k)]))}),
  ripristina(t){const d=JSON.parse(t);if(d?.programma!=='ufficio-acquisti'||typeof d.dati!=='object')throw 0;const v=Object.entries(d.dati).filter(([k,o])=>/^aziende\/[\w-]+(\/(tipi|clienti|fornitori|rfq|ordini)\/[\w-]+)?$/.test(k)&&o&&typeof o==='object');if(!v.length)throw 0;for(const[k,o]of v)S.setItem(P+k,JSON.stringify(o));avvisa()}};
 window.claude={use:async n=>n==='db'?(ok?db:null):n==='downloads'?downloads:null}}
/*CORE*/
const uid=()=>Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-3);
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const oggi=(n=0)=>{const d=new Date();d.setDate(d.getDate()+n);return iso(d)};
const piu=(s,n)=>{const[a,b,c]=s.split('-').map(Number);return iso(new Date(a,b-1,c+(n||0)))};
const dit=s=>/^\d{4}-\d\d-\d\d$/.test(s||'')?s.split('-').reverse().join('/'):'—';
// "1.234,56" e "1234.56" sono entrambi accettati; "1.200" vale milleduecento
function pn(v){if(typeof v==='number')return isFinite(v)?Math.max(0,v):null;let s=String(v??'').replace(/[€%\s]/g,'');if(!s)return null;
 if(s.includes(','))s=s.replace(/\./g,'').replace(',','.');else if(/^[1-9]\d{0,2}(\.\d{3})+$/.test(s))s=s.replace(/\./g,'');
 const n=Number(s);return isFinite(n)?Math.max(0,n):null}
const N=v=>+v||0;
const PESI=[['costo','Costo'],['consegna','Consegna veloce'],['pagamento','Pagamento lungo'],['affid','Affidabilità'],['qualita','Qualità e garanzia']];
const scag=s=>String(s||'').split(';').map(x=>x.split('=')).map(([q,p])=>[pn(q),pn(p)]).filter(x=>x[0]>0&&x[1]>0).sort((a,b)=>a[0]-b[0]);
const prezzoA=(w,q)=>{let p=N(w.prezzo);for(const[a,b]of scag(w.scag))if(q>=a)p=b;return p};
function affid(f,ordini){const c=ordini.filter(o=>o.fornId===f.id&&o.stato==='Consegnato'&&o.dataEff);
 const punt=c.length?c.filter(o=>o.dataEff<=o.consPrev).length/c.length*100:null,resi=c.length?c.filter(o=>o.reso).length/c.length*100:0,base=N(f.voto)*20;
 return{val:Math.round(Math.max(0,Math.min(100,(punt==null?base:(base+punt)/2)-resi))),punt,resi,n:c.length}}
function calcola(r,D){
 const cli=D.clienti.find(c=>c.id===r.clienteId),tipo=D.tipi.find(t=>t.id===(r.tipoId||cli?.tipoId))||D.tipi[0]||{pesi:{costo:100}};
 const lim=[r.consMax,tipo.consMax].filter(x=>x>0),consMax=lim.length?Math.min(...lim):null,pesi=r.pesi||tipo.pesi||{costo:100};
 const off=(r.offerte||[]).map(o=>{const f=D.fornitori.find(x=>x.id===o.fornId),no=[],cb=o.valuta&&o.valuta!=='EUR'?o.cambio:1,k=N(cb);let merce=0,ecc=false;const tips=[];
  const righe=(r.articoli||[]).map(a=>{const w=o.righe?.[a.id]||{},q=Math.max(N(a.qta),N(w.moq)),p=prezzoA(w,q),t=q*p;
   if(!(N(a.qta)>0))no.push(`${a.cod||a.desc}: quantità mancante nella richiesta`);
   if(!(p>0))no.push(`${a.cod||a.desc}: prezzo mancante`);
   if(q>N(a.qta))ecc=true;
   if(w.disp!=null&&w.disp<q)no.push(`${a.cod||a.desc}: disponibili ${w.disp} su ${q}`);
   if((a.doc||tipo.docs)&&!w.doc)no.push(`${a.cod||a.desc}: manca ${a.doc||'il documento tecnico'}`);
   for(const[sq,sp]of scag(w.scag))if(sq>q&&sq*sp<t)tips.push(`${a.cod||a.desc}: ordinandone ${sq} spendi meno che con ${q}`);
   merce+=t;return{a,q,p:p*k,t:t*k}});
  if(!righe.length)no.push('Nessun articolo nella richiesta');
  if(!f)no.push('Fornitore non indicato');else if(!f.qualificato)no.push('Fornitore non qualificato');
  if(!(k>0))no.push('Cambio valuta mancante');
  if(!o.validita)no.push('Validità offerta mancante');else if(o.validita<oggi())no.push(`Offerta scaduta il ${dit(o.validita)}`);
  if(o.consegna==null)no.push('Tempi di consegna mancanti');else if(consMax&&o.consegna>consMax)no.push(`Consegna in ${o.consegna} giorni, massimo ${consMax}`);
  if(N(tipo.garMin)&&N(o.garanzia)<tipo.garMin)no.push(`Garanzia ${N(o.garanzia)} mesi, minimo ${tipo.garMin}`);
  const af=f?affid(f,D.ordini):{val:0};
  if(f&&N(tipo.affMin)&&af.val<tipo.affMin)no.push(`Affidabilità ${af.val}, minimo ${tipo.affMin}`);
  if(f&&N(tipo.qualMin)&&N(f.qualita)<tipo.qualMin)no.push(`Qualità ${N(f.qualita)}, minimo ${tipo.qualMin}`);
  merce*=k;const sconto=merce*Math.min(100,N(o.sconto))/100,netta=merce-sconto,tr=N(o.trasporto)*k,im=N(o.imballo)*k,al=N(o.altri)*k,dazi=(netta+tr+im)*N(o.dazi)/100,tot=netta+tr+im+al+dazi,iva=tot*N(o.iva??22)/100;
  return{o,f,righe,merce,sconto,netta,tr,im,al,dazi,tot,iva,af,no,ok:!no.length,ecc,tips}});
 const ok=off.filter(x=>x.ok),mn=(a,g)=>Math.min(...a.map(g)),mx=(a,g)=>Math.max(...a.map(g));
 if(ok.length){const c=mn(ok,x=>x.tot),g=mn(ok,x=>Math.max(1,x.o.consegna)),p=mx(ok,x=>N(x.o.pagamento)),w=mx(ok,x=>N(x.o.garanzia)),S=PESI.reduce((s,[k])=>s+N(pesi[k]),0);
  for(const x of ok){x.voti={costo:x.tot?c/x.tot*100:0,consegna:g/Math.max(1,x.o.consegna)*100,pagamento:p?N(x.o.pagamento)/p*100:100,affid:x.af.val,qualita:w?(N(x.f.qualita)*20+N(x.o.garanzia)/w*100)/2:N(x.f.qualita)*20};
   x.score=S?PESI.reduce((s,[k])=>s+N(pesi[k])*x.voti[k],0)/S:x.voti.costo}
  ok.sort((a,b)=>b.score-a.score||a.tot-b.tot)}
 const best=ok[0]||null,ord=[...ok,...off.filter(x=>!x.ok).sort((a,b)=>a.tot-b.tot)];
 let v=null;if(best){const list=best.tot*(1+N(tipo.ricarico)/100),sc=list*Math.min(100,N(tipo.sconto))/100,net=list-sc;v={list,sc,net,marg:net-best.tot,mp:net?(net-best.tot)/net*100:0,iva:net*N(D.az.iva??22)/100}}
 return{cli,tipo,consMax,pesi,off,ord,ok,best,v}}
/*END*/

const TIPI=()=>[
 {id:'azienda',nome:'Azienda',ricarico:25,sconto:5,pagGg:30,consMax:null,garMin:12,affMin:50,qualMin:0,docs:false,pesi:{costo:50,consegna:15,pagamento:10,affid:15,qualita:10}},
 {id:'privato',nome:'Privato',ricarico:40,sconto:0,pagGg:0,consMax:null,garMin:24,affMin:50,qualMin:0,docs:false,pesi:{costo:40,consegna:25,pagamento:0,affid:15,qualita:20}},
 {id:'rivenditore',nome:'Rivenditore',ricarico:15,sconto:8,pagGg:60,consMax:null,garMin:12,affMin:40,qualMin:0,docs:false,pesi:{costo:70,consegna:10,pagamento:15,affid:5,qualita:0}},
 {id:'ente',nome:'Ente pubblico',ricarico:20,sconto:0,pagGg:60,consMax:null,garMin:24,affMin:70,qualMin:3,docs:true,pesi:{costo:35,consegna:10,pagamento:10,affid:25,qualita:20}}];
