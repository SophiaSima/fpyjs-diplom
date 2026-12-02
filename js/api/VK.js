/**
 * Класс VK
 * Управляет изображениями из VK. С помощью VK API.
 * С помощью этого класса будет выполняться загрузка изображений из vk.
 * Имеет свойства ACCESS_TOKEN и lastCallback
 * */
class VK {
  static ACCESS_TOKEN =
    "958eb5d439726565e9333aa30e50e0f937ee432e927f0dbd541c541887d919a7c56f95c04217915c32008";
  static lastCallback;

  /**
   * Получает изображения
   * */
  static get(id = "", callback) {
    VK.lastCallback = callback;

    const script = document.createElement("script");
    /**owner_id — ID пользователя,
     * album_id=profile — фото профиля,
     * rev=true — от новых к старым,
     * count=5 — сколько фото взять,
     * v=5.131 — версия API.
     */
    script.src =
      `https://api.vk.com/method/photos.get?` +
      `owner_id=${id}` +
      `&album_id=profile` +
      `&rev=true` +
      `&count=5` +
      `&access_token=${VK.ACCESS_TOKEN}` +
      `&v=5.131` +
      `&callback=VK.processData`;

    // Сохраняем ссылку, чтобы потом удалить этот скрипт
    VK.currentScript = script;
    document.body.appendChild(script);
  }

  /**
   * Передаётся в запрос VK API для обработки ответа.
   * Является обработчиком ответа от сервера.
   */
  static processData(result) {
    // Сначала удаляем скрипт — он уже выполнил свою задачу
    if (VK.currentScript && VK.currentScript.parentNode) {
      VK.currentScript.parentNode.removeChild(VK.currentScript);
      VK.currentScript = null;
    }

    // Проверяем наличие ошибки (закрытый профиль)
    if (result.error) {
      /**
       * 15 — доступ к альбому закрыт (профиль приватный или альбом скрыт).
       * 100 — неверные параметры (например, неверный owner_id).
       * 5 — неверный или истёкший токен.
       */
      const error = result.error;
      console.error(`VK API error: ${error.error_code}: ${error.error_msg}`);
      if (VK.lastCallback) {
        // Вызываем колбэк с ошибкой (можно передать null или специальный объект)
        VK.lastCallback(null, error);
      }
      return;
    }

    // Если ошибки нет, передаём массив фото
    if (
      VK.lastCallback &&
      result.response &&
      Array.isArray(result.response.items)
    ) {
      VK.lastCallback(result.response.items);
    } else {
      // На случай неожиданной структуры ответа
      console.warn("Unexpected VK API response structure", result);
      if (VK.lastCallback) {
        VK.lastCallback(null);
      }
    }
  }
}
