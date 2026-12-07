const tariffs = [
  { hours: 1, weekday: 200, weekend: 250 },
  { hours: 3, weekday: 500, weekend: 625 },
  { hours: 5, weekday: 700, weekend: 875 },
  { hours: 7, weekday: 1000, weekend: 1250 },
  { hours: 9, weekday: 1300, weekend: 1625 },
  { hours: 12, weekday: 1800, weekend: 2000 },
  { hours: 24, weekday: 2800, weekend: 3500 }
];
let period = 'weekday';
let selected = 5;
const grid = document.querySelector('#price-grid');
const formatPrice = n => `${new Intl.NumberFormat('ru-RU').format(n)} ₽`;
const hourLabel = n => `${n} ${n === 1 ? 'час' : n === 3 || n === 24 ? 'часа' : 'часов'}`;
function render() {
  grid.innerHTML = tariffs.map(t => `<button type="button" class="tariff ${t.hours === selected ? 'selected' : ''}" data-hours="${t.hours}" aria-pressed="${t.hours === selected}"><span class="tariff__time"><b>${t.hours}</b> ${t.hours === 1 ? 'ЧАС' : t.hours === 3 || t.hours === 24 ? 'ЧАСА' : 'ЧАСОВ'}</span><span class="tariff__price">${formatPrice(t[period])}</span><span class="tariff__select">${t.hours === selected ? 'ВЫБРАНО' : 'ВЫБРАТЬ'}</span></button>`).join('');
  document.querySelector('#selection-name').textContent = `${hourLabel(selected)} · ${period === 'weekday' ? 'Будни' : 'Выходные'}`;
  document.querySelector('#selection-price').textContent = formatPrice(tariffs.find(t => t.hours === selected)[period]);
  document.querySelectorAll('[data-period]').forEach(button => { const active = button.dataset.period === period; button.classList.toggle('active', active); button.setAttribute('aria-pressed', String(active)); });
}
grid.addEventListener('click', event => { const button = event.target.closest('[data-hours]'); if (!button) return; selected = Number(button.dataset.hours); render(); grid.querySelector(`[data-hours="${selected}"]`).focus(); });
document.querySelectorAll('[data-period]').forEach(button => button.addEventListener('click', () => { period = button.dataset.period; render(); }));
render();

// Floor plans are informational; no occupancy or booking state is inferred.
const floorButtons = document.querySelectorAll('[data-floor]');
const floorPanels = document.querySelectorAll('[data-floor-panel]');
floorButtons.forEach(button => button.addEventListener('click', () => {
  const selectedFloor = button.dataset.floor;
  floorButtons.forEach(item => { const active = item.dataset.floor === selectedFloor; item.classList.toggle('active', active); item.setAttribute('aria-pressed', String(active)); });
  floorPanels.forEach(panel => { panel.hidden = panel.dataset.floorPanel !== selectedFloor; });
}));
