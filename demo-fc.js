// simulazione: 4 flight controller, prezzi trovati online il 30/12/2026, dollari al cambio 1,0622
// consegna, garanzia, voti e spedizione gratuita di Amazon e Banggood sono ipotesi
DEMO['demo-fc']={nome:'DEMO flight controller',dati(){
 const A=[['Acquisto 1 SpeedyBee','SPB-F405V4','SpeedyBee F405 V4 flight controller 30x30',[['aliexpress','USD',46.89,6.44,27],['amazon','EUR',61.47,0,2]]],
  ['Acquisto 2 Mamba','MMB-F405MK2V2','Mamba F405 MK2 V2 flight controller ICM42688P',[['banggood','USD',26.03,0,20],['aliexpress','USD',40.27,8.26,27]]],
  ['Acquisto 3 Matek','MTK-F722SE','Matek F722-SE flight controller',[['banggood','USD',59.83,0,20]]],
  ['Acquisto 4 HGLRC','HGL-F405V2','HGLRC F405 8S V2 flight controller ICM42688',[['banggood','USD',33.99,0,20]]]];
 const D={az:{id:'demo-fc',nome:'DEMO flight controller',piva:'',indirizzo:'',email:'',iva:22},tipi:TIPI(),clienti:[{id:'c1',nome:'Cliente di prova (DEMO)',tipoId:'azienda',email:'',piva:'',note:''}],
  fornitori:['Amazon','AliExpress','Banggood'].map(n=>({id:n.toLowerCase(),nome:n,email:'',piva:'',indirizzo:'',qualificato:true,voto:4,qualita:4,note:''})),ordini:[],
  rfq:A.map(([titolo,cod,desc,of],i)=>({id:'fc'+(i+1),num:'RFQ-FC-00'+(i+1),data:oggi(),titolo,clienteId:'c1',tipoId:'',consMax:null,budget:null,pesi:null,note:'',articoli:[{id:'a1',cod,desc,um:'pz',qta:1,doc:''}],
   offerte:of.map(([f,valuta,prezzo,trasporto,consegna])=>({id:f+i,fornId:f,rif:f.slice(0,3).toUpperCase()+'-FC'+(i+1),valuta,cambio:valuta==='EUR'?null:.9414,sconto:0,trasporto,imballo:0,altri:0,dazi:0,iva:22,consegna,pagamento:0,validita:oggi(31),garanzia:24,righe:{a1:{prezzo,moq:1,disp:null,scag:'',doc:true}}}))}))};
 D.rfq.forEach((r,i)=>D.ordini.push(mkOrd(D,r,calcola(r,D).best,'ODA-FC-00'+(i+1),oggi())));return D}};
// il link ?demo=fc apre subito la simulazione
if(new URLSearchParams(location.search).get('demo')==='fc'){try{localStorage.setItem('ua-az','demo')}catch{}addEventListener('DOMContentLoaded',()=>apri('demo-fc'))}
