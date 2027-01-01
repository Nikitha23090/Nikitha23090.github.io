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
     7-Chapter Scroll Choreography + Fixed Scene Cross-Fade (Intro & Contact)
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

  // Only Intro and Contact use the fixed right-side 3D cartoon stage;
  // Experience uses the Google Ecosystem stage, Projects uses the 4-Monitor Workstation,
  // and Education uses the Revolving IITG Crest stage.
  const sceneMap = {
    about: "about",
    experience: null,
    projects: null,
    skills: null,
    education: null,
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

  /* ------------------------------------------------------------------
     Chapter 03 · 4-Monitor Interactive Projects Workstation
     ------------------------------------------------------------------ */
  const projectsList = [
    {
      id: "girlscript",
      categories: ["fullstack"],
      kicker: "GirlScript · 5,000+ Students",
      title: "Education Outreach Platform",
      shortDesc: "Responsive learning hub and custom CMS for courses, events, and partner onboarding.",
      org: "GirlScript Foundation · Web Developer",
      date: "Aug 2021 — Feb 2022",
      badge: "5,000+ Students · Custom CMS",
      img: "assets/images/projects/girlscript-outreach-thumb.webp",
      contain: false,
      summary: "Built a responsive educational outreach hub serving over 5,000 learners, backed by a custom Content Management System (CMS) and partner onboarding portal to streamline national scholarship cohorts.",
      highlights: [
        "Engineered dynamic course & event publishing workflows via a custom CMS so non-technical program managers could launch cohorts in minutes.",
        "Optimized responsive performance across mobile and low-bandwidth student devices nationwide."
      ],
      chips: ["JavaScript", "jQuery", "Bootstrap"],
      tags: ["JavaScript", "jQuery", "Bootstrap", "Custom CMS"],
      link: "https://github.com/Nikitha2309/Girl-Script-Education-Outreach-Website",
      shortLinkText: "GitHub ↗",
      linkText: "View on GitHub ↗"
    },
    {
      id: "naata",
      categories: ["fullstack"],
      kicker: "Naata Connection · Geolocation",
      title: "Enterprise Management Suite",
      shortDesc: "Full-stack mobile app & admin dashboard with attendance and live geolocation tracking.",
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
      chips: ["React.js", "Node.js", "MongoDB"],
      tags: ["React.js", "Node.js", "Express", "MongoDB"],
      link: "https://github.com/naataconnection/web-app-backend",
      shortLinkText: "GitHub ↗",
      linkText: "View Backend on GitHub ↗"
    },
    {
      id: "openresumes",
      categories: ["opensource", "fullstack"],
      kicker: "Open Source · Web Platform",
      title: "OpenResumes",
      shortDesc: "Resume sharing and discovery platform for learning from real-world tech resumes.",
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
      chips: ["Python", "Django"],
      tags: ["Python", "Django", "SQL", "HTML / CSS"],
      link: "https://github.com/Nikitha2309/OpenResumes",
      shortLinkText: "GitHub ↗",
      linkText: "View on GitHub ↗"
    },
    {
      id: "prep-tracker",
      categories: ["fullstack"],
      kicker: "EdTech · Developer Hub",
      title: "Interview Prep Tracker",
      shortDesc: "Structured hub for topic-wise coding questions and company interview experiences.",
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
      chips: ["Node.js", "Express", "JS"],
      tags: ["Node.js", "Express", "JavaScript", "Web App"],
      link: "https://github.com/Nikitha2309/Interview-Prep-Tracker-Website",
      shortLinkText: "GitHub ↗",
      linkText: "View on GitHub ↗"
    },
    {
      id: "yearbook",
      categories: ["campus", "fullstack"],
      kicker: "IIT Guwahati · Campus Portal",
      title: "IIT Guwahati Year Book",
      shortDesc: "Maintained and enhanced the official IITG Year Book portal for campus usability.",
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
      chips: ["React", "Web Ops"],
      tags: ["React", "JavaScript", "Campus Web Ops"],
      link: "https://www.iitg.ac.in/yearbook",
      shortLinkText: "Live ↗",
      linkText: "Visit Year Book ↗"
    },
    {
      id: "gssoc",
      categories: ["opensource"],
      kicker: "GSSoC ’21 · 36 PRs Merged",
      title: "GirlScript Summer of Code",
      shortDesc: "Authored and merged 36 pull requests across three open-source repositories.",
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
      chips: ["Open Source", "Git"],
      tags: ["Open Source", "Git", "36 Merged PRs"],
      link: "https://github.com/Nikitha2309/GSSoC-21",
      shortLinkText: "GitHub ↗",
      linkText: "View Contributions ↗"
    },
    {
      id: "parallax",
      categories: ["campus"],
      kicker: "MLSA Workshop · Azure",
      title: "Parallax Showcase Website",
      shortDesc: "Multi-layer parallax scrolling showcase built for a web design & Azure workshop.",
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
      chips: ["HTML5", "CSS3"],
      tags: ["HTML5", "CSS3", "Azure Static Hosting"],
      link: "https://nikitha2309.github.io/Parallax-Website/",
      shortLinkText: "Live ↗",
      linkText: "Open Live Demo ↗"
    },
    {
      id: "maze",
      categories: ["campus"],
      kicker: "Hardware · Embedded",
      title: "Mobile Maze",
      shortDesc: "Bluetooth-controlled Arduino physical maze tilted remotely from a smartphone.",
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
      chips: ["Arduino", "C++", "Bluetooth"],
      tags: ["Arduino", "C / C++", "Bluetooth", "Embedded"],
      link: "https://github.com/Nikitha2309/Mobile-Maze",
      shortLinkText: "GitHub ↗",
      linkText: "View on GitHub ↗"
    }
  ];

  // Preload all project preview thumbnails so switching banks & zooming monitors is instantaneous
  projectsList.forEach((p) => {
    const pre = new Image();
    pre.src = p.img;
  });

  const monitorSlots = [...document.querySelectorAll("[data-monitor-slot]")];
  const filterBtns = [...document.querySelectorAll(".filter-btn")];
  const bankBar = document.querySelector("#monitor-bank-bar");
  const bankBtns = [...document.querySelectorAll(".bank-btn")];
  const projectsRunway = document.querySelector("#projects-runway");

  let activeFilter = "all";
  let activeBank = 0;
  let manualBankLockUntil = 0;

  function getFilteredProjects() {
    if (activeFilter === "all") return projectsList;
    return projectsList.filter((p) => p.categories.includes(activeFilter));
  }

  function renderMonitors(animate = false) {
    const filtered = getFilteredProjects();
    const totalBanks = Math.max(1, Math.ceil(filtered.length / 4));
    if (activeBank >= totalBanks) activeBank = 0;

    if (bankBar) {
      bankBar.hidden = totalBanks <= 1;
    }
    bankBtns.forEach((btn) => {
      const idx = Number(btn.dataset.bank);
      const active = idx === activeBank;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });

    const slice = filtered.slice(activeBank * 4, activeBank * 4 + 4);

    monitorSlots.forEach((slotEl, idx) => {
      const project = slice[idx];
      if (!project) {
        slotEl.classList.add("is-empty");
        slotEl.dataset.projectId = "";
        return;
      }

      const applyContent = () => {
        slotEl.classList.remove("is-empty");
        slotEl.dataset.projectId = project.id;

        const kicker = slotEl.querySelector("[data-mon-kicker]");
        const title = slotEl.querySelector("[data-mon-title]");
        const desc = slotEl.querySelector("[data-mon-desc]");
        const chips = slotEl.querySelector("[data-mon-chips]");
        const link = slotEl.querySelector("[data-mon-link]");
        const thumb = slotEl.querySelector("[data-mon-thumb]");
        const previewWrap = slotEl.querySelector("[data-mon-preview-wrap]");
        const slotTag = slotEl.querySelector(".mon-slot-tag");

        if (kicker) kicker.textContent = project.kicker;
        if (title) title.textContent = project.title;
        if (desc) desc.textContent = project.shortDesc;
        if (slotTag) slotTag.textContent = `MON 0${activeBank * 4 + idx + 1}`;
        if (chips) {
          chips.innerHTML = project.chips
            .map((c, i) => `<span class="chip${i === 0 ? " chip-cyan" : ""}">${c}</span>`)
            .join("");
        }
        if (link) {
          link.href = project.link;
          link.textContent = project.shortLinkText;
        }
        if (thumb) {
          thumb.src = project.img;
          thumb.alt = `${project.title} preview`;
        }
        previewWrap?.classList.toggle("is-contain", Boolean(project.contain));
      };

      if (animate && !prefersReduced) {
        slotEl.classList.add("is-switching");
        window.setTimeout(() => {
          applyContent();
          slotEl.classList.remove("is-switching");
        }, 120 + idx * 45);
      } else {
        applyContent();
      }
    });
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeFilter = btn.dataset.filter || "all";
      activeBank = 0;
      manualBankLockUntil = Date.now() + 2500;
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
      renderMonitors(true);
    });
  });

  bankBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const nextBank = Number(btn.dataset.bank) || 0;
      if (nextBank === activeBank) return;
      activeBank = nextBank;
      manualBankLockUntil = Date.now() + 2500;
      renderMonitors(true);
    });
  });

  renderMonitors(false);

  /* Zoomed-In Scrollable Monitor Modal */
  const modal = document.querySelector("#project-modal");
  const pmViewport = document.querySelector("#pm-scroll-viewport");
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
  const pmPrev = document.querySelector("#pm-prev");
  const pmNext = document.querySelector("#pm-next");
  const pmChromeLabel = document.querySelector("#pm-chrome-label");

  let lastFocusedEl = null;
  let activeModalIdx = 0;

  function populateModal(index) {
    const len = projectsList.length;
    activeModalIdx = ((index % len) + len) % len;
    const data = projectsList[activeModalIdx];
    if (!data) return;

    if (pmChromeLabel) {
      pmChromeLabel.textContent = `MONITOR 0${activeModalIdx + 1} / 0${len} · SCROLL INSIDE FOR FULL DETAILS`;
    }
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
      pmTags.innerHTML = data.tags
        .map((t, i) => `<span class="chip${i === 0 ? " chip-cyan" : ""}">${t}</span>`)
        .join("");
    }
    if (pmLink) {
      pmLink.href = data.link;
      pmLink.textContent = data.linkText;
    }
    if (pmViewport) pmViewport.scrollTop = 0;
  }

  function openProjectModal(projectId) {
    const idx = projectsList.findIndex((p) => p.id === projectId);
    if (idx === -1 || !modal) return;
    lastFocusedEl = document.activeElement;
    populateModal(idx);
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    pmClose?.focus();
  }

  function closeProjectModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = "";
    if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
      lastFocusedEl.focus();
    }
  }

  monitorSlots.forEach((slotEl) => {
    slotEl.addEventListener("click", (e) => {
      if (e.target.closest("a")) return;
      if (slotEl.dataset.projectId) openProjectModal(slotEl.dataset.projectId);
    });
    slotEl.addEventListener("keydown", (e) => {
      if ((e.key === "Enter" || e.key === " ") && !e.target.closest("a, button")) {
        e.preventDefault();
        if (slotEl.dataset.projectId) openProjectModal(slotEl.dataset.projectId);
      }
    });
  });

  pmPrev?.addEventListener("click", () => populateModal(activeModalIdx - 1));
  pmNext?.addEventListener("click", () => populateModal(activeModalIdx + 1));

  modal?.querySelectorAll("[data-modal-close]").forEach((el) => {
    el.addEventListener("click", closeProjectModal);
  });

  document.addEventListener("keydown", (e) => {
    if (!modal || modal.hidden) return;
    if (e.key === "Escape") closeProjectModal();
    if (e.key === "ArrowLeft") populateModal(activeModalIdx - 1);
    if (e.key === "ArrowRight") populateModal(activeModalIdx + 1);
  });

  /* ------------------------------------------------------------------
     Interactive 4-Quadrant 3D Head Tracking Among the 4 Monitors
     (Smoothly Turns Head Left/Right & Tilts Up/Down Following Cursor)
     ------------------------------------------------------------------ */
  const coderHeadRight = document.querySelector("#coder-head-right");
  const coderHeadLeft = document.querySelector("#coder-head-left");
  const workstationStageEl = document.querySelector("#workstation-stage");
  const projectsSectionEl = document.querySelector("#projects");

  if (coderHeadRight && coderHeadLeft && workstationStageEl && !prefersReduced) {
    let targetNx = 0.25;
    let targetNy = -0.35;
    let curNx = 0.25;
    let curNy = -0.35;
    let pointerInsideProjects = false;

    const slotAngles = {
      0: { x: -0.92, y: -0.95 }, // MON 01 Top-Left  -> Turn Left + Look Up
      1: { x: 0.92, y: -0.95 },  // MON 02 Top-Right -> Turn Right + Look Up
      2: { x: -0.88, y: 0.22 },  // MON 03 Bottom-Left -> Turn Left + Look Lower
      3: { x: 0.88, y: 0.22 }    // MON 04 Bottom-Right -> Turn Right + Look Lower
    };

    const updateGazeFromPointer = (clientX, clientY) => {
      const rect = workstationStageEl.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;
      const headCx = rect.left + rect.width * 0.5016;
      const headCy = rect.top + rect.height * 0.62;
      const rawX = (clientX - headCx) / (rect.width * 0.42);
      const rawY = (clientY - headCy) / (rect.height * 0.40);
      targetNx = Math.max(-1, Math.min(1, rawX));
      targetNy = Math.max(-1, Math.min(0.45, rawY));
    };

    projectsSectionEl?.addEventListener(
      "pointermove",
      (e) => {
        if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
        pointerInsideProjects = true;
        updateGazeFromPointer(e.clientX, e.clientY);
      },
      { passive: true }
    );

    projectsSectionEl?.addEventListener("pointerleave", () => {
      pointerInsideProjects = false;
    });

    monitorSlots.forEach((slotEl) => {
      const slotIdx = Number(slotEl.dataset.monitorSlot);
      const snapToSlot = () => {
        const a = slotAngles[slotIdx];
        if (!a) return;
        pointerInsideProjects = true;
        targetNx = a.x;
        targetNy = a.y;
      };
      slotEl.addEventListener("mouseenter", snapToSlot);
      slotEl.addEventListener("focusin", snapToSlot);
    });

    let lastTick = performance.now();
    let facingLeft = false;

    const tickCoderHead = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTick) / 1000));
      lastTick = now;

      if (!pointerInsideProjects) {
        // Gentle idle gaze gliding smoothly across all 4 monitors
        const t = now * 0.00055;
        targetNx = Math.sin(t) * 0.65;
        targetNy = -0.38 + Math.sin(t * 1.7) * 0.34;
      }

      // Frame-rate independent silky spring smoothing (~260ms settle across 24fps-120fps)
      const alpha = 1 - Math.exp(-11 * dt);
      curNx += (targetNx - curNx) * alpha;
      curNy += (targetNy - curNy) * alpha;

      // Clean zero-ghost directional flip at the exact center of the 3D turn
      if (curNx < -0.04) {
        facingLeft = true;
      } else if (curNx > 0.04) {
        facingLeft = false;
      }

      coderHeadLeft.style.opacity = facingLeft ? "1" : "0";
      coderHeadLeft.style.visibility = facingLeft ? "visible" : "hidden";
      coderHeadRight.style.opacity = facingLeft ? "0" : "1";
      coderHeadRight.style.visibility = facingLeft ? "hidden" : "visible";

      // Subtle perspective horizontal foreshortening while passing through center for a fluid 3D turn feel
      const turnSquash = 1 - 0.14 * Math.exp(-Math.pow(curNx / 0.15, 2));

      const rotX = -curNy * 15 + 4;      // Pitch UP toward Top Monitors, settle level/down toward Bottom Monitors
      const rotZ = curNx * 7.5;          // Natural anatomical tilt toward active monitor
      const rotY = curNx * 18;           // Smooth 3D yaw depth
      const tx = curNx * 6.5;
      const ty = curNy * 3.5 - 1.5;

      const glowX = (-curNx * 6).toFixed(1);
      const glowXLeft = (curNx * 6).toFixed(1);
      const glowY = (-curNy * 4 - 2).toFixed(1);
      const rimGlowRight = `drop-shadow(${glowX}px ${glowY}px 14px rgba(34, 211, 238, 0.28))`;
      const rimGlowLeft = `drop-shadow(${glowXLeft}px ${glowY}px 14px rgba(34, 211, 238, 0.28))`;

      // Right-facing layer (native orientation)
      coderHeadRight.style.transform =
        `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) ` +
        `rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) rotateZ(${rotZ.toFixed(2)}deg) scaleX(${turnSquash.toFixed(3)})`;
      coderHeadRight.style.filter = rimGlowRight;

      // Left-facing layer (horizontally mirrored around neck axis so ponytail swings right & face turns LEFT!)
      coderHeadLeft.style.transform =
        `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) ` +
        `rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) rotateZ(${rotZ.toFixed(2)}deg) scaleX(${(-turnSquash).toFixed(3)})`;
      coderHeadLeft.style.filter = rimGlowLeft;

      window.requestAnimationFrame(tickCoderHead);
    };

    window.requestAnimationFrame(tickCoderHead);
  }

  /* ------------------------------------------------------------------
     Scroll Choreography + Smooth Scroll-Driven 4-Monitor Bank Switch
     ------------------------------------------------------------------ */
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

    // Smooth scroll-driven switch between Monitors 01-04 and Monitors 05-08 on desktop
    if (projectsRunway && window.innerWidth > 960 && Date.now() > manualBankLockUntil) {
      const filtered = getFilteredProjects();
      if (filtered.length > 4) {
        const rect = projectsRunway.getBoundingClientRect();
        const scrollable = Math.max(1, rect.height - vh);
        const progress = Math.max(0, Math.min(1, -rect.top / scrollable));
        const targetBank = progress > 0.48 ? 1 : 0;
        if (targetBank !== activeBank) {
          activeBank = targetBank;
          renderMonitors(true);
        }
      }
    }

    // Gentle mouse perspective parallax on fixed Intro & Contact 3D cartoon scenes
    if (!prefersReduced && bgScenesWrap) {
      smoothX += (pointerX - smoothX) * 0.07;
      smoothY += (pointerY - smoothY) * 0.07;
      const rotY = smoothX * -2.8;
      const rotX = smoothY * 1.9;
      const tx = smoothX * -11;
      const ty = smoothY * -8;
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
     Chapter 02 · Wavy Google Career Map + Interactive Ecosystem Sync
     ------------------------------------------------------------------ */
  const careerNodes = [...document.querySelectorAll("[data-career-node]")];
  const ecoNodes = [...document.querySelectorAll("[data-eco-role]")];

  function toggleCareerNode(targetIdx, forceOpen = false) {
    const targetNode = careerNodes.find((n) => n.dataset.careerNode === String(targetIdx));
    if (!targetNode) return;
    const willOpen = forceOpen ? true : !targetNode.classList.contains("is-open");

    careerNodes.forEach((n) => {
      const isTarget = n === targetNode && willOpen;
      n.classList.toggle("is-open", isTarget);
      const t = n.querySelector("[data-career-trigger]");
      const d = n.querySelector(".career-detail");
      t?.setAttribute("aria-expanded", String(isTarget));
      if (d) d.hidden = !isTarget;
    });

    ecoNodes.forEach((eNode) => {
      const match = eNode.dataset.ecoRole === String(targetIdx);
      eNode.classList.toggle("is-active", willOpen ? match : eNode.dataset.ecoRole === "0");
    });

    if (willOpen) {
      window.NikithaWorld3D?.setActiveExp(targetIdx);
    }
  }

  careerNodes.forEach((node) => {
    const idx = node.dataset.careerNode;
    const trigger = node.querySelector("[data-career-trigger]");
    trigger?.addEventListener("click", () => toggleCareerNode(idx, false));
  });

  ecoNodes.forEach((ecoBtn) => {
    ecoBtn.addEventListener("click", () => {
      toggleCareerNode(ecoBtn.dataset.ecoRole, true);
    });
  });

  /* ------------------------------------------------------------------
     Chapter 04 · Interactive 4-Layer Architecture Stack + Detail Panel
     ------------------------------------------------------------------ */
  const isoSlabs = [...document.querySelectorAll("[data-iso-layer]")];
  const layerPills = [...document.querySelectorAll("[data-layer-select]")];
  const layerPanels = [...document.querySelectorAll("[data-layer-panel]")];
  const isoReadout = document.querySelector("#iso-active-readout");

  const layerOrder = ["languages", "frameworks", "systems", "ai"];
  const layerLabels = {
    languages: "LAYER 01 MAXIMIZED",
    frameworks: "LAYER 02 MAXIMIZED",
    systems: "LAYER 03 MAXIMIZED",
    ai: "LAYER 04 MAXIMIZED"
  };

  function selectSkillLayer(layerId) {
    const selectedIdx = layerOrder.indexOf(layerId);
    if (selectedIdx === -1) return;

    layerPills.forEach((pill) => {
      const active = pill.dataset.layerSelect === layerId;
      pill.classList.toggle("is-active", active);
      pill.setAttribute("aria-selected", String(active));
    });

    isoSlabs.forEach((slab) => {
      const idx = Number(slab.dataset.layerIdx);
      const isSelected = idx === selectedIdx;
      slab.classList.toggle("is-selected", isSelected);
      slab.classList.toggle("is-pushed-up", idx < selectedIdx);
      slab.classList.toggle("is-pushed-down", idx > selectedIdx);
    });

    layerPanels.forEach((panel) => {
      const active = panel.dataset.layerPanel === layerId;
      panel.classList.toggle("is-active", active);
      panel.hidden = !active;
    });

    if (isoReadout) isoReadout.textContent = layerLabels[layerId] || "";
    window.NikithaWorld3D?.setActiveSkill(layerId);
  }

  layerPills.forEach((pill) => {
    pill.addEventListener("click", () => selectSkillLayer(pill.dataset.layerSelect));
  });

  isoSlabs.forEach((slab) => {
    slab.addEventListener("click", () => selectSkillLayer(slab.dataset.isoLayer));
    slab.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        selectSkillLayer(slab.dataset.isoLayer);
      }
    });
  });

  selectSkillLayer("languages");

  /* ------------------------------------------------------------------
     Chapter 06 · Résumé Switcher (PDF / Executive Snapshot)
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
     Chapter 07 · Copy Email/Phone Icons + Pre-Filled Gmail Quick Note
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

  const noteForm = document.querySelector("#quick-note-form");
  const noteName = document.querySelector("#note-name");
  const noteEmail = document.querySelector("#note-email");
  const noteMsg = document.querySelector("#note-message");
  const noteStatus = document.querySelector("#quick-note-status");
  const noteMailtoBtn = document.querySelector("#note-mailto-btn");

  function buildNotePayload() {
    const name = (noteName?.value || "").trim();
    const sender = (noteEmail?.value || "").trim();
    const msg = (noteMsg?.value || "").trim();
    const subject = name ? `Portfolio Note from ${name}` : "Hello Nikitha!";
    const body = `${msg || "Hi Nikitha, I'd love to connect!"}\n\n— ${name || "Portfolio Visitor"}${sender ? ` (${sender})` : ""}`;
    return { name, sender, msg, subject, body };
  }

  function openMailtoDraft() {
    const { subject, body } = buildNotePayload();
    window.location.href = `mailto:nikithareddy2309@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  noteMailtoBtn?.addEventListener("click", () => {
    if (noteStatus) {
      noteStatus.textContent = "Opened in mail app ✓";
      noteStatus.className = "quick-note-status is-success";
    }
    showToast("Opening your default email app…");
    openMailtoDraft();
  });

  noteForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const { name, msg, subject, body } = buildNotePayload();

    if (!name || !msg) {
      if (noteStatus) {
        noteStatus.textContent = "Please enter your name & message";
        noteStatus.className = "quick-note-status is-error";
      }
      showToast("Please enter your name and message");
      return;
    }

    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=nikithareddy2309@gmail.com&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    const popup = window.open(gmailUrl, "_blank", "noopener,noreferrer");
    if (!popup) {
      window.location.href = gmailUrl;
    }

    if (noteStatus) {
      noteStatus.textContent = "Opened in Gmail ✓";
      noteStatus.className = "quick-note-status is-success";
    }
    showToast("Pre-filled Gmail draft opened — just hit Send!");
    window.NikithaWorld3D?.triggerBurst(window.innerWidth * 0.82, window.innerHeight * 0.56, true);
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
    window.NikithaWorld3D?.triggerBurst(window.innerWidth * 0.82, window.innerHeight * 0.58, true);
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
      { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
    );
    reveals.forEach((el) => obs.observe(el));
  }
})();
