'use strict';

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function revealChange(element) {
  if (reduceMotion.matches || typeof element.animate !== 'function') return;
  element.animate([
    { opacity: .35, transform: 'translateY(6px)' },
    { opacity: 1, transform: 'translateY(0)' }
  ], { duration: 240, easing: 'ease-out' });
}

// Project tabs enhance the four visible articles when JavaScript is available.
{
  const tabList = document.querySelector('#project-tabs');
  const tabs = [...tabList.querySelectorAll('[role="tab"]')];
  const panels = tabs.map((tab) => document.getElementById(tab.getAttribute('aria-controls')));
  let active = -1;

  function activateProject(index, animate = true) {
    if (index === active) return;
    active = index;
    tabs.forEach((tab, position) => {
      const selected = position === index;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      panels[position].hidden = !selected;
    });
    const panel = panels[index];
    if (animate && !reduceMotion.matches && typeof panel.animate === 'function') {
      panel.animate([
        { opacity: .5, transform: 'translateY(18px) scale(.98)', clipPath: 'inset(0 0 28% 0)' },
        { opacity: 1, transform: 'translateY(0) scale(1)', clipPath: 'inset(0)' }
      ], { duration: 430, easing: 'cubic-bezier(.2, .8, .25, 1)' });
      revealChange(tabs[index].querySelector('.project-cover > *'));
    }
  }

  function openLinkedProject(animate) {
    const index = panels.findIndex((panel) => '#' + panel.id === location.hash);
    if (index < 0) return;
    activateProject(index, animate);
    panels[index].scrollIntoView({ behavior: 'instant' });
  }

  panels.forEach((panel, index) => {
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', tabs[index].id);
    panel.tabIndex = 0;
  });
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activateProject(index));
    tab.addEventListener('keydown', (event) => {
      const columns = window.matchMedia('(max-width: 42rem)').matches ? 2 : tabs.length;
      let target;
      switch (event.key) {
        case 'ArrowLeft': target = (index - 1 + tabs.length) % tabs.length; break;
        case 'ArrowRight': target = (index + 1) % tabs.length; break;
        case 'ArrowUp': if (columns === tabs.length) return; target = (index - columns + tabs.length) % tabs.length; break;
        case 'ArrowDown': if (columns === tabs.length) return; target = (index + columns) % tabs.length; break;
        case 'Home': target = 0; break;
        case 'End': target = tabs.length - 1; break;
        default: return;
      }
      event.preventDefault();
      activateProject(target);
      tabs[target].focus();
    });
  });
  window.addEventListener('hashchange', () => openLinkedProject(true));
  activateProject(0, false);
  openLinkedProject(false);
  tabList.hidden = false;

  if (!reduceMotion.matches && 'IntersectionObserver' in window && typeof tabs[0].animate === 'function') {
    const revealGallery = new IntersectionObserver((entries, observer) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      if (reduceMotion.matches) return;
      tabs.forEach((tab, index) => tab.animate([
        { opacity: .6, transform: 'translateY(10px)' },
        { opacity: 1, transform: 'translateY(0)' }
      ], { delay: index * 45, duration: 220, easing: 'ease-out', fill: 'backwards' }));
    }, { threshold: .16 });
    revealGallery.observe(tabList);
  }

  const tiltAllowed = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  tabs.forEach((tab) => {
    let bounds;
    tab.addEventListener('pointerenter', () => { bounds = tab.getBoundingClientRect(); });
    tab.addEventListener('pointermove', (event) => {
      if (!tiltAllowed.matches || !bounds) return;
      const x = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
      const y = Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height));
      tab.style.setProperty('--card-rx', `${(0.5 - y) * 22}deg`);
      tab.style.setProperty('--card-ry', `${(x - 0.5) * 22}deg`);
      tab.style.setProperty('--glint-x', `${x * 100}%`);
      tab.style.setProperty('--glint-y', `${y * 100}%`);
      tab.style.setProperty('--art-x', `${(x - 0.5) * 14}px`);
      tab.style.setProperty('--art-y', `${(y - 0.5) * 12 - 3}px`);
    }, { passive: true });
    tab.addEventListener('pointerleave', () => {
      for (const variable of ['--card-rx', '--card-ry', '--glint-x', '--glint-y', '--art-x', '--art-y']) {
        tab.style.removeProperty(variable);
      }
    });
  });
}

// Campus Pulse — 30-minute examples on a two-hour timeline.
{
  const options = document.querySelector('#reservation-options');
  const buttons = [...options.querySelectorAll('button')];
  const schedule = document.querySelector('#reservation-schedule');
  const result = document.querySelector('#booking-result');
  const toMinutes = (time) => {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
  };

  options.disabled = false;
  options.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-booking]');
    if (!button) return;
    const start = toMinutes(button.dataset.booking);
    const overlaps = start < toMinutes('11:00') && start + 30 > toMinutes('10:00');
    const outcome = overlaps ? 'overlap' : 'free';
    buttons.forEach((option) => option.setAttribute('aria-pressed', String(option === button)));
    schedule.style.setProperty('--attempt-offset', `${(start - toMinutes('09:30')) / 30 * 100}%`);
    schedule.dataset.outcome = outcome;
    result.dataset.outcome = outcome;
    result.textContent = overlaps ? 'Se cruza con la reserva de 10:00 a 11:00.' : 'Disponible. La reserva anterior ya terminó.';
    revealChange(result);
  });
}

{
  const publishButton = document.querySelector('#exam-publish');
  const status = document.querySelector('#exam-status');
  let published = false;
  publishButton.disabled = false;
  publishButton.addEventListener('click', () => {
    published = !published;
    status.textContent = published ? 'Publicado' : 'Borrador';
    status.classList.toggle('is-published', published);
    publishButton.textContent = published ? 'Volver a borrador' : 'Publicar examen';
    revealChange(status);
  });
}

{
  const request = document.querySelector('#queue-request');
  const next = document.querySelector('#queue-next');
  const current = document.querySelector('#queue-current');
  const ticket = document.querySelector('#queue-ticket');
  const result = document.querySelector('#queue-result');
  const ticketNumber = 14;
  let currentNumber = 12;
  let inQueue = false;

  function updateQueue() {
    const answered = inQueue && currentNumber === ticketNumber;
    current.textContent = 'A-' + currentNumber;
    ticket.textContent = inQueue ? 'A-' + ticketNumber : '—';
    request.textContent = answered ? 'Reiniciar demo' : 'Pedir turno';
    request.setAttribute('aria-disabled', String(inQueue && !answered));
    next.setAttribute('aria-disabled', String(!inQueue || answered));
    result.textContent = answered ? '¡Es tu turno!' : inQueue ? 'Estás en la fila.' : '';
    result.dataset.outcome = answered ? 'free' : '';
  }

  request.disabled = next.disabled = false;
  request.addEventListener('click', () => {
    if (request.getAttribute('aria-disabled') === 'true') return;
    inQueue = !inQueue;
    currentNumber = 12;
    updateQueue();
    revealChange(ticket);
  });
  next.addEventListener('click', () => {
    if (next.getAttribute('aria-disabled') === 'true') return;
    currentNumber += 1;
    updateQueue();
    revealChange(current);
  });
}

{
  const filters = document.querySelector('#catalog-filters');
  const buttons = [...filters.querySelectorAll('button')];
  const entries = [...document.querySelectorAll('#catalog-grid li')];
  const result = document.querySelector('#catalog-result');

  filters.disabled = false;
  filters.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-catalog]');
    if (!button) return;
    const filter = button.dataset.catalog;
    let visibleCount = 0;
    buttons.forEach((option) => option.setAttribute('aria-pressed', String(option === button)));
    entries.forEach((entry) => {
      entry.hidden = filter !== 'all' && filter !== entry.dataset.league;
      if (entry.hidden) return;
      visibleCount += 1;
      revealChange(entry);
    });
    result.textContent = `${visibleCount} ${visibleCount === 1 ? 'camiseta' : 'camisetas'}`;
  });
}
