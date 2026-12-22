const routes = ['home', 'work', 'services', 'pricing', 'about', 'contact', 'brief'];
const toast = document.querySelector('#toast');
let toastTimer;
let activeSpec = '';
let lastBriefSummary = '';

function showToast(message) {
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('show'), 2600);
}

function navigate(route, { push = true } = {}) {
  const target = routes.includes(route) ? route : 'home';
  document.querySelectorAll('.spa-view').forEach((view) => {
    view.classList.toggle('active', view.id === `view-${target}`);
  });
  document.querySelectorAll('.nav-link').forEach((link) => {
    link.classList.toggle('active', link.dataset.route === target);
  });
  document.querySelector('#mobileDrawer')?.classList.remove('open');
  document.querySelector('#mobileToggle')?.setAttribute('aria-expanded', 'false');
  if (push && window.location.hash !== `#${target}`) history.pushState(null, '', `#${target}`);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

document.addEventListener('click', (event) => {
  const target = event.target;
  if (!(target instanceof Element)) return;
  const routeLink = target.closest('[data-route]');
  if (routeLink) {
    event.preventDefault();
    navigate(routeLink.getAttribute('data-route') ?? 'home');
  }
});

window.addEventListener('hashchange', () => navigate(location.hash.slice(1), { push: false }));
window.addEventListener('popstate', () => navigate(location.hash.slice(1), { push: false }));

const mobileToggle = document.querySelector('#mobileToggle');
mobileToggle?.addEventListener('click', () => {
  const isOpen = document.querySelector('#mobileDrawer')?.classList.toggle('open') ?? false;
  mobileToggle.setAttribute('aria-expanded', String(isOpen));
});

document.querySelectorAll('[data-copy-email]').forEach((button) => {
  button.addEventListener('click', async () => {
    const email = button.getAttribute('data-copy-email');
    if (!email) return;
    try {
      await navigator.clipboard.writeText(email);
      showToast(`Copied ${email}`);
    } catch {
      showToast('Clipboard access is unavailable in this browser.');
    }
  });
});

function setAttachedSpec(value) {
  activeSpec = value;
  const box = document.querySelector('#attachedSpecBox');
  const text = document.querySelector('#attachedSpecText');
  if (box && text) {
    text.textContent = value;
    box.hidden = !value;
  }
}

document.querySelector('#clearSpecBtn')?.addEventListener('click', () => setAttachedSpec(''));

document.querySelectorAll('[data-open-case]').forEach((card) => {
  const open = () => {
    const rawProject = card.getAttribute('data-project');
    if (!rawProject) return;
    const project = JSON.parse(rawProject);
    document.querySelector('#drawerCategory').textContent = `${project.category} · ${project.subtitle}`;
    document.querySelector('#drawerTitle').textContent = project.title;
    document.querySelector('#drawerMeta').textContent = project.metrics.join(' · ');
    document.querySelector('#drawerProblem').textContent = project.problem;
    document.querySelector('#drawerSolution').textContent = project.solution;
    const outcomes = document.querySelector('#drawerOutcomes');
    outcomes.replaceChildren(...project.outcomes.map((outcome) => {
      const item = document.createElement('li');
      item.textContent = outcome;
      return item;
    }));
    document.querySelector('#drawerBackdrop').hidden = false;
    document.body.style.overflow = 'hidden';
  };
  card.addEventListener('click', open);
  card.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      open();
    }
  });
});

function closeDrawer() {
  document.querySelector('#drawerBackdrop').hidden = true;
  document.body.style.overflow = '';
}

document.querySelector('#drawerClose')?.addEventListener('click', closeDrawer);
document.querySelector('#drawerBackdrop')?.addEventListener('click', (event) => {
  if (event.target === event.currentTarget) closeDrawer();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeDrawer();
});
document.querySelector('#drawerUseBtn')?.addEventListener('click', () => {
  const title = document.querySelector('#drawerTitle')?.textContent;
  const subtitle = document.querySelector('#drawerCategory')?.textContent;
  if (!title) return;
  setAttachedSpec(`Reference setup: ${title} (${subtitle})`);
  closeDrawer();
  navigate('brief');
  showToast(`Attached ${title} to brief`);
});

document.querySelector('#workFilters')?.addEventListener('click', (event) => {
  const target = event.target;
  if (!(target instanceof Element)) return;
  const filterButton = target.closest('[data-filter]');
  if (!filterButton) return;
  document.querySelectorAll('#workFilters [data-filter]').forEach((button) => {
    button.classList.toggle('selected', button === filterButton);
  });
  const filter = filterButton.getAttribute('data-filter');
  document.querySelectorAll('#allWorkGrid [data-category]').forEach((card) => {
    card.hidden = filter !== 'All' && card.getAttribute('data-category') !== filter;
  });
});

const finderState = { q1: 'store', q2: 'founder', q3: 'speed' };
const finderGroups = ['finderQ1', 'finderQ2', 'finderQ3'];
function updateFinder() {
  const { q1, q2, q3 } = finderState;
  let result = {
    title: 'Lean E-Commerce Foundation',
    description: 'A fast, streamlined storefront with simple product management and clean checkout—built to convert without plugin clutter.',
    timeline: 'Timeline: 4–6 weeks',
    avoid: 'Bloated page builders, breaking store plugins, and slow mobile checkouts.',
  };
  if (q1 === 'tool' || q3 === 'workflow') {
    result = { title: 'Custom Web App / Client Portal', description: 'A tailored application built around your team’s workflows, replacing scattered spreadsheets and recurring SaaS costs.', timeline: 'Timeline: 5–10 weeks', avoid: 'Rigid off-the-shelf software, per-seat licensing drift, and manual copy-paste ops.' };
  } else if (q1 === 'cms' || q2 === 'marketing') {
    result = { title: 'High-Speed Publishing Hub', description: 'An editorial CMS for rapid content updates, instant page loads, and clean search indexing as your library grows.', timeline: 'Timeline: 4–6 weeks', avoid: 'Slow editorial dashboards, messy templates, and declining organic speed.' };
  } else if (q1 === 'site' && q3 === 'fix') {
    result = { title: 'Speed & Rebuild Audit', description: 'Strip unnecessary scripts, protect search rankings, and move onto a crisp, maintainable company foundation.', timeline: 'Timeline: 2–4 weeks', avoid: 'Lost search traffic during redesigns and another rebuild cycle.' };
  } else if (q1 === 'site') {
    result = { title: 'Authority Company Website', description: 'Sharp positioning, mobile-first layout, and clear inquiry flows engineered to turn visitors into qualified leads.', timeline: 'Timeline: 2–4 weeks', avoid: 'Generic agency templates and slow-loading marketing pages.' };
  }
  document.querySelector('#finderRecTitle').textContent = result.title;
  document.querySelector('#finderRecDesc').textContent = result.description;
  document.querySelector('#finderRecTimeline').textContent = result.timeline;
  document.querySelector('#finderRecAvoid').textContent = result.avoid;
}

finderGroups.forEach((groupId, index) => {
  document.querySelector(`#${groupId}`)?.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const chip = target.closest('[data-val]');
    if (!chip) return;
    document.querySelectorAll(`#${groupId} [data-val]`).forEach((item) => item.classList.toggle('selected', item === chip));
    finderState[`q${index + 1}`] = chip.getAttribute('data-val');
    updateFinder();
  });
});
updateFinder();

document.querySelector('#attachFinderBtn')?.addEventListener('click', () => {
  setAttachedSpec(`Setup Finder Recommendation: ${document.querySelector('#finderRecTitle').textContent}`);
  navigate('brief');
  showToast('Setup attached to brief');
});

document.querySelector('#homeFaqList')?.addEventListener('click', (event) => {
  const target = event.target;
  if (!(target instanceof Element)) return;
  const trigger = target.closest('.faq-trigger');
  if (!trigger) return;
  const item = trigger.closest('.faq-item');
  const isOpen = !item.classList.contains('open');
  document.querySelectorAll('#homeFaqList .faq-item.open').forEach((openItem) => {
    if (openItem !== item) {
      openItem.classList.remove('open');
      openItem.querySelector('.faq-trigger')?.setAttribute('aria-expanded', 'false');
    }
  });
  item.classList.toggle('open', isOpen);
  trigger.setAttribute('aria-expanded', String(isOpen));
});

function selectChip(groupId, value) {
  document.querySelectorAll(`#${groupId} [data-val]`).forEach((chip) => {
    chip.classList.toggle('selected', chip.getAttribute('data-val') === value);
  });
}

['briefStartChips', 'briefBudgetChips'].forEach((groupId) => {
  document.querySelector(`#${groupId}`)?.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const chip = target.closest('[data-val]');
    if (chip) selectChip(groupId, chip.getAttribute('data-val'));
  });
});

document.addEventListener('click', (event) => {
  const target = event.target;
  if (!(target instanceof Element)) return;
  const budgetButton = target.closest('[data-select-budget]');
  if (budgetButton) {
    const budget = budgetButton.getAttribute('data-select-budget');
    selectChip('briefBudgetChips', budget);
    selectChip('briefStartChips', 'Custom Web App');
    setAttachedSpec(`Selected Pricing Tier: ${budget}`);
    navigate('brief');
    showToast(`Pre-selected ${budget}`);
    return;
  }
  const serviceButton = target.closest('[data-attach-service]');
  if (serviceButton) {
    setAttachedSpec(`Service Scope: ${serviceButton.getAttribute('data-attach-service')}`);
    navigate('brief');
    showToast('Service attached to brief');
  }
});

function createReference() {
  return `BE-${Math.floor(10000 + Math.random() * 90000)}`;
}

document.querySelector('#quickBriefForm')?.addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const name = document.querySelector('#qbName').value.trim();
  const email = document.querySelector('#qbEmail').value.trim();
  const goal = document.querySelector('#qbGoal').value.trim();
  const ref = createReference();
  document.querySelector('#qbRef').textContent = ref;
  document.querySelector('#qbSuccess').hidden = false;
  const body = `Ref: ${ref}\nName: ${name}\nEmail: ${email}\n\nProject:\n${goal}`;
  window.location.href = `mailto:hello@builditearly.com?subject=${encodeURIComponent(`Quick project brief ${ref}`)}&body=${encodeURIComponent(body)}`;
  form.reset();
  showToast('Email draft opened with your quick brief');
});

document.querySelector('#contactForm')?.addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const name = document.querySelector('#ctName').value.trim();
  const email = document.querySelector('#ctEmail').value.trim();
  const topic = document.querySelector('#ctTopic').value;
  const message = document.querySelector('#ctMessage').value.trim();
  window.location.href = `mailto:hello@builditearly.com?subject=${encodeURIComponent(`${topic} — ${name}`)}&body=${encodeURIComponent(`From: ${name} (${email})\n\n${message}`)}`;
  document.querySelector('#ctSuccess').hidden = false;
  showToast('Email draft opened in your mail app');
});

document.querySelector('#briefForm')?.addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const name = document.querySelector('#bfName').value.trim();
  const email = document.querySelector('#bfEmail').value.trim();
  const url = document.querySelector('#bfUrl').value.trim() || 'Not provided';
  const notes = document.querySelector('#bfNotes').value.trim();
  const start = document.querySelector('#briefStartChips .selected')?.getAttribute('data-val') ?? '';
  const budget = document.querySelector('#briefBudgetChips .selected')?.getAttribute('data-val') ?? '';
  const summary = `Ref: ${createReference()}\nName: ${name}\nEmail: ${email}\nStarting point: ${start}\nBudget tier: ${budget}\nAttached spec: ${activeSpec || 'None'}\nWebsite: ${url}\n\nNotes:\n${notes}`;
  lastBriefSummary = summary;
  document.querySelector('#bfRefId').textContent = summary.split('\n')[0].replace('Ref: ', '');
  document.querySelector('#bfSummaryText').textContent = summary;
  document.querySelector('#mailtoBriefLink').href = `mailto:hello@builditearly.com?subject=${encodeURIComponent(`Project brief — ${name}`)}&body=${encodeURIComponent(summary)}`;
  document.querySelector('#bfSuccess').hidden = false;
  showToast('Brief summary generated');
});

document.querySelector('#copyBriefBtn')?.addEventListener('click', async () => {
  if (!lastBriefSummary) return;
  try {
    await navigator.clipboard.writeText(lastBriefSummary);
    showToast('Brief summary copied');
  } catch {
    showToast('Clipboard access is unavailable in this browser.');
  }
});

navigate(location.hash.slice(1) || 'home', { push: false });
