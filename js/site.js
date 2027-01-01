(() => {
  const root = document.documentElement;
  const mobileMenuBtn = document.querySelector("#mobile-menu-btn");
  const mobileDrawer = document.querySelector("#mobile-drawer");
  const yearEl = document.querySelector("#year");
  const toastEl = document.querySelector("#toast");
  const chapterSubEl = document.querySelector("#story-chapter-sub");
  const scrollPctEl = document.querySelector("#scroll-pct");
  const bgScenesWrap = document.querySelector("#bg-scenes-wrap");
  const bgScenes = [...document.querySelectorAll(".bg-scene[data-scene]")];
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  root.setAttribute("data-theme", "dark");
  window.NikithaWorld3D?.setTheme("dark");

  /* ------------------------------------------------------------------
     Toast Helper
     ------------------------------------------------------------------ */
  let toastTimer = null;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toastEl.classList.remove("is-visible"), 2200);
  }

  /* ------------------------------------------------------------------
     7-Chapter Scroll Choreography & 3D Scene Cross-Fade + Mouse Tilt
     ------------------------------------------------------------------ */
  const chapterLabels = {
    about: "01 · SWE @ GOOGLE",
    experience: "02 · CAREER MAP",
    projects: "03 · SELECTED PROJECTS",
    skills: "04 · ARCHITECTURE STACK",
    education: "05 · EDUCATION & HONORS",
    resume: "06 · EXECUTIVE DOSSIER",
    contact: "07 · LET’S CONNECT"
  };

  // Which sections display one of the 5 stylized 3D cartoon scenes
  const sceneMap = {
    about: "about",
    experience: "experience",
    projects: "projects",
    skills: null,
    education: "education",
    resume: null,
    contact: "contact"
  };

  const sections = [...document.querySelectorAll("main section[id]")];
  const navLinks = [...document.querySelectorAll(".nav-links a")];
  const railLinks = [...document.querySelectorAll(".story-rail a")];

  let activeChapter = "about";
  function setChapter(id) {
    if (!id || !chapterLabels[id] || id === activeChapter) return;
    activeChapter = id;
    if (chapterSubEl) chapterSubEl.textContent = chapterLabels[id];

    const sceneKey = sceneMap[id];
    bgScenes.forEach((el) => {
      el.classList.toggle("is-active", Boolean(sceneKey) && el.dataset.scene === sceneKey);
    });

    window.NikithaWorld3D?.setChapter(id);

    const hash = `#${id}`;
    for (const link of [...navLinks, ...railLinks]) {
      const current = link.getAttribute("href") === hash;
      link.classList.toggle("active", current);
      if (current) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
  }

  let pointerX = 0;
  let pointerY = 0;
  let smoothX = 0;
  let smoothY = 0;
  let rafId = null;

  function updateChoreography() {
    const scrollY = window.scrollY;
    const vh = window.innerHeight || 900;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
    const ratio = Math.max(0, Math.min(1, scrollY / maxScroll));

    root.style.setProperty("--story-ratio", Math.max(0.03, ratio).toFixed(3));
    if (scrollPctEl) scrollPctEl.textContent = `${Math.round(ratio * 100)}%`;
    window.NikithaWorld3D?.setScrollProgress(ratio);

    const anchor = vh * 0.44;
    let found = sections[0]?.id || "about";
    for (const sec of sections) {
      if (sec.getBoundingClientRect().top <= anchor) {
        found = sec.id;
      }
    }
    setChapter(found);

    // Interactive 3D perspective tilt + parallax on the 3D cartoon scenes
    if (!prefersReduced && bgScenesWrap) {
      smoothX += (pointerX - smoothX) * 0.08;
      smoothY += (pointerY - smoothY) * 0.08;
      const rotY = smoothX * -3.6;
      const rotX = smoothY * 2.4;
      const tx = smoothX * -14;
      const ty = smoothY * -10;
      bgScenesWrap.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
    }

    rafId = null;
  }

  function schedule() {
    if (rafId === null) rafId = window.requestAnimationFrame(updateChoreography);
  }

  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule, { passive: true });

  if (!prefersReduced) {
    window.addEventListener(
      "pointermove",
      (e) => {
        if (e.pointerType !== "mouse") return;
        pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
        pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
        schedule();
      },
      { passive: true }
    );
  }
  schedule();

  /* ------------------------------------------------------------------
     Interactive Experience Career Map (SWE Google Forms Open by Default)
     ------------------------------------------------------------------ */
  const careerNodes = [...document.querySelectorAll("[data-career-node]")];

  careerNodes.forEach((node) => {
    const idx = node.dataset.careerNode;
    const trigger = node.querySelector("[data-career-trigger]");
    const detail = node.querySelector(".career-detail");
    if (!trigger || !detail) return;

    trigger.addEventListener("click", () => {
      const willOpen = !node.classList.contains("is-open");

      careerNodes.forEach((n) => {
        const isTarget = n === node && willOpen;
        n.classList.toggle("is-open", isTarget);
        const t = n.querySelector("[data-career-trigger]");
        const d = n.querySelector(".career-detail");
        t?.setAttribute("aria-expanded", String(isTarget));
        if (d) d.hidden = !isTarget;
      });

      if (willOpen) {
        window.NikithaWorld3D?.setActiveExp(idx);
        window.NikithaWorld3D?.triggerBurst(window.innerWidth * 0.72, window.innerHeight * 0.52, false);
      }
    });
  });

  /* ------------------------------------------------------------------
     Projects Category Filter + Big Full-Details Modal on Card Click
     ------------------------------------------------------------------ */
  const filterBtns = [...document.querySelectorAll(".filter-btn")];
  const projectCards = [...document.querySelectorAll("#project-grid .project-card")];

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.filter || "all";
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
      projectCards.forEach((card) => {
        const cats = (card.dataset.category || "").split(" ");
        card.classList.toggle("is-hidden", !(target === "all" || cats.includes(target)));
      });
      window.NikithaWorld3D?.triggerBurst(window.innerWidth * 0.72, window.innerHeight * 0.48, false);
    });
  });

  const projectCatalog = {
    girlscript: {
      title: "Education Outreach Platform",
      org: "GirlScript Foundation",
      date: "Aug 2021 — Feb 2022",
      badge: "5,000+ Students · Custom CMS",
      img: "assets/images/projects/girlscript-outreach-thumb.webp",
      contain: false,
      summary: "Built a responsive educational content hub serving 5,000+ students across India with a custom content management system (CMS) and streamlined partner onboarding portal.",
      highlights: [
        "Engineered a dynamic CMS enabling program coordinators to publish courses, schedules, and scholarships without manual code pushes.",
        "Built a partner onboarding workflow and responsive mobile-first layouts supporting 5,000+ learners."
      ],
      tags: ["JavaScript", "jQuery", "Bootstrap", "Custom CMS"],
      link: "https://github.com/Nikitha2309/Girl-Script-Education-Outreach-Website",
      linkText: "View on GitHub ↗"
    },
    naata: {
      title: "Enterprise Management Suite",
      org: "Naata Connection",
      date: "Oct 2021 — Dec 2021",
      badge: "Real-Time Geolocation · MERN",
      img: "assets/images/projects/naata.png",
      contain: true,
      summary: "Architected a full-stack mobile application and admin management dashboard providing employee attendance tracking, live work status updates, and real-time geolocation verification.",
      highlights: [
        "Designed REST APIs and MongoDB schemas for workforce attendance, client service tickets, and live field check-ins.",
        "Built an admin portal with real-time geolocation tracking to improve distributed workforce accountability."
      ],
      tags: ["React.js", "Node.js", "Express", "MongoDB"],
      link: "https://github.com/naataconnection/web-app-backend",
      linkText: "View Backend on GitHub ↗"
    },
    openresumes: {
      title: "OpenResumes",
      org: "Open Source · Web Platform",
      date: "Django",
      badge: "Open Source · Django",
      img: "assets/images/projects/open-resumes.jpeg",
      contain: false,
      summary: "An open-source resume-sharing and discovery platform helping students and early-career engineers learn directly from real-world technical resumes.",
      highlights: [
        "Built Django backend models, search filtering, and submission pipelines for categorized technical resumes.",
        "Designed clean peer-learning browsing workflows across software engineering roles and internships."
      ],
      tags: ["Python", "Django", "SQL", "HTML / CSS"],
      link: "https://github.com/Nikitha2309/OpenResumes",
      linkText: "View on GitHub ↗"
    },
    "prep-tracker": {
      title: "Interview Prep Tracker",
      org: "Developer Learning Hub",
      date: "Node.js",
      badge: "Full-Stack EdTech",
      img: "assets/images/projects/interview-prep-tracker.png",
      contain: false,
      summary: "A structured technical interview preparation hub featuring topic-wise coding problem tracks, company interview experiences, and community contributions.",
      highlights: [
        "Organized DSA and systems preparation into trackable topic lists with progress persistence.",
        "Enabled students to contribute and browse real company interview experiences in one unified portal."
      ],
      tags: ["Node.js", "Express", "JavaScript", "Web App"],
      link: "https://github.com/Nikitha2309/Interview-Prep-Tracker-Website",
      linkText: "View on GitHub ↗"
    },
    yearbook: {
      title: "IIT Guwahati Year Book",
      org: "IIT Guwahati Official Campus Product",
      date: "React",
      badge: "IIT Guwahati Official",
      img: "assets/images/projects/yearbook.png",
      contain: false,
      summary: "Maintained the official IIT Guwahati Year Book web portal and shipped feature upgrades improving day-to-day usability and graduating batch operations.",
      highlights: [
        "Shipped React frontend improvements and reliability fixes for graduating students and campus editors.",
        "Streamlined profile workflows and site administration for smooth annual yearbook releases."
      ],
      tags: ["React", "JavaScript", "Campus Web Ops"],
      link: "https://www.iitg.ac.in/yearbook",
      linkText: "Visit Year Book ↗"
    },
    gssoc: {
      title: "GirlScript Summer of Code ’21",
      org: "National Open-Source Program",
      date: "3 Repositories",
      badge: "36 PRs Merged",
      img: "assets/images/projects/gssoc.png",
      contain: false,
      summary: "Active open-source contributor during GirlScript Summer of Code, authoring and merging 36 pull requests across three community repositories.",
      highlights: [
        "Delivered 36 merged PRs covering UI enhancements, bug fixes, responsive layouts, and documentation.",
        "Collaborated across distributed maintainer teams through code reviews and Git workflows."
      ],
      tags: ["Open Source", "Git", "36 Merged PRs"],
      link: "https://github.com/Nikitha2309/GSSoC-21",
      linkText: "View Contributions ↗"
    },
    parallax: {
      title: "Parallax Showcase Website",
      org: "Microsoft Learn Student Ambassador Workshop",
      date: "HTML & CSS",
      badge: "Workshop Demo · Azure",
      img: "assets/images/projects/parallax-demo-thumb.webp",
      contain: false,
      summary: "A smooth multi-layer parallax scrolling website crafted as a live teaching demo for a student workshop on modern web design and Azure static hosting.",
      highlights: [
        "Built pure HTML5/CSS3 depth-layered scrolling transitions with zero heavy frameworks.",
        "Deployed live to demonstrate end-to-end cloud static hosting workflows during the MLSA session."
      ],
      tags: ["HTML5", "CSS3", "Azure Static Hosting"],
      link: "https://nikitha2309.github.io/Parallax-Website/",
      linkText: "Open Live Demo ↗"
    },
    maze: {
      title: "Mobile Maze",
      org: "Embedded Systems & Hardware",
      date: "Arduino",
      badge: "ECE · Bluetooth Hardware",
      img: "assets/images/projects/mobile-maze.png",
      contain: false,
      summary: "A Bluetooth-controlled physical maze prototype built with Arduino and dual-axis actuators—tilt the board wirelessly from a smartphone to guide the ball to the goal.",
      highlights: [
        "Interfaced smartphone tilt telemetry over Bluetooth to real-time Arduino servo control.",
        "Combined ECE hardware actuation with responsive embedded C++ control loops."
      ],
      tags: ["Arduino", "C / C++", "Bluetooth", "Embedded"],
      link: "https://github.com/Nikitha2309/Mobile-Maze",
      linkText: "View on GitHub ↗"
    }
  };

  const modal = document.querySelector("#project-modal");
  const pmMedia = document.querySelector("#pm-media");
  const pmImg = document.querySelector("#pm-img");
  const pmBadge = document.querySelector("#pm-badge");
  const pmOrg = document.querySelector("#pm-org");
  const pmDate = document.querySelector("#pm-date");
  const pmTitle = document.querySelector("#pm-title");
  const pmSummary = document.querySelector("#pm-summary");
  const pmHighlights = document.querySelector("#pm-highlights");
  const pmTags = document.querySelector("#pm-tags");
  const pmLink = document.querySelector("#pm-link");
  const pmClose = document.querySelector("#pm-close");

  let lastFocusedEl = null;

  /* Preload modal preview images so clicking Full Details renders instantly */
  Object.values(projectCatalog).forEach((item) => {
    if (!item.img) return;
    const pre = new Image();
    pre.src = item.img;
  });

  function openProjectModal(projectId) {
    const data = projectCatalog[projectId];
    if (!data || !modal) return;
    lastFocusedEl = document.activeElement;

    if (pmImg) {
      pmImg.src = data.img;
      pmImg.alt = `${data.title} preview`;
    }
    pmMedia?.classList.toggle("is-contain", Boolean(data.contain));
    if (pmBadge) pmBadge.textContent = data.badge;
    if (pmOrg) pmOrg.textContent = data.org;
    if (pmDate) pmDate.textContent = data.date;
    if (pmTitle) pmTitle.textContent = data.title;
    if (pmSummary) pmSummary.textContent = data.summary;

    if (pmHighlights) {
      pmHighlights.innerHTML = data.highlights.map((h) => `<li>${h}</li>`).join("");
    }
    if (pmTags) {
      pmTags.innerHTML = data.tags.map((t, i) => `<span class="chip${i === 0 ? " chip-cyan" : ""}">${t}</span>`).join("");
    }
    if (pmLink) {
      pmLink.href = data.link;
      pmLink.textContent = data.linkText;
    }

    modal.hidden = false;
    document.body.style.overflow = "hidden";
    pmClose?.focus();
    window.NikithaWorld3D?.triggerBurst(window.innerWidth * 0.72, window.innerHeight * 0.5, false);
  }

  function closeProjectModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = "";
    if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
      lastFocusedEl.focus();
    }
  }

  projectCards.forEach((card) => {
    const id = card.dataset.projectId;
    card.addEventListener("click", (e) => {
      if (e.target.closest("a")) return;
      openProjectModal(id);
    });
  });

  document.querySelectorAll("[data-open-project]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      openProjectModal(btn.dataset.openProject);
    });
  });

  modal?.querySelectorAll("[data-modal-close]").forEach((el) => {
    el.addEventListener("click", closeProjectModal);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeProjectModal();
  });

  /* ------------------------------------------------------------------
     Skills Interactive 4-Layer Architecture Stack + Detail Panel
     ------------------------------------------------------------------ */
  const isoSlabs = [...document.querySelectorAll("[data-iso-layer]")];
  const layerPills = [...document.querySelectorAll("[data-layer-select]")];
  const layerPanels = [...document.querySelectorAll("[data-layer-panel]")];
  const isoReadout = document.querySelector("#iso-active-readout");
  const isoSvg = document.querySelector("#skills-iso-svg");

  const layerOrder = ["languages", "frameworks", "systems", "ai"];
  const layerLabels = {
    languages: "LAYER 01 MAXIMIZED",
    frameworks: "LAYER 02 MAXIMIZED",
    systems: "LAYER 03 MAXIMIZED",
    ai: "LAYER 04 MAXIMIZED"
  };

  function selectSkillLayer(layerId, triggerBurst = false) {
    const selectedIdx = layerOrder.indexOf(layerId);
    if (selectedIdx < 0) return;

    layerPills.forEach((btn) => {
      const active = btn.dataset.layerSelect === layerId;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });

    layerPanels.forEach((pane) => {
      pane.hidden = pane.dataset.layerPanel !== layerId;
    });

    if (isoReadout) isoReadout.textContent = layerLabels[layerId] || "";

    // Move selected SVG slab to top of paint order and push sibling layers cleanly apart
    let selectedEl = null;
    isoSlabs.forEach((slab) => {
      const idx = layerOrder.indexOf(slab.dataset.isoLayer);
      const isSelected = idx === selectedIdx;
      slab.classList.toggle("is-selected", isSelected);
      slab.classList.toggle("is-pushed-up", idx < selectedIdx);
      slab.classList.toggle("is-pushed-down", idx > selectedIdx);
      slab.setAttribute("aria-pressed", String(isSelected));
      if (isSelected) selectedEl = slab;
    });

    if (selectedEl && isoSvg) {
      isoSvg.appendChild(selectedEl);
    }

    window.NikithaWorld3D?.setActiveSkill(layerId);
    if (triggerBurst) {
      window.NikithaWorld3D?.triggerBurst(window.innerWidth * 0.72, window.innerHeight * 0.52, false);
    }
  }

  isoSlabs.forEach((slab) => {
    const id = slab.dataset.isoLayer;
    slab.addEventListener("click", () => selectSkillLayer(id, true));
    slab.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        selectSkillLayer(id, true);
      }
    });
  });

  layerPills.forEach((pill) => {
    pill.addEventListener("click", () => selectSkillLayer(pill.dataset.layerSelect, true));
  });

  // Initialize Layer 01 selected & maximized cleanly on load
  selectSkillLayer("languages", false);

  /* ------------------------------------------------------------------
     Résumé View Switcher (PDF Preview vs Executive Snapshot)
     ------------------------------------------------------------------ */
  const resumeTabs = [...document.querySelectorAll("[data-resume-view]")];
  const pdfPanel = document.querySelector("#resume-pdf-panel");
  const snapshotPanel = document.querySelector("#resume-snapshot-panel");

  resumeTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const view = tab.dataset.resumeView;
      resumeTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", String(active));
      });
      if (pdfPanel && snapshotPanel) {
        pdfPanel.hidden = view !== "pdf";
        snapshotPanel.hidden = view !== "snapshot";
      }
    });
  });

  /* ------------------------------------------------------------------
     Copy Email & Phone Icon Buttons + Interactive Coffee Farewell
     ------------------------------------------------------------------ */
  document.querySelectorAll(".copy-icon-btn[data-copy]").forEach((btn) => {
    let resetTimer = null;
    btn.addEventListener("click", async () => {
      const value = btn.dataset.copy || "";
      const label = btn.dataset.copyLabel || "Text";
      try {
        await navigator.clipboard.writeText(value);
        btn.classList.add("is-copied");
        showToast(`${label} copied to clipboard`);
        if (resetTimer) window.clearTimeout(resetTimer);
        resetTimer = window.setTimeout(() => {
          btn.classList.remove("is-copied");
        }, 2000);
      } catch {
        showToast(value);
      }
    });
  });

  /* ------------------------------------------------------------------
     Send a Quick Note (Direct Email Notification + Mailto Fallback)
     ------------------------------------------------------------------ */
  const noteForm = document.querySelector("#quick-note-form");
  const noteName = document.querySelector("#note-name");
  const noteEmail = document.querySelector("#note-email");
  const noteMsg = document.querySelector("#note-message");
  const noteStatus = document.querySelector("#quick-note-status");
  const noteSubmitBtn = document.querySelector("#note-submit-btn");
  const noteMailtoBtn = document.querySelector("#note-mailto-btn");

  function openMailtoDraft() {
    const name = (noteName?.value || "").trim();
    const sender = (noteEmail?.value || "").trim();
    const msg = (noteMsg?.value || "").trim();
    const subject = encodeURIComponent(name ? `Portfolio Note from ${name}` : "Hello Nikitha!");
    const body = encodeURIComponent(
      `${msg || "Hi Nikitha, I'd love to connect!"}\n\n— ${name || "Portfolio Visitor"}${sender ? ` (${sender})` : ""}`
    );
    window.location.href = `mailto:nikithareddy2309@gmail.com?subject=${subject}&body=${body}`;
  }

  noteMailtoBtn?.addEventListener("click", openMailtoDraft);

  noteForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const name = (noteName?.value || "").trim();
    const email = (noteEmail?.value || "").trim();
    const message = (noteMsg?.value || "").trim();

    if (!name || !email || !message) {
      if (noteStatus) {
        noteStatus.textContent = "Please fill name, email & message";
        noteStatus.className = "quick-note-status is-error";
      }
      showToast("Please complete all three fields");
      return;
    }

    if (noteSubmitBtn) {
      noteSubmitBtn.disabled = true;
      noteSubmitBtn.textContent = "Sending…";
    }
    if (noteStatus) {
      noteStatus.textContent = "Delivering to Nikitha’s inbox…";
      noteStatus.className = "quick-note-status";
    }

    try {
      const res = await fetch("https://formsubmit.co/ajax/nikithareddy2309@gmail.com", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json"
        },
        body: JSON.stringify({
          name,
          email,
          message,
          _subject: `Portfolio Quick Note from ${name}`,
          _replyto: email,
          _template: "table"
        })
      });

      if (!res.ok) throw new Error("Delivery failed");

      noteForm.reset();
      if (noteStatus) {
        noteStatus.textContent = "Sent to Nikitha’s inbox ✓";
        noteStatus.className = "quick-note-status is-success";
      }
      showToast("Note sent! Nikitha will receive an email notification.");
      window.NikithaWorld3D?.triggerBurst(window.innerWidth * 0.74, window.innerHeight * 0.53, true);
    } catch {
      if (noteStatus) {
        noteStatus.textContent = "Opening email client instead…";
        noteStatus.className = "quick-note-status is-error";
      }
      showToast("Direct delivery blocked — opening email app");
      openMailtoDraft();
    } finally {
      if (noteSubmitBtn) {
        noteSubmitBtn.disabled = false;
        noteSubmitBtn.textContent = "Send Note ✈";
      }
    }
  });

  const coffeeBtn = document.querySelector("#coffee-farewell-btn");
  const coffeeSpeech = document.querySelector("#coffee-speech");
  const farewells = [
    "“Thanks for visiting — grabbing a coffee & waving bye!”",
    "“Fresh coffee brewed! Always up for a great systems or GenAI chat.”",
    "“Hope we get to build something impactful together soon!”",
    "“See you in your inbox — bye for now!”"
  ];
  let farewellIdx = 0;

  coffeeBtn?.addEventListener("click", () => {
    farewellIdx = (farewellIdx + 1) % farewells.length;
    if (coffeeSpeech) coffeeSpeech.textContent = farewells[farewellIdx];
    window.NikithaWorld3D?.triggerBurst(window.innerWidth * 0.72, window.innerHeight * 0.56, true);
  });

  /* ------------------------------------------------------------------
     Mobile Drawer
     ------------------------------------------------------------------ */
  function setDrawer(open) {
    if (!mobileMenuBtn || !mobileDrawer) return;
    mobileMenuBtn.setAttribute("aria-expanded", String(open));
    mobileDrawer.hidden = !open;
  }

  mobileMenuBtn?.addEventListener("click", () => {
    setDrawer(mobileMenuBtn.getAttribute("aria-expanded") !== "true");
  });

  mobileDrawer?.addEventListener("click", (e) => {
    if (e.target.closest("a")) setDrawer(false);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setDrawer(false);
  });

  /* ------------------------------------------------------------------
     Scroll Reveal
     ------------------------------------------------------------------ */
  const reveals = [...document.querySelectorAll(".reveal")];
  if (prefersReduced || !("IntersectionObserver" in window)) {
    reveals.forEach((el) => el.classList.add("is-visible"));
  } else {
    const obs = new IntersectionObserver(
      (entries, observer) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.06 }
    );
    reveals.forEach((el) => obs.observe(el));
  }
})();
