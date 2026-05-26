const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add("visible");
    });
  },
  { threshold: 0.14 }
);

$$(".reveal").forEach((element) => revealObserver.observe(element));

$$(".gallery-shot").forEach((shot, index) => {
  shot.style.setProperty("--i", index);
});

const motionSections = $$(".hero, .portfolio-section, .profile-block, .portfolio-cover-end");
const parallaxItems = $$(
  ".hero-cover, .guide-avatar, .creative-guide, .alba-hero-image, .poker-hero-image, .wide-page, .document-card, .editorial-piece, .gallery-shot, .process-feature, .monster-gallery, .portfolio-cover-end"
);

$$(
  ".section-title, .chapter-copy, .method-view, .skill-card, .creative-guide, .document-card, .clean-gallery article, .editorial-piece, .gallery-shot, .illustration-projects article, .tools-block, .project-cta, .contact-card"
).forEach((element, index) => {
  element.style.setProperty("--stagger", `${Math.min(index % 9, 8) * 48}ms`);
});

const journeyLinks = $$(".journey-nav a");
const journeyTargets = journeyLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

const journeyObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      journeyLinks.forEach((link) => {
        link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
      });
    });
  },
  { rootMargin: "-45% 0px -45% 0px", threshold: 0 }
);

journeyTargets.forEach((section) => journeyObserver.observe(section));

const scrollProgress = $(".scroll-progress");

function updateScrollMotion() {
  const viewportH = window.innerHeight || 1;

  if (scrollProgress) {
    const maxScroll = document.documentElement.scrollHeight - viewportH;
    const progress = maxScroll > 0 ? (window.scrollY / maxScroll) * 100 : 0;
    scrollProgress.style.width = `${Math.min(100, Math.max(0, progress))}%`;
    document.documentElement.style.setProperty("--page-progress", `${progress / 100}`);
  }

  motionSections.forEach((section) => {
    const rect = section.getBoundingClientRect();
    const center = rect.top + rect.height / 2;
    const distance = Math.abs(center - viewportH / 2);
    const active = distance < viewportH * 0.68 + rect.height * 0.16;
    const progress = Math.min(1, Math.max(0, (viewportH - rect.top) / (viewportH + rect.height)));
    const depth = Math.max(-1, Math.min(1, (viewportH / 2 - center) / viewportH));
    section.classList.toggle("section-in-view", active);
    section.style.setProperty("--section-progress", progress.toFixed(3));
    section.style.setProperty("--section-depth", depth.toFixed(3));
  });

  $$(".section-watermark").forEach((watermark) => {
    const section = watermark.closest(".portfolio-section");
    if (!section) return;
    const rect = section.getBoundingClientRect();
    const shift = Math.max(-68, Math.min(68, (viewportH / 2 - rect.top) * 0.055));
    watermark.style.setProperty("--watermark-shift", `${shift}px`);
  });

  parallaxItems.forEach((item) => {
    const rect = item.getBoundingClientRect();
    const center = rect.top + rect.height / 2;
    const depth = Math.max(-1, Math.min(1, (viewportH / 2 - center) / viewportH));
    item.style.setProperty("--parallax-y", `${(depth * -22).toFixed(2)}px`);
    item.style.setProperty("--parallax-r", `${(depth * 1.2).toFixed(2)}deg`);
  });

  $$(".reveal:not(.visible)").forEach((element) => {
    const rect = element.getBoundingClientRect();
    if (rect.top < viewportH * 0.9 && rect.bottom > viewportH * 0.05) {
      element.classList.add("visible");
    }
  });
}

let motionTicking = false;
function requestScrollMotion() {
  if (motionTicking) return;
  motionTicking = true;
  requestAnimationFrame(() => {
    updateScrollMotion();
    motionTicking = false;
  });
}

window.addEventListener("scroll", requestScrollMotion, { passive: true });
window.addEventListener("resize", requestScrollMotion);
updateScrollMotion();

const heroCover = $(".hero-cover");

if (heroCover) {
  $(".hero").addEventListener("pointermove", (event) => {
    const rect = heroCover.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width - 0.5) * 10;
    const y = ((event.clientY - rect.top) / rect.height - 0.5) * 10;
    heroCover.style.setProperty("--hero-x", `${x}px`);
    heroCover.style.setProperty("--hero-y", `${y}px`);
  });

  $(".hero").addEventListener("pointerleave", () => {
    heroCover.style.setProperty("--hero-x", "0px");
    heroCover.style.setProperty("--hero-y", "0px");
  });
}

const guideMessages = [
  "Construyo identidad visual para que una marca se reconozca, se recuerde y mantenga coherencia en cada punto de contacto.",
  "Uso IA generativa para investigar, explorar rutas visuales, acelerar conceptos y convertir ideas en sistemas creativos mejor estructurados.",
  "La estrategia digital conecta objetivo, audiencia, tono y contenido para que cada pieza tenga una intención clara.",
  "El copywriting le da voz a la marca: textos más humanos, directos y alineados con la personalidad visual.",
  "Fotografía y video aportan atmósfera, emoción y evidencia visual para que los proyectos se sientan reales.",
  "La organización creativa convierte un proceso complejo en una ruta clara: investigar, ordenar, diseñar, revisar y entregar.",
];

const guideMessage = $("#guide-message");
const guideButtons = $$("[data-guide]");
const guideVoiceButton = $(".guide-voice");
const guideAvatar = $(".guide-avatar");
const canSpeak = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
let guideIndex = 0;
let guideVoice = null;
let isGuideSpeaking = false;
let guideSpeechQueue = [];

function getGuideVoice() {
  if (!canSpeak) return null;
  const voices = window.speechSynthesis.getVoices();
  const spanishVoices = voices.filter((voice) => voice.lang.toLowerCase().startsWith("es"));
  const femaleVoiceNames = [
    "salome",
    "ximena",
    "dalia",
    "sabina",
    "helena",
    "elvira",
    "maria",
    "paulina",
    "paloma",
    "laura",
    "lucia",
    "monica",
    "alba",
    "alejandra",
    "catalina",
    "rosa",
    "camila",
    "valentina",
    "sofia",
  ];
  const maleVoiceNames = ["pablo", "jorge", "carlos", "diego", "miguel", "juan", "mateo", "raul"];
  const premiumHints = ["natural", "neural", "online", "google", "microsoft"];

  const scoreVoice = (voice) => {
    const name = voice.name.toLowerCase();
    const lang = voice.lang.toLowerCase();
    let score = 0;

    if (lang === "es-co") score += 130;
    if (lang.startsWith("es-")) score += 80;
    if (premiumHints.some((hint) => name.includes(hint))) score += 220;
    if (femaleVoiceNames.some((femaleName) => name.includes(femaleName))) score += 170;
    if (name.includes("google")) score += 65;
    if (name.includes("microsoft")) score += 55;
    if (voice.localService === false) score += 35;
    if (maleVoiceNames.some((maleName) => name.includes(maleName))) score -= 180;

    return score;
  };

  return [...spanishVoices].sort((a, b) => scoreVoice(b) - scoreVoice(a))[0] || voices[0] || null;
}

function setGuideSpeaking(active) {
  isGuideSpeaking = active;
  guideAvatar?.classList.toggle("is-speaking", active);
  guideVoiceButton?.classList.toggle("is-speaking", active);
  guideVoiceButton?.setAttribute("aria-pressed", String(active));
  if (guideVoiceButton) {
    guideVoiceButton.lastChild.textContent = active ? " Pausar voz" : " Escuchar a la guía";
  }
}

function speakGuideMessage() {
  if (!canSpeak || !guideMessage) return;
  if (isGuideSpeaking) {
    window.speechSynthesis.cancel();
    guideSpeechQueue = [];
    setGuideSpeaking(false);
    return;
  }

  guideVoice = guideVoice || getGuideVoice();
  guideSpeechQueue = guideMessage.textContent
    .replace(/: /g, ". ")
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter(Boolean);

  const speakNextSentence = () => {
    const sentence = guideSpeechQueue.shift();
    if (!sentence) {
      setGuideSpeaking(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(sentence);
    const voiceName = guideVoice?.name.toLowerCase() || "";
    const isPremiumVoice = /natural|neural|online|google/.test(voiceName);
    utterance.lang = guideVoice?.lang || "es-CO";
    utterance.rate = isPremiumVoice ? 0.96 : 0.84;
    utterance.pitch = isPremiumVoice ? 1.02 : 1.12;
    utterance.volume = 1;
    if (guideVoice) utterance.voice = guideVoice;
    utterance.onend = () => window.setTimeout(speakNextSentence, 120);
    utterance.onerror = () => setGuideSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  window.speechSynthesis.cancel();
  setGuideSpeaking(true);
  speakNextSentence();
}

function setGuideMessage(index) {
  if (!guideMessage) return;
  guideIndex = index;
  guideButtons.forEach((button) => button.classList.toggle("active", Number(button.dataset.guide) === index));
  guideMessage.classList.remove("is-changing");
  requestAnimationFrame(() => {
    guideMessage.classList.add("is-changing");
    guideMessage.textContent = guideMessages[index];
  });
}

guideButtons.forEach((button) => {
  button.addEventListener("click", () => {
    setGuideMessage(Number(button.dataset.guide));
    if (isGuideSpeaking) {
      window.speechSynthesis.cancel();
      guideSpeechQueue = [];
      setGuideSpeaking(false);
      window.setTimeout(speakGuideMessage, 160);
    }
  });
});

guideVoiceButton?.addEventListener("click", speakGuideMessage);

if (canSpeak) {
  window.speechSynthesis.onvoiceschanged = () => {
    guideVoice = getGuideVoice();
  };
} else if (guideVoiceButton) {
  guideVoiceButton.hidden = true;
}

if (guideMessage) {
  setInterval(() => {
    if (isGuideSpeaking) return;
    setGuideMessage((guideIndex + 1) % guideMessages.length);
  }, 4300);
}

$(".menu-toggle").addEventListener("click", () => {
  $(".nav-links").classList.toggle("open");
});

$$(".nav-links a").forEach((link) => {
  link.addEventListener("click", () => $(".nav-links").classList.remove("open"));
});

const methods = {
  sprint: {
    title: "Design Spring",
    intro: "Lo utilizo para avanzar de forma rápida y ordenada en proyectos de marca: entender el reto, definir objetivos, crear soluciones visuales y revisar si la propuesta responde al concepto.",
    subtitle: "Cómo lo aplico",
    text: "Esta metodología me permite estructurar la creación y construcción de marca, el diseño gráfico estratégico y el desarrollo de soluciones visuales funcionales.",
    group: "method-sprint",
    pages: [
      ["assets/pages/page-05.jpg", "Design Spring"],
      ["assets/pages/page-06.jpg", "Cómo aplico Design Spring"],
      ["assets/pages/page-07.jpg", "Mapa de procesos Design Spring"],
      ["assets/pages/page-08.jpg", "Mapa visual Design Spring"],
    ],
  },
  aida: {
    title: "Método AIDA",
    intro: "Lo utilizo para proyectos de marketing digital, campañas y piezas de marca que necesitan guiar al público desde la atención hasta la acción.",
    subtitle: "Cómo lo aplico",
    text: "AIDA estructura el recorrido comunicativo: atención, interés, deseo y acción. Por eso aquí solo aparecen las láminas y mapas relacionados con esta metodología.",
    group: "method-aida",
    pages: [
      ["assets/pages/page-09.jpg", "Metodología AIDA"],
      ["assets/pages/page-10.jpg", "Mapa de proceso AIDA"],
    ],
  },
};

function renderMethod(key) {
  const method = methods[key];
  $("#method-title").textContent = method.title;
  $("#method-intro").textContent = method.intro;
  $("#method-subtitle").textContent = method.subtitle;
  $("#method-text").textContent = method.text;
  const methodView = $("#method-view");
  methodView.classList.toggle("single", method.pages.length === 1);
  methodView.innerHTML = method.pages
    .map(([src, alt]) => `<img src="${src}" alt="${alt}" data-lightbox="${src}" data-lightbox-group="${method.group}" />`)
    .join("");
  refreshLightboxImages();
}

$$("[data-method]").forEach((button) => {
  button.addEventListener("click", () => {
    $$("[data-method]").forEach((item) => item.classList.toggle("active", item === button));
    renderMethod(button.dataset.method);
  });
});

const editorialSpreads = [
  ["assets/pages/page-28.jpg", "assets/pages/page-29.jpg"],
  ["assets/pages/page-30.jpg", "assets/pages/page-31.jpg"],
  ["assets/pages/page-43.jpg", "assets/pages/page-44.jpg"],
];
let editorialIndex = 0;

function renderEditorial() {
  $("#editorial-left").src = editorialSpreads[editorialIndex][0];
  $("#editorial-left").dataset.lightbox = editorialSpreads[editorialIndex][0];
  $("#editorial-right").src = editorialSpreads[editorialIndex][1];
  $("#editorial-right").dataset.lightbox = editorialSpreads[editorialIndex][1];
}

$$("[data-editorial]").forEach((button) => {
  button.addEventListener("click", () => {
    editorialIndex = (editorialIndex + Number(button.dataset.editorial) + editorialSpreads.length) % editorialSpreads.length;
    renderEditorial();
  });
});

const illoStages = [
  ["Bocetos", "Exploración inicial de composición, personaje, forma y narrativa visual.", "assets/pages/page-38.jpg"],
  ["Concepto", "Desarrollo de la idea, tono visual, intención comunicativa y recursos gráficos.", "assets/pages/page-39.jpg"],
  ["Aplicación", "Pruebas de diseño aplicado, mockups y evolución de la pieza hacia un resultado funcional.", "assets/pages/page-41.jpg"],
  ["Resultado final", "Composición terminada con ilustración, dirección creativa y lectura editorial.", "assets/pages/page-43.jpg"],
];

$$("[data-illo]").forEach((button) => {
  button.addEventListener("click", () => {
    const stage = illoStages[Number(button.dataset.illo)];
    $$("[data-illo]").forEach((item) => item.classList.toggle("active", item === button));
    $("#illo-title").textContent = stage[0];
    $("#illo-text").textContent = stage[1];
    $("#illo-image").src = stage[2];
    $("#illo-image").dataset.lightbox = stage[2];
  });
});

$$("[data-photo-filter]").forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.photoFilter;
    $$("[data-photo-filter]").forEach((item) => item.classList.toggle("active", item === button));
    $$("[data-photo-category]").forEach((tile) => {
      tile.classList.toggle("is-hidden", filter !== "all" && tile.dataset.photoCategory !== filter);
    });
  });
});

const projectGalleries = {
  alba: {
    title: "Alba Botero",
    text: "Contenido visual del proyecto de consultoría creativa: brandbook, catálogo, presentación y proceso.",
    group: "alba-project",
    pages: [
      "assets/alba/alba-logo-hero.jpg",
      "assets/alba/brandbook-alba-botero-04.jpg",
      "assets/alba/brandbook-alba-botero-10.jpg",
      "assets/alba/brandbook-alba-botero-17.jpg",
      "assets/alba/catalogo-alba-botero-01.jpg",
      "assets/alba/catalogo-alba-botero-02.jpg",
      "assets/alba/presentacion-alba-botero-01.jpg",
      "assets/alba/proceso-alba-botero-01.jpg",
    ],
  },
  poker: {
    title: "Póker: El Parche al Mundial",
    text: "Campaña académica con estrategia, IA generativa, narrativa y piezas coleccionables.",
    group: "poker-project",
    pages: ["page-20", "page-21", "page-22"],
  },
};

const galleryModal = $("#gallery-modal");
const galleryContent = $("#gallery-content");
const pdfModal = $("#pdf-modal");
const pdfPages = $("#pdf-pages");
const pdfTitle = $("#pdf-title");
const pdfOpenNew = $("#pdf-open-new");

const pdfDocuments = {
  "assets/docs/brandbook-alba-botero.pdf": {
    dir: "assets/alba",
    prefix: "brandbook-alba-botero",
    pages: 17,
    fullOpen: true,
  },
  "assets/docs/catalogo-alba-botero.pdf": {
    dir: "assets/alba",
    prefix: "catalogo-alba-botero",
    pages: 12,
    fullOpen: true,
  },
  "assets/docs/presentacion-alba-botero.pdf": {
    dir: "assets/alba",
    prefix: "presentacion-alba-botero",
    pages: 18,
    fullOpen: true,
  },
  "assets/docs/proceso-alba-botero.pdf": {
    dir: "assets/alba",
    prefix: "proceso-alba-botero",
    pages: 34,
    fullOpen: true,
  },
  "assets/docs/plan-marketing-poker.pdf": {
    dir: "assets/poker",
    prefix: "plan-marketing-poker",
    pages: 5,
    fullOpen: false,
  },
  "assets/docs/manual-marca-poker.pdf": {
    dir: "assets/poker",
    prefix: "manual-marca-poker",
    pages: 5,
    fullOpen: false,
  },
};

function openProjectGallery(key) {
  const gallery = projectGalleries[key];
  galleryContent.innerHTML = `
    <span class="section-kicker">Proyecto destacado</span>
    <h2>${gallery.title}</h2>
    <p>${gallery.text}</p>
    <div class="gallery-pages">
      ${gallery.pages
        .map((page) => {
          const src = page.includes("/") ? page : `assets/pages/${page}.jpg`;
          return `<img src="${src}" alt="${gallery.title}" data-lightbox="${src}" data-lightbox-group="${gallery.group}">`;
        })
        .join("")}
    </div>
  `;
  galleryModal.classList.add("open");
  galleryModal.setAttribute("aria-hidden", "false");
  refreshLightboxImages();
}

$$("[data-gallery]").forEach((button) => {
  button.addEventListener("click", () => openProjectGallery(button.dataset.gallery));
});

$("[data-close-gallery]").addEventListener("click", () => {
  galleryModal.classList.remove("open");
  galleryModal.setAttribute("aria-hidden", "true");
});

galleryModal.addEventListener("click", (event) => {
  if (event.target === galleryModal) $("[data-close-gallery]").click();
});

function openPdf(src, title) {
  const documentInfo = pdfDocuments[src];
  pdfTitle.textContent = title || "Documento";
  if (documentInfo?.fullOpen) {
    pdfOpenNew.href = src;
    pdfOpenNew.textContent = "Abrir en pestaña";
  } else {
    pdfOpenNew.href = "#contacto";
    pdfOpenNew.textContent = "Ver más";
  }
  pdfPages.innerHTML = documentInfo
    ? Array.from({ length: documentInfo.pages }, (_, index) => {
        const pageNumber = String(index + 1).padStart(2, "0");
        return `<img src="${documentInfo.dir}/${documentInfo.prefix}-${pageNumber}.jpg" alt="${title || "Documento"} página ${index + 1}" loading="lazy">`;
      }).join("") +
      (!documentInfo.fullOpen
        ? `<div class="pdf-preview-note">Esta es una vista previa del proyecto. Si quieres ver el documento completo, contáctame.<br><a href="#contacto" data-close-to-contact>Contactarme</a></div>`
        : "")
    : `<p>No se pudo cargar la vista previa. Usa el botón Abrir en pestaña.</p>`;
  pdfModal.classList.add("open");
  pdfModal.setAttribute("aria-hidden", "false");
  pdfPages.scrollTop = 0;
}

function closePdf() {
  pdfModal.classList.remove("open");
  pdfModal.setAttribute("aria-hidden", "true");
  pdfPages.innerHTML = "";
}

$$(".document-card").forEach((card) => {
  card.addEventListener("click", () => {
    openPdf(card.dataset.pdf, card.dataset.pdfTitle);
  });
});

$$(".document-card button").forEach((button) => {
  button.addEventListener("click", (event) => {
    event.stopPropagation();
    openPdf(button.dataset.pdf, button.dataset.pdfTitle);
  });
});

$("[data-close-pdf]").addEventListener("click", closePdf);

pdfModal.addEventListener("click", (event) => {
  if (event.target === pdfOpenNew && pdfOpenNew.getAttribute("href") === "#contacto") {
    closePdf();
    return;
  }
  if (event.target.closest("[data-close-to-contact]")) {
    closePdf();
    return;
  }
  if (event.target === pdfModal) closePdf();
});

const lightbox = $("#lightbox");
const lightboxImage = $("#lightbox-image");
let lightboxImages = [];
let currentImageIndex = 0;

function normalizeSrc(src) {
  return src.replace(`${location.origin}/`, "");
}

function refreshLightboxImages(group) {
  const selector = group ? `[data-lightbox-group="${group}"]` : "[data-lightbox]";
  lightboxImages = [...new Set($$(selector).map((element) => normalizeSrc(element.dataset.lightbox || element.src)))];
}

function openLightbox(src, group) {
  refreshLightboxImages(group);
  const normalized = normalizeSrc(src);
  currentImageIndex = Math.max(0, lightboxImages.indexOf(normalized));
  lightboxImage.src = lightboxImages[currentImageIndex];
  lightboxImage.classList.remove("zoomed");
  lightbox.classList.add("open");
  lightbox.setAttribute("aria-hidden", "false");
}

function closeLightbox() {
  lightbox.classList.remove("open");
  lightbox.setAttribute("aria-hidden", "true");
}

document.addEventListener("click", (event) => {
  const target = event.target.closest("[data-lightbox]");
  if (target) openLightbox(target.dataset.lightbox || target.src, target.dataset.lightboxGroup);
});

function moveLightbox(direction) {
  currentImageIndex = (currentImageIndex + direction + lightboxImages.length) % lightboxImages.length;
  lightboxImage.src = lightboxImages[currentImageIndex];
  lightboxImage.classList.remove("zoomed");
}

$("[data-close-lightbox]").addEventListener("click", closeLightbox);
$(".light-prev").addEventListener("click", () => moveLightbox(-1));
$(".light-next").addEventListener("click", () => moveLightbox(1));
lightboxImage.addEventListener("click", () => lightboxImage.classList.toggle("zoomed"));

lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) closeLightbox();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeLightbox();
    $("[data-close-gallery]").click();
    closePdf();
  }
  if (lightbox.classList.contains("open") && event.key === "ArrowLeft") moveLightbox(-1);
  if (lightbox.classList.contains("open") && event.key === "ArrowRight") moveLightbox(1);
});

refreshLightboxImages();
