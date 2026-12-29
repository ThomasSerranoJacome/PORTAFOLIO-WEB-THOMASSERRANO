'use strict';

document.querySelector('#year').textContent = String(new Date().getFullYear());

const portrait = document.querySelector('.portrait');
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
let portraitBounds;
portrait.addEventListener('pointerenter', () => { portraitBounds = portrait.getBoundingClientRect(); });
portrait.addEventListener('pointermove', (event) => {
  if (!finePointer.matches || !portraitBounds) return;
  const positionX = (event.clientX - portraitBounds.left) / portraitBounds.width - .5;
  const positionY = (event.clientY - portraitBounds.top) / portraitBounds.height - .5;
  portrait.style.setProperty('--portrait-x', `${-positionY * 6}deg`);
  portrait.style.setProperty('--portrait-y', `${positionX * 6}deg`);
});
portrait.addEventListener('pointerleave', () => {
  portrait.style.removeProperty('--portrait-x');
  portrait.style.removeProperty('--portrait-y');
});

{
  const artifact = document.querySelector('#hero-artifact');
  const control = artifact.querySelector('button');
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const syncMotionControl = () => { control.hidden = prefersReduced.matches; };
  syncMotionControl();
  prefersReduced.addEventListener('change', syncMotionControl);

  control.addEventListener('click', () => {
    const paused = artifact.toggleAttribute('data-paused');
    const label = paused ? 'Reanudar figura 3D' : 'Pausar figura 3D';
    control.setAttribute('aria-label', label);
    control.title = label;
    control.querySelector('span').textContent = paused ? '▶' : 'Ⅱ';
  });

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      artifact.toggleAttribute('data-offscreen', !entry.isIntersecting);
    });
    observer.observe(artifact);
  }
  artifact.setAttribute('data-motion-ready', '');
}

if ('IntersectionObserver' in window) {
  const timeline = document.querySelector('.education-timeline');
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    timeline.setAttribute('data-revealed', '');
    observer.disconnect();
  }, { threshold: .3 });
  timeline.setAttribute('data-motion-ready', '');
  observer.observe(timeline);
}

{
  const header = document.querySelector('.site-header');
  const navigation = [...header.querySelectorAll('nav a, .header-contact')];
  const sections = navigation.map((link) => document.getElementById(link.hash.slice(1)));
  const profile = document.querySelector('.profile-runway');
  const deck = profile.querySelector('.profile-deck');
  const workbench = profile.querySelector('.workbench');
  const lightSwitch = profile.querySelector('.workbench-light');
  const steps = [...profile.querySelectorAll('.profile-stage')];
  const picker = profile.querySelector('.profile-picker');
  const buttons = [...picker.querySelectorAll('button')];
  const pinned = window.matchMedia('(min-width: 48rem) and (min-height: 43rem) and (prefers-reduced-motion: no-preference)');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let currentSection;
  let currentStep;
  let pickedAtPhase;
  let sceneAnimation;
  let framePending = false;

  lightSwitch.hidden = false;
  lightSwitch.addEventListener('click', () => {
    const warm = workbench.dataset.light !== 'warm';
    workbench.dataset.light = warm ? 'warm' : 'cool';
    lightSwitch.setAttribute('aria-pressed', String(warm));
  });

  function scrollPhase() {
    const travel = profile.clientHeight - deck.offsetHeight;
    if (!pinned.matches || travel <= 0) return 0;
    const distance = deck.getBoundingClientRect().top - profile.getBoundingClientRect().top;
    return Math.max(0, Math.min(steps.length - 1, Math.floor(distance / travel * steps.length)));
  }

  function selectStep(index, animate = true) {
    if (currentStep === index) return;
    const direction = index > currentStep ? 1 : -1;
    const focusWasInside = steps[currentStep]?.contains(document.activeElement);
    currentStep = index;
    steps.forEach((step, stepIndex) => {
      const active = index === stepIndex;
      step.toggleAttribute('data-current', active);
      step.inert = !active;
      buttons[stepIndex].setAttribute('aria-pressed', String(active));
    });
    if (focusWasInside) buttons[index].focus({ preventScroll: true });

    const box = workbench.getBoundingClientRect();
    const visible = box.top < window.innerHeight && box.bottom > 0;
    if (!animate || !visible || reduceMotion.matches || typeof workbench.animate !== 'function') {
      sceneAnimation?.cancel();
      workbench.dataset.stage = String(index);
      return;
    }

    const style = getComputedStyle(workbench);
    const currentPose = { transform: style.transform, opacity: style.opacity };
    sceneAnimation?.cancel();
    const outgoing = workbench.animate([
      currentPose,
      { transform: `translateX(${direction * -39}%) rotateY(${direction * -38}deg) scale(.83)`, opacity: 0 }
    ], { duration: 195, easing: 'ease-in', fill: 'forwards' });
    sceneAnimation = outgoing;
    outgoing.onfinish = () => {
      if (sceneAnimation !== outgoing) return;
      workbench.dataset.stage = String(index);
      outgoing.cancel();
      sceneAnimation = workbench.animate([
        { transform: `translateX(${direction * 44}%) rotateY(${direction * 36}deg) scale(.86)`, opacity: 0 },
        { transform: 'none', opacity: 1 }
      ], { duration: 420, easing: 'cubic-bezier(.16, .78, .28, 1)' });
    };
  }

  function updateReadingPosition() {
    framePending = false;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const progress = maxScroll > 0 ? Math.max(0, Math.min(1, window.scrollY / maxScroll)) : 0;
    const headerEdge = header.getBoundingClientRect().bottom;
    const sectionIndex = progress >= .999
      ? sections.length - 1
      : sections.findLastIndex((section) => section.getBoundingClientRect().top <= headerEdge + 44);
    header.style.setProperty('--reading-progress', progress.toFixed(4));
    if (sectionIndex !== currentSection) {
      currentSection = sectionIndex;
      navigation.forEach((link, index) => {
        if (index === sectionIndex) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }
    if (pinned.matches) {
      const next = scrollPhase();
      if (pickedAtPhase !== next) {
        pickedAtPhase = undefined;
        selectStep(next);
      }
    }
  }

  function scheduleReadingUpdate() {
    if (framePending) return;
    framePending = true;
    window.requestAnimationFrame(updateReadingPosition);
  }

  window.addEventListener('scroll', scheduleReadingUpdate, { passive: true });
  window.addEventListener('resize', scheduleReadingUpdate);
  window.addEventListener('pageshow', scheduleReadingUpdate);

  function openProfileLink() {
    const linkStep = steps.findIndex((step) => '#' + step.id === location.hash);
    if (linkStep < 0) return;
    profile.scrollIntoView({ behavior: 'instant' });
    pickedAtPhase = scrollPhase();
    selectStep(linkStep, false);
  }

  buttons.forEach((button, index) => button.addEventListener('click', () => {
    pickedAtPhase = scrollPhase();
    selectStep(index);
  }));
  picker.addEventListener('keydown', (event) => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    const button = event.target.closest('button');
    if (!button) return;
    const next = (buttons.indexOf(button) + (event.key === 'ArrowRight' ? 1 : buttons.length - 1)) % buttons.length;
    event.preventDefault();
    buttons[next].click();
    buttons[next].focus({ preventScroll: true });
  });
  pinned.addEventListener('change', () => { pickedAtPhase = scrollPhase(); });
  window.addEventListener('hashchange', openProfileLink);
  selectStep(0, false);
  picker.hidden = false;
  profile.setAttribute('data-interactive', '');
  openProfileLink();
  scheduleReadingUpdate();
}

function revealLinkedSection() {
  const anchor = location.hash.slice(1);
  if (!anchor) return;
  const target = document.getElementById(anchor);
  let section = target?.closest('details');
  if (!section) return;
  while (section) {
    section.open = true;
    section = section.parentElement.closest('details');
  }
  target.scrollIntoView();
}

window.addEventListener('hashchange', revealLinkedSection);
revealLinkedSection();

{
  const contact = document.querySelector('#contacto');
  const form = contact.querySelector('form');
  const subject = contact.querySelector('#contactSubject');
  const messageField = contact.querySelector('#contactMessage');
  const draftLink = contact.querySelector('#contactDraft');
  const status = contact.querySelector('#contactStatus');
  const emailLink = contact.querySelector('.contact-email');
  const copyButton = contact.querySelector('.copy-address');
  const copyStatus = contact.querySelector('#contactCopyStatus');
  const topics = {
    contratar: { subject: 'Proyecto de software', prompt: '¿Qué tienes en mente para el proyecto?' },
    colaborar: { subject: 'Propuesta de colaboración', prompt: '¿En qué te gustaría que trabajemos juntos?' },
    consulta: { subject: 'Consulta desde el portafolio', prompt: '¿Qué te gustaría preguntar?' }
  };

  function invalidateDraft() {
    draftLink.hidden = true;
    status.textContent = '';
  }

  contact.querySelector('.contact-topics').addEventListener('change', (event) => {
    const topic = topics[event.target.value];
    contact.dataset.topic = event.target.value;
    subject.textContent = topic.subject;
    messageField.placeholder = topic.prompt;
    invalidateDraft();
  });
  form.addEventListener('input', invalidateDraft);
  form.querySelector('button[type="submit"]').disabled = false;
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const fields = new FormData(form);
    const name = fields.get('nombre').trim();
    const email = fields.get('correo').trim();
    const message = fields.get('mensaje').trim();
    if (!name || !email || !message) {
      status.textContent = 'Completa los tres campos antes de continuar.';
      return;
    }
    const body = `Hola Thomas,\n\n${message}\n\n${name}\n${email}`;
    draftLink.href = emailLink.href + '?subject=' +
      encodeURIComponent(topics[fields.get('motivo')].subject) + '&body=' + encodeURIComponent(body);
    draftLink.hidden = false;
    status.textContent = 'Borrador listo.';
    draftLink.focus({ preventScroll: true });
  });

  if (navigator.clipboard?.writeText) {
    copyButton.hidden = false;
    copyButton.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(emailLink.textContent.trim());
        copyStatus.textContent = 'Correo copiado.';
      } catch {
        copyStatus.textContent = 'Puedes seleccionar y copiar la dirección.';
      }
    });
  }
}


// TSJ Arcade / Bug Hunt — intentionally simple, accessible vanilla JavaScript.
const COLS = 9;
const ROWS = 7;
const WIN_SCORE = 5;
const gameBoard = document.querySelector('#gameBoard');
const gameOverlay = document.querySelector('#gameOverlay');
const scoreValue = document.querySelector('#scoreValue');
const livesValue = document.querySelector('#livesValue');
const startButton = document.querySelector('#startGame');
const arcade = document.querySelector('#arcade');
const gameMessage = document.querySelector('#gameMessage');
const directions = { ArrowUp:[0,-1], ArrowDown:[0,1], ArrowLeft:[-1,0], ArrowRight:[1,0], w:[0,-1], s:[0,1], a:[-1,0], d:[1,0] };
let game = null;

function id(pos) { return pos.y * COLS + pos.x; }
function equal(a, b) { return a.x === b.x && a.y === b.y; }
function randomFree(used) {
  const free = [];
  for (let y=0; y<ROWS; y++) for (let x=0; x<COLS; x++) {
    const pos = {x,y};
    if (!used.some(other => equal(pos, other))) free.push(pos);
  }
  return free[Math.floor(Math.random() * free.length)];
}
function renderGame() {
  const tiles = Array.from({length:ROWS * COLS}, () => '<div class="cell" aria-hidden="true"></div>');
  if (game) {
    game.bugs.forEach(bug => {tiles[id(bug)] = '<div class="cell bug" aria-hidden="true">✕</div>';});
    if (game.idea) tiles[id(game.idea)] = '<div class="cell idea" aria-hidden="true">✦</div>';
    tiles[id(game.player)] = '<div class="cell player" aria-hidden="true">&lt;/&gt;</div>';
    scoreValue.textContent = `${game.score}/${WIN_SCORE}`;
    livesValue.textContent = '♥'.repeat(game.lives) + '♡'.repeat(3-game.lives);
    gameBoard.setAttribute('aria-label', `Bug Hunt: ${game.score} de ${WIN_SCORE} ideas, ${game.lives} vidas. Personaje en columna ${game.player.x+1}, fila ${game.player.y+1}`);
  }
  gameBoard.innerHTML = tiles.join('');
}
function startGame() {
  game = { player: {x:0,y:3}, bugs: [], idea:null, score:0, lives:3, active:true, moves:0 };
  const occupied = [game.player];
  for(let i=0;i<7;i++) { const bug = randomFree(occupied); game.bugs.push(bug); occupied.push(bug); }
  game.idea = randomFree(occupied);
  gameOverlay.hidden = true;
  gameMessage.textContent = '¡En marcha! Recoge los destellos ✦ y esquiva los bugs ✕.';
  startButton.textContent = 'Reiniciar juego';
  renderGame();
  gameBoard.focus({ preventScroll: true });
}
function endGame(won) {
  game.active = false;
  gameOverlay.hidden = false;
  gameOverlay.textContent = won ? '¡Ganaste!' : 'Fin de la partida';
  gameMessage.textContent = won ? '¡Excelente! Has recogido las 5 ideas. 🏆' : 'Perdiste tus 3 vidas. ¡Puedes intentarlo otra vez!';
  renderGame();
}
function moveGame(dx, dy) {
  if (!game || !game.active) return;
  const next = {x:Math.max(0,Math.min(COLS-1,game.player.x+dx)), y:Math.max(0,Math.min(ROWS-1,game.player.y+dy))};
  if (equal(next,game.player)) return;
  game.player=next;
  game.moves++;
  if (game.bugs.some(bug=>equal(bug,next))) {
    game.lives--;
    if (game.lives <= 0) {endGame(false);return;}
    gameMessage.textContent=`¡Uy, un bug! Te quedan ${game.lives} vidas.`;
    game.player={x:0,y:3};
  } else if (game.idea && equal(next,game.idea)) {
    game.score++;
    if(game.score === WIN_SCORE){endGame(true);return;}
    game.idea=randomFree([game.player,...game.bugs]);
    gameMessage.textContent=`¡Idea capturada! ${WIN_SCORE - game.score} para ganar.`;
  }
  renderGame();
}
startButton.disabled = false;
startButton.addEventListener('click', startGame);
document.addEventListener('keydown',event => {
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
  const step = directions[key];
  if (!step || !game?.active || !arcade.open || !arcade.contains(event.target)) return;
  if (event.altKey || event.ctrlKey || event.metaKey || ['INPUT','TEXTAREA','SELECT'].includes(document.activeElement.tagName)) return;
  event.preventDefault();
  moveGame(...step);
});
document.querySelectorAll('[data-direction]').forEach((button) => {
  button.disabled = false;
  button.addEventListener('click', () => {
    const { direction } = button.dataset;
    const code = 'Arrow' + direction[0].toUpperCase() + direction.slice(1);
    moveGame(...directions[code]);
  });
});
renderGame();

// TSJ TERMINAL — Comandos reales sin eval, sin API y sin dependencias.
(() => {
  const form = document.querySelector('#terminalForm');
  const field = document.querySelector('#terminalInput');
  const log = document.querySelector('#terminalLog');
  const section = document.querySelector('#terminal');
  if (!form || !field || !log || !section) return;

  const tones = section.querySelector('.terminal-tones');
  const toneButtons = [...tones.querySelectorAll('button')];
  tones.hidden = false;
  toneButtons.forEach((button) => button.addEventListener('click', () => {
    section.dataset.tone = button.dataset.tone;
    toneButtons.forEach((choice) => choice.setAttribute('aria-pressed', String(choice === button)));
  }));

  const commands = {
    ayuda: { message: 'Comandos disponibles:\nquien · proyectos · campus · stack · arcade · contacto · github · sorpresa · limpiar' },
    quien: { message: 'Soy Thomas Serrano Jácome. Estudio desarrollo de software en Campuslands y me gusta construir soluciones web, trabajar con datos y seguir aprendiendo.', href: '#sobre-mi', link: 'CONOCER MI PERFIL ↗' },
    proyectos: { message: 'Mis proyectos destacados: Campus Pulse (hackatón), Acme School, Cola Virtual y MatchUp.', href: '#proyectos', link: 'EXPLORAR PROYECTOS ↗' },
    campus: { message: 'CAMPUS PULSE / HACKATÓN\nAplicación en equipo: mapa de espacios, reservas, recursos, incidencias y herramientas de IA. Mi rol: datos oficiales y pruebas de datos y fechas. El repositorio del equipo es privado.', href: '#campus-pulse', link: 'VER CAMPUS PULSE ↗' },
    stack: { message: 'Tecnologías: Java, JavaScript, Python, SQL, HTML/CSS, APIs REST. Estoy aprendiendo Spring Boot y desarrollo backend.', href: '#habilidades', link: 'VER HABILIDADES ↗' },
    arcade: { message: 'Desafío desbloqueado: Bug Hunt. Atrapa cinco ideas y esquiva los bugs. Se juega con WASD, flechas o controles táctiles.', href: '#arcade', link: 'IR A BUG HUNT ↗' },
    contacto: { message: '¿Tienes un proyecto? Escríbeme a thomasserranojacome@gmail.com.', href: 'mailto:thomasserranojacome@gmail.com?subject=Proyecto%20desde%20TSJ%20Terminal', link: 'ENVIAR CORREO ↗' },
    github: { message: 'Mis repositorios y proyectos de aprendizaje están en GitHub.', href: 'https://github.com/ThomasSerranoJacome', link: 'ABRIR GITHUB ↗' },
    sorpresa: { message: '      [ TSJ / LEVEL UNLOCKED ]\n      BUILD  →  TEST  →  SHIP\n      ¡Encontraste el comando secreto!\n      Curiosidad + constancia = progreso.', href: '#arcade', link: 'DESBLOQUEAR EL ARCADE ↗' }
  };

  function addEntry(command, response, isError = false) {
    const entry = document.createElement('div');
    entry.className = 'terminal-entry' + (isError ? ' terminal-error' : '');
    const echo = document.createElement('p');
    echo.className = 'terminal-echo';
    echo.textContent = 'visitor@tsj:~$ ' + command;
    const answer = document.createElement('p');
    answer.className = 'terminal-answer';
    answer.textContent = response.message;
    entry.append(echo, answer);
    if (response.href) {
      const link = document.createElement('a');
      link.href = response.href;
      link.className = 'terminal-action';
      link.textContent = response.link;
      if (response.href.startsWith('https://')) {
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
      }
      entry.append(link);
    }
    log.append(entry);
    const entries = log.querySelectorAll('.terminal-entry');
    if (entries.length > 8) entries[0].remove();
    log.scrollTop = log.scrollHeight;
  }

  function runCommand(raw) {
    const command = raw.trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/^\/+/, '');
    if (!command) return;
    field.value = '';
    if (command === 'limpiar' || command === 'clear') {
      log.replaceChildren();
      addEntry(command, { message: 'Pantalla limpia. Escribe ayuda para ver los comandos.' });
      return;
    }
    const key = command === 'help' ? 'ayuda' : command === 'quien-soy' || command === 'about' ? 'quien' : command === 'skills' ? 'stack' : command === '?' ? 'sorpresa' : command;
    const response = Object.hasOwn(commands, key) ? commands[key] : null;
    if (response) addEntry(command, response);
    else addEntry(command, { message: 'Comando no reconocido. Prueba con ayuda, proyectos, stack o contacto.' }, true);
  }

  form.querySelector('button').disabled = false;
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    runCommand(field.value);
  });
  document.querySelectorAll('[data-terminal-command]').forEach((button) => {
    button.disabled = false;
    button.addEventListener('click', () => {
      runCommand(button.dataset.terminalCommand);
      if (window.matchMedia('(hover: hover)').matches) field.focus({ preventScroll: true });
    });
  });
  document.addEventListener('keydown', (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      section.scrollIntoView({ block: 'center' });
      field.focus({ preventScroll: true });
    }
    if (event.key === 'Escape' && document.activeElement === field) field.blur();
  });
})();
