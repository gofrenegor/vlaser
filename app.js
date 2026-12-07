const tariffs = [
  { hours: 1, weekday: 200, weekend: 250 },
  { hours: 3, weekday: 500, weekend: 625 },
  { hours: 5, weekday: 700, weekend: 875 },
  { hours: 7, weekday: 1000, weekend: 1250 },
  { hours: 9, weekday: 1300, weekend: 1625 },
  { hours: 12, weekday: 1800, weekend: 2000 }
];
let period = 'weekday';
let selected = null;
const seats = new Set();
const grid = document.querySelector('#price-grid');
const start = document.querySelector('#booking-start');
const seatSection = document.querySelector('#booking-seats');
const form = document.querySelector('#booking-form');
const countInput = document.querySelector('#seat-count');
const customHours = document.querySelector('#custom-hours');
const formatPrice = n => `${new Intl.NumberFormat('ru-RU').format(n)} ₽`;
const hourLabel = n => `${n} ${n % 10 === 1 && n % 100 !== 11 ? 'час' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 'часа' : 'часов'}`;
function render() {
  grid.innerHTML = [...tariffs.map(t => ({...t, label: `<b>${t.hours}</b> ${hourLabel(t.hours).split(' ')[1].toUpperCase()}`})), {hours: 'custom', label: '<b class="tariff__custom">Свой<br>вариант</b>'}].map(t => `<button type="button" class="tariff ${t.hours === selected ? 'selected' : ''}" data-hours="${t.hours}" aria-pressed="${t.hours === selected}"><span class="tariff__time">${t.label}</span><span class="tariff__price">${t.hours === 'custom' ? 'Уточнить' : formatPrice(t[period])}</span><span class="tariff__select">${t.hours === selected ? 'ВЫБРАНО' : 'ВЫБРАТЬ'}</span></button>`).join('');
  document.querySelectorAll('[data-period]').forEach(button => { const active = button.dataset.period === period; button.classList.toggle('active', active); button.setAttribute('aria-pressed', String(active)); });
  if (selected === null) return;
  const hours = selected === 'custom' ? Number(customHours.value) : selected;
  document.querySelector('#selection-name').textContent = `${hours > 0 && hours <= 24 ? hourLabel(hours) : 'Свой вариант'} · ${period === 'weekday' ? 'Будни' : 'Выходные'}`;
  const tariff = tariffs.find(t => t.hours === selected);
  const quantity = seats.size || 1;
  document.querySelector('#selection-price').textContent = tariff ? formatPrice(tariff[period] * quantity) : 'Уточнить в клубе';
  document.querySelector('#selection-caption').textContent = seats.size ? `Выбрано мест: ${seats.size}` : 'За одно место';
  const invalidCustom = selected === 'custom' && (!Number.isInteger(hours) || hours < 1 || hours > 24);
  document.querySelector('#choose-seat').disabled = invalidCustom;
  if (invalidCustom) seatSection.hidden = true;
}
grid.addEventListener('click', event => {
  const button = event.target.closest('[data-hours]'); if (!button) return;
  selected = button.dataset.hours === 'custom' ? 'custom' : Number(button.dataset.hours);
  start.hidden = false;
  document.querySelector('#custom-hours-wrap').hidden = selected !== 'custom';
  render(); grid.querySelector(`[data-hours="${selected}"]`).focus();
});
document.querySelectorAll('[data-period]').forEach(button => button.addEventListener('click', () => { period = button.dataset.period; render(); }));
customHours.addEventListener('input', render);
document.querySelector('#choose-seat').addEventListener('click', () => { seatSection.hidden = false; seatSection.scrollIntoView({behavior: 'smooth', block: 'start'}); });

// Reuse the supplied first-floor plan. It does not contain availability data.
const map = document.querySelector('#floor-1 .floor-plan').cloneNode(true);
map.removeAttribute('aria-labelledby'); map.setAttribute('aria-label', 'Выбор мест на первом этаже');
map.querySelectorAll('.plan-seat').forEach(seat => {
  const number = seat.querySelector('text').textContent;
  seat.setAttribute('role', 'button'); seat.setAttribute('tabindex', '0'); seat.setAttribute('aria-label', `Место ${number}`); seat.setAttribute('aria-pressed', 'false');
  function toggle() {
    const count = Number(countInput.value);
    if (seats.has(number)) seats.delete(number);
    else if (Number.isInteger(count) && count >= 1 && count <= 16 && seats.size < count) seats.add(number);
    updateSeats();
  }
  seat.addEventListener('click', toggle);
  seat.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); toggle(); } });
});
document.querySelector('#booking-map').append(map);
function updateSeats() {
  const count = Number(countInput.value);
  const valid = Number.isInteger(count) && count >= 1 && count <= 16;
  map.querySelectorAll('.plan-seat').forEach(seat => { const active = seats.has(seat.querySelector('text').textContent); seat.classList.toggle('is-selected', active); seat.setAttribute('aria-pressed', String(active)); });
  document.querySelector('#seat-status').textContent = valid ? `Выбрано ${seats.size} из ${count}${seats.size ? ` · Места: ${[...seats].sort((a,b) => a-b).join(', ')}` : ''}` : 'Укажите количество мест от 1 до 16.';
  form.hidden = !valid || seats.size !== count;
  render();
}
countInput.addEventListener('input', () => { const count = Number(countInput.value); if (Number.isInteger(count) && count >= 1 && count <= 16) while (seats.size > count) seats.delete([...seats].pop()); updateSeats(); });
const nameInput = document.querySelector('#guest-name');
nameInput.addEventListener('input', () => { nameInput.value = nameInput.value.replace(/[^A-Za-zА-Яа-яЁё0-9._]/g, ''); });
const phone = document.querySelector('#guest-phone');
phone.addEventListener('input', () => { let digits = phone.value.replace(/\D/g, ''); if (digits.startsWith('7') || digits.startsWith('8')) digits = digits.slice(1); phone.value = '+7' + digits.slice(0, 10); });
form.addEventListener('submit', event => event.preventDefault());
render();

const floorButtons = document.querySelectorAll('[data-floor]');
const floorPanels = document.querySelectorAll('[data-floor-panel]');
floorButtons.forEach(button => button.addEventListener('click', () => {
  const selectedFloor = button.dataset.floor;
  floorButtons.forEach(item => { const active = item.dataset.floor === selectedFloor; item.classList.toggle('active', active); item.setAttribute('aria-pressed', String(active)); });
  floorPanels.forEach(panel => { panel.hidden = panel.dataset.floorPanel !== selectedFloor; });
}));
