import { searchBooks } from './api.js';
import { loadShelf, saveShelf } from './storage.js';
import { renderSearchResults, renderShelf } from './ui.js';
import { debounce } from './utils.js';

/* ---------- Состояние приложения ---------- */

let shelf = loadShelf();   // книги на полке
let searchResults = [];    // последние найденные книги
let lastQuery = '';        // чтобы отбрасывать устаревшие ответы API

/* ---------- Элементы страницы ---------- */

const searchForm = document.getElementById('search-form');
const searchInput = document.getElementById('search-input');
const searchMessage = document.getElementById('search-message');
const searchResultsEl = document.getElementById('search-results');

const shelfListEl = document.getElementById('shelf-list');
const shelfCountEl = document.getElementById('shelf-count');
const filterSelect = document.getElementById('filter-select');
const sortSelect = document.getElementById('sort-select');

/* ---------- Вспомогательные функции ---------- */

function setMessage(text, isError = false) {
  searchMessage.textContent = text;
  searchMessage.className = isError ? 'message message--error' : 'message';
}

function shelfIds() {
  return shelf.map((book) => book.id);
}

/* ---------- Отрисовка ---------- */

function updateShelfView() {
  let books = [...shelf];

  // Фильтр
  const filter = filterSelect.value;
  if (filter === 'read') books = books.filter((b) => b.read);
  if (filter === 'unread') books = books.filter((b) => !b.read);

  // Сортировка
  const sort = sortSelect.value;
  books.sort((a, b) => {
    if (sort === 'year') return (a.year || 0) - (b.year || 0);
    if (sort === 'author') return a.author.localeCompare(b.author, 'ru');
    return a.title.localeCompare(b.title, 'ru');
  });

  shelfCountEl.textContent = shelf.length;
  shelfListEl.innerHTML = renderShelf(books);
}

function updateSearchView() {
  searchResultsEl.innerHTML = renderSearchResults(searchResults, shelfIds());
}

/* ---------- Поиск ---------- */

async function runSearch(query) {
  lastQuery = query;
  setMessage('Загрузка…');
  searchResultsEl.innerHTML = '';

  try {
    const books = await searchBooks(query);

    // Пока шёл запрос, пользователь мог начать искать другое —
    // тогда этот ответ уже неактуален.
    if (query !== lastQuery) return;

    searchResults = books;
    updateSearchView();
    setMessage(books.length ? `Найдено книг: ${books.length}` : '');
  } catch (error) {
    if (query !== lastQuery) return;
    searchResults = [];
    setMessage('Не удалось получить данные. Проверьте интернет и попробуйте снова.', true);
  }
}

// debounce: запрос уходит только когда пользователь перестал печатать
const searchWithDelay = debounce((query) => runSearch(query), 500);

searchInput.addEventListener('input', () => {
  const query = searchInput.value.trim();

  if (query.length < 2) {
    searchResults = [];
    searchResultsEl.innerHTML = '';
    setMessage(query.length ? 'Введите хотя бы 2 символа.' : '');
    return;
  }

  searchWithDelay(query);
});

searchForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const query = searchInput.value.trim();

  if (query.length < 2) {
    setMessage('Введите название книги или автора (минимум 2 символа).', true);
    return;
  }

  runSearch(query);
});

/* ---------- Добавление книги на полку ---------- */

// Один обработчик на весь контейнер — делегирование событий.
searchResultsEl.addEventListener('click', (event) => {
  const button = event.target.closest('[data-action="add"]');
  if (!button) return;

  const id = button.dataset.id;
  const book = searchResults.find((item) => item.id === id);
  if (!book) return;

  if (shelf.some((item) => item.id === id)) {
    setMessage('Эта книга уже есть на полке.');
    return;
  }

  shelf.push({ ...book, read: false });
  saveShelf(shelf);
  updateShelfView();
  updateSearchView();
  setMessage(`Книга «${book.title}» добавлена на полку.`);
});

/* ---------- Действия на полке ---------- */

shelfListEl.addEventListener('change', (event) => {
  const checkbox = event.target.closest('[data-action="toggle-read"]');
  if (!checkbox) return;

  const book = shelf.find((item) => item.id === checkbox.dataset.id);
  if (!book) return;

  book.read = checkbox.checked;
  saveShelf(shelf);
  updateShelfView();
});

shelfListEl.addEventListener('click', (event) => {
  const button = event.target.closest('[data-action="remove"]');
  if (!button) return;

  shelf = shelf.filter((item) => item.id !== button.dataset.id);
  saveShelf(shelf);
  updateShelfView();
  if (searchResults.length) updateSearchView();
});

/* ---------- Фильтр и сортировка ---------- */

filterSelect.addEventListener('change', updateShelfView);
sortSelect.addEventListener('change', updateShelfView);

/* ---------- Старт ---------- */

updateShelfView();