/*
  Arquitetura:
  - A secao externa cria altura suficiente para o scroll.
  - A cena fica presa com sticky e ocupa a viewport.
  - O JavaScript usa o scroll como fonte unica de verdade e aplica apenas
    transform e opacity para manter o scrub fluido, previsivel e interativo.
  - O painel clicavel fica em uma camada normal de interface, sem overlays
    sobre ele, entao continua acessivel em qualquer estado visivel.
*/

const SCENE_CONFIG = {
  phases: [
    { key: "overview", label: "Contexto", start: 0, end: 0.34 },
    { key: "focus", label: "Foco", start: 0.34, end: 0.72 },
    { key: "action", label: "Acao", start: 0.72, end: 1 }
  ],
  compactBreakpoint: 720,
  nodes: {
    entry: {
      keyframes: [
        { at: 0, x: -0.34, y: -0.18, scale: 1, opacity: 1, rotate: -8 },
        { at: 0.5, x: -0.42, y: -0.22, scale: 0.78, opacity: 0.3, rotate: -10 },
        { at: 1, x: -0.45, y: -0.24, scale: 0.58, opacity: 0.12, rotate: -12 }
      ]
    },
    pulse: {
      keyframes: [
        { at: 0, x: -0.14, y: 0.22, scale: 0.94, opacity: 0.76, rotate: -2 },
        { at: 0.5, x: -0.24, y: 0.28, scale: 0.72, opacity: 0.24, rotate: -4 },
        { at: 1, x: -0.3, y: 0.32, scale: 0.6, opacity: 0.12, rotate: -6 }
      ]
    },
    bridge: {
      keyframes: [
        { at: 0, x: 0.1, y: -0.08, scale: 0.98, opacity: 0.82, rotate: 3 },
        { at: 0.5, x: -0.04, y: 0.02, scale: 0.9, opacity: 0.68, rotate: 0 },
        { at: 1, x: -0.18, y: 0.04, scale: 0.74, opacity: 0.26, rotate: -4 }
      ]
    },
    focus: {
      keyframes: [
        { at: 0, x: 0.28, y: 0.12, scale: 0.86, opacity: 0.52, rotate: 5 },
        { at: 0.5, x: 0.06, y: 0.02, scale: 1.16, opacity: 1, rotate: 0 },
        { at: 1, x: -0.08, y: -0.06, scale: 0.84, opacity: 0.5, rotate: -4 }
      ]
    },
    assist: {
      keyframes: [
        { at: 0, x: 0.38, y: -0.18, scale: 0.88, opacity: 0.62, rotate: 7 },
        { at: 0.5, x: 0.3, y: -0.2, scale: 0.72, opacity: 0.24, rotate: 5 },
        { at: 1, x: 0.12, y: -0.26, scale: 0.58, opacity: 0.12, rotate: 0 }
      ]
    },
    result: {
      keyframes: [
        { at: 0, x: 0.04, y: 0.34, scale: 0.9, opacity: 0.42, rotate: 2 },
        { at: 0.5, x: 0.28, y: 0.22, scale: 0.78, opacity: 0.28, rotate: 0 },
        { at: 1, x: 0.24, y: 0.06, scale: 1.08, opacity: 1, rotate: 0 }
      ]
    }
  },
  panel: {
    keyframes: [
      { at: 0, x: 0.32, y: 0.3, scale: 0.92, opacity: 0 },
      { at: 0.45, x: 0.34, y: 0.24, scale: 1, opacity: 1 },
      { at: 1, x: 0.26, y: 0.22, scale: 1, opacity: 1 }
    ]
  },
  cta: {
    keyframes: [
      { at: 0, x: 0.14, y: 0.32, scale: 0.9, opacity: 0 },
      { at: 0.72, x: 0.14, y: 0.32, scale: 0.9, opacity: 0 },
      { at: 1, x: -0.22, y: 0.24, scale: 1, opacity: 1 }
    ]
  },
  copyWindows: {
    overview: { inStart: 0, inEnd: 0.08, outStart: 0.24, outEnd: 0.46 },
    focus: { inStart: 0.24, inEnd: 0.44, outStart: 0.58, outEnd: 0.8 },
    action: { inStart: 0.7, inEnd: 0.88, outStart: 1, outEnd: 1 }
  }
};

const PANEL_CONTENT = {
  map: {
    kicker: "Fluxo base",
    title: "Mapa da jornada",
    description:
      "Uma visao geral para entender como os pontos se relacionam antes de aproximar o foco.",
    intensity: "baixa",
    details:
      "A fase inicial prioriza leitura ampla. Os nos ficam mais espalhados para reforcar orientacao e contexto."
  },
  focus: {
    kicker: "Trecho central",
    title: "Zoom no ponto principal",
    description:
      "O painel acompanha a reorganizacao da cena e ajuda o usuario a inspecionar o estado mais importante.",
    intensity: "media",
    details:
      "No meio da timeline, o nucleo ganha escala e contraste. O painel aparece com a mesma logica de scrub do restante."
  },
  launch: {
    kicker: "Consolidacao",
    title: "Preparacao para acao",
    description:
      "No ultimo terco, o fluxo reduz ruido e deixa o proximo passo explicito para transformar leitura em decisao.",
    intensity: "alta",
    details:
      "O quadro final estabiliza a narrativa. O usuario pode parar, clicar e seguir o CTA sem perder o contexto visual."
  }
};

const dom = {
  root: document.documentElement,
  story: document.querySelector("[data-scroll-story]"),
  stage: document.querySelector("[data-story-stage]"),
  surface: document.querySelector("[data-scene-surface]"),
  nodeElements: document.querySelectorAll("[data-node]"),
  copyElements: {
    overview: document.querySelector('[data-copy="overview"]'),
    focus: document.querySelector('[data-copy="focus"]'),
    action: document.querySelector('[data-copy="action"]')
  },
  panel: document.querySelector("[data-route-panel]"),
  cta: document.querySelector("[data-final-cta]"),
  phaseLabel: document.querySelector("[data-phase-label]"),
  phasePills: document.querySelectorAll("[data-phase-pill]"),
  progressFill: document.querySelector("[data-progress-fill]"),
  routeButtons: document.querySelectorAll("[data-route]"),
  panelKicker: document.querySelector("[data-panel-kicker]"),
  panelTitle: document.querySelector("[data-panel-title]"),
  panelDescription: document.querySelector("[data-panel-description]"),
  panelPhase: document.querySelector("[data-panel-phase]"),
  panelIntensity: document.querySelector("[data-panel-intensity]"),
  panelDetailsCopy: document.querySelector("[data-panel-details-copy]"),
  detailsToggle: document.querySelector("[data-details-toggle]"),
  details: document.querySelector("[data-details]")
};

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

let activeRoute = "map";
let animationFrameId = 0;
let resizeObserver = null;
let currentPhaseKey = SCENE_CONFIG.phases[0].key;
let sceneMetrics = createSceneMetrics();

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function mix(start, end, amount) {
  return start + (end - start) * amount;
}

function rangeProgress(progress, start, end) {
  if (start === end) {
    return progress >= end ? 1 : 0;
  }

  return clamp((progress - start) / (end - start), 0, 1);
}

function getWindowOpacity(progress, windowConfig) {
  const fadeIn = rangeProgress(progress, windowConfig.inStart, windowConfig.inEnd);
  const fadeOut = 1 - rangeProgress(progress, windowConfig.outStart, windowConfig.outEnd);

  return clamp(Math.min(fadeIn, fadeOut), 0, 1);
}

function interpolateKeyframes(keyframes, progress) {
  if (progress <= keyframes[0].at) {
    return keyframes[0];
  }

  for (let index = 0; index < keyframes.length - 1; index += 1) {
    const current = keyframes[index];
    const next = keyframes[index + 1];

    if (progress <= next.at) {
      const localProgress = rangeProgress(progress, current.at, next.at);

      return {
        x: mix(current.x, next.x, localProgress),
        y: mix(current.y, next.y, localProgress),
        scale: mix(current.scale, next.scale, localProgress),
        opacity: mix(current.opacity, next.opacity, localProgress),
        rotate: mix(current.rotate, next.rotate, localProgress)
      };
    }
  }

  return keyframes[keyframes.length - 1];
}

function createSceneMetrics() {
  return {
    storyTop: 0,
    scrollSpan: 1,
    width: 0,
    height: 0,
    motionWidth: 0,
    motionHeight: 0,
    compactFactor: 1
  };
}

function updateSceneMetrics() {
  const storyRect = dom.story.getBoundingClientRect();
  const surfaceRect = dom.surface.getBoundingClientRect();
  const scrollTop = window.scrollY || window.pageYOffset;
  const compactFactor = window.innerWidth <= SCENE_CONFIG.compactBreakpoint ? 0.8 : 1;

  sceneMetrics.storyTop = storyRect.top + scrollTop;
  sceneMetrics.scrollSpan = Math.max(dom.story.offsetHeight - window.innerHeight, 1);
  sceneMetrics.width = surfaceRect.width;
  sceneMetrics.height = surfaceRect.height;
  sceneMetrics.motionWidth = surfaceRect.width * compactFactor;
  sceneMetrics.motionHeight = surfaceRect.height * compactFactor;
  sceneMetrics.compactFactor = compactFactor;
}

function getStoryProgress() {
  const scrollTop = window.scrollY || window.pageYOffset;
  return clamp((scrollTop - sceneMetrics.storyTop) / sceneMetrics.scrollSpan, 0, 1);
}

function getCurrentPhase(progress) {
  return (
    SCENE_CONFIG.phases.find((phase) => progress >= phase.start && progress <= phase.end) ||
    SCENE_CONFIG.phases[SCENE_CONFIG.phases.length - 1]
  );
}

function setMotionVariables(element, state) {
  const x = state.x * sceneMetrics.motionWidth;
  const y = state.y * sceneMetrics.motionHeight;

  element.style.setProperty("--translate-x", `${x.toFixed(2)}px`);
  element.style.setProperty("--translate-y", `${y.toFixed(2)}px`);
  element.style.setProperty("--scale", state.scale.toFixed(3));
  element.style.setProperty("--rotate", `${state.rotate.toFixed(2)}deg`);
  element.style.setProperty("--opacity", state.opacity.toFixed(3));
}

function renderNodes(progress, phase) {
  dom.nodeElements.forEach((node) => {
    const nodeState = interpolateKeyframes(
      SCENE_CONFIG.nodes[node.dataset.node].keyframes,
      progress
    );

    setMotionVariables(node, nodeState);

    const shouldEmphasize =
      (phase.key === "focus" && node.dataset.node === "focus") ||
      (phase.key === "action" && node.dataset.node === "result");

    node.classList.toggle("is-emphasis", shouldEmphasize);
  });
}

function renderCopy(progress) {
  Object.entries(dom.copyElements).forEach(([key, element]) => {
    const opacity = getWindowOpacity(progress, SCENE_CONFIG.copyWindows[key]);
    const translateY = mix(18, 0, opacity);

    element.style.opacity = opacity.toFixed(3);
    element.style.transform = `translate3d(0, ${translateY.toFixed(2)}px, 0)`;
  });
}

function renderPanel(progress) {
  const panelState = interpolateKeyframes(SCENE_CONFIG.panel.keyframes, progress);
  const ctaState = interpolateKeyframes(SCENE_CONFIG.cta.keyframes, progress);

  setMotionVariables(dom.panel, panelState);
  setMotionVariables(dom.cta, ctaState);
}

function renderPhaseUi(progress, phase) {
  if (currentPhaseKey !== phase.key) {
    currentPhaseKey = phase.key;
    dom.root.dataset.phase = phase.key;
  }

  dom.phaseLabel.textContent = phase.label;
  dom.panelPhase.textContent = phase.label;
  dom.progressFill.style.transform = `scaleX(${progress.toFixed(3)})`;

  dom.phasePills.forEach((pill) => {
    pill.classList.toggle("is-active", pill.dataset.phasePill === phase.key);
  });
}

function renderScene() {
  animationFrameId = 0;

  if (prefersReducedMotion.matches) {
    return;
  }

  const progress = getStoryProgress();
  const phase = getCurrentPhase(progress);

  renderNodes(progress, phase);
  renderCopy(progress);
  renderPanel(progress);
  renderPhaseUi(progress, phase);
}

function requestRender() {
  if (animationFrameId) {
    return;
  }

  animationFrameId = window.requestAnimationFrame(renderScene);
}

function clearAnimatedStyles() {
  [...dom.nodeElements, dom.panel, dom.cta].forEach((element) => {
    element.style.removeProperty("--translate-x");
    element.style.removeProperty("--translate-y");
    element.style.removeProperty("--scale");
    element.style.removeProperty("--rotate");
    element.style.removeProperty("--opacity");
  });

  Object.values(dom.copyElements).forEach((element) => {
    element.style.removeProperty("opacity");
    element.style.removeProperty("transform");
  });
}

function applyReducedMotionState() {
  dom.root.classList.add("reduced-motion");
  clearAnimatedStyles();
  renderPhaseUi(0, SCENE_CONFIG.phases[0]);
}

function applyFullMotionState() {
  dom.root.classList.remove("reduced-motion");
  updateSceneMetrics();
  requestRender();
}

function syncMotionPreference() {
  if (prefersReducedMotion.matches) {
    applyReducedMotionState();
  } else {
    applyFullMotionState();
  }
}

function updatePanelContent(routeKey) {
  const routeContent = PANEL_CONTENT[routeKey];

  if (!routeContent) {
    return;
  }

  activeRoute = routeKey;
  dom.panelKicker.textContent = routeContent.kicker;
  dom.panelTitle.textContent = routeContent.title;
  dom.panelDescription.textContent = routeContent.description;
  dom.panelIntensity.textContent = routeContent.intensity;
  dom.panelDetailsCopy.textContent = routeContent.details;

  dom.routeButtons.forEach((button) => {
    const isActive = button.dataset.route === routeKey;

    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });
}

function handleRouteSelection(event) {
  const routeButton = event.target.closest("[data-route]");

  if (!routeButton) {
    return;
  }

  updatePanelContent(routeButton.dataset.route);
}

function handleDetailsToggle() {
  const isExpanded = dom.detailsToggle.getAttribute("aria-expanded") === "true";
  const nextExpandedState = !isExpanded;

  dom.detailsToggle.setAttribute("aria-expanded", String(nextExpandedState));
  dom.details.hidden = !nextExpandedState;
}

function handleResize() {
  if (prefersReducedMotion.matches) {
    return;
  }

  updateSceneMetrics();
  requestRender();
}

function bindEvents() {
  window.addEventListener("scroll", requestRender, { passive: true });
  window.addEventListener("resize", handleResize);
  prefersReducedMotion.addEventListener("change", syncMotionPreference);
  dom.detailsToggle.addEventListener("click", handleDetailsToggle);
  dom.panel.addEventListener("click", handleRouteSelection);

  if ("ResizeObserver" in window) {
    resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(dom.surface);
  }
}

function initialize() {
  updatePanelContent(activeRoute);
  bindEvents();
  syncMotionPreference();
}

initialize();
