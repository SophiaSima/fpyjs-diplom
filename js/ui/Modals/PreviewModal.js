/**
 * Класс PreviewModal
 * Используется как обозреватель загруженный файлов в облако
 */
class PreviewModal extends BaseModal {
  constructor(element) {
    super(element);
    this.registerEvents();
  }

  /**
   * Добавляет следующие обработчики событий:
   * 1. Клик по крестику на всплывающем окне, закрывает его
   * 2. Клик по контроллерам изображения:
   * Отправляет запрос на удаление изображения, если клик был на кнопке delete
   * Скачивает изображение, если клик был на кнопке download
   */
  registerEvents() {
    // крестик закрывает окно
    this.element.find(".x.icon").on("click", () => this.close());

    // делегируем клики по контроллерам изображений
    this.element.on("click", ".image-container", (event) => {
      if (event.target.classList.contains("delete-button")) {
        const path = $(event.target)
          .closest(".image-container")
          .attr("data-path");

        Yandex.removeFile(path, (err) => {
          if (err) {
            console.error("Ошибка удаления", err);
            return;
          }
          // Обновляем список, чтобы удалённый файл исчез из окна
          Yandex.getUploadedFiles((data) => this.showImages(data));
        });
      }

      if (event.target.classList.contains("download-button")) {
        const path = $(event.target)
          .closest(".image-container")
          .attr("data-path");
        Yandex.downloadFileByUrl(path);
      }
    });
  }

  /**
   * Отрисовывает изображения в блоке всплывающего окна
   */
  showImages(data) {
    const content = this.element.find(".scrolling.content");
    // Очищаем все содержимое, метод из библиотеки JQuery
    content.empty();
    // Пока грузится список — показываем спиннер (он уже есть в разметке)
    content.append("<i class='asterisk loading icon massive'></i>");

    if (!data || data.length === 0) {
      content.empty();
      content.append("<p>Загруженных файлов нет</p>");
      return;
    }

    content.empty();
    data.forEach((item) => content.append(this.getImageInfo(item)));
  }

  /**
   * Форматирует дату в формате 2021-12-30T20:40:02+00:00(строка)
   * в формат «30 декабря 2021 г. в 23:40» (учитывая временной пояс)
   * */
  formatDate(date) {
    const d = new Date(date);
    const months = [
      "января",
      "февраля",
      "марта",
      "апреля",
      "мая",
      "июня",
      "июля",
      "августа",
      "сентября",
      "октября",
      "ноября",
      "декабря",
    ];
    const day = d.getDate();
    const month = months[d.getMonth()];
    const year = d.getFullYear();
    const hours = String(d.getHours()).padStart(2, "0");
    const minutes = String(d.getMinutes()).padStart(2, "0");

    return `${day} ${month} ${year} г. в ${hours}:${minutes}`;
  }

  /**
   * Возвращает разметку из изображения, таблицы с описанием данных изображения и кнопок контроллеров (удаления и скачивания)
   */
  getImageInfo(item) {
    // Имя файла — последний сегмент пути
    const name = item.name || item.path.split("/").pop();
    const created = this.formatDate(item.created);
    const size = (item.size / 1024).toFixed(1);

    return `
      <div class="image-container ui segment" data-path="${item.path}">
        <img class="ui rounded image" src="${item.preview || item.file}" alt="">
        <table class="ui very basic table">
          <tbody>
            <tr><td>Название</td><td>${name}</td></tr>
            <tr><td>Создан</td><td>${created}</td></tr>
            <tr><td>Размер</td><td>${size} Кб</td></tr>
          </tbody>
        </table>
        <div class="ui buttons">
          <div class="ui primary button download-button">Скачать</div>
          <div class="ui negative button delete-button">Удалить</div>
        </div>
      </div>
    `;
  }
}
