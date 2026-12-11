/* HiLife — Urban Graffiti Bricks interactions. Loaded after app.js.
   Overlay only: remove the two theme tags in index.html to roll back. */
(function(){
'use strict';
var reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var finePointer=window.matchMedia('(pointer: fine)').matches;
var COLORS=['#ff2e88','#00e5ff','#b6ff2e','#ff7a1a','#8b5cff','#ffd92e'];
function q(s,r){return (r||document).querySelector(s)}
function qq(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))}

/* ---------- graffiti ticker after the hero ---------- */
var hero=q('.hero');
if(hero){
  var words=['RECORD','MIX','MASTER','VIDEO','EVENTS','ATLANTA','HILIFE'];
  var half=words.map(function(w){return '<span>'+w+' ✦</span>'}).join('');
  var ticker=document.createElement('div');
  ticker.className='gz-ticker';ticker.setAttribute('aria-hidden','true');
  ticker.innerHTML='<div class="gz-ticker-track">'+half+half+'</div>';
  hero.parentNode.insertBefore(ticker,hero.nextSibling);
}

/* ---------- spray splatters ---------- */
var SPLAT='<svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true"><path fill="currentColor" d="M50 4 L57 30 L84 16 L70 41 L97 44 L73 57 L91 79 L63 69 L58 97 L47 71 L24 89 L33 61 L4 57 L28 45 L11 23 L38 33 Z"/><circle fill="currentColor" cx="88" cy="24" r="4"/><circle fill="currentColor" cx="14" cy="76" r="3.4"/><circle fill="currentColor" cx="70" cy="90" r="2.8"/></svg>';
function splat(parent,color,size,top,left,rot){
  if(!parent)return;
  var s=document.createElement('div');
  s.className='gz-splat';s.innerHTML=SPLAT;
  s.style.cssText='color:'+color+';width:'+size+'px;height:'+size+'px;top:'+top+';left:'+left+';transform:rotate('+rot+'deg)';
  parent.insertBefore(s,parent.firstChild);
}
if(hero){hero.style.position='relative';
  splat(hero,'#ff2e88',210,'6%','84%',18);
  splat(hero,'#00e5ff',130,'64%','2%',-24);
  splat(hero,'#ffd92e',96,'20%','56%',40);
  splat(hero,'#b6ff2e',80,'78%','80%',-12);
}
[['#spaces','#00e5ff'],['#services','#ff2e88'],['#listen','#8b5cff'],['#rates','#b6ff2e'],['#merch','#ff7a1a'],['#contact','#ff2e88'],['#location','#00e5ff']].forEach(function(pair,i){
  splat(q(pair[0]),pair[1],120+(i%3)*38,'18px',i%2?'3%':'88%',i*37%70-35);
});


/* ---------- marker tags ---------- */
function tag(parent,text,color,top,left,rot,size){
  if(!parent)return;
  var t=document.createElement('div');
  t.className='gz-tag';t.textContent=text;t.setAttribute('aria-hidden','true');
  t.style.cssText='color:'+color+';top:'+top+';left:'+left+';transform:rotate('+rot+'deg);font-size:'+(size||26)+'px';
  parent.insertBefore(t,parent.firstChild);
}
tag(hero,'ATL ★','#ffd92e','16%','78%',-8,44);
tag(hero,'555 WHITEHALL','#00e5ff','82%','6%',-4,24);
tag(q('#spaces'),'MECHANICSVILLE','#ff2e88','4%','72%',5,24);
tag(q('#services'),'LOCK IN ↓','#b6ff2e','3%','6%',-6,30);
tag(q('#listen'),'TURN IT UP','#ffd92e','4%','76%',-5,28);
tag(q('#rates'),'NO GAMES. JUST TIME.','#ff7a1a','3%','58%',3,24);
tag(q('#merch'),'REP THE CITY','#00e5ff','4%','8%',-7,28);
tag(q('#contact'),'PULL UP','#ff2e88','5%','74%',6,34);
tag(q('#location'),'SOUTHSIDE','#b6ff2e','4%','66%',-4,28);

/* ---------- scroll reveal ---------- */
var groups=[
  ['.rate-highlights > *','gz-zoom'],
  ['.credits-heading','gz-up'],['.logo-ticker','gz-left'],
  ['#spaces > div:first-child','gz-left'],['.space-mosaic figure','gz-zoom'],
  ['.section-head','gz-up'],
  ['#services .service-grid article','gz-flip'],
  ['.listen-list li','gz-left'],
  ['.membership-flow > div','gz-zoom'],
  ['.membership-qualification,.compact-rate-note,.booking-notes','gz-up'],
  ['#merch > p','gz-up'],['#merch .service-grid article','gz-flip'],
  ['.contact-grid > div','gz-left'],['.inquiry-disclosure','gz-right'],
  ['#location > div:first-child','gz-left'],['.map-frame','gz-right'],
  ['.session-snapshot .text-link','gz-up'],
  ['footer > *','gz-up']
];
if(!reduced&&'IntersectionObserver' in window){
  var io=new IntersectionObserver(function(entries){
    entries.forEach(function(en){
      if(!en.isIntersecting)return;
      var el=en.target;io.unobserve(el);
      el.classList.add('gz-in');
      setTimeout(function(){
        el.classList.remove('gz-reveal','gz-up','gz-left','gz-right','gz-zoom','gz-flip','gz-in');
        el.style.removeProperty('--gz-d');
      },1600);
    });
  },{threshold:0.1,rootMargin:'0px 0px -6% 0px'});
  groups.forEach(function(g){
    qq(g[0]).forEach(function(el,i){
      el.classList.add('gz-reveal',g[1]);
      el.style.setProperty('--gz-d',Math.min(i*0.09,0.54)+'s');
      io.observe(el);
    });
  });
  var rates=q('#rates');
  if(rates){
    var io2=new IntersectionObserver(function(en){
      if(en[0].isIntersecting){var art=q('.signal-art',rates);if(art)art.classList.add('gz-live');io2.disconnect()}
    },{threshold:0.15});
    io2.observe(rates);
  }
}

/* ---------- header state + hero parallax ---------- */
var header=q('header'),heroPhoto=q('.hero-photo'),orbits=qq('.orbit');
var ticking=false;
function onScroll(){
  var y=window.scrollY||0;
  if(header)header.classList.toggle('gz-scrolled',y>30);
  if(!reduced&&hero&&y<hero.offsetHeight+120){
    if(heroPhoto)heroPhoto.style.transform='scale(1.12) translateY('+(y*0.16)+'px)';
    orbits.forEach(function(o,i){o.style.translate='0 '+(y*(i?-0.1:-0.05))+'px'});
  }
  ticking=false;
}
window.addEventListener('scroll',function(){
  if(!ticking){ticking=true;requestAnimationFrame(onScroll)}
},{passive:true});
onScroll();

/* ---------- tilt + magnetic (desktop) ---------- */
if(finePointer&&!reduced){
  qq('.service-grid article,.space-mosaic figure').forEach(function(el){
    el.addEventListener('pointermove',function(e){
      var r=el.getBoundingClientRect();
      var x=(e.clientX-r.left)/r.width-0.5, y=(e.clientY-r.top)/r.height-0.5;
      el.style.transform='perspective(900px) rotateX('+(-y*7)+'deg) rotateY('+(x*7)+'deg) translateY(-6px)';
    });
    el.addEventListener('pointerleave',function(){el.style.transform=''});
  });
  qq('.button').forEach(function(el){
    el.addEventListener('pointermove',function(e){
      var r=el.getBoundingClientRect();
      var x=(e.clientX-r.left)/r.width-0.5, y=(e.clientY-r.top)/r.height-0.5;
      el.style.transform='rotate(0deg) translate('+(x*10)+'px,'+(y*8-2)+'px)';
    });
    el.addEventListener('pointerleave',function(){el.style.transform=''});
  });
  /* spray cursor trail */
  var lastDot=0,dotCount=0;
  window.addEventListener('pointermove',function(e){
    var now=Date.now();
    if(now-lastDot<45||dotCount>22)return;
    lastDot=now;dotCount++;
    var d=document.createElement('span');
    d.className='gz-dot';
    var size=5+Math.random()*9;
    d.style.cssText='left:'+e.clientX+'px;top:'+e.clientY+'px;width:'+size+'px;height:'+size+'px;background:'+COLORS[Math.floor(Math.random()*COLORS.length)];
    document.body.appendChild(d);
    setTimeout(function(){d.remove();dotCount--},720);
  },{passive:true});
}

/* ---------- membership price count-up ---------- */
if(!reduced&&'IntersectionObserver' in window){
  qq('.membership-flow strong').forEach(function(el){
    var original=el.textContent;
    var target=parseInt(original.replace(/[^0-9]/g,''),10);
    if(!target)return;
    var io3=new IntersectionObserver(function(en){
      if(!en[0].isIntersecting)return;
      io3.disconnect();
      var start=null;
      function step(ts){
        if(!start)start=ts;
        var p=Math.min((ts-start)/900,1);
        var eased=1-Math.pow(1-p,3);
        el.textContent='$'+Math.round(target*eased);
        if(p<1)requestAnimationFrame(step);else el.textContent=original;
      }
      requestAnimationFrame(step);
    },{threshold:0.4});
    io3.observe(el);
  });
}

/* ---------- gallery lightbox ---------- */
var shots=qq('.space-mosaic img,.service-grid .service-photo');
if(shots.length){
  var lb=document.createElement('div');
  lb.className='gz-lightbox';lb.setAttribute('role','dialog');lb.setAttribute('aria-modal','true');lb.setAttribute('aria-label','Studio photo viewer');
  lb.innerHTML='<button class="gz-lb-btn gz-lb-close" aria-label="Close">✕</button>'
    +'<button class="gz-lb-btn gz-lb-prev" aria-label="Previous photo">‹</button>'
    +'<figure style="margin:0;text-align:center"><img alt=""><figcaption></figcaption></figure>'
    +'<button class="gz-lb-btn gz-lb-next" aria-label="Next photo">›</button>'
    +'<span class="gz-lb-count"></span>';
  document.body.appendChild(lb);
  var lbImg=q('img',lb),lbCap=q('figcaption',lb),lbCount=q('.gz-lb-count',lb),idx=0;
  function caption(img){
    var fig=img.closest('figure');
    var cap=fig?q('figcaption',fig):null;
    if(cap&&cap.textContent.trim())return cap.textContent.trim();
    var art=img.closest('article');
    var h=art?q('h3',art):null;
    return h?h.textContent.trim():(img.alt||'HiLife');
  }
  function show(i){
    idx=(i+shots.length)%shots.length;
    lbImg.src=shots[idx].src;
    lbImg.alt=shots[idx].alt||'';
    lbCap.textContent=caption(shots[idx]);
    lbCount.textContent=(idx+1)+' / '+shots.length;
    lbImg.style.animation='none';void lbImg.offsetWidth;lbImg.style.animation='';
  }
  function open(i){
    show(i);lb.classList.add('gz-open');
    document.body.style.overflow='hidden';
    q('.gz-lb-close',lb).focus();
  }
  function close(){
    lb.classList.remove('gz-open');
    document.body.style.overflow='';
  }
  shots.forEach(function(img,i){
    img.setAttribute('tabindex','0');
    img.setAttribute('role','button');
    img.setAttribute('aria-label','View photo: '+(img.alt||'HiLife studio'));
    img.addEventListener('click',function(){open(i)});
    img.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();open(i)}});
  });
  q('.gz-lb-close',lb).addEventListener('click',close);
  q('.gz-lb-prev',lb).addEventListener('click',function(){show(idx-1)});
  q('.gz-lb-next',lb).addEventListener('click',function(){show(idx+1)});
  lb.addEventListener('click',function(e){if(e.target===lb)close()});
  document.addEventListener('keydown',function(e){
    if(!lb.classList.contains('gz-open'))return;
    if(e.key==='Escape')close();
    if(e.key==='ArrowLeft')show(idx-1);
    if(e.key==='ArrowRight')show(idx+1);
  });
  var touchX=null;
  lb.addEventListener('touchstart',function(e){touchX=e.touches[0].clientX},{passive:true});
  lb.addEventListener('touchend',function(e){
    if(touchX===null)return;
    var dx=e.changedTouches[0].clientX-touchX;
    if(Math.abs(dx)>44)show(idx+(dx<0?1:-1));
    touchX=null;
  },{passive:true});
}

/* ---------- ALLEY WALK: walls, wires, signs, pieces, flashlight ---------- */
var wallTagsL=[['BOOF','#ff2e88',4,30],['ATL ★','#ffd92e',14,36],['555','#00e5ff',24,32],['NO SLEEP','#b6ff2e',34,26],['REAL ONES','#ff7a1a',44,26]];
var wallTagsR=[['HILIFE','#00e5ff',7,32],['MECHANICSVILLE','#ff2e88',17,24],['LOCK IN','#ffd92e',27,30],['SOUTHSIDE','#8b5cff',37,28],['PULL UP','#b6ff2e',47,30]];
function buildWall(side,tags){
  var wall=document.createElement('div');
  wall.className='gz-wall gz-wall-'+side;wall.setAttribute('aria-hidden','true');
  var inner=document.createElement('div');inner.className='gz-wall-inner';
  tags.concat(tags.map(function(t){return [t[0],t[1],t[2]+50,t[3]]})).forEach(function(t){
    var el=document.createElement('div');
    el.className='gz-wall-tag';el.textContent=t[0];
    el.style.cssText='color:'+t[1]+';top:'+t[2]+'%;font-size:'+t[3]+'px';
    inner.appendChild(el);
  });
  [10,32,60,82].forEach(function(top,i){
    var s=document.createElement('div');
    s.className='gz-wall-splat';s.innerHTML=SPLAT;
    s.style.cssText='color:'+COLORS[(i+(side==='right'?3:0))%COLORS.length]+';top:'+top+'%;width:64px;height:64px';
    inner.appendChild(s);
  });
  wall.appendChild(inner);
  document.body.appendChild(wall);
  return {wall:wall,inner:inner};
}
var wallL=buildWall('left',wallTagsL),wallR=buildWall('right',wallTagsR);

/* overhead wires at the top of hero + each section */
var WIRES='<svg class="gz-wires" viewBox="0 0 1200 84" preserveAspectRatio="none" aria-hidden="true">'
  +'<path d="M-20 6 Q 300 74 620 30 T 1220 12"/>'
  +'<path class="gz-wire-thin" d="M-20 22 Q 360 88 700 44 T 1220 30"/>'
  +'<path class="gz-wire-thin" d="M-20 -4 Q 420 52 820 18 T 1220 -2"/>'
  +'<g class="gz-hang-sign"><line x1="905" y1="24" x2="905" y2="46" stroke="rgba(5,4,8,.92)" stroke-width="3"/>'
  +'<rect x="862" y="46" width="86" height="30" rx="5" fill="#0d0b10" stroke="#ffd92e" stroke-width="2.5"/>'
  +'<text x="905" y="67" text-anchor="middle" font-family="Permanent Marker, cursive" font-size="17" fill="#ffd92e">555</text></g>'
  +'</svg>';
[hero].concat(qq('main .section')).forEach(function(sec){
  if(!sec)return;
  var wrap=document.createElement('div');
  wrap.innerHTML=WIRES;
  sec.insertBefore(wrap.firstChild,sec.firstChild);
});

/* big spray pieces per section, painted in on arrival */
var pieces=[
  ['#spaces','THE SPACE','rgba(0,229,255,.34)','2%','46%'],
  ['#services','SERVICES','rgba(255,46,136,.34)','0%','38%'],
  ['#listen','LISTEN','rgba(139,92,255,.4)','1%','52%'],
  ['#rates','RATES','rgba(182,255,46,.32)','0%','55%'],
  ['#merch','MERCH','rgba(255,122,26,.36)','1%','50%'],
  ['#contact','PULL UP','rgba(255,46,136,.36)','0%','40%'],
  ['#location','555','rgba(0,229,255,.4)','2%','58%']
];
var pieceEls=[];
pieces.forEach(function(p){
  var sec=q(p[0]);if(!sec)return;
  var el=document.createElement('div');
  el.className='gz-piece';el.textContent=p[1];el.setAttribute('aria-hidden','true');
  el.style.cssText='--gz-piece-color:'+p[2]+';top:'+p[3]+';left:'+p[4]+';font-size:clamp(72px,13vw,190px);transform:rotate(-3deg)';
  sec.insertBefore(el,sec.firstChild);
  pieceEls.push({sec:sec,el:el});
});
if('IntersectionObserver' in window){
  var ioPiece=new IntersectionObserver(function(entries){
    entries.forEach(function(en){
      if(!en.isIntersecting)return;
      var found=pieceEls.filter(function(x){return x.sec===en.target})[0];
      if(found)found.el.classList.add('gz-painted');
      ioPiece.unobserve(en.target);
    });
  },{threshold:0.12});
  pieceEls.forEach(function(x){ioPiece.observe(x.sec)});
}else{
  pieceEls.forEach(function(x){x.el.classList.add('gz-painted')});
}

/* swinging street sign naming the section you are passing */
var sign=document.createElement('div');
sign.className='gz-street-sign';sign.setAttribute('aria-hidden','true');
sign.innerHTML='<div class="gz-sign-board"><small>now passing</small><span></span></div>';
document.body.appendChild(sign);
var signText=q('span',sign);
var signMap=[
  ['.hero','Whitehall Street SW'],['#spaces','The Space'],['#services','Services'],
  ['#listen','Listen'],['#rates','Rates'],['#merch','Merch'],
  ['#contact','Pull Up'],['#location','Find Us']
];
if('IntersectionObserver' in window){
  var ioSign=new IntersectionObserver(function(entries){
    entries.forEach(function(en){
      if(!en.isIntersecting)return;
      var name=en.target.getAttribute('data-gz-sign');
      if(name){signText.textContent=name;sign.classList.add('gz-show')}
    });
  },{rootMargin:'-38% 0px -52% 0px'});
  signMap.forEach(function(pair){
    var el=q(pair[0]);if(!el)return;
    el.setAttribute('data-gz-sign',pair[1]);
    ioSign.observe(el);
  });
}

/* end-of-the-alley piece in the footer */
var footer=q('footer');
if(footer){
  var end=document.createElement('div');
  end.className='gz-end-piece';end.textContent='HILIFE';end.setAttribute('aria-hidden','true');
  footer.insertBefore(end,footer.firstChild);
  var endAddr=document.createElement('div');
  endAddr.className='gz-end-address';
  endAddr.textContent='555 WHITEHALL ST SW · ATLANTA, GA 30303 — PULL UP';
  footer.insertBefore(endAddr,end.nextSibling);
}
if(hero){
  var floorAddr=document.createElement('div');
  floorAddr.className='gz-floor-address';
  floorAddr.textContent='555 WHITEHALL ST SW · ATLANTA, GA';
  floorAddr.setAttribute('aria-hidden','true');
  hero.appendChild(floorAddr);
}

/* walls slide past as you walk (scroll) */
var alleyTicking=false;
function alleyScroll(){
  var y=window.scrollY||0;
  if(!reduced){
    wallL.wall.style.backgroundPosition='0 '+(2+y*0.55)+'px,4px '+(35+y*0.55)+'px,29px '+(31+y*0.55)+'px,34px '+(6+y*0.55)+'px';
    wallR.wall.style.backgroundPosition='0 '+(2+y*0.72)+'px,4px '+(35+y*0.72)+'px,29px '+(31+y*0.72)+'px,34px '+(6+y*0.72)+'px';
    var periodL=wallL.inner.offsetHeight/2||1,periodR=wallR.inner.offsetHeight/2||1;
    wallL.inner.style.transform='translateY('+(-((y*0.34)%periodL))+'px)';
    wallR.inner.style.transform='translateY('+(-((y*0.46)%periodR))+'px)';
  }
  alleyTicking=false;
}
window.addEventListener('scroll',function(){
  if(!alleyTicking){alleyTicking=true;requestAnimationFrame(alleyScroll)}
},{passive:true});
alleyScroll();

/* flashlight glow follows the cursor (desktop) */
if(finePointer&&!reduced){
  var torch=document.createElement('div');
  torch.className='gz-flashlight';torch.setAttribute('aria-hidden','true');
  document.body.appendChild(torch);
  window.addEventListener('pointermove',function(e){
    torch.style.left=e.clientX+'px';
    torch.style.top=e.clientY+'px';
    torch.style.opacity='1';
  },{passive:true});
  document.addEventListener('mouseleave',function(){torch.style.opacity='0'});
}

})();
