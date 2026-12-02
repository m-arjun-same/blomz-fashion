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
    window.__blomzLenis = lenis;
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

  /* ---- runway lookbook: pinned scrub queue, smoothed (own code on the 21st.dev component) ---- */
  var RW_LOOKS = [
    { name:"Crimson & Gold", pieces:[["Embroidered Bridal Lehenga",0],["Sheer Embroidered Dupatta",1]] },
    { name:"Emerald Silk",    pieces:[["Silk Saree, Gold Border",0],["Gold Jhumka Earrings",1]] },
    { name:"Rose Pink",       pieces:[["Embroidered Lehenga",0],["Sheer Pink Dupatta",1]] },
    { name:"Mint & Gold",     pieces:[["Punjabi Suit, Gold Neckline",0],["Matching Dupatta",1]] },
    { name:"Ultramarine",     pieces:[["Patola Print Silk Saree",0],["Festive Bangle Stack",1]] }
  ];
  var RW_N = RW_LOOKS.length;
  var rwStage = $("#rwStage"), rwRail = $("#rwRail"), rwLookEl = $("#rwLook"), rwShop = $("#rwShop");
  if (rwStage && rwRail){
    var rwModels = [];
    for (var k = 0; k <= RW_N; k++){
      (function(k){
        var li = k % RW_N;
        var b = document.createElement("button");
        b.className = "rw-model"; b.type = "button";
        b.setAttribute("aria-label", "Look 0" + (li + 1) + ": " + RW_LOOKS[li].name);
        b.innerHTML = '<img src="assets/looks/cut' + (li + 1) + '.webp" alt="">';
        b.addEventListener("click", function(){ rwJump(k); });
        rwStage.appendChild(b); rwModels.push(b);
      })(k);
    }
    var rwShadow = document.createElement("div"); rwShadow.className = "rw-shadow"; rwStage.appendChild(rwShadow);
    var rwGroups = [];
    RW_LOOKS.forEach(function(look, li){
      var g = document.createElement("div");
      g.className = "rw-group" + (li === 0 ? " active" : "");
      look.pieces.forEach(function(piece, pi){
        var card = document.createElement("div");
        card.className = "rw-card" + ((li + pi) % 2 ? " alt" : "");
        card.innerHTML = '<span class="rw-heart">♡</span>' +
          '<div class="rw-card-img ' + (piece[1] ? "cb" : "ct") + '"><img src="assets/looks/src' + (li + 1) + '.webp" alt=""></div>' +
          '<div class="rw-card-meta"><span class="rw-pname">' + piece[0] + '</span>' +
          '<span class="rw-prow"><span class="rw-price">Price on enquiry</span>' +
          '<a class="rw-plus" target="_blank" rel="noopener" href="' + WA + "?text=" +
          encodeURIComponent("Hi Blomz Fashion, I'd like to enquire about the " + piece[0] + " (Look 0" + (li + 1) + ")") + '">+</a></span></div>';
        g.appendChild(card);
      });
      rwRail.appendChild(g); rwGroups.push(g);
    });
    gsap.set(rwGroups[0], { opacity: 1, y: 0 });
    var rwTarget = 0, rwCur = 0, rwST = null, rwIdx = -1;
    function rwRender(p){
      rwModels.forEach(function(b, k){
        var rel = k - p, x, sc, blur, op, y, z;
        if (rel >= 0){
          x = -rel * 88; sc = Math.max(0.45, 1 - rel * 0.21); blur = Math.min(9, rel * 4.5);
          op = rel > 3.2 ? 0 : 1 - rel * 0.16; y = rel * 28; z = 20 - Math.round(rel);
        } else {
          var a = -rel;
          x = a * 430; sc = 1 + a * 0.04; blur = a * 2; op = Math.max(0, 1 - a * 1.6); y = 0; z = 5;
        }
        b.style.zIndex = z;
        gsap.set(b, { xPercent:-50, x:x, y:y, scale:sc, filter:"blur(" + blur.toFixed(2) + "px)", opacity:op });
      });
      var idx = Math.round(p) % RW_N;
      if (idx !== rwIdx){
        rwIdx = idx;
        rwLookEl.textContent = "Look 0" + (idx + 1);
        rwShop.href = WA + "?text=" + encodeURIComponent("Hi Blomz Fashion, I'd like to shop Look 0" + (idx + 1) + " — " + RW_LOOKS[idx].name);
        var rwCap = document.getElementById("rwCaption");
        if (rwCap) rwCap.textContent = RW_LOOKS[idx].name + " — " + RW_LOOKS[idx].pieces.map(function (p) { return p[0]; }).join(" · ");
        rwGroups.forEach(function(g, gi){
          var on = gi === idx;
          g.classList.toggle("active", on);
          gsap.to(g, { opacity: on ? 1 : 0, y: on ? 0 : 14, duration: 0.55, ease: "power2.out", overwrite: "auto" });
        });
      }
    }
    var rwProxy = { p: 0 };
    gsap.to(rwProxy, { p: RW_N, ease: "none",
      scrollTrigger: { trigger: ".runway", start: "top top", end: "+=360%", pin: true, scrub: 0.5, refreshPriority: 1,
        onUpdate: function(){ rwTarget = rwProxy.p; },
        onRefresh: function(self){ rwST = self; } } });
    /* smoothing loop: the queue eases toward the scroll position every frame */
    gsap.ticker.add(function(){
      rwTarget = rwProxy.p;
      rwCur += (rwTarget - rwCur) * 0.075;
      if (Math.abs(rwTarget - rwCur) < 0.0005) rwCur = rwTarget;
      rwRender(rwCur);
    });
    rwRender(0);
    function rwJump(k){
      if (!rwST) return;
      var y = rwST.start + (k / RW_N) * (rwST.end - rwST.start);
      if (window.__blomzLenis) window.__blomzLenis.scrollTo(y, { duration: 1.4 });
      else window.scrollTo({ top: y, behavior: "smooth" });
    }
  }

  window.addEventListener("load", function(){ ScrollTrigger.refresh(); });
})();
