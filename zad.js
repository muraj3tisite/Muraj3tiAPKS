/* خانة «زاد الحافظ»: قائمة الحلقات، مشغّل بشيخ متحرك، نقاط الزبدة وسؤال بعد كل حلقة */
(function(G){
"use strict";
var D=document,Z=G.ZAD,R=D.getElementById("zadRoot");if(!Z||!R)return;
var CAL=/[?&]cal\b/.test(location.search),KEY="zad_q1",done={};
try{done=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
var a=new Audio(),ep=null,timer=0;a.preload="none";
var s=D.createElement("style");s.textContent=".zh{text-align:center}.zh img{width:56px;height:56px;border-radius:14px;margin:0 6px}.zh h2{margin:8px 0 2px}.zl{display:block;width:100%;text-align:start;margin:8px 0;padding:14px;font-size:17px;font-weight:700}.zst{position:relative;aspect-ratio:630/600;max-height:52vh;margin:8px auto;background:#fff;border-radius:20px;overflow:hidden}.zst>img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;opacity:0;transition:opacity .5s}.zst>img.on{opacity:1}.zst.go>img.on{animation:zt 1.6s ease-in-out infinite;transform-origin:50% 100%}@keyframes zt{30%{transform:translateY(-.7%) rotate(.4deg)}70%{transform:rotate(-.4deg)}}.zin{position:absolute;inset:0;display:flex;gap:18px;align-items:center;justify-content:center;background:#051b2c;transition:opacity .6s}.zin img{width:84px;height:84px;border-radius:20px}.zin.off{opacity:0;pointer-events:none}.zc{display:flex;gap:8px;align-items:center;direction:ltr}.zc input{flex:1;min-width:0}.zc button{min-height:44px;min-width:44px}.zp li{margin:8px 0;line-height:1.9}@media(prefers-reduced-motion:reduce){.zst>img{animation:none!important;transition:none}}";D.head.appendChild(s);
var logos='<img src="img/icon-192.png" alt="مراجعتي"><img src="img/zad/fahem.webp" alt="فاهم">';
function $(q){return R.querySelector(q)}
function fm(x){x=Math.max(0,x|0);var m=x/60|0,c=x%60;return m+":"+(c<10?"0":"")+c}
function stop(){a.pause();clearTimeout(timer);timer=0}
function home(){stop();ep=null;
R.innerHTML='<div class="zh">'+logos+"<h2>"+Z.title+"</h2><p>"+Z.by+"</p></div>"+Z.eps.map(function(e,i){return'<button type="button" class="zl" data-i="'+i+'">'+(done[i]?"✓ ":"")+(i+1)+". "+e.n+"</button>"}).join("");}
function open(i){stop();ep=Z.eps[i];ep.i=i;
R.innerHTML='<button type="button" data-home>كل الحلقات</button><h2>'+ep.n+'</h2><div class="zst">'+[0,1,2,3].map(function(n){return'<img src="img/zad/s'+n+'.webp" alt=""'+(n?"":' class="on"')+">"}).join("")+'<div class="zin">'+logos+'</div></div><div class="zc"><button type="button" data-play aria-label="تشغيل">▶</button><input type="range" min="0" step="1" value="0" aria-label="موضع الصوت"><button type="button" data-j="10">+10</button><button type="button" data-j="-10">−10</button></div><p class="zt" style="text-align:center"></p>'+(CAL?'<p><button type="button" data-c="0">البداية هنا</button> <button type="button" data-c="1">النهاية هنا</button></p><textarea readonly rows="3" style="width:100%" dir="ltr"></textarea>':"")+'<h3>زبدة الحلقة</h3><ul class="zp">'+ep.p.map(function(x){return"<li>"+x+"</li>"}).join("")+"</ul><h3>"+ep.q[0]+"</h3>"+ep.q[1].map(function(x,n){return[n,x]}).sort(function(){return Math.random()-.5}).map(function(o){return'<button type="button" class="zl" data-a="'+o[0]+'">'+o[1]+"</button>"}).join("")+'<p class="zr" role="status"></p>';
if(a.getAttribute("src")!==ep.f){want=ep.t[0];a.src=ep.f}seek(ep.t[0]);ui();R.scrollIntoView();}
function lo(){return CAL?0:ep.t[0]}function hi(){return CAL?(a.duration||ep.t[1]+90):ep.t[1]}
var want=0;function seek(x){want=x;try{a.currentTime=x}catch(e){}}
a.addEventListener("loadedmetadata",function(){a.currentTime=want});
function pos(){return a.readyState?a.currentTime:want}
function ui(){if(!ep)return;var p=pos(),r=$("input"),on=!a.paused;r.max=hi()-lo();r.value=p-lo();$(".zt").textContent=fm(p-lo())+" / "+fm(hi()-lo());$("[data-play]").textContent=on?"❚❚":"▶";$(".zst").classList.toggle("go",on);
var k=on?(p/5|0)%4:0;[].forEach.call(R.querySelectorAll(".zst>img"),function(m,n){m.classList.toggle("on",n===k)});}
a.addEventListener("timeupdate",function(){if(ep&&!CAL&&!a.seeking&&a.currentTime>=ep.t[1]){a.pause();seek(ep.t[0])}ui()});
a.addEventListener("play",ui);a.addEventListener("pause",ui);
a.addEventListener("error",function(){if(ep)$(".zt").textContent="تعذّر تشغيل الصوت، تحقق من الاتصال.";a.removeAttribute("src")});
R.addEventListener("input",function(e){if(e.target.type==="range"){seek(lo()+ +e.target.value);ui()}});
R.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;var d=b.dataset;
if(d.i!==undefined)open(+d.i);else if(d.home!==undefined)home();
else if(d.play!==undefined){if(timer){return}if(!a.paused)return a.pause();if(!a.getAttribute("src")){a.src=ep.f}
var intro=$(".zin");if(!intro.classList.contains("off")){a.muted=true;a.play().then(function(){a.pause();a.muted=false},function(){a.muted=false});timer=setTimeout(function(){timer=0;intro.classList.add("off");a.muted=false;seek(ep.t[0]);a.play()},2200)}else a.play()}
else if(d.j){seek(Math.min(hi(),Math.max(lo(),pos()+ +d.j)));ui()}
else if(d.c){ep.t[+d.c]=pos()|0;$("textarea").value=Z.eps.map(function(x,i){return(i+1)+": "+x.t.join(",")}).join("\n")}
else if(d.a!==undefined){var ok=+d.a===ep.q[2];$(".zr").textContent=ok?"أحسنت، إجابة صحيحة.":"حاول مرة أخرى.";if(ok){done[ep.i]=1;try{localStorage.setItem(KEY,JSON.stringify(done))}catch(x){}}}});
D.querySelector("nav").addEventListener("click",function(e){var b=e.target.closest("button");if(b&&b.dataset.t!=="how")stop()});
home();
})(window);
