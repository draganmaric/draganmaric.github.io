(function () {
  const R = window.RESUME || RESUME;
  const $ = (id) => document.getElementById(id);

  // Escape text that comes from data.js before inserting it as HTML.
  const esc = (s = "") =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const safeUrl = (u = "") => (/^(https?:|mailto:|\/|\.\/|assets\/|#)/i.test(u) ? esc(u) : "#");
  const ext = (u) => (/^https?:/i.test(u) ? ' target="_blank" rel="noopener noreferrer"' : "");

  const icons = {
    mail: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
    arrow: '<svg viewBox="0 0 24 24"><path d="M7 17 17 7M8 7h9v9"/></svg>',
    code: '<svg viewBox="0 0 24 24"><path d="m16 18 6-6-6-6M8 6l-6 6 6 6"/></svg>',
    file: '<svg viewBox="0 0 24 24"><path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/></svg>',
  };

  const tags = (list) =>
    list && list.length ? `<div class="tags">${list.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div>` : "";

  const dates = (start, end) => [start, end].filter(Boolean).map(esc).join(" — ");

  // Highlights: either ["a", "b"] or [{ title, items: ["a", "b"] }, ...]
  const bulletList = (items) =>
    `<ul class="job__highlights">${items.map((h) => `<li>${esc(h)}</li>`).join("")}</ul>`;
  const highlights = (list) => {
    if (!list || !list.length) return "";
    if (typeof list[0] === "string") return bulletList(list);
    return list
      .map((g) => `<div class="job__group"><h4 class="job__group-title">${esc(g.title)}</h4>${bulletList(g.items || [])}</div>`)
      .join("");
  };

  const hideIfEmpty =(sectionId, list) => {
    if (!list || !list.length) {
      $(sectionId).remove();
      return true;
    }
    return false;
  };

  // ── Meta ──
  document.title = `${R.name} · ${R.role}`;
  document.querySelector('meta[name="description"]').content = R.tagline || "";
  $("brand").textContent = R.name;
  $("footer-text").textContent = `© ${new Date().getFullYear()} ${R.name}`;
  document.querySelector(".footer").dataset.print = [R.email, ...(R.links || []).map((l) => l.url)]
    .filter(Boolean)
    .join("  ·  ");

  // ── Hero ──
  const initials = R.name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  $("avatar").innerHTML = R.avatar ? `<img src="${safeUrl(R.avatar)}" alt="" />` : esc(initials);
  $("hero-meta").innerHTML = `<span class="dot"></span>${esc(R.location || "")}`;
  $("hero-name").textContent = R.name;
  $("hero-role").textContent = R.role;
  $("hero-tagline").textContent = R.tagline || "";

  const ctaHtml = (primary) => {
    const parts = [];
    if (R.email)
      parts.push(`<a class="btn ${primary ? "btn--primary" : ""}" href="mailto:${esc(R.email)}">${icons.mail}${primary ? "Email me" : esc(R.email)}</a>`);
    if (R.resumePdf) parts.push(`<a class="btn" href="${safeUrl(R.resumePdf)}" download>${icons.file}Download resume</a>`);
    (R.links || []).forEach((l) =>
      parts.push(`<a class="btn" href="${safeUrl(l.url)}"${ext(l.url)}>${esc(l.label)}${icons.arrow}</a>`)
    );
    return parts.join("");
  };
  $("hero-cta").innerHTML = ctaHtml(true);
  $("contact-cta").innerHTML = ctaHtml(false);

  // ── About ──
  if (!hideIfEmpty("about", R.about)) {
    $("about-body").innerHTML = R.about.map((p) => `<p>${esc(p)}</p>`).join("");
  }

  // ── Experience ──
  if (!hideIfEmpty("experience", R.experience)) {
    $("experience-list").innerHTML = R.experience
      .map((j) => {
        const current = /present|now|current/i.test(j.end || "");
        const company = j.url
          ? `<a class="job__company" href="${safeUrl(j.url)}"${ext(j.url)}>${esc(j.company)}</a>`
          : `<span class="job__company">${esc(j.company)}</span>`;
        return `
        <li class="job reveal ${current ? "job--current" : ""}">
          <div class="job__dates">${dates(j.start, j.end)}</div>
          <div class="job__body">
            <h3 class="job__role">${esc(j.role)} · ${company}</h3>
            ${j.location ? `<p class="job__loc">${esc(j.location)}</p>` : ""}
            ${j.summary ? `<p class="job__summary">${esc(j.summary)}</p>` : ""}
            ${highlights(j.highlights)}
            ${tags(j.tech)}
          </div>
        </li>`;
      })
      .join("");
  }

  // ── Projects ──
  if (!hideIfEmpty("projects", R.projects)) {
    $("projects-list").innerHTML = R.projects
      .map(
        (p) => `
        <article class="card reveal">
          <h3 class="card__name">${esc(p.name)}</h3>
          <p class="card__desc">${esc(p.description)}</p>
          ${tags(p.tech)}
          ${p.url || p.repo ? `<div class="card__links">
            ${p.url ? `<a href="${safeUrl(p.url)}"${ext(p.url)}>Live ${icons.arrow}</a>` : ""}
            ${p.repo ? `<a href="${safeUrl(p.repo)}"${ext(p.repo)}>${icons.code} Source</a>` : ""}
          </div>` : ""}
        </article>`
      )
      .join("");
  }

  // ── Skills ──
  if (!hideIfEmpty("skills", R.skills)) {
    $("skills-list").innerHTML = R.skills
      .map(
        (s) => `
        <div class="reveal">
          <h3 class="skill__group">${esc(s.group)}</h3>
          <div class="skill__items">${s.items.map((i) => `<span class="chip">${esc(i)}</span>`).join("")}</div>
        </div>`
      )
      .join("");
  }

  // ── Education & certifications ──
  const hasEdu = R.education && R.education.length;
  const hasCerts = R.certifications && R.certifications.length;
  if (!hasEdu && !hasCerts) {
    $("education").remove();
  } else {
    $("education-list").innerHTML = (R.education || [])
      .map(
        (e) => `
        <div class="edu__item reveal">
          <div class="edu__dates">${dates(e.start, e.end)}</div>
          <div>
            <p class="edu__degree">${esc(e.degree)}</p>
            <p class="edu__school">${esc(e.school)}</p>
            ${e.notes ? `<p class="edu__notes">${esc(e.notes)}</p>` : ""}
          </div>
        </div>`
      )
      .join("");
    if (!hasCerts) $("certs-wrap").remove();
    else {
      if (!hasEdu) $("certs-wrap").querySelector(".subhead").style.marginTop = "0";
      $("certs-list").innerHTML = R.certifications
        .map((c) => {
          const name = c.url ? `<a href="${safeUrl(c.url)}"${ext(c.url)}>${esc(c.name)}</a>` : esc(c.name);
          return `<li><span>${name}${c.issuer ? ` · ${esc(c.issuer)}` : ""}</span><span class="year">${esc(c.year || "")}</span></li>`;
        })
        .join("");
    }
  }

  // ── Nav links built from the sections that remain ──
  const sections = [...document.querySelectorAll("section[data-title]")];
  $("nav-links").innerHTML = sections
    .map((s) => `<a href="#${s.id}" data-target="${s.id}">${esc(s.dataset.title)}</a>`)
    .join("");

  // ── Behaviour ──
  const nav = $("nav");
  // Show the name in the bar only once the big hero name has scrolled under it.
  const heroName = $("hero-name");
  const onScroll = () => {
    nav.classList.toggle("is-scrolled", window.scrollY > 8);
    nav.classList.toggle(
      "show-brand",
      !heroName || heroName.getBoundingClientRect().bottom <= nav.offsetHeight
    );
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if ("IntersectionObserver" in window) {
    const reveal = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-visible");
            reveal.unobserve(e.target);
          }
        }),
      { rootMargin: "0px 0px -8% 0px" }
    );
    document.querySelectorAll(".reveal").forEach((el) => reveal.observe(el));
  } else {
    document.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-visible"));
  }

  // ── Scroll-spy: the active section is the last one whose top has passed
  // the middle of the screen, or the last section once the page is scrolled
  // to the bottom (short final sections never reach the middle otherwise).
  // Clicking a nav link pins it as active until the user scrolls by hand, since
  // the last few sections may all fit on the final screen.
  const links = [...document.querySelectorAll("#nav-links a")];
  let spyQueued = false;
  let pinned = null;
  const setActive = (id) => links.forEach((a) => a.classList.toggle("is-active", a.dataset.target === id));
  links.forEach((a) => a.addEventListener("click", () => setActive((pinned = a.dataset.target))));
  ["wheel", "touchstart", "keydown"].forEach((ev) =>
    window.addEventListener(ev, () => { if (pinned) { pinned = null; queueSpy(); } }, { passive: true })
  );
  const spy = () => {
    spyQueued = false;
    if (pinned) return setActive(pinned);
    const line = window.innerHeight * 0.45;
    let current = null;
    for (const s of sections) if (s.getBoundingClientRect().top <= line) current = s.id;
    const atBottom =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    if (atBottom && sections.length) current = sections[sections.length - 1].id;
    setActive(current);
  };
  const queueSpy = () => {
    if (!spyQueued) {
      spyQueued = true;
      requestAnimationFrame(spy);
    }
  };
  window.addEventListener("scroll", queueSpy, { passive: true });
  window.addEventListener("resize", queueSpy);
  spy();

  // Before printing, show everything that hasn't scrolled into view yet.
  window.addEventListener("beforeprint", () =>
    document.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-visible"))
  );

  // ── Hero: binary grid parallax + cursor spotlight ──
  const hero = $("top");
  const fx = $("hero-fx");
  const calm = matchMedia("(prefers-reduced-motion: reduce)");

  // Background tile of random 1s and 0s, one digit per 22px cell (16 x 10 cells).
  // The base and glow layers share the same digits so the glow lines up exactly.
  if (fx) {
    const COLS = 16, ROWS = 10, CELL = 22;
    let digits = "";
    for (let y = 0; y < ROWS; y++)
      for (let x = 0; x < COLS; x++)
        digits += `<text x="${x * CELL + CELL / 2}" y="${y * CELL + CELL / 2}">${Math.random() < 0.5 ? 0 : 1}</text>`;
    const tile = (fill, alpha) =>
      `url("data:image/svg+xml,${encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" width="${COLS * CELL}" height="${ROWS * CELL}">` +
        `<g fill="${fill}" fill-opacity="${alpha}" font-family="ui-monospace,Menlo,Consolas,monospace" font-size="11" ` +
        `text-anchor="middle" dominant-baseline="central">${digits}</g></svg>`
      )}")`;
    fx.style.setProperty("--tile", `${COLS * CELL}px ${ROWS * CELL}px`);
    fx.style.setProperty("--bits", tile("#ffffff", 0.13));
    fx.style.setProperty("--bits-glow", tile("#ffc4dc", 0.5));
  }
  if (hero && fx && matchMedia("(hover: hover)").matches) {
    const target = { px: 0, py: 0 };
    const cur = { px: 0, py: 0 };
    let raf = 0;
    const tick = () => {
      cur.px += (target.px - cur.px) * 0.08;
      cur.py += (target.py - cur.py) * 0.08;
      fx.style.setProperty("--px", cur.px.toFixed(2) + "px");
      fx.style.setProperty("--py", cur.py.toFixed(2) + "px");
      raf = Math.abs(target.px - cur.px) + Math.abs(target.py - cur.py) > 0.05 ? requestAnimationFrame(tick) : 0;
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };

    hero.addEventListener("pointermove", (e) => {
      const r = fx.getBoundingClientRect();
      fx.style.setProperty("--mx", e.clientX - r.left + "px");
      fx.style.setProperty("--my", e.clientY - r.top + "px");
      hero.classList.add("is-hover");
      if (calm.matches) return;
      const h = hero.getBoundingClientRect();
      // Digits drift opposite the cursor, up to 18px, for a sense of depth.
      target.px = -((e.clientX - h.left) / h.width - 0.5) * 36;
      target.py = -((e.clientY - h.top) / h.height - 0.5) * 36;
      kick();
    });
    hero.addEventListener("pointerleave", () => {
      hero.classList.remove("is-hover");
      target.px = 0;
      target.py = 0;
      kick();
    });
  }

  // Menu bar: download icon when a resume PDF is set, otherwise a print icon.
  if (R.resumePdf) {
    $("pdf-btn").href = R.resumePdf;
    $("print-btn").remove();
  } else {
    $("pdf-btn").remove();
  }

  $("print-btn")?.addEventListener("click", () => {
    try { window.print(); } catch (e) { /* printing blocked (e.g. in a sandboxed preview) */ }
  });
})();
