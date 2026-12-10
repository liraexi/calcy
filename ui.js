const breakdown = document.querySelector('#breakdown');
const expensesBody = document.querySelector('#expenses');

// для вывода на страницу переводим копейки обратно в рубли
function money(kopecks) {
    return (kopecks / 100).toLocaleString('ru-RU', {
        style: 'currency',
        currency: 'RUB',
        minimumFractionDigits: 0,
        maximumFractionDigits: 2
    });
}

// делим траты по категории на все расходы за месяц и выводим процент
function share(amount, total) {
    return (amount / total).toLocaleString('ru-RU', {
        style: 'percent',
        maximumFractionDigits: 1
    });
}

// создаём элемент и записываем в него текст
function createText(tag, text) {
    const element = document.createElement(tag);
    element.textContent = text;
    return element;
}

function showCategories(totals, total, selected) {
    breakdown.replaceChildren();
    // сначала показываем категории, на которые потратили больше всего
    const sorted = Object.entries(totals).sort((a, b) => b[1] - a[1]);
    for (const [name, amount] of sorted) {
        const button = document.createElement('button');
        button.dataset.category = name;
        button.setAttribute('aria-pressed', String(name === selected));
        button.append(createText('span', name), createText('strong', money(amount)));
        // вся полоска соответствует сумме за месяц, закрашенная часть показывает долю категории
        const bar = document.createElement('progress');
        bar.max = total;
        bar.value = amount;
        bar.setAttribute('aria-hidden', 'true');
        button.append(bar, createText('small', share(amount, total)));
        breakdown.appendChild(button);
    }
}

function showRows(items) {
    // очищаем старые строки при смене месяца или категории
    expensesBody.replaceChildren();
    for (const item of items) {
        const row = document.createElement('tr');
        // из даты 2026-12-10 получаем 10.12
        const date = item.date.slice(5).split('-').reverse().join('.');
        const values = [date, item.title, money(item.amount)];

        // перебираем дату, название и сумму одной покупки
        for (const value of values) {
            const cell = document.createElement('td'); // создаём одну ячейку
            cell.textContent = value; // записываем текст в ячейку
            row.appendChild(cell); // добавляем ячейку в строку
        }
        row.cells[1].appendChild(createText('small', item.category));
        // запоминаем на кнопке id покупки, которую надо удалить
        const remove = createText('button', 'Удалить');
        remove.dataset.id = item.id;
        remove.setAttribute('aria-label', 'Удалить покупку «' + item.title + '»');
        row.insertCell().appendChild(remove);
        // добавляем целую строку в таблицу
        expensesBody.appendChild(row);
    }
}

export function showReport(monthly, selected) {
    let total = 0;
    const totals = {};
    for (const item of monthly) {
        // прибавляем сумму покупки к расходам за месяц и к её категории
        total += item.amount;
        const name = item.category;
        // если категория встретилась впервые, начинаем считать с нуля
        totals[name] = (totals[name] || 0) + item.amount;
    }
    document.querySelector('#total').textContent = money(total);
    showCategories(totals, total, selected);

    // общий итог остаётся за месяц, а в таблице показываем выбранные покупки
    const visible = monthly.filter(item => !selected || item.category === selected);
    // свежие покупки показываем сверху
    visible.sort((a, b) => b.date.localeCompare(a.date));
    document.querySelector('#list-title').textContent = selected || 'Все покупки';
    document.querySelector('#reset').hidden = !selected;
    document.querySelector('#empty').hidden = visible.length > 0;
    document.querySelector('#subtotal').textContent = selected
        ? money(totals[selected]) + ' · ' + share(totals[selected], total) + ' расходов за месяц'
        : '';
    showRows(visible);
}
