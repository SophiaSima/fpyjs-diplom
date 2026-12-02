/**
 * Класс BaseModal
 * Используется как базовый класс всплывающего окна
 */
class BaseModal {
  constructor(element) {
    this.element = element; // jQuery-обёртка над корневым элементом окна
  }

  /**
   * Открывает всплывающее окно
   */
  open() {
    this.element.modal("show");
  }

  /**
   * Закрывает всплывающее окно
   */
  close() {
    this.element.modal("hide");
  }
}
