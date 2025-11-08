// ========== Pixel-perfect JS wiring ==========
(function(){
  function $(sel, ctx){return (ctx||document).querySelector(sel)}
  function $all(sel, ctx){return [...(ctx||document).querySelectorAll(sel)]}

  // ---- Product sliders (4-up fixed on desktop)
  function initFixed4Slider(id){
    const slider = $(id);
    if(!slider) return;
    const row = slider.querySelector('.slide-row');
    if(!row) return;

    const GAP = parseFloat(getComputedStyle(row).gap) || 24;
    const CARD_W = 287; // matches CSS calc for 1240px container
    const STEP = CARD_W + GAP;

    let index = 0;
    const maxIndex = Math.max(0, row.children.length - 4); // 4 visible

    function update(){
      row.style.transform = `translateX(${-index * STEP}px)`;
    }
    function next(){ index = (index >= maxIndex) ? 0 : index + 1; update(); }
    function prev(){ index = (index <= 0) ? maxIndex : index - 1; update(); }

    // Buttons
    $all(`[data-target="${id}"]`).forEach(btn=>{
      btn.addEventListener('click', ()=>{
        if(btn.classList.contains('next')) next(); else prev();
      });
    });

    // Initialize
    update();
  }
  initFixed4Slider('#feat-slider');
  initFixed4Slider('#trend-slider');

  // ---- Categories arrows
  (function(){
    const wrap = $('.categories-section .cat-slider');
    if(!wrap) return;
    const left = $('.categories-section .cat-nav.left');
    const right = $('.categories-section .cat-nav.right');
    left && left.addEventListener('click', ()=> wrap.scrollBy({left:-200,behavior:'smooth'}));
    right && right.addEventListener('click', ()=> wrap.scrollBy({left:200,behavior:'smooth'}));
  })();

  // ---- Insta slider (autoplay + drag + infinite)
  (function(){
    const slider = $('.insta-slider');
    if(!slider) return;

    const viewport = slider.querySelector('.insta-viewport');
    const track = slider.querySelector('.insta-track');
    const btnPrev = slider.querySelector('.insta-nav.prev');
    const btnNext = slider.querySelector('.insta-nav.next');

    let index = 0, autoplayTimer = null, isDown = false, startX = 0, startTx = 0;

    const gap = () => parseFloat(getComputedStyle(track).gap) || 24;
    const cardW = () => track.querySelector('.insta-card').getBoundingClientRect().width + gap();
    const visible = () => Math.max(1, Math.floor(viewport.clientWidth / cardW()));

    function setTranslate(idx){
      track.style.transition = 'transform .35s ease';
      track.style.transform = `translateX(${-idx * cardW()}px)`;
    }

    function seedClones(){
      [...track.querySelectorAll('.clone')].forEach(n => n.remove());
      const vis = Math.min(visible() + 1, track.children.length);
      const items = [...track.querySelectorAll('.insta-card:not(.clone)')];
      items.slice(-vis).forEach(n => { const c = n.cloneNode(true); c.classList.add('clone'); track.insertBefore(c, track.firstChild); });
      items.slice(0, vis).forEach(n => { const c = n.cloneNode(true); c.classList.add('clone'); track.appendChild(c); });
      index = vis;
      track.style.transition = 'none';
      track.style.transform = `translateX(${-index * cardW()}px)`;
      void track.offsetHeight;
      track.style.transition = 'transform .35s ease';
    }

    function go(dir){
      index += dir;
      setTranslate(index);
      const vis = visible();
      const realCount = track.querySelectorAll('.insta-card:not(.clone)').length;
      const maxIndex = realCount + vis - 1;

      track.addEventListener('transitionend', function handler(){
        track.removeEventListener('transitionend', handler);
        if(index > maxIndex){ index = vis; track.style.transition='none'; track.style.transform=`translateX(${-index*cardW()}px)`; void track.offsetHeight; track.style.transition='transform .35s ease'; }
        else if(index < 1){ index = realCount + vis - 1; track.style.transition='none'; track.style.transform=`translateX(${-index*cardW()}px)`; void track.offsetHeight; track.style.transition='transform .35s ease'; }
      }, {once:true});
    }

    function startAuto(){ stopAuto(); autoplayTimer = setInterval(()=> go(1), 3500); }
    function stopAuto(){ if(autoplayTimer){ clearInterval(autoplayTimer); autoplayTimer=null; } }

    function onDown(clientX){ isDown = true; startX = clientX; startTx = -index * cardW(); track.style.transition='none'; }
    function onMove(clientX){ if(!isDown) return; const dx = clientX - startX; track.style.transform = `translateX(${startTx + dx}px)`; }
    function onUp(clientX){ if(!isDown) return; isDown=false; const dx = clientX - startX; track.style.transition='transform .25s ease'; const thresh = cardW()*0.2; if(dx < -thresh) go(1); else if(dx > thresh) go(-1); else setTranslate(index); }

    btnPrev && btnPrev.addEventListener('click', ()=>{ stopAuto(); go(-1); startAuto(); });
    btnNext && btnNext.addEventListener('click', ()=>{ stopAuto(); go(1); startAuto(); });
    viewport.addEventListener('mouseenter', stopAuto);
    viewport.addEventListener('mouseleave', startAuto);
    viewport.addEventListener('mousedown', e=> onDown(e.clientX));
    window.addEventListener('mousemove', e=> onMove(e.clientX));
    window.addEventListener('mouseup', e=> onUp(e.clientX));
    viewport.addEventListener('touchstart', e=> onDown(e.touches[0].clientX), {passive:true});
    viewport.addEventListener('touchmove',  e=> onMove(e.touches[0].clientX), {passive:true});
    viewport.addEventListener('touchend',  e=> onUp(e.changedTouches[0].clientX));

    seedClones(); startAuto(); window.addEventListener('resize', seedClones);
  })();

  // ---- Fade-ins
  const io = new IntersectionObserver((entries)=>{
    entries.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('in-view'); io.unobserve(e.target); } });
  },{threshold:.12});
  $all('.fade-in').forEach(el=>io.observe(el));

})();

// WOW observer to trigger staggered animations for .wow-parent
(function(){
  const io = new IntersectionObserver((entries)=>{
    entries.forEach(e=>{
      if(e.isIntersecting){
        e.target.classList.add('in-view');
        io.unobserve(e.target);
      }
    });
  },{threshold: .12});
  document.querySelectorAll('.wow-parent').forEach(el=> io.observe(el));
})();
