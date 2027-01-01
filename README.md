# Steam Price Capture

![Version](https://img.shields.io/badge/version-1.0.0-ff7eb3?style=flat-square)
![License](https://img.shields.io/badge/license-MIT-blue?style=flat-square)
![Tampermonkey](https://img.shields.io/badge/userscript-Tampermonkey%20%7C%20Violentmonkey-00485B?style=flat-square)


Пользовательский скрипт (Userscript) для браузера, который добавляет на страницы игр в магазине Steam кнопки для быстрого создания чистого скриншота блока с ценами и изданиями.

| Кнопки | Скриншот |
| :---: | :---: |
| [![Кнопки](screenshots/buttons-small.webp)](screenshots/buttons.webp) | [![Скриншот](screenshots/price-small.webp)](screenshots/price.webp) |

<sub>Нажмите на скриншот, чтобы открыть полноразмерное изображение.</sub>

## ✨ Возможности

- **Два режима работы:**
  - `📷` — сохраняет скриншот блока цен в формате **PNG** (`Название_игры_ГГГГ-ММ-ДД_ЧЧ-ММ-СС.png`).
  - `📋` — копирует скриншот сразу в **буфер обмена** для мгновенной отправки в мессенджеры (Telegram, Discord и др.) через `Ctrl+V` *(если браузер блокирует доступ к буферу, автоматически скачивает файл)*.
- **Чистый результат:** скрывает предупреждения о языке, возрастных ограничениях и пустые разделители без «прыжков» и моргания самой страницы.
- **Информативность:** добавляет на готовое изображение аккуратную шапку с названием игры и локальной датой/временем снимка.
- **Высокая чёткость:** рендеринг с учётом HiDPI-масштабирования (`scale >= 2`).

## 📦 Установка

1. Установите расширение для запуска пользовательских скриптов:
   - [Tampermonkey](https://www.tampermonkey.net/) (Chrome, Edge, Firefox, Opera, Safari)
   - или [Violentmonkey](https://violentmonkey.github.io/) (Chrome, Edge, Firefox)
2. Перейдите по прямой ссылке на установку скрипта:
   👉 **[Установить Steam Price Capture v1.0.0](https://raw.githubusercontent.com/hermanguilliman/steam-price-capture/main/steam-price-capture.user.js)**
3. Подтвердите установку в открывшейся вкладке менеджера скриптов.

## 🚀 Использование

1. Откройте любую страницу игры в Steam (`https://store.steampowered.com/app/...`).
2. Рядом с названием игры появятся две иконки: **`📷`** и **`📋`**.
3. Нажмите нужную иконку:
   - `⏳` — идёт создание снимка;
   - `✅` — готово (файл скачан или скопирован в буфер обмена);
   - `💾` — буфер обмена недоступен, изображение сохранено файлом;
   - `❌` — произошла ошибка (подробности в консоли браузера).

## 🛠 Зависимости

- [html2canvas](https://html2canvas.hertzen.com/) v1.4.1 (подключается автоматически через CDN `cdnjs.cloudflare.com` директивой `@require`).

## 🤝 Обратная связь и вклад в проект

Нашли баг или хотите предложить улучшение? Создайте [Issue](https://github.com/hermanguilliman/steam-price-capture/issues) или отправьте Pull Request.

## 📄 Лицензия

Проект распространяется под лицензией [MIT](LICENSE).  
Автор: [@hermanguilliman](https://github.com/hermanguilliman)