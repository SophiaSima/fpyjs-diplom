/**
 * Класс ImageViewer
 * Используется для взаимодействием блоком изображений
 * */
class ImageViewer {
  constructor(element) {
    // Блок .image-wrapper
    this.element = $(element);

    // Кешируем нужные элементы
    this.imagesRow = this.element.find(".images-list .ui.grid .row").first();
    this.selectAllButton = this.element.find(".select-all");
    this.showUploadedButton = this.element.find(".show-uploaded-files");
    this.sendButton = this.element.find(".send");
    this.previewImage = this.element.find("img.ui.fluid.image");

    this.registerEvents();
  }

  /**
   * Добавляет следующие обработчики событий:
   * 1. Клик по изображению меняет класс активности у изображения
   * 2. Двойной клик по изображению отображает изображаения в блоке предпросмотра
   * 3. Клик по кнопке выделения всех изображений проверяет у всех ли изображений есть класс активности?
   * Добавляет или удаляет класс активности у всех изображений
   * 4. Клик по кнопке "Посмотреть загруженные файлы" открывает всплывающее окно просмотра загруженных файлов
   * 5. Клик по кнопке "Отправить на диск" открывает всплывающее окно для загрузки файлов
   */
  registerEvents() {
    // 1. Клик по изображению — переключаем класс активности
    this.imagesRow.on("click", ".image-container", (event) => {
      $(event.currentTarget).toggleClass("active");
      this.checkButtonText();
    });

    // 2. Двойной клик — показываем изображение в блоке предпросмотра
    this.imagesRow.on("dblclick", ".image-container", (event) => {
      const url = $(event.currentTarget).attr("data-url");
      this.previewImage.attr("src", url);
    });

    // 3. «Выбрать всё»: если выделены все — снимаем выделение, иначе выделяем все
    this.selectAllButton.on("click", () => {
      const images = this.imagesRow.find(".image-container");
      const allActive =
        images.length > 0 && images.filter(".active").length === images.length;
      images.toggleClass("active", !allActive);
      this.checkButtonText();
    });

    // 4. «Посмотреть загруженные файлы» — открываем окно просмотра
    this.showUploadedButton.on("click", () => {
      Yandex.getUploadedFiles((files, err) => {
        if (err) {
          console.error("Не удалось получить файлы:", err);
          return;
        }
        App.previewModal.showImages(files);
        App.previewModal.open();
      });
    });

    // 5. «Отправить на диск» — передаём выбранные изображения в окно загрузки
    this.sendButton.on("click", () => {
      const selected = this.imagesRow
        .find(".image-container.active")
        .toArray()
        .map((el) => ({
          url: $(el).attr("data-url"),
        }));

      if (selected.length === 0) return;

      App.fileUploaderModal.showImages(selected);
      App.fileUploaderModal.open();
    });
  }

  /**
   * Очищает отрисованные изображения
   */
  clear() {
    this.imagesRow.empty();
    this.checkButtonText();
  }

  /**
   * Отрисовывает изображения.
   */
  drawImages(images) {
    images.forEach((item) => {
      const url = item.url || item.photo_604;
      this.imagesRow.append(`
        <div class="column image-container" data-url="${url}">
          <img class="ui rounded image" src="${url}" alt="">
        </div>`);
    });
    this.checkButtonText();
  }

  /**
   * Контроллирует кнопки выделения всех изображений и отправки изображений на диск
   */
  checkButtonText() {
    const images = this.imagesRow.find(".image-container");
    const active = images.filter(".active");

    // Нет изображений — обе кнопки неактивны
    this.selectAllButton.toggleClass("disabled", images.length === 0);
    this.sendButton.toggleClass("disabled", active.length === 0);

    // Подпись «Выбрать всё» меняется в зависимости от состояния
    if (images.length > 0 && active.length === images.length) {
      this.selectAllButton.text("Снять выделение");
    } else {
      this.selectAllButton.text("Выбрать всё");
    }
  }
}
