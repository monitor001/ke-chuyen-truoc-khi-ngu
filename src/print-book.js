// Module in dùng chung cho hai ứng dụng kể chuyện:
// - APP Ke Chuyen Theo Tranh (kể chuyện theo tranh)
// - APP Ke Chuyen Truoc Khi Ngu (kể chuyện trước khi ngủ)
//
// Mục tiêu: in ra giấy khổ A4 để bố mẹ cùng bé đọc, không cần nhìn màn hình.
// Mỗi tờ A4 ngang (297 × 210 mm) gồm 2 trang A5 (148 × 210 mm) đặt cạnh nhau,
// đúng cỡ sách tranh để cầm đọc cùng bé. Hai kiểu in:
//   - "spread" : 2 trang A5/tờ (mặc định — cắt đôi tờ A4 thành 2 trang A5)
//   - "booklet": gấp A4 thành sách A5 (in 2 mặt, lật cạnh ngắn, gấp đôi tờ A4)
//
// Phong cách in tham khảo app "Truyện Tranh Cổ Tích":
//   - trang giấy trắng, ảnh tràn hết chiều ngang trang (như sách tranh in thật)
//   - chữ kể in trực tiếp trên trang bằng font Andika (thân thiện trẻ em),
//     màu nâu đậm, chữ cái đầu lớn màu đỏ (drop cap)
//   - không khung/ô màu nền để tiết kiệm mực
//   - mọi ảnh (bìa + nội dung) cùng một tỉ lệ 16:9 cố định
//
// API:
//   const printBook = createPrintBook({ appName, appIcon, storyAdapter, ... });
//   printBook.open(story)  -> mở bản xem trước bản in
//   printBook.close()      -> đóng
//   printBook.attachShortcut({ getStory, onNoStory }) -> bắt Ctrl+P / ⌘P
//
// storyAdapter (do từng app truyền vào) cung cấp nội dung:
//   pageCount(story)        -> number
//   title(story)            -> string
//   cover(story)            -> { subtitle?, meta?, description?, hint?, art?: {kind:'img',src,alt}|{kind:'svg',markup} }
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

function makeCoverNode(adapterTitle, cover) {
  const node = el('div', 'pb-cover');
  if (cover.art) {
    const art = makeArtBox(cover.art);
    art.classList.add('pb-cover-art');
    node.appendChild(art);
  }
  const body = el('div', 'pb-cover-body');
  body.appendChild(el('p', 'pb-cover-kicker', normalizeText(cover.kicker || 'Sách tranh cho bé')));
  body.appendChild(el('h1', 'pb-cover-title', normalizeText(cover.title || adapterTitle || '')));
  if (cover.subtitle) body.appendChild(el('p', 'pb-cover-subtitle', normalizeText(cover.subtitle)));
  if (cover.meta) body.appendChild(el('p', 'pb-cover-meta', normalizeText(cover.meta)));
  if (cover.description) body.appendChild(el('p', 'pb-cover-desc', normalizeText(cover.description)));
  if (cover.hint) body.appendChild(el('p', 'pb-cover-hint', normalizeText(cover.hint)));
  node.appendChild(body);
  return node;
}

function makeContentNode(adapter, story, i) {
  // Giống sách tranh in: ảnh tràn ngang trang ở trên, chữ kể in ngay bên dưới
  // bằng font Andika, màu nâu đậm, chữ cái đầu to màu đỏ.
  const node = el('div', 'pb-content');

  const art = adapter.pageImage ? adapter.pageImage(story, i) : null;
  if (art) {
    const artBox = makeArtBox(art);
    artBox.classList.add('pb-visual');
    node.appendChild(artBox);
  }

  const text = adapter.pageText ? adapter.pageText(story, i) : '';
  const textBox = el('div', 'pb-text');
  if (!art) node.classList.add('is-textonly');
  textBox.appendChild(el('p', 'pb-text-p', normalizeText(text)));
  node.appendChild(textBox);

  const extra = adapter.pageExtra ? adapter.pageExtra(story, i) : null;
  if (extra) {
    if (extra.prompt) {
      const promptBox = el('div', 'pb-promptbox');
      promptBox.appendChild(el('p', 'pb-prompt', `💬 ${normalizeText(extra.prompt)}`));
      node.appendChild(promptBox);
    }
    if (Array.isArray(extra.vocab) && extra.vocab.length) {
      const vocabRow = el('div', 'pb-vocabrow');
      for (const word of extra.vocab) {
        vocabRow.appendChild(el('span', 'pb-vocabtag', normalizeText(`# ${word}`)));
      }
      node.appendChild(vocabRow);
    }
  }
  return node;
}

function makeClosingNode(appName, story, closing) {
  if (!closing) return null;
  const node = el('div', 'pb-closing');
  node.appendChild(el('p', 'pb-closing-kicker', normalizeText(`${appName} · ${story.title || ''}`)));
  if (closing.heading) node.appendChild(el('h2', 'pb-closing-title', normalizeText(closing.heading)));
  if (closing.prompt) node.appendChild(el('p', 'pb-closing-text', normalizeText(closing.prompt)));
  if (closing.footer) node.appendChild(el('p', 'pb-goodnight', normalizeText(closing.footer)));
  return node;
}

/* ================== Bố cục tờ in ================== */

function computeSheetCounts(pageCount, mode) {
  if (mode === 'a5') {
    return { sheets: pageCount, faces: pageCount, blanks: 0 };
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
  if (mode === 'a5') {
    for (let i = 0; i < pageCount; i += 1) {
      out.push({ face: null, sheet: i + 1, pages: [items[i]] });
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

export function createPrintBook(options) {
  const {
    appName,
    storyAdapter,
    printRoot,
    sheetsEl,
    infoEl,
    hintEl,
    modeEl,
    defaultMode = 'spread',
    variant = '',
    onBeforeOpen,
    onClose,
  } = options;

  if (printRoot && variant) {
    printRoot.classList.add(`pb-variant-${variant}`);
  }

  const MODE_HINTS = {
    a5: 'Chọn khổ A5 · hướng dọc (Portrait) · mỗi trang A5 in trên một tờ A5.',
    spread: 'Chọn khổ A4 · hướng ngang (Landscape) · rồi cắt đôi tờ giấy thành 2 trang A5.',
    booklet: 'In 2 mặt · lật cạnh ngắn (Flip on short edge) · rồi gấp đôi tờ A4 theo chiều dọc.',
  };

  const state = {
    open: false,
    opening: false,
    mode: defaultMode,
    story: null,
    items: [],
    sheetCounts: null,
  };

  /** Dựng danh sách trang A5 theo thứ tự truyện (có bìa, nội dung, lời nhắn cuối). */
  function buildItems(story) {
    const items = [];
    const total = storyAdapter.pageCount(story);

    const cover = storyAdapter.cover ? storyAdapter.cover(story) : null;
    if (cover) {
      items.push({ node: makeCoverNode(storyAdapter.title(story), cover), label: '', index: -1 });
    }
    for (let i = 0; i < total; i += 1) {
      items.push({ node: makeContentNode(storyAdapter, story, i), label: '', index: i });
    }
    const closing = storyAdapter.closing ? storyAdapter.closing(story) : null;
    const closingNode = makeClosingNode(appName, story, closing);
    if (closingNode) items.push({ node: closingNode, label: '', index: -1 });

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
    if (item.node) pageEl.appendChild(item.node);
    if (item.label) pageEl.appendChild(el('span', 'pb-page-number', item.label));
    return pageEl;
  }

  function infoText(story, items, mode) {
    const title = normalizeText(storyAdapter.title(story));
    const contentCount = items.filter((it) => it.index >= 0).length;
    const counts = computeSheetCounts(items.length, mode);
    if (mode === 'booklet') {
      const padText = counts.blanks ? ` + ${counts.blanks} trang trắng bù` : '';
      return `${title} · ${contentCount} trang nội dung${padText} · ${counts.sheets} tờ A4 (${counts.faces} mặt in) · gấp A4 thành sách A5`;
    }
    if (mode === 'a5') {
      return `${title} · ${contentCount} trang nội dung · ${items.length} tờ A5 · 1 trang A5/tờ`;
    }
    return `${title} · ${contentCount} trang nội dung · ${counts.sheets} tờ A4 · 2 trang A5/tờ`;
  }

  function render() {
    if (!sheetsEl || !state.story) return;
    const items = state.items;
    const mode = state.mode;
    const counts = computeSheetCounts(items.length, mode);
    state.sheetCounts = counts;
    const layout = layoutSheets(items, mode);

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
      for (const item of sheetDef.pages) {
        if (item) sheetEl.appendChild(makePageElement(item));
        else sheetEl.appendChild(el('div', 'pb-page is-blank'));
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
      state.mode = defaultMode;
      state.items = buildItems(story);

      // Nạp sẵn ảnh để bản in không bị trắng trang.
      const imageNodes = [];
      for (const it of state.items) {
        if (it.node && it.node.querySelectorAll) {
          $$('img', it.node).forEach((img) => imageNodes.push(img));
        }
      }
      await Promise.all(imageNodes.map((img) => preloadImage(img.src)));

      if (storyAdapter.afterOpen) storyAdapter.afterOpen(story, state.items);
      state.open = true;
      if (modeEl) modeEl.value = state.mode;
      printRoot.setAttribute('aria-hidden', 'false');
      document.body.classList.add('print-preview');
      document.body.classList.toggle('print-booklet', state.mode === 'booklet');
      document.body.classList.toggle('print-a5', state.mode === 'a5');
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
    state.items = [];
    state.sheetCounts = null;
    printRoot.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('print-preview', 'print-booklet', 'print-a5');
    if (sheetsEl) sheetsEl.innerHTML = '';
    if (typeof onClose === 'function') onClose();
  }

  function setMode(mode) {
    const next = ['a5', 'booklet', 'spread'].includes(mode) ? mode : 'spread';
    state.mode = next;
    if (modeEl) modeEl.value = next;
    document.body.classList.toggle('print-booklet', next === 'booklet');
    document.body.classList.toggle('print-a5', next === 'a5');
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
   * - Đang ở thư viện -> chặn in trang web, gọi onNoStory() để app báo người dùng mở truyện trước.
   * - Đang mở bản xem trước -> để trình duyệt in bản xem trước như bình thường.
   */
  function attachShortcut({ getStory, onNoStory }) {
    document.addEventListener('keydown', (ev) => {
      if (!(ev.ctrlKey || ev.metaKey)) return;
      if (ev.key.toLowerCase() !== 'p') return;
      if (state.open) return; // để trình duyệt mở hộp in với nội dung .pb-root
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
