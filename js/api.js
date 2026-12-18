// Работа с внешним API Open Library (бесплатный, без ключа).
// Документация: https://openlibrary.org/developers/api

const API_URL = 'https://openlibrary.org/search.json';

// Ищет книги по запросу и возвращает массив «чистых» объектов.
export async function searchBooks(query) {
  const url = `${API_URL}?q=${encodeURIComponent(query)}&limit=12`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Сервер ответил ошибкой: ${response.status}`);
  }

  const data = await response.json();

  // В ответе API книги лежат в поле docs.
  const docs = Array.isArray(data.docs) ? data.docs : [];

  return docs.map(toBook);
}

// Приводит ответ API к единому виду, чтобы остальной код
// не зависел от структуры конкретного сервиса.
function toBook(doc) {
  return {
    id: doc.key,
    title: doc.title || 'Без названия',
    author:
      Array.isArray(doc.author_name) && doc.author_name.length
        ? doc.author_name[0]
        : 'Автор неизвестен',
    year: doc.first_publish_year || null,
    cover: doc.cover_i
      ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-M.jpg`
      : '',
  };
}