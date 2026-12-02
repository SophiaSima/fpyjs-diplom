/**
 * Основная функция для совершения запросов по Yandex API.
 * @param {Object} options — настройки запроса:
 *   - url {string} — адрес запроса
 *   - method {string} — HTTP-метод (GET, POST, PUT, DELETE...), по умолчанию GET
 *   - data {Object} — данные для отправки (для GET — превратятся в query-параметры)
 *   - headers {Object} — заголовки запроса (например, Authorization)
 *   - callback {function} — колбэк вида callback(error || null, data)
 */
const createRequest = (options = {}) => {
  const {
    url,
    method = "GET",
    data = {},
    headers = {},
    callback = () => {},
  } = options;

  let requestUrl = url;
  let body = null;

  // Для GET данные кодируем в query-параметры
  if (method === "GET" || method === "DELETE") {
    const params = new URLSearchParams(data).toString();
    if (params) {
      requestUrl = `${url}?${params}`;
    }
  } else {
    // Для остальных методов отправляем JSON в теле
    body = JSON.stringify(data);
    headers["Content-Type"] = "application/json";
  }

  fetch(requestUrl, { method, headers, body })
    .then(async (response) => {
      // 2xx — успех (включая 202 Accepted для асинхронных операций Диска)
      if (response.ok) {
        // 204 No Content — тела нет, возвращаем null
        const text = await response.text();
        const result = text ? JSON.parse(text) : null;
        callback(null, result);
        return;
      }

      // Ошибки API: пробуем достать описание ошибки из тела ответа
      let errorMessage = `Ошибка HTTP ${response.status}`;
      try {
        const errorData = await response.json();
        if (errorData && errorData.message) {
          errorMessage = errorData.message;
        } else if (errorData && errorData.error) {
          errorMessage = errorData.error;
        }
      } catch (e) {
        // Тело не распарсилось — оставляем общее сообщение
      }

      callback(new Error(errorMessage));
    })
    .catch((err) => callback(err));
};
