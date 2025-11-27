
function createStars(containerId, count, sizeMin, sizeMax, speed) {
  const container = document.getElementById(containerId);

  for (let i = 0; i < count; i++) {
    const star = document.createElement('div');
    const size = Math.random() * (sizeMax - sizeMin) + sizeMin;
    star.style.width = `${size}px`;
    star.style.height = `${size}px`;
    star.style.left = `${Math.random() * window.innerWidth}px`;
    star.style.top = `${Math.random() * window.innerHeight}px`;
    // Vitesse réaliste entre 0.2 et 1 px par frame
    star.dataset.speed = (Math.random() * 0.8 + 0.2) * (speed / 100);
    container.appendChild(star);
  }

  function animate() {
    const stars = container.children;
    for (let star of stars) {
      let top = parseFloat(star.style.top);
      top -= star.dataset.speed;
      if (top < -10) {
        top = window.innerHeight + 10;
        star.style.left = `${Math.random() * window.innerWidth}px`;
      }
      star.style.top = `${top}px`;
    }
    requestAnimationFrame(animate);
  }

  animate();
}

/**
 * ASCII ripple animation instance for an <a> element
 */
function createASCIIShift(el, opts = {}) {
  // State variables
  let origTxt = el.textContent;
  let origChars = origTxt.split("");
  let isAnim = false;
  let cursorPos = 0;
  let waves = [];
  let animId = null;
  let isHover = false;
  let origW = null;

  // options
  const cfg = {
    dur: 600,
    chars: '.,·-─~+:;=*π""┐┌┘┴┬╗╔╝╚╬╠╣╩╦║░▒▓█▄▀▌▐■!?&#$@0123456789*',
    preserveSpaces: true,
    spread: 0.3,
    ...opts
  };

  // update cursor position based on mouse
  const updateCursorPos = (e) => {
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const len = origTxt.length;
    const pos = Math.round((x / rect.width) * len);
    cursorPos = Math.max(0, Math.min(pos, len - 1));
  };

  // start a wave at current cursor pos
  const startWave = () => {
    waves.push({
      startPos: cursorPos,
      startTime: Date.now(),
      id: Math.random()
    });
    if (!isAnim) start();
  };

  // clean up expired waves
  const cleanupWaves = (t) => {
    waves = waves.filter((w) => t - w.startTime < cfg.dur);
  };

  // calculate wave effect on a character
  const calcWaveEffect = (charIdx, t) => {
    let shouldAnim = false;
    let resultChar = origChars[charIdx];
    for (const w of waves) {
      const age = t - w.startTime;
      const prog = Math.min(age / cfg.dur, 1);
      const dist = Math.abs(charIdx - w.startPos);
      const maxDist = Math.max(w.startPos, origChars.length - w.startPos - 1);
      const rad = (prog * (maxDist + 5)) / cfg.spread;
      if (dist <= rad) {
        shouldAnim = true;
        const intens = Math.max(0, rad - dist);
        if (intens <= 3 && intens > 0) {
          const idx = (dist * 3 + Math.floor(age / 40)) % cfg.chars.length;
          resultChar = cfg.chars[idx];
        }
      }
    }
    return { shouldAnim, char: resultChar };
  };

  // generate scrambled text
  const genScrambledTxt = (t) =>
    origChars
      .map((char, i) => {
        if (cfg.preserveSpaces && char === " ") return " ";
        const res = calcWaveEffect(i, t);
        return res.shouldAnim ? res.char : char;
      })
      .join("");

  // stop animation
  const stop = () => {
    el.textContent = origTxt;
    el.classList.remove("as");
    if (origW !== null) {
      el.style.width = "";
      origW = null;
    }
    isAnim = false;
  };

  // start animation loop
  const start = () => {
    if (isAnim) return;
    if (origW === null) {
      origW = el.getBoundingClientRect().width;
      el.style.width = `${origW}px`;
    }
    isAnim = true;
    el.classList.add("as");

    const animate = () => {
      const t = Date.now();
      cleanupWaves(t);
      if (waves.length === 0) {
        stop();
        return;
      }
      el.textContent = genScrambledTxt(t);
      animId = requestAnimationFrame(animate);
    };
    animId = requestAnimationFrame(animate);
  };

  // event handlers
  const handleEnter = (e) => {
    isHover = true;
    updateCursorPos(e);
    startWave();
  };
  const handleMove = (e) => {
    if (!isHover) return;
    const old = cursorPos;
    updateCursorPos(e);
    if (cursorPos !== old) startWave();
  };
  const handleLeave = () => {
    isHover = false;
  };

  // initialize listeners
  const init = () => {
    el.addEventListener("mouseenter", handleEnter);
    el.addEventListener("mousemove", handleMove);
    el.addEventListener("mouseleave", handleLeave);
  };

  // reset animation
  const resetToOrig = () => {
    waves = [];
    if (animId) {
      cancelAnimationFrame(animId);
      animId = null;
    }
    if (origW !== null) {
      el.style.width = "";
      origW = null;
    }
    stop();
  };

  // update text content
  const updateTxt = (newTxt) => {
    origTxt = newTxt;
    origChars = newTxt.split("");
    if (!isAnim) el.textContent = newTxt;
  };

  // destroy instance
  const destroy = () => {
    resetToOrig();
    el.removeEventListener("mouseenter", handleEnter);
    el.removeEventListener("mousemove", handleMove);
    el.removeEventListener("mouseleave", handleLeave);
  };

  init();
  return { updateTxt, resetToOrig, destroy };
}

/**
 * Initialize ASCII ripple on all <a> elements
 */
function initASCIIShift() {
  const links = document.querySelectorAll("a");
  links.forEach((link) => {
    if (!link.textContent.trim()) return;
    createASCIIShift(link, { dur: 1000, spread: 1 });
  });
}



const items = document.querySelectorAll(".timeline li");
const timeline = document.querySelector(".timeline");
let currentIndex = 0;
let isScrolling = false;

function smoothScrollTo(element, duration = 900) {
  const target =
    element.getBoundingClientRect().top +
    window.scrollY -
    (window.innerHeight / 2 - element.offsetHeight / 2);

  const start = window.scrollY;
  const distance = target - start;
  const startTime = performance.now();

  function animation(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);

    // easeOutQuad → ralentit à la fin
    const ease = 1 - Math.pow(1 - progress, 2);

    window.scrollTo(0, start + distance * ease);

    if (elapsed < duration) {
      requestAnimationFrame(animation);
    }
  }

  requestAnimationFrame(animation);
}

function showNextItem() {
  if (currentIndex < items.length) {
    // Affiche la ligne si c’est le premier scroll
    timeline.classList.add("show-line");

    // Affiche l’item courant
    items[currentIndex].classList.add("active");

    // Scroll vers le prochain item
    smoothScrollTo(items[currentIndex], 100);

    currentIndex++;
  }
}

// Détecte le scroll de la souris
window.addEventListener("wheel", (e) => {
  if (isScrolling) return; // bloque les scroll rapides
  isScrolling = true;

  if (e.deltaY > 0) {
    showNextItem(); // scroll vers le bas
  }

  setTimeout(() => {
    isScrolling = false;
  }, 400); // temps de “cooldown” pour éviter plusieurs items par scroll
});

(function () {
  "use strict";

  // define variables
  var items = document.querySelectorAll(".timeline li");

  // check if an element is in viewport
  // http://stackoverflow.com/questions/123999/how-to-tell-if-a-dom-element-is-visible-in-the-current-viewport
 function isElementInViewport(el) {
  const rect = el.getBoundingClientRect();
  return rect.top < window.innerHeight && rect.bottom > 0;
}

  function callbackFunc() {
  const items = document.querySelectorAll(".timeline li");
  items.forEach(item => {
    if (isElementInViewport(item)) {
      item.classList.add("in-view");
    }
  });
}


  // listen for events
  window.addEventListener("load", callbackFunc);
  window.addEventListener("resize", callbackFunc);
  window.addEventListener("scroll", callbackFunc);
  window.addEventListener('scroll', function showTimelineOnce() {
  const timeline = document.querySelector('.timeline');
  if (window.scrollY > 50) {
    timeline.classList.add('visible');
    // Retire l'écouteur après le premier scroll
    window.removeEventListener('scroll', showTimelineOnce);
  }
});
})();

// lancer l'effet
initASCIIShift();
// Crée les étoiles avec densité réaliste
createStars('stars', 50, 1, 2, 50);
createStars('stars2', 35, 2, 3, 80);
createStars('stars3', 20, 3, 4, 120);
