const sound = document.getElementById('click-sound');
document.addEventListener('click', (e) => {
    if (e.target.closest('button, a, .btn, [role="button"], input[type="button"], input[type="submit"]')) {
        sound.currentTime = 0;
        sound.play().catch(() => {});
    }
});

// Раскрытие колонок с тарифами
const cols = document.querySelectorAll('.price-col');
cols.forEach(function (col) {
    col.querySelector(':scope > button').addEventListener('click', function () {
        const wasOpen = col.classList.contains('open');
        cols.forEach(c => c.classList.remove('open'));
        if (!wasOpen) col.classList.add('open');
    });
});

// Кнопка «Оставить заявку» прокручивает к ценам
document.querySelector('#glavkranDiv button').addEventListener('click', () => {
    document.getElementById('prices').scrollIntoView({ behavior: 'smooth' });
});

// Окна
const orderDlg = document.getElementById('orderDlg');
const thanksDlg = document.getElementById('thanksDlg');
const form = document.getElementById('orderForm');
const agree = document.getElementById('oAgree');
const oIn = document.getElementById('oIn');
const oOut = document.getElementById('oOut');
const orderSum = document.getElementById('orderSum');

let price = 0;

// Сегодняшняя дата в формате ГГГГ-ММ-ДД (по местному времени)
function todayStr() {
    const d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 10);
}

// Количество суток
function nights() {
    if (!oIn.value || !oOut.value) return 0;
    const n = Math.round((new Date(oOut.value) - new Date(oIn.value)) / 864e5);
    return n > 0 ? n : 0;
}

// Итоговая сумма
function calc() {
    const n = nights();
    orderSum.textContent = n
        ? 'Итого: ' + (n * price).toLocaleString('ru-RU') + ' тенге за ' + n + ' сут.'
        : '';
}

// Ограничения календарей
function resetDates() {
    const t = todayStr();
    oIn.min = t;
    oOut.min = t;
}

oIn.addEventListener('change', () => {
    // выезд не раньше заезда
    oOut.min = oIn.value || todayStr();
    if (oOut.value && oOut.value < oOut.min) oOut.value = '';
    calc();
});
oOut.addEventListener('change', calc);

// «Заказать» -> открыть форму
document.querySelectorAll('.prices article button').forEach(btn => {
    btn.addEventListener('click', () => {
        const card = btn.closest('article');
        const tariff = card.querySelector('h3').textContent.trim();
        price = parseInt(card.querySelector('p').textContent, 10);
        document.getElementById('orderTariff').textContent = tariff + ' — ' + price + ' тенге/сутки';
        form.reset();
        resetDates();
        calc();
        orderDlg.showModal();
    });
});

// Отправка заявки
function sendOrder() {
    if (!form.checkValidity()) {
        form.reportValidity();
        agree.checked = false;
        return;
    }
    if (!nights()) {
        alert('Дата выезда должна быть позже даты заезда');
        agree.checked = false;
        return;
    }
    orderDlg.close();
    form.reset();
    calc();
    thanksDlg.showModal();
}

// Поставили галочку -> заявка отправляется
agree.addEventListener('change', () => {
    if (agree.checked) sendOrder();
});

// Кнопка «Отправить» делает то же самое
form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!agree.checked) {
        alert('Подтвердите согласие на обработку персональных данных');
        return;
    }
    sendOrder();
});

// Закрытие окон
document.getElementById('orderClose').addEventListener('click', () => orderDlg.close());
document.getElementById('thanksClose').addEventListener('click', () => thanksDlg.close());
[orderDlg, thanksDlg].forEach(d => {
    d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
});

const coords = [50.57728, 57.550773];
const map = L.map('map', { scrollWheelZoom: false }).setView(coords, 16);

/*
L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
    subdomains: 'abcd',
    maxZoom: 19,
    attribution: '&copy; OpenStreetMap &copy; CARTO'
}).addTo(map); 
*/

L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', {
    maxZoom: 19,
    attribution: 'Tiles &copy; Esri'
}).addTo(map);

L.marker(coords).addTo(map)
    .bindPopup('Bark & Stay<br>Гостиница для собак')
    .openPopup();

