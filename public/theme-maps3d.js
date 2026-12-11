/* HiLife — Google Maps 3D interactions. Overlay after app.js.
   Remove the two theme tags in index.html to roll back. */
(function(){
'use strict';
var reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var finePointer=window.matchMedia('(pointer: fine)').matches;
function q(s,r){return (r||document).querySelector(s)}
function qq(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))}
var PIN='<svg viewBox="0 0 24 24" width="100%" height="100%" aria-hidden="true"><path fill="#ea4335" d="M12 2C8.1 2 5 5.1 5 9c0 5.2 7 13 7 13s7-7.8 7-13c0-3.9-3.1-7-7-7z"/><circle cx="12" cy="9" r="2.7" fill="#fff"/></svg>';
var hero=q('.hero');

/* ---------- 3D isometric skyline in the hero ---------- */
function seeded(seed){return function(){seed=(seed*9301+49297)%233280;return seed/233280}}
function building(rand,x,w,h,depth,front,side,top,litChance,winColor){
  var base=420,dx=depth*0.72,dy=depth*0.42;
  var s='<polygon points="'+x+','+(base-h)+' '+(x+dx)+','+(base-h-dy)+' '+(x+w+dx)+','+(base-h-dy)+' '+(x+w)+','+(base-h)+'" fill="'+top+'"/>';
  s+='<polygon points="'+(x+w)+','+(base-h)+' '+(x+w+dx)+','+(base-h-dy)+' '+(x+w+dx)+','+(base-dy)+' '+(x+w)+','+base+'" fill="'+side+'"/>';
  s+='<rect x="'+x+'" y="'+(base-h)+'" width="'+w+'" height="'+h+'" fill="'+front+'"/>';
  var cols=Math.max(2,Math.floor(w/17)),rows=Math.max(3,Math.floor(h/26));
  for(var c=0;c<cols;c++)for(var r=0;r<rows;r++){
    if(rand()<litChance){
      var wx=x+7+c*((w-14)/cols),wy=base-h+10+r*((h-20)/rows);
      s+='<rect x="'+wx.toFixed(1)+'" y="'+wy.toFixed(1)+'" width="6" height="8" rx="1" fill="'+winColor+'" opacity="'+(0.35+rand()*0.65).toFixed(2)+'"/>';
    }
  }
  return s;
}
if(hero){
  var rand=seeded(555),svg='';
  var backX=-30;
  while(backX<900){
    var bw=54+rand()*66,bh=150+rand()*210;
    svg+=building(rand,backX,bw,bh,34,'#1d2a3f','#16222f','#2a3c55',0.34,'#ffd98a');
    backX+=bw+10+rand()*26;
  }
  var frontX=-16,towerX=596;
  while(frontX<920){
    if(frontX>towerX-70&&frontX<towerX+96){frontX=towerX+104;continue}
    var fw=46+rand()*58,fh=74+rand()*150;
    svg+=building(rand,frontX,fw,fh,30,'#121c28','#0d151f','#1d2a3a',0.42,'#ffe3a3');
    frontX+=fw+8+rand()*20;
  }
  /* the HiLife tower, highlighted, with route + pin */
  svg+='<path d="M40 428 C 240 398, 420 430, '+(towerX+30)+' 424" fill="none" stroke="#4285f4" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 14" opacity="0.9">'
    +(reduced?'':'<animate attributeName="stroke-dashoffset" from="60" to="0" dur="2.4s" repeatCount="indefinite"/>')+'</path>';
  svg+=building(rand,towerX,64,268,36,'#1a2c44','#122034','#2f5aa8',0.62,'#cfe4ff');
  svg+='<rect x="'+towerX+'" y="150" width="64" height="5" fill="#4285f4"/>';
  if(!reduced){
    svg+='<circle cx="'+(towerX+32)+'" cy="118" r="10" fill="none" stroke="#ea4335" stroke-width="2.5" opacity="0.8">'
      +'<animate attributeName="r" values="8;30" dur="2s" repeatCount="indefinite"/>'
      +'<animate attributeName="opacity" values="0.85;0" dur="2s" repeatCount="indefinite"/></circle>';
  }
  svg+='<g transform="translate('+(towerX+8)+',72) scale(2)"><path fill="#ea4335" d="M12 2C8.1 2 5 5.1 5 9c0 5.2 7 13 7 13s7-7.8 7-13c0-3.9-3.1-7-7-7z"/><circle cx="12" cy="9" r="2.7" fill="#fff"/></g>';
  var sky=document.createElement('div');
  sky.className='mp-skyline';sky.setAttribute('aria-hidden','true');
  sky.innerHTML='<svg viewBox="0 0 900 432" width="100%" height="auto">'+svg+'</svg>';
  hero.appendChild(sky);

  var chip=document.createElement('div');
  chip.className='mp-place-chip';
  chip.innerHTML='<span class="mp-pin-ico">'+PIN+'</span><span><strong>HiLife</strong>'
    +'<span class="mp-stars">★★★★★</span>'
    +'<small>Recording studio · 555 Whitehall St SW<br>Atlanta, GA 30303</small></span>';
  hero.appendChild(chip);
}

/* ---------- route rail + nav card ---------- */
var stops=[
  ['.hero','Whitehall Street SW'],['#spaces','The Space'],['#services','Services'],
  ['#listen','Listen'],['#rates','Rates'],['#merch','Merch'],
  ['#contact','Pull Up'],['#location','555 Whitehall St SW']
];
var rail=document.createElement('div');
rail.className='mp-route';rail.setAttribute('aria-hidden','true');
rail.innerHTML='<div class="mp-route-fill"></div><div class="mp-route-pin">'+PIN+'</div>';
document.body.appendChild(rail);
var railFill=q('.mp-route-fill',rail),railPin=q('.mp-route-pin',rail),stopDots=[];
stops.forEach(function(){
  var d=document.createElement('div');d.className='mp-route-stop';
  rail.appendChild(d);stopDots.push(d);
});
var nav=document.createElement('div');
nav.className='mp-nav-card';nav.setAttribute('aria-hidden','true');
nav.innerHTML='<span class="mp-nav-arrow">↑</span><span><small></small><strong></strong></span>';
document.body.appendChild(nav);
var navSmall=q('small',nav),navStrong=q('strong',nav);
function placeStops(){
  var docH=document.documentElement.scrollHeight-window.innerHeight;
  stops.forEach(function(pair,i){
    var el=q(pair[0]);if(!el||!docH)return;
    var pct=Math.min(100,Math.max(0,(el.offsetTop-window.innerHeight*0.4)/docH*100));
    stopDots[i].style.top=pct+'%';
  });
}
if('IntersectionObserver' in window){
  var ioNav=new IntersectionObserver(function(entries){
    entries.forEach(function(en){
      if(!en.isIntersecting)return;
      var idx=Number(en.target.getAttribute('data-mp-stop'));
      navSmall.textContent='Stop '+(idx+1)+' of '+stops.length+' · Atlanta, GA';
      navStrong.textContent=stops[idx][1];
      nav.classList.add('mp-show');
    });
  },{rootMargin:'-38% 0px -52% 0px'});
  stops.forEach(function(pair,i){
    var el=q(pair[0]);if(!el)return;
    el.setAttribute('data-mp-stop',i);
    ioNav.observe(el);
  });
}

/* ---------- pin drops on section headlines ---------- */
qq('.section h2').forEach(function(h){
  var p=document.createElement('span');
  p.className='mp-pin-drop';p.innerHTML=PIN;p.setAttribute('aria-hidden','true');
  h.insertBefore(p,h.firstChild);
});
if('IntersectionObserver' in window&&!reduced){
  var ioPin=new IntersectionObserver(function(entries){
    entries.forEach(function(en){
      if(en.isIntersecting){en.target.classList.add('mp-dropped');ioPin.unobserve(en.target)}
    });
  },{threshold:0.4});
  qq('.mp-pin-drop').forEach(function(p){ioPin.observe(p)});
}else{
  qq('.mp-pin-drop').forEach(function(p){p.classList.add('mp-dropped')});
}

/* ---------- scroll reveal ---------- */
var groups=[
  ['.rate-highlights > *','mp-zoom'],
  ['.credits-heading','mp-up'],['.logo-ticker','mp-left'],
  ['#spaces > div:first-child','mp-left'],['.space-mosaic figure','mp-zoom'],
  ['.section-head','mp-up'],
  ['#services .service-grid article','mp-up'],
  ['.listen-list li','mp-left'],
  ['.membership-flow > div','mp-zoom'],
  ['.membership-qualification,.compact-rate-note,.booking-notes','mp-up'],
  ['#merch > p','mp-up'],['#merch .service-grid article','mp-up'],
  ['.contact-grid > div','mp-left'],['.inquiry-disclosure','mp-right'],
  ['#location > div:first-child','mp-left'],['.map-frame','mp-right'],
  ['.session-snapshot .text-link','mp-up'],
  ['footer > *','mp-up']
];
if(!reduced&&'IntersectionObserver' in window){
  var io=new IntersectionObserver(function(entries){
    entries.forEach(function(en){
      if(!en.isIntersecting)return;
      var el=en.target;io.unobserve(el);
      el.classList.add('mp-in');
      setTimeout(function(){
        el.classList.remove('mp-reveal','mp-up','mp-left','mp-right','mp-zoom','mp-in');
        el.style.removeProperty('--mp-d');
      },1600);
    });
  },{threshold:0.1,rootMargin:'0px 0px -6% 0px'});
  groups.forEach(function(g){
    qq(g[0]).forEach(function(el,i){
      el.classList.add('mp-reveal',g[1]);
      el.style.setProperty('--mp-d',Math.min(i*0.09,0.54)+'s');
      io.observe(el);
    });
  });
  var rates=q('#rates');
  if(rates){
    var io2=new IntersectionObserver(function(en){
      if(en[0].isIntersecting){var art=q('.signal-art',rates);if(art)art.classList.add('mp-live');io2.disconnect()}
    },{threshold:0.15});
    io2.observe(rates);
  }
}

/* ---------- scroll: header, parallax, route progress ---------- */
var header=q('header'),heroPhoto=q('.hero-photo'),skyline=q('.mp-skyline');
var ticking=false;
function onScroll(){
  var y=window.scrollY||0;
  if(header)header.classList.toggle('mp-scrolled',y>30);
  var docH=document.documentElement.scrollHeight-window.innerHeight;
  var pct=docH>0?Math.min(100,y/docH*100):0;
  railFill.style.height=pct+'%';
  railPin.style.top=pct+'%';
  stops.forEach(function(pair,i){
    var el=q(pair[0]);
    if(el)stopDots[i].classList.toggle('mp-passed',y+window.innerHeight*0.55>el.offsetTop);
  });
  if(!reduced&&hero&&y<hero.offsetHeight+140){
    if(heroPhoto)heroPhoto.style.transform='scale(1.1) translateY('+(y*0.14)+'px)';
    if(skyline)skyline.style.transform='translateY('+(y*0.22)+'px)';
  }
  ticking=false;
}
window.addEventListener('scroll',function(){
  if(!ticking){ticking=true;requestAnimationFrame(onScroll)}
},{passive:true});
window.addEventListener('resize',placeStops);
window.addEventListener('load',function(){placeStops();onScroll()});
placeStops();onScroll();

/* ---------- tilt cards (desktop) ---------- */
if(finePointer&&!reduced){
  qq('.service-grid article,.space-mosaic figure,.membership-flow > div').forEach(function(el){
    el.addEventListener('pointermove',function(e){
      var r=el.getBoundingClientRect();
      var x=(e.clientX-r.left)/r.width-0.5,yy=(e.clientY-r.top)/r.height-0.5;
      el.style.transform='perspective(950px) rotateX('+(-yy*5)+'deg) rotateY('+(x*5)+'deg) translateY(-6px)';
    });
    el.addEventListener('pointerleave',function(){el.style.transform=''});
  });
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

/* ---------- footer place card ---------- */
var footer=q('footer');
if(footer){
  var card=document.createElement('div');
  card.className='mp-end-card';
  card.innerHTML='<span><strong>HiLife</strong><small>555 Whitehall St SW · Atlanta, GA 30303</small></span>'
    +'<span class="mp-stars">★★★★★</span>'
    +'<a class="button" href="https://www.google.com/maps/dir/?api=1&destination=555+Whitehall+St+SW+Atlanta+GA+30303" target="_blank" rel="noopener">Directions</a>';
  footer.insertBefore(card,footer.firstChild);
}

/* ---------- gallery lightbox ---------- */
var shots=qq('.space-mosaic img,.service-grid .service-photo');
if(shots.length){
  var lb=document.createElement('div');
  lb.className='mp-lightbox';lb.setAttribute('role','dialog');lb.setAttribute('aria-modal','true');lb.setAttribute('aria-label','Studio photo viewer');
  lb.innerHTML='<button class="mp-lb-btn mp-lb-close" aria-label="Close">✕</button>'
    +'<button class="mp-lb-btn mp-lb-prev" aria-label="Previous photo">‹</button>'
    +'<figure style="margin:0;text-align:center"><img alt=""><figcaption></figcaption></figure>'
    +'<button class="mp-lb-btn mp-lb-next" aria-label="Next photo">›</button>'
    +'<span class="mp-lb-count"></span>';
  document.body.appendChild(lb);
  var lbImg=q('img',lb),lbCap=q('figcaption',lb),lbCount=q('.mp-lb-count',lb),idx=0;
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
    show(i);lb.classList.add('mp-open');
    document.body.style.overflow='hidden';
    q('.mp-lb-close',lb).focus();
  }
  function close(){
    lb.classList.remove('mp-open');
    document.body.style.overflow='';
  }
  shots.forEach(function(img,i){
    img.setAttribute('tabindex','0');
    img.setAttribute('role','button');
    img.setAttribute('aria-label','View photo: '+(img.alt||'HiLife studio'));
    img.addEventListener('click',function(){open(i)});
    img.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();open(i)}});
  });
  q('.mp-lb-close',lb).addEventListener('click',close);
  q('.mp-lb-prev',lb).addEventListener('click',function(){show(idx-1)});
  q('.mp-lb-next',lb).addEventListener('click',function(){show(idx+1)});
  lb.addEventListener('click',function(e){if(e.target===lb)close()});
  document.addEventListener('keydown',function(e){
    if(!lb.classList.contains('mp-open'))return;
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
})();
