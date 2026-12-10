import { today, categories, storageKey, loadExpenses, saveExpenses } from './data.js';
import { showReport } from './ui.js';

// находим поля формы и выбор месяца на странице
const month = document.querySelector('#month');
const form = document.querySelector('#expense-form');
const title = document.querySelector('#title');
const category = document.querySelector('#category');
const amount = document.querySelector('#amount');
const date = document.querySelector('#date');
const error = document.querySelector('#error');

let expenses = [];
let selected = ''; // пока категория не выбрана, показываем все покупки

// при запуске выбираем текущий месяц и заполняем список категорий
month.value = today().slice(0, 7);
for (const name of categories) {
    category.appendChild(new Option(name, name));
}

function updateReport() {
    // берём год и месяц из даты покупки и сравниваем с выбранным месяцем
    const monthly = expenses.filter(item => item.date.slice(0, 7) === month.value);
    showReport(monthly, selected);
}

function changeMonth() {
    if (!month.value) month.value = today().slice(0, 7);
    // для текущего месяца ставим сегодняшнюю дату, для остальных первое число
    date.value = month.value === today().slice(0, 7) ? today() : month.value + '-01';
    selected = '';
    updateReport();
}

month.addEventListener('change', changeMonth);

// при повторном нажатии на категорию снова показываем все покупки
document.querySelector('#breakdown').addEventListener('click', event => {
    // если нажали на сумму или полоску, находим кнопку всей категории
    const button = event.target.closest('button');
    if (!button) return;
    const name = button.dataset.category;
    selected = selected === name ? '' : name;
    updateReport();
    document.querySelector('#breakdown button[data-category="' + name + '"]').focus();
});

document.querySelector('#reset').addEventListener('click', () => {
    selected = '';
    updateReport();
});

function applyChanges(nextExpenses) {
    // сначала сохраняем новый список и только потом меняем данные на странице
    try {
        saveExpenses(nextExpenses);
        expenses = nextExpenses;
        error.textContent = '';
        selected = '';
        updateReport();
        return true;
    } catch {
        error.textContent = 'Не удалось сохранить изменения. Проверь доступ к хранилищу браузера.';
        return false;
    }
}

form.addEventListener('submit', event => {
    // добавляем покупку без перезагрузки страницы
    event.preventDefault();
    if (form.hidden) return;

    // заменяем запятую на точку и переводим рубли в копейки
    const kopecks = Math.round(Number(amount.value.replace(',', '.')) * 100);
    if (!title.value.trim() || !Number.isSafeInteger(kopecks) || kopecks <= 0) {
        error.textContent = 'Укажи название покупки и сумму больше нуля.';
        return;
    }
    // собираем данные из формы в одну покупку и даём ей свой id
    const expense = {
        id: crypto.randomUUID(),
        title: title.value.trim(),
        category: category.value,
        amount: kopecks,
        date: date.value
    };

    // если выбрали дату из другого месяца, открываем его после добавления
    const previousMonth = month.value;
    month.value = date.value.slice(0, 7);
    if (applyChanges([...expenses, expense])) {
        title.value = '';
        amount.value = '';
        title.focus();
    } else {
        month.value = previousMonth;
    }
});

document.querySelector('#expenses').addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    // ищем покупку по id, потому что названия могут совпадать
    const item = expenses.find(expense => expense.id === button.dataset.id);
    if (item && confirm('Удалить «' + item.title + '»?')) {
        applyChanges(expenses.filter(expense => expense.id !== item.id));
    }
});

// загружаем покупки при открытии страницы и после изменений в другой вкладке
function refreshExpenses() {
    try {
        expenses = loadExpenses();
        error.textContent = '';
        form.hidden = false;
    } catch {
        // скрываем форму, чтобы случайно не затереть сохранённые покупки
        error.textContent = 'Не удалось прочитать расходы. Проверь доступ к хранилищу браузера и обнови страницу.';
        form.hidden = true;
        expenses = [];
    }
    selected = '';
    updateReport();
}

window.addEventListener('storage', event => {
    if (event.key === storageKey || event.key === null) refreshExpenses();
});

date.value = today();
refreshExpenses();
