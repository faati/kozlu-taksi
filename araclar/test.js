// Tarayıcı testi. Repo kökünden `python3 -m http.server 8767`, sayfayı #denet ile aç
// (http://localhost:8767/#denet, elle çizilen parçalar da denetlensin), sonra konsolda:
//   (0,eval)(await (await fetch('/araclar/test.js')).text()); await hepsi()
window.yukle=async(...F)=>{for(const f of F)(0,eval)(await(await fetch('/araclar/'+f+'?'+Date.now())).text())};
window.hepsi=async(sn=1500)=>{await yukle('temel.js','gorunum.js','mantik.js');await rdy();const K=['kozluCash','kozluDone','kozluStars'],eski=K.map(k=>localStorage.getItem(k));
 const duvar=JSON.parse(walls()),yol=JSON.parse(scan()),etiket=KT.aN;await yukle('oto.js','yol.js');
 if(!KT.G.on)KT.start();const D_=duragan(1),M=JSON.parse(await hareketli(40)),TR=JSON.parse(await trafik(120)),adet=k=>(D_[k]||[]).length,mantik={direk:adet('yolda_direk'),esya:adet('yolda_esya'),park:adet('yolu_kapatan_park')+adet('ic_ice_park')+adet('binada_park'),agac:adet('yolda_agac')+adet('binada_agac'),musteri:adet('yolda_musteri')+adet('binada_musteri'),yapi:(D_.yolda_yapi||[]).filter(q=>q[2]>.6).length,yaya:['yolda_yaya','binada_yaya','derede_yaya','arabanin_icinde_yaya'].reduce((a,k)=>a+(M[k]?M[k].n:0),0),yayaOrnek:M.ornek.yaya,icIceArac:TR.icIceBinde,takiliArac:TR.takiliYuzde,trafikHizi:TR.ortHiz,yapiBakildi:layers[2].size>0};
 const h=heat(sn); // otomatik sürücü drive()'dan önce çalışmalı: drive() G.auto'yu değiştirir
 const D=drive([243,242,244,277,278,279,281,247,682,437]),takilan=D.filter(q=>/TAKILDI|hasar/.test(q));KT.G.auto=null;KT.G.paused=1;
 K.forEach((k,i)=>eski[i]===null?localStorage.removeItem(k):localStorage.setItem(k,eski[i]));
 const r={gecti:duvar.bad===0&&yol.over===0&&yol.bld===0&&yol.step<=2&&etiket<=512&&!takilan.length&&h.fin>h.fail&&!mantik.direk&&!mantik.esya&&!mantik.park&&!mantik.agac&&!mantik.musteri&&!mantik.yapi&&!mantik.yaya&&mantik.yayaOrnek>500&&mantik.icIceArac<.1&&mantik.takiliArac<1.5&&mantik.trafikHizi>6.5,yoldaDuvar:duvar.bad,yoluOrtenArazi:yol.over,yoldaBina:yol.bld,basamak:yol.step,etiket,yolGecisi:D.length,takilan,mantik,tamamlananIs:h.fin,basarisizIs:h.fail};console.log(JSON.stringify(r));return r};
