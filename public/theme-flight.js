/* HiLife — Flight theme interactions. Scroll-driven night-city flight.
   Heavy damped inertia, long ease-outs, masked title rises. No bounce.
   Overlay after app.js. Remove the two theme tags in index.html to roll back. */
(function(){
'use strict';
var reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function q(s,r){return (r||document).querySelector(s)}
function qq(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))}
var hero=q('.hero');
function seeded(seed){return function(){seed=(seed*9301+49297)%233280;return seed/233280}}

/* ---------- preloader: ENTERING ATLANTA ---------- */
var motionOn=!reduced;
if(!reduced){
  var pre=document.createElement('div');
  pre.className='fl-preloader';pre.setAttribute('aria-hidden','true');
  var logo=q('.brand .logo img');
  pre.innerHTML=(logo?'<img class="fl-pre-logo" src="'+logo.src+'" alt="">':'')
    +'<div class="fl-pre-word">HILIFE</div>'
    +'<div class="fl-pre-bar"><div class="fl-pre-fill"></div></div>'
    +'<div class="fl-pre-count">000</div>'
    +'<div class="fl-pre-sub">ENTERING ATLANTA</div>';
  document.body.appendChild(pre);
  document.body.style.overflow='hidden';
  var fill=q('.fl-pre-fill',pre),count=q('.fl-pre-count',pre),start=null;
  function preStep(ts){
    if(!start)start=ts;
    var p=Math.min((ts-start)/1250,1);
    var eased=1-Math.pow(1-p,2);
    fill.style.width=(eased*100)+'%';
    count.textContent=('00'+Math.round(eased*100)).slice(-3);
    if(p<1){requestAnimationFrame(preStep)}
    else{
      pre.classList.add('fl-done');
      document.body.style.overflow='';
      setTimeout(function(){pre.remove()},1000);
    }
  }
  requestAnimationFrame(preStep);
}

/* ---------- pinned voxel city canvas ---------- */
var canvas=document.createElement('canvas');
canvas.className='fl-city';canvas.setAttribute('aria-hidden','true');
document.body.appendChild(canvas);
var grain=document.createElement('div');
grain.className='fl-grain';grain.setAttribute('aria-hidden','true');
document.body.appendChild(grain);
var ctx=canvas.getContext('2d');
var W=0,H=0,DPR=1;
function resize(){
  DPR=Math.min(window.devicePixelRatio||1,1.5);
  W=window.innerWidth;H=window.innerHeight;
  canvas.width=W*DPR;canvas.height=H*DPR;
  canvas.style.width=W+'px';canvas.style.height=H+'px';
  ctx.setTransform(DPR,0,0,DPR,0,0);
}
resize();
window.addEventListener('resize',resize);

var rand=seeded(55530303);
var DEPTH=900;
var buildings=[];
for(var i=0;i<110;i++){
  buildings.push({
    side:i%2?1:-1,
    z:rand()*DEPTH,
    lane:0.55+rand()*1.5,
    w:0.5+rand()*0.9,
    h:0.5+rand()*2.1,
    tone:rand(),
    winSeed:Math.floor(rand()*100000)
  });
}
var streaks=[];
for(var s=0;s<26;s++)streaks.push({side:s%2?1:-1,z:rand()*DEPTH,speed:0.6+rand()*1.4,warm:rand()>0.4});
var stars=[];
for(var t=0;t<90;t++)stars.push({x:rand(),y:rand()*0.45,r:rand()*1.3+0.3,a:0.25+rand()*0.6});

var camZ=0,camTarget=0,flightProgress=0,time=0;
function drawCity(){
  /* sky */
  var sky=ctx.createLinearGradient(0,0,0,H);
  sky.addColorStop(0,'#04070d');sky.addColorStop(0.55,'#071020');sky.addColorStop(1,'#0a1424');
  ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
  ctx.fillStyle='#cfe0f5';
  stars.forEach(function(st){
    ctx.globalAlpha=st.a*(0.7+0.3*Math.sin(time*0.001+st.x*40));
    ctx.beginPath();ctx.arc(st.x*W,st.y*H,st.r,0,6.283);ctx.fill();
  });
  ctx.globalAlpha=1;
  var cx=W/2,horizon=H*0.52;
  /* distant glow */
  var glow=ctx.createRadialGradient(cx,horizon,10,cx,horizon,W*0.55);
  glow.addColorStop(0,'rgba(255,179,122,0.20)');glow.addColorStop(0.5,'rgba(66,133,244,0.08)');glow.addColorStop(1,'rgba(0,0,0,0)');
  ctx.fillStyle=glow;ctx.fillRect(0,0,W,H);
  /* searchlights */
  if(motionOn){
    for(var b=0;b<2;b++){
      var bx=cx+(b?-1:1)*W*0.34,by=horizon-H*0.06;
      var ang=-Math.PI/2+Math.sin(time*0.00016+(b?2.4:0))*(b?-0.55:0.55);
      var len=H*0.85;
      var grad=ctx.createLinearGradient(bx,by,bx+Math.cos(ang)*len,by+Math.sin(ang)*len);
      grad.addColorStop(0,'rgba(126,240,193,0.16)');grad.addColorStop(1,'rgba(126,240,193,0)');
      ctx.fillStyle=grad;
      ctx.beginPath();
      ctx.moveTo(bx,by);
      ctx.lineTo(bx+Math.cos(ang-0.045)*len,by+Math.sin(ang-0.045)*len);
      ctx.lineTo(bx+Math.cos(ang+0.045)*len,by+Math.sin(ang+0.045)*len);
      ctx.closePath();ctx.fill();
    }
  }
  /* avenue beam */
  var beam=ctx.createLinearGradient(0,horizon,0,H);
  beam.addColorStop(0,'rgba(126,240,193,0.05)');beam.addColorStop(1,'rgba(126,240,193,0.14)');
  ctx.fillStyle=beam;
  ctx.beginPath();
  ctx.moveTo(cx-W*0.012,horizon);ctx.lineTo(cx+W*0.012,horizon);
  ctx.lineTo(cx+W*0.30,H);ctx.lineTo(cx-W*0.30,H);
  ctx.closePath();ctx.fill();
  /* avenue rings moving toward camera */
  ctx.strokeStyle='rgba(126,240,193,0.20)';ctx.lineWidth=1;
  for(var r=0;r<7;r++){
    var rz=((r*130-(camZ%130))+DEPTH)%DEPTH;
    var rp=1-rz/DEPTH;
    var ry=horizon+Math.pow(rp,2.2)*(H-horizon);
    var rw=W*0.012+Math.pow(rp,2.2)*W*0.30;
    ctx.globalAlpha=rp*0.7;
    ctx.beginPath();ctx.ellipse(cx,ry,rw,rw*0.16,0,0,6.283);ctx.stroke();
  }
  ctx.globalAlpha=1;
  /* buildings far to near */
  var sorted=buildings.slice().sort(function(a,b){
    return ((b.z-camZ+DEPTH)%DEPTH)-((a.z-camZ+DEPTH)%DEPTH);
  });
  sorted.forEach(function(bd){
    var dz=(bd.z-camZ+DEPTH)%DEPTH;
    if(dz<14)return;
    var scale=340/dz;
    var bw=bd.w*W*0.16*scale;
    var bh=bd.h*H*0.34*scale;
    if(bw<2||bh<3)return;
    var groundY=horizon+Math.pow(1-dz/DEPTH,1.6)*(H-horizon)*0.94;
    var x=cx+bd.side*(W*0.055*scale+bd.lane*W*0.085*scale)-bw/2;
    if(x+bw<-60||x>W+60)return;
    var topY=groundY-bh;
    var depthShade=Math.min(1,dz/DEPTH);
    var base=10+bd.tone*14+(1-depthShade)*10;
    var front='rgb('+Math.round(base*0.75)+','+Math.round(base*1.05)+','+Math.round(base*1.55)+')';
    var sideC='rgb('+Math.round(base*0.5)+','+Math.round(base*0.75)+','+Math.round(base*1.15)+')';
    var topC='rgb('+Math.round(base*1.15)+','+Math.round(base*1.5)+','+Math.round(base*2.0)+')';
    var dx=bd.side*-bw*0.34,dy=-bh*0.05-4*scale;
    /* inner side face */
    ctx.fillStyle=sideC;
    ctx.beginPath();
    var innerX=bd.side<0?x+bw:x;
    ctx.moveTo(innerX,topY);ctx.lineTo(innerX+dx,topY+dy);
    ctx.lineTo(innerX+dx,groundY+dy);ctx.lineTo(innerX,groundY);
    ctx.closePath();ctx.fill();
    /* front */
    ctx.fillStyle=front;ctx.fillRect(x,topY,bw,bh);
    /* roof */
    ctx.fillStyle=topC;
    ctx.beginPath();
    ctx.moveTo(x,topY);ctx.lineTo(x+dx,topY+dy);ctx.lineTo(x+bw+dx,topY+dy);ctx.lineTo(x+bw,topY);
    ctx.closePath();ctx.fill();
    /* windows */
    if(bw>14&&bh>20){
      var wr=seeded(bd.winSeed);
      var cols=Math.max(2,Math.floor(bw/13)),rows=Math.max(3,Math.floor(bh/17));
      for(var c=0;c<cols;c++)for(var rw2=0;rw2<rows;rw2++){
        var lit=wr();
        if(lit<0.42){
          var warm=wr()>0.35;
          ctx.fillStyle=warm?'rgba(255,205,140,'+(0.35+wr()*0.6)+')':'rgba(180,215,255,'+(0.3+wr()*0.55)+')';
          var wx=x+4+c*((bw-8)/cols),wy=topY+6+rw2*((bh-12)/rows);
          ctx.fillRect(wx,wy,Math.max(1.4,bw/cols*0.42),Math.max(1.8,bh/rows*0.4));
        }
      }
    }
    /* rooftop beacon on tall near buildings */
    if(bd.h>2.1&&dz<320){
      ctx.fillStyle='rgba(255,77,66,'+(0.45+0.55*Math.abs(Math.sin(time*0.002+bd.winSeed)))+')';
      ctx.beginPath();ctx.arc(x+bw/2+dx/2,topY+dy-2,2.2,0,6.283);ctx.fill();
    }
  });
  /* traffic streaks */
  if(motionOn){
    streaks.forEach(function(st){
      st.z-=st.speed*2.1;
      if(st.z<8){st.z=DEPTH;st.side=Math.random()>0.5?1:-1}
      var dz=st.z,scale=340/dz;
      var y=horizon+Math.pow(1-dz/DEPTH,1.6)*(H-horizon)*0.94;
      var x=cx+st.side*W*0.045*scale;
      var len=26*scale;
      var grad=ctx.createLinearGradient(x,y-len,x,y);
      var col=st.warm?'255,170,90':'220,235,255';
      grad.addColorStop(0,'rgba('+col+',0)');grad.addColorStop(1,'rgba('+col+',0.75)');
      ctx.strokeStyle=grad;ctx.lineWidth=Math.max(1,2.4*scale*0.14);
      ctx.beginPath();ctx.moveTo(x,y-len);ctx.lineTo(x,y);ctx.stroke();
    });
  }
  /* vignette */
  var vig=ctx.createRadialGradient(cx,H/2,H*0.35,cx,H/2,H*0.95);
  vig.addColorStop(0,'rgba(0,0,0,0)');vig.addColorStop(1,'rgba(2,4,8,0.55)');
  ctx.fillStyle=vig;ctx.fillRect(0,0,W,H);
}

/* ---------- stops, counter, ticks, live pill, pause ---------- */
var stops=[
  ['.hero','Whitehall Street SW',null,'#ffb37a'],
  ['#spaces','The Space','Stop 01 — The Space','#ffb37a'],
  ['#services','Services','Stop 02 — Services','#fbbf24'],
  ['#listen','Listen','Stop 03 — Listen','#c4b5fd'],
  ['#rates','Rates','Stop 04 — Rates','#86efac'],
  ['#merch','Merch','Stop 05 — Merch','#fda4af'],
  ['#contact','Pull Up','Stop 06 — Pull Up','#ffb37a'],
  ['#location','555 Whitehall St SW','Final stop — 555 Whitehall St SW','#67e8f9']
];
stops.forEach(function(pair){
  if(!pair[2])return;
  var sec=q(pair[0]);if(!sec)return;
  var tag=document.createElement('div');
  tag.className='fl-stop-eyebrow';tag.textContent=pair[2];
  tag.style.color=pair[3];
  sec.insertBefore(tag,sec.firstChild);
});
var counter=document.createElement('div');
counter.className='fl-counter';counter.setAttribute('aria-hidden','true');
counter.innerHTML='<strong>01</strong> / 08';
document.body.appendChild(counter);
var ticks=document.createElement('div');
ticks.className='fl-ticks';ticks.setAttribute('aria-hidden','true');
var tickEls=stops.map(function(){
  var d=document.createElement('div');d.className='fl-tick';
  ticks.appendChild(d);return d;
});
document.body.appendChild(ticks);
var live=document.createElement('div');
live.className='fl-live';live.setAttribute('aria-hidden','true');
live.innerHTML='<span class="fl-dot"></span>LIVE IN ATLANTA';
document.body.appendChild(live);
var pauseBtn=document.createElement('button');
pauseBtn.className='fl-pause';pauseBtn.type='button';
pauseBtn.textContent=motionOn?'Pause motion':'Play motion';
document.body.appendChild(pauseBtn);
pauseBtn.addEventListener('click',function(){
  motionOn=!motionOn;
  pauseBtn.textContent=motionOn?'Pause motion':'Play motion';
  grain.style.display=motionOn?'':'none';
  if(!motionOn)drawCity();
});
var activeStop=0;
function setActiveStop(i){
  if(i===activeStop)return;
  activeStop=i;
  tickEls.forEach(function(d,j){d.classList.toggle('fl-active',j===i)});
  counter.innerHTML='<strong>'+('0'+(i+1)).slice(-2)+'</strong> / 08';
  counter.classList.toggle('fl-show',i>0);
  live.classList.toggle('fl-docked',i>0);
}
tickEls[0].classList.add('fl-active');
if('IntersectionObserver' in window){
  var ioStop=new IntersectionObserver(function(entries){
    entries.forEach(function(en){
      if(en.isIntersecting)setActiveStop(Number(en.target.getAttribute('data-fl-stop')));
    });
  },{rootMargin:'-38% 0px -52% 0px'});
  stops.forEach(function(pair,i){
    var el=q(pair[0]);if(!el)return;
    el.setAttribute('data-fl-stop',i);
    ioStop.observe(el);
  });
}

/* ---------- masked title rises + ghost stagger ---------- */
qq('.section h2').forEach(function(h){
  var mask=document.createElement('span');
  mask.className='fl-mask';
  var inner=document.createElement('span');
  while(h.firstChild)inner.appendChild(h.firstChild);
  mask.appendChild(inner);
  h.appendChild(mask);
});
if('IntersectionObserver' in window&&!reduced){
  var ioTitle=new IntersectionObserver(function(entries){
    entries.forEach(function(en){
      if(!en.isIntersecting)return;
      ioTitle.unobserve(en.target);
      var sec=en.target.closest('.section');
      var eyebrow=sec?q('.fl-stop-eyebrow',sec):null;
      if(eyebrow)eyebrow.classList.add('fl-in');
      setTimeout(function(){en.target.classList.add('fl-in')},160);
    });
  },{threshold:0.35});
  qq('.fl-mask').forEach(function(m){ioTitle.observe(m)});
}else{
  qq('.fl-mask,.fl-stop-eyebrow').forEach(function(el){el.classList.add('fl-in')});
}

/* ---------- ghost-fade reveals ---------- */
var groups=[
  '.rate-highlights > *','.credits-heading','.logo-ticker',
  '#spaces > div:first-child','.section-head',
  '#services .service-grid article','.membership-flow > div',
  '.membership-qualification,.compact-rate-note,.booking-notes',
  '#merch > p','#merch .service-grid article',
  '.contact-grid > div','.inquiry-disclosure',
  '#location > div:first-child','.map-frame',
  '.session-snapshot .text-link','footer > *'
];
if(!reduced&&'IntersectionObserver' in window){
  var io=new IntersectionObserver(function(entries){
    entries.forEach(function(en){
      if(!en.isIntersecting)return;
      var el=en.target;io.unobserve(el);
      el.classList.add('fl-in');
      setTimeout(function(){
        el.classList.remove('fl-reveal','fl-in');
        el.style.removeProperty('--fl-d');
      },1900);
    });
  },{threshold:0.1,rootMargin:'0px 0px -6% 0px'});
  groups.forEach(function(sel){
    qq(sel).forEach(function(el,i){
      el.classList.add('fl-reveal');
      el.style.setProperty('--fl-d',Math.min(i*0.13,0.65)+'s');
      io.observe(el);
    });
  });
  var ioImg=new IntersectionObserver(function(entries){
    entries.forEach(function(en){
      if(en.isIntersecting){en.target.classList.add('fl-in');ioImg.unobserve(en.target)}
    });
  },{threshold:0.16});
  qq('.space-mosaic figure').forEach(function(fig,i){
    fig.classList.add('fl-img-reveal');
    fig.style.transitionDelay=(i*0.18)+'s';
    ioImg.observe(fig);
  });
  var rates=q('#rates');
  if(rates){
    var io2=new IntersectionObserver(function(en){
      if(en[0].isIntersecting){var art=q('.signal-art',rates);if(art)art.classList.add('fl-live');io2.disconnect()}
    },{threshold:0.15});
    io2.observe(rates);
  }
}

/* ---------- the flight loop: damped inertia ---------- */
var header=q('header'),heroPhoto=q('.hero-photo'),heroContent=q('.hero-content');
var listenRows=qq('.listen-list li');
function frame(ts){
  time=ts||0;
  var y=window.scrollY||0;
  var docH=document.documentElement.scrollHeight-window.innerHeight;
  flightProgress=docH>0?Math.min(1,Math.max(0,y/docH)):0;
  camTarget=flightProgress*DEPTH*2.6;
  /* heavy damped glide: camera eases toward scroll target, keeps moving after input ends */
  camZ+=(camTarget-camZ)*(reduced?1:0.045);
  if(Math.abs(camTarget-camZ)<0.02)camZ=camTarget;
  if(motionOn||reduced)drawCity();
  if(header)header.classList.toggle('fl-scrolled',y>30);
  /* scroll-scrubbed hero dim, line by line feel via content fade + photo drift */
  if(hero&&heroContent){
    var hp=Math.min(1,Math.max(0,y/(hero.offsetHeight*0.85)));
    heroContent.style.opacity=String(1-hp*0.92);
    heroContent.style.transform='translateY('+(-hp*46)+'px)';
    if(heroPhoto)heroPhoto.style.transform='scale(1.08) translateY('+(y*0.12)+'px)';
  }
  /* listen rows dim to bright as they cross mid-viewport */
  var mid=window.innerHeight*0.62;
  listenRows.forEach(function(li){
    var r=li.getBoundingClientRect();
    li.classList.toggle('fl-bright',r.top<mid&&r.bottom>window.innerHeight*0.18);
  });
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

/* ---------- membership price count-up, slow ---------- */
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
        var p=Math.min((ts-start)/1500,1);
        var eased=1-Math.pow(1-p,3);
        el.textContent='$'+Math.round(target*eased);
        if(p<1)requestAnimationFrame(step);else el.textContent=original;
      }
      requestAnimationFrame(step);
    },{threshold:0.4});
    io3.observe(el);
  });
}

/* ---------- footer: you have arrived ---------- */
var footer=q('footer');
if(footer){
  var card=document.createElement('div');
  card.className='fl-arrived';
  card.innerHTML='<span><strong>You have arrived. HiLife.</strong><small>555 Whitehall St SW · Atlanta, GA 30303</small></span>'
    +'<span class="fl-stars">★★★★★</span>'
    +'<a class="button" href="https://www.google.com/maps/dir/?api=1&destination=555+Whitehall+St+SW+Atlanta+GA+30303" target="_blank" rel="noopener">Directions</a>';
  footer.insertBefore(card,footer.firstChild);
}

/* ---------- gallery lightbox ---------- */
var shots=qq('.space-mosaic img,.service-grid .service-photo');
if(shots.length){
  var lb=document.createElement('div');
  lb.className='fl-lightbox';lb.setAttribute('role','dialog');lb.setAttribute('aria-modal','true');lb.setAttribute('aria-label','Studio photo viewer');
  lb.innerHTML='<button class="fl-lb-btn fl-lb-close" aria-label="Close">✕</button>'
    +'<button class="fl-lb-btn fl-lb-prev" aria-label="Previous photo">‹</button>'
    +'<figure style="margin:0;text-align:center"><img alt=""><figcaption></figcaption></figure>'
    +'<button class="fl-lb-btn fl-lb-next" aria-label="Next photo">›</button>'
    +'<span class="fl-lb-count"></span>';
  document.body.appendChild(lb);
  var lbImg=q('img',lb),lbCap=q('figcaption',lb),lbCount=q('.fl-lb-count',lb),idx=0;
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
    show(i);lb.classList.add('fl-open');
    document.body.style.overflow='hidden';
    q('.fl-lb-close',lb).focus();
  }
  function close(){
    lb.classList.remove('fl-open');
    document.body.style.overflow='';
  }
  shots.forEach(function(img,i){
    img.setAttribute('tabindex','0');
    img.setAttribute('role','button');
    img.setAttribute('aria-label','View photo: '+(img.alt||'HiLife studio'));
    img.addEventListener('click',function(){open(i)});
    img.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();open(i)}});
  });
  q('.fl-lb-close',lb).addEventListener('click',close);
  q('.fl-lb-prev',lb).addEventListener('click',function(){show(idx-1)});
  q('.fl-lb-next',lb).addEventListener('click',function(){show(idx+1)});
  lb.addEventListener('click',function(e){if(e.target===lb)close()});
  document.addEventListener('keydown',function(e){
    if(!lb.classList.contains('fl-open'))return;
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
