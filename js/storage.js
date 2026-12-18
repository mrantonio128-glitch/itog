// Сохранение полки в localStorage, чтобы данные жили после перезагрузки.

const STORAGE_KEY = 'bookshelf.v1';

export function loadShelf() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];

    const data = JSON.parse(raw);
    return Array.isArray(data) ? data : [];
  } catch (error) {
    // Если в хранилище мусор — не падаем, а начинаем с пустой полки.
    console.warn('Не удалось прочитать сохранённую полку:', error);
    return [];
  }
}

export function saveShelf(books) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
  } catch (error) {
    console.warn('Не удалось сохранить полку:', error);
  }
}