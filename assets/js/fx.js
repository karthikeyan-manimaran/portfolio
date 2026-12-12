/* Redesign interactions: boot, split text, scroll-scrubbed scenes (hero takeoff, profile text, slope simulator,
   flight-log path, horizontal demo reel, marquee), 3D loadout ring, flip cards, cursor, waypoint rail. */
(function(){
'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const doc=document.documentElement;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine=matchMedia('(pointer:fine)').matches;
const desk=()=>innerWidth>=1024;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const easeOut=t=>1-Math.pow(1-t,3);

/* ---------- boot ---------- */
const boot=$('#boot');
if(boot){
  if(doc.classList.contains('booted')||reduce)boot.remove();
  else{try{sessionStorage.setItem('booted','1')}catch(e){}setTimeout(()=>boot.remove(),3300)}
}

/* ---------- split text ---------- */
function splitWords(el){
  let i=0;
  const walk=node=>[...node.childNodes].forEach(n=>{
    if(n.nodeType===3){
      const frag=document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(p=>{
        if(!p)return;
        if(/^\s+$/.test(p)){frag.appendChild(document.createTextNode(p));return}
        const w=document.createElement('span');w.className='w';
        const wi=document.createElement('span');wi.className='wi';wi.style.setProperty('--i',i++);wi.textContent=p;
        w.appendChild(wi);frag.appendChild(w);
      });
      n.replaceWith(frag);
    }else if(n.nodeType===1)walk(n);
  });
  walk(el);
}
const inIO=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');inIO.unobserve(e.target)}}),{threshold:.2});
$$('.split-words').forEach(el=>{splitWords(el);inIO.observe(el)});
$$('.split-chars').forEach(el=>{
  const t=el.textContent;el.textContent='';
  [...t].forEach((c,i)=>{const s=document.createElement('span');s.className='chr';s.style.setProperty('--i',i);s.textContent=c;el.appendChild(s)});
});

/* ---------- role scrambler ---------- */
const scr=$('.scramble');
if(scr){
  const words=scr.dataset.words.split('|'),G='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/<>_+';let wi=0;
  const to=(target)=>{
    if(reduce){scr.textContent=target;return}
    const from=scr.textContent,len=Math.max(from.length,target.length),t0=performance.now(),dur=900;
    const step=now=>{
      const p=clamp((now-t0)/dur);let out='';
      for(let i=0;i<len;i++){
        const rev=p*len*1.25-i*.25;
        if(rev>=1)out+=target[i]||'';
        else if(rev>0)out+=target[i]===' '?' ':`<span class="sc">${G[(Math.random()*G.length)|0]}</span>`;
        else out+=from[i]||'';
      }
      scr.innerHTML=out;if(p<1)requestAnimationFrame(step);else scr.textContent=target;
    };requestAnimationFrame(step);
  };
  setInterval(()=>{if(!document.hidden){wi=(wi+1)%words.length;to(words[wi])}},3000);
}

/* ---------- scroll-scrubbed profile statement ---------- */
const scrub=$('.scrub');let scrubWords=[];
if(scrub){
  const walk=node=>[...node.childNodes].forEach(n=>{
    if(n.nodeType===3){
      const frag=document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(p=>{if(!p)return;if(/^\s+$/.test(p)){frag.appendChild(document.createTextNode(p));return}
        const s=document.createElement('span');s.className='sw';s.textContent=p;frag.appendChild(s)});
      n.replaceWith(frag);
    }else if(n.nodeType===1)walk(n);
  });
  walk(scrub);scrubWords=$$('.sw',scrub);
}

/* ---------- counters + gauge ticks ---------- */
const fmt=(v,d)=>d?v.toFixed(d):String(Math.round(v));
const cIO=new IntersectionObserver(es=>es.forEach(e=>{
  if(!e.isIntersecting)return;cIO.unobserve(e.target);
  const el=e.target,to=+el.dataset.to,d=+(el.dataset.dec||0);if(reduce)return;
  const t0=performance.now();
  const step=now=>{const p=clamp((now-t0)/1700);el.textContent=fmt(to*easeOut(p),d);if(p<1)requestAnimationFrame(step)};
  el.textContent=fmt(0,d);requestAnimationFrame(step);
}),{threshold:.6});
$$('.count').forEach(el=>cIO.observe(el));
$$('.g-ticks').forEach(g=>{
  let h='';
  for(let i=0;i<48;i++){const a=i/48*Math.PI*2,maj=i%6===0,r1=maj?55:57,r2=60;
    h+=`<line class="${maj?'maj':''}" x1="${(60+Math.cos(a)*r1).toFixed(2)}" y1="${(60+Math.sin(a)*r1).toFixed(2)}" x2="${(60+Math.cos(a)*r2).toFixed(2)}" y2="${(60+Math.sin(a)*r2).toFixed(2)}"/>`}
  g.innerHTML=h;
});

/* ---------- loadout ring (desktop: 3D carousel, drag to spin) ---------- */
const ring=$('.ring3d'),ringStage=$('.ring-stage');
const panels=ring?$$('.rpanel',ring):[];
panels.forEach((p,k)=>p.style.setProperty('--k',k));
const R={ry:0,v:0,drag:false,x0:0,hover:false,vis:false,last:0};
if(ringStage){
  new IntersectionObserver(([e])=>R.vis=e.isIntersecting).observe(ringStage);
  ringStage.addEventListener('pointerenter',()=>R.hover=true);
  ringStage.addEventListener('pointerleave',()=>R.hover=false);
  ringStage.addEventListener('pointerdown',e=>{if(!desk())return;R.drag=true;R.x0=e.clientX;R.v=0;ringStage.classList.add('drag');ringStage.setPointerCapture(e.pointerId)});
  ringStage.addEventListener('pointermove',e=>{if(!R.drag)return;const dx=e.clientX-R.x0;R.x0=e.clientX;R.ry+=dx*.28;R.v=dx*.28});
  const up=()=>{R.drag=false;ringStage.classList.remove('drag')};
  ringStage.addEventListener('pointerup',up);ringStage.addEventListener('pointercancel',up);
}
function ringFrame(dt){
  if(!ring||!desk()||!R.vis)return;
  if(!R.drag){R.v*=Math.pow(.92,dt/16);R.ry+=R.v+(reduce||R.hover?0:-dt*.006)}
  ring.style.setProperty('--ry',R.ry.toFixed(2)+'deg');
  let best=-2,bi=0;
  panels.forEach((p,k)=>{const f=Math.cos((k*51.4286+R.ry)*Math.PI/180);p.style.setProperty('--f',((f+1)/2).toFixed(3));if(f>best){best=f;bi=k}});
  panels.forEach((p,k)=>p.classList.toggle('front',k===bi));
}

/* ---------- capstone slope simulator ---------- */
const story=$('#story');
const chaps=$$('.chap'),simSteps=$$('.sim-steps i');
const sim={drone:$('#sim-drone'),ground:$('#sim-ground'),tilts:$$('.sim-tilt'),props:$$('.sim-prop'),thrust:$$('.sim-thrust'),
  slide:$('#sim-slide'),arc:$('#sim-arc'),arcT:$('#sim-arc-t'),tag:$('#sim-tag'),r:{}};
$$('[data-r]').forEach(b=>sim.r[b.dataset.r]=b);
let lastChap=-1,simVis=false;
if(story)new IntersectionObserver(([e])=>simVis=e.isIntersecting).observe(story);
function simUpdate(p,now){
  if(!sim.drone)return;
  const p1=clamp(p/.3),p2=clamp((p-.34)/.28),p3=clamp((p-.68)/.26);
  const slope=18*ease(p1),tilt=-slope*ease(p2)*(1-ease(p3)),body=slope*(1-ease(p3)),lift=ease(p3)*120;
  const thr=body+tilt,err=Math.abs(thr);
  const P=[320,300];
  sim.ground.setAttribute('transform',`rotate(${slope.toFixed(2)} ${P[0]} ${P[1]})`);
  sim.drone.setAttribute('transform',`translate(${P[0]} ${(P[1]-lift).toFixed(1)}) rotate(${body.toFixed(2)}) translate(0 -50)`);
  sim.tilts.forEach(g=>g.setAttribute('transform',`rotate(${tilt.toFixed(2)})`));
  const spin=20+26*Math.abs(Math.sin(now/45));
  sim.props.forEach((e,i)=>e.setAttribute('rx',(i?spin:46+20-spin).toFixed(1)));
  const col=err>2?'rgb(var(--bad))':'rgb(var(--ice))';
  sim.thrust.forEach(l=>{l.style.stroke=col;l.setAttribute('y2',(-110-lift*.2).toFixed(1))});
  const s=slope*Math.PI/180,so=clamp(ease(p1)*1.6-.4)*(1-ease(p2));
  sim.slide.setAttribute('opacity',so.toFixed(2));
  sim.slide.setAttribute('transform',`translate(${(P[0]+170*Math.cos(s)).toFixed(1)} ${(P[1]+170*Math.sin(s)+16).toFixed(1)}) rotate(${slope.toFixed(2)})`);
  if(slope>1&&p3<.6){
    sim.arc.setAttribute('d',`M${P[0]+110} ${P[1]} A110 110 0 0 1 ${(P[0]+110*Math.cos(s)).toFixed(1)} ${(P[1]+110*Math.sin(s)).toFixed(1)}`);
    sim.arcT.setAttribute('x',P[0]+122);sim.arcT.setAttribute('y',P[1]+(110*Math.sin(s/2))+6);sim.arcT.textContent=slope.toFixed(0)+'°';
    sim.arc.style.opacity=sim.arcT.style.opacity=1-ease(p3)*1.6;
  }else{sim.arc.setAttribute('d','');sim.arcT.textContent=''}
  const ch=p<.34?0:p<.68?1:2;
  sim.tag.textContent=['PHASE 1 · LANDED ON A SLOPE — THRUST LEANS','PHASE 2 · MOUNTS COUNTER-TILT','PHASE 3 · LIFT-OFF, THRUST VERTICAL'][ch];
  sim.r.slope&&(sim.r.slope.textContent=slope.toFixed(1)+'°');
  sim.r.err&&(sim.r.err.textContent=err.toFixed(1)+'°',sim.r.err.style.color=err>2?'rgb(var(--bad))':'');
  sim.r.tilt&&(sim.r.tilt.textContent=tilt.toFixed(1)+'°');
  sim.r.lat&&(sim.r.lat.textContent=(90-83.3*ease(p3)).toFixed(1)+' ms');
  if(ch!==lastChap){lastChap=ch;chaps.forEach((c,i)=>c.classList.toggle('on',i===ch));simSteps.forEach((d,i)=>d.classList.toggle('on',i<=ch))}
}

/* ---------- blueprint tabs ---------- */
const figs=$$('.bp-body>figure'),tabs=$$('.bp-tabs [data-bp]');
const showFig=i=>{figs.forEach((f,k)=>f.classList.toggle('on',k===i));tabs.forEach((t,k)=>{t.setAttribute('aria-selected',k===i);t.tabIndex=k===i?0:-1})};
if(figs.length){showFig(0);
  tabs.forEach((t,k)=>{t.addEventListener('click',()=>showFig(k));
    t.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){const n=(k+(e.key==='ArrowRight'?1:tabs.length-1))%tabs.length;showFig(n);tabs[n].focus()}})});
}

/* ---------- flip cards ---------- */
$$('.medal-in').forEach(b=>{
  b.addEventListener('click',()=>{const m=b.parentElement,on=!m.classList.contains('flipped');m.classList.toggle('flipped',on);b.setAttribute('aria-pressed',on);
    b.classList.add('flipping');setTimeout(()=>b.classList.remove('flipping'),900)});
  if(fine&&!reduce){
    b.addEventListener('pointermove',e=>{const r=b.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
      b.classList.add('tilting');b.style.setProperty('--ry',(x*14).toFixed(2)+'deg');b.style.setProperty('--rx',(-y*10).toFixed(2)+'deg')});
    b.addEventListener('pointerleave',()=>{b.classList.remove('tilting');b.style.removeProperty('--ry');b.style.removeProperty('--rx')});
  }
});

/* ---------- demo reel ---------- */
const reel=$('#demos'),track=$('.reel-track'),reelCards=track?$$('.reel-card,.reel-end',track):[],reelCount=$('.reel-count b'),reelBar=$('.reel-progress');
let reelDist=0;
function sizeReel(){
  if(!reel)return;
  if(!desk()){reel.style.height='';track.style.transform='';reelCards.forEach(c=>{c.style.removeProperty('--cy');c.style.removeProperty('--cs')});return}
  track.style.transform='';
  reelDist=Math.max(0,track.scrollWidth-innerWidth+Math.max(40,(innerWidth-1280)/2+40));
  reel.style.height=(innerHeight+reelDist)+'px';
}
function reelFrame(){
  if(!reel)return;
  let p;
  if(desk()){
    const r=reel.getBoundingClientRect();if(r.bottom<-50||r.top>innerHeight+50)return;
    p=clamp(-r.top/Math.max(1,r.height-innerHeight));
    track.style.transform=`translate3d(${(-p*reelDist).toFixed(1)}px,0,0)`;
    reelCards.forEach(c=>{const b=c.getBoundingClientRect(),d=((b.left+b.width/2)-innerWidth/2)/innerWidth;
      c.style.setProperty('--cy',clamp(-d*34,-28,28).toFixed(2)+'deg');c.style.setProperty('--cs',(1-Math.min(Math.abs(d),1)*.14).toFixed(3))});
  }else p=clamp(track.scrollLeft/Math.max(1,track.scrollWidth-track.clientWidth));
  reelBar&&reelBar.style.setProperty('--rp',p.toFixed(3));
  if(reelCount){const n=Math.min(3,1+Math.round(p*3));reelCount.textContent='0'+n}
}
addEventListener('resize',sizeReel);addEventListener('load',sizeReel);sizeReel();

/* ---------- contact: clock + copy ---------- */
const clock=$('#clock');
if(clock){const f=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit'});const t=()=>clock.textContent=f.format(new Date())+' IST';t();setInterval(t,20000)}
const cbtn=$('[data-copy-btn]'),mail=$('[data-copy]');
if(cbtn&&mail)cbtn.addEventListener('click',()=>{
  const done=ok=>{cbtn.textContent=ok?'Copied ✓':'Press Ctrl+C';setTimeout(()=>cbtn.textContent='Copy address',1800)};
  if(navigator.clipboard)navigator.clipboard.writeText(mail.dataset.copy).then(()=>done(true),()=>done(false));else done(false);
});

/* ---------- waypoint rail + HUD corners ---------- */
const wps=$$('section[data-wp]');
if(wps.length){
  const rail=document.createElement('nav');rail.className='wp-rail';rail.setAttribute('aria-label','Section waypoints');
  rail.innerHTML=wps.map((s,i)=>`<a href="#${s.id}"><i></i><span>WP-${String(i).padStart(2,'0')} · ${s.dataset.wp}</span></a>`).join('');
  document.body.appendChild(rail);
  const links=$$('a',rail);
  const wpIO=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const k=wps.indexOf(e.target);
    links.forEach((a,i)=>{a.classList.toggle('on',i===k);a.classList.toggle('done',i<k)})}),{rootMargin:'-45% 0px -50% 0px'});
  wps.forEach(s=>wpIO.observe(s));
}
['tl','tr','bl','br'].forEach(c=>{const d=document.createElement('i');d.className='hud-c '+c;d.setAttribute('aria-hidden','true');document.body.appendChild(d)});

/* ---------- nav pill glow ---------- */
const pill=$('.navpill'),glow=$('.navpill-glow');
if(pill&&glow){
  const moveTo=a=>{if(!a){glow.style.opacity=0;return}glow.style.opacity=1;glow.style.width=a.offsetWidth+'px';glow.style.transform=`translateX(${a.offsetLeft}px)`};
  $$('a',pill).forEach(a=>a.addEventListener('pointerenter',()=>moveTo(a)));
  pill.addEventListener('pointerleave',()=>moveTo($('a.text-ice',pill)));
  new MutationObserver(()=>{if(!pill.matches(':hover'))moveTo($('a.text-ice',pill))}).observe(pill,{subtree:true,attributes:true,attributeFilter:['class']});
}
const navbar=$('#navbar');

/* ---------- cursor ---------- */
if(fine&&!reduce){
  const cur=document.createElement('div');cur.className='cur';cur.innerHTML='<b></b>';const dot=document.createElement('div');dot.className='cur-dot';
  document.body.append(cur,dot);const lab=$('b',cur);
  let mx=-100,my=-100,cx=-100,cy=-100;
  addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY;dot.style.transform=`translate(${mx}px,${my}px)`;doc.classList.add('has-cur')},{passive:true});
  document.addEventListener('pointerleave',()=>doc.classList.remove('has-cur'));
  addEventListener('pointerdown',()=>cur.classList.add('down'));addEventListener('pointerup',()=>cur.classList.remove('down'));
  document.addEventListener('pointerover',e=>{
    const t=e.target.closest?e.target:null;if(!t)return;
    const l=t.closest('[data-cursor],.pcard,.shot,.medal-in');
    if(l){cur.classList.add('label');cur.classList.remove('link');lab.textContent=l.dataset.cursor||(l.classList.contains('pcard')?'Open':l.classList.contains('shot')?'View':'Flip');return}
    cur.classList.remove('label');cur.classList.toggle('link',!!t.closest('a,button,[role=tab],summary,.ring-stage'));
  });
  window.__cur=()=>{cx+=(mx-cx)*.2;cy+=(my-cy)*.2;cur.style.transform=`translate(${cx.toFixed(1)}px,${cy.toFixed(1)}px)`};
}

/* ---------- main loop: everything scrubbed by scroll ---------- */
const takeoff=$('#takeoff'),tkInner=takeoff&&takeoff.querySelector('[data-depth]'),tkShadow=takeoff&&takeoff.querySelector('.drone-shadow');
const swing=$('.swing'),log=$('.log'),logLine=$('.log-line'),logItems=$$('.log-item'),secNums=$$('.sec-num'),mqRows=$$('.mq-row'),foot=$('.foot-word');
const mqX=mqRows.map(()=>0);let lastY=scrollY,vel=0,lastT=performance.now(),mqVis=false;
const contact=$('#contact');if(contact)new IntersectionObserver(([e])=>mqVis=e.isIntersecting).observe(contact);

function frame(now){
  requestAnimationFrame(frame);
  if(document.hidden)return;
  const dt=Math.min(now-lastT,50);lastT=now;
  const y=scrollY,vh=innerHeight;vel+=((y-lastY)-vel)*.2;lastY=y;
  window.__cur&&window.__cur();

  // hero: the drone photo takes off as you scroll away
  if(takeoff&&y<vh*1.3&&!reduce){
    const p=clamp(y/(vh*.85)),e=p*p;
    takeoff.style.translate=`0 ${(-e*vh*.6).toFixed(1)}px`;takeoff.style.scale=(1-e*.35).toFixed(3);takeoff.style.rotate=(-p*5).toFixed(2)+'deg';
    if(tkInner)tkInner.style.opacity=(1-clamp(p*1.3-.3)).toFixed(3);
    if(tkShadow)tkShadow.style.scale=(1-p).toFixed(3);
  }
  // profile statement lights up word by word
  if(scrubWords.length){
    const r=scrub.getBoundingClientRect();
    if(r.top<vh&&r.bottom>0){const p=reduce?1:clamp((vh*.82-r.top)/(r.height+vh*.3));const n=Math.round(p*scrubWords.length*1.08);
      scrubWords.forEach((w,i)=>w.classList.toggle('lit',i<n))}
  }
  ringFrame(dt);
  // slope simulator
  if(story&&simVis){
    let p;
    if(desk()){const r=story.getBoundingClientRect();p=clamp(-r.top/Math.max(1,r.height-vh))}
    else p=((now/1000)%11)/10;
    simUpdate(reduce&&!desk()?1:p,now);
  }
  // capstone video swings flat
  if(swing){const r=swing.getBoundingClientRect();if(r.top<vh&&r.bottom>0){const p=reduce?1:easeOut(clamp((vh-r.top)/(vh*.85)));
    swing.style.setProperty('--sw',((1-p)*34).toFixed(2)+'deg');swing.style.setProperty('--ss',(.9+.1*p).toFixed(3))}}
  // flight-log path draws itself
  if(log){const r=log.getBoundingClientRect();if(r.top<vh&&r.bottom>0){
    logLine.style.setProperty('--lp',clamp((vh*.6-r.top)/r.height).toFixed(3));
    logItems.forEach(it=>it.classList.toggle('on',it.getBoundingClientRect().top<vh*.6))}}
  reelFrame();
  // giant section numbers drift
  if(!reduce)secNums.forEach(n=>{const r=n.parentElement.getBoundingClientRect();if(r.top<vh&&r.bottom>-vh*.5)n.style.setProperty('--np',((r.top-vh*.4)*-.18).toFixed(1)+'px')});
  // contact marquee, pushed by scroll speed
  if(mqVis&&!reduce)mqRows.forEach((row,i)=>{
    const unit=row.scrollWidth/4,dir=i?1:-1;mqX[i]+=dir*(dt*.05+Math.abs(vel)*.6);
    if(mqX[i]<=-unit)mqX[i]+=unit;if(mqX[i]>0)mqX[i]-=unit;
    row.style.setProperty('--mx',mqX[i].toFixed(1)+'px');
  });
  if(foot){const r=foot.getBoundingClientRect();if(r.top<vh)foot.style.setProperty('--fw',(clamp((vh-r.top)/(vh*.7))*100).toFixed(1)+'%')}
  if(navbar)navbar.classList.toggle('scrolled',y>40);
}
requestAnimationFrame(frame);
})();
