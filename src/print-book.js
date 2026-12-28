// Module in dùng chung cho hai ứng dụng kể chuyện:
// - APP Ke Chuyen Theo Tranh (kể chuyện theo tranh)
// - APP Ke Chuyen Truoc Khi Ngu (kể chuyện trước khi ngủ)
//
// Mục tiêu: in ra giấy để bố mẹ cùng bé đọc, không cần nhìn màn hình.
// Ba kiểu in:
//   - "sheet"  : 1 tờ A4 ngang chứa CẢ TRUYỆN (bìa + các tranh + trang cuối)
//                dạng trang truyện tranh, chữ kể in đè lên tranh — thuận tiện
//                nhất: mỗi truyện chỉ một tờ A4.
//   - "spread" : 2 trang A5 cạnh nhau trên 1 tờ A4 ngang (cắt đôi ra 2 tờ A5),
//                mỗi trang A5 kiểu sách tranh: ảnh tràn ngang + chữ ở dưới.
//   - "booklet": gấp A4 thành sách A5 (in 2 mặt, lật cạnh ngắn, gấp đôi tờ A4).
//
// Phong cách in tham khảo app "Truyện Tranh Cổ Tích":
//   - font Andika (dành cho trẻ học đọc), chữ nâu đậm, chữ cái đầu đỏ (drop cap)
//   - không nền/khung màu để tiết kiệm mực
//   - mọi ảnh cùng một tỉ lệ 16:9
//
// API:
//   const printBook = createPrintBook({ appName, storyAdapter, ... });
//   printBook.open(story)  -> mở bản xem trước bản in
//   printBook.close()      -> đóng
//   printBook.attachShortcut({ getStory, onNoStory }) -> bắt Ctrl+P / ⌘P
//
// storyAdapter (do từng app truyền vào) cung cấp nội dung:
//   pageCount(story)        -> number
//   title(story)            -> string
//   cover(story)            -> { kicker?, subtitle?, meta?, description?, hint?, art? }
//   pageImage(story, i)     -> { kind:'img', src, alt } | { kind:'svg', markup } | null
//   pageText(story, i)      -> string
//   pageExtra(story, i)     -> { prompt?, vocab?[] } | null   (tùy chọn)
//   closing(story)          -> { heading?, prompt?, footer? } | null (tùy chọn)

const $ = (sel, root = document) => (root ? root.querySelector(sel) : null);
const $$ = (sel, root = document) => (root ? Array.from(root.querySelectorAll(sel)) : []);

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function normalizeText(value) {
  return String(value ?? '').normalize('NFC');
}

function preloadImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(true);
    img.onerror = () => resolve(false);
    img.src = src;
  });
}

function makeArtBox(art) {
  const box = el('div', 'pb-art');
  if (!art) return box;
  if (art.kind === 'img' && art.src) {
    const img = document.createElement('img');
    img.className = 'pb-art-img';
    img.src = art.src;
    img.alt = art.alt || '';
    img.loading = 'eager';
    box.appendChild(img);
  } else if (art.kind === 'svg' && art.markup) {
    box.innerHTML = art.markup;
  }
  return box;
}

/* ================== Dựng nội dung từng phần của truyện ================== */

function makeCoverBody(item) {
  const body = el('div', 'pb-cover-body');
  body.appendChild(el('p', 'pb-cover-kicker', normalizeText(item.cover.kicker || 'Sách tranh cho bé')));
  body.appendChild(el('h1', 'pb-cover-title', normalizeText(item.cover.title || item.title || '')));
  if (item.cover.subtitle) body.appendChild(el('p', 'pb-cover-subtitle', normalizeText(item.cover.subtitle)));
  if (item.cover.meta) body.appendChild(el('p', 'pb-cover-meta', normalizeText(item.cover.meta)));
  if (item.cover.description) body.appendChild(el('p', 'pb-cover-desc', normalizeText(item.cover.description)));
  if (item.cover.hint) body.appendChild(el('p', 'pb-cover-hint', normalizeText(item.cover.hint)));
  return body;
}

function makeCoverNode(item) {
  const node = el('div', 'pb-cover');
  if (item.art) {
    const art = makeArtBox(item.art);
    art.classList.add('pb-cover-art');
    node.appendChild(art);
  }
  node.appendChild(makeCoverBody(item));
  return node;
}

function makeContentNode(item) {
  // Trang A5 kiểu sách tranh: ảnh tràn ngang trang ở trên, chữ kể bên dưới.
  const node = el('div', 'pb-content');
  if (item.art) {
    const artBox = makeArtBox(item.art);
    artBox.classList.add('pb-visual');
    node.appendChild(artBox);
  } else {
    node.classList.add('is-textonly');
  }

  const textBox = el('div', 'pb-text');
  textBox.appendChild(el('p', 'pb-text-p', normalizeText(item.text)));
  node.appendChild(textBox);

  if (item.extra) {
    if (item.extra.prompt) {
      const promptBox = el('div', 'pb-promptbox');
      promptBox.appendChild(el('p', 'pb-prompt', `💬 ${normalizeText(item.extra.prompt)}`));
      node.appendChild(promptBox);
    }
    if (Array.isArray(item.extra.vocab) && item.extra.vocab.length) {
      const vocabRow = el('div', 'pb-vocabrow');
      for (const word of item.extra.vocab) {
        vocabRow.appendChild(el('span', 'pb-vocabtag', normalizeText(`# ${word}`)));
      }
      node.appendChild(vocabRow);
    }
  }
  return node;
}

function makeClosingNode(item) {
  const node = el('div', 'pb-closing');
  node.appendChild(el('p', 'pb-closing-kicker', normalizeText(`${item.appName} · ${item.title || ''}`)));
  if (item.closing.heading) node.appendChild(el('h2', 'pb-closing-title', normalizeText(item.closing.heading)));
  if (item.closing.prompt) node.appendChild(el('p', 'pb-closing-text', normalizeText(item.closing.prompt)));
  if (item.closing.footer) node.appendChild(el('p', 'pb-goodnight', normalizeText(item.closing.footer)));
  return node;
}

/* ================== Trang A4 "cả truyện tranh" (chữ in đè tranh) ================== */

function makePanelNode(item, cols) {
  const panel = el('div', 'pb-panel');
  panel.classList.add(`pb-panel--${item.kind}`);
  panel.classList.add(`pb-cols-${cols}`);
  if (item.kind === 'cover') {
    if (item.art) {
      const art = makeArtBox(item.art);
      art.classList.add('pb-panel-art');
      panel.appendChild(art);
    }
    const cap = el('div', 'pb-panel-cap pb-panel-cap--cover');
    const body = makeCoverBody(item);
    body.classList.add('pb-panel-cover-body');
    cap.appendChild(body);
    panel.appendChild(cap);
    return panel;
  }
  if (item.kind === 'closing') {
    const close = makeClosingNode(item);
    close.classList.add('pb-panel-closing');
    panel.appendChild(close);
    return panel;
  }
  // Trang nội dung: ảnh làm nền, chữ kể in đè lên ảnh (chữ nâu + quầng kem).
  if (item.art) {
    const art = makeArtBox(item.art);
    art.classList.add('pb-panel-art');
    panel.appendChild(art);
  }
  const cap = el('div', 'pb-panel-cap');
  cap.appendChild(el('p', 'pb-panel-text', normalizeText(item.text)));
  if (item.extra) {
    if (item.extra.prompt) {
      cap.appendChild(el('p', 'pb-panel-prompt', `💬 ${normalizeText(item.extra.prompt)}`));
    }
    if (Array.isArray(item.extra.vocab) && item.extra.vocab.length) {
      cap.appendChild(el('p', 'pb-panel-vocab', normalizeText(item.extra.vocab.map((w) => `# ${w}`).join('  ·  '))));
    }
  }
  panel.appendChild(cap);
  if (item.label) panel.appendChild(el('span', 'pb-panel-number', item.label));
  return panel;
}

/* ================== Bố cục tờ in ================== */

// Lưới chế độ "cả truyện trên A4":
//   - A4 ngang: tối đa 2 cột × 3 hàng = 6 khung/tờ
//   - A4 đứng : tối đa 1 cột × 2 hàng = 2 khung/tờ
const SHEET_COLS = 2;
const SHEET_ROWS = 3;
const SHEET_PANELS_PER_SHEET = SHEET_COLS * SHEET_ROWS;
const PORTRAIT_COLS = 1;
const PORTRAIT_ROWS = 2;
const PORTRAIT_PANELS_PER_SHEET = PORTRAIT_COLS * PORTRAIT_ROWS;

function isPortraitMode(mode) {
  return mode === 'sheet-portrait';
}

/**
 * Bỏ trang kết (closing) nếu nó đứng một mình trên một tờ (không liên quan nội dung truyện).
 * Ví dụ: truyện có bìa + 5 trang + trang kết, lưới A4 ngang 6 khung/tờ: tờ 1 đầy 6 khung,
 * trang kết lẻ sang tờ 2 một mình -> bỏ trang kết.
 * Chế độ 2 trang A5/tờ: trang kết lẻ trên tờ A4 cuối (không có trang A5 nào khác) -> bỏ.
 */
function dropLonelyClosing(items, mode) {
  if (!items.length) return items;
  const last = items[items.length - 1];
  if (last.kind !== 'closing') return items;

  let perSheet;
  if (mode === 'sheet-portrait') perSheet = PORTRAIT_PANELS_PER_SHEET;
  else if (mode === 'sheet') perSheet = SHEET_PANELS_PER_SHEET;
  else if (mode === 'spread') perSheet = 2; // 2 trang A5/tờ
  else return items; // booklet: trang kết luôn cặp với trang khác

  const closingSheet = Math.floor((items.length - 1) / perSheet);
  const itemsOnClosingSheet = items.length - closingSheet * perSheet;
  if (itemsOnClosingSheet !== 1) return items;
  const withoutClosing = items.slice(0, -1);
  if (withoutClosing.length === 0) return items;
  return withoutClosing;
}

function computeSheetCounts(items, mode) {
  const pageCount = items.length;
  if (mode === 'sheet' || mode === 'sheet-portrait') {
    const perSheet = isPortraitMode(mode) ? PORTRAIT_PANELS_PER_SHEET : SHEET_PANELS_PER_SHEET;
    const sheets = Math.max(1, Math.ceil(pageCount / perSheet));
    return {
      sheets,
      faces: sheets,
      blanks: sheets * perSheet - pageCount,
      columns: isPortraitMode(mode) ? PORTRAIT_COLS : SHEET_COLS,
      rows: isPortraitMode(mode) ? PORTRAIT_ROWS : SHEET_ROWS,
    };
  }
  if (mode === 'booklet') {
    const pad = (4 - (pageCount % 4)) % 4;
    const total = pageCount + pad;
    const sheets = total / 4;
    return { sheets, faces: sheets * 2, blanks: pad };
  }
  const sheets = Math.ceil(pageCount / 2);
  return { sheets, faces: sheets, blanks: sheets * 2 - pageCount };
}

function layoutSheets(items, mode) {
  const pageCount = items.length;
  const out = [];
  if (mode === 'sheet' || mode === 'sheet-portrait') {
    const perSheet = isPortraitMode(mode) ? PORTRAIT_PANELS_PER_SHEET : SHEET_PANELS_PER_SHEET;
    const cols = isPortraitMode(mode) ? PORTRAIT_COLS : SHEET_COLS;
    const rows = isPortraitMode(mode) ? PORTRAIT_ROWS : SHEET_ROWS;
    for (let start = 0; start < pageCount; start += perSheet) {
      const chunk = items.slice(start, start + perSheet);
      out.push({ face: null, sheet: start / perSheet + 1, pages: chunk, columns: cols, rows });
    }
    return out;
  }
  if (mode === 'booklet') {
    const pad = (4 - (pageCount % 4)) % 4;
    const total = pageCount + pad;
    const sheets = total / 4;
    const get = (n) => {
      const index = n - 1;
      return index >= 0 && index < pageCount ? items[index] : null;
    };
    for (let i = 0; i < sheets; i += 1) {
      out.push({ face: 'front', sheet: i + 1, pages: [get(total - 2 * i), get(1 + 2 * i)] });
      out.push({ face: 'back', sheet: i + 1, pages: [get(2 + 2 * i), get(total - 1 - 2 * i)] });
    }
    return out;
  }
  for (let i = 0; i < pageCount; i += 2) {
    out.push({ face: null, sheet: i / 2 + 1, pages: [items[i], items[i + 1] || null] });
  }
  return out;
}

/** Chế độ 1 tờ A4 "cả truyện tranh" chỉ dùng khi mọi trang đều có ảnh và truyện ngắn. */
function isSheetAvailable(items) {
  if (items.length < 2 || items.length > 9) return false;
  return items.filter((it) => it.kind === 'content').every((it) => Boolean(it.art));
}

export function createPrintBook(options) {
  const {
    appName,
    storyAdapter,
    printRoot,
    sheetsEl,
    infoEl,
    hintEl,
    modeEl,
    defaultMode = 'sheet',
    variant = '',
    onBeforeOpen,
    onClose,
  } = options;

  if (printRoot && variant) {
    printRoot.classList.add(`pb-variant-${variant}`);
  }

  const MODE_HINTS = {
    sheet: 'Chọn khổ A4 · hướng ngang (Landscape) · lưới tối đa 2 cột × 3 hàng (6 khung/tờ); truyện dài hơn tự sang tờ A4 tiếp theo.',
    'sheet-portrait': 'Chọn khổ A4 · hướng đứng (Portrait) · lưới tối đa 1 cột × 2 hàng (2 khung/tờ); truyện dài hơn tự sang tờ A4 tiếp theo.',
    spread: 'Chọn khổ A4 · hướng ngang (Landscape) · 2 trang A5 cạnh nhau trên 1 tờ A4, rồi cắt đôi thành 2 tờ A5.',
    booklet: 'In 2 mặt · lật cạnh ngắn (Flip on short edge) · rồi gấp đôi tờ A4 thành sách A5.',
  };

  const state = {
    open: false,
    opening: false,
    mode: defaultMode,
    story: null,
    itemsBase: [],
    itemsSheet: [],
    itemsPortrait: [],
    itemsSpread: [],
    itemsBooklet: [],
    sheetAvailable: false,
    sheetCounts: null,
  };

  function itemsForMode(mode) {
    if (mode === 'sheet') return state.itemsSheet;
    if (mode === 'sheet-portrait') return state.itemsPortrait;
    if (mode === 'spread') return state.itemsSpread;
    if (mode === 'booklet') return state.itemsBooklet;
    return state.itemsBase;
  }

  /** Dựng danh sách các phần của truyện: bìa, các trang nội dung, trang cuối. */
  function buildItems(story) {
    const items = [];
    const total = storyAdapter.pageCount(story);
    const title = storyAdapter.title(story);

    const cover = storyAdapter.cover ? storyAdapter.cover(story) : null;
    if (cover) {
      items.push({
        kind: 'cover',
        index: -1,
        label: '',
        title,
        appName,
        cover: { ...cover, title: cover.title || title },
        art: cover.art || null,
      });
    }
    for (let i = 0; i < total; i += 1) {
      items.push({
        kind: 'content',
        index: i,
        label: '',
        title,
        text: normalizeText(storyAdapter.pageText ? storyAdapter.pageText(story, i) : ''),
        art: storyAdapter.pageImage ? storyAdapter.pageImage(story, i) : null,
        extra: storyAdapter.pageExtra ? storyAdapter.pageExtra(story, i) : null,
      });
    }
    const closing = storyAdapter.closing ? storyAdapter.closing(story) : null;
    if (closing) {
      items.push({ kind: 'closing', index: -1, label: '', title, appName, closing });
    }

    // Đánh số: chỉ các trang nội dung, dạng "Trang 1/M".
    const contentCount = items.filter((it) => it.index >= 0).length;
    let n = 0;
    for (const it of items) {
      if (it.index >= 0) {
        n += 1;
        it.label = `Trang ${n}/${contentCount}`;
      }
    }
    return items;
  }

  function makePageElement(item) {
    const pageEl = el('div', 'pb-page');
    pageEl.dataset.pageIndex = item.index >= 0 ? String(item.index) : '';
    pageEl.dataset.kind = item.kind;
    let node;
    if (item.kind === 'cover') node = makeCoverNode(item);
    else if (item.kind === 'closing') node = makeClosingNode(item);
    else node = makeContentNode(item);
    pageEl.appendChild(node);
    if (item.label) pageEl.appendChild(el('span', 'pb-page-number', item.label));
    return pageEl;
  }

  function infoText(story, items, mode) {
    const title = normalizeText(storyAdapter.title(story));
    const contentCount = items.filter((it) => it.index >= 0).length;
    const counts = computeSheetCounts(items, mode);
    if (mode === 'sheet') {
      return `${title} · ${contentCount} trang nội dung · CẢ TRUYỆN trên ${counts.sheets} tờ A4 (1 mặt, tối đa 2 cột × 3 hàng) · chữ in trên tranh`;
    }
    if (mode === 'sheet-portrait') {
      return `${title} · ${contentCount} trang nội dung · CẢ TRUYỆN trên ${counts.sheets} tờ A4 đứng (1 mặt, tối đa 1 cột × 2 hàng) · chữ in trên tranh`;
    }
    if (mode === 'booklet') {
      const padText = counts.blanks ? ` + ${counts.blanks} trang trắng bù` : '';
      return `${title} · ${contentCount} trang nội dung${padText} · ${counts.sheets} tờ A4 (${counts.faces} mặt in) · gấp A4 thành sách A5`;
    }
    return `${title} · ${contentCount} trang nội dung · ${counts.sheets} tờ A4 · 2 trang A5/tờ (A4 ngang, cắt đôi)`;
  }

  function setModeAvailability(available) {
    if (!modeEl) return;
    for (const value of ['sheet', 'sheet-portrait']) {
      const opt = modeEl.querySelector(`option[value="${value}"]`);
      if (!opt) continue;
      opt.disabled = !available;
      if (value === 'sheet') {
        opt.textContent = available
          ? '1 tờ A4 ngang — cả truyện tranh (chữ trên tranh)'
          : '1 tờ A4 ngang — cả truyện tranh (chỉ cho truyện có ảnh ngắn)';
      } else {
        opt.textContent = available
          ? '1 tờ A4 đứng — cả truyện tranh (1 cột × 2 hàng)'
          : '1 tờ A4 đứng — cả truyện tranh (chỉ cho truyện có ảnh ngắn)';
      }
    }
  }

  function render() {
    if (!sheetsEl || !state.story) return;
    const mode = state.mode;
    const items = itemsForMode(mode);
    const counts = computeSheetCounts(items, mode);
    state.sheetCounts = counts;
    const layout = layoutSheets(items, mode);
    const isComic = mode === 'sheet' || mode === 'sheet-portrait';

    sheetsEl.innerHTML = '';
    for (const sheetDef of layout) {
      const sheetEl = el('div', 'pb-sheet');
      if (sheetDef.face) {
        const badges = el('div', 'pb-sheet-badges');
        badges.setAttribute('aria-hidden', 'true');
        badges.appendChild(el('span', 'pb-face-label', sheetDef.face === 'front' ? 'Mặt trước' : 'Mặt sau'));
        badges.appendChild(el('span', 'pb-sheet-number', `Tờ ${sheetDef.sheet}/${counts.sheets}`));
        sheetEl.appendChild(badges);
      }
      if (isComic) {
        sheetEl.classList.add('pb-sheet--comic');
        sheetEl.style.setProperty('--cols', String(sheetDef.columns));
        sheetEl.style.setProperty('--rows', String(sheetDef.rows));
        for (const item of sheetDef.pages) {
          sheetEl.appendChild(makePanelNode(item, sheetDef.columns));
        }
        // Bù ô trống cho đủ lưới.
        const fill = sheetDef.columns * sheetDef.rows - sheetDef.pages.length;
        for (let k = 0; k < fill; k += 1) {
          sheetEl.appendChild(el('div', 'pb-panel pb-panel--blank'));
        }
      } else {
        for (const item of sheetDef.pages) {
          if (item) sheetEl.appendChild(makePageElement(item));
          else sheetEl.appendChild(el('div', 'pb-page is-blank'));
        }
      }
      sheetsEl.appendChild(sheetEl);
    }

    if (infoEl) infoEl.textContent = infoText(state.story, items, mode);
    if (hintEl) hintEl.textContent = MODE_HINTS[mode] || '';
  }

  async function open(story) {
    if (!printRoot || !story || state.open || state.opening) return;
    state.opening = true;
    try {
      if (typeof onBeforeOpen === 'function') onBeforeOpen();

      state.story = story;
      state.itemsBase = buildItems(story);
      state.itemsSheet = dropLonelyClosing(state.itemsBase, 'sheet');
      state.itemsPortrait = dropLonelyClosing(state.itemsBase, 'sheet-portrait');
      state.itemsSpread = dropLonelyClosing(state.itemsBase, 'spread');
      state.itemsBooklet = state.itemsBase;
      state.sheetAvailable = isSheetAvailable(state.itemsBase);
      state.mode = state.sheetAvailable
        ? (['sheet', 'sheet-portrait', 'spread', 'booklet'].includes(defaultMode) ? defaultMode : 'sheet')
        : 'spread';
      setModeAvailability(state.sheetAvailable);

      // Nạp sẵn ảnh để bản in không bị trắng trang.
      const imageNodes = [];
      for (const it of state.itemsBase) {
        if (it.art && it.art.kind === 'img' && it.art.src) imageNodes.push(it.art.src);
      }
      await Promise.all(imageNodes.map(preloadImage));

      if (storyAdapter.afterOpen) storyAdapter.afterOpen(story, state.itemsBase);
      state.open = true;
      if (modeEl) modeEl.value = state.mode;
      printRoot.setAttribute('aria-hidden', 'false');
      document.body.classList.add('print-preview');
      document.body.classList.toggle('print-booklet', state.mode === 'booklet');
      document.body.classList.toggle('print-comic', state.mode === 'sheet');
      document.body.classList.toggle('print-comic-portrait', state.mode === 'sheet-portrait');
      render();
      const scroller = $('.pb-scroll', printRoot);
      if (scroller) scroller.scrollTop = 0;
      const btn = $('#btnPrintNow', printRoot);
      if (btn) btn.focus();
    } finally {
      state.opening = false;
    }
  }

  function close() {
    if (!state.open) return;
    state.open = false;
    state.story = null;
    state.itemsBase = [];
    state.itemsSheet = [];
    state.itemsPortrait = [];
    state.itemsSpread = [];
    state.itemsBooklet = [];
    state.sheetCounts = null;
    printRoot.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('print-preview', 'print-booklet', 'print-comic', 'print-comic-portrait');
    if (sheetsEl) sheetsEl.innerHTML = '';
    if (typeof onClose === 'function') onClose();
  }

  function setMode(mode) {
    let next = ['sheet', 'sheet-portrait', 'spread', 'booklet'].includes(mode) ? mode : 'spread';
    if ((next === 'sheet' || next === 'sheet-portrait') && !state.sheetAvailable) next = 'spread';
    state.mode = next;
    if (modeEl) modeEl.value = next;
    document.body.classList.toggle('print-booklet', next === 'booklet');
    document.body.classList.toggle('print-comic', next === 'sheet');
    document.body.classList.toggle('print-comic-portrait', next === 'sheet-portrait');
    if (state.open) {
      render();
      const scroller = printRoot ? $('.pb-scroll', printRoot) : null;
      if (scroller) scroller.scrollTop = 0;
    }
  }

  function bind() {
    if (!printRoot) return;
    const btnNow = $('#btnPrintNow', printRoot);
    if (btnNow) btnNow.addEventListener('click', () => window.print());
    const btnClose = $('#btnPrintClose', printRoot);
    if (btnClose) btnClose.addEventListener('click', () => close());
    if (modeEl) modeEl.addEventListener('change', () => setMode(modeEl.value));
    printRoot.addEventListener('click', (ev) => {
      if (ev.target === printRoot) close();
    });
    document.addEventListener('keydown', (ev) => {
      if (!state.open) return;
      if (ev.key === 'Escape') {
        ev.preventDefault();
        close();
      }
    });
  }

  /**
   * Bắt Ctrl+P / ⌘P ở bất kỳ đâu trong app:
   * - Đang mở truyện -> mở bản xem trước bản in (không mở hộp in thô của trình duyệt).
   * - Đang ở thư viện -> chặn in trang web, gọi onNoStory() để app báo mở truyện trước.
   * - Đang mở bản xem trước -> để trình duyệt in bản xem trước như bình thường.
   */
  function attachShortcut({ getStory, onNoStory }) {
    document.addEventListener('keydown', (ev) => {
      if (!(ev.ctrlKey || ev.metaKey)) return;
      if (ev.key.toLowerCase() !== 'p') return;
      if (state.open) return;
      ev.preventDefault();
      const story = typeof getStory === 'function' ? getStory() : null;
      if (!story) {
        if (typeof onNoStory === 'function') onNoStory();
        return;
      }
      open(story);
    });
  }

  bind();

  return { open, close, setMode, isOpen: () => state.open, attachShortcut };
}
