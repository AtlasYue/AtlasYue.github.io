const navigation = document.querySelector('nav');
const navLinks = [...navigation.querySelectorAll('a')];
const sections = navLinks.map(link => document.querySelector(link.hash));
const header = document.querySelector('.site-header');

function syncNavigation() {
  const marker = header.getBoundingClientRect().bottom + 44;
  const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
  let activeIndex = sections.findLastIndex(section => section.getBoundingClientRect().top <= marker);
  if (atBottom && window.scrollY > 0) {
    const target = navLinks.findIndex(link => link.hash === location.hash);
    // Two short sections may share the same final scroll position.
    activeIndex = target >= 0 && sections[target].getBoundingClientRect().top >= marker - 46
      ? target : sections.length - 1;
  }

  navLinks.forEach((link, index) => {
    if (index === activeIndex) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}

window.addEventListener('scroll', syncNavigation, {passive: true});
window.addEventListener('resize', syncNavigation);
window.addEventListener('pageshow', syncNavigation);
window.addEventListener('hashchange', syncNavigation);
syncNavigation();

const email = document.querySelector('#email');
const copyEmail = document.querySelector('#copy-email');
const emailLabel = copyEmail.querySelector('span');
const emailStatus = document.querySelector('#email-status');
let resetEmailLabel;

copyEmail.hidden = false;
copyEmail.addEventListener('click', async () => {
  clearTimeout(resetEmailLabel);
  emailStatus.hidden = true;
  try {
    await navigator.clipboard.writeText(email.textContent);
    emailLabel.textContent = 'Copied!';
    resetEmailLabel = setTimeout(() => { emailLabel.textContent = 'Copy email'; }, 2400);
  } catch {
    window.getSelection().selectAllChildren(email);
    emailLabel.textContent = 'Copy email';
    emailStatus.textContent = 'Email selected. Use your device’s copy command.';
    emailStatus.hidden = false;
  }
});

const topics = document.querySelector('.topics');
const topicButtons = topics.querySelectorAll('button');
const papers = [...document.querySelectorAll('.paper')];
const filterStatus = document.querySelector('#filter-status');

topics.hidden = false;
for (const button of topicButtons) {
  button.addEventListener('click', () => {
    const selected = button.dataset.topic;
    for (const option of topicButtons) {
      option.setAttribute('aria-pressed', String(option === button));
    }
    for (const paper of papers) {
      paper.hidden = selected !== 'all' && paper.dataset.topic !== selected;
    }
    const count = papers.filter(paper => !paper.hidden).length;
    document.querySelector('#work-count').textContent = count === 1 ? '1 work' : count + ' works';
    filterStatus.textContent = count === 1 ? '1 publication shown' : count + ' publications shown';
    syncNavigation();
  });
}

const figureViewer = document.querySelector('#figure-viewer');
const enlargedImage = figureViewer.querySelector('img');
const citationViewer = document.querySelector('#citation-viewer');
const citationText = citationViewer.querySelector('pre');
const copyStatus = citationViewer.querySelector('[role="status"]');

for (const paper of papers) {
  const figure = paper.querySelector('.figure');
  figure.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    enlargedImage.src = figure.href;
    enlargedImage.alt = figure.querySelector('img').alt;
    figureViewer.querySelector('h2').textContent = figure.dataset.caption;
    figureViewer.querySelector('.full-image').href = figure.href;
    figureViewer.showModal();
  });

  const bibtex = paper.querySelector('.bibtex');
  bibtex.hidden = false;
  bibtex.addEventListener('click', () => {
    citationText.textContent = paper.querySelector('.citation').content.textContent.trim();
    copyStatus.textContent = '';
    citationViewer.showModal();
    citationText.scrollTop = 0;
  });
}

citationViewer.querySelector('.copy-citation').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(citationText.textContent);
    copyStatus.textContent = 'Copied';
  } catch {
    const selection = window.getSelection();
    selection.selectAllChildren(citationText);
    copyStatus.textContent = 'Citation selected. Use your device’s copy command.';
  }
});

for (const dialog of document.querySelectorAll('dialog')) {
  dialog.querySelector('.close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
}
