// ==UserScript==
// @name         Steam Price Capture
// @name:ru      Steam Price Capture (Скриншот цен)
// @namespace    https://github.com/hermanguilliman/steam-price-capture
// @version      1.0.0
// @description  Saves or copies a clean screenshot of the Steam purchase/price block, hiding language and violence notices.
// @description:ru Сохраняет или копирует в буфер обмена чистый скриншот блока цен Steam, скрывая предупреждения о языке и контенте.
// @author       hermanguilliman
// @license      MIT
// @homepageURL  https://github.com/hermanguilliman/steam-price-capture
// @supportURL   https://github.com/hermanguilliman/steam-price-capture/issues
// @updateURL    https://raw.githubusercontent.com/hermanguilliman/steam-price-capture/main/steam-price-capture.user.js
// @downloadURL  https://raw.githubusercontent.com/hermanguilliman/steam-price-capture/main/steam-price-capture.user.js
// @match        https://store.steampowered.com/app/*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=steampowered.com
// @require      https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js
// @run-at       document-idle
// @grant        none
// ==/UserScript==

(function () {
    'use strict';

    const BTN_CONTAINER_ID = 'spc-action-buttons';

    function getLocalDateStrings(date = new Date()) {
        const pad = (n) => String(n).padStart(2, '0');
        const year = date.getFullYear();
        const month = pad(date.getMonth() + 1);
        const day = pad(date.getDate());
        const hours = pad(date.getHours());
        const minutes = pad(date.getMinutes());
        const seconds = pad(date.getSeconds());

        return {
            fileTimestamp: `${year}-${month}-${day}_${hours}-${minutes}-${seconds}`,
            displayDate: `${day}.${month}.${year} ${hours}:${minutes}`
        };
    }

    function buildFileName(rawGameName, fileTimestamp) {
        const safeName = rawGameName
            .replace(/[^a-zа-яё0-9\s_-]/gi, '')
            .trim()
            .replace(/\s+/g, '_') || 'steam_game';

        return `${safeName}_${fileTimestamp}.png`;
    }

    function downloadBlob(blob, fileName) {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.download = fileName;
        link.href = url;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    async function capturePurchaseArea(purchaseArea, rawGameName, displayDate) {
        const originalWidth = purchaseArea.offsetWidth;

        const canvas = await html2canvas(purchaseArea, {
            backgroundColor: '#1b2838',
            useCORS: true,
            logging: false,
            scale: Math.max(window.devicePixelRatio || 1, 2),
            onclone: (clonedDoc) => {
                const clonedArea = clonedDoc.getElementById('game_area_purchase');
                if (!clonedArea) return;

                const selectorsToHide = [
                    '.notice_box_top',
                    '.notice_box_content',
                    '.notice_box_bottom',
                    '.game_area_purchase_margin_spacer',
                    '.about_game_header'
                ];

                selectorsToHide.forEach((selector) => {
                    clonedArea.querySelectorAll(selector).forEach((el) => {
                        el.style.display = 'none';
                    });
                });

                clonedArea.style.boxSizing = 'content-box';
                clonedArea.style.width = `${originalWidth}px`;
                clonedArea.style.padding = '16px';
                clonedArea.style.borderRadius = '6px';

                const header = clonedDoc.createElement('div');
                header.style.cssText = [
                    'display: flex',
                    'justify-content: space-between',
                    'align-items: baseline',
                    'margin-bottom: 12px',
                    'padding-bottom: 8px',
                    'border-bottom: 1px solid rgba(255, 255, 255, 0.12)',
                    'font-family: "Motiva Sans", Arial, sans-serif'
                ].join(';');

                const titleSpan = clonedDoc.createElement('span');
                titleSpan.textContent = rawGameName;
                titleSpan.style.cssText = 'font-size: 18px; font-weight: 600; color: #ffffff;';

                const dateSpan = clonedDoc.createElement('span');
                dateSpan.textContent = displayDate;
                dateSpan.style.cssText = 'font-size: 12px; color: #8f98a0; margin-left: 12px; white-space: nowrap;';

                header.append(titleSpan, dateSpan);
                clonedArea.prepend(header);
            }
        });

        return new Promise((resolve, reject) => {
            canvas.toBlob((blob) => {
                if (blob) resolve(blob);
                else reject(new Error('Не удалось сформировать PNG-файл.'));
            }, 'image/png');
        });
    }

    function createActionButton(icon, title, onClick) {
        const btn = document.createElement('span');
        btn.textContent = icon;
        btn.title = title;
        btn.style.cssText = [
            'cursor: pointer',
            'font-size: 20px',
            'margin-left: 8px',
            'vertical-align: middle',
            'transition: opacity 0.15s ease',
            'user-select: none'
        ].join(';');

        btn.addEventListener('mouseenter', () => { btn.style.opacity = '0.7'; });
        btn.addEventListener('mouseleave', () => { btn.style.opacity = '1'; });
        btn.addEventListener('click', onClick);

        return btn;
    }

    function showTemporaryStatus(btn, statusIcon, originalIcon, delay = 1500) {
        btn.textContent = statusIcon;
        setTimeout(() => {
            btn.textContent = originalIcon;
        }, delay);
    }

    function init() {
        const appNameElement = document.getElementById('appHubAppName');
        if (!appNameElement || document.getElementById(BTN_CONTAINER_ID)) return;

        const rawGameName = appNameElement.textContent.trim();
        let isCapturing = false;

        const container = document.createElement('span');
        container.id = BTN_CONTAINER_ID;
        container.style.userSelect = 'none';

        async function handleAction(btn, originalIcon, mode) {
            if (isCapturing) return;

            const purchaseArea = document.getElementById('game_area_purchase');
            if (!purchaseArea) {
                alert('Блок с ценами не найден.');
                return;
            }

            isCapturing = true;
            btn.textContent = '⏳';

            try {
                const { fileTimestamp, displayDate } = getLocalDateStrings();
                const blob = await capturePurchaseArea(purchaseArea, rawGameName, displayDate);
                const fileName = buildFileName(rawGameName, fileTimestamp);

                if (mode === 'copy') {
                    try {
                        if (!navigator.clipboard || typeof ClipboardItem === 'undefined') {
                            throw new Error('Clipboard API недоступен');
                        }
                        await navigator.clipboard.write([
                            new ClipboardItem({ 'image/png': blob })
                        ]);
                        showTemporaryStatus(btn, '✅', originalIcon);
                    } catch (clipErr) {
                        console.warn('Ошибка буфера обмена, скачиваем файл:', clipErr);
                        downloadBlob(blob, fileName);
                        showTemporaryStatus(btn, '💾', originalIcon);
                    }
                } else {
                    downloadBlob(blob, fileName);
                    showTemporaryStatus(btn, '✅', originalIcon);
                }
            } catch (err) {
                console.error('Ошибка создания скриншота:', err);
                alert('Ошибка при создании скриншота.');
                showTemporaryStatus(btn, '❌', originalIcon);
            } finally {
                isCapturing = false;
            }
        }

        const saveBtn = createActionButton('📷', 'Сохранить цены как PNG', function () {
            handleAction(this, '📷', 'save');
        });

        const copyBtn = createActionButton('📋', 'Скопировать скриншот цен в буфер обмена', function () {
            handleAction(this, '📋', 'copy');
        });

        container.append(saveBtn, copyBtn);
        appNameElement.appendChild(container);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();