/* HiLife — Editorial theme interactions. Overlay after app.js.
   Remove the two theme tags in index.html to roll back. */
(function(){
'use strict';
var reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var finePointer=window.matchMedia('(pointer: fine)').matches;
function q(s,r){return (r||document).querySelector(s)}
function qq(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))}
var hero=q('.hero');

/* ---------- scroll progress hairline ---------- */
var progress=document.createElement('div');
progress.className='ed-progress';progress.setAttribute('aria-hidden','true');
document.body.appendChild(progress);

/* ---------- hero headline letter stagger ---------- */
var h1=q('.hero h1');
if(h1&&!reduced){
  h1.setAttribute('aria-label',h1.textContent.replace(/\s+/g,' ').trim());
  var first=h1.firstChild;
  if(first&&first.nodeType===3){
    var frag=document.createDocumentFragment();
    first.textContent.split('').forEach(function(ch,i){
      var s=document.createElement('span');
      s.className='ed-letter';s.textContent=ch;
      s.style.setProperty('--ed-i',i);
      s.setAttribute('aria-hidden','true');
      frag.appendChild(s);
    });
    h1.replaceChild(frag,first);
  }
}

/* ---------- marquee under hero ---------- */
if(hero){
  var items=['Recording','Mixing','Mastering','Video','Events','Atlanta, GA'];
  var half=items.map(function(w,i){
    var cls=i%3===1?'ed-outline':(i%3===2?'ed-serif':'');
    return '<span class="'+cls+'">'+w+' ✳</span>';
  }).join('');
  var marquee=document.createElement('div');
  marquee.className='ed-marquee';marquee.setAttribute('aria-hidden','true');
  marquee.innerHTML='<div class="ed-marquee-track">'+half+half+'</div>';
  hero.parentNode.insertBefore(marquee,hero.nextSibling);
}

/* ---------- numbered eyebrows + ghost numerals ---------- */
var sectionIds=['#spaces','#services','#listen','#rates','#merch','#contact','#location'];
var ghostNums=[];
sectionIds.forEach(function(id,i){
  var sec=q(id);if(!sec)return;
  var num=('0'+(i+1)).slice(-2);
  var eyebrow=q('.eyebrow',sec);
  if(eyebrow){
    var idx=document.createElement('span');
    idx.className='ed-index';idx.textContent=num+' / ';
    eyebrow.insertBefore(idx,eyebrow.firstChild);
  }
  var ghost=document.createElement('div');
  ghost.className='ed-ghost-num';ghost.textContent=num;ghost.setAttribute('aria-hidden','true');
  sec.insertBefore(ghost,sec.firstChild);
  ghostNums.push({sec:sec,el:ghost});
});

/* ---------- scroll reveal + image clip reveal ---------- */
var groups=[
  ['.rate-highlights > *','ed-up'],
  ['.credits-heading','ed-up'],['.logo-ticker','ed-left'],
  ['#spaces > div:first-child','ed-left'],
  ['.section-head','ed-up'],
  ['#services .service-grid article','ed-up'],
  ['.listen-list li','ed-left'],
  ['.membership-flow > div','ed-zoom'],
  ['.membership-qualification,.compact-rate-note,.booking-notes','ed-up'],
  ['#merch > p','ed-up'],['#merch .service-grid article','ed-up'],
  ['.contact-grid > div','ed-left'],['.inquiry-disclosure','ed-right'],
  ['#location > div:first-child','ed-left'],['.map-frame','ed-right'],
  ['.session-snapshot .text-link','ed-up'],
  ['footer > *','ed-up']
];
if(!reduced&&'IntersectionObserver' in window){
  var io=new IntersectionObserver(function(entries){
    entries.forEach(function(en){
      if(!en.isIntersecting)return;
      var el=en.target;io.unobserve(el);
      el.classList.add('ed-in');
      setTimeout(function(){
        el.classList.remove('ed-reveal','ed-up','ed-left','ed-right','ed-zoom','ed-in');
        el.style.removeProperty('--ed-d');
      },1700);
    });
  },{threshold:0.1,rootMargin:'0px 0px -6% 0px'});
  groups.forEach(function(g){
    qq(g[0]).forEach(function(el,i){
      el.classList.add('ed-reveal',g[1]);
      el.style.setProperty('--ed-d',Math.min(i*0.09,0.54)+'s');
      io.observe(el);
    });
  });
  var ioImg=new IntersectionObserver(function(entries){
    entries.forEach(function(en){
      if(en.isIntersecting){en.target.classList.add('ed-in');ioImg.unobserve(en.target)}
    });
  },{threshold:0.18});
  qq('.space-mosaic figure').forEach(function(fig,i){
    fig.classList.add('ed-img-reveal');
    fig.style.transitionDelay=(i*0.14)+'s';
    ioImg.observe(fig);
  });
  var rates=q('#rates');
  if(rates){
    var io2=new IntersectionObserver(function(en){
      if(en[0].isIntersecting){var art=q('.signal-art',rates);if(art)art.classList.add('ed-live');io2.disconnect()}
    },{threshold:0.15});
    io2.observe(rates);
  }
}

/* ---------- scroll: header, progress, parallax, ghost drift ---------- */
var header=q('header'),heroPhoto=q('.hero-photo');
var ticking=false;
function onScroll(){
  var y=window.scrollY||0;
  if(header)header.classList.toggle('ed-scrolled',y>30);
  var docH=document.documentElement.scrollHeight-window.innerHeight;
  progress.style.transform='scaleX('+(docH>0?Math.min(1,y/docH):0)+')';
  if(!reduced){
    if(hero&&heroPhoto&&y<hero.offsetHeight+140){
      heroPhoto.style.transform='scale(1.08) translateY('+(y*0.16)+'px)';
    }
    ghostNums.forEach(function(g){
      var r=g.sec.getBoundingClientRect();
      if(r.bottom>0&&r.top<window.innerHeight){
        var drift=(r.top-window.innerHeight/2)*-0.08;
        g.el.style.transform='translateY('+drift.toFixed(1)+'px)';
      }
    });
  }
  ticking=false;
}
window.addEventListener('scroll',function(){
  if(!ticking){ticking=true;requestAnimationFrame(onScroll)}
},{passive:true});
onScroll();

/* ---------- magnetic buttons + cursor glow (desktop) ---------- */
if(finePointer&&!reduced){
  qq('.button').forEach(function(el){
    el.addEventListener('pointermove',function(e){
      var r=el.getBoundingClientRect();
      var x=(e.clientX-r.left)/r.width-0.5,yy=(e.clientY-r.top)/r.height-0.5;
      el.style.transform='translate('+(x*12)+'px,'+(yy*9-2)+'px)';
    });
    el.addEventListener('pointerleave',function(){el.style.transform=''});
  });
  var glow=document.createElement('div');
  glow.className='ed-glow';glow.setAttribute('aria-hidden','true');
  document.body.appendChild(glow);
  window.addEventListener('pointermove',function(e){
    glow.style.left=e.clientX+'px';
    glow.style.top=e.clientY+'px';
    glow.style.opacity='1';
  },{passive:true});
  document.addEventListener('mouseleave',function(){glow.style.opacity='0'});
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

/* ---------- footer wordmark + address ---------- */
var footer=q('footer');
if(footer){
  var mark=document.createElement('div');
  mark.className='ed-wordmark';mark.setAttribute('aria-hidden','true');
  mark.innerHTML='Hi<em>Life</em>';
  footer.insertBefore(mark,footer.firstChild);
  var addr=document.createElement('div');
  addr.className='ed-footer-addr';
  addr.textContent='555 Whitehall St SW · Atlanta, GA 30303';
  footer.insertBefore(addr,mark.nextSibling);
}

/* ---------- gallery lightbox ---------- */
var shots=qq('.space-mosaic img,.service-grid .service-photo');
if(shots.length){
  var lb=document.createElement('div');
  lb.className='ed-lightbox';lb.setAttribute('role','dialog');lb.setAttribute('aria-modal','true');lb.setAttribute('aria-label','Studio photo viewer');
  lb.innerHTML='<button class="ed-lb-btn ed-lb-close" aria-label="Close">✕</button>'
    +'<button class="ed-lb-btn ed-lb-prev" aria-label="Previous photo">‹</button>'
    +'<figure style="margin:0;text-align:center"><img alt=""><figcaption></figcaption></figure>'
    +'<button class="ed-lb-btn ed-lb-next" aria-label="Next photo">›</button>'
    +'<span class="ed-lb-count"></span>';
  document.body.appendChild(lb);
  var lbImg=q('img',lb),lbCap=q('figcaption',lb),lbCount=q('.ed-lb-count',lb),idx=0;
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
    show(i);lb.classList.add('ed-open');
    document.body.style.overflow='hidden';
    q('.ed-lb-close',lb).focus();
  }
  function close(){
    lb.classList.remove('ed-open');
    document.body.style.overflow='';
  }
  shots.forEach(function(img,i){
    img.setAttribute('tabindex','0');
    img.setAttribute('role','button');
    img.setAttribute('aria-label','View photo: '+(img.alt||'HiLife studio'));
    img.addEventListener('click',function(){open(i)});
    img.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();open(i)}});
  });
  q('.ed-lb-close',lb).addEventListener('click',close);
  q('.ed-lb-prev',lb).addEventListener('click',function(){show(idx-1)});
  q('.ed-lb-next',lb).addEventListener('click',function(){show(idx+1)});
  lb.addEventListener('click',function(e){if(e.target===lb)close()});
  document.addEventListener('keydown',function(e){
    if(!lb.classList.contains('ed-open'))return;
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
