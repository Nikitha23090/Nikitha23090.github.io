const menuToggle = document.querySelector(".menu-toggle");
const sidebar = document.querySelector("#sidebar");
const backdrop = document.querySelector(".sidebar-backdrop");
const year = document.querySelector("#year");
const mobileViewport = window.matchMedia("(max-width: 760px)");

if (year) {
  year.textContent = String(new Date().getFullYear());
}

const setMenuOpen = (isOpen) => {
  if (!menuToggle || !sidebar || !backdrop) return;

  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.querySelector(".visually-hidden").textContent = isOpen
    ? "Close navigation"
    : "Open navigation";
  sidebar.classList.toggle("is-open", isOpen);
  backdrop.hidden = !isOpen;
  sidebar.inert = mobileViewport.matches && !isOpen;
  if (mobileViewport.matches) {
    sidebar.setAttribute("aria-hidden", String(!isOpen));
  } else {
    sidebar.removeAttribute("aria-hidden");
  }
};

menuToggle?.addEventListener("click", () => {
  setMenuOpen(menuToggle.getAttribute("aria-expanded") !== "true");
});

backdrop?.addEventListener("click", () => setMenuOpen(false));

sidebar?.addEventListener("click", (event) => {
  if (event.target instanceof HTMLAnchorElement) {
    setMenuOpen(false);
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") setMenuOpen(false);
});

mobileViewport.addEventListener("change", () => setMenuOpen(false));
setMenuOpen(false);

const sections = document.querySelectorAll(".page-section[id]");
const navLinks = document.querySelectorAll(".side-nav a");

if ("IntersectionObserver" in window) {
  const sectionObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;

      for (const link of navLinks) {
        const isCurrent = link.hash === `#${entry.target.id}`;
        link.classList.toggle("active", isCurrent);
        if (isCurrent) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      }
    }
  }, { threshold: 0.45 });

  sections.forEach((section) => sectionObserver.observe(section));
}
