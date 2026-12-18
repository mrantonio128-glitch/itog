// Функции, которые возвращают HTML-строку.
// Никаких событий здесь нет — только разметка.

import { escapeHtml } from './utils.js';

// Обложка книги (или заглушка, если её нет).
function coverHtml(book) {
  if (!book.cover) {
    return '<div class="book__cover book__cover--empty">Нет обложки</div>';
  }
  return `<img class="book__cover"
            src="${escapeHtml(book.cover)}"
            alt="Обложка книги ${escapeHtml(book.title)}"
            loading="lazy" />`;
}

// Карточки результатов поиска.
// addedIds — id книг, которые уже лежат на полке.
export function renderSearchResults(books, addedIds) {
  if (books.length === 0) {
    return '<p class="empty">Ничего не найдено. Попробуйте другой запрос.</p>';
  }

  return books
    .map((book) => {
      const inShelf = addedIds.includes(book.id);

      return `
        <article class="book">
          ${coverHtml(book)}
          <div class="book__body">
            <h3 class="book__title">${escapeHtml(book.title)}</h3>
            <p class="book__meta">
              ${escapeHtml(book.author)}${book.year ? ` · ${book.year}` : ''}
            </p>
            <button
              class="btn ${inShelf ? 'btn--muted' : ''}"
              data-action="add"
              data-id="${escapeHtml(book.id)}"
              ${inShelf ? 'disabled' : ''}>
              ${inShelf ? 'На полке' : 'На полку'}
            </button>
          </div>
        </article>
      `;
    })
    .join('');
}

// Карточки книг на полке.
export function renderShelf(books) {
  if (books.length === 0) {
    return '<p class="empty">Полка пуста. Найдите книгу выше и добавьте её.</p>';
  }

  return books
    .map(
      (book) => `
        <article class="book ${book.read ? 'book--read' : ''}">
          ${coverHtml(book)}
          <div class="book__body">
            <h3 class="book__title">${escapeHtml(book.title)}</h3>
            <p class="book__meta">
              ${escapeHtml(book.author)}${book.year ? ` · ${book.year}` : ''}
            </p>
            <label class="checkbox">
              <input type="checkbox"
                     data-action="toggle-read"
                     data-id="${escapeHtml(book.id)}"
                     ${book.read ? 'checked' : ''} />
              Прочитано
            </label>
            <button class="btn btn--danger"
                    data-action="remove"
                    data-id="${escapeHtml(book.id)}">
              Удалить
            </button>
          </div>
        </article>
      `
    )
    .join('');
}