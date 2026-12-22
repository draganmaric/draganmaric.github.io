#!/usr/bin/env node
// Headless driver for the digital-resume site.
// Serves the repo with python3's http.server, opens it in Playwright's
// Chromium, and either runs smoke checks, takes a screenshot, or evaluates JS.
//
//   node driver.mjs check
//   node driver.mjs shot [name] [--width N] [--height N] [--full] [--scroll ID|PX] [--hover X,Y] [--print]
//   node driver.mjs eval "<js expression>"
//
// Screenshots land in .claude/skills/run-digital-resume/shots/.

import { chromium } from "playwright-core";
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import net from "node:net";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = process.env.RESUME_ROOT || resolve(HERE, "../../..");  // the repo root (the site)
const SHOTS = join(HERE, "shots");
const PORT = Number(process.env.RESUME_PORT || 8123);
const SITE = `http://127.0.0.1:${PORT}/`;

// ── args ──
const [cmd = "check", ...rest] = process.argv.slice(2);
const opt = { width: 1280, height: 800 };
const pos = [];
for (let i = 0; i < rest.length; i++) {
  const a = rest[i];
  if (a === "--full") opt.full = true;
  else if (a === "--print") opt.print = true;
  else if (a.startsWith("--")) opt[a.slice(2)] = rest[++i];
  else pos.push(a);
}

// ── server ──
const portOpen = () =>
  new Promise((ok) => {
    const s = net.connect(PORT, "127.0.0.1", () => { s.end(); ok(true); });
    s.on("error", () => ok(false));
  });

let server = null;
async function startServer() {
  if (await portOpen()) return; // reuse one that's already running
  server = spawn("python3", ["-m", "http.server", String(PORT), "--bind", "127.0.0.1"], {
    cwd: ROOT,
    stdio: "ignore",
  });
  for (let i = 0; i < 100; i++) {
    if (await portOpen()) return;
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error(`http.server did not come up on port ${PORT}`);
}

// ── browser ──
async function open(width = 1280, height = 800) {
  const browser = await chromium.launch({ args: ["--no-sandbox"] });
  const page = await browser.newPage({ viewport: { width, height } });
  const errors = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(SITE, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  return { browser, page, errors };
}

// Sections fade in via IntersectionObserver (.reveal -> .is-visible); anything
// never scrolled into view stays invisible in a full-page screenshot.
// The fade is a .6s CSS transition, so wait it out or the shot is half-faded.
async function revealAll(page) {
  await page.evaluate(() => document.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-visible")));
  await page.waitForTimeout(800);
}

// Scroll like a user would (wheel), so the scroll-spy and app-bar handlers fire.
async function scrollTo(page, target) {
  const y = /^\d+$/.test(target)
    ? Number(target)
    : await page.evaluate((id) => {
        const el = document.getElementById(id);
        if (!el) throw new Error(`no element #${id}`);
        return el.getBoundingClientRect().top + window.scrollY - document.getElementById("nav").offsetHeight;
      }, target);
  await page.evaluate((y) => window.scrollTo(0, y), y);
  await page.waitForTimeout(400); // rAF-queued spy + CSS transitions
}

const navState = (page) =>
  page.evaluate(() => ({
    active: [...document.querySelectorAll("#nav-links a.is-active")].map((a) => a.dataset.target),
    showBrand: document.getElementById("nav").classList.contains("show-brand"),
    scrolled: document.getElementById("nav").classList.contains("is-scrolled"),
  }));

// ── commands ──
async function check() {
  const { browser, page, errors } = await open();
  let failed = 0;
  const t = (name, ok, extra = "") => {
    console.log(`${ok ? "PASS" : "FAIL"}  ${name}${extra ? "  " + extra : ""}`);
    if (!ok) failed++;
  };

  // Rendered content matches data.js
  const counts = await page.evaluate(() => ({
    data: {
      experience: RESUME.experience?.length || 0,
      projects: RESUME.projects?.length || 0,
      skills: RESUME.skills?.length || 0,
      education: RESUME.education?.length || 0,
    },
    dom: {
      experience: document.querySelectorAll("#experience-list > li").length,
      projects: document.querySelectorAll("#projects-list > *").length,
      skills: document.querySelectorAll("#skills-list > *").length,
      education: document.querySelectorAll("#education-list > *").length,
    },
    name: document.getElementById("hero-name").textContent.trim(),
  }));
  t("hero name rendered", counts.name.length > 0, JSON.stringify(counts.name));
  for (const k of Object.keys(counts.data))
    t(`${k}: ${counts.dom[k]} rendered / ${counts.data[k]} in data.js`, counts.dom[k] === counts.data[k]);

  // Every url/repo in data.js projects shows up as a link on its card.
  // (script.js rewrites unsafe URLs to "#", so check against the data, not the shape.)
  const want = await page.evaluate(() =>
    (RESUME.projects || []).flatMap((p) => [p.url, p.repo]).filter(Boolean)
  );
  const have = await page.$$eval("#projects-list a", (as) => as.map((a) => a.getAttribute("href")));
  for (const href of want) t(`project link ${href}`, have.includes(href));

  // PDF download button points at a file the server actually serves.
  const pdf = await page.$eval("#pdf-btn", (a) => a.href).catch(() => null);
  if (pdf) {
    const r = await page.request.get(pdf);
    t(`resume PDF ${new URL(pdf).pathname}`, r.ok() && r.headers()["content-type"]?.includes("pdf"), `HTTP ${r.status()}`);
  }

  await navChecks(page, t, "1280x800");
  await browser.close();

  // A tall screen is where the bottom-of-page rule matters: the last sections
  // can't scroll up to the middle line, so only "at bottom" can activate them.
  const tall = await open(1920, 1400);
  await navChecks(tall.page, t, "1920x1400");
  await tall.browser.close();
  errors.push(...tall.errors);

  t("no console errors", errors.length === 0, errors.join(" | "));
  return failed;
}

async function navChecks(page, t, label) {
  // App bar: at top, brand hidden; after hero scrolls away, brand shown.
  await scrollTo(page, "0");
  let s = await navState(page);
  t(`[${label}] top: app bar brand hidden`, !s.showBrand && !s.scrolled, JSON.stringify(s));
  await scrollTo(page, "about");
  s = await navState(page);
  t(`[${label}] scrolled: app bar brand shown`, s.showBrand && s.scrolled, JSON.stringify(s));

  // Scroll-spy: scrolling to each section highlights its nav link,
  // except where the page bottoms out first (then the last link wins).
  const ids = await page.$$eval("#nav-links a", (as) => as.map((a) => a.dataset.target));
  const atBottom = () =>
    page.evaluate(() => window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2);
  for (const id of ids) {
    await scrollTo(page, id);
    s = await navState(page);
    const want = (await atBottom()) ? ids[ids.length - 1] : id;
    t(`[${label}] scroll to #${id}: active ${s.active.join(",") || "(none)"}`, s.active.length === 1 && s.active[0] === want);
  }
  await scrollTo(page, "999999");
  s = await navState(page);
  t(`[${label}] scroll to bottom: active ${s.active.join(",") || "(none)"}`, s.active[0] === ids[ids.length - 1]);

  // Clicking a nav link pins it active, even when the page can't scroll that far.
  for (const id of ids) {
    await page.click(`#nav-links a[data-target="${id}"]`);
    await page.waitForTimeout(700); // smooth scroll
    s = await navState(page);
    t(`[${label}] click nav "${id}": active ${s.active.join(",") || "(none)"}`, s.active.length === 1 && s.active[0] === id);
  }
}

async function shot() {
  const name = pos[0] || "page";
  const { browser, page, errors } = await open(Number(opt.width), Number(opt.height));
  if (opt.print) await page.emulateMedia({ media: "print" });
  if (opt.scroll) await scrollTo(page, opt.scroll);
  if (opt.hover) {
    const [x, y] = opt.hover.split(",").map(Number);
    await page.mouse.move(x, y, { steps: 5 });
    await page.waitForTimeout(800); // parallax eases in
  }
  if (opt.full || opt.print) await revealAll(page);
  mkdirSync(SHOTS, { recursive: true });
  const file = join(SHOTS, `${name}.png`);
  await page.screenshot({ path: file, fullPage: !!(opt.full || opt.print) });
  console.log(file);
  if (errors.length) console.log("console errors:", errors.join(" | "));
  await browser.close();
}

async function evaluate() {
  const { browser, page } = await open(Number(opt.width), Number(opt.height));
  if (opt.scroll) await scrollTo(page, opt.scroll);
  const out = await page.evaluate(pos.join(" "));
  console.log(typeof out === "string" ? out : JSON.stringify(out, null, 2));
  await browser.close();
}

let code = 0;
try {
  await startServer();
  if (cmd === "check") code = (await check()) ? 1 : 0;
  else if (cmd === "shot") await shot();
  else if (cmd === "eval") await evaluate();
  else { console.error(`unknown command: ${cmd}`); code = 2; }
} catch (e) {
  console.error(e.message || e);
  code = 1;
} finally {
  server?.kill();
}
process.exit(code);
