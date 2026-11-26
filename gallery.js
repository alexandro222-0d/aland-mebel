const viewer = document.querySelector('#project-view');
const menu = document.querySelector('#sections');
const drop = menu.querySelector('details');
const toggle = document.querySelector('.menu-toggle');
const photo = document.querySelector('#project-photo');
let project;
let slide = 0;
let opener;

function closeMenu() {
  menu.classList.remove('expanded');
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-label', 'Открыть меню');
  drop.open = false;
}

function showPhoto(index) {
  slide = (index + project.photos.length) % project.photos.length;
  const [filename, caption] = project.photos[slide];
  photo.src = 'assets/works/' + filename;
  photo.alt = caption;
  document.querySelector('#project-caption').textContent = caption;
  document.querySelector('#photo-count').textContent = (slide + 1) + ' / ' + project.photos.length;
}

function showProject(item, origin) {
  project = item;
  opener = origin;
  closeMenu();
  document.querySelector('#project-title').textContent = item.title;
  document.querySelector('#project-source').href = item.source;
  document.querySelector('#request-project').textContent = item.action || 'Обсудить похожий проект';
  showPhoto(0);
  viewer.showModal();
}

for (const item of projects) {
  const card = document.createElement('button');
  card.className = 'project-card';
  const cover = new Image();
  cover.src = 'assets/works/' + item.photos[0][0];
  cover.alt = '';
  cover.loading = 'lazy';
  const title = document.createElement('strong');
  title.textContent = item.title;
  const count = document.createElement('small');
  count.textContent = item.photos.length + ' фото';
  card.append(cover, title, count);
  card.addEventListener('click', () => showProject(item, card));
  document.querySelector('#projects').append(card);
  const entry = document.createElement('button');
  entry.textContent = item.title;
  entry.addEventListener('click', () => showProject(item, toggle.offsetWidth ? toggle : drop.querySelector('summary')));
  document.querySelector('#project-links').append(entry);
}

toggle.addEventListener('click', () => {
  const expanded = menu.classList.toggle('expanded');
  toggle.setAttribute('aria-expanded', String(expanded));
  toggle.setAttribute('aria-label', expanded ? 'Закрыть меню' : 'Открыть меню');
  if (!expanded) drop.open = false;
});
menu.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('click', event => {
  if (!event.target.closest('.mast')) closeMenu();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !viewer.open && (drop.open || menu.classList.contains('expanded'))) {
    (toggle.offsetWidth ? toggle : drop.querySelector('summary')).focus();
    closeMenu();
  }
  if (viewer.open && event.key === 'ArrowLeft') showPhoto(slide - 1);
  if (viewer.open && event.key === 'ArrowRight') showPhoto(slide + 1);
});
document.querySelector('#previous-photo').onclick = () => showPhoto(slide - 1);
document.querySelector('#next-photo').onclick = () => showPhoto(slide + 1);
document.querySelector('#close-project').onclick = () => viewer.close();
viewer.addEventListener('close', () => opener?.focus());
document.querySelector('#request-project').onclick = () => {
  const key = project.source;
  if (![...topic.options].some(option => option.value === key)) {
    const option = new Option(project.title, key);
    option.dataset.kind = project.kind || 'kitchen';
    topic.add(option);
  }
  selectTopic(key);
  opener = null;
  viewer.close();
  location.hash = 'request';
  sizes.focus({preventScroll:true});
  document.querySelector('#request').scrollIntoView();
};
