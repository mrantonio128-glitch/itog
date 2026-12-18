// Утилиты — маленькие функции, полезные в разных местах.

// Экранирует спецсимволы HTML.
// Это защита от XSS: пользовательский ввод нельзя вставлять в innerHTML как есть.
export function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

// «Задерживает» вызов функции.
// Пока пользователь печатает, запросы к API не уходят — это и есть
export function debounce(fn, delay = 400) {
  let timerId;
  return function (...args) {
    clearTimeout(timerId);
    timerId = setTimeout(() => fn.apply(this, args), delay);
  };
}