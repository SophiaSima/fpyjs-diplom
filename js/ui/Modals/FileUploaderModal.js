/**
 * Класс FileUploaderModal
 * Используется как всплывающее окно для загрузки изображений
 */
class FileUploaderModal extends BaseModal {
  constructor(element) {
    super(element);
    this.images = []; // текущий список полученных изображений из VK
    this.registerEvents();
  }

  /**
   * Добавляет следующие обработчики событий:
   * 1. Клик по крестику на всплывающем окне, закрывает его
   * 2. Клик по кнопке "Закрыть" на всплывающем окне, закрывает его
   * 3. Клик по кнопке "Отправить все файлы" на всплывающем окне, вызывает метод sendAllImages
   * 4. Клик по кнопке загрузке по контроллерам изображения:
   * убирает ошибку, если клик был по полю вода
   * отправляет одно изображение, если клик был по кнопке отправки
   */
  registerEvents() {
    // 1. Крестик закрывает окно
    this.element.find(".x.icon").on("click", () => this.close());

    // 2. Кнопка "Закрыть"
    this.element.find(".ui.close.button").on("click", () => this.close());

    // 3. Кнопка "Отправить все файлы"
    this.element
      .find(".ui.send-all.button")
      .on("click", () => this.sendAllImages());

    // 4. Делегируем клики по контроллерам изображений
    this.element.on("click", ".image-container", (event) => {
      // Клик по полю ввода — снимаем ошибку
      if (event.target.classList.contains("name-input")) {
        $(event.target).closest(".image-container").removeClass("error");
        return;
      }
      // Клик по кнопке загрузки — отправляем одно изображение
      if (event.target.classList.contains("upload-button")) {
        this.sendImage($(event.target).closest(".image-container"));
      }
    });
  }

  /**
   * Отображает все полученные изображения в теле всплывающего окна
   */
  showImages(images) {
    this.images = images;

    const content = this.element.find(".scrolling.content");
    content.empty();

    this.images.forEach((item) => {
      content.append(this.getImageHTML(item));
    });
  }

  /**
   * Формирует HTML разметку с изображением, полем ввода для имени файла и кнопкной загрузки
   */
  getImageHTML(item) {
    return `
      <div class="image-container ui segment" data-url="${item.url || item.photo_604}">
        <img class="ui rounded image" src="${item.url || item.photo_604}" alt="">
        <div class="ui action input">
          <input type="text" class="name-input" placeholder="Имя файла">
          <div class="ui primary button upload-button">Загрузить</div>
        </div>
      </div>`;
  }

  /**
   * Отправляет все изображения в облако
   */
  sendAllImages() {
    const containers = this.element.find(".image-container");

    // Если в поле ввода ничего не введено — подсвечиваем ошибку
    containers.each((index, el) => {
      const container = $(el);
      if (container.find(".name-input").val() === "") {
        container.addClass("error");
      }
    });

    // Отправляем все без ошибок, затем закрываем окно
    containers.not(".error").each((index, el) => {
      this.sendImage($(el));
    });

    this.close();
  }

  /**
   * Валидирует изображение и отправляет его на сервер
   */
  sendImage(imageContainer) {
    const path = imageContainer.find(".name-input").val();
    const url = imageContainer.attr("data-url");

    // Валидация: имя обязательно, иначе подсвечиваем ошибку
    if (path === "") {
      imageContainer.addClass("error");
      return;
    }

    Yandex.uploadFile(path, url, (err) => {
      if (err) {
        imageContainer.addClass("error");
        return;
      }
      // Успех: убираем контейнер из списка и подсвечиваем кнопку
      imageContainer.removeClass("error");
      imageContainer.find(".upload-button").addClass("disabled");
    });
  }
}
