(function () {
  var data = window.SCHOOL_DATA;
  if (!data) return;

  var TITLES = {
    home: "หน้าแรก",
    news: "ข่าวกิจกรรม",
    history: "ประวัติโรงเรียน",
    people: "ผู้บริหาร",
    moral: "โรงเรียนคุณธรรม",
    contact: "ติดต่อเรา"
  };

  var views = Array.prototype.slice.call(document.querySelectorAll(".view"));
  var nav = document.getElementById("mainNav");
  var navLinks = Array.prototype.slice.call(nav.querySelectorAll("a"));
  var menuBtn = document.getElementById("menuBtn");

  // ---------- Utility: HTML escaping ----------
  function esc(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // ---------- School age in Buddhist Era (founded 16 May 2496) ----------
  function computeSchoolAge() {
    var now = new Date();
    var be = now.getFullYear() + 543;
    var beforeMay16 = now.getMonth() < 4 || (now.getMonth() === 4 && now.getDate() < 16);
    var age = be - data.meta.foundedYearBE - (beforeMay16 ? 1 : 0);
    var ageEl = document.getElementById("age");
    if (ageEl) ageEl.textContent = age;
    Array.prototype.slice.call(document.querySelectorAll(".age-inline")).forEach(function (el) {
      el.textContent = age;
    });
  }

  // ---------- Toast ----------
  var toastTimer = null;
  function showToast(message) {
    var toast = document.getElementById("toast");
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.hidden = true;
    }, 2600);
  }

  function copyText(text, successMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showToast(successMsg);
      }).catch(function () {
        fallbackCopy(text, successMsg);
      });
    } else {
      fallbackCopy(text, successMsg);
    }
  }

  function fallbackCopy(text, successMsg) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      showToast(successMsg);
    } catch (e) {
      showToast("ไม่สามารถคัดลอกอัตโนมัติได้");
    }
    document.body.removeChild(ta);
  }

  // ---------- Theme & Font Accessibility Controls ----------
  var themeBtn = document.getElementById("themeBtn");
  var fontBtn = document.getElementById("fontBtn");
  var savedTheme = localStorage.getItem("bhs-theme");
  if (savedTheme === "dark" || savedTheme === "light") {
    document.documentElement.setAttribute("data-theme", savedTheme);
  }

  themeBtn.addEventListener("click", function () {
    var current = document.documentElement.getAttribute("data-theme");
    var prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    var isDarkNow = current === "dark" || (!current && prefersDark);
    var next = isDarkNow ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("bhs-theme", next);
    showToast(next === "dark" ? "เปิดโหมดสีเข้มแล้ว" : "เปิดโหมดสีสว่างแล้ว");
  });

  if (localStorage.getItem("bhs-font") === "lg") {
    document.documentElement.setAttribute("data-font", "lg");
  }
  fontBtn.addEventListener("click", function () {
    var isLg = document.documentElement.getAttribute("data-font") === "lg";
    if (isLg) {
      document.documentElement.removeAttribute("data-font");
      localStorage.removeItem("bhs-font");
      showToast("ปรับขนาดตัวอักษรเป็นปกติ");
    } else {
      document.documentElement.setAttribute("data-font", "lg");
      localStorage.setItem("bhs-font", "lg");
      showToast("ขยายขนาดตัวอักษรให้อ่านง่ายขึ้น");
    }
  });

  // ---------- Mobile Menu ----------
  menuBtn.addEventListener("click", function () {
    var open = nav.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
  });

  nav.addEventListener("click", function (e) {
    if (e.target.tagName === "A") {
      nav.classList.remove("open");
      menuBtn.setAttribute("aria-expanded", "false");
    }
  });

  // ---------- Quick Links ----------
  function renderQuickLinks(containerId) {
    var el = document.getElementById(containerId);
    if (!el) return;
    el.innerHTML = data.quickLinks.map(function (q) {
      return (
        '<a class="qlink" href="' + esc(q.url) + '" target="_blank" rel="noopener">' +
          '<span class="qcode">' + esc(q.code) + "</span>" +
          "<strong>" + esc(q.title) + "</strong>" +
          "<span>" + esc(q.desc) + "</span>" +
          '<span class="arrow">' + esc(q.action) + " ↗</span>" +
        "</a>"
      );
    }).join("");
  }

  // ---------- News Rendering & Modal ----------
  var newsModal = document.getElementById("newsModal");
  function openNewsModal(itemId) {
    var item = data.news.filter(function (n) { return n.id === itemId; })[0];
    if (!item) return;
    document.getElementById("modalTag").textContent = item.tag;
    document.getElementById("modalDate").textContent = item.day + " " + item.month;
    document.getElementById("modalTitle").textContent = item.title;
    document.getElementById("modalBody").textContent = item.detail;
    var link = document.getElementById("modalExtLink");
    link.href = item.url;
    link.textContent = item.linkLabel + " ↗";
    newsModal.hidden = false;
  }

  function closeNewsModal() {
    newsModal.hidden = true;
  }

  document.getElementById("closeNewsModal").addEventListener("click", closeNewsModal);
  document.getElementById("modalDoneBtn").addEventListener("click", closeNewsModal);
  newsModal.addEventListener("click", function (e) {
    if (e.target === newsModal) closeNewsModal();
  });

  function buildNewsCardsHTML(items) {
    return items.map(function (n) {
      return (
        '<article class="card news-card">' +
          '<div class="datechip"><span class="d">' + esc(n.day) + '</span><span class="m">' + esc(n.month) + "</span></div>" +
          '<div class="body">' +
            '<span class="tag">' + esc(n.tag) + "</span>" +
            "<h3>" + esc(n.title) + "</h3>" +
            "<p>" + esc(n.summary) + "</p>" +
            '<div class="news-actions">' +
              '<button class="link-btn js-open-news" type="button" data-news-id="' + esc(n.id) + '">อ่านรายละเอียด</button>' +
              '<a class="link-btn" href="' + esc(n.url) + '" target="_blank" rel="noopener">' + esc(n.linkLabel) + " ↗</a>" +
            "</div>" +
          "</div>" +
        "</article>"
      );
    }).join("");
  }

  function setupNewsView() {
    var homeGrid = document.getElementById("homeNewsGrid");
    if (homeGrid) homeGrid.innerHTML = buildNewsCardsHTML(data.news);

    var tags = ["ทั้งหมด"];
    data.news.forEach(function (n) {
      if (tags.indexOf(n.tag) === -1) tags.push(n.tag);
    });

    var activeTag = "ทั้งหมด";
    var searchTerm = "";
    var filterWrap = document.getElementById("newsFilters");
    var newsGrid = document.getElementById("newsGrid");
    var newsEmpty = document.getElementById("newsEmpty");
    var searchInput = document.getElementById("newsSearch");

    function renderFilters() {
      filterWrap.innerHTML = tags.map(function (t) {
        return '<button type="button" class="pill' + (t === activeTag ? " active" : "") + '" data-tag="' + esc(t) + '">' + esc(t) + "</button>";
      }).join("");
    }

    function renderList() {
      var q = searchTerm.trim().toLowerCase();
      var filtered = data.news.filter(function (n) {
        var matchTag = activeTag === "ทั้งหมด" || n.tag === activeTag;
        var matchSearch = !q || (n.title + " " + n.summary + " " + n.tag).toLowerCase().indexOf(q) !== -1;
        return matchTag && matchSearch;
      });
      newsGrid.innerHTML = buildNewsCardsHTML(filtered);
      newsEmpty.hidden = filtered.length > 0;
    }

    filterWrap.addEventListener("click", function (e) {
      var btn = e.target.closest("button[data-tag]");
      if (!btn) return;
      activeTag = btn.getAttribute("data-tag");
      renderFilters();
      renderList();
    });

    searchInput.addEventListener("input", function () {
      searchTerm = searchInput.value;
      renderList();
    });

    renderFilters();
    renderList();

    document.addEventListener("click", function (e) {
      var btn = e.target.closest(".js-open-news");
      if (!btn) return;
      openNewsModal(btn.getAttribute("data-news-id"));
    });
  }

  // ---------- History Timeline ----------
  function setupHistoryView() {
    var eras = [
      { id: "all", label: "ทั้งหมด (9 ช่วง)" },
      { id: "founding", label: "ยุคก่อตั้ง (2496–2512)" },
      { id: "expansion", label: "ขยายอาคารเรียน (2516–2538)" },
      { id: "modern", label: "พัฒนาสมัยใหม่ (2549–2551)" }
    ];
    var activeEra = "all";
    var filterWrap = document.getElementById("historyFilters");
    var timelineEl = document.getElementById("historyTimeline");

    function renderFilters() {
      filterWrap.innerHTML = eras.map(function (er) {
        return '<button type="button" class="pill' + (er.id === activeEra ? " active" : "") + '" data-era="' + esc(er.id) + '">' + esc(er.label) + "</button>";
      }).join("");
    }

    function renderTimeline() {
      var list = data.history.filter(function (item) {
        return activeEra === "all" || item.era === activeEra;
      });
      timelineEl.innerHTML = list.map(function (item) {
        return (
          '<li class="' + (item.key ? "key" : "") + '">' +
            '<div class="yr">' + esc(item.year) + "<small>" + esc(item.sub) + "</small></div>" +
            '<div class="timeline-card">' +
              "<h3>" + esc(item.title) + "</h3>" +
              "<p>" + esc(item.desc) + "</p>" +
            "</div>" +
          "</li>"
        );
      }).join("");
    }

    filterWrap.addEventListener("click", function (e) {
      var btn = e.target.closest("button[data-era]");
      if (!btn) return;
      activeEra = btn.getAttribute("data-era");
      renderFilters();
      renderTimeline();
    });

    renderFilters();
    renderTimeline();
  }

  // ---------- People & Org Explorer ----------
  function setupPeopleView() {
    var dir = data.director;
    document.getElementById("directorCard").innerHTML =
      '<div class="avatar" aria-hidden="true">' + esc(dir.initials) + "</div>" +
      "<div>" +
        '<div class="role">' + esc(dir.role) + "</div>" +
        "<h3>" + esc(dir.name) + "</h3>" +
        "<p>" + esc(dir.subtitle) + "</p>" +
      "</div>";

    document.getElementById("orgLinks").innerHTML = data.orgLinks.map(function (l) {
      return '<a href="' + esc(l.url) + '" target="_blank" rel="noopener">' + esc(l.label) + " ↗</a>";
    }).join("");

    var activePillarId = "academic";
    var btnsWrap = document.getElementById("orgButtons");
    var detailEl = document.getElementById("orgDetailPanel");

    function renderButtons() {
      btnsWrap.innerHTML = data.orgPillars.map(function (p) {
        var cls = "org-node" + (p.id === "board" ? " board" : "") + (p.id === activePillarId ? " active" : "");
        return '<button type="button" class="' + cls + '" data-pillar="' + esc(p.id) + '">' + esc(p.title) + "</button>";
      }).join("");
    }

    function renderDetail() {
      var p = data.orgPillars.filter(function (x) { return x.id === activePillarId; })[0];
      if (!p) return;
      detailEl.innerHTML =
        '<span class="org-detail-badge">' + esc(p.badge) + "</span>" +
        "<h3>" + esc(p.title) + "</h3>" +
        "<p>" + esc(p.summary) + "</p>" +
        '<ul class="org-duty-list">' +
          p.items.map(function (it) { return "<li>" + esc(it) + "</li>"; }).join("") +
        "</ul>";
    }

    btnsWrap.addEventListener("click", function (e) {
      var btn = e.target.closest("button[data-pillar]");
      if (!btn) return;
      activePillarId = btn.getAttribute("data-pillar");
      renderButtons();
      renderDetail();
    });

    renderButtons();
    renderDetail();
  }

  // ---------- Moral School View (24 indicators) ----------
  function setupMoralView() {
    var filterWrap = document.getElementById("moralFilters");
    var gridEl = document.getElementById("moralGrid");
    var summaryEl = document.getElementById("moralSummary");
    var emptyEl = document.getElementById("moralEmpty");
    var searchInput = document.getElementById("moralSearch");
    var extrasEl = document.getElementById("moralExtras");

    var activeArea = "all";
    var searchTerm = "";

    var filterItems = [{ id: "all", label: "ทุกด้าน (24)" }];
    data.moralAreas.forEach(function (a) {
      filterItems.push({ id: a.id, label: a.n + " " + a.name + " (" + a.items.length + ")" });
    });

    function renderFilters() {
      filterWrap.innerHTML = filterItems.map(function (f) {
        return '<button type="button" class="pill' + (f.id === activeArea ? " active" : "") + '" data-area="' + esc(f.id) + '">' + esc(f.label) + "</button>";
      }).join("");
    }

    function renderGrid() {
      var q = searchTerm.trim().toLowerCase();
      var totalShown = 0;
      var html = [];

      data.moralAreas.forEach(function (area) {
        if (activeArea !== "all" && area.id !== activeArea) return;
        var matchedItems = [];
        area.items.forEach(function (it, idx) {
          var label = it[0];
          var slug = it[1];
          if (!q || (label + " " + area.name + " " + area.n).toLowerCase().indexOf(q) !== -1) {
            matchedItems.push({ num: idx + 1, label: label, slug: slug });
          }
        });
        if (matchedItems.length === 0) return;

        totalShown += matchedItems.length;
        var areaUrl = data.moralBaseUrl + area.path;
        html.push(
          '<article class="card area">' +
            '<div class="area-head">' +
              '<div><div class="n">' + esc(area.n) + '</div><h3><a href="' + esc(areaUrl) + '" target="_blank" rel="noopener">' + esc(area.name) + "</a></h3></div>" +
              '<div class="count">' + matchedItems.length + "<small>ตัวบ่งชี้</small></div>" +
            "</div>" +
            "<ol>" +
              matchedItems.map(function (it) {
                var itemUrl = areaUrl + "/" + it.slug;
                return (
                  '<li><a href="' + esc(itemUrl) + '" target="_blank" rel="noopener">' +
                    '<span class="ind-num">' + it.num + "</span>" +
                    "<span>" + esc(it.label) + "</span>" +
                    '<span class="ind-ext" aria-hidden="true">↗</span>' +
                  "</a></li>"
                );
              }).join("") +
            "</ol>" +
          "</article>"
        );
      });

      gridEl.innerHTML = html.join("");
      emptyEl.hidden = totalShown > 0;
      summaryEl.textContent = "กำลังแสดง " + totalShown + " จากทั้งหมด 24 ตัวบ่งชี้ (คลิกเพื่อเปิดเอกสารหลักฐานบน Google Sites)";
    }

    filterWrap.addEventListener("click", function (e) {
      var btn = e.target.closest("button[data-area]");
      if (!btn) return;
      activeArea = btn.getAttribute("data-area");
      renderFilters();
      renderGrid();
    });

    searchInput.addEventListener("input", function () {
      searchTerm = searchInput.value;
      renderGrid();
    });

    extrasEl.innerHTML = data.moralExtras.map(function (ex) {
      return (
        '<a class="moral-extra-card" href="' + esc(ex.url) + '" target="_blank" rel="noopener">' +
          "<div><strong>" + esc(ex.label) + "</strong><span>" + esc(ex.desc) + "</span></div>" +
          '<span class="go">เปิดเอกสาร ↗</span>' +
        "</a>"
      );
    }).join("");

    renderFilters();
    renderGrid();
  }

  // ---------- Contact Copy Buttons ----------
  function setupContactActions() {
    document.getElementById("copyAddressBtn").addEventListener("click", function () {
      copyText(data.meta.address, "คัดลอกที่อยู่โรงเรียนแล้ว");
    });
    document.getElementById("copyCoordBtn").addEventListener("click", function () {
      copyText(data.meta.coordinates.lat + ", " + data.meta.coordinates.lng, "คัดลอกพิกัด GPS แล้ว");
    });
  }

  // ---------- Global Quick Search (Ctrl+K) ----------
  function setupGlobalSearch() {
    var modal = document.getElementById("searchModal");
    var input = document.getElementById("globalSearchInput");
    var resultsEl = document.getElementById("globalSearchResults");
    var trigger = document.getElementById("searchTrigger");
    var closeBtn = document.getElementById("closeSearchModal");

    var index = [
      { kind: "หน้าเว็บ", title: "หน้าแรกโรงเรียน", sub: "ภาพรวม คติพจน์ และข้อมูลสำคัญ", href: "#home" },
      { kind: "หน้าเว็บ", title: "ข่าวและกิจกรรม", sub: "กีฬากลุ่มเครือข่าย Big Cleaning Day ศิลปหัตถกรรม", href: "#news" },
      { kind: "หน้าเว็บ", title: "ประวัติโรงเรียน", sub: "ก่อตั้ง 16 พฤษภาคม พ.ศ. 2496 พื้นที่ 27 ไร่ 2 งาน 50 ตร.ว.", href: "#history" },
      { kind: "หน้าเว็บ", title: "ผู้บริหารและโครงสร้าง", sub: "นางสาวแพรวนภา รุ่งเรืองโชติสกุล และการบริหาร 4 งาน", href: "#people" },
      { kind: "หน้าเว็บ", title: "โรงเรียนคุณธรรม สพฐ.", sub: "4 ด้าน 24 ตัวบ่งชี้ พร้อมหลักฐาน", href: "#moral" },
      { kind: "หน้าเว็บ", title: "ติดต่อโรงเรียน", sub: "ทางหลวงจังหวัดหมายเลข 1213 ต.คุ้งตะเภา อ.เมืองอุตรดิตถ์", href: "#contact" }
    ];

    data.news.forEach(function (n) {
      index.push({ kind: "ข่าว", title: n.title, sub: n.day + " " + n.month + " · " + n.summary, href: "#news" });
    });

    data.history.forEach(function (h) {
      index.push({ kind: "ประวัติ", title: "พ.ศ. " + h.year + " · " + h.title, sub: h.desc, href: "#history" });
    });

    data.moralAreas.forEach(function (area) {
      area.items.forEach(function (it, idx) {
        index.push({
          kind: area.n + " " + area.name,
          title: (idx + 1) + ". " + it[0],
          sub: "เปิดเอกสารหลักฐานบน Google Sites",
          href: data.moralBaseUrl + area.path + "/" + it[1],
          external: true
        });
      });
    });

    data.quickLinks.forEach(function (q) {
      index.push({ kind: "ลิงก์สำคัญ", title: q.title, sub: q.desc, href: q.url, external: true });
    });

    function renderResults(query) {
      var q = query.trim().toLowerCase();
      var matches = !q
        ? index.slice(0, 8)
        : index.filter(function (item) {
            return (item.title + " " + item.sub + " " + item.kind).toLowerCase().indexOf(q) !== -1;
          }).slice(0, 14);

      if (!matches.length) {
        resultsEl.innerHTML = '<div class="empty-state">ไม่พบข้อมูลที่ตรงกับคำค้นหา</div>';
        return;
      }

      resultsEl.innerHTML = matches.map(function (m) {
        var attrs = m.external ? ' target="_blank" rel="noopener"' : "";
        return (
          '<a class="search-item" href="' + esc(m.href) + '"' + attrs + ">" +
            "<div><strong>" + esc(m.title) + "</strong><small>" + esc(m.sub) + "</small></div>" +
            '<span class="search-kind">' + esc(m.kind) + (m.external ? " ↗" : "") + "</span>" +
          "</a>"
        );
      }).join("");
    }

    function openSearch() {
      modal.hidden = false;
      input.value = "";
      renderResults("");
      setTimeout(function () { input.focus(); }, 20);
    }

    function closeSearch() {
      modal.hidden = true;
    }

    trigger.addEventListener("click", openSearch);
    closeBtn.addEventListener("click", closeSearch);
    modal.addEventListener("click", function (e) {
      if (e.target === modal) closeSearch();
    });
    resultsEl.addEventListener("click", function (e) {
      if (e.target.closest("a.search-item")) closeSearch();
    });
    input.addEventListener("input", function () {
      renderResults(input.value);
    });

    document.addEventListener("keydown", function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        openSearch();
      } else if (e.key === "Escape") {
        if (!modal.hidden) closeSearch();
        if (!newsModal.hidden) closeNewsModal();
      }
    });
  }

  // ---------- Hash Router ----------
  function route() {
    var h = (location.hash || "").replace(/^#/, "");
    if (!TITLES[h]) h = "home";
    views.forEach(function (v) {
      v.hidden = v.getAttribute("data-view") !== h;
    });
    navLinks.forEach(function (l) {
      l.classList.toggle("active", l.getAttribute("href") === "#" + h);
    });
    document.title = h === "home"
      ? data.meta.nameTh + " · " + data.meta.nameEn
      : TITLES[h] + " · " + data.meta.nameTh;
    window.scrollTo(0, 0);
  }

  // ---------- Initialize ----------
  computeSchoolAge();
  renderQuickLinks("homeQuickGrid");
  renderQuickLinks("contactQuickGrid");
  setupNewsView();
  setupHistoryView();
  setupPeopleView();
  setupMoralView();
  setupContactActions();
  setupGlobalSearch();

  window.addEventListener("hashchange", route);
  route();
})();
