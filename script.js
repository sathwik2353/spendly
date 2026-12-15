
"use strict";

/* =========================================================
   SPENDLY — LANDING PAGE INTERACTION ENGINE
========================================================= */


/* =========================================================
   01. ELEMENT SELECTORS
========================================================= */

const select = (selector, parent = document) =>
  parent.querySelector(selector);

const selectAll = (selector, parent = document) =>
  [...parent.querySelectorAll(selector)];


/* =========================================================
   02. APPLICATION CONFIGURATION
========================================================= */

const landingConfig = {
  mobileBreakpoint: 760,
  scrollThreshold: 40,
  animationThreshold: 0.12,
  currency: "INR"
};

const reducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;


/* =========================================================
   03. DOM ELEMENT REFERENCES
========================================================= */

const navbar = select("#navbar");
const navLinks = select("#navLinks");
const menuToggle = select("#menuToggle");
const backToTop = select("#backToTop");

const productWindow = select("#productWindow");

const currentYear = select("#currentYear");
const ctaYear = select("#ctaYear");

const demoIncome = select("#demoIncome");
const demoExpenses = select("#demoExpenses");
const demoRemaining = select("#demoRemaining");

const demoChart = select("#demoChart");


/* =========================================================
   04. GENERAL HELPERS
========================================================= */

function formatMoney(value) {
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: landingConfig.currency,
      maximumFractionDigits: 0
    }).format(value);
  } catch {
    return "₹" + Math.round(value).toLocaleString("en-IN");
  }
}

function clamp(value, minimum, maximum) {
  return Math.min(maximum, Math.max(minimum, value));
}

function isMobile() {
  return window.innerWidth <= landingConfig.mobileBreakpoint;
}


/* =========================================================
   05. COPYRIGHT YEAR
========================================================= */

function initializeYear() {
  const year = new Date().getFullYear();

  if (currentYear) {
    currentYear.textContent = year;
  }

  if (ctaYear) {
    ctaYear.textContent = year;
  }
}


/* =========================================================
   06. MOBILE NAVIGATION
========================================================= */

function openMobileMenu() {
  if (!navLinks || !menuToggle) return;

  navLinks.classList.add("active");
  menuToggle.setAttribute("aria-expanded", "true");
  menuToggle.setAttribute("aria-label", "Close navigation menu");

  document.body.classList.add("menu-open");
}

function closeMobileMenu() {
  if (!navLinks || !menuToggle) return;

  navLinks.classList.remove("active");
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Open navigation menu");

  document.body.classList.remove("menu-open");
}

function toggleMobileMenu() {
  const isOpen =
    menuToggle.getAttribute("aria-expanded") === "true";

  if (isOpen) {
    closeMobileMenu();
  } else {
    openMobileMenu();
  }
}

function initializeMobileNavigation() {
  if (!menuToggle || !navLinks) return;

  menuToggle.addEventListener("click", toggleMobileMenu);

  selectAll("a", navLinks).forEach(link => {
    link.addEventListener("click", () => {
      closeMobileMenu();
    });
  });

  document.addEventListener("click", event => {
    const clickedInsideNavbar = navbar.contains(event.target);

    if (!clickedInsideNavbar) {
      closeMobileMenu();
    }
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      closeMobileMenu();
    }
  });

  window.addEventListener("resize", () => {
    if (!isMobile()) {
      closeMobileMenu();
    }
  });
}


/* =========================================================
   07. NAVBAR SCROLL EFFECT
========================================================= */

function updateNavbar() {
  if (!navbar) return;

  if (window.scrollY > landingConfig.scrollThreshold) {
    navbar.classList.add("scrolled");
  } else {
    navbar.classList.remove("scrolled");
  }
}


/* =========================================================
   08. ACTIVE NAVIGATION TRACKING
========================================================= */

function initializeActiveNavigation() {
  const navigationItems = selectAll(".nav-link");

  const sections = selectAll(
    "main section[id]"
  );

  if (!navigationItems.length || !sections.length) return;

  if (!("IntersectionObserver" in window)) {
    return;
  }

  const observer = new IntersectionObserver(
    entries => {
      const visibleEntries = entries
        .filter(entry => entry.isIntersecting)
        .sort((a, b) => {
          return b.intersectionRatio - a.intersectionRatio;
        });

      if (!visibleEntries.length) return;

      const activeId = visibleEntries[0].target.id;

      navigationItems.forEach(link => {
        const href = link.getAttribute("href");

        const isActive = href === "#" + activeId;

        link.classList.toggle("active", isActive);
      });
    },
    {
      root: null,
      rootMargin: "-25% 0px -55% 0px",
      threshold: [0.05, 0.15, 0.3, 0.5]
    }
  );

  sections.forEach(section => {
    observer.observe(section);
  });
}


/* =========================================================
   09. SMOOTH ANCHOR NAVIGATION
========================================================= */

function initializeSmoothNavigation() {
  const anchorLinks = selectAll('a[href^="#"]');

  anchorLinks.forEach(link => {
    link.addEventListener("click", event => {
      const href = link.getAttribute("href");

      if (!href || href === "#") {
        event.preventDefault();
        return;
      }

      const target = select(href);

      if (!target) {
        event.preventDefault();
        return;
      }

      event.preventDefault();

      closeMobileMenu();

      target.scrollIntoView({
        behavior: reducedMotion ? "auto" : "smooth",
        block: "start"
      });

      if (history.replaceState) {
        history.replaceState(null, "", href);
      }
    });
  });
}


/* =========================================================
   10. SCROLL REVEAL ANIMATIONS
========================================================= */

function initializeRevealAnimations() {
  const revealElements = selectAll(".reveal");

  if (!revealElements.length) return;

  if (
    reducedMotion ||
    !("IntersectionObserver" in window)
  ) {
    revealElements.forEach(element => {
      element.classList.add("visible");
    });

    return;
  }

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;

        entry.target.classList.add("visible");

        observer.unobserve(entry.target);
      });
    },
    {
      threshold: landingConfig.animationThreshold,
      rootMargin: "0px 0px -40px 0px"
    }
  );

  revealElements.forEach(element => {
    observer.observe(element);
  });
}


/* =========================================================
   11. BACK TO TOP
========================================================= */

function updateBackToTop() {
  if (!backToTop) return;

  backToTop.classList.toggle(
    "visible",
    window.scrollY > 600
  );
}

function initializeBackToTop() {
  if (!backToTop) return;

  backToTop.addEventListener("click", () => {
    window.scrollTo({
      top: 0,
      behavior: reducedMotion ? "auto" : "smooth"
    });
  });
}


/* =========================================================
   12. FAQ ACCORDION
========================================================= */

function closeFAQItem(item) {
  const button = select(".faq-question", item);

  item.classList.remove("open");

  if (button) {
    button.setAttribute("aria-expanded", "false");
  }
}

function openFAQItem(item) {
  const button = select(".faq-question", item);

  item.classList.add("open");

  if (button) {
    button.setAttribute("aria-expanded", "true");
  }
}

function initializeFAQ() {
  const faqItems = selectAll(".faq-item");

  if (!faqItems.length) return;

  faqItems.forEach(item => {
    const button = select(".faq-question", item);

    if (!button) return;

    button.addEventListener("click", () => {
      const isOpen = item.classList.contains("open");

      faqItems.forEach(otherItem => {
        closeFAQItem(otherItem);
      });

      if (!isOpen) {
        openFAQItem(item);
      }
    });
  });
}


/* =========================================================
   13. INTERACTIVE DEMO DATA
========================================================= */

const demoData = {

  week: {
    income: 12000,
    expenses: 3450,

    labels: [
      "Mon",
      "Tue",
      "Wed",
      "Thu",
      "Fri",
      "Sat",
      "Sun"
    ],

    incomeBars: [
      85, 65, 95, 70, 88, 75, 55
    ],

    expenseBars: [
      34, 44, 28, 55, 42, 66, 32
    ]
  },

  month: {
    income: 48000,
    expenses: 18750,

    labels: [
      "Week 1",
      "Week 2",
      "Week 3",
      "Week 4",
      "Week 5",
      "Week 6",
      "Week 7"
    ],

    incomeBars: [
      72, 90, 65, 83, 76, 95, 88
    ],

    expenseBars: [
      38, 55, 42, 68, 48, 73, 52
    ]
  },

  year: {
    income: 576000,
    expenses: 221500,

    labels: [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul"
    ],

    incomeBars: [
      60, 72, 80, 68, 92, 85, 96
    ],

    expenseBars: [
      38, 47, 55, 42, 64, 57, 70
    ]
  }

};


/* =========================================================
   14. DEMO CHART BUILDER
========================================================= */

function createDemoChart(data) {
  if (!demoChart) return;

  demoChart.innerHTML = "";

  data.labels.forEach((label, index) => {
    const column = document.createElement("div");

    column.className = "demo-chart-column";

    const pair = document.createElement("div");

    pair.className = "demo-bar-pair";

    const incomeBar = document.createElement("span");

    incomeBar.className = "demo-income-bar";

    incomeBar.style.height =
      clamp(data.incomeBars[index], 0, 100) + "%";

    const expenseBar = document.createElement("span");

    expenseBar.className = "demo-expense-bar";

    expenseBar.style.height =
      clamp(data.expenseBars[index], 0, 100) + "%";

    incomeBar.setAttribute(
      "aria-label",
      `${label} income: ${data.incomeBars[index]}%`
    );

    expenseBar.setAttribute(
      "aria-label",
      `${label} expenses: ${data.expenseBars[index]}%`
    );

    pair.appendChild(incomeBar);
    pair.appendChild(expenseBar);

    const labelElement = document.createElement("small");

    labelElement.textContent = label;

    column.appendChild(pair);
    column.appendChild(labelElement);

    demoChart.appendChild(column);
  });
}


/* =========================================================
   15. UPDATE DEMO VALUES
========================================================= */

function updateDemo(period) {
  const data = demoData[period];

  if (!data) return;

  const remaining = data.income - data.expenses;

  if (demoIncome) {
    demoIncome.textContent = formatMoney(data.income);
  }

  if (demoExpenses) {
    demoExpenses.textContent = formatMoney(data.expenses);
  }

  if (demoRemaining) {
    demoRemaining.textContent = formatMoney(remaining);
  }

  createDemoChart(data);

  selectAll(".demo-period").forEach(button => {
    const active = button.dataset.period === period;

    button.classList.toggle("active", active);

    button.setAttribute(
      "aria-pressed",
      active ? "true" : "false"
    );
  });
}


/* =========================================================
   16. DEMO PERIOD BUTTONS
========================================================= */

function initializeDemo() {
  const buttons = selectAll(".demo-period");

  if (!buttons.length) return;

  buttons.forEach(button => {
    button.addEventListener("click", () => {
      const period = button.dataset.period;

      updateDemo(period);
    });
  });

  updateDemo("week");
}


/* =========================================================
   17. PRODUCT WINDOW TILT
========================================================= */

function initializeProductTilt() {
  if (!productWindow) return;

  if (
    isMobile() ||
    reducedMotion ||
    !window.matchMedia("(hover: hover) and (pointer: fine)").matches
  ) {
    return;
  }

  const visual = productWindow.parentElement;

  if (!visual) return;

  visual.addEventListener("mousemove", event => {
    const bounds = visual.getBoundingClientRect();

    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;

    const rotateY = (x - 0.5) * 5;
    const rotateX = (0.5 - y) * 4;

    productWindow.style.transform =
      `rotateY(${rotateY}deg) rotateX(${rotateX}deg) translateY(-3px)`;
  });

  visual.addEventListener("mouseleave", () => {
    productWindow.style.transform =
      "rotateY(-5deg) rotateX(2deg)";
  });
}


/* =========================================================
   18. FEATURE CARD POINTER EFFECT
========================================================= */

function initializeFeatureCardEffects() {
  const cards = selectAll(".feature-card");

  if (
    reducedMotion ||
    !window.matchMedia("(hover: hover) and (pointer: fine)").matches
  ) {
    return;
  }

  cards.forEach(card => {
    card.addEventListener("mousemove", event => {
      const bounds = card.getBoundingClientRect();

      const x = event.clientX - bounds.left;
      const y = event.clientY - bounds.top;

      card.style.setProperty("--mouse-x", x + "px");
      card.style.setProperty("--mouse-y", y + "px");
    });
  });
}


/* =========================================================
   19. NAVIGATION KEYBOARD ACCESSIBILITY
========================================================= */

function initializeNavigationAccessibility() {
  if (!navLinks) return;

  const links = selectAll("a", navLinks);

  links.forEach((link, index) => {
    link.addEventListener("keydown", event => {
      if (
        event.key !== "ArrowDown" &&
        event.key !== "ArrowUp"
      ) {
        return;
      }

      event.preventDefault();

      const direction =
        event.key === "ArrowDown" ? 1 : -1;

      const nextIndex = (
        index + direction + links.length
      ) % links.length;

      links[nextIndex].focus();
    });
  });
}


/* =========================================================
   20. SCROLL EVENT MANAGEMENT
========================================================= */

let scrollScheduled = false;

function handleScroll() {
  if (scrollScheduled) return;

  scrollScheduled = true;

  window.requestAnimationFrame(() => {
    updateNavbar();
    updateBackToTop();

    scrollScheduled = false;
  });
}

function initializeScrollEvents() {
  window.addEventListener(
    "scroll",
    handleScroll,
    { passive: true }
  );

  updateNavbar();
  updateBackToTop();
}


/* =========================================================
   21. IMAGE FALLBACK HANDLING
========================================================= */

function initializeImageHandling() {
  const images = selectAll("img");

  images.forEach(image => {
    image.addEventListener("error", () => {
      image.classList.add("image-error");
    });
  });
}


/* =========================================================
   22. EXTERNAL DASHBOARD LINKS
========================================================= */

function initializeDashboardLinks() {
  const dashboardLinks = selectAll(
    'a[href="app/index.html"]'
  );

  dashboardLinks.forEach(link => {
    link.addEventListener("click", () => {
      closeMobileMenu();
    });
  });
}


/* =========================================================
   23. INITIALIZE ALL COMPONENTS
========================================================= */

function initializeLandingPage() {
  initializeYear();

  initializeMobileNavigation();

  initializeActiveNavigation();

  initializeSmoothNavigation();

  initializeRevealAnimations();

  initializeBackToTop();

  initializeFAQ();

  initializeDemo();

  initializeProductTilt();

  initializeFeatureCardEffects();

  initializeNavigationAccessibility();

  initializeScrollEvents();

  initializeImageHandling();

  initializeDashboardLinks();

  console.log(
    "Spendly landing page initialized successfully."
  );
}


/* =========================================================
   24. DOM READY
========================================================= */

if (document.readyState === "loading") {
  document.addEventListener(
    "DOMContentLoaded",
    initializeLandingPage
  );
} else {
  initializeLandingPage();
}
