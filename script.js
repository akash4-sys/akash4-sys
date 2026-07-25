(() => {
  "use strict";

  const config = window.PORTFOLIO_CONFIG || {};
  const root = document.documentElement;

  const setText = (selector, value) => {
    if (!value) return;
    document.querySelectorAll(selector).forEach((element) => {
      element.textContent = value;
    });
  };

  const setLink = (selector, url) => {
    document.querySelectorAll(selector).forEach((element) => {
      if (!url) {
        element.href = "#";
        element.setAttribute("aria-disabled", "true");
        return;
      }

      element.href = url;
      element.removeAttribute("aria-disabled");

      if (/^https?:\/\//i.test(url)) {
        element.target = "_blank";
        element.rel = "noreferrer";
      }
    });
  };

  setText('[data-field="fullName"]', config.fullName);
  setText('[data-field="shortName"]', config.shortName);
  setText('[data-field="email"]', config.email);
  setText('[data-field="otherLabel"]', config.otherLabel);

  if (config.fullName && config.fullName !== "YOUR FULL NAME") {
    document.title = `${config.fullName} — Software Engineer`;
  }

  if (config.email) {
    document.querySelectorAll("[data-email-link]").forEach((element) => {
      element.href = `mailto:${config.email}`;
    });
  }

  setLink("[data-linkedin-link]", config.linkedinUrl);
  setLink("[data-github-link]", config.githubUrl);
  setLink("[data-leetcode-link]", config.leetcodeUrl);
  setLink("[data-other-link]", config.otherUrl);
  setLink("[data-resume-link]", config.resumeUrl);

  document.querySelectorAll('[aria-disabled="true"]').forEach((element) => {
    element.addEventListener("click", (event) => event.preventDefault());
  });

  const savedTheme = localStorage.getItem("portfolio-theme");
  const preferredNight = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const initialTheme = savedTheme || (preferredNight ? "night" : "paper");

  const themeLabel = document.querySelector(".theme-label");

  const applyTheme = (theme) => {
    root.dataset.theme = theme;
    if (themeLabel) themeLabel.textContent = theme === "night" ? "paper" : "night";
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", theme === "night" ? "#12171d" : "#f2efe5");
  };

  applyTheme(initialTheme);

  document.querySelector(".theme-toggle")?.addEventListener("click", () => {
    const next = root.dataset.theme === "night" ? "paper" : "night";
    applyTheme(next);
    localStorage.setItem("portfolio-theme", next);
  });

  const menuButton = document.querySelector(".mobile-menu-toggle");
  const mobileNav = document.querySelector(".mobile-nav");

  const closeMenu = () => {
    mobileNav?.classList.remove("is-open");
    menuButton?.setAttribute("aria-expanded", "false");
    document.body.classList.remove("menu-open");
  };

  menuButton?.addEventListener("click", () => {
    const open = mobileNav?.classList.toggle("is-open");
    menuButton.setAttribute("aria-expanded", String(Boolean(open)));
    document.body.classList.toggle("menu-open", Boolean(open));
  });

  mobileNav?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  const copyButton = document.querySelector(".copy-email");
  const toast = document.querySelector(".copy-toast");
  let toastTimer;

  copyButton?.addEventListener("click", async () => {
    if (!config.email) return;

    try {
      await navigator.clipboard.writeText(config.email);
    } catch {
      const temporary = document.createElement("textarea");
      temporary.value = config.email;
      temporary.setAttribute("readonly", "");
      temporary.style.position = "fixed";
      temporary.style.opacity = "0";
      document.body.appendChild(temporary);
      temporary.select();
      document.execCommand("copy");
      temporary.remove();
    }

    toast?.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast?.classList.remove("is-visible"), 1700);
  });

  const sections = [...document.querySelectorAll("main section[id]")];
  const navLinks = [
    ...document.querySelectorAll(
      '.desktop-nav a[href^="#"], .margin-rail a[href^="#"]'
    ),
  ];

  const activateSection = (id) => {
    navLinks.forEach((link) => {
      link.classList.toggle("is-active", link.getAttribute("href") === `#${id}`);
    });
  };

  const observer = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

      if (visible?.target?.id) activateSection(visible.target.id);
    },
    {
      rootMargin: "-20% 0px -65% 0px",
      threshold: [0.05, 0.2, 0.5],
    }
  );

  sections.forEach((section) => observer.observe(section));

  document.querySelector("#current-year").textContent = new Date().getFullYear();
})();
