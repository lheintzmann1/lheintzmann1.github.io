(() => {
  const savedTheme = localStorage.getItem("lh_theme");
  const prefersLight = window.matchMedia("(prefers-color-scheme: light)").matches;
  let theme = savedTheme || (prefersLight ? "light" : "dark");

  const savedLang = localStorage.getItem("lh_lang");
  let lang = savedLang || (navigator.language && navigator.language.toLowerCase().startsWith("fr") ? "fr" : "en");
  let activeFilterIndex = 0;

  const root = document.documentElement;
  const langBtn = document.getElementById("lang-toggle");
  const themeBtn = document.getElementById("theme-toggle");

  function applyTheme(next) {
    theme = next;
    root.setAttribute("data-theme", theme);
    localStorage.setItem("lh_theme", theme);
  }

  function getNested(obj, path) {
    return path.split(".").reduce((acc, k) => (acc ? acc[k] : undefined), obj);
  }

  function renderFacts(c) {
    const el = document.getElementById("facts-grid");
    el.innerHTML = c.facts
      .map(
        (f) => `
        <div class="meta-item">
          <dt class="mono">${f.label}</dt>
          <dd>${f.value}</dd>
        </div>`
      )
      .join("");
  }

  function renderProjects(c) {
    const filterEl = document.getElementById("project-filters");
    const listEl = document.getElementById("projects-grid");
    const filters = c.projects.filters;
    const activeFilter = filters[activeFilterIndex] || filters[0];

    filterEl.innerHTML = filters
      .map(
        (label, idx) => `
        <button type="button" class="filter-tab ${idx === activeFilterIndex ? "active" : ""}" data-idx="${idx}">
          ${label}
        </button>`
      )
      .join("");

    filterEl.querySelectorAll(".filter-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeFilterIndex = Number(btn.dataset.idx);
        renderProjects(CONTENT[lang]);
      });
    });

    const filtered =
      activeFilterIndex === 0
        ? c.projects.items
        : c.projects.items.filter((p) => p.categories.includes(activeFilter));

    listEl.innerHTML = filtered
      .map(
        (p) => `
        <article class="project-row">
          <div class="project-row-top">
            <div class="project-title-group">
              <h3 class="project-name">${p.title}</h3>
              ${p.badge ? `<span class="project-note mono">${p.badge}</span>` : ""}
            </div>
            <span class="project-tags mono">${p.tags.join(" · ")}</span>
          </div>
          <p class="project-desc">${p.desc}</p>
          <div class="project-links">
            ${p.links
              .map(
                (l) =>
                  `<a href="${l.url}" target="_blank" rel="noopener noreferrer">${l.label}</a>`
              )
              .join("")}
          </div>
        </article>`
      )
      .join("");
  }

  function renderTimeline(c) {
    const el = document.getElementById("timeline");
    el.innerHTML = c.journey.items
      .map(
        (item) => `
        <article class="entry">
          <div class="entry-period mono">${item.period}</div>
          <div class="entry-body">
            <div class="entry-head">
              <h3 class="entry-role">${item.role}</h3>
              ${item.status ? `<span class="entry-status mono">[${item.status}]</span>` : ""}
            </div>
            <div class="entry-org">${item.org}</div>
            <p class="entry-desc">${item.desc}</p>
            ${
              item.bullets.length
                ? `<ul class="entry-bullets">${item.bullets.map((b) => `<li>${b}</li>`).join("")}</ul>`
                : ""
            }
          </div>
        </article>`
      )
      .join("");
  }

  function renderSkills(c) {
    const el = document.getElementById("skills-grid");
    el.innerHTML = c.skills.groups
      .map(
        (g) => `
        <div class="skill-row">
          <dt>${g.title}</dt>
          <dd>${g.items.join(" · ")}</dd>
        </div>`
      )
      .join("");

    const certEl = document.getElementById("cert-list");
    certEl.innerHTML = c.certifications.items
      .map(
        (cert) => `
        <li class="cert-item">
          <span class="cert-date mono">${cert.date}</span>
          <a class="cert-name" href="${cert.url}" target="_blank" rel="noopener noreferrer">${cert.name} ↗</a>
          <span class="cert-issuer mono">${cert.issuer}</span>
        </li>`
      )
      .join("");
  }

  function renderContact() {
    document.getElementById("contact-email").textContent = SITE_CONFIG.email;
    document.getElementById("mailto-btn").href = `mailto:${SITE_CONFIG.email}`;
    document.getElementById("hero-email-link").textContent = SITE_CONFIG.email;
    document.getElementById("hero-email-link").href = `mailto:${SITE_CONFIG.email}`;
    document.getElementById("year").textContent = SITE_CONFIG.year;

    const socials = [
      { label: "GitHub ↗", url: SITE_CONFIG.github },
      { label: "LinkedIn ↗", url: SITE_CONFIG.linkedin },
      { label: "Codeberg ↗", url: SITE_CONFIG.codeberg },
      { label: "YouTube ↗", url: SITE_CONFIG.youtube },
      { label: "Exercism ↗", url: SITE_CONFIG.exercism },
    ];
    document.getElementById("social-links").innerHTML = socials
      .map(
        (s) =>
          `<a href="${s.url}" target="_blank" rel="noopener noreferrer">${s.label}</a>`
      )
      .join("");
  }

  function render() {
    const c = CONTENT[lang];
    root.lang = lang;
    document.title = c.title;
    langBtn.textContent = lang === "fr" ? "EN" : "FR";

    const darkLabel = themeBtn.querySelector(".theme-label-dark");
    const lightLabel = themeBtn.querySelector(".theme-label-light");
    if (darkLabel && lightLabel) {
      darkLabel.textContent = lang === "fr" ? "Clair" : "Light";
      lightLabel.textContent = lang === "fr" ? "Sombre" : "Dark";
    }

    document.querySelectorAll("[data-i18n]").forEach((node) => {
      const val = getNested(c, node.dataset.i18n);
      if (val !== undefined) node.innerHTML = val;
    });

    renderFacts(c);
    renderProjects(c);
    renderTimeline(c);
    renderSkills(c);
    renderContact();
  }

  langBtn.addEventListener("click", () => {
    lang = lang === "fr" ? "en" : "fr";
    localStorage.setItem("lh_lang", lang);
    render();
  });

  themeBtn.addEventListener("click", () => {
    applyTheme(theme === "dark" ? "light" : "dark");
  });

  const copyBtn = document.getElementById("copy-email-btn");
  copyBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(SITE_CONFIG.email);
      copyBtn.textContent = CONTENT[lang].contact.copied;
      setTimeout(() => {
        copyBtn.textContent = CONTENT[lang].contact.copy;
      }, 1800);
    } catch {
      window.location.href = `mailto:${SITE_CONFIG.email}`;
    }
  });

  applyTheme(theme);
  render();
})();
