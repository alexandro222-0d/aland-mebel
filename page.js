const topic = document.querySelector('#topic');
const sizes = document.querySelector('#sizes');
const drafts = {kitchen: '', cut: ''};
let current = topic.value;

function selectTopic(value) {
  drafts[current] = sizes.value;
  current = value;
  topic.value = value;
  sizes.value = drafts[value] || '';
  const titles = {kitchen:'Рассчитать мебель', wardrobe:'Рассчитать мебель', cut:'Обсудить распил'};
  document.querySelector('#form-title').textContent = titles[value] || 'Рассчитать похожий проект';
  document.querySelector('#form-help').textContent = 'Введите примерные размеры в миллиметрах. Схема покажет пропорции вашего изделия.';
  document.querySelector('#size-label').textContent = 'Дополнительные пожелания';
  sizes.placeholder = value === 'cut' ? 'Например, нужны две одинаковые полки' : 'Например, светлые фасады и ящики внизу';
  topic.dispatchEvent(new Event('configurationchange'));
}

topic.addEventListener('change', () => selectTopic(topic.value));
document.querySelectorAll('[data-topic]').forEach(link => {
  link.addEventListener('click', () => selectTopic(link.dataset.topic));
});
document.querySelector('form').addEventListener('submit', event => event.preventDefault());
