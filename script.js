const MODULES = [
  { tag: "Pentest / Red Team", page: "pages/pentest.html", style: "pages/pentest.css" },
  { tag: "Défense / Blue Team", page: "pages/defense.html", style: "pages/defense.css" },
  { tag: "Réseau et systèmes", page: "pages/reseau.html", style: "pages/reseau.css" },
  { tag: "Forensic / Reverse", page: "pages/forensic.html", style: "pages/forensic.css" },
  { tag: "Dev / Automatisation", page: "pages/dev.html", style: "pages/dev.css" },
  { tag: "Cadres et méthodo", page: "pages/cadre.html", style: "pages/cadre.css" },
];

const PERSPECTIVE = 2400;
const SCREEN_FRONT_Z = 74;
const SCREEN_SIZE = { width: 800, height: 600 };
const IDLE_PITCH = -15;
const IDLE_SWAY_DEGREES = 34;
const IDLE_SWAY_SPEED = 0.4;
const NARROW_BREAKPOINT = 700;
const MIN_WIDE_ASPECT_RATIO = 1.15;
const EDGE_MARGIN = 24;
const PAGE_IDLE_FILL = 0.9;
const NARROW_PAGE_MAGNIFICATION = 1.6;
const HOME_PAGE = { page: "pages/accueil.html" };
const REDUCED_MOTION = matchMedia("(prefers-reduced-motion: reduce)").matches;

const COMPUTER_BOXES = [
  { width: 960, height: 780, depth: 140, x: 0, y: 30, z: 0 },
  { width: 640, height: 500, depth: 360, x: 0, y: 0, z: -250 },
  { width: 520, height: 40, depth: 420, x: 0, y: 440, z: -90 },
  { width: 900, height: 34, depth: 330, x: 0, y: 443, z: 275 },
];

const COMPUTER_DECORATIONS = [
  { className: "led", x: -330, y: 360, z: 72 },
  { className: "slot", x: 240, y: 360, z: 72 },
];

const LABEL_LAYOUTS = {
  wide: [
    { from: [-480, -200, 0], to: [-780, -300, 40] },
    { from: [-480, 100, 0], to: [-800, 60, 40] },
    { from: [-450, 443, 275], to: [-780, 380, 200] },
    { from: [480, -200, 0], to: [780, -300, 40] },
    { from: [480, 100, 0], to: [800, 60, 40] },
    { from: [450, 443, 275], to: [780, 380, 200] },
  ],
  narrow: [
    { from: [-320, -360, 0], to: [-330, -640, 0] },
    { from: [0, -360, 0], to: [0, -700, 0] },
    { from: [320, -360, 0], to: [330, -640, 0] },
    { from: [-300, 460, 440], to: [-330, 700, 300] },
    { from: [0, 460, 440], to: [0, 760, 300] },
    { from: [300, 460, 440], to: [330, 700, 300] },
  ],
};

const elements = {
  world: document.getElementById("world"),
  screen: document.getElementById("screen"),
  rig: document.getElementById("rig"),
  links: document.getElementById("links"),
  labels: document.getElementById("labels"),
  displayPath: document.getElementById("display-path"),
  displayContent: document.getElementById("display-content"),
  tabs: document.getElementById("tabs"),
  exit: document.getElementById("exit"),
};

const state = {
  zoomed: false,
  narrow: false,
  idleScale: 0.6,
  zoomScale: 1,
  center: { x: 0, y: 0 },
  viewport: { width: 0, height: 0 },
  camera: { yaw: 0, pitch: IDLE_PITCH, scale: 0.6 },
  lastFrameTime: performance.now(),
  renderRequest: 0,
  flat: false,
};

const labelItems = [];
const tabButtons = [];

function toRadians(degrees) {
  return (degrees * Math.PI) / 180;
}

function createFace(width, height, transform) {
  const face = document.createElement("i");
  face.style.width = `${width}px`;
  face.style.height = `${height}px`;
  face.style.margin = `${-height / 2}px 0 0 ${-width / 2}px`;
  face.style.transform = transform;
  return face;
}

function createBox({ width, height, depth, x, y, z }) {
  const box = document.createElement("div");
  box.className = "box";
  box.style.transform = `translate3d(${x}px, ${y}px, ${z}px)`;
  box.append(
    createFace(width, height, `translateZ(${depth / 2}px)`),
    createFace(width, height, `rotateY(180deg) translateZ(${depth / 2}px)`),
    createFace(depth, height, `rotateY(90deg) translateZ(${width / 2}px)`),
    createFace(depth, height, `rotateY(-90deg) translateZ(${width / 2}px)`),
    createFace(width, depth, `rotateX(90deg) translateZ(${height / 2}px)`),
    createFace(width, depth, `rotateX(-90deg) translateZ(${height / 2}px)`),
  );
  return box;
}

function createDecoration({ className, x, y, z }) {
  const decoration = document.createElement("div");
  decoration.className = className;
  decoration.style.transform = `translate3d(${x}px, ${y}px, ${z}px)`;
  return decoration;
}

function buildComputer() {
  COMPUTER_BOXES.forEach((box) => elements.rig.append(createBox(box)));
  COMPUTER_DECORATIONS.forEach((decoration) => elements.rig.append(createDecoration(decoration)));
}

function createSvgElement(name, className) {
  const element = document.createElementNS("http://www.w3.org/2000/svg", name);
  element.setAttribute("class", className);
  return element;
}

function buildLabels() {
  MODULES.forEach((module, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "label";
    button.textContent = module.tag;
    button.addEventListener("click", () => openModule(index));

    const line = createSvgElement("line", "link");
    const dot = createSvgElement("circle", "link-dot");
    dot.setAttribute("r", 4);

    elements.labels.append(button);
    elements.links.append(line, dot);
    labelItems.push({ button, line, dot, size: { width: 0, height: 0 } });
  });
}

function buildTabs() {
  MODULES.forEach((module, index) => {
    const tab = document.createElement("button");
    tab.type = "button";
    tab.textContent = module.tag;
    tab.addEventListener("click", () => openModule(index));
    elements.tabs.append(tab);
    tabButtons.push(tab);
  });
}

function cameraDistance() {
  return PERSPECTIVE - PERSPECTIVE / state.camera.scale - SCREEN_FRONT_Z;
}

function project([x, y, z]) {
  const yaw = toRadians(state.camera.yaw);
  const pitch = toRadians(state.camera.pitch);
  const yawedX = x * Math.cos(yaw) + z * Math.sin(yaw);
  const yawedZ = -x * Math.sin(yaw) + z * Math.cos(yaw);
  const pitchedY = y * Math.cos(pitch) - yawedZ * Math.sin(pitch);
  const depth = y * Math.sin(pitch) + yawedZ * Math.cos(pitch) + cameraDistance();
  const factor = PERSPECTIVE / (PERSPECTIVE - depth);
  return {
    x: yawedX * factor + state.center.x,
    y: pitchedY * factor + state.center.y,
  };
}

function keepInsideViewport(point, size) {
  const { width, height } = state.viewport;
  const minX = EDGE_MARGIN + size.width / 2;
  const minY = EDGE_MARGIN + size.height / 2;
  return {
    x: Math.min(Math.max(point.x, minX), width - minX),
    y: Math.min(Math.max(point.y, minY), height - minY),
  };
}

function updateLabels() {
  const layout = state.narrow ? LABEL_LAYOUTS.narrow : LABEL_LAYOUTS.wide;
  labelItems.forEach(({ button, line, dot, size }, index) => {
    const anchor = project(layout[index].from);
    const target = keepInsideViewport(project(layout[index].to), size);
    button.style.left = `${target.x}px`;
    button.style.top = `${target.y}px`;
    line.setAttribute("x1", anchor.x);
    line.setAttribute("y1", anchor.y);
    line.setAttribute("x2", target.x);
    line.setAttribute("y2", target.y);
    dot.setAttribute("cx", anchor.x);
    dot.setAttribute("cy", anchor.y);
  });
}

function measureLabels() {
  labelItems.forEach((item) => {
    item.size = { width: item.button.offsetWidth, height: item.button.offsetHeight };
  });
}

function measureViewport() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  state.viewport = { width, height };
  state.center = { x: width / 2, y: height / 2 };
  state.narrow = width < NARROW_BREAKPOINT || width / height < MIN_WIDE_ASPECT_RATIO;
  document.body.classList.toggle("narrow", state.narrow);
  measureLabels();

  const labelWidth = Math.max(...labelItems.map((item) => item.size.width));
  const labelHeight = Math.max(...labelItems.map((item) => item.size.height));
  const availableWidth = width - 2 * EDGE_MARGIN - labelWidth;
  const availableHeight = height - 2 * EDGE_MARGIN - labelHeight;

  state.zoomScale = Math.max(width / SCREEN_SIZE.width, height / SCREEN_SIZE.height);
  state.idleScale = state.narrow
    ? Math.min(availableWidth / 700, availableHeight / 1700, (width - 2 * EDGE_MARGIN) / 1000)
    : Math.min(availableWidth / 1700, availableHeight / 1150);
}

const textCache = new Map();
const stylesheetLoads = new Map();

async function fetchText(url) {
  if (!textCache.has(url)) {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`${url} : ${response.status}`);
    textCache.set(url, await response.text());
  }
  return textCache.get(url);
}

function appendStylesheet(css) {
  const style = document.createElement("style");
  style.textContent = css;
  document.head.append(style);
}

function loadStylesheet(href) {
  if (!href) return Promise.resolve();
  if (!stylesheetLoads.has(href)) {
    stylesheetLoads.set(href, fetchText(href).then(appendStylesheet));
  }
  return stylesheetLoads.get(href);
}

function missingPageHtml(url) {
  return `
    <article>
      <h2>Page introuvable</h2>
      <p>Impossible de charger <code>${url}</code>. Vérifiez que le fichier existe et que le site est lancé depuis un serveur local, pas en ouvrant index.html directement.</p>
    </article>`;
}

async function loadPageContent({ page, style }) {
  try {
    const [html] = await Promise.all([fetchText(page), loadStylesheet(style).catch(() => {})]);
    return html;
  } catch {
    return missingPageHtml(page);
  }
}

async function showPage(entry) {
  const requestId = ++state.renderRequest;
  const html = await loadPageContent(entry);
  if (requestId !== state.renderRequest) return;
  elements.displayPath.textContent = `> ${entry.page}`;
  elements.displayContent.innerHTML = html;
}

function highlightTab(activeIndex) {
  tabButtons.forEach((tab, index) => tab.classList.toggle("active", index === activeIndex));
}

function openModule(index) {
  state.zoomed = true;
  document.body.classList.add("zoomed");
  highlightTab(index);
  showPage(MODULES[index]);
}

function closeDisplay() {
  state.zoomed = false;
  document.body.classList.remove("zoomed");
}

function isSettledOnScreen() {
  const { yaw, pitch, scale } = state.camera;
  return (
    state.zoomed &&
    Math.abs(scale - state.zoomScale) < 0.002 &&
    Math.abs(yaw) < 0.05 &&
    Math.abs(pitch) < 0.05
  );
}

function applyCamera() {
  const flat = isSettledOnScreen();
  if (flat !== state.flat) {
    state.flat = flat;
    elements.world.style.perspective = flat ? "none" : "";
    document.body.classList.toggle("settled", flat);
  }
  const { yaw, pitch } = state.camera;
  elements.rig.style.transform = flat
    ? `scale(${state.zoomScale})`
    : `translateZ(${cameraDistance()}px) rotateX(${pitch}deg) rotateY(${yaw}deg)`;
}

function updateScreen() {
  const range = state.zoomScale - state.idleScale;
  const progress = range > 0 ? (state.camera.scale - state.idleScale) / range : 0;
  const zoom = Math.min(Math.max(progress, 0), 1);
  const magnification = state.narrow ? NARROW_PAGE_MAGNIFICATION : 1;
  const idleWidth = (SCREEN_SIZE.width * PAGE_IDLE_FILL) / magnification;
  const idleHeight = (SCREEN_SIZE.height * PAGE_IDLE_FILL) / magnification;
  const mix = (from, to) => from + (to - from) * zoom;

  elements.screen.style.setProperty("--zoom", zoom);
  elements.screen.style.setProperty("--page-width", `${mix(idleWidth, state.viewport.width)}px`);
  elements.screen.style.setProperty("--page-height", `${mix(idleHeight, state.viewport.height)}px`);
  elements.screen.style.setProperty("--page-scale", mix(magnification, 1 / state.zoomScale));
}

function targetCamera(now) {
  if (state.zoomed) {
    return { yaw: 0, pitch: 0, scale: state.zoomScale };
  }
  const sway = REDUCED_MOTION ? 20 : Math.sin((now / 1000) * IDLE_SWAY_SPEED) * IDLE_SWAY_DEGREES;
  return { yaw: sway, pitch: IDLE_PITCH, scale: state.idleScale };
}

function animate(now) {
  const delta = Math.min(0.05, (now - state.lastFrameTime) / 1000);
  state.lastFrameTime = now;
  const speed = state.zoomed ? 3.6 : 2.5;
  const easing = REDUCED_MOTION ? 1 : 1 - Math.exp(-delta * speed);
  const target = targetCamera(now);

  Object.keys(target).forEach((key) => {
    state.camera[key] += (target[key] - state.camera[key]) * easing;
  });

  applyCamera();
  updateScreen();
  updateLabels();
  requestAnimationFrame(animate);
}

elements.exit.addEventListener("click", closeDisplay);
window.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && state.zoomed) closeDisplay();
});
window.addEventListener("resize", measureViewport);

buildComputer();
buildLabels();
buildTabs();
measureViewport();
showPage(HOME_PAGE);
if (document.fonts) document.fonts.ready.then(measureViewport);
requestAnimationFrame(animate);