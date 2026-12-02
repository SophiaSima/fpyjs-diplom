/**
 * Класс Yandex
 * Используется для управления облаком.
 * Имеет свойство HOST
 * */
class Yandex {
  static HOST = "https://cloud-api.yandex.net/v1/disk";

  /**
   * Метод формирования и сохранения токена для Yandex API
   * Если токена ещё нет — спрашивает у пользователя и сохраняет в localStorage.
   * После сохранения проверяет токен запросом к / (валидный токен → статус 200)
   */
  static getToken() {
    let token = prompt("Введите OAuth-токен Яндекс.Диска");
    if (!token) return false;

    createRequest({
      url: Yandex.HOST,
      headers: { Authorization: `OAuth ${token}` },
      callback: (err) => {
        if (err) {
          localStorage.removeItem("yandexToken");
          alert("Токен недействителен. Попробуйте ещё раз.");
          Yandex.getToken();
          return;
        }
        localStorage.setItem("yandexToken", token);
      },
    });

    return true;
  }

  /**
   * Метод загрузки файла в облако
   * * Загрузка по URL: Яндекс сам скачает файл с внешней ссылки (например, фото из VK)
   * и положит в указанную папку.
   * @param {string} path — путь в облаке, например 'photo/from_VK.jpg'
   * @param {string} url — прямая ссылка на файл
   * @param {function} callback — вызовется как callback(error || null)
   */
  static uploadFile(path, url, callback) {
    createRequest({
      url: `${Yandex.HOST}/resources/upload`,
      method: "POST",
      headers: {
        Authorization: `OAuth ${localStorage.getItem("yandexToken")}`,
      },
      data: { path, url },
      callback: (err) => {
        if (err) return callback(err.message);
        // Загрузка по URL асинхронная — проверяем появление файла
        Yandex.checkFileUploaded(path, callback);
      },
    });
  }

  /**
   * Вспомогательный метод: проверяет, появился ли файл в облаке
   * (загрузка по URL асинхронная — на проверку даём до 5 попыток)
   */
  static checkFileUploaded(path, callback, attempt = 0) {
    createRequest({
      url: `${Yandex.HOST}/resources`,
      headers: {
        Authorization: `OAuth ${localStorage.getItem("yandexToken")}`,
      },
      data: { path },
      callback: (err) => {
        if (!err) return callback(null);
        if (attempt < 5) {
          setTimeout(
            () => Yandex.checkFileUploaded(path, callback, attempt + 1),
            2000,
          );
        } else {
          callback("Файл не появился в облаке за отведённое время");
        }
      },
    });
  }

  /**
   * Метод удаления файла из облака
   * @param {string} path — путь к файлу в облаке
   * @param {function} callback — вызовется как callback(error || null)
   */
  static removeFile(path, callback) {
    createRequest({
      url: `${Yandex.HOST}/resources`,
      method: "DELETE",
      headers: {
        Authorization: `OAuth ${localStorage.getItem("yandexToken")}`,
      },
      data: { path },
      callback: (err) => callback(err ? err.message : null),
    });
  }

  /**
   * Метод получения всех загруженных файлов в облаке
   * @param {function} callback — вызовется как callback(files || null, error || null)
   */
  static getUploadedFiles(callback) {
    createRequest({
      url: `${Yandex.HOST}/resources/files`,
      headers: {
        Authorization: `OAuth ${localStorage.getItem("yandexToken")}`,
      },
      data: { limit: 100 },
      callback: (err, result) =>
        callback(err ? null : result.items, err ? err.message : null),
    });
  }

  /**
   * Метод скачивания файлов
   * Запрашивает ссылку для скачивания и сразу открывает её в новой вкладке.
   * @param {string} url — путь к файлу в облаке (например, 'photo/from_VK.jpg')
   */
  static downloadFileByUrl(url) {
    createRequest({
      url: `${Yandex.HOST}/resources/download`,
      headers: {
        Authorization: `OAuth ${localStorage.getItem("yandexToken")}`,
      },
      data: { path },
      callback: (err, result) => {
        if (err) return console.error("Ошибка скачивания:", err.message);
        window.open(result.href, "_blank");
      },
    });
  }
}
