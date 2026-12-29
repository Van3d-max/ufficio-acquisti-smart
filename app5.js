const arma=(b,f)=>{if(b.dataset.ok)return f();b.dataset.ok=1;const t=b.textContent;b.textContent='Tocca ancora per confermare';setTimeout(()=>{delete b.dataset.ok;b.textContent=t},4000)};
const ACT={
 x:chiudi,bk:()=>tenta(async()=>{await dl.save({filename:'Ufficio Acquisti copia '+oggi()+'.json',data:PUB.backup()});toast('Copia scaricata')}),rs(){$('jf').value='';$('jf').click()},
 nr(){const r=nuovaRfq();D.rfq.unshift(r);rid=r.id;save('rfq',r);open('rfq','rfq',r.id)},er(){open('rfq','rfq',rid)},
 dup(){const r=structuredClone(find('rfq',dlg.id));r.id=uid();r.num=prog('RFQ',D.rfq);r.data=oggi();r.offerte=[];r.titolo=(r.titolo+' (copia)').trim();D.rfq.unshift(r);rid=r.id;save('rfq',r);open('rfq','rfq',r.id)},
 aa(){const r=find('rfq',dlg.id);r.articoli.push(nuovoArt());save('rfq',r);disegna()},da(b){const r=find('rfq',dlg.id);r.articoli.splice(+b.dataset.i,1);save('rfq',r);disegna()},
 no(){const r=find('rfq',rid),o=nuovaOff();r.offerte.push(o);save('rfq',r);open('off','rfq',r.id,o.id)},eo(b){open('off','rfq',rid,b.dataset.i)},
 doff(b){const r=find('rfq',dlg.id),i=r.offerte.findIndex(o=>o.id===b.dataset.i),[o]=r.offerte.splice(i,1),az=cur;chiudi();save('rfq',r);toast('Offerta eliminata','Annulla',()=>{const q=cur===az&&find('rfq',r.id);if(q){q.offerte.push(o);save('rfq',q)}})},
 rp(){const r=find('rfq',rid);r.pesi=null;save('rfq',r)},chiedi(){open('chiedi','rfq',rid)},
 ord(b){const r=find('rfq',rid),x=calcola(r,D).ok.find(x=>x.o.id===b.dataset.i);if(!x)return;arma(b,()=>{const o=mkOrd(D,r,x,prog('ODA',D.ordini),oggi());D.ordini.unshift(o);save('ordini',o);open('ordini','ordini',o.id)})},
 eord(b){open('ordini','ordini',b.dataset.i)},ef(b){open('fornitori','fornitori',b.dataset.i)},ec(b){open('clienti','clienti',b.dataset.i)},et(b){open('tipi','tipi',b.dataset.i)},
 nf(){const f=nuovoForn();D.fornitori.push(f);save('fornitori',f);open('fornitori','fornitori',f.id)},
 nc(){const c={id:uid(),nome:'',tipoId:D.tipi[0]?.id||'',email:'',piva:'',note:''};D.clienti.push(c);save('clienti',c);open('clienti','clienti',c.id)},
 nt(){const t={...TIPI()[0],id:uid(),nome:'Nuovo tipo'};D.tipi.push(t);save('tipi',t);open('tipi','tipi',t.id)},
 del(b){const{i,j}=b.dataset;if(i==='fornitori'&&D.rfq.some(r=>r.offerte.some(o=>o.fornId===j)))return toast('Ha offerte registrate: togli invece la spunta Qualificato.');if(i==='tipi'&&D.clienti.some(c=>c.tipoId===j))return toast('Alcuni clienti usano questo tipo: cambialo prima a loro.');arma(b,()=>{chiudi();rem(i,j)})},
 async copia(){try{await navigator.clipboard.writeText($('ct').value);toast('Testo copiato')}catch{$('ct').select();toast('Tieni premuto sul testo per copiarlo')}},
 delaz(b){arma(b,async()=>{const id=cur;b.disabled=true;try{for(const c of COL)for(const o of[...D[c]])await db.doc(`aziende/${id}/${c}/${o.id}`).delete();await db.doc('aziende/'+id).delete();aziende=aziende.filter(a=>a.id!==id);apri('demo');toast('Azienda eliminata')}catch{toast('Eliminazione non completata: riprova.');b.disabled=false}})},
 imp(){$('file').value='';$('file').click()},exp:()=>tenta(esporta),pdf:b=>tenta(()=>pdf(find('ordini',b.dataset.i)))};
async function tenta(f){if(!dl)return toast('Il download non è disponibile in questa visualizzazione.');try{toast('Preparo il file…');await f()}catch(e){toast(e?.code==='declined'?'Download annullato':e?.code==='host_unavailable'?'Questa app non salva file: apri la pagina nel browser.':'File non creato: riprova.')}}
const lib={};const carica=u=>lib[u]??=new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=()=>{delete lib[u];no(new Error('libreria'))};document.head.append(s)});
const XL=()=>carica('https://cdn.jsdelivr.net/npm/exceljs@4.4.0/dist/exceljs.min.js');
const nome=s=>s.replace(/[^\p{L}\d._ -]/gu,'').trim();

async function esporta(){await XL();const r=find('rfq',rid),k=calcola(r,D),wb=new ExcelJS.Workbook();
 const S=(n,h,rows)=>{const w=wb.addWorksheet(n);w.addRow(h).eachCell(c=>{c.font={bold:true,color:{argb:'FFFFFFFF'}};c.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FF06222E'}}});rows.forEach(x=>w.addRow(x));w.columns.forEach((c,i)=>c.width=Math.min(42,Math.max(13,String(h[i]||'').length+3)));w.views=[{state:'frozen',ySplit:1}];return w};
 const fn=x=>x.f?.nome||'';
 S('Confronto',['Voce',...k.ord.map(fn)],[['Totale merce €',...k.ord.map(x=>x.merce)],['Sconto €',...k.ord.map(x=>x.sconto)],['Trasporto €',...k.ord.map(x=>x.tr)],['Imballo €',...k.ord.map(x=>x.im)],['Altri costi €',...k.ord.map(x=>x.al)],['Dazi €',...k.ord.map(x=>x.dazi)],['Totale confrontabile €',...k.ord.map(x=>x.tot)],['Punteggio',...k.ord.map(x=>x.ok?+x.score.toFixed(1):'')],['Esito',...k.ord.map(x=>x===k.best?'Consigliata':x.ok?'Idonea':'Non idonea')],['Motivi',...k.ord.map(x=>x.no.join('; '))]]).eachRow((w,i)=>{if(i>1&&i<9)w.eachCell((c,j)=>{if(j>1)c.numFmt='#,##0.00'})});
 S('Articoli',['Codice','Descrizione','Unità','Quantità','Documento obbligatorio'],r.articoli.map(a=>[a.cod,a.desc,a.um,a.qta,a.doc]));
 S('Offerte',['Riferimento','Fornitore','Valuta','Cambio','Sconto %','Trasporto','Imballo','Altri costi','Dazi %','IVA %','Consegna giorni','Pagamento giorni','Garanzia mesi','Valida fino al'],r.offerte.map((o,i)=>[o.rif||'OFF-'+(i+1),D.fornitori.find(f=>f.id===o.fornId)?.nome||'',o.valuta,o.cambio,o.sconto,o.trasporto,o.imballo,o.altri,o.dazi,o.iva,o.consegna,o.pagamento,o.garanzia,o.validita]));
 S('Righe offerte',['Riferimento','Codice','Prezzo unitario','Ordine minimo','Disponibilità','Prezzi per quantità','Documento ricevuto'],r.offerte.flatMap((o,i)=>r.articoli.map(a=>{const w=o.righe[a.id]||{};return[o.rif||'OFF-'+(i+1),a.cod,w.prezzo,w.moq,w.disp,w.scag,w.doc?'Sì':'No']})));
 S('Fornitori',['Fornitore','Email','Partita IVA','Indirizzo','Qualificato','Affidabilità 1-5','Qualità 1-5'],D.fornitori.map(f=>[f.nome,f.email,f.piva,f.indirizzo,f.qualificato?'Sì':'No',+f.voto,+f.qualita]));
 await dl.save({filename:nome(r.num+' confronto')+'.xlsx',data:await wb.xlsx.writeBuffer()});toast('Excel pronto')}
