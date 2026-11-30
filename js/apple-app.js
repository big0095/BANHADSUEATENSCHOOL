/**
 * Apple Design Landing Page Script — โรงเรียนบ้านหาดเสือเต้น
 * Implements Apple interactive components, smooth scroll, search, and indicators explorer.
 */

(function () {
  var data = window.SCHOOL_DATA;
  if (!data) return;

  // 1. Calculate school age in Buddhist Era (founded 16 May 2496)
  function initSchoolAge() {
    var now = new Date();
    var be = now.getFullYear() + 543;
    var beforeMay16 = now.getMonth() < 4 || (now.getMonth() === 4 && now.getDate() < 16);
    var age = be - data.meta.foundedYearBE - (beforeMay16 ? 1 : 0);
    var ageElements = document.querySelectorAll(".js-school-age");
    ageElements.forEach(function (el) {
      el.textContent = age;
    });
  }

  // 2. Toast Notice
  var toastTimer = null;
  function showToast(message) {
    var toast = document.getElementById("toastNotice");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove("show");
    }, 2500);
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
      showToast("ไม่สามารถคัดลอกได้");
    }
    document.body.removeChild(ta);
  }

  // 3. Moral School 4 Pillars Interactive Tabs
  function initMoralPillars() {
    var tabsWrap = document.getElementById("pillarTabs");
    var contentWrap = document.getElementById("pillarContent");
    if (!tabsWrap || !contentWrap) return;

    var activeAreaId = "school";

    function renderTabs() {
      tabsWrap.innerHTML = data.moralAreas.map(function (area) {
        var isActive = area.id === activeAreaId;
        return (
          '<button type="button" class="pillar-chip' + (isActive ? ' active' : '') + '" data-area-id="' + area.id + '">' +
            area.n + ' ' + area.name + ' (' + area.items.length + ')' +
          '</button>'
        );
      }).join("");
    }

    function renderContent() {
      var area = data.moralAreas.filter(function (a) { return a.id === activeAreaId; })[0];
      if (!area) return;
      var areaUrl = data.moralBaseUrl + area.path;

      var headerHtml =
        '<div style="display:flex; justify-content:space-between; align-items:baseline; margin-bottom:12px; flex-wrap:wrap; gap:8px;">' +
          '<div>' +
            '<span class="kicker kicker-on-dark" style="margin-bottom:4px; display:block;">' + area.n + '</span>' +
            '<h3 class="display-md" style="color:#ffffff; margin:0;">' + area.name + '</h3>' +
          '</div>' +
          '<a class="text-link text-link-on-dark" href="' + areaUrl + '" target="_blank" rel="noopener">' +
            'เปิดเอกสารหลักฐานทั้งหมด ↗' +
          '</a>' +
        '</div>' +
        '<p style="color:var(--body-muted); margin-bottom:20px; font-size:16px;">ตัวบ่งชี้การดำเนินงานโรงเรียนคุณธรรม สพฐ. ' + area.items.length + ' รายการ พร้อมเกณฑ์ประเมินและเอกสารประกอบ</p>';

      var itemsHtml = '<ul class="pillar-indicators-list">' +
        area.items.map(function (it, idx) {
          var itemUrl = areaUrl + '/' + it[1];
          return (
            '<li>' +
              '<a href="' + itemUrl + '" target="_blank" rel="noopener">' +
                '<span class="indicator-num">' + (idx + 1) + '</span>' +
                '<span>' + it[0] + '</span>' +
                '<span style="margin-left:auto; opacity:0.6; font-size:13px;" aria-hidden="true">↗</span>' +
              '</a>' +
            '</li>'
          );
        }).join("") +
      '</ul>';

      contentWrap.innerHTML = headerHtml + itemsHtml;
    }

    tabsWrap.addEventListener("click", function (e) {
      var btn = e.target.closest("button[data-area-id]");
      if (!btn) return;
      activeAreaId = btn.getAttribute("data-area-id");
      renderTabs();
      renderContent();
    });

    renderTabs();
    renderContent();
  }

  // 4. News Detail Modal
  function initNewsModal() {
    var modal = document.getElementById("newsModal");
    var closeBtn = document.getElementById("closeNewsModal");
    if (!modal) return;

    function openModal(newsId) {
      var item = data.news.filter(function (n) { return n.id === newsId; })[0];
      if (!item) return;

      document.getElementById("modalNewsTag").textContent = item.tag;
      document.getElementById("modalNewsDate").textContent = item.day + " " + item.month;
      document.getElementById("modalNewsTitle").textContent = item.title;
      document.getElementById("modalNewsDesc").textContent = item.detail;
      var link = document.getElementById("modalNewsLink");
      link.href = item.url;
      link.textContent = item.linkLabel + " ↗";

      modal.classList.add("open");
    }

    function closeModal() {
      modal.classList.remove("open");
    }

    if (closeBtn) closeBtn.addEventListener("click", closeModal);
    modal.addEventListener("click", function (e) {
      if (e.target === modal) closeModal();
    });

    document.addEventListener("click", function (e) {
      var btn = e.target.closest(".js-open-news");
      if (!btn) return;
      e.preventDefault();
      openModal(btn.getAttribute("data-news-id"));
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && modal.classList.contains("open")) {
        closeModal();
      }
    });
  }

  // 5. Apple Spotlight Search
  function initSearch() {
    var searchModal = document.getElementById("searchModal");
    var searchInput = document.getElementById("searchInput");
    var searchResults = document.getElementById("searchResults");
    var openBtn = document.getElementById("openSearchBtn");
    var closeBtn = document.getElementById("closeSearchBtn");
    if (!searchModal) return;

    var searchIndex = [
      { kind: "ภาพรวม", title: "โรงเรียนบ้านหาดเสือเต้น", sub: "หน้าแรก ข้อมูลทั่วไป คติพจน์ สถิติสำคัญ", href: "#overview" },
      { kind: "คุณธรรม", title: "โรงเรียนคุณธรรม สพฐ. 4 ด้าน", sub: "24 ตัวบ่งชี้ โรงเรียน ผู้บริหาร ครู นักเรียน", href: "#moral" },
      { kind: "ข่าวสาร", title: "ข่าวกิจกรรมและชุมชน", sub: "กีฬากลุ่มเครือข่าย Big Cleaning Day ศิลปหัตถกรรม", href: "#news" },
      { kind: "แกลเลอรี", title: "แกลเลอรีภาพกิจกรรม", sub: "ภาพบรรยากาศอาคารเรียนและกิจกรรมนักเรียน", href: "#gallery" },
      { kind: "ประวัติ", title: "ประวัติศาสตร์ 73 ปี", sub: "จากศาลาวัดหาดเสือเต้น สู่ที่ดิน 27 ไร่", href: "#history" },
      { kind: "บริหาร", title: "โครงสร้างการบริหาร 4 งาน", sub: "วิชาการ งบประมาณ บุคคล บริหารทั่วไป", href: "#governance" },
      { kind: "สารสนเทศ", title: "ศูนย์รวมเอกสารและระบบสารสนเทศ", sub: "พหุปัญญา ปฏิทินกิจกรรม คลังเอกสาร Drive", href: "#services" },
      { kind: "ติดต่อ", title: "ที่ตั้งและแผนที่โรงเรียน", sub: "พิกัด GPS ทางหลวงหมายเลข 1213 ต.คุ้งตะเภา", href: "#contact" },
      { kind: "Facebook", title: "Facebook ทางการ: โรงเรียนบ้านหาดเสือเต้น", sub: "อัปเดตกิจกรรมรายวันและภาพถ่ายชุมชน", href: "https://web.facebook.com/p/%E0%B9%82%E0%B8%A3%E0%B8%87%E0%B9%80%E0%B8%A3%E0%B8%B5%E0%B8%A2%E0%B8%99%E0%B8%9A%E0%B9%89%E0%B8%B2%E0%B8%99%E0%B8%AB%E0%B8%B2%E0%B8%94%E0%B9%80%E0%B8%AA%E0%B8%B7%E0%B8%AD%E0%B9%80%E0%B8%95%E0%B9%89%E0%B8%99-100090408782180/", external: true }
    ];

    data.news.forEach(function (n) {
      searchIndex.push({ kind: "ข่าว", title: n.title, sub: n.day + " " + n.month + " · " + n.summary, href: "#news" });
    });

    data.history.forEach(function (h) {
      searchIndex.push({ kind: "ประวัติ", title: "พ.ศ. " + h.year + " · " + h.title, sub: h.desc, href: "#history" });
    });

    data.moralAreas.forEach(function (area) {
      area.items.forEach(function (it, idx) {
        searchIndex.push({
          kind: area.name,
          title: (idx + 1) + ". " + it[0],
          sub: "ตัวบ่งชี้คุณธรรม " + area.n,
          href: data.moralBaseUrl + area.path + "/" + it[1],
          external: true
        });
      });
    });

    function renderResults(q) {
      var query = (q || "").trim().toLowerCase();
      var matches = !query
        ? searchIndex.slice(0, 8)
        : searchIndex.filter(function (it) {
            return (it.title + " " + it.sub + " " + it.kind).toLowerCase().indexOf(query) !== -1;
          }).slice(0, 12);

      if (!matches.length) {
        searchResults.innerHTML = '<li style="padding:20px; text-align:center; color:var(--ink-muted-48);">ไม่พบผลลัพธ์ที่ตรงกับคำค้นหา</li>';
        return;
      }

      searchResults.innerHTML = matches.map(function (m) {
        var ext = m.external ? ' target="_blank" rel="noopener"' : '';
        return (
          '<li>' +
            '<a href="' + m.href + '"' + ext + '>' +
              '<div>' +
                '<strong style="display:block; font-size:16px;">' + m.title + '</strong>' +
                '<small style="color:var(--ink-muted-80); font-size:13px;">' + m.sub + '</small>' +
              '</div>' +
              '<span class="search-result-kind">' + m.kind + (m.external ? ' ↗' : '') + '</span>' +
            '</a>' +
          '</li>'
        );
      }).join("");
    }

    function openSearch() {
      searchModal.classList.add("open");
      searchInput.value = "";
      renderResults("");
      setTimeout(function () { searchInput.focus(); }, 50);
    }

    function closeSearch() {
      searchModal.classList.remove("open");
    }

    if (openBtn) openBtn.addEventListener("click", openSearch);
    if (closeBtn) closeBtn.addEventListener("click", closeSearch);
    searchModal.addEventListener("click", function (e) {
      if (e.target === searchModal) closeSearch();
    });
    searchResults.addEventListener("click", function (e) {
      if (e.target.closest("a")) closeSearch();
    });

    searchInput.addEventListener("input", function () {
      renderResults(searchInput.value);
    });

    document.addEventListener("keydown", function (e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (searchModal.classList.contains("open")) {
          closeSearch();
        } else {
          openSearch();
        }
      } else if (e.key === "Escape" && searchModal.classList.contains("open")) {
        closeSearch();
      }
    });
  }

  // 6. Floating Sticky Bar & Scroll Highlighting
  function initScrollBehavior() {
    var stickyBar = document.getElementById("floatingStickyBar");
    var navLinks = document.querySelectorAll(".sub-nav-menu a");
    var sections = document.querySelectorAll("section[id]");

    window.addEventListener("scroll", function () {
      var y = window.scrollY;
      if (stickyBar) {
        if (y > 480 && (document.body.scrollHeight - y - window.innerHeight > 200)) {
          stickyBar.classList.add("visible");
        } else {
          stickyBar.classList.remove("visible");
        }
      }

      var currentId = "";
      sections.forEach(function (sec) {
        var top = sec.offsetTop - 120;
        if (y >= top) {
          currentId = sec.getAttribute("id");
        }
      });

      navLinks.forEach(function (link) {
        var href = link.getAttribute("href");
        if (href === "#" + currentId) {
          link.classList.add("active");
        } else {
          link.classList.remove("active");
        }
      });
    }, { passive: true });
  }

  // 7. Copy Buttons
  function initCopyButtons() {
    var copyAddrBtn = document.getElementById("copyAddressBtn");
    var copyGpsBtn = document.getElementById("copyGpsBtn");

    if (copyAddrBtn) {
      copyAddrBtn.addEventListener("click", function () {
        copyText(data.meta.address, "คัดลอกที่อยู่โรงเรียนเรียบร้อยแล้ว");
      });
    }
    if (copyGpsBtn) {
      copyGpsBtn.addEventListener("click", function () {
        copyText(data.meta.coordinates.lat + ", " + data.meta.coordinates.lng, "คัดลอกพิกัด GPS เรียบร้อยแล้ว");
      });
    }
  }

  // 8. Mobile Menu Toggle for Global Nav
  function initMobileMenu() {
    var toggleBtn = document.getElementById("globalNavMobileToggle");
    var links = document.querySelector(".global-nav-links");
    if (!toggleBtn || !links) return;

    toggleBtn.addEventListener("click", function () {
      var isShown = links.style.display === "flex";
      links.style.display = isShown ? "none" : "flex";
      if (!isShown) {
        links.style.position = "absolute";
        links.style.top = "44px";
        links.style.left = "0";
        links.style.right = "0";
        links.style.backgroundColor = "var(--surface-black)";
        links.style.flexDirection = "column";
        links.style.padding = "16px 24px";
        links.style.gap = "14px";
      }
    });

    links.addEventListener("click", function (e) {
      if (e.target.tagName === "A" && window.innerWidth <= 834) {
        links.style.display = "none";
      }
    });
  }

  // 9. Dynamic News Grid & Category Filter
  function initDynamicNews() {
    var filterBar = document.getElementById("newsFilterBar");
    var newsGrid = document.getElementById("dynamicNewsGrid");
    if (!filterBar || !newsGrid || !data.news) return;

    var tags = ["ทั้งหมด"];
    data.news.forEach(function (item) {
      if (tags.indexOf(item.tag) === -1) {
        tags.push(item.tag);
      }
    });

    var activeTag = "ทั้งหมด";

    function renderFilters() {
      filterBar.innerHTML = tags.map(function (tag) {
        var isActive = tag === activeTag;
        return (
          '<button type="button" class="news-filter-pill' + (isActive ? ' active' : '') + '" data-tag="' + tag + '">' +
            tag +
          '</button>'
        );
      }).join("");
    }

    function renderNewsCards() {
      var filtered = data.news.filter(function (item) {
        return activeTag === "ทั้งหมด" || item.tag === activeTag;
      });

      newsGrid.innerHTML = filtered.map(function (item) {
        return (
          '<article class="store-utility-card">' +
            '<span class="utility-card-badge">' + item.tag + ' · ' + item.day + ' ' + item.month + '</span>' +
            '<h3 class="utility-card-title">' + item.title + '</h3>' +
            '<p class="utility-card-desc">' + item.summary + '</p>' +
            '<div class="utility-card-footer">' +
              '<button class="text-link js-open-news" type="button" data-news-id="' + item.id + '">อ่านรายละเอียด</button>' +
              '<a class="caption" href="' + item.url + '" target="_blank" rel="noopener">' + item.linkLabel + ' ↗</a>' +
            '</div>' +
          '</article>'
        );
      }).join("");
    }

    filterBar.addEventListener("click", function (e) {
      var btn = e.target.closest("button[data-tag]");
      if (!btn) return;
      activeTag = btn.getAttribute("data-tag");
      renderFilters();
      renderNewsCards();
    });

    renderFilters();
    renderNewsCards();
  }

  // 10. Photo Gallery Lightbox & Document Center
  function initGalleryAndDocs() {
    var docListEl = document.getElementById("dynamicDocList");
    if (docListEl && data.documents) {
      docListEl.innerHTML = data.documents.map(function (doc) {
        return (
          '<a class="doc-item" href="' + doc.url + '" target="_blank" rel="noopener">' +
            '<div>' +
              '<div style="font-weight:600; font-size:15.5px; margin-bottom:2px;">' + doc.title + '</div>' +
              '<div class="caption" style="color:var(--ink-muted-80);">' + doc.desc + '</div>' +
            '</div>' +
            '<span class="doc-badge">' + doc.fileType + ' ↗</span>' +
          '</a>'
        );
      }).join("");
    }

    var galleryGrid = document.getElementById("dynamicGalleryGrid");
    var lightbox = document.getElementById("lightboxModal");
    if (!galleryGrid || !lightbox || !data.gallery) return;

    var currentIndex = 0;

    galleryGrid.innerHTML = data.gallery.map(function (item, idx) {
      return (
        '<article class="gallery-card" data-gal-idx="' + idx + '" tabindex="0" role="button" aria-label="ขยายดูภาพ ' + item.title + '">' +
          '<div class="gallery-thumb">' +
            '<img src="' + item.src + '" alt="' + item.title + '" loading="lazy">' +
          '</div>' +
          '<div class="gallery-meta">' +
            '<span class="utility-card-badge">' + item.category + ' · ' + item.date + '</span>' +
            '<h3 class="utility-card-title" style="margin-bottom:4px;">' + item.title + '</h3>' +
            '<p class="caption" style="color:var(--ink-muted-80); margin:0;">' + item.caption + '</p>' +
          '</div>' +
        '</article>'
      );
    }).join("");

    function showSlide(index) {
      if (index < 0) index = data.gallery.length - 1;
      if (index >= data.gallery.length) index = 0;
      currentIndex = index;

      var item = data.gallery[currentIndex];
      document.getElementById("lightboxImg").src = item.src;
      document.getElementById("lightboxImg").alt = item.title;
      document.getElementById("lightboxCategory").textContent = item.category + " · " + item.date;
      document.getElementById("lightboxTitle").textContent = item.title;
      document.getElementById("lightboxDesc").textContent = item.caption;
      document.getElementById("lightboxCounter").textContent = (currentIndex + 1) + " / " + data.gallery.length;
      lightbox.classList.add("open");
    }

    function closeLightbox() {
      lightbox.classList.remove("open");
    }

    galleryGrid.addEventListener("click", function (e) {
      var card = e.target.closest(".gallery-card");
      if (!card) return;
      showSlide(parseInt(card.getAttribute("data-gal-idx"), 10));
    });

    galleryGrid.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        var card = e.target.closest(".gallery-card");
        if (card) {
          e.preventDefault();
          showSlide(parseInt(card.getAttribute("data-gal-idx"), 10));
        }
      }
    });

    document.getElementById("closeLightboxBtn").addEventListener("click", closeLightbox);
    document.getElementById("lightboxPrevBtn").addEventListener("click", function () {
      showSlide(currentIndex - 1);
    });
    document.getElementById("lightboxNextBtn").addEventListener("click", function () {
      showSlide(currentIndex + 1);
    });

    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener("keydown", function (e) {
      if (!lightbox.classList.contains("open")) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") showSlide(currentIndex - 1);
      if (e.key === "ArrowRight") showSlide(currentIndex + 1);
    });
  }

  // Initialize all
  document.addEventListener("DOMContentLoaded", function () {
    initSchoolAge();
    initMoralPillars();
    initNewsModal();
    initSearch();
    initScrollBehavior();
    initCopyButtons();
    initMobileMenu();
    initDynamicNews();
    initGalleryAndDocs();
  });
})();
