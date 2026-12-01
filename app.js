// Blomz Fashion — own code. Ponytail: vanilla JS only, no libraries.
(function(){
  "use strict";
  var $ = function(s, c){ return (c||document).querySelector(s); };
  var $$ = function(s, c){ return Array.prototype.slice.call((c||document).querySelectorAll(s)); };

  /* ---- hero title letter split ---- */
  var title = $("#heroTitle");
  var text = title.textContent;
  title.textContent = "";
  text.split("").forEach(function(ch, i){
    var s = document.createElement("span");
    s.className = "ch"; s.style.setProperty("--i", i);
    s.innerHTML = ch === " " ? "&nbsp;" : ch;
    title.appendChild(s);
  });

  /* ---- preloader: % counter, curtain lift, letters in ---- */
  var pre = $("#preloader"), num = $("#preNum"), n = 0;
  var tick = setInterval(function(){
    n += Math.floor(Math.random()*14) + 6;
    if (n >= 100){ n = 100; clearInterval(tick);
      setTimeout(function(){ pre.classList.add("done"); title.classList.add("go");
        setTimeout(function(){ pre.style.display = "none"; }, 900);
      }, 180);
    }
    num.textContent = n;
  }, 90);

  /* ---- hero slideshow (video feel) ---- */
  var slides = $$(".hero-slide"), hi = 0;
  setInterval(function(){
    slides[hi].classList.remove("active");
    hi = (hi + 1) % slides.length;
    slides[hi].classList.add("active");
  }, 6000);

  /* ---- menu panel + accordion ---- */
  var panel = $("#menuPanel"), dim = $("#menuDim");
  function setMenu(open){
    panel.classList.toggle("open", open);
    dim.classList.toggle("open", open);
    document.body.style.overflow = open ? "hidden" : "";
  }
  $("#menuOpen").addEventListener("click", function(){ setMenu(true); });
  $("#menuClose").addEventListener("click", function(){ setMenu(false); });
  dim.addEventListener("click", function(){ setMenu(false); });
  $$(".menu-panel a").forEach(function(a){ a.addEventListener("click", function(){ setMenu(false); }); });
  $$(".menu-item-btn").forEach(function(btn){
    btn.addEventListener("click", function(){ btn.parentElement.classList.toggle("open"); });
  });

  /* ---- news carousel: advance one card ---- */
  var track = $("#newsTrack"), cards = $$(".news-card", track), idx = 0;
  var prev = $("#newsPrev"), next = $("#newsNext");
  function perView(){ return window.innerWidth <= 600 ? 1 : (window.innerWidth <= 900 ? 2 : 3); }
  function maxIdx(){ return Math.max(0, cards.length - perView()); }
  function drawNews(){
    var w = cards[0].getBoundingClientRect().width + 30;
    track.style.transform = "translateX(" + (-idx * w) + "px)";
    prev.disabled = idx === 0;
    next.disabled = idx >= maxIdx();
    next.classList.toggle("active", idx < maxIdx());
  }
  next.addEventListener("click", function(){ if (idx < maxIdx()){ idx++; drawNews(); } });
  prev.addEventListener("click", function(){ if (idx > 0){ idx--; drawNews(); } });
  window.addEventListener("resize", function(){ idx = Math.min(idx, maxIdx()); drawNews(); });
  drawNews();

  /* ---- opening centre tabs ---- */
  $$(".tab[data-tab]").forEach(function(tab){
    tab.addEventListener("click", function(){
      $$(".tab[data-tab]").forEach(function(t){ t.classList.remove("active"); });
      $$(".tab-pane").forEach(function(p){ p.classList.remove("active"); });
      tab.classList.add("active");
      $("#pane-" + tab.getAttribute("data-tab")).classList.add("active");
    });
  });

  /* ---- spotlight carousel ---- */
  var spot = $("#spotTrack"), dots = $$(".dot"), si = 0, total = 2;
  function drawSpot(){
    spot.style.transform = "translateX(" + (-si * 100) + "%)";
    dots.forEach(function(d, i){ d.classList.toggle("active", i === si); });
  }
  $("#spotNext").addEventListener("click", function(){ si = (si + 1) % total; drawSpot(); });
  $("#spotPrev").addEventListener("click", function(){ si = (si - 1 + total) % total; drawSpot(); });
  setInterval(function(){ si = (si + 1) % total; drawSpot(); }, 7000);

  /* ---- live sales filter ---- */
  var sets = {
    recent: { big:["assets/lehenga1.jpg","LIVE SALE — 15% OFF ON TIKTOK LIVE"],
              s1:["assets/saree1.jpg","MEGA SALE — DRESSES & GOWNS 20–40% OFF"],
              s2:["assets/saree2.jpg","UNBOXING — NEW ARRIVALS, SIZES 36–60"] },
    festive:{ big:["assets/lehenga2.jpg","DIWALI LIVE — 10% OFF ALL ITEMS"],
              s1:["assets/bangles.png","HALDI FLORAL JEWELLERY — COMPLETE THE LOOK"],
              s2:["assets/bridal.jpg","FESTIVE LEHENGAS — NEW STOCK LANDED"] }
  };
  $$(".tab[data-vtab]").forEach(function(tab){
    tab.addEventListener("click", function(){
      $$(".tab[data-vtab]").forEach(function(t){ t.classList.remove("active"); });
      tab.classList.add("active");
      var set = sets[tab.getAttribute("data-vtab")];
      $("#vidBig").src = set.big[0];  $("#vidBigTitle").textContent = set.big[1];
      $("#vidS1").src = set.s1[0];    $("#vidS1Title").textContent = set.s1[1];
      $("#vidS2").src = set.s2[0];    $("#vidS2Title").textContent = set.s2[1];
    });
  });

  /* ---- partners marquee (loop x2 for seamless) ---- */
  function fillRow(id, words){
    var row = $(id), html = "";
    for (var r = 0; r < 2; r++)
      words.forEach(function(w){ html += "<span>" + w + "</span><i>✺</i>"; });
    row.innerHTML = html;
  }
  fillRow("#mq1", ["TIKTOK LIVE","WHATSAPP","DM TO ORDER","SELEGIE COURT","CDC VOUCHERS","LINKTREE"]);
  fillRow("#mq2", ["SIZES 36–60","S–10XL","ELEGANT INDIAN WEAR","NEW STOCK WEEKLY","SINGAPORE","EST. 2025"]);

  /* ---- list modal ---- */
  var modal = $("#listModal");
  $("#listOpen").addEventListener("click", function(){ modal.classList.add("open"); });
  $("#listClose").addEventListener("click", function(){ modal.classList.remove("open"); });
  modal.addEventListener("click", function(e){ if (e.target === modal) modal.classList.remove("open"); });
  $("#listSend").addEventListener("click", function(){
    var name = $("#listName").value.trim(), phone = $("#listPhone").value.trim();
    var msg = "Hi Blomz Fashion, please add me to the list" + (name ? " — " + name : "") + (phone ? " (" + phone + ")" : "");
    this.href = "https://wa.me/6593686357?text=" + encodeURIComponent(msg);
  });
})();
