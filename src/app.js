import { BEDTIME_STORIES } from './stories.js';
import { renderStoryIllustration } from './illustrations.js?v=1';
import { MOM_STORIES } from './mom-stories.js';
import { audioEngine } from './audio.js';
import { createPrintBook } from './print-book.js?v=1';

const STORAGE_KEY = 'ke-chuyen-truoc-khi-ngu-v1';
// Danh sách "mẹ đọc cho bé" lấy từ kho truyện dài; rà soát nội dung trước khi
// hiển thị. Truyện có chi tiết người lớn/không phù hợp trẻ nhỏ bị ẩn khỏi thư viện.
const HIDDEN_MOM_STORY_IDS = new Set(['me-scheherazade']);
const SAFE_MOM_STORIES = MOM_STORIES.filter((story) => !HIDDEN_MOM_STORY_IDS.has(story.id));
const ALL_STORIES = [...BEDTIME_STORIES, ...SAFE_MOM_STORIES];

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

const state = {
  category: 'all',
  currentStory: null,
  pageIndex: 0,
  autoPlay: false,
  autoPlayTimer: null,
  dimMode: false,
  timerSec: 0,
  timerInterval: null,
  progress: loadProgress(),
};

function clearAutoPlayTimer() {
  if (state.autoPlayTimer) {
    clearTimeout(state.autoPlayTimer);
    state.autoPlayTimer = null;
  }
}

function loadProgress() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { completedStoryIds: [], favoriteIds: [], lastStoryId: null };
    const parsed = JSON.parse(raw);
    return {
      completedStoryIds: Array.isArray(parsed.completedStoryIds) ? parsed.completedStoryIds : [],
      favoriteIds: Array.isArray(parsed.favoriteIds) ? parsed.favoriteIds : [],
      lastStoryId: typeof parsed.lastStoryId === 'string' ? parsed.lastStoryId : null,
    };
  } catch {
    return { completedStoryIds: [], favoriteIds: [], lastStoryId: null };
  }
}

function saveProgress() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.progress));
  } catch { /* ignore */ }
}

function showToast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => {
    el.hidden = true;
  }, 2600);
}

function createStarfield() {
  const layer = $('#starsLayer');
  const frag = document.createDocumentFragment();
  for (let i = 0; i < 42; i += 1) {
    const dot = document.createElement('span');
    dot.className = 'star-dot';
    const size = 1.5 + Math.random() * 2.6;
    dot.style.width = `${size}px`;
    dot.style.height = `${size}px`;
    dot.style.left = `${Math.random() * 100}%`;
    dot.style.top = `${Math.random() * 88}%`;
    dot.style.setProperty('--dur', `${2.6 + Math.random() * 4.2}s`);
    dot.style.animationDelay = `${Math.random() * 3}s`;
    frag.appendChild(dot);
  }
  layer.appendChild(frag);
}

function updateStatsUI() {
  const doneCount = state.progress.completedStoryIds.length;
  const favCount = state.progress.favoriteIds.length;
  const total = BEDTIME_STORIES.length;
  $('#topProgressCount').textContent = `${doneCount}/${total}`;
  $('#statReadCount').textContent = `${doneCount} / ${total}`;
  $('#statFavCount').textContent = String(favCount);

  if (doneCount === 0) {
    $('#heroTip').textContent = 'Bật nhạc ru nhẹ và chọn một câu chuyện để cùng bé thư giãn nhé.';
  } else if (doneCount < total) {
    $('#heroTip').textContent = `Tuyệt vời! Bé đã nghe ${doneCount} câu chuyện ru ngủ rồi đó 🌙`;
  } else {
    $('#heroTip').textContent = `Bé đã sưu tầm đủ ${total} ngôi sao ngủ ngon rồi! Thật giỏi quá ⭐`;
  }
}

function renderMomStories() {
  const grid = $('#storiesGrid');
  grid.classList.add('mom-mode');

  const group = (label, items) => `
    <div class="mom-section-head">${label}<span>${items.length} truyện</span></div>
    ${items.map((story) => `
      <article class="mom-card" data-story-id="${story.id}" tabindex="0" role="button" aria-label="Đọc truyện ${story.title}">
        <div class="mom-card-head">
          <span class="mom-icon" aria-hidden="true">📖</span>
          <div>
            <h3 class="mom-title">${story.title}</h3>
            <p class="mom-meta">${story.origin} · ${story.kind}</p>
          </div>
        </div>
        <div class="mom-foot">
          <span>Trang giấy · ${story.age}</span>
          <span>Mở truyện →</span>
        </div>
      </article>
    `).join('')}
  `;

  const vn = SAFE_MOM_STORIES.filter((story) => story.originGroup === 'vietnam');
  const world = SAFE_MOM_STORIES.filter((story) => story.originGroup === 'world');

  grid.innerHTML = [
    group('🏮 Truyện cổ tích Việt Nam', vn),
    group('🌍 Truyện cổ tích thế giới', world),
  ].join('');

  $$('.mom-card', grid).forEach((card) => {
    const open = () => openStory(card.dataset.storyId);
    card.addEventListener('click', open);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open();
      }
    });
  });
}

function renderStoriesGrid() {
  const grid = $('#storiesGrid');
  const doneSet = new Set(state.progress.completedStoryIds);
  const favSet = new Set(state.progress.favoriteIds);

  if (state.category === 'mom') {
    renderMomStories();
    return;
  }
  grid.classList.remove('mom-mode');

  const list = BEDTIME_STORIES.filter((s) => {
    if (state.category === 'all') return true;
    if (state.category === 'fav') return favSet.has(s.id);
    return s.category === state.category;
  });

  if (list.length === 0) {
    grid.innerHTML = `
      <div class="hero-card" style="grid-column: 1 / -1; padding: 36px;">
        <div style="font-size: 2.2rem;">🌙</div>
        <p style="color: var(--text-muted);">Chưa có truyện nào trong mục này. Hãy bấm biểu tượng trái tim 🤍 ở trang truyện để lưu truyện yêu thích nhé!</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = list
    .map((story) => {
      const isDone = doneSet.has(story.id);
      const isFav = favSet.has(story.id);
      return `
        <article class="story-card" data-story-id="${story.id}" tabindex="0" role="button" aria-label="Đọc truyện ${story.title}">
          <div class="story-cover">
            ${renderStoryIllustration(story, 0, 'card')}
            <div class="card-badges">
              <span class="badge-pill">${story.emoji} ${story.duration}</span>
              ${isDone ? '<span class="badge-pill badge-done">⭐ Đã nghe</span>' : ''}
            </div>
          </div>
          <div class="story-body">
            <h3 class="story-title">${story.title}</h3>
            <p class="story-summary">${story.summary}</p>
            <div class="story-footer">
              <span>${story.categoryLabel} · ${story.age}</span>
              <span>${isFav ? '❤️' : '🌙'}</span>
            </div>
          </div>
        </article>
      `;
    })
    .join('');

  $$('.story-card', grid).forEach((card) => {
    const open = () => openStory(card.dataset.storyId);
    card.addEventListener('click', open);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open();
      }
    });
  });
}

function openStory(storyId) {
  const story = ALL_STORIES.find((s) => s.id === storyId);
  if (!story) return;

  clearAutoPlayTimer();
  audioEngine.stopSpeech();
  state.currentStory = story;
  state.pageIndex = 0;
  state.autoPlay = false;
  state.progress.lastStoryId = story.id;
  saveProgress();

  $('#libraryView').hidden = true;
  $('#readerView').hidden = false;
  if (btnPrintTop) btnPrintTop.hidden = false;
  window.scrollTo({ top: 0, behavior: 'smooth' });
  renderReader();
}

function closeStory() {
  clearAutoPlayTimer();
  audioEngine.stopSpeech();
  state.autoPlay = false;
  state.currentStory = null;
  if (btnPrintTop) btnPrintTop.hidden = true;
  $('#readerView').hidden = true;
  $('#libraryView').hidden = false;
  updateStatsUI();
  renderStoriesGrid();
}

function getVisibleStoryList() {
  if (state.category === 'mom') {
    return [
      ...SAFE_MOM_STORIES.filter((story) => story.originGroup === 'vietnam'),
      ...SAFE_MOM_STORIES.filter((story) => story.originGroup === 'world'),
    ];
  }
  const favSet = new Set(state.progress.favoriteIds);
  return BEDTIME_STORIES.filter((story) => {
    if (state.category === 'all') return true;
    if (state.category === 'fav') return favSet.has(story.id);
    return story.category === state.category;
  });
}

function getAdjacentStory(delta) {
  if (!state.currentStory) return null;
  let list = getVisibleStoryList();
  if (list.length < 2 || !list.some((story) => story.id === state.currentStory.id)) {
    list = ALL_STORIES;
  }
  const idx = list.findIndex((story) => story.id === state.currentStory.id);
  if (idx < 0) return null;
  return list[(idx + delta + list.length) % list.length];
}

function changePage(delta) {
  if (!state.currentStory) return;
  clearAutoPlayTimer();
  audioEngine.stopSpeech();
  state.autoPlay = false;
  const story = state.currentStory;
  const next = state.pageIndex + delta;
  if (next >= 0 && next < story.pages.length) {
    state.pageIndex = next;
    renderReader();
    return;
  }
  const target = getAdjacentStory(delta > 0 ? 1 : -1);
  if (target && target.id !== story.id) {
    openStory(target.id);
  }
}

function isReaderSwipeBlocked(target) {
  return Boolean(target && target.closest
    && target.closest('button, a, input, select, textarea, label, [role="button"]'));
}

function setupReaderSwipe() {
  const stage = document.querySelector('.story-stage');
  if (!stage) return;
  let drag = null;

  stage.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (isReaderSwipeBlocked(e.target)) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, t: Date.now(), axis: null };
    try { stage.setPointerCapture(e.pointerId); } catch { /* ignore */ }
  });

  stage.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    if (!drag.axis) {
      if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) drag.axis = 'x';
      else if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) drag.axis = 'y';
    }
  });

  const endDrag = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    const elapsed = Date.now() - drag.t;
    const horizontal = drag.axis === 'x' || (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2);
    const threshold = Math.min(90, Math.max(42, stage.clientWidth * 0.14));
    const isSwipe = horizontal && Math.abs(dx) >= threshold && elapsed < 900;
    drag = null;
    try { stage.releasePointerCapture(e.pointerId); } catch { /* ignore */ }
    if (!isSwipe || !state.currentStory || $('#readerView').hidden) return;
    changePage(dx < 0 ? 1 : -1);
  };

  stage.addEventListener('pointerup', endDrag);
  stage.addEventListener('pointercancel', (e) => {
    if (drag && e.pointerId === drag.id) drag = null;
  });
}

function handleReaderKeydown(e) {
  if (!state.currentStory || $('#readerView').hidden) return;
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
  const target = e.target;
  if (target && target.closest && target.closest('input, textarea, select, [contenteditable="true"]')) return;
  if (!$('#ambientModal').hidden) return;
  e.preventDefault();
  changePage(e.key === 'ArrowRight' ? 1 : -1);
}

function markStoryCompleted(storyId) {
  if (!state.progress.completedStoryIds.includes(storyId)) {
    state.progress.completedStoryIds.push(storyId);
    saveProgress();
    updateStatsUI();
    showToast('⭐ Bé nhận được 1 Ngôi Sao Ngủ Ngon!');
  }
}

function updateSpeakButtons() {
  if (!state.currentStory || state.currentStory.textOnly) return;
  const btn = $('#btnSpeakToggle');
  const autoBtn = $('#btnAutoPlay');
  btn.classList.toggle('speaking', audioEngine.isSpeaking);
  $('#speakIcon').textContent = audioEngine.isSpeaking ? '⏹️' : '🔊';
  $('#speakLabel').textContent = audioEngine.isSpeaking ? 'Dừng đọc' : 'Đọc trang này';
  autoBtn.setAttribute('aria-pressed', String(state.autoPlay));
  autoBtn.innerHTML = state.autoPlay
    ? '<span aria-hidden="true">⏸️</span> Đang tự kể...'
    : '<span aria-hidden="true">▶️</span> Tự kể hết truyện';
}

function renderReader() {
  const story = state.currentStory;
  if (!story) return;

  const totalPages = story.pages.length;
  const idx = state.pageIndex;
  const isLast = idx === totalPages - 1;
  const isFav = state.progress.favoriteIds.includes(story.id);
  const isTextOnly = Boolean(story.textOnly);

  $('#readerView').classList.toggle('text-only', isTextOnly);
  $('#readerCat').textContent = `${story.emoji} ${story.categoryLabel}`;
  $('#readerDuration').textContent = `${story.duration} · ${story.age}`;
  $('#btnToggleFav').textContent = isFav ? '❤️' : '🤍';
  $('#btnToggleFav').hidden = isTextOnly;
  $('#readerTitle').textContent = story.title.normalize('NFC');
  $('#readerSubtitle').textContent = (isTextOnly
    ? `${story.subtitle} · ${story.source}`
    : story.subtitle).normalize('NFC');
  if (isTextOnly) {
    $('#readerIllustration').innerHTML = '';
  } else {
    $('#readerIllustration').innerHTML = renderStoryIllustration(story, idx, 'stage');
  }
  $('#pageLabel').textContent = isTextOnly ? 'Một trang giấy' : `Trang ${idx + 1} / ${totalPages}`;
  const readerContent = isTextOnly
    ? (story.fullText || story.pages.join('\n\n'))
    : story.pages[idx];
  $('#readerText').textContent = readerContent.normalize('NFC');

  $('#pageDots').innerHTML = isTextOnly
    ? ''
    : story.pages
      .map((_, i) => `<span class="page-dot ${i === idx ? 'active' : ''}"></span>`)
      .join('');

  $('#whisperBox').hidden = isTextOnly || !isLast || !story.whisper;
  if (!isTextOnly && isLast && story.whisper) {
    $('#whisperPrompt').textContent = story.whisper;
    $('#goodnightWish').textContent = story.goodnight;
    markStoryCompleted(story.id);
  }

  $('#btnPrevPage').disabled = idx === 0;
  $('#btnNextPage').textContent = isLast ? '🌙 Hoàn thành' : 'Trang sau →';
  updateSpeakButtons();
}

function speakCurrentPage() {
  clearAutoPlayTimer();
  const story = state.currentStory;
  if (!story) return;
  const isLast = state.pageIndex === story.pages.length - 1;
  const text = isLast
    ? `${story.pages[state.pageIndex]} ${story.goodnight}`
    : story.pages[state.pageIndex];

  const audioKey = `${story.id}-p${state.pageIndex}`;
  const ok = audioEngine.speak(text, {
    audioKey,
    onStart: () => updateSpeakButtons(),
    onEnd: () => {
      updateSpeakButtons();
      if (state.autoPlay && state.currentStory) {
        if (state.pageIndex < state.currentStory.pages.length - 1) {
          state.pageIndex += 1;
          renderReader();
          clearAutoPlayTimer();
          state.autoPlayTimer = setTimeout(() => {
            state.autoPlayTimer = null;
            if (state.autoPlay && state.currentStory) speakCurrentPage();
          }, 850);
        } else {
          state.autoPlay = false;
          updateSpeakButtons();
          showToast('🌙 Đã kể xong câu chuyện. Chúc bé ngủ ngon!');
        }
      }
    },
    onError: (msg) => {
      clearAutoPlayTimer();
      state.autoPlay = false;
      updateSpeakButtons();
      if (msg) showToast(msg);
    },
  });

  if (!ok) {
    clearAutoPlayTimer();
    state.autoPlay = false;
    updateSpeakButtons();
  }
}

function updateAmbientUI() {
  const active = audioEngine.currentSound !== 'none';
  $('#btnLullabyQuick').setAttribute('aria-pressed', String(active));
  $$('#soundOptions .sound-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.sound === audioEngine.currentSound);
  });
}

function startSleepTimer(minutes) {
  clearInterval(state.timerInterval);
  state.timerInterval = null;
  state.timerSec = minutes * 60;

  $$('#timerOptions .timer-btn').forEach((btn) => {
    btn.classList.toggle('active', Number(btn.dataset.min) === minutes);
  });

  if (minutes === 0) {
    $('#timerStatus').textContent = 'Chưa bật hẹn giờ tắt.';
    return;
  }

  const updateLabel = () => {
    const m = Math.floor(state.timerSec / 60);
    const s = state.timerSec % 60;
    $('#timerStatus').textContent = `⏳ Tự động tắt nhạc & giọng đọc sau ${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  updateLabel();
  showToast(`⏰ Đã hẹn giờ tắt sau ${minutes} phút`);

  state.timerInterval = setInterval(() => {
    state.timerSec -= 1;
    if (state.timerSec <= 0) {
      clearInterval(state.timerInterval);
      state.timerInterval = null;
      clearAutoPlayTimer();
      state.autoPlay = false;
      audioEngine.fadeOutAll(() => updateAmbientUI());
      updateSpeakButtons();
      updateAmbientUI();
      $('#timerStatus').textContent = '🌙 Đã hết giờ — nhạc và giọng đọc đã tắt êm dịu.';
      showToast('🌙 Hết giờ hẹn — chúc bé ngủ thật ngon!');
      return;
    }
    updateLabel();
  }, 1000);
}

function bindEvents() {
  const brandHome = $('#brandHome');
  brandHome.addEventListener('click', closeStory);
  brandHome.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      closeStory();
    }
  });
  $('#btnBackLibrary').addEventListener('click', closeStory);

  $('#btnRandomStory').addEventListener('click', () => {
    const pick = BEDTIME_STORIES[Math.floor(Math.random() * BEDTIME_STORIES.length)];
    openStory(pick.id);
  });

  // Lọc danh mục
  $$('#categoryFilters .filter-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.category = btn.dataset.cat;
      $$('#categoryFilters .filter-chip').forEach((b) => b.classList.toggle('active', b === btn));
      renderStoriesGrid();
    });
  });

  // Điều khiển trong Reader
  $('#btnPrevPage').addEventListener('click', () => {
    if (!state.currentStory || state.pageIndex === 0) return;
    clearAutoPlayTimer();
    audioEngine.stopSpeech();
    state.autoPlay = false;
    state.pageIndex -= 1;
    renderReader();
  });

  $('#btnNextPage').addEventListener('click', () => {
    if (!state.currentStory) return;
    clearAutoPlayTimer();
    audioEngine.stopSpeech();
    state.autoPlay = false;
    if (state.pageIndex < state.currentStory.pages.length - 1) {
      state.pageIndex += 1;
      renderReader();
    } else {
      closeStory();
    }
  });

  $('#btnToggleFav').addEventListener('click', () => {
    if (!state.currentStory) return;
    const id = state.currentStory.id;
    const idx = state.progress.favoriteIds.indexOf(id);
    if (idx >= 0) {
      state.progress.favoriteIds.splice(idx, 1);
      showToast('Đã bỏ khỏi mục yêu thích');
    } else {
      state.progress.favoriteIds.push(id);
      showToast('❤️ Đã lưu vào truyện yêu thích!');
    }
    saveProgress();
    updateStatsUI();
    renderReader();
  });

  $('#btnSpeakToggle').addEventListener('click', () => {
    if (audioEngine.isSpeaking) {
      clearAutoPlayTimer();
      state.autoPlay = false;
      audioEngine.stopSpeech();
      updateSpeakButtons();
    } else if (audioEngine.isSpeechPending) {
      return;
    } else {
      speakCurrentPage();
    }
  });

  $('#btnAutoPlay').addEventListener('click', () => {
    if (state.autoPlay) {
      clearAutoPlayTimer();
      state.autoPlay = false;
      audioEngine.stopSpeech();
      updateSpeakButtons();
    } else {
      clearAutoPlayTimer();
      state.autoPlay = true;
      speakCurrentPage();
    }
  });

  $$('.speed-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      audioEngine.setSpeechRate(Number(btn.dataset.rate) || 0.85);
      $$('.speed-chip').forEach((b) => b.classList.toggle('active', b === btn));
      showToast(`Đã chỉnh giọng đọc: ${btn.textContent.trim()}`);
    });
  });

  // Chế độ đèn ngủ
  $('#btnDimMode').addEventListener('click', () => {
    state.dimMode = !state.dimMode;
    document.body.classList.toggle('dim-active', state.dimMode);
    $('#btnDimMode').setAttribute('aria-pressed', String(state.dimMode));
    showToast(state.dimMode ? '🕯️ Đã bật chế độ Đèn Ngủ dịu mắt' : 'Đã tắt chế độ Đèn Ngủ');
  });

  // Bật nhanh nhạc ru
  $('#btnLullabyQuick').addEventListener('click', () => {
    if (audioEngine.currentSound === 'none') {
      audioEngine.playAmbient('lullaby');
      showToast('🎵 Đang phát Hộp Nhạc Ru Ngủ');
    } else {
      audioEngine.stopAmbient();
      showToast('🔇 Đã tắt nhạc ru');
    }
    updateAmbientUI();
  });

  // Modal âm thanh & hẹn giờ
  $('#btnOpenAmbient').addEventListener('click', () => {
    $('#ambientModal').hidden = false;
  });
  $('#btnCloseAmbient').addEventListener('click', () => {
    $('#ambientModal').hidden = true;
  });
  $('#ambientModal').addEventListener('click', (e) => {
    if (e.target === $('#ambientModal')) $('#ambientModal').hidden = true;
  });

  $$('#soundOptions .sound-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      audioEngine.playAmbient(btn.dataset.sound);
      updateAmbientUI();
    });
  });

  $('#volumeSlider').addEventListener('input', (e) => {
    const val = Number(e.target.value);
    $('#volumeVal').textContent = `${val}%`;
    audioEngine.setVolume(val / 100);
  });

  $$('#timerOptions .timer-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      startSleepTimer(Number(btn.dataset.min));
    });
  });

  setupReaderSwipe();
  window.addEventListener('keydown', handleReaderKeydown);
}

/* ============ IN TRUYỆN CHO BỐ MẸ ============ */
// In ra giấy khổ A4/A5 (Ctrl+P hoặc nút In) để bố mẹ đọc cùng bé trước giờ đi ngủ.

/**
 * Chia văn bản dài thành các trang A5 vừa đọc (giữ nguyên câu chữ, ưu tiên cắt theo
 * đoạn rồi theo câu, cuối cùng mới cắt theo từ — không làm mất chữ nào).
 */
function paginateTextForPrint(text, maxLen = 900) {
  const clean = String(text || '').replace(/\r/g, '').normalize('NFC').trim();
  if (!clean) return [''];

  const splitLong = (para) => {
    if (para.length <= maxLen) return [para];
    const pieces = [];
    const sentences = para.split(/(?<=[.!?…])\s+/).filter(Boolean);
    let buffer = '';
    const flush = () => {
      if (buffer.trim()) pieces.push(buffer.trim());
      buffer = '';
    };
    for (const sentence of sentences) {
      if ((buffer ? buffer + ' ' : '').length + sentence.length <= maxLen) {
        buffer = buffer ? `${buffer} ${sentence}` : sentence;
        continue;
      }
      flush();
      if (sentence.length <= maxLen) {
        buffer = sentence;
        continue;
      }
      for (const word of sentence.split(/\s+/).filter(Boolean)) {
        if ((buffer ? buffer + ' ' : '').length + word.length <= maxLen) {
          buffer = buffer ? `${buffer} ${word}` : word;
        } else {
          flush();
          buffer = word;
        }
      }
    }
    flush();
    return pieces;
  };

  const paragraphs = clean.split(/\n+/).map((s) => s.trim()).filter(Boolean);
  const pages = [];
  let current = '';
  const pushCurrent = () => {
    if (current.trim()) pages.push(current.trim());
    current = '';
  };
  for (const para of paragraphs) {
    for (const piece of splitLong(para)) {
      const candidate = current ? `${current}\n\n${piece}` : piece;
      if (candidate.length <= maxLen) {
        current = candidate;
      } else {
        pushCurrent();
        current = piece;
      }
    }
  }
  pushCurrent();
  return pages.length ? pages : [''];
}

const printPagesByStory = new WeakMap();

/** Danh sách trang in của một truyện. Truyện chữ (mẹ đọc cho bé) được chia theo đoạn. */
function getPrintPagesForStory(story) {
  let pages = printPagesByStory.get(story);
  if (pages) return pages;
  if (story.textOnly) {
    const source = story.fullText || story.pages.join('\n\n');
    pages = paginateTextForPrint(source).map((text) => ({ text, imageIndex: -1 }));
  } else {
    pages = story.pages.map((text, i) => ({ text, imageIndex: i }));
  }
  printPagesByStory.set(story, pages);
  return pages;
}

function bedtimeArtForPrint(story, pageIndex) {
  if (story.textOnly || story.noImage) return null;
  const markup = renderStoryIllustration(story, pageIndex, 'print');
  if (/^\s*<img/i.test(markup)) {
    const srcMatch = markup.match(/src="([^"]+)"/);
    const altMatch = markup.match(/alt="([^"]*)"/);
    if (srcMatch) {
      return {
        kind: 'img',
        src: srcMatch[1].replace(/&amp;/g, '&'),
        alt: altMatch ? altMatch[1] : `${story.title} - trang ${pageIndex + 1}`,
      };
    }
  }
  return { kind: 'svg', markup };
}

const printStoryAdapter = {
  pageCount(story) {
    return getPrintPagesForStory(story).length;
  },
  title(story) {
    return story.title;
  },
  cover(story) {
    const meta = [story.categoryLabel, story.age].filter(Boolean).join(' · ');
    return {
      kicker: 'KỂ CHUYỆN TRƯỚC KHI NGỦ',
      subtitle: story.subtitle,
      meta,
      description: story.summary,
      art: story.textOnly ? null : bedtimeArtForPrint(story, 0),
      hint: story.textOnly
        ? 'Truyện chữ để bố mẹ đọc cho bé nghe — mỗi trang là một đoạn văn.'
        : 'Bố mẹ đọc cùng bé: xem tranh rồi đọc lời kể ở từng trang.',
    };
  },
  pageImage(story, i) {
    const page = getPrintPagesForStory(story)[i];
    if (!page || page.imageIndex < 0) return null;
    return bedtimeArtForPrint(story, page.imageIndex);
  },
  pageText(story, i) {
    const page = getPrintPagesForStory(story)[i];
    return page ? page.text : '';
  },
  closing(story) {
    return {
      heading: story.whisper ? '🌙 Thì thầm trước khi ngủ' : null,
      prompt: story.whisper || null,
      footer: story.goodnight || 'Chúc bé ngủ thật ngon!',
    };
  },
};

const printBook = createPrintBook({
  appName: 'Kể Chuyện Trước Khi Ngủ',
  appIcon: '🌙',
  storyAdapter: printStoryAdapter,
  printRoot: $('#printRoot'),
  sheetsEl: $('#printSheets'),
  infoEl: $('#printInfo'),
  hintEl: $('#printHint'),
  modeEl: $('#printMode'),
  defaultMode: 'spread',
  variant: 'bedtime',
  onBeforeOpen() {
    clearAutoPlayTimer();
    audioEngine.stopSpeech();
    state.autoPlay = false;
    // Tắt nhạc ru khi chuẩn bị bản in để không lẫn tiếng.
    if (audioEngine.currentSound !== 'none') audioEngine.stopAmbient();
    updateAmbientUI();
    updateSpeakButtons();
  },
  onClose() {
    const btn = $('#btnPrintStoryView');
    if (btn && state.currentStory) btn.focus();
  },
});
const btnPrintTop = $('#btnPrintStory');
if (btnPrintTop) btnPrintTop.addEventListener('click', () => {
  if (state.currentStory) printBook.open(state.currentStory);
});
const btnPrintStoryView = $('#btnPrintStoryView');
if (btnPrintStoryView) btnPrintStoryView.addEventListener('click', () => {
  if (state.currentStory) printBook.open(state.currentStory);
});
printBook.attachShortcut({
  getStory: () => $('#readerView') && !$('#readerView').hidden ? state.currentStory : null,
  onNoStory: () => showToast('Mở một câu chuyện rồi nhấn Ctrl+P (hoặc nút In truyện) để in cho bố mẹ đọc cùng bé nhé!'),
});

// Khởi động
$('#momFilterChip').textContent = `📖 Truyện mẹ đọc cho bé (${SAFE_MOM_STORIES.length})`;
createStarfield();
updateStatsUI();
renderStoriesGrid();
bindEvents();
