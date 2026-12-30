const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const eur=(n,d=2)=>new Intl.NumberFormat('it-IT',{style:'currency',currency:'EUR',minimumFractionDigits:d,maximumFractionDigits:d,useGrouping:'always'}).format(n||0);
const nf=(n,d=1)=>new Intl.NumberFormat('it-IT',{maximumFractionDigits:d}).format(n||0);
const VIEWS=[['confronto','Confronto'],['ordini','Ordini'],['fornitori','Fornitori'],['clienti','Clienti'],['storico','Storico prezzi'],['azienda','Azienda']];
const COL=['tipi','clienti','fornitori','rfq','ordini'];
function demo(){
 const F=(id,nome,voto,qualita)=>({id,nome:nome+' (DEMO)',email:'offerte@'+id+'.example',piva:'',indirizzo:'',qualificato:true,voto,qualita,note:''});
 const A=[{id:'a1',cod:'VIT-010',desc:'Viti inox M6 (scatola)',um:'pz',qta:100,doc:''},{id:'a2',cod:'STA-040',desc:'Staffa in acciaio zincato',um:'pz',qta:40,doc:''},{id:'a3',cod:'SUP-100',desc:'Supporto antivibrante',um:'pz',qta:20,doc:'Scheda tecnica SUP-100'}];
 const O=(id,rif,p,sconto,trasporto,imballo,consegna,pagamento,garanzia,doc,val)=>({id:'o'+id,fornId:id,rif,valuta:'EUR',cambio:null,sconto,trasporto,imballo,altri:0,dazi:0,iva:22,consegna,pagamento,validita:val,garanzia,righe:{a1:{prezzo:p[0],doc:true},a2:{prezzo:p[1],doc:true},a3:{prezzo:p[2],doc}}});
 const R=(n,g,k,dopo)=>({id:'r'+n,num:'RFQ-DEMO-00'+n,data:oggi(-g),titolo:n===4?'Fornitura ferramenta gennaio':'Fornitura ferramenta '+dopo,clienteId:'c1',tipoId:'',consMax:15,budget:3200,pesi:null,note:'',articoli:structuredClone(A),offerte:[
  O('alfa','ALFA-Q-00'+(n===4?1:n+4),[12*k[0],23*k[0],40*k[0]].map(x=>+x.toFixed(2)),3,90,20,10,30,24,true,oggi(30-g)),
  O('beta','BETA-Q-00'+n,[11*k[1],21*k[1],37.5*k[1]].map(x=>+x.toFixed(2)),0,130,0,20,60,12,true,oggi(30-g)),
  O('gamma','GAMMA-Q-0'+(15+n),[11.8*k[2],22*k[2],39.5*k[2]].map(x=>+x.toFixed(2)),2,60,15,12,30,24,n!==4,oggi(30-g))]});
 const D={az:{id:'demo',nome:'Azienda DEMO',piva:'',indirizzo:'',email:'',iva:22},tipi:TIPI(),
  clienti:[{id:'c1',nome:'Officine Esempio (DEMO)',tipoId:'azienda',email:'',piva:'',note:''},{id:'c2',nome:'Comune di Esempio (DEMO)',tipoId:'ente',email:'',piva:'',note:''}],
  fornitori:[F('alfa','Alfa',4,4),F('beta','Beta',3,3),F('gamma','Gamma',4,4)],
  rfq:[R(4,0,[1,1,1]),R(3,34,[1.02,.97,1.01],'novembre'),R(2,65,[.96,.98,1.03],'ottobre'),R(1,95,[.94,.95,.99],'settembre')],ordini:[]};
 for(const[i,forn,rit,st]of[[1,'alfa',0],[2,'gamma',0],[3,'alfa',-1]]){const r=D.rfq.find(x=>x.id==='r'+i),x=calcola({...r,offerte:r.offerte.map(o=>({...o,validita:oggi()}))},D).off.find(x=>x.f.id===forn);const o=mkOrd(D,r,x,'ODA-DEMO-00'+i,piu(r.data,2));o.stato='Consegnato';o.dataEff=piu(o.consPrev,rit);D.ordini.push(o)}
 return D}
function mkOrd(D,r,x,num,data){return{id:uid(),num,data,rfqId:r.id,rfqNum:r.num,fornId:x.f.id,forn:{nome:x.f.nome,email:x.f.email||'',piva:x.f.piva||'',indirizzo:x.f.indirizzo||''},rif:x.o.rif||'',righe:x.righe.map(w=>({cod:w.a.cod,desc:w.a.desc,um:w.a.um,q:w.q,p:w.p,t:w.t})),
 tot:{merce:x.merce,sconto:x.sconto,tr:x.tr,im:x.im,al:x.al,dazi:x.dazi,tot:x.tot,iva:x.iva},valuta:x.o.valuta||'EUR',cambio:x.o.cambio??null,pagamento:N(x.o.pagamento),garanzia:N(x.o.garanzia),consPrev:piu(data,x.o.consegna),stato:'Da inviare',dataEff:'',reso:false,note:''}}

let D=null,db=null,dl=null,aziende=[],cur='demo',view='confronto',rid=null,ready=true,demoD={},unsub=[],dlg=null,artSel='',chat='',msgErr='',loadT;
// aziende di prova: i dati si creano all'apertura e non vengono salvati
const DEMO={demo:{nome:'Azienda DEMO',dati:demo}};
const isDemo=()=>cur in DEMO,pend={},base=()=>'aziende/'+cur;
const find=(c,id)=>c==='az'?D.az:D[c].find(x=>x.id===id);

// salvataggio: una scrittura alla volta per documento
function save(c,o){render();if(isDemo())return;const path=c==='az'?base():`${base()}/${c}/${o.id}`,p=pend[path]??={};p.data=structuredClone(o);p.del=false;clearTimeout(p.t);p.t=setTimeout(()=>flush(path),500)}
function rem(c,id){const i=D[c].findIndex(x=>x.id===id);if(i<0)return;const[o]=D[c].splice(i,1);if(!isDemo()){const path=`${base()}/${c}/${id}`,p=pend[path]??={};clearTimeout(p.t);p.data=null;p.del=true;flush(path)}
 render();const az=cur;toast('Eliminato: '+(o.nome||o.num),'Annulla',()=>{if(cur!==az)return;D[c].push(o);ord();save(c,o)})}
async function flush(path){const p=pend[path];if(!p||p.busy)return;p.busy=true;let w=0;
 while(p.data||p.del){const d=p.data,del=p.del;p.data=null;p.del=false;try{del?await db.doc(path).delete():await db.doc(path).set(d);msgErr=''}catch(e){if(e?.code==='unavailable'&&w++<2){if(!p.data&&!p.del){p.data=d;p.del=del}await new Promise(r=>setTimeout(r,900+Math.random()*900));continue}
  msgErr=e?.code==='quota_exceeded'?'Spazio esaurito: l’ultima modifica non è stata salvata.':'L’ultima modifica non è stata salvata. Controlla la connessione e riprova.';toast(msgErr)}}
 delete pend[path];note()}
const ord=()=>{D.rfq.sort((a,b)=>(b.data||'').localeCompare(a.data||'')||(b.num||'').localeCompare(a.num||''));D.ordini.sort((a,b)=>(b.data||'').localeCompare(a.data||'')||(b.num||'').localeCompare(a.num||''));for(const c of['fornitori','clienti','tipi'])D[c].sort((a,b)=>(a.nome||'').localeCompare(b.nome||''))};
function apri(id){unsub.forEach(f=>f());unsub=[];clearTimeout(loadT);cur=id;rid=null;artSel='';if($('dlg').open)$('dlg').close();dlg=null;try{localStorage.setItem('ua-az',id)}catch{}
 if(id in DEMO){D=demoD[id]??=DEMO[id].dati();ord();ready=true;return render()}
 D={az:aziende.find(a=>a.id===id),tipi:[],clienti:[],fornitori:[],rfq:[],ordini:[]};ready=false;msgErr='';const got=new Set;
 loadT=setTimeout(()=>{msgErr='Connessione lenta: i dati potrebbero non essere aggiornati.';note()},10000);
 const mine=D;for(const c of COL)unsub.push(db.collection(`aziende/${id}/${c}`).onSnapshot(s=>{if(D!==mine)return;
  const keep=x=>pend[`aziende/${id}/${c}/${x}`]||(dlg&&dlg.c===c&&dlg.id===x),old=D[c],nu=s.docs.filter(d=>!keep(d.id)).map(d=>({...structuredClone(d.data()),id:d.id}));
  D[c]=[...nu,...old.filter(o=>keep(o.id))];ord();if(!s.metadata.fromCache)got.add(c);if(got.size===5&&!ready){ready=true;clearTimeout(loadT);msgErr=''}render()},e=>{clearTimeout(loadT);msgErr='Non riesco a leggere i dati di questa azienda. Riapri la pagina.';note()}));
 render()}
