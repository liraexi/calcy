// отсюда берём категории для формы и проверки сохранённых покупок
export const categories = ['Продукты', 'Кафе', 'Транспорт', 'Дом', 'Отдых', 'Здоровье', 'Другое'];

// берём дату с устройства и записываем её в формате год-месяц-день
export function today() {
    const now = new Date();
    // в js январь начинается с нуля, поэтому прибавляем единицу
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return now.getFullYear() + '-' + month + '-' + day;
}

// по этому ключу находим свои расходы в браузере
export const storageKey = 'calcy.expenses.v1';

export function loadExpenses() {
    const saved = localStorage.getItem(storageKey);
    // если ещё ничего не добавляли, возвращаем пустой массив
    if (saved === null) return [];

    // превращаем текст обратно в массив и проверяем каждую покупку
    const expenses = JSON.parse(saved);
    if (!Array.isArray(expenses) || !expenses.every(item =>
        item && typeof item.id === 'string' && typeof item.title === 'string' &&
        typeof item.date === 'string' && categories.includes(item.category) &&
        Number.isSafeInteger(item.amount) && item.amount > 0
    )) throw new Error('Ошибка в сохранённых расходах');
    return expenses;
}

export function saveExpenses(expenses) {
    // перед записью в localStorage превращаем массив в строку
    localStorage.setItem(storageKey, JSON.stringify(expenses));
}
