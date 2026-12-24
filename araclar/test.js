// Tarayıcı testi. Repo kökünden `python3 -m http.server 8767`, sonra konsolda:
//   (0,eval)(await (await fetch('/araclar/test.js')).text()); await hepsi()
window.yukle=async(...F)=>{for(const f of F)(0,eval)(await(await fetch('/araclar/'+f+'?'+Date.now())).text())};
window.hepsi=async(sn=1500)=>{await yukle('temel.js','gorunum.js');await rdy();const K=['kozluCash','kozluDone','kozluStars'],eski=K.map(k=>localStorage.getItem(k));
 const duvar=JSON.parse(walls()),yol=JSON.parse(scan()),etiket=KT.aN;await yukle('oto.js','yol.js');
 const h=heat(sn); // otomatik sürücü drive()'dan önce çalışmalı: drive() G.auto'yu değiştirir
 const D=drive([243,242,244,277,278,279,281,247,682,437]),takilan=D.filter(q=>/TAKILDI|hasar/.test(q));KT.G.auto=null;KT.G.paused=1;
 K.forEach((k,i)=>eski[i]===null?localStorage.removeItem(k):localStorage.setItem(k,eski[i]));
 const r={gecti:duvar.bad===0&&yol.over===0&&yol.bld===0&&yol.step<=2&&etiket<=512&&!takilan.length&&h.fin>h.fail,yoldaDuvar:duvar.bad,yoluOrtenArazi:yol.over,yoldaBina:yol.bld,basamak:yol.step,etiket,yolGecisi:D.length,takilan,tamamlananIs:h.fin,basarisizIs:h.fail};console.log(JSON.stringify(r));return r};
