const nk=s=>String(s??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'');
const cv=c=>{let v=c?.value;if(v&&typeof v==='object'&&!(v instanceof Date))v='result'in v?v.result:v.richText?v.richText.map(t=>t.text).join(''):v.text??'';if(v instanceof Date)return`${v.getUTCFullYear()}-${String(v.getUTCMonth()+1).padStart(2,'0')}-${String(v.getUTCDate()).padStart(2,'0')}`;return v??''};
const datax=s=>{s=String(s).trim();const m=s.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})$/);return m?`${m[3]}-${m[2].padStart(2,'0')}-${m[1].padStart(2,'0')}`:/^\d{4}-\d\d-\d\d$/.test(s)?s:''};
// legge un foglio cercando la riga di intestazione nelle prime 15 righe
function foglio(wb,nomi,need){const w=wb.worksheets.find(w=>nomi.includes(nk(w.name)));if(!w)return null;for(let i=1;i<=Math.min(15,w.rowCount);i++){const h=[];w.getRow(i).eachCell((c,j)=>h[j]=nk(cv(c)));const col=ks=>{for(const k of ks){const j=h.findIndex(x=>x===k);if(j>0)return j}for(const k of ks){const j=h.findIndex(x=>x?.startsWith(k));if(j>0)return j}return 0};
  if(need.every(n=>col(n))){const out=[];for(let q=i+1;q<=w.rowCount;q++){const R=w.getRow(q);if(R.hasValues)out.push((...ks)=>{const j=col(ks);return j?cv(R.getCell(j)):''})}return out}}return null}
const siv=v=>/^(si|true|1|x|ok|verificato|ricevuto|qualificato|attivo)$/.test(nk(v));
async function importa(f){await XL();const wb=new ExcelJS.Workbook();await wb.xlsx.load(await f.arrayBuffer());const COD=['codice','codicearticolo','cod','sku','articolo','idarticolo'],RIF=['riferimento','idofferta','offerta','rif'],FO=['fornitore','ragionesociale','nome'];
 const fo=foglio(wb,['fornitori'],[FO])||[],ar=foglio(wb,['articoli','richiesta'],[COD,['quantita','qta','qt']]),of=foglio(wb,['offerte'],[RIF,FO]),ri=foglio(wb,['righeofferte','righe'],[RIF,COD,['prezzounitario','prezzo']]);
 if(!ar&&!fo.length)return toast('Non riconosco i fogli. Servono Articoli, Offerte, Righe offerte: esporta un file per vedere il modello.');
 const byN=n=>D.fornitori.find(x=>nk(x.nome)===nk(n)),nuoviF=[],prendi=n=>{n=String(n).trim();if(!n)return null;let x=byN(n);if(!x){x=nuovoForn(n);D.fornitori.push(x);nuoviF.push(x)}return x};
 for(const g of fo){const n=g(...FO);if(!String(n).trim())continue;const c=!byN(n),x=prendi(n);if(c){x.email=String(g('email','mail'));x.piva=String(g('partitaiva','piva'));x.indirizzo=String(g('indirizzo','sede'));x.qualificato=siv(g('qualificato','qualifica','stato'));x.voto=Math.min(5,Math.max(1,Math.round(pn(g('affidabilita15','affidabilita'))||3)));x.qualita=Math.min(5,Math.max(1,Math.round(pn(g('qualita15','qualita'))||3)))}}
 let r=null;if(ar){r=nuovaRfq();r.titolo=f.name.replace(/\.xlsx$/i,'');r.articoli=ar.filter(g=>String(g(...COD)).trim()).map(g=>({id:uid(),cod:String(g(...COD)).trim(),desc:String(g('descrizione','desc')),um:String(g('unita','um')||'pz'),qta:pn(g('quantita','qta','qt')),doc:String(g('documentoobbligatorio')||'')}));
  r.offerte=(of||[]).filter(g=>String(g(...RIF)).trim()).map(g=>{const z=(...k)=>pn(g(...k)),val=String(g('valuta')||'EUR').toUpperCase(),pc=(...k)=>{const v=z(...k);return v};return{...nuovaOff(),rif:String(g(...RIF)).trim(),fornId:prendi(g(...FO))?.id||'',valuta:['EUR','USD','GBP','CHF','CNY'].includes(val)?val:'EUR',cambio:z('cambio'),sconto:pc('sconto')||0,trasporto:z('trasporto')||0,imballo:z('imballo')||0,altri:z('altricosti','altri')||0,dazi:pc('dazi')||0,iva:pc('iva')??22,consegna:z('consegnagiorni','consegna'),pagamento:z('pagamentogiorni','pagamento')||0,garanzia:z('garanziamesi','garanzia')||0,validita:datax(g('validafinoal','validita','validitaofferta','scadenza'))}});
  for(const g of ri||[]){const o=r.offerte.find(o=>nk(o.rif)===nk(g(...RIF))),a=r.articoli.find(a=>nk(a.cod)===nk(g(...COD)));if(o&&a)o.righe[a.id]={prezzo:pn(g('prezzounitario','prezzo')),moq:pn(g('ordineminimo','moq','quantitaminima')),disp:pn(g('disponibilita')),scag:String(g('prezziperquantita')||''),doc:siv(g('documentoricevuto','documentazione','documento','verifica'))}}
  D.rfq.unshift(r);rid=r.id;save('rfq',r)}
 nuoviF.forEach(x=>save('fornitori',x));render();toast(r?`Importati ${r.articoli.length} articoli e ${r.offerte.length} offerte${nuoviF.length?`, ${nuoviF.length} fornitori nuovi`:''}. Controlla i dati.`:`Importati ${nuoviF.length} fornitori`)}

async function pdf(o){await carica('https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js');const p=new jspdf.jsPDF(),c=s=>String(s??'').replace(/[’‘]/g,"'").replace(/[–—−]/g,'-').replace(/€/g,'EUR').replace(/[^\x20-\xff\n]/g,'?'),e=n=>new Intl.NumberFormat('it-IT',{minimumFractionDigits:2,maximumFractionDigits:2,useGrouping:'always'}).format(n||0);let y=20;
 const t=(s,x,yy,a)=>p.text(c(s),x,yy,a),pag=h=>{if(y+h>280){p.addPage();y=20}};
 p.setFont('helvetica','bold').setFontSize(15);const nm=p.splitTextToSize(c(D.az.nome),100);p.text(nm,15,y);p.setFontSize(13);t('Ordine di acquisto',195,y,{align:'right'});y+=6*nm.length;p.setFont('helvetica','normal').setFontSize(9.5);
 let l=y;for(const s of[D.az.indirizzo,D.az.piva&&'P. IVA '+D.az.piva,D.az.email].filter(Boolean)){const q=p.splitTextToSize(c(s),100);p.text(q,15,l);l+=5*q.length}t('Numero '+o.num,195,y+1,{align:'right'});t('Data '+dit(o.data),195,y+6,{align:'right'});y=Math.max(l,y+12)+8;
 p.setFont('helvetica','bold');t('Fornitore',15,y);p.setFont('helvetica','normal');for(const s of[o.forn.nome,o.forn.indirizzo,o.forn.piva&&'P. IVA '+o.forn.piva,o.forn.email].filter(Boolean)){const q=p.splitTextToSize(c(s),170);y+=5;p.text(q,15,y);y+=5*(q.length-1)}y+=10;
 const testa=()=>{p.setFillColor(6,34,46).rect(15,y-5,180,8,'F');p.setTextColor(255).setFont('helvetica','bold');t('Codice',17,y);t('Descrizione',47,y);t('Q.tà',132,y,{align:'right'});t('Prezzo EUR',163,y,{align:'right'});t('Totale EUR',193,y,{align:'right'});p.setTextColor(0).setFont('helvetica','normal');y+=9};testa();
 for(const w of o.righe){const d=p.splitTextToSize(c(w.desc),66),k=p.splitTextToSize(c(w.cod),28),h=5*Math.max(d.length,k.length)+3;if(y+h>275){p.addPage();y=20;testa()}p.text(k,17,y);p.text(d,47,y);t(nf(w.q,3)+' '+(w.um||''),132,y,{align:'right'});t(e(w.p),163,y,{align:'right'});t(e(w.t),193,y,{align:'right'});y+=h;p.setDrawColor(200).line(15,y-4,195,y-4)}
 y+=3;pag(60);const T=o.tot;for(const[a,v,b]of[['Totale merce',T.merce],['Sconto',-T.sconto],['Trasporto',T.tr],['Imballo',T.im],['Altri costi',T.al],['Dazi stimati',T.dazi],['Totale senza IVA',T.tot,1],['IVA',T.iva],['Totale con IVA',T.tot+T.iva,1]])if(v||b){p.setFont('helvetica',b?'bold':'normal');t(a,150,y,{align:'right'});t(e(v),193,y,{align:'right'});y+=6}
 p.setFont('helvetica','normal');y+=5;pag(45);for(const s of[o.rif&&'Vostra offerta: '+o.rif,'Consegna prevista: '+dit(o.consPrev),`Pagamento: ${o.pagamento} giorni`,`Garanzia: ${o.garanzia} mesi`,o.valuta!=='EUR'&&`Offerta in ${o.valuta}, convertita al cambio ${nf(o.cambio,4)}`,o.note&&'Note: '+o.note].filter(Boolean)){const q=p.splitTextToSize(c(s),178);pag(5*q.length);p.text(q,15,y);y+=5.5*q.length}
 y+=14;pag(15);t('Firma per accettazione',15,y);p.line(60,y,120,y);if(isDemo())for(let i=1;i<=p.getNumberOfPages();i++){p.setPage(i);p.setFontSize(9);t('Documento di esempio, non valido come ordine',105,290,{align:'center'})}
 await dl.save({filename:nome('Ordine '+o.num)+'.pdf',data:p.output('arraybuffer')});toast('PDF pronto')}

function crea(n){n=n.trim();if(!n)return;const a={id:uid(),nome:n,piva:'',indirizzo:'',email:'',iva:22,creata:oggi()};aziende.push(a);const id=a.id;
 (async()=>{try{await db.doc('aziende/'+id).set(a);for(const t of TIPI())await db.doc(`aziende/${id}/tipi/${t.id}`).set(t);location.hash='fornitori';view='fornitori';apri(id);toast('Azienda creata: comincia dai fornitori')}catch{aziende=aziende.filter(x=>x.id!==id);render();toast('Azienda non creata: memoria del browser piena o bloccata.')}})()}

document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)ACT[b.dataset.a](b)});
document.addEventListener('submit',e=>{e.preventDefault();if(e.target.id==='naf')crea($('nan').value)});
const valore=e=>{const t=e.dataset.t;return t==='b'?e.checked:t==='n'?pn(e.value):e.value};
function scrivi(e){const o=find(e.dataset.c,e.dataset.i);if(!o)return null;const ks=e.dataset.k.split('.'),l=ks.pop();let p=o;for(const k of ks)p=p[k]??={};p[l]=valore(e);return o}
document.addEventListener('input',e=>{const t=e.target;if(t.dataset.p){$('pv-'+t.dataset.p).textContent=t.value;return}if(t.dataset.c&&dlg){scrivi(t);stato()}});
document.addEventListener('change',e=>{const t=e.target;
 if(t.dataset.p){const r=find('rfq',rid);r.pesi={...calcola(r,D).pesi,[t.dataset.p]:+t.value};return save('rfq',r)}
 if(t.dataset.c){const o=scrivi(t);if(!o)return;if(t.dataset.t==='n'){const v=valore(t);t.value=v==null?'':String(v).replace('.',',')}
  if(t.dataset.c==='ordini'&&t.dataset.k==='stato'&&t.value==='Consegnato'&&!o.dataEff){o.dataEff=oggi();save('ordini',o);return disegna()}
  if(t.dataset.c==='az'){aziende=aziende.map(a=>a.id===o.id?o:a)}return save(t.dataset.c,o)}
 if(t.id==='az'){if(t.value==='+'){view='azienda';location.hash='azienda';render();$('nan')?.focus()}else apri(t.value)}
 else if(t.id==='rs'){rid=t.value;render()}else if(t.id==='as'){artSel=t.value;render()}else if(t.id==='cf'){dlg.sub=t.value;disegna()}
 else if(t.id==='jf'&&t.files[0])t.files[0].text().then(x=>{PUB.ripristina(x);toast('Copia ripristinata: scegli l’azienda in alto')}).catch(()=>toast('Questo file non è una copia valida.'))
 else if(t.id==='file'&&t.files.length)importaTutti([...t.files])});
// più file insieme: uno alla volta, in ordine di nome
async function importaTutti(l){const no=[];l.sort((a,b)=>b.name.localeCompare(a.name));for(const f of l)try{await importa(f)}catch{no.push(f.name)}if(no.length)toast('Non leggibili: '+no.join(', '));else if(l.length>1){toast(l.length+' file importati. Controlla i dati.');location.hash='riepilogo'}}
$('dlg').addEventListener('close',()=>{const d=dlg;dlg=null;$('dlg').innerHTML='';if(d&&find(d.c,d.id)&&d.t!=='chiedi')save(d.c,find(d.c,d.id));else render()});
const via=()=>{const h=location.hash.slice(1);view=VIEWS.some(v=>v[0]===h)?h:'confronto';render();scrollTo(0,0)};
let gw=0;addEventListener('resize',()=>{if(innerWidth!==gw){gw=innerWidth;if(view==='storico'&&ready)grafico()}});

function parti(s){let voluta=s?.cur;if(!voluta)try{voluta=localStorage.getItem('ua-az')}catch{}
 view=VIEWS.some(v=>v[0]===location.hash.slice(1))?location.hash.slice(1):'confronto';if(s?.demo)demoD=s.demo;apri('demo');if(s?.rid&&s.cur==='demo'){rid=s.rid;render()}addEventListener('hashchange',via);
 window.claude?.hot?.snapshot?.(()=>({demo:demoD,cur,rid}));
 window.claude?.use?.('downloads').then(x=>dl=x).catch(()=>{});
 window.claude?.use?.('db').then(x=>{db=x;if(!db)return;render();db.collection('aziende').onSnapshot(q=>{const vive=new Set(q.docs.map(d=>d.id));aziende=q.docs.map(d=>pend['aziende/'+d.id]&&d.id===cur?D.az:({...structuredClone(d.data()),id:d.id})).sort((a,b)=>(a.nome||'').localeCompare(b.nome||''));
  if(!isDemo()){if(vive.has(cur))D.az=aziende.find(a=>a.id===cur);else if(!q.metadata.fromCache&&!pend[base()])return apri('demo')}
  if(voluta&&voluta!=='demo'&&vive.has(voluta)&&isDemo()&&!dlg){const v=voluta;voluta=null;const kr=s?.cur===v?s.rid:null;apri(v);if(kr)rid=kr}else render()},()=>{msgErr='Le aziende salvate non sono raggiungibili: riapri la pagina.';note()})}).catch(()=>{})}
window.claude?.hot?.ready?window.claude.hot.ready(parti):parti(window.claude?.hot?.data);
