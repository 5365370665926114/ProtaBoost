(function () {
  "use strict";

  const WHATSAPP_BASE = "https://wa.me/5554984150368?text=";

  // ========== SPLASH ==========
  const splash = document.getElementById("splash");
  const app = document.getElementById("app");
  const splashLoaderBar = document.getElementById("splashLoaderBar");
  const splashLoadingText = document.getElementById("splashLoadingText");

  const SPLASH_DURATION = 2800;
  const LOADER_STEP = 15;

  function runSplash() {
    if (!splash || !app) return;
    let progress = 0;
    const maxProgress = 100;
    const steps = SPLASH_DURATION / LOADER_STEP;
    const increment = maxProgress / steps;
    const loadingPhrases = ["Carregando...", "Inicializando...", "Quase lá...", "Pronto!"];
    let phraseIndex = 0;

    const interval = setInterval(function () {
      progress += increment;
      if (progress >= maxProgress) {
        progress = 100;
        clearInterval(interval);
        if (splashLoaderBar) splashLoaderBar.style.width = "100%";
        if (splashLoadingText) splashLoadingText.textContent = loadingPhrases[3];
        setTimeout(function () {
          splash.classList.add("hidden");
          app.classList.add("visible");
          document.body.style.overflow = "";
        }, 400);
        return;
      }
      if (splashLoaderBar) splashLoaderBar.style.width = progress + "%";
      if (splashLoadingText && Math.floor(progress / 25) > phraseIndex) {
        phraseIndex = Math.floor(progress / 25);
        splashLoadingText.textContent = loadingPhrases[Math.min(phraseIndex, 3)];
      }
    }, LOADER_STEP);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", runSplash);
  } else {
    runSplash();
  }

  // ========== CATEGORY ICONS (SVG by category id) ==========
  var CATEGORY_ICONS = {
    1: "users",   // Seguidores e Curtidas
    2: "film",    // Assinaturas e Premium
    3: "trophy",  // Serviços Free Fire
    4: "gamepad"  // Jogos Steam
  };
  var ICON_SYMBOL_IDS = { users: "icon-users", film: "icon-film", gamepad: "icon-gamepad", trophy: "icon-trophy" };

  function getCategoryIconId(categoriaId) {
    return ICON_SYMBOL_IDS[CATEGORY_ICONS[categoriaId]] || "icon-film";
  }

  function renderIconUse(symbolId) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><use href="#' + symbolId + '"/></svg>';
  }

  function renderCardTagIcon(symbolId) {
    return '<span class="card-tag-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><use href="#' + symbolId + '"/></svg></span>';
  }

  // ========== VITRINE (produtos + subcategorias do data) ==========
  function buildVitrineItems() {
    if (typeof window.PROTA_BOOST_DATA === "undefined") return [];
    var data = window.PROTA_BOOST_DATA;
    var categorias = data.categorias || [];
    var produtos = data.produtos || [];
    var subcategorias = data.subcategorias || [];
    var catMap = {};
    categorias.forEach(function (c) {
      catMap[c.id] = { nome: c.nome, emoji: c.emoji || "" };
    });

    var items = [];
    produtos.forEach(function (p) {
      var cat = catMap[p.categoria_id];
      items.push({
        type: "produto",
        id: p.id,
        nome: p.nome,
        preco: p.preco,
        precoFixo: true,
        categoria_id: p.categoria_id,
        categoria_nome: cat ? cat.nome : "",
        emoji: cat ? cat.emoji : ""
      });
    });
    subcategorias.forEach(function (s) {
      var cat = catMap[s.categoria_id];
      items.push({
        type: "subcategoria",
        id: s.id,
        nome: s.nome,
        preco_por_mil: s.preco_por_mil,
        categoria_id: s.categoria_id,
        categoria_nome: cat ? cat.nome : "",
        emoji: s.emoji || (cat ? cat.emoji : "")
      });
    });
    return items;
  }

  function formatPrice(preco) {
    if (preco == null || preco === undefined) return "Consulte";
    var n = Number(preco);
    if (isNaN(n)) return "Consulte";
    return "R$ " + n.toFixed(2).replace(".", ",");
  }

  function getWhatsAppMessage(item) {
    return "Quero: " + item.nome;
  }

  function renderVitrine(items, filterCatId, searchQuery) {
    var grid = document.getElementById("vitrineGrid");
    var countEl = document.getElementById("vitrineCount");
    var emptyEl = document.getElementById("vitrineEmpty");
    if (!grid) return;

    var filtered = items.filter(function (item) {
      var matchCat = !filterCatId || item.categoria_id === filterCatId;
      var matchSearch = !searchQuery || item.nome.toLowerCase().indexOf(searchQuery.toLowerCase()) >= 0;
      return matchCat && matchSearch;
    });

    if (countEl) {
      countEl.textContent = filtered.length === 0
        ? "Nenhum produto"
        : filtered.length + " produto(s)";
    }

    if (filtered.length === 0) {
      grid.innerHTML = "";
      if (emptyEl) {
        emptyEl.hidden = false;
      }
      return;
    }

    if (emptyEl) emptyEl.hidden = true;

    grid.innerHTML = filtered.map(function (item, index) {
      var tag = item.categoria_nome || "Produto";
      var iconId = getCategoryIconId(item.categoria_id);
      var tagIcon = renderCardTagIcon(iconId);
      var precoText;
      if (item.type === "subcategoria") {
        precoText = item.preco_por_mil != null
          ? "A partir de " + formatPrice(item.preco_por_mil) + "/mil"
          : "Consulte";
      } else {
        precoText = formatPrice(item.preco);
      }
      var msg = getWhatsAppMessage(item);
      var href = WHATSAPP_BASE + encodeURIComponent(msg);
      var delay = (index % 8) * 0.06;
      return (
        '<article class="card" data-reveal style="transition-delay: ' + delay + 's">' +
          '<div class="card-glow"></div>' +
          '<div class="card-tag">' + tagIcon + escapeHtml(tag) + '</div>' +
          '<h3>' + escapeHtml(item.nome) + '</h3>' +
          '<p>' + (item.type === "subcategoria" ? "Serviço por quantidade. Entrega rápida." : "Entrega em minutos. Suporte no WhatsApp.") + '</p>' +
          '<div class="card-footer">' +
            '<span class="price">' + precoText + '</span>' +
            '<a href="' + escapeHtml(href) + '" class="card-btn" target="_blank" rel="noopener">QUERO</a>' +
          '</div>' +
        '</article>'
      );
    }).join("");

    // Re-attach reveal observer to new cards
    var newReveals = grid.querySelectorAll("[data-reveal]");
    if (window.vitrineRevealObserver && newReveals.length) {
      newReveals.forEach(function (el) {
        window.vitrineRevealObserver.observe(el);
      });
    }
  }

  function escapeHtml(s) {
    var div = document.createElement("div");
    div.textContent = s;
    return div.innerHTML;
  }

  function initVitrine() {
    var items = buildVitrineItems();
    var filtersContainer = document.getElementById("vitrineFilters");
    var searchInput = document.getElementById("vitrineSearch");
    var data = window.PROTA_BOOST_DATA || {};
    var categorias = (data.categorias || []).slice().sort(function (a, b) {
      return (a.ordem || 0) - (b.ordem || 0);
    });

    if (filtersContainer) {
      categorias.forEach(function (c) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "filter-pill";
        btn.dataset.categoria = c.id;
        var iconId = getCategoryIconId(c.id);
        btn.innerHTML = '<span class="filter-pill-icon">' + renderIconUse(iconId) + '</span>' + escapeHtml(c.nome);
        filtersContainer.appendChild(btn);
      });

      filtersContainer.addEventListener("click", function (e) {
        var pill = e.target.closest(".filter-pill");
        if (!pill) return;
        filtersContainer.querySelectorAll(".filter-pill").forEach(function (p) {
          p.classList.toggle("active", p === pill);
        });
        var catId = pill.dataset.categoria === "" ? "" : parseInt(pill.dataset.categoria, 10);
        window.vitrineFilterCat = catId;
        renderVitrine(items, catId, window.vitrineSearchQuery || "");
      });
    }

    if (searchInput) {
      searchInput.addEventListener("input", function () {
        var q = searchInput.value.trim();
        window.vitrineSearchQuery = q;
        renderVitrine(items, window.vitrineFilterCat || "", q);
      });
    }

    renderVitrine(items, "", "");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initVitrine);
  } else {
    initVitrine();
  }

  // Reveal observer for dynamically added vitrine cards
  if ("IntersectionObserver" in window) {
    window.vitrineRevealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) entry.target.classList.add("revealed");
        });
      },
      { rootMargin: "0px 0px -40px 0px", threshold: 0.05 }
    );
  }

  // ========== MENU MOBILE ==========
  var navToggle = document.getElementById("navToggle");
  var navMobile = document.getElementById("navMobile");

  if (navToggle && navMobile) {
    navToggle.addEventListener("click", function () {
      navMobile.classList.toggle("open");
      navToggle.classList.toggle("open");
    });
    navMobile.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        navMobile.classList.remove("open");
        if (navToggle) navToggle.classList.remove("open");
      });
    });
  }

  // ========== REVEAL ON SCROLL ==========
  var revealEls = document.querySelectorAll("[data-reveal]");
  if (revealEls.length && "IntersectionObserver" in window) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) entry.target.classList.add("revealed");
        });
      },
      { rootMargin: "0px 0px -60px 0px", threshold: 0.08 }
    );
    revealEls.forEach(function (el) {
      observer.observe(el);
    });
  }

  // ========== COUNT-UP STATS ==========
  var statNumbers = document.querySelectorAll(".stat-number[data-count]");
  if (statNumbers.length && "IntersectionObserver" in window) {
    var countObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var el = entry.target;
          var target = parseInt(el.getAttribute("data-count"), 10);
          if (isNaN(target)) return;
          var duration = 1600;
          var startTime = performance.now();
          function updateCount(now) {
            var elapsed = now - startTime;
            var progress = Math.min(elapsed / duration, 1);
            var easeOutQuart = 1 - Math.pow(1 - progress, 4);
            var current = Math.floor(0 + (target - 0) * easeOutQuart);
            el.textContent = current.toLocaleString("pt-BR");
            if (progress < 1) requestAnimationFrame(updateCount);
            else el.textContent = target.toLocaleString("pt-BR");
          }
          requestAnimationFrame(updateCount);
          countObserver.unobserve(el);
        });
      },
      { rootMargin: "0px 0px -80px 0px", threshold: 0.2 }
    );
    statNumbers.forEach(function (el) {
      countObserver.observe(el);
    });
  }

  // ========== NAV HIGHLIGHT ==========
  var sections = document.querySelectorAll("section[id]");
  var navLinks = document.querySelectorAll(".nav a, .nav-mobile a");

  function updateActiveNav() {
    var scrollY = window.scrollY || window.pageYOffset;
    var current = "";
    sections.forEach(function (section) {
      var top = section.offsetTop - 100;
      var height = section.offsetHeight;
      if (scrollY >= top && scrollY < top + height) {
        current = section.getAttribute("id") || "";
      }
    });
    navLinks.forEach(function (link) {
      var href = link.getAttribute("href") || "";
      var id = href.replace("#", "");
      link.classList.toggle("active", id === current);
    });
  }

  window.addEventListener("scroll", function () {
    requestAnimationFrame(updateActiveNav);
  });
  updateActiveNav();

  // ========== NAVBAR HIDE ON SCROLL DOWN ==========
  var topbar = document.getElementById("topbar");
  var lastScrollY = window.scrollY || window.pageYOffset;
  var scrollThreshold = 100;

  if (topbar) {
    window.addEventListener("scroll", function () {
      var currentScrollY = window.scrollY || window.pageYOffset;
      if (currentScrollY > scrollThreshold) {
        if (currentScrollY > lastScrollY) {
          topbar.classList.add("scrolled-down");
          topbar.classList.remove("scrolled-up");
        } else {
          topbar.classList.remove("scrolled-down");
          topbar.classList.add("scrolled-up");
        }
      } else {
        topbar.classList.remove("scrolled-down", "scrolled-up");
      }
      lastScrollY = currentScrollY;
    }, { passive: true });
  }

  // ========== BACK TO TOP ==========
  var backToTop = document.getElementById("backToTop");
  if (backToTop) {
    window.addEventListener("scroll", function () {
      if (window.scrollY > 400) {
        backToTop.classList.add("visible");
      } else {
        backToTop.classList.remove("visible");
      }
    }, { passive: true });
    backToTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
})();
