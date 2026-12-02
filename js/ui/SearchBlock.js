/**
 * Класс SearchBlock
 * Используется для взаимодействием со строкой ввода и поиска изображений
 * */
class SearchBlock {
  constructor(element) {
    this.element = $(element); // блок .search-block
    this.input = this.element.find("input");
    this.replaceButton = this.element.find(".replace");
    this.addButton = this.element.find(".add");

    this.registerEvents();
  }

  /**
   * Выполняет подписку на кнопки "Заменить" и "Добавить"
   * Клик по кнопкам выполняет запрос на получение изображений и отрисовывает их,
   * только клик по кнопке "Заменить" перед отрисовкой очищает все отрисованные ранее изображения
   */
  registerEvents() {
    this.replaceButton.on("click", () => this.search(true));
    this.addButton.on("click", () => this.search(false));
  }

  /**
   * Выполняет запрос к VK и отрисовывает результат.
   * При replace=true сначала очищает старые изображения.
   */
  search(replace) {
    const id = this.input.val().trim();

    if (id === "") {
      alert("Введите id пользователя");
      return;
    }

    VK.get(id, (photos, error) => {
      if (error) {
        console.error("VK API error:", error);
        alert("Не удалось получить изображения. Проверьте id пользователя.");
        return;
      }

      if (!photos || photos.length === 0) {
        alert("У пользователя нет доступных фотографий");
        return;
      }

      // Преобразуем ответ VK в единый формат { url }
      const images = photos.map((photo) => ({
        url: photo.photo_604,
      }));

      if (replace) {
        App.imageViewer.clear();
      }

      App.imageViewer.drawImages(images);
    });
  }
}
