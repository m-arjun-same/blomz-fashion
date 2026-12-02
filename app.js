// Blomz Fashion v2 — own code on the AgnesToth UI. GSAP + ScrollTrigger + Lenis (as the reference).
(function(){
  "use strict";
  var $ = function(s, c){ return (c||document).querySelector(s); };
  var $$ = function(s, c){ return Array.prototype.slice.call((c||document).querySelectorAll(s)); };
  var WA = "https://wa.me/6593686357";

  /* ---- mobile menu ---- */
  var mm = $("#mMenu");
  $("#burger").addEventListener("click", function(){ mm.classList.add("open"); });
  $("#mClose").addEventListener("click", function(){ mm.classList.remove("open"); });
  $$("#mMenu a").forEach(function(a){ a.addEventListener("click", function(){ mm.classList.remove("open"); }); });

  /* ---- hero slideshow (video feel) ---- */
  var slides = $$(".hero-slide"), hi = 0;
  setInterval(function(){
    slides[hi].classList.remove("active");
    hi = (hi + 1) % slides.length;
    slides[hi].classList.add("active");
  }, 5500);

  /* ---- header: transparent over hero, solid white after ---- */
  var head = $("#siteHead");
  function headState(){ head.classList.toggle("solid", window.scrollY > window.innerHeight * 0.82); }
  window.addEventListener("scroll", headState, { passive:true }); headState();

  /* ---- drag rows ---- */
  $$("[data-drag]").forEach(function(row){
    var down = false, startX = 0, startL = 0, moved = false;
    row.addEventListener("pointerdown", function(e){ down = true; moved = false; startX = e.clientX; startL = row.scrollLeft; row.classList.add("dragging"); });
    row.addEventListener("pointermove", function(e){ if (!down) return; var dx = e.clientX - startX; if (Math.abs(dx) > 4) moved = true; row.scrollLeft = startL - dx; });
    ["pointerup","pointerleave","pointercancel"].forEach(function(ev){ row.addEventListener(ev, function(){ down = false; row.classList.remove("dragging"); }); });
    row.addEventListener("click", function(e){ if (moved){ e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  });

  /* ---- woman pill tabs ---- */
  var wImg = $("#womanImg");
  $$(".wpill").forEach(function(p){
    p.addEventListener("click", function(){
      $$(".wpill").forEach(function(x){ x.classList.remove("active"); });
      p.classList.add("active");
      wImg.src = p.getAttribute("data-img");
    });
  });

  /* ---- newsletter: subscribe enables with email, sends via WhatsApp ---- */
  var email = $("#newsEmail"), btn = $("#newsBtn");
  email.addEventListener("input", function(){ btn.disabled = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value); });
  $("#newsForm").addEventListener("submit", function(e){
    e.preventDefault();
    if (!$("#newsHuman").checked){ alert("Please tick “I am a human” first."); return; }
    var msg = "Hi Blomz Fashion, please add me to the list for new pieces: " + email.value;
    window.open(WA + "?text=" + encodeURIComponent(msg), "_blank");
  });

  /* ---- GSAP motion (falls back to visible if CDN fails) ---- */
  if (!window.gsap){ $$(".reveal").forEach(function(el){ el.style.opacity = 1; el.style.transform = "none"; });
    var st = $("#statementText"); if (st) st.innerHTML = st.textContent; return; }
  gsap.registerPlugin(ScrollTrigger);

  /* Lenis smooth scroll, tied to ScrollTrigger — syncTouch so PHONES get the smooth glide too */
  if (window.Lenis){
    var lenis = new Lenis({ lerp: 0.085, syncTouch: true, touchMultiplier: 1.3 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(function(t){ lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    $$('a[href^="#"]').forEach(function(a){
      a.addEventListener("click", function(e){
        var target = $(a.getAttribute("href"));
        if (target){ e.preventDefault(); lenis.scrollTo(target); }
      });
    });
  }

  /* hero intro: image settles, eyebrow + headline rise in on load */
  gsap.fromTo(".hero-media", { scale:1.14 }, { scale:1, duration:2.2, ease:"power2.out" });
  gsap.fromTo(".hero-text .eyebrow, .hero-text h1",
    { y:70, opacity:0 }, { y:0, opacity:1, duration:1.3, ease:"power3.out", stagger:0.18, delay:0.25 });

  /* reveals: fade + rise, staggered within rows */
  $$(".reveal").forEach(function(el){
    gsap.to(el, { opacity:1, y:0, duration:1.1, ease:"power3.out",
      scrollTrigger:{ trigger:el, start:"top 88%" } });
  });

  /* image reveals: un-clip upward + settle scale, every photo on the page */
  $$(".panel, .world, .story-img, .tile-grid img").forEach(function(el){
    var img = el.tagName === "IMG" ? el : $("img", el);
    if (!img) return;
    gsap.fromTo(img, { clipPath:"inset(12% 0 0 0)", scale:1.12 },
      { clipPath:"inset(0% 0 0 0)", scale:1, duration:1.4, ease:"power3.out",
        scrollTrigger:{ trigger:el, start:"top 86%" } });
  });
  /* gallery tiles stagger in */
  gsap.from(".tile-grid img", { opacity:0, y:50, duration:0.9, ease:"power3.out", stagger:0.07,
    scrollTrigger:{ trigger:".tile-grid", start:"top 85%" } });
  /* continuous parallax drift on split panels + story image */
  $$(".panel img").forEach(function(img){
    gsap.fromTo(img, { yPercent:-6 }, { yPercent:6, ease:"none",
      scrollTrigger:{ trigger:img.closest(".panel"), start:"top bottom", end:"bottom top", scrub:true } });
  });
  $$(".drag-row").forEach(function(row){
    gsap.from($$(".card", row), { opacity:0, y:60, duration:1, ease:"power3.out", stagger:0.12,
      scrollTrigger:{ trigger:row, start:"top 85%" } });
  });

  /* statement: words darken as you scroll (grey -> ink) */
  var stEl = $("#statementText");
  var words = stEl.innerHTML.split(/(<em>.*?<\/em>|\s+)/).filter(function(x){ return x !== ""; });
  stEl.innerHTML = words.map(function(w){
    if (w.trim() === "") return " ";
    if (w.indexOf("<em>") === 0) return '<span class="w">' + w + "</span>";
    return w.split(/\s+/).filter(Boolean).map(function(x){ return '<span class="w">' + x + "</span>"; }).join(" ");
  }).join(" ");
  gsap.to("#statementText .w", { opacity:1, stagger:0.06, ease:"none",
    scrollTrigger:{ trigger:".statement", start:"top 75%", end:"bottom 65%", scrub:true } });

  /* hero + bespoke subtle parallax */
  gsap.to(".hero-media", { yPercent:12, ease:"none",
    scrollTrigger:{ trigger:".hero", start:"top top", end:"bottom top", scrub:true } });
  gsap.fromTo(".bespoke-bg", { yPercent:-8 }, { yPercent:8, ease:"none",
    scrollTrigger:{ trigger:".bespoke", start:"top bottom", end:"bottom top", scrub:true } });

  /* woman: pinned horizontal scroll */
  var track = $("#womanTrack");
  function womanDist(){ return track.scrollWidth - window.innerWidth; }
  gsap.to(track, { x:function(){ return -womanDist(); }, ease:"none",
    scrollTrigger:{ trigger:".woman", start:"top top", end:function(){ return "+=" + womanDist(); },
      pin:true, scrub:1, invalidateOnRefresh:true } });

  /* crafted: pinned, image + stat swap as you scroll */
  var cImgs = $$(".craft-img"), cStats = $$(".stat"), cIdx = -1;
  gsap.to({}, { duration:1, ease:"none",
    scrollTrigger:{ trigger:".crafted", start:"top top", end:"+=140%", pin:true, scrub:0.6,
      onUpdate:function(self){
        var idx = Math.min(2, Math.floor(self.progress * 3));
        if (idx === cIdx) return; cIdx = idx;
        cImgs.forEach(function(im, j){ im.classList.toggle("active", j === idx); });
        cStats.forEach(function(s, j){ s.classList.toggle("active", j === idx); });
      } } });

  window.addEventListener("load", function(){ ScrollTrigger.refresh(); });
})();
