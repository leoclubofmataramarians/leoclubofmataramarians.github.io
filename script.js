(() => {
  "use strict";

  const qs = (selector, root = document) => root.querySelector(selector);
  const qsa = (selector, root = document) => [
    ...root.querySelectorAll(selector),
  ];

  /* LIVE ANIMATED COUNTERS (Starts at 0, counts up & stops after preloader) */
  const counters = qsa(".counter");
  let countersStarted = false;

  const animateCounter = (el) => {
    const target = Number(el.dataset.target) || 0;
    const duration = 1800;
    const startTime = performance.now();
    el.textContent = "0";

    const step = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(eased * target);
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = target;
      }
    };
    requestAnimationFrame(step);
  };

  const initCounterObserver = () => {
    if (countersStarted || !counters.length) return;
    countersStarted = true;

    if ("IntersectionObserver" in window) {
      const statsObserver = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            animateCounter(entry.target);
            obs.unobserve(entry.target);
          });
        },
        { threshold: 0.35 },
      );
      counters.forEach((c) => statsObserver.observe(c));
    } else {
      counters.forEach((c) => (c.textContent = c.dataset.target));
    }
  };

  /* LOGO PRELOADER */
  const preloader = qs("#preloader");
  let preloaderDone = false;

  const hidePreloader = () => {
    if (preloaderDone) return;
    preloaderDone = true;
    preloader?.classList.add("hidden");
    document.body.classList.remove("is-loading");
    setTimeout(initCounterObserver, 250);
  };

  window.addEventListener("load", () => setTimeout(hidePreloader, 1450));
  setTimeout(hidePreloader, 2800);

  /* HERO MULTI-PHOTO SLIDER */
  const slides = qsa(".hero-slide");
  const dotsWrap = qs("#slider-dots");
  const prevBtn = qs("#hero-prev");
  const nextBtn = qs("#hero-next");
  const progressFill = qs("#slider-progress-fill");
  const SLIDE_DURATION = 5000;
  let slideIdx = 0;
  let slideTimer = null;

  if (slides.length && dotsWrap) {
    slides.forEach((_, idx) => {
      const dot = document.createElement("button");
      dot.className = `slider-dot${idx === 0 ? " active" : ""}`;
      dot.type = "button";
      dot.setAttribute("aria-label", `Go to slide ${idx + 1}`);
      dot.addEventListener("click", () => goToSlide(idx));
      dotsWrap.appendChild(dot);
    });

    const dots = qsa(".slider-dot", dotsWrap);

    const restartProgressBar = () => {
      if (!progressFill) return;
      progressFill.style.transition = "none";
      progressFill.style.transform = "scaleX(0)";
      void progressFill.offsetWidth;
      progressFill.style.transition = `transform ${SLIDE_DURATION}ms linear`;
      progressFill.style.transform = "scaleX(1)";
    };

    const goToSlide = (newIdx) => {
      slides[slideIdx].classList.remove("active");
      dots[slideIdx].classList.remove("active");
      slideIdx = (newIdx + slides.length) % slides.length;
      slides[slideIdx].classList.add("active");
      dots[slideIdx].classList.add("active");
      restartProgressBar();
      clearInterval(slideTimer);
      slideTimer = setInterval(() => goToSlide(slideIdx + 1), SLIDE_DURATION);
    };

    prevBtn?.addEventListener("click", () => goToSlide(slideIdx - 1));
    nextBtn?.addEventListener("click", () => goToSlide(slideIdx + 1));

    restartProgressBar();
    slideTimer = setInterval(() => goToSlide(slideIdx + 1), SLIDE_DURATION);
  }

  /* MOBILE NAV */
  const menuToggle = qs(".menu-toggle");
  const nav = qs("nav");
  if (menuToggle && nav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
      menuToggle.innerHTML = isOpen
        ? '<i class="fa-solid fa-xmark"></i>'
        : '<i class="fa-solid fa-bars"></i>';
    });

    nav.addEventListener("click", (e) => {
      if (!e.target.closest("a")) return;
      nav.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.innerHTML = '<i class="fa-solid fa-bars"></i>';
    });
  }

  /* STAGGERED SCROLL REVEALS */
  qsa(".project-grid .project-card").forEach((card, idx) => {
    card.classList.add("reveal");
    card.style.setProperty("--delay", `${(idx % 4) * 75}ms`);
  });

  const observeReveals = (elements) => {
    if (!("IntersectionObserver" in window)) {
      elements.forEach((el) => el.classList.add("active"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries, obs) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("active");
          obs.unobserve(entry.target);
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -30px 0px" },
    );
    elements.forEach((el) => observer.observe(el));
  };
  observeReveals(qsa(".reveal"));

  /* GPU SCROLL PROGRESS */
  const scrollProgress = qs(".scroll-progress");
  let scrollFrame = 0;
  const drawScrollProgress = () => {
    scrollFrame = 0;
    const scrollable =
      document.documentElement.scrollHeight - window.innerHeight;
    const value =
      scrollable > 0
        ? Math.min(1, Math.max(0, window.scrollY / scrollable))
        : 0;
    if (scrollProgress) scrollProgress.style.transform = `scaleX(${value})`;
  };
  window.addEventListener(
    "scroll",
    () => {
      if (!scrollFrame) scrollFrame = requestAnimationFrame(drawScrollProgress);
    },
    { passive: true },
  );
  drawScrollProgress();

  /* ACTIVE NAV LINK */
  const navLinks = qsa('nav a[href^="#"]');
  const sectionMap = new Map();
  navLinks.forEach((link) => {
    const section = qs(link.getAttribute("href"));
    if (section) sectionMap.set(section, link);
  });
  if ("IntersectionObserver" in window && sectionMap.size) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          navLinks.forEach((link) => link.classList.remove("active-link"));
          sectionMap.get(entry.target)?.classList.add("active-link");
        }
      },
      { rootMargin: "-38% 0px -54% 0px" },
    );
    sectionMap.forEach((_, section) => navObserver.observe(section));
  }

  /* CURRENT BOARD 2026/27 */
  const currentBoardMembers = [
    // Executive Committee
    {
      board: "executive",
      role: "President",
      name: "Leo Dahami Vihanga",
      image: "images/exco/26-27/dahami.jpg",
      initials: "DV",
    },
    {
      board: "executive",
      role: "Immediate Past Club President",
      name: "Leo Bisandi Mansari",
      image: "images/exco/26-27/bisandi.jpg",
      initials: "BM",
    },
    {
      board: "executive",
      role: "1st Vice President",
      name: "Leo Hashma Humam",
      image: "images/exco/26-27/hashma.jpg",
      initials: "HH",
    },
    {
      board: "executive",
      role: "2nd Vice President",
      name: "Leo Ranumi Lehara",
      image: "images/exco/26-27/ranumi.jpg",
      initials: "RL",
    },
    {
      board: "executive",
      role: "Secretary",
      name: "Leo Mihili Manjuswara",
      image: "images/exco/26-27/mihili.jpg",
      initials: "MM",
    },
    {
      board: "executive",
      role: "Treasurer",
      name: "Leo Shaza Maryam",
      image: "images/exco/26-27/shaza.jpg",
      initials: "SM",
    },
    {
      board: "executive",
      role: "Assistant Secretary",
      name: "Leo Sithuli Gihansa",
      image: "images/exco/26-27/sithuli.jpg",
      initials: "SG",
    },
    {
      board: "executive",
      role: "Assistant Treasurer",
      name: "Leo Sethuli Bihansa",
      image: "images/exco/26-27/sethuli.jpg",
      initials: "SB",
    },
    {
      board: "executive",
      role: "Membership Chairperson",
      name: "Leo Tharunya Dahanayaka",
      image: "images/exco/26-27/tharunya.jpg",
      initials: "TD",
    },

    // Board of Directors
    {
      board: "directors",
      role: "Director of Editorial",
      name: "Leo Pamudi Gayathmi",
      image: "images/exco/26-27/pamudi.jpg",
      initials: "PG",
    },
    {
      board: "directors",
      role: "Director of Public Relations",
      name: "Leo Ranumi Lehara",
      image: "images/exco/26-27/ranumi.jpg",
      initials: "RL",
    },
    {
      board: "directors",
      role: "Director of Fundraising",
      name: "Leo Sanuki Dinhara",
      image: "images/exco/26-27/sanuki.jpg",
      initials: "SD",
    },
    {
      board: "directors",
      role: "Director of Services & Joint Projects",
      name: "Leo Ishini Maheeka",
      image: "images/exco/26-27/ishini.jpg",
      initials: "IM",
    },
  ];

  const currentBoardGrid = qs("#current-board-grid");
  const boardTabs = qsa(".board-tab");

  const renderCurrentBoard = (boardName = "executive") => {
    if (!currentBoardGrid) return;
    const fragment = document.createDocumentFragment();
    const cards = [];

    currentBoardMembers
      .filter((m) => m.board === boardName)
      .forEach((member, idx) => {
        const card = document.createElement("article");
        card.className = "current-member-card reveal";
        card.style.setProperty("--delay", `${(idx % 4) * 60}ms`);

        const photoHTML = member.image
          ? `<img src="${member.image}" alt="${member.role} ${member.name}" loading="lazy" decoding="async">`
          : `<span class="member-initials" aria-hidden="true">${member.initials}</span>`;

        card.innerHTML = `
          <div class="current-member-photo">${photoHTML}</div>
          <div class="current-member-info">
            <h4>${member.role}</h4>
            <p>${member.name}</p>
          </div>
        `;
        fragment.appendChild(card);
        cards.push(card);
      });

    currentBoardGrid.replaceChildren(fragment);
    observeReveals(cards);
  };

  boardTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      boardTabs.forEach((item) => {
        const active = item === tab;
        item.classList.toggle("active", active);
        item.setAttribute("aria-selected", String(active));
      });
      renderCurrentBoard(tab.dataset.boardTarget);
    });
  });
  renderCurrentBoard();

  /* NEWSLETTER (NEWEST FIRST — EXACT FILENAMES FROM images/newsletter/) */
  const newsletterIssues = [
    {
      title: "Inside Marians",
      edition: "Volume 2 Edition 5",
      image: "images/newsletter/imv2e5.jpg",
      url: "https://anyflip.com/oetwe/lxnm/",
    },
    {
      title: "Inside Marians",
      edition: "Volume 2 Edition 4",
      image: "images/newsletter/imv2e4.jpg",
      url: "https://anyflip.com/gidmt/flfw/",
    },
    {
      title: "Inside Marians",
      edition: "Volume 2 Edition 3",
      image: "images/newsletter/imv2e3.jpg",
      url: "https://anyflip.com/gidmt/nvsc/",
    },
    {
      title: "Inside Marians",
      edition: "Volume 2 Edition 2",
      image: "images/newsletter/imv2e2.jpg",
      url: "https://anyflip.com/gidmt/akii/",
    },
    {
      title: "Inside Marians",
      edition: "Volume 2 Edition 1",
      image: "images/newsletter/imv2e1.png",
      url: "https://anyflip.com/gidmt/oikv/",
    },
    {
      title: "Inside Marians",
      edition: "Volume 1 Edition 11",
      image: "images/newsletter/imv1e11.jpg",
      url: "https://anyflip.com/gidmt/alfn/",
    },
    {
      title: "Inside Marians",
      edition: "Volume 1 Edition 10",
      image: "images/newsletter/imv1e10.jpg",
      url: "https://anyflip.com/gidmt/zmzn/",
    },
    {
      title: "Inside Marians",
      edition: "Volume 1 Edition 9",
      image: "images/newsletter/imv1e9.jpg",
      url: "https://anyflip.com/gidmt/uxrl/",
    },
    {
      title: "Inside Marians",
      edition: "Volume 1 Edition 8",
      image: "images/newsletter/imv1e8.png",
      url: "https://anyflip.com/gidmt/resd/",
    },
    {
      title: "Inside Marians",
      edition: "Volume 1 Edition 7",
      image: "images/newsletter/imv1e7.jpg",
      url: "https://anyflip.com/gidmt/mbyq/",
    },
    {
      title: "Inside Marians",
      edition: "Volume 1 Edition 6",
      image: "images/newsletter/imv1e6.jpg",
      url: "https://anyflip.com/gidmt/hsbx/",
    },
    {
      title: "Inside Marians",
      edition: "Volume 1 Edition 5",
      image: "images/newsletter/imv1e5.jpg",
      url: "https://anyflip.com/gidmt/mwzi/",
    },
    {
      title: "Inside Marians",
      edition: "Volume 1 Edition 4",
      image: "images/newsletter/imv1e4.jpg",
      url: "https://anyflip.com/gidmt/psft/",
    },
    {
      title: "Inside Marians",
      edition: "Volume 1 Edition 3",
      image: "images/newsletter/imv1e3.jpg",
      url: "https://anyflip.com/gidmt/lzne/",
    },
    {
      title: "Inside Marians",
      edition: "Volume 1 Edition 2",
      image: "images/newsletter/imv1e2.jpg",
      url: "https://anyflip.com/gidmt/mevl/",
    },
    {
      title: "Inside Marians",
      edition: "Volume 1 Edition 1",
      image: "images/newsletter/imv1e1.jpg",
      url: "https://anyflip.com/gidmt/tzgn/",
    },
  ];

  const newsletterFeatured = qs("#newsletter-featured");
  const newsletterGrid = qs("#newsletter-grid");
  const newsletterSearchInput = qs("#newsletter-search-input");
  const newsletterToggleBtn = qs("#newsletter-toggle-btn");
  const newsletterResultCount = qs("#newsletter-result-count");

  const INITIAL_VISIBLE = 6;
  let showAll = false;
  let query = "";

  const renderNewsletterGrid = () => {
    if (!newsletterGrid) return;
    const archive = newsletterIssues.slice(1);
    const normalized = query.trim().toLowerCase();
    const filtered = normalized
      ? archive.filter((i) =>
          `${i.title} ${i.edition}`.toLowerCase().includes(normalized),
        )
      : archive;

    const visible =
      showAll || normalized ? filtered : filtered.slice(0, INITIAL_VISIBLE);
    const fragment = document.createDocumentFragment();

    if (!visible.length) {
      const empty = document.createElement("div");
      empty.style.gridColumn = "1 / -1";
      empty.style.padding = "40px 12px";
      empty.style.textAlign = "center";
      empty.style.color = "var(--text-muted)";
      empty.textContent = "No editions match your search.";
      fragment.appendChild(empty);
    } else {
      visible.forEach((issue) => {
        const card = document.createElement("a");
        card.className = "newsletter-card";
        card.href = issue.url;
        card.target = "_blank";
        card.rel = "noopener noreferrer";
        card.innerHTML = `
          <img src="${issue.image}" alt="${issue.title} ${issue.edition}" loading="lazy" decoding="async" />
          <div class="newsletter-card-meta">
            <strong>${issue.title}</strong>
            <span>${issue.edition}</span>
          </div>
        `;
        fragment.appendChild(card);
      });
    }

    newsletterGrid.replaceChildren(fragment);

    if (newsletterResultCount) {
      newsletterResultCount.textContent = `Showing ${visible.length} of ${filtered.length} archived editions`;
    }

    if (newsletterToggleBtn) {
      const canToggle = !normalized && filtered.length > INITIAL_VISIBLE;
      newsletterToggleBtn.hidden = !canToggle;
      newsletterToggleBtn.innerHTML = showAll
        ? 'Show Less <i class="fa-solid fa-chevron-up"></i>'
        : 'Show All Editions <i class="fa-solid fa-chevron-down"></i>';
    }
  };

  if (newsletterFeatured) {
    const latest = newsletterIssues[0];
    newsletterFeatured.innerHTML = `
      <img class="featured-cover" src="${latest.image}" alt="${latest.title} ${latest.edition}" loading="lazy" decoding="async" />
      <div class="featured-copy">
        <span class="section-kicker">Latest Edition</span>
        <h3>${latest.title}</h3>
        <p>${latest.edition}</p>
        <a class="cta-pill" href="${latest.url}" target="_blank" rel="noopener noreferrer">
          Read Edition
          <span class="cta-arrow"><i class="fa-solid fa-arrow-right"></i></span>
        </a>
      </div>
    `;
    renderNewsletterGrid();

    newsletterSearchInput?.addEventListener("input", (e) => {
      query = e.target.value;
      renderNewsletterGrid();
    });

    newsletterToggleBtn?.addEventListener("click", () => {
      showAll = !showAll;
      renderNewsletterGrid();
    });
  }

  /* PROJECT LIGHTBOX */
  const projectImages = {
    project1: [
      "holy3.jpg",
      "holy2.jpg",
      "holy4.jpg",
      "holy6.jpg",
      "holy1.jpg",
      "holy5.jpg",
    ],
    project2: ["ff1.jpg", "ff2.jpg", "ff3.jpg", "ff4.jpg", "ff5.jpg"],
    project3: ["btth1.jpg", "btth2.jpg"],
    project4: ["np1.jpg", "np2.jpg", "np3.jpg", "np4.jpg"],
    project5: ["ffmf2.jpg"],
  };

  const lightbox = qs("#lightbox");
  const lightboxImage = qs("#lightbox-img");
  let currentImages = [];
  let currentIndex = 0;

  window.openLightbox = (project) => {
    if (!projectImages[project] || !lightbox || !lightboxImage) return;
    currentImages = projectImages[project];
    currentIndex = 0;
    lightboxImage.src = currentImages[0];
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  };

  window.closeLightbox = () => {
    if (!lightbox) return;
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  };

  window.nextImage = () => {
    if (!currentImages.length || !lightboxImage) return;
    currentIndex = (currentIndex + 1) % currentImages.length;
    lightboxImage.src = currentImages[currentIndex];
  };

  window.prevImage = () => {
    if (!currentImages.length || !lightboxImage) return;
    currentIndex =
      (currentIndex - 1 + currentImages.length) % currentImages.length;
    lightboxImage.src = currentImages[currentIndex];
  };

  lightbox?.addEventListener("click", (e) => {
    if (e.target === lightbox) window.closeLightbox();
  });

  document.addEventListener("keydown", (e) => {
    if (!lightbox || !lightbox.classList.contains("open")) return;
    if (e.key === "Escape") window.closeLightbox();
    if (e.key === "ArrowRight") window.nextImage();
    if (e.key === "ArrowLeft") window.prevImage();
  });
})();
