// ==========================================================================
// VOLTA STUDIO — shared behavior
// ==========================================================================

// ---------- mobile menu ----------
(function(){
  const burger = document.getElementById('navBurger');
  const menu = document.getElementById('mobileMenu');
  if(!burger || !menu) return;
  burger.addEventListener('click', ()=>{
    const open = menu.classList.toggle('open');
    burger.classList.toggle('open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  });
  menu.querySelectorAll('a').forEach(a=>{
    a.addEventListener('click', ()=>{
      menu.classList.remove('open');
      burger.classList.remove('open');
      document.body.style.overflow = '';
    });
  });
})();

// ---------- card tilt on mousemove ----------
(function(){
  document.querySelectorAll('.case-card, .team-card, .pricing-card, .testi-card').forEach(card=>{
    card.addEventListener('mousemove', e=>{
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(700px) rotateX(${(-py*6).toFixed(2)}deg) rotateY(${(px*6).toFixed(2)}deg) translateY(-6px)`;
    });
    card.addEventListener('mouseleave', ()=>{
      card.style.transform = '';
    });
  });
})();

// ---------- button ripple ----------
(function(){
  document.querySelectorAll('.btn, .cta-btn').forEach(btn=>{
    btn.addEventListener('click', function(e){
      const r = btn.getBoundingClientRect();
      const ripple = document.createElement('span');
      ripple.className = 'ripple';
      const size = Math.max(r.width, r.height);
      ripple.style.width = ripple.style.height = size+'px';
      ripple.style.left = (e.clientX - r.left - size/2)+'px';
      ripple.style.top = (e.clientY - r.top - size/2)+'px';
      btn.appendChild(ripple);
      setTimeout(()=>ripple.remove(), 650);
    });
  });
})();

// ---------- stagger delay for grid children ----------
(function(){
  document.querySelectorAll('.case-grid, .case-grid-3, .team-grid, .pricing-grid, .testi-grid, .values-grid, .timeline').forEach(grid=>{
    Array.from(grid.children).forEach((child, i)=>{
      if(child.classList.contains('reveal')){
        child.style.setProperty('--d', (i*0.08)+'s');
      }
    });
  });
})();

// ---------- global mouse state ----------
let mx = window.innerWidth/2, my = window.innerHeight/2;
let mvx = 0, mvy = 0, pmx = mx, pmy = my;

window.addEventListener('mousemove', e=>{
  pmx = mx; pmy = my;
  mx = e.clientX; my = e.clientY;
  mvx = mx - pmx; mvy = my - pmy;

  const dot = document.getElementById('cursorDot');
  if(dot){ dot.style.left = mx+'px'; dot.style.top = my+'px'; }

  const hint = document.getElementById('voltageHint');
  if(hint){
    hint.style.opacity = '0.85';
    clearTimeout(window._hintTimer);
    window._hintTimer = setTimeout(()=>{ hint.style.opacity='0'; }, 2200);
  }
});

// ---------- custom cursor ring (lagged) ----------
(function(){
  const ring = document.getElementById('cursorRing');
  if(!ring) return;
  let rx=0, ry=0;
  function loop(){
    rx += (mx-rx)*0.15;
    ry += (my-ry)*0.15;
    ring.style.left=rx+'px'; ring.style.top=ry+'px';
    requestAnimationFrame(loop);
  }
  loop();
  document.querySelectorAll('a, button, .work-card, .case-card, .team-card, .pricing-card').forEach(el=>{
    el.addEventListener('mouseenter', ()=>ring.classList.add('hover'));
    el.addEventListener('mouseleave', ()=>ring.classList.remove('hover'));
  });
})();

// ---------- nav scroll state + progress ----------
(function(){
  const nav = document.getElementById('nav');
  const fill = document.getElementById('progressFill');
  const marqueeWrap = document.getElementById('marqueeWrap');
  window.addEventListener('scroll', ()=>{
    const y = window.scrollY;
    if(nav) nav.classList.toggle('scrolled', y>40);
    const total = document.documentElement.scrollHeight - window.innerHeight;
    const pct = total > 0 ? Math.min(100,(y/total)*100) : 0;
    if(fill) fill.style.height = pct+'%';
    if(marqueeWrap){
      const tilt = Math.max(-2, Math.min(2, (y%800-400)/400));
      marqueeWrap.style.transform = 'skewY('+tilt+'deg)';
    }
  });
})();

// ---------- reveal on scroll ----------
(function(){
  const io = new IntersectionObserver((entries)=>{
    entries.forEach(en=>{
      if(en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target); }
    });
  },{threshold:0.15});
  document.querySelectorAll('.reveal').forEach(el=>io.observe(el));
})();

// ---------- counters ----------
(function(){
  const counters = document.querySelectorAll('.stat-num');
  const cio = new IntersectionObserver((entries)=>{
    entries.forEach(en=>{
      if(en.isIntersecting){
        const el = en.target;
        const target = parseInt(el.dataset.count,10);
        const dur = 1400;
        const start = performance.now();
        function tick(now){
          const p = Math.min(1,(now-start)/dur);
          el.textContent = Math.floor(p*target);
          if(p<1) requestAnimationFrame(tick); else el.textContent = target;
        }
        requestAnimationFrame(tick);
        cio.unobserve(el);
      }
    });
  },{threshold:0.4});
  counters.forEach(el=>cio.observe(el));
})();

// ---------- magnetic buttons ----------
(function(){
  document.querySelectorAll('.btn, .cta-btn').forEach(btn=>{
    btn.addEventListener('mousemove', e=>{
      const r = btn.getBoundingClientRect();
      const x = e.clientX - r.left - r.width/2;
      const y = e.clientY - r.top - r.height/2;
      btn.style.transform = 'translate('+x*0.25+'px,'+y*0.25+'px)';
    });
    btn.addEventListener('mouseleave', ()=>{ btn.style.transform='translate(0,0)'; });
  });
})();

// ---------- filter tabs (práce page) ----------
(function(){
  const tabs = document.querySelectorAll('.filter-tab');
  const cards = document.querySelectorAll('.case-card');
  if(!tabs.length) return;
  tabs.forEach(tab=>{
    tab.addEventListener('click', ()=>{
      tabs.forEach(t=>t.classList.remove('active'));
      tab.classList.add('active');
      const cat = tab.dataset.filter;
      cards.forEach(card=>{
        const show = cat === 'vse' || card.dataset.category === cat;
        card.style.display = show ? '' : 'none';
      });
    });
  });
})();

// ---------- expandable case cards ----------
(function(){
  document.querySelectorAll('.case-more').forEach(btn=>{
    btn.addEventListener('click', (e)=>{
      e.preventDefault();
      const card = btn.closest('.case-card');
      card.classList.toggle('open');
    });
  });
})();

// ---------- FAQ accordion ----------
(function(){
  document.querySelectorAll('.accordion-item').forEach(item=>{
    const q = item.querySelector('.accordion-q');
    if(!q) return;
    q.addEventListener('click', ()=>{
      const wasOpen = item.classList.contains('open');
      item.parentElement.querySelectorAll('.accordion-item').forEach(i=>i.classList.remove('open'));
      if(!wasOpen) item.classList.add('open');
    });
  });
})();

// ---------- contact form -> mailto ----------
(function(){
  const form = document.getElementById('contactForm');
  if(!form) return;
  form.addEventListener('submit', (e)=>{
    e.preventDefault();
    const name = form.querySelector('#f-name')?.value || '';
    const email = form.querySelector('#f-email')?.value || '';
    const budget = form.querySelector('#f-budget')?.value || '';
    const message = form.querySelector('#f-message')?.value || '';
    const subject = encodeURIComponent('Poptávka projektu — ' + name);
    const body = encodeURIComponent(
      'Jméno: ' + name + '\n' +
      'Email: ' + email + '\n' +
      'Rozpočet: ' + budget + '\n\n' +
      message
    );
    window.location.href = 'mailto:ahojvoltastudio@gmail.com?subject='+subject+'&body='+body;
  });
})();

// ---------- page transitions ----------
(function(){
  document.body.classList.add('pt-entering');
  const internalLinks = document.querySelectorAll('a[href$=".html"], a[href="/"], a[href="index.html"]');
  internalLinks.forEach(link=>{
    link.addEventListener('click', (e)=>{
      const href = link.getAttribute('href');
      if(!href || href.startsWith('#') || link.target === '_blank') return;
      e.preventDefault();
      document.body.classList.remove('pt-entering');
      document.body.classList.add('pt-leaving');
      setTimeout(()=>{ window.location.href = href; }, 480);
    });
  });
})();

// ---------- active nav link ----------
(function(){
  const path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(a=>{
    const href = a.getAttribute('href');
    if(href === path || (path === '' && href === 'index.html')){
      a.classList.add('active');
    }
  });
})();

// ---------- voltage field (interactive canvas, homepage only) ----------
(function(){
  const canvas = document.getElementById('voltageCanvas');
  if(!canvas) return;
  const ctx = canvas.getContext('2d');
  const section = document.getElementById('voltage');
  let VW, VH, DPR;

  function resize(){
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    VW = section.clientWidth;
    VH = section.clientHeight;
    canvas.width = VW * DPR;
    canvas.height = VH * DPR;
    canvas.style.width = VW + 'px';
    canvas.style.height = VH + 'px';
    ctx.setTransform(DPR,0,0,DPR,0,0);
  }
  window.addEventListener('resize', resize);
  resize();

  let nodes = [];
  function makeNodes(){
    nodes = [];
    const count = Math.max(40, Math.min(140, Math.round((VW*VH)/15000)));
    for(let i=0;i<count;i++){
      nodes.push({
        ox: Math.random()*VW, oy: Math.random()*VH,
        x:0, y:0,
        vx: (Math.random()-0.5)*0.25, vy: (Math.random()-0.5)*0.25,
        r: 1.4 + Math.random()*1.8,
        phase: Math.random()*Math.PI*2,
        charge: 0
      });
    }
  }
  makeNodes();
  window.addEventListener('resize', ()=>{ setTimeout(makeNodes, 200); });

  let sparks = [];
  let ripples = [];
  let charge = 60;

  function localMouse(){
    const rect = section.getBoundingClientRect();
    return { x: mx - rect.left, y: my - rect.top, inside: mx>=rect.left && mx<=rect.right && my>=rect.top && my<=rect.bottom };
  }

  function spawnDischarge(x,y){
    charge = Math.min(999, charge + 140);
    nodes.forEach(n=>{
      const d = Math.hypot(n.x-x, n.y-y);
      if(d < 260){
        sparks.push({ x1:x, y1:y, x2:n.x, y2:n.y, life:1, decay:0.03+Math.random()*0.03, seedOffset:Math.random()*1000 });
        n.charge = 1;
      }
    });
    ripples.push({x,y,r:0,life:1});
  }

  canvas.addEventListener('click', e=>{
    const rect = canvas.getBoundingClientRect();
    spawnDischarge(e.clientX-rect.left, e.clientY-rect.top);
  });
  canvas.addEventListener('touchstart', e=>{
    const t = e.touches[0];
    const rect = canvas.getBoundingClientRect();
    spawnDischarge(t.clientX-rect.left, t.clientY-rect.top);
  }, {passive:true});

  function jaggedLine(x1,y1,x2,y2,segments,amp,seed){
    const pts = [];
    const dx = x2-x1, dy = y2-y1;
    for(let i=0;i<=segments;i++){
      const t = i/segments;
      let px = x1 + dx*t, py = y1 + dy*t;
      if(i>0 && i<segments){
        const n = Math.sin((t*10)+seed)*amp*(1-Math.abs(t-0.5)*1.6);
        const nx = -dy, ny = dx;
        const len = Math.hypot(nx,ny) || 1;
        px += (nx/len)*n; py += (ny/len)*n;
      }
      pts.push([px,py]);
    }
    return pts;
  }

  function drawField(now){
    const m = localMouse();
    ctx.clearRect(0,0,VW,VH);

    const g = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, Math.max(VW,VH)*0.6);
    g.addColorStop(0, 'rgba(196,255,61,0.05)');
    g.addColorStop(1, 'rgba(10,10,11,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0,0,VW,VH);

    const speed = m.inside ? Math.hypot(mvx,mvy) : 0;
    charge += speed*0.5 - 0.6;
    charge = Math.max(20, Math.min(999, charge));
    const chargeEl = document.getElementById('chargeVal');
    if(chargeEl) chargeEl.textContent = String(Math.round(charge)).padStart(3,'0') + ' V';

    nodes.forEach(n=>{
      n.phase += 0.01;
      n.ox += n.vx; n.oy += n.vy;
      if(n.ox < 0 || n.ox > VW) n.vx *= -1;
      if(n.oy < 0 || n.oy > VH) n.vy *= -1;
      n.ox = Math.max(0, Math.min(VW, n.ox));
      n.oy = Math.max(0, Math.min(VH, n.oy));

      const dx = m.x - n.ox, dy = m.y - n.oy;
      const dist = Math.hypot(dx,dy);
      const influence = m.inside ? Math.max(0, 1 - dist/260) : 0;
      n.x = n.ox + Math.sin(n.phase)*3 + dx*influence*0.06;
      n.y = n.oy + Math.cos(n.phase*1.3)*3 + dy*influence*0.06;
      n.charge *= 0.94;
    });

    ctx.lineWidth = 1;
    for(let i=0;i<nodes.length;i++){
      for(let j=i+1;j<nodes.length;j++){
        const a = nodes[i], b = nodes[j];
        const d = Math.hypot(a.x-b.x, a.y-b.y);
        if(d < 120){
          const alpha = (1 - d/120) * 0.18;
          ctx.strokeStyle = `rgba(245,245,240,${alpha})`;
          ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y); ctx.stroke();
        }
      }
    }

    if(m.inside){
      nodes.forEach(n=>{
        const d = Math.hypot(m.x-n.x, m.y-n.y);
        if(d < 220){
          const alpha = (1 - d/220) * (0.35 + Math.min(0.5, charge/999));
          const grad = ctx.createLinearGradient(m.x, m.y, n.x, n.y);
          grad.addColorStop(0, `rgba(196,255,61,${alpha})`);
          grad.addColorStop(1, `rgba(110,86,255,${alpha*0.4})`);
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(n.x, n.y); ctx.stroke();
        }
      });
    }

    nodes.forEach(n=>{
      ctx.beginPath();
      ctx.fillStyle = n.charge > 0.05 ? 'rgba(196,255,61,0.95)' : 'rgba(245,245,240,0.55)';
      ctx.shadowColor = n.charge > 0.05 ? 'rgba(196,255,61,0.9)' : 'transparent';
      ctx.shadowBlur = n.charge > 0.05 ? 14 : 0;
      ctx.arc(n.x, n.y, n.r + n.charge*1.5, 0, Math.PI*2);
      ctx.fill();
      ctx.shadowBlur = 0;
    });

    sparks.forEach(s=>{
      s.life -= s.decay;
      if(s.life <= 0) return;
      const pts = jaggedLine(s.x1,s.y1,s.x2,s.y2, 8, 14*s.life, s.seedOffset+now*0.01);
      ctx.strokeStyle = `rgba(196,255,61,${s.life})`;
      ctx.lineWidth = 1.5*s.life + 0.5;
      ctx.shadowColor = 'rgba(196,255,61,0.9)';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for(let i=1;i<pts.length;i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.stroke();
      ctx.shadowBlur = 0;
    });
    sparks = sparks.filter(s=>s.life > 0);

    ripples.forEach(r=>{
      r.r += 6; r.life -= 0.02;
      if(r.life <= 0) return;
      ctx.strokeStyle = `rgba(196,255,61,${r.life*0.6})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, Math.PI*2); ctx.stroke();
    });
    ripples = ripples.filter(r=>r.life > 0);

    requestAnimationFrame(drawField);
  }
  requestAnimationFrame(drawField);

  setInterval(()=>{
    if(charge > 700){
      const m = localMouse();
      spawnDischarge(m.x + (Math.random()-0.5)*100, m.y + (Math.random()-0.5)*100);
      charge *= 0.5;
    }
  }, 600);
})();
