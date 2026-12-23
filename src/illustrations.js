// Bộ sinh minh họa SVG ban đêm theo nội dung từng trang truyện.
// Mỗi trang (pageIndex) được phân tích để chọn bối cảnh, nhân vật, đồ vật và hiệu ứng
// phù hợp với chính đoạn văn của trang đó (85 truyện × 5 trang = 425 cảnh riêng biệt).

import { GENERATED_STORY_IMAGE_KEYS } from './generated-story-images.js';

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function hexToRgb(hex) {
  let h = String(hex || '#1e1b4b').replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const n = parseInt(h, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function mix(a, b, t) {
  const x = hexToRgb(a), y = hexToRgb(b);
  const c = (k) => Math.round(x[k] + (y[k] - x[k]) * t);
  return `#${[c('r'), c('g'), c('b')].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

function shade(c, amt) {
  return amt >= 0 ? mix(c, '#ffffff', amt) : mix(c, '#000000', -amt);
}

function hashStr(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function makeRng(seed) {
  let x = seed || 1234567;
  return () => {
    x ^= x << 13; x ^= x >>> 17; x ^= x << 5;
    return ((x >>> 0) % 100000) / 100000;
  };
}

function tokensOf(text) {
  return String(text || '')
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
}

function hasPhrase(text, phrase) {
  const tokens = tokensOf(text);
  const part = tokensOf(phrase);
  if (!part.length) return false;
  for (let i = 0; i <= tokens.length - part.length; i++) {
    let ok = true;
    for (let j = 0; j < part.length; j++) {
      if (tokens[i + j] !== part[j]) { ok = false; break; }
    }
    if (ok) return true;
  }
  return false;
}

function hasAny(text, phrases) {
  return phrases.some((p) => hasPhrase(text, p));
}

function eyes(cx, cy, gap, closed, r = 2.3, col = '#241c3a') {
  if (closed) {
    return `<path d="M${cx - gap - 3.2} ${cy} Q${cx - gap} ${cy + 3} ${cx - gap + 3.2} ${cy} M${cx + gap - 3.2} ${cy} Q${cx + gap} ${cy + 3} ${cx + gap + 3.2} ${cy}" fill="none" stroke="${col}" stroke-width="1.8" stroke-linecap="round"/>`;
  }
  return `<circle cx="${cx - gap}" cy="${cy}" r="${r}" fill="${col}"/><circle cx="${cx + gap}" cy="${cy}" r="${r}" fill="${col}"/>`;
}

// ============================================================
// 1. Cấu trúc bối cảnh gốc theo từng sceneType
//    [bối cảnh, đồ vật gợi ý, nhân vật gợi ý]
// ============================================================
const SCENE_BASE = {
  'bear-moon': ['room', ['window', 'bed'], ['bear']],
  'cloud-hammock': ['sky', ['hammock'], ['cloud']],
  'firefly-garden': ['garden', ['flowers'], ['firefly']],
  'rabbit-moon': ['sky', ['pot'], ['rabbit']],
  'dream-train': ['train', ['train'], []],
  'whale-ocean': ['ocean', ['seaweed'], ['whale']],
  'tree-forest': ['forest', ['bigtree'], ['squirrel', 'hedgehog']],
  'little-star': ['sky', ['window'], ['star']],
  'warm-blanket': ['room', ['bed', 'blanket'], ['child', 'mother']],
  'cat-window': ['room', ['window', 'cushion'], ['cat']],
  'hedgehog-toys': ['room', ['toys', 'bed'], ['hedgehog']],
  'sheep-stars': ['hill', [], ['sheep']],
  'pillow-boat': ['room', ['bed', 'pillow'], ['child']],
  'lotus-pond': ['pond', ['lotus'], []],
  'snail-leaf': ['garden', ['flowers'], ['snail']],
  'sleep-fairy': ['room', ['window', 'jar'], ['fairy']],
  'rainbow-sleep': ['sky', ['rainbow'], []],
  'moon-lamp': ['room', ['lamp', 'bed', 'toys'], ['child']],
  'dad-hand': ['room', ['bed'], ['child', 'father']],
  'gratitude-heart': ['room', ['bed'], ['child', 'mother']],
  'elephant-bed': ['room', ['bed', 'pillow'], ['elephant']],
  'two-bears': ['room', ['bed'], ['bear', 'bear']],
  'grandma-fan': ['room', ['bed', 'fan'], ['grandma', 'child']],
  'duck-nest': ['pond', ['nest'], ['duck']],
  'dolphin-bubbles': ['ocean', ['moon'], ['dolphin']],
  'butterfly-flower': ['garden', ['flowers'], ['butterfly']],
  'paper-boat': ['sky', ['paperboat', 'stars'], ['child']],
  'dream-balloon': ['sky', ['balloon'], []],
  'wind-chime': ['room', ['window', 'chime'], ['child']],
  'full-moon-stars': ['sky', ['clouds'], ['moonface', 'star']],
  'cuoi-banyan': ['sky', ['banyan'], ['cuoi']],
  'bongs-well': ['pond', ['well'], ['person', 'fish']],
  'starfruit-tree': ['village', ['starfruit'], ['person']],
  'jade-rabbit': ['sky', ['mortar', 'flowers'], ['rabbit']],
  'rice-field': ['field', ['grain', 'house'], []],
  'bear-brush': ['room', ['mirror', 'toothbrush'], ['bear']],
  'warm-bath': ['room', ['bath', 'bubbles'], ['child']],
  'neat-shoes': ['village', ['shoes', 'house'], ['dog']],
  'warm-milk': ['room', ['milk', 'bed'], ['rabbit', 'mother']],
  'clean-hands': ['room', ['bubbles', 'bed'], ['squirrel']],
  'calm-breath': ['room', ['blocks', 'flowers'], ['tiger', 'mother']],
  'sorry-friends': ['room', ['pencils'], ['cat', 'rabbit']],
  'warm-hug': ['room', ['toys'], ['bear', 'squirrel']],
  'giraffe-share': ['forest', [], ['giraffe', 'rabbit', 'turtle']],
  'praise-flower': ['room', ['bed', 'flowers'], ['child']],
  'banh-chung-day': ['village', ['banhchung', 'pot'], ['person']],
  'watermelon-island': ['beach', ['watermelon', 'hut'], ['person']],
  'bamboo-hundred': ['forest', ['bamboo'], ['person']],
  'milk-fruit-tree': ['village', ['milktree', 'house'], ['child', 'mother']],
  'snail-fairy': ['village', ['house', 'jar'], ['grandma', 'fairy', 'snail']],
  'coconut-prince': ['hill', ['coconut', 'flute'], ['person', 'buffalo']],
  'rainbow-weave': ['mountain', ['rainbow'], ['person']],
  'twelve-zodiac': ['sky', ['clouds'], ['buffalo', 'mouse', 'tiger', 'cat', 'rabbit']],
  'evening-morning-star': ['sky', ['river'], ['star']],
  'four-seasons': ['garden', ['flowers'], []],
  'crow-peacock': ['garden', ['palette'], ['crow', 'peacock']],
  'clever-rabbit': ['river', [], ['rabbit', 'squirrel', 'bird', 'crocodile']],
  'rooster-dawn': ['village', ['sun'], ['rooster']],
  'pink-lotus-tale': ['pond', ['lotus'], ['child']],
  'lagerstroemia-purple': ['village', ['lager'], ['fairy']],
  'peach-blossom-spring': ['mountain', ['peach'], []],
  'golden-apricot': ['village', ['apricot'], ['child']],
  'river-lantern': ['river', ['lantern'], ['child']],
  'night-tuberose': ['garden', ['tuberose'], []],
  'geese-sleeping': ['pond', ['reeds'], ['goose']],
  'tet-bamboo-pole': ['village', ['tetpole'], []],
  'kitchen-carp': ['village', ['kitchen', 'carp'], ['fish']],
  'west-lake-buffalo': ['pond', ['bell', 'pagoda'], ['buffalo']],
  'one-pillar-pagoda': ['pond', ['pagoda', 'lotus'], []],
  'comay-meadow': ['field', ['comay'], ['child']],
  'cockscomb-flower': ['garden', ['cockscomb'], ['chicken']],
  'sea-morning-glory': ['beach', ['morningglory'], []],
  'parasol-tree-lute': ['garden', ['parasol', 'lute'], ['person']],
  'dill-herb-cloud': ['garden', ['dill'], []],
  'busy-ant-hill': ['field', ['anthill'], ['ant', 'person']],
  'green-tea-mountain': ['mountain', ['tea', 'teapot'], ['person']],
  'spring-arrival': ['mountain', ['flowers', 'sun'], ['child', 'bird']],
  'five-marble-peaks': ['beach', ['egg'], ['person', 'dragon']],
  'coconut-palm-night': ['beach', ['palm', 'coconut'], ['child', 'mother']],
  'tan-vien-mountain': ['mountain', ['book'], ['person', 'snake']],
  'golden-paddy-grain': ['field', ['grain', 'bowl'], ['child']],
  'pineapple-garden': ['garden', ['pineapple'], ['child']],
  'papaya-bird-tree': ['garden', ['papaya'], ['person', 'bird']],
  'cat-mouse-granary': ['village', ['granary', 'sack'], ['cat', 'mouse']],
  'golden-corn-field': ['field', ['corn'], ['child']],
};

// ============================================================
// 2. Nhận diện nhân vật / đồ vật / bối cảnh từ chữ tiếng Việt
// ============================================================
const CHAR_RULES = [
  ['whale', ['cá voi']],
  ['dolphin', ['cá heo']],
  ['dragon', ['rồng']],
  ['crocodile', ['cá sấu']],
  ['giraffe', ['hươu cao cổ']],
  ['elephant', ['voi']],
  ['turtle', ['rùa']],
  ['rabbit', ['thỏ']],
  ['squirrel', ['sóc']],
  ['hedgehog', ['nhím']],
  ['sheep', ['cừu']],
  ['fox', ['cáo']],
  ['bear', ['gấu']],
  ['cat', ['mèo']],
  ['owl', ['cú mèo', 'bác cú', 'cú']],
  ['rooster', ['gà trống']],
  ['chick', ['gà con']],
  ['chicken', ['gà mái', 'gà mơ', 'bạn gà', 'con gà', 'gà']],
  ['duck', ['vịt']],
  ['goose', ['ngỗng']],
  ['peacock', ['chim công', 'bạn công', 'công và quạ', 'công']],
  ['crow', ['quạ']],
  ['bird', ['chim']],
  ['butterfly', ['bướm']],
  ['firefly', ['đom đóm']],
  ['snail', ['ốc']],
  ['frog', ['ếch']],
  ['buffalo', ['trâu']],
  ['tiger', ['hổ']],
  ['mouse', ['chuột']],
  ['deer', ['hươu', 'nai']],
  ['ant', ['kiến']],
  ['bee', ['ong']],
  ['pig', ['heo', 'lợn']],
  ['monkey', ['khỉ']],
  ['goat', ['dê']],
  ['snake', ['rắn']],
  ['dog', ['cún', 'chó']],
  ['fish', ['cá vàng', 'cá bống', 'cá hề', 'cá chép', 'đàn cá', 'chú cá', 'bạn cá', 'cá nhỏ', 'cá bạc', 'cá']],
  ['cloud', ['chị mây', 'mây trắng', 'mây nhỏ', 'đám mây', 'mây bông']],
  ['star', ['ngôi sao', 'sao út', 'bạn sao', 'vì sao', 'sao mai', 'sao hôm']],
  ['fairy', ['cô tiên', 'nàng tiên', 'tiên nhỏ', 'ông bụt', 'bụt', 'cô tấm', 'nàng']],
  ['grandma', ['bà ngoại', 'bà lão', 'bà nội', 'bà cụ', 'bà ơi', 'bà']],
  ['mother', ['mẹ']],
  ['father', ['bố', 'ba mẹ', 'bố mẹ', 'ba ơi', 'bàn tay ba', 'bàn tay của ba', 'ba của']],
  ['child', ['bé', 'bạn nhỏ', 'cậu bé', 'cô bé', 'em bé', 'cô gái', 'bạn bi', 'bạn na', 'bé na', 'bé miu', 'bé bông', 'bé mây', 'bé sóc', 'huyền nương']],
  ['person', ['chàng', 'người em', 'hoàng tử', 'lang liêu', 'mai an tiêm', 'sọ dừa', 'xì pứ', 'nguyễn tuấn', 'thiền sư', 'tiều phu', 'nghệ sĩ', 'bác nông dân', 'ông cụ', 'ông trời', 'ngọc hoàng', 'chú cuội', 'chị hằng', 'nhà vua', 'vua', 'công chúa']],
];

const ITEM_RULES = [
  ['banhchung', ['bánh chưng', 'bánh dày']],
  ['starfruit', ['quả khế', 'cây khế', 'khế']],
  ['watermelon', ['dưa hấu']],
  ['pineapple', ['quả dứa', 'trái dứa', 'dứa']],
  ['papaya', ['đu đủ']],
  ['milktree', ['vú sữa']],
  ['corn', ['bắp ngô', 'bắp', 'ngô']],
  ['coconut', ['quả dừa', 'trái dừa', 'cây dừa', 'dừa']],
  ['palm', ['tàu lá dừa', 'cây dừa', 'dừa']],
  ['peach', ['hoa đào', 'cây đào', 'đào']],
  ['apricot', ['hoa mai', 'cây mai', 'mai vàng']],
  ['lager', ['bằng lăng']],
  ['lotus', ['hoa sen', 'búp sen', 'đầm sen', 'sen']],
  ['tuberose', ['dạ lan', 'hoa dạ lan']],
  ['cockscomb', ['mào gà']],
  ['comay', ['cỏ may']],
  ['morningglory', ['muống biển']],
  ['parasol', ['ngô đồng']],
  ['dill', ['thì là']],
  ['tea', ['chè xanh', 'cây chè', 'búp chè', 'chè']],
  ['teapot', ['ấm chè', 'pha trà']],
  ['bamboo', ['cây tre', 'đốt tre', 'bụi tre', 'tre', 'trúc']],
  ['banhchung', ['bánh chưng', 'bánh dày']],
  ['cake', ['bánh kem', 'bánh sinh nhật', 'bánh ngọt']],
  ['grain', ['bông lúa', 'hạt lúa', 'hạt gạo', 'hạt thóc', 'lúa', 'gạo', 'thóc']],
  ['bowl', ['bát cơm', 'bát', 'bữa cơm', 'nồi cơm', 'cơm']],
  ['pot', ['nồi', 'cháo', 'bếp']],
  ['milk', ['ly sữa', 'sữa']],
  ['egg', ['quả trứng', 'trứng']],
  ['jar', ['chiếc hũ', 'hũ', 'chum nước', 'chum']],
  ['bath', ['bồn tắm', 'chậu nước', 'bọt xà phòng', 'tắm']],
  ['bubbles', ['bong bóng', 'bọt', 'xà phòng']],
  ['toothbrush', ['bàn chải', 'kem đánh răng', 'đánh răng']],
  ['mirror', ['chiếc gương', 'gương']],
  ['shoes', ['đôi dép', 'chiếc dép', 'đôi giày', 'dép', 'giày']],
  ['toys', ['đồ chơi', 'khối gỗ', 'tòa tháp', 'tháp gỗ', 'xe gỗ', 'xe tải', 'búp bê', 'đồ chơi']],
  ['blocks', ['khối gỗ', 'tòa tháp', 'tháp gỗ']],
  ['book', ['trang sách', 'cuốn sách', 'sách']],
  ['fan', ['quạt nan', 'chiếc quạt', 'quạt']],
  ['chime', ['chuông gió']],
  ['bell', ['chuông đồng', 'tiếng chuông', 'quả chuông', 'chuông']],
  ['lantern', ['đèn lồng', 'đèn ông sao', 'đèn ngủ', 'ngọn đèn', 'đèn vàng', 'đèn nhỏ', 'chiếc đèn', 'lồng đèn']],
  ['lamp', ['đèn ngủ', 'đèn bàn', 'chiếc đèn']],
  ['boat', ['chiếc thuyền', 'thuyền giấy', 'con thuyền', 'thuyền']],
  ['train', ['đoàn tàu', 'chuyến tàu', 'toa tàu', 'sân ga', 'tàu']],
  ['balloon', ['khinh khí cầu', 'bóng bay']],
  ['rainbow', ['cầu vồng']],
  ['hammock', ['chiếc võng', 'võng']],
  ['well', ['chiếc giếng', 'giếng nước', 'giếng']],
  ['pagoda', ['ngôi chùa', 'chùa một cột', 'chùa']],
  ['house', ['ngôi nhà', 'mái nhà', 'ngôi nhà tranh', 'túp lều', 'nhà gỗ', 'nhà']],
  ['tetpole', ['cây nêu']],
  ['bigtree', ['cây đa', 'cây cổ thụ', 'cây sồi']],
  ['banyan', ['cây đa']],
  ['tree', ['cây', 'cành', 'tán lá', 'gốc cây']],
  ['flowers', ['khóm hoa', 'bông hoa', 'hoa cúc', 'hoa hồng', 'hoa', 'nụ hoa', 'cánh hoa']],
  ['reeds', ['tán lau sậy', 'bụi lau', 'lau sậy']],
  ['nest', ['tổ chim', 'chiếc tổ', 'tổ ấm', 'tổ']],
  ['carp', ['cá chép', 'cá chép vàng']],
  ['flute', ['chiếc sáo', 'cây sáo', 'sáo trúc', 'sáo']],
  ['palette', ['bảng màu', 'bát mực']],
  ['mortar', ['chiếc cối', 'cối ngọc', 'chày gỗ', 'cối']],
  ['granary', ['kho thóc']],
  ['sack', ['bao thóc', 'túi thóc']],
  ['anthill', ['tổ kiến']],
  ['book', ['cuốn sách ước', 'sách ước', 'sách']],
  ['pencils', ['hộp bút', 'bút màu', 'cây bút']],
];

const SETTING_RULES = [
  ['room', [['phòng', 3], ['giường', 3], ['đệm', 2], ['cửa sổ', 2], ['lớp mầm non', 2], ['bàn học', 2], ['tủ', 1], ['sàn', 1], ['trần nhà', 2]]],
  ['ocean', [['dưới lòng đại dương', 4], ['đáy biển', 4], ['đại dương', 3], ['san hô', 3], ['cá voi', 2], ['cá heo', 2], ['cá hề', 2], ['hải quỳ', 2], ['bãi cát trắng', 2]]],
  ['beach', [['bờ biển', 4], ['bãi cát', 3], ['làng chài', 3], ['mặt biển', 2], ['sóng biển', 2], ['bờ cát', 2], ['biển khơi', 3], ['mặt nước', 1]]],
  ['pond', [['mặt hồ', 4], ['đầm sen', 4], ['cái ao', 4], ['chiếc ao', 4], ['ao nhỏ', 4], ['bờ ao', 4], ['giếng nước', 3], ['chiếc giếng', 3], ['đáy giếng', 3], ['hồ nước', 3], ['mặt nước', 2], ['đầm', 2], ['hồ', 1], ['ao', 1]]],
  ['river', [['dòng suối', 4], ['con suối', 4], ['bờ suối', 4], ['dòng sông', 4], ['bờ sông', 4], ['dòng nước', 2], ['suối', 2], ['sông', 2]]],
  ['garden', [['khu vườn', 3], ['ngoài vườn', 3], ['trong vườn', 3], ['khóm hoa', 3], ['bông hoa', 2], ['khóm hoa', 3], ['bãi cỏ', 3], ['thảm cỏ', 3], ['đồng hoa', 3], ['bụi cỏ', 2], ['vườn', 2], ['hoa', 1]]],
  ['forest', [['khu rừng', 4], ['rừng thông', 4], ['rừng tre', 4], ['cây cổ thụ', 4], ['cành cây', 2], ['tán lá', 2], ['hốc cây', 3], ['gốc cây', 2], ['bụi cây', 2], ['rừng', 3]]],
  ['field', [['cánh đồng', 4], ['đồng lúa', 4], ['thửa ruộng', 3], ['luống đất', 3], ['vùng đồi', 2], ['cánh đồng lúa', 4], ['ruộng', 2], ['lúa', 2], ['ngô', 1], ['bắp', 1], ['khoai', 1]]],
  ['hill', [['ngọn đồi', 4], ['sườn đồi', 4], ['triền đê', 4], ['đỉnh đồi', 3], ['dốc', 2], ['đồi', 2], ['bãi cỏ', 1]]],
  ['mountain', [['đỉnh núi', 4], ['sườn núi', 4], ['ngọn núi', 4], ['thung lũng', 3], ['núi', 3], ['dãy núi', 4]]],
  ['train', [['sân ga', 4], ['đoàn tàu', 4], ['chuyến tàu', 4], ['toa tàu', 4], ['bánh tàu', 4], ['đường ray', 3], ['tàu', 2]]],
  ['village', [['ngôi làng', 3], ['bản làng', 3], ['ngôi nhà', 3], ['mái nhà', 2], ['lũy tre', 2], ['sân đình', 3], ['xóm làng', 3], ['làng quê', 3], ['làng', 2], ['xóm', 2], ['chùa', 1]]],
  ['snow', [['đồi tuyết', 4], ['tuyết', 3], ['mùa đông', 1]]],
  ['sky', [['bầu trời', 2], ['ngân hà', 3], ['cung trăng', 3], ['trên bầu trời', 3], ['bầu trời đêm', 3], ['giữa trời', 2], ['mây', 1], ['vì sao', 1], ['ngôi sao', 1], ['mặt trăng', 1]]],
];

const CHAR_CLEANERS = {
  cat: (t) => t.replaceAll('cú mèo', ' '),
  squirrel: (t) => t.replaceAll('sóc sơn', ' ').replaceAll('chăm sóc', ' '),
  star: (t) => t.replaceAll('hình ngôi sao', ' ').replaceAll('ngôi sao băng', ' '),
  ant: (t) => t.replaceAll('kiến thức', ' '),
  bee: (t) => t.replaceAll('mật ong', ' '),
  elephant: (t) => t.replaceAll('cá voi', ' ').replaceAll('cá heo', ' ').replaceAll('cá sấu', ' '),
  fish: (t) => t.replaceAll('cá voi', ' ').replaceAll('cá heo', ' ').replaceAll('cá sấu', ' '),
  chicken: (t) => t.replaceAll('gà con', ' ').replaceAll('gà trống', ' '),
  grandma: (t) => t.replaceAll('bà con', ' '),
  peacock: (t) => t.replaceAll('công chúa', ' ').replaceAll('công việc', ' ').replaceAll('công lao', ' ').replaceAll('ông công', ' '),
};

function detectChars(text) {
  const found = [];
  const lower = String(text || '').toLowerCase();
  for (const [kind, phrases] of CHAR_RULES) {
    const clean = CHAR_CLEANERS[kind] ? CHAR_CLEANERS[kind](lower) : lower;
    for (const p of phrases) {
      const idx = clean.indexOf(p);
      if (idx >= 0 && hasPhrase(clean, p)) {
        found.push({ kind, idx });
        break;
      }
    }
  }
  found.sort((a, b) => a.idx - b.idx);
  const out = [];
  for (const f of found) {
    if (!out.includes(f.kind)) out.push(f.kind);
  }
  if (out.filter((k) => !['child', 'person', 'fairy', 'grandma', 'mother', 'father', 'star', 'fairy'].includes(k)).length === 0) {
    // Không có con vật cụ thể: giữ người/trẻ nhỏ nhưng bỏ từ quá chung nếu không có tên.
    if (out.includes('person') && !hasAny(lower, ['chàng', 'người em', 'hoàng tử', 'lang liêu', 'mai an tiêm', 'sọ dừa', 'xì pứ', 'nguyễn tuấn', 'thiền sư', 'tiều phu', 'nghệ sĩ', 'bác nông dân', 'ông cụ', 'ông trời', 'ngọc hoàng', 'chú cuội', 'chị hằng', 'nhà vua', 'vua', 'công chúa'])) {
      out.splice(out.indexOf('person'), 1);
    }
  }
  return out;
}

function detectItems(text) {
  const items = new Set();
  for (const [item, phrases] of ITEM_RULES) {
    if (hasAny(text, phrases)) items.add(item);
  }
  return [...items];
}

function pickSetting(page, baseBg, story) {
  const scores = {};
  for (const [name, rules] of SETTING_RULES) {
    let sc = name === baseBg ? 1.4 : 0;
    for (const [phrase, weight] of rules) {
      if (hasPhrase(page, phrase)) sc += weight;
    }
    scores[name] = sc;
  }
  if (baseBg === 'room' && hasAny(page, ['trong phòng', 'căn phòng', 'phòng ngủ', 'chiếc giường', 'trên giường', 'cửa sổ', 'đệm', 'gối', 'chăn'])) scores.room += 2.5;
  if (baseBg === 'room' && hasAny(page, ['bầu trời', 'cành cây', 'khu rừng'])) scores.room -= 1;
  let best = baseBg;
  let bestScore = -1;
  for (const k of Object.keys(scores)) {
    if (scores[k] > bestScore) { bestScore = scores[k]; best = k; }
  }
  if (bestScore < 1.2) return baseBg;
  return best;
}

// ============================================================
// 3. Bộ vẽ nhân vật (toạ độ: chân tại y=0)
// ============================================================
function drawBear(x, y, s, o = {}) {
  const c = o.color || '#b07c56';
  return `<g transform="translate(${x},${y}) scale(${s})">
    <circle cx="-16" cy="-54" r="9" fill="${shade(c, -0.15)}"/><circle cx="16" cy="-54" r="9" fill="${shade(c, -0.15)}"/>
    <ellipse cx="0" cy="-20" rx="23" ry="22" fill="${c}"/>
    <ellipse cx="0" cy="-15" rx="12" ry="13" fill="${shade(c, 0.55)}"/>
    <circle cx="0" cy="-48" r="19" fill="${c}"/>
    <ellipse cx="0" cy="-41" rx="9" ry="7" fill="${shade(c, 0.55)}"/>
    ${eyes(0, -53, 7, o.sleep)}
    <circle cx="0" cy="-44" r="2.6" fill="#4a2c18"/>
    <path d="M-5 -38 Q0 -34 5 -38" fill="none" stroke="#4a2c18" stroke-width="1.8" stroke-linecap="round"/>
  </g>`;
}

function drawRabbit(x, y, s, o = {}) {
  const c = o.color || '#f8fafc';
  return `<g transform="translate(${x},${y}) scale(${s})">
    <ellipse cx="-9" cy="-52" rx="6" ry="24" fill="${c}" stroke="#dbe3ee" stroke-width="1.5"/>
    <ellipse cx="9" cy="-52" rx="6" ry="24" fill="${c}" stroke="#dbe3ee" stroke-width="1.5"/>
    <ellipse cx="-9" cy="-52" rx="3" ry="16" fill="#fbcfe8"/><ellipse cx="9" cy="-52" rx="3" ry="16" fill="#fbcfe8"/>
    <ellipse cx="0" cy="-18" rx="18" ry="19" fill="${c}" stroke="#dbe3ee" stroke-width="1.5"/>
    <circle cx="0" cy="-42" r="16" fill="${c}" stroke="#dbe3ee" stroke-width="1.5"/>
    ${eyes(0, -45, 5.5, o.sleep)}
    <path d="M-4 -37 Q0 -33 4 -37" fill="none" stroke="#64748b" stroke-width="1.8" stroke-linecap="round"/>
    <circle cx="0" cy="-39" r="2.2" fill="#f472b6"/>
    <circle cx="17" cy="-12" r="6" fill="${shade(c, -0.06)}"/>
  </g>`;
}

function drawCat(x, y, s, o = {}) {
  const c = o.color || '#6b7280';
  return `<g transform="translate(${x},${y}) scale(${s})">
    <path d="M17 -14 Q36 -18 34 -38" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round"/>
    <ellipse cx="0" cy="-17" rx="20" ry="21" fill="${c}"/>
    <circle cx="0" cy="-44" r="17" fill="${c}"/>
    <polygon points="-15,-54 -10,-70 -2,-58" fill="${c}"/><polygon points="2,-58 10,-70 15,-54" fill="${c}"/>
    <polygon points="-11,-56 -9,-64 -5,-59" fill="#fbcfe8"/><polygon points="5,-59 9,-64 11,-56" fill="#fbcfe8"/>
    ${eyes(0, -47, 6, o.sleep, 2.4, '#facc15')}
    <path d="M-4 -39 Q0 -35 4 -39" fill="none" stroke="#f472b6" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M-16 -41 L-24 -43 M-16 -38 L-24 -36 M16 -41 L24 -43 M16 -38 L24 -36" stroke="#e5e7eb" stroke-width="1.2"/>
  </g>`;
}

function drawSquirrel(x, y, s, o = {}) {
  const c = o.color || '#d97706';
  return `<g transform="translate(${x},${y}) scale(${s})">
    <path d="M16 -54 Q52 -48 42 -14 Q32 -34 16 -30 Z" fill="${shade(c, -0.05)}"/>
    <ellipse cx="0" cy="-18" rx="17" ry="18" fill="${c}"/>
    <ellipse cx="-3" cy="-16" rx="9" ry="11" fill="#fde68a"/>
    <circle cx="0" cy="-44" r="15" fill="${c}"/>
    <polygon points="-13,-52 -7,-64 -1,-54" fill="${c}"/><polygon points="2,-54 8,-64 13,-52" fill="${c}"/>
    ${eyes(0, -46, 5, o.sleep)}
    <path d="M-4 -39 Q0 -35 4 -39" fill="none" stroke="#78350f" stroke-width="1.8" stroke-linecap="round"/>
  </g>`;
}

function drawTurtle(x, y, s, o = {}) {
  return `<g transform="translate(${x},${y}) scale(${s})">
    <ellipse cx="-14" cy="-2" rx="8" ry="6" fill="#4ade80"/><ellipse cx="14" cy="-2" rx="8" ry="6" fill="#4ade80"/>
    <path d="M-30 -6 A30 28 0 0 1 30 -6 Z" fill="#15803d"/>
    <path d="M-18 -8 Q0 -26 18 -8 M-8 -30 L-8 -6 M8 -30 L8 -6" fill="none" stroke="#86efac" stroke-width="2.4"/>
    <circle cx="34" cy="-20" r="12" fill="#4ade80"/>
    ${eyes(34, -24, 4, o.sleep, 2, '#14532d')}
    <path d="M35 -17 Q39 -14 43 -17" fill="none" stroke="#14532d" stroke-width="1.8" stroke-linecap="round"/>
  </g>`;
}

function drawFox(x, y, s, o = {}) {
  const c = o.color || '#ea580c';
  return `<g transform="translate(${x},${y}) scale(${s})">
    <path d="M18 -16 Q46 -12 40 -42 Q32 -26 18 -28 Z" fill="${c}"/><path d="M40 -42 Q44 -26 36 -22" fill="none" stroke="#fff7ed" stroke-width="7" stroke-linecap="round"/>
    <ellipse cx="0" cy="-18" rx="18" ry="20" fill="${c}"/>
    <ellipse cx="0" cy="-15" rx="10" ry="12" fill="#fff7ed"/>
    <circle cx="0" cy="-44" r="16" fill="${c}"/>
    <polygon points="-15,-52 -10,-68 -2,-56" fill="${c}"/><polygon points="2,-56 10,-68 15,-52" fill="${c}"/>
    <polygon points="-11,-55 -9,-62 -5,-57" fill="#fed7aa"/><polygon points="5,-57 9,-62 11,-55" fill="#fed7aa"/>
    <ellipse cx="0" cy="-36" rx="9" ry="7" fill="#fff7ed"/>
    ${eyes(0, -46, 5.4, o.sleep)}
    <circle cx="0" cy="-39" r="2.3" fill="#431407"/>
  </g>`;
}

function drawOwl(x, y, s, o = {}) {
  const c = o.color || '#92400e';
  return `<g transform="translate(${x},${y}) scale(${s})">
    <polygon points="-18,-64 -13,-78 -6,-64" fill="${c}"/><polygon points="18,-64 13,-78 6,-64" fill="${c}"/>
    <ellipse cx="0" cy="-28" rx="22" ry="28" fill="${c}"/>
    <ellipse cx="0" cy="-22" rx="13" ry="17" fill="#fde68a"/>
    <circle cx="-9" cy="-42" r="8" fill="#fff7ed"/><circle cx="9" cy="-42" r="8" fill="#fff7ed"/>
    ${eyes(0, -42, 9, o.sleep, 2.8, '#1c1917')}
    <polygon points="0,-38 -4,-33 4,-33" fill="#f59e0b"/>
    <path d="M-22 -24 Q-28 -8 -18 -4 M22 -24 Q28 -8 18 -4" fill="none" stroke="${shade(c, -0.15)}" stroke-width="4" stroke-linecap="round"/>
  </g>`;
}

function drawHedgehog(x, y, s, o = {}) {
  return `<g transform="translate(${x},${y}) scale(${s})">
    <path d="M-28 -8 L-34 -24 L-22 -20 L-24 -36 L-12 -28 L-8 -42 L2 -30 L10 -42 L14 -28 L26 -34 L24 -20 L34 -22 L28 -8 Z" fill="#78350f"/>
    <ellipse cx="0" cy="-14" rx="21" ry="14" fill="#d6a06a"/>
    <ellipse cx="-12" cy="-15" rx="10" ry="9" fill="#fde3c2"/>
    <circle cx="0" cy="-12" r="2.4" fill="#451a03"/>
    ${eyes(-4, -19, 4.5, o.sleep, 1.9)}
    <ellipse cx="-18" cy="-1" rx="5" ry="3" fill="#92400e"/><ellipse cx="18" cy="-1" rx="5" ry="3" fill="#92400e"/>
  </g>`;
}

function drawSheep(x, y, s, o = {}) {
  return `<g transform="translate(${x},${y}) scale(${s})">
    <g fill="#f8fafc"><circle cx="-16" cy="-32" r="13"/><circle cx="-6" cy="-42" r="14"/><circle cx="10" cy="-42" r="14"/><circle cx="22" cy="-32" r="12"/><circle cx="-20" cy="-16" r="14"/><circle cx="0" cy="-14" r="16"/><circle cx="20" cy="-16" r="14"/></g>
    <rect x="-12" y="-2" width="6" height="12" rx="3" fill="#475569"/><rect x="8" y="-2" width="6" height="12" rx="3" fill="#475569"/>
    <ellipse cx="0" cy="-28" rx="11" ry="12" fill="#334155"/>
    <ellipse cx="0" cy="-25" rx="6" ry="5" fill="#e2e8f0"/>
    ${eyes(0, -31, 4.5, o.sleep, 1.8, '#f8fafc')}
  </g>`;
}

function drawElephant(x, y, s, o = {}) {
  const c = o.color || '#94a3b8';
  return `<g transform="translate(${x},${y}) scale(${s})">
    <ellipse cx="-18" cy="-2" rx="8" ry="6" fill="${c}"/><ellipse cx="18" cy="-2" rx="8" ry="6" fill="${c}"/>
    <ellipse cx="0" cy="-28" rx="26" ry="24" fill="${c}"/>
    <ellipse cx="-24" cy="-42" rx="15" ry="20" fill="${shade(c, 0.12)}"/><ellipse cx="24" cy="-42" rx="15" ry="20" fill="${shade(c, 0.12)}"/>
    <circle cx="0" cy="-48" r="18" fill="${c}"/>
    <path d="M0 -40 Q14 -26 8 -8" fill="none" stroke="${c}" stroke-width="11" stroke-linecap="round"/>
    ${eyes(0, -51, 6, o.sleep)}
    <path d="M-5 -40 Q0 -36 5 -40" fill="none" stroke="#475569" stroke-width="1.8" stroke-linecap="round"/>
  </g>`;
}

function drawWhale(x, y, s, o = {}) {
  return `<g transform="translate(${x},${y}) scale(${s})">
    <ellipse cx="0" cy="0" rx="52" ry="26" fill="#38bdf8"/>
    <path d="M46 0 Q66 -20 78 -12 Q66 0 78 14 Q62 14 46 4 Z" fill="#0284c7"/>
    <ellipse cx="0" cy="10" rx="34" ry="13" fill="#e0f2fe" opacity="0.85"/>
    <path d="M-30 -4 Q-25 1 -20 -4" fill="none" stroke="#082f49" stroke-width="2.4" stroke-linecap="round"/>
    <circle cx="-22" cy="-12" r="2.2" fill="#082f49"/>
    <circle cx="-42" cy="-6" r="12" fill="#e0f2fe" opacity="0.35"/>
    <path d="M-8 -26 Q-8 -42 -16 -46 M-2 -28 Q2 -44 10 -48" fill="none" stroke="#bae6fd" stroke-width="4" stroke-linecap="round"/>
  </g>`;
}

function drawDolphin(x, y, s, o = {}) {
  return `<g transform="translate(${x},${y}) scale(${s})">
    <path d="M-48 0 Q-20 -30 10 -28 Q36 -26 48 -6 Q30 -2 16 8 Q-6 22 -30 14 Z" fill="#60a5fa"/>
    <path d="M48 -6 Q58 -18 62 -6 Q56 2 48 2 Z" fill="#3b82f6"/>
    <path d="M-6 -28 Q2 -44 14 -46 Q12 -34 10 -26 Z" fill="#3b82f6"/>
    <path d="M-28 12 Q-40 26 -50 28 Q-44 16 -36 8 Z" fill="#3b82f6"/>
    <circle cx="-26" cy="-10" r="2.2" fill="#0c4a6e"/>
    <path d="M-34 2 Q-26 6 -18 3" fill="none" stroke="#0c4a6e" stroke-width="1.8" stroke-linecap="round"/>
  </g>`;
}

function drawFish(x, y, s, o = {}) {
  const c = o.color || '#f97316';
  return `<g transform="translate(${x},${y}) scale(${s})">
    <ellipse cx="0" cy="0" rx="20" ry="13" fill="${c}"/>
    <polygon points="16,0 34,-12 34,12" fill="${shade(c, 0.2)}"/>
    <path d="M-2 -13 Q4 -22 10 -12 Z" fill="${shade(c, -0.1)}"/>
    <circle cx="-9" cy="-3" r="2.2" fill="#1e293b"/>
    <path d="M-16 4 Q-12 7 -8 4" fill="none" stroke="#7c2d12" stroke-width="1.6" stroke-linecap="round"/>
    <circle cx="-2" cy="2" r="2" fill="#fff7ed" opacity="0.5"/>
  </g>`;
}

function drawDuck(x, y, s, o = {}) {
  const c = o.color || '#fde047';
  return `<g transform="translate(${x},${y}) scale(${s})">
    <ellipse cx="0" cy="-16" rx="21" ry="15" fill="${c}"/>
    <circle cx="14" cy="-34" r="13" fill="${c}"/>
    <polygon points="24,-35 38,-32 24,-29" fill="#f97316"/>
    <path d="M-10 -18 Q0 -24 8 -16" fill="none" stroke="${shade(c, 0.3)}" stroke-width="4" stroke-linecap="round"/>
    ${eyes(16, -37, 0, o.sleep, 2.2)}
    <circle cx="11" cy="-37" r="2.2" fill="#1e293b"/>
  </g>`;
}

function drawChick(x, y, s, o = {}) {
  return `<g transform="translate(${x},${y}) scale(${s})">
    <circle cx="0" cy="-18" r="14" fill="#facc15"/>
    <circle cx="0" cy="-35" r="11" fill="#fde047"/>
    <polygon points="9,-36 18,-33 9,-30" fill="#ea580c"/>
    <circle cx="3" cy="-38" r="2" fill="#1e293b"/>
    <path d="M-8 -12 Q-16 -10 -14 -4" fill="none" stroke="#f59e0b" stroke-width="3" stroke-linecap="round"/>
  </g>`;
}

function drawChicken(x, y, s, o = {}) {
  const c = o.color || '#fff7ed';
  return `<g transform="translate(${x},${y}) scale(${s})">
    <path d="M12 -20 Q34 -34 30 -10 Q40 -18 38 -2 Q24 -6 14 -10 Z" fill="${o.rooster ? '#f59e0b' : shade(c, 0.1)}"/>
    <ellipse cx="0" cy="-18" rx="20" ry="17" fill="${c}"/>
    <circle cx="10" cy="-42" r="12" fill="${c}"/>
    ${o.rooster ? '<path d="M-1 -52 Q4 -64 9 -52 Q14 -64 19 -52 Q22 -58 23 -47 L-2 -47 Z" fill="#dc2626"/>' : '<path d="M2 -52 Q6 -60 10 -52 Q14 -59 18 -51 Z" fill="#dc2626"/>'}
    <polygon points="21,-43 31,-40 21,-37" fill="#f59e0b"/>
    <path d="M13 -33 Q16 -28 13 -25" fill="none" stroke="#dc2626" stroke-width="2"/>
    <circle cx="14" cy="-45" r="2.2" fill="#1e293b"/>
    <path d="M-14 -2 L-14 4 M6 -2 L6 4" stroke="#f59e0b" stroke-width="3" stroke-linecap="round"/>
    ${o.rooster ? '<path d="M-8 -22 Q2 -30 12 -20" fill="none" stroke="#f59e0b" stroke-width="4" stroke-linecap="round"/>' : ''}
  </g>`;
}

function drawGoose(x, y, s, o = {}) {
  return `<g transform="translate(${x},${y}) scale(${s})">
    <ellipse cx="0" cy="-16" rx="22" ry="15" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1.5"/>
    <path d="M8 -26 Q14 -50 10 -58" fill="none" stroke="#f8fafc" stroke-width="9" stroke-linecap="round"/>
    <circle cx="10" cy="-60" r="10" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1.5"/>
    <polygon points="19,-61 30,-58 19,-55" fill="#f97316"/>
    <circle cx="13" cy="-63" r="2" fill="#1e293b"/>
    <path d="M-14 -18 Q-2 -24 8 -18" fill="none" stroke="#cbd5e1" stroke-width="3" stroke-linecap="round"/>
  </g>`;
}

function drawBird(x, y, s, o = {}) {
  const c = o.color || '#38bdf8';
  return `<g transform="translate(${x},${y}) scale(${s})">
    <ellipse cx="0" cy="-8" rx="15" ry="11" fill="${c}"/>
    <circle cx="10" cy="-18" r="9" fill="${c}"/>
    <polygon points="18,-19 28,-16 18,-13" fill="#f59e0b"/>
    <path d="M-8 -10 Q0 -20 8 -12 Q0 -8 -8 -10 Z" fill="${shade(c, 0.25)}"/>
    <path d="M-14 -4 Q-22 -10 -18 -18 Q-10 -12 -12 -2" fill="${shade(c, -0.1)}"/>
    <circle cx="13" cy="-20" r="1.8" fill="#1e293b"/>
  </g>`;
}

function drawButterfly(x, y, s, o = {}) {
  const c = o.color || '#c084fc';
  return `<g transform="translate(${x},${y}) scale(${s})">
    <g transform="rotate(-18)">
      <ellipse cx="-22" cy="-24" rx="20" ry="15" fill="${c}" opacity="0.92"/>
      <ellipse cx="22" cy="-24" rx="20" ry="15" fill="${c}" opacity="0.92"/>
      <ellipse cx="-16" cy="-4" rx="13" ry="10" fill="${shade(c, 0.2)}"/>
      <ellipse cx="16" cy="-4" rx="13" ry="10" fill="${shade(c, 0.2)}"/>
    </g>
    <rect x="-3" y="-30" width="6" height="36" rx="3" fill="#3f2a1d"/>
    <circle cx="-6" cy="-18" r="2" fill="#fff7ed"/><circle cx="6" cy="-18" r="2" fill="#fff7ed"/>
    <path d="M-2 -30 Q-10 -40 -12 -44 M2 -30 Q10 -40 12 -44" fill="none" stroke="#3f2a1d" stroke-width="1.6" stroke-linecap="round"/>
  </g>`;
}

function drawFirefly(x, y, s, o = {}) {
  return `<g transform="translate(${x},${y}) scale(${s})">
    <circle cx="0" cy="0" r="24" fill="#fef08a" opacity="0.18"/>
    <circle cx="0" cy="0" r="13" fill="#fef08a" opacity="0.28"/>
    <ellipse cx="0" cy="-4" rx="7" ry="10" fill="#3f3f46"/>
    <circle cx="0" cy="2" r="5" fill="#fde047"/>
    <ellipse cx="-8" cy="-8" rx="8" ry="5" fill="#e0f2fe" opacity="0.6" transform="rotate(-25 -8 -8)"/>
    <ellipse cx="8" cy="-8" rx="8" ry="5" fill="#e0f2fe" opacity="0.6" transform="rotate(25 8 -8)"/>
    <circle cx="-2" cy="-8" r="1.4" fill="#fff"/><circle cx="2" cy="-8" r="1.4" fill="#fff"/>
  </g>`;
}

function drawSnail(x, y, s, o = {}) {
  return `<g transform="translate(${x},${y}) scale(${s})">
    <path d="M-34 -2 Q-42 -6 -46 -2 Q-40 4 -28 2 L24 2 Q34 2 34 -4 Q24 -8 18 -6 Z" fill="#86efac"/>
    <circle cx="0" cy="-16" r="20" fill="#f59e0b"/>
    <path d="M0 -16 Q0 -28 10 -26 Q20 -22 14 -12 Q8 -4 0 -8 Q-6 -12 -2 -18" fill="none" stroke="#b45309" stroke-width="3" stroke-linecap="round"/>
    <path d="M-34 -4 Q-40 -18 -46 -18 M-32 -4 Q-38 -14 -34 -22" fill="none" stroke="#4ade80" stroke-width="2" stroke-linecap="round"/>
    <circle cx="-42" cy="-20" r="2" fill="#14532d"/><circle cx="-30" cy="-24" r="2" fill="#14532d"/>
  </g>`;
}

function drawFrog(x, y, s, o = {}) {
  return `<g transform="translate(${x},${y}) scale(${s})">
    <ellipse cx="0" cy="-10" rx="22" ry="16" fill="#4ade80"/>
    <ellipse cx="0" cy="-6" rx="13" ry="9" fill="#bbf7d0"/>
    <circle cx="-12" cy="-28" r="8" fill="#4ade80"/><circle cx="12" cy="-28" r="8" fill="#4ade80"/>
    <circle cx="-12" cy="-29" r="3.4" fill="#fff"/><circle cx="12" cy="-29" r="3.4" fill="#fff"/>
    <circle cx="-12" cy="-29" r="1.8" fill="#14532d"/><circle cx="12" cy="-29" r="1.8" fill="#14532d"/>
    <path d="M-8 -12 Q0 -6 8 -12" fill="none" stroke="#166534" stroke-width="1.8" stroke-linecap="round"/>
    <ellipse cx="-22" cy="-2" rx="9" ry="5" fill="#22c55e"/><ellipse cx="22" cy="-2" rx="9" ry="5" fill="#22c55e"/>
  </g>`;
}

function drawBuffalo(x, y, s, o = {}) {
  const c = '#475569';
  return `<g transform="translate(${x},${y}) scale(${s})">
    <ellipse cx="0" cy="-22" rx="32" ry="22" fill="${c}"/>
    <circle cx="26" cy="-42" r="16" fill="${c}"/>
    <path d="M20 -56 Q8 -72 4 -58 M32 -56 Q42 -72 46 -56" fill="none" stroke="#e2e8f0" stroke-width="5" stroke-linecap="round"/>
    <ellipse cx="38" cy="-38" rx="9" ry="7" fill="${shade(c, 0.25)}"/>
    <circle cx="32" cy="-46" r="2" fill="#f8fafc"/>
    <path d="M-18 -2 L-18 6 M12 -2 L12 6" stroke="#334155" stroke-width="6" stroke-linecap="round"/>
  </g>`;
}

function drawTiger(x, y, s, o = {}) {
  const c = o.color || '#f59e0b';
  return `<g transform="translate(${x},${y}) scale(${s})">
    <path d="M18 -14 Q40 -26 34 -46" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round"/>
    <path d="M32 -34 L26 -30 M34 -42 L27 -39" stroke="#451a03" stroke-width="3"/>
    <ellipse cx="0" cy="-18" rx="21" ry="21" fill="${c}"/>
    <path d="M-10 -30 L-8 -22 M0 -32 L0 -22 M10 -30 L8 -22" stroke="#451a03" stroke-width="3" stroke-linecap="round"/>
    <circle cx="0" cy="-44" r="17" fill="${c}"/>
    <polygon points="-15,-54 -10,-66 -3,-56" fill="${c}"/><polygon points="3,-56 10,-66 15,-54" fill="${c}"/>
    <path d="M-12 -50 Q-10 -46 -7 -49 M12 -50 Q10 -46 7 -49" stroke="#451a03" stroke-width="2.4" fill="none"/>
    ${eyes(0, -46, 6, o.sleep)}
    <ellipse cx="0" cy="-39" rx="8" ry="6" fill="#fff7ed"/>
    <circle cx="0" cy="-41" r="2.3" fill="#431407"/>
  </g>`;
}

function drawMouse(x, y, s, o = {}) {
  return `<g transform="translate(${x},${y}) scale(${s})">
    <path d="M-14 -4 Q-34 -2 -32 -18" fill="none" stroke="#a8a29e" stroke-width="3" stroke-linecap="round"/>
    <ellipse cx="0" cy="-14" rx="18" ry="16" fill="#a8a29e"/>
    <circle cx="0" cy="-36" r="14" fill="#a8a29e"/>
    <circle cx="-13" cy="-46" r="8" fill="#a8a29e"/><circle cx="13" cy="-46" r="8" fill="#a8a29e"/>
    <circle cx="-13" cy="-46" r="4.5" fill="#fbcfe8"/><circle cx="13" cy="-46" r="4.5" fill="#fbcfe8"/>
    ${eyes(0, -38, 5, o.sleep, 2)}
    <circle cx="0" cy="-32" r="2.4" fill="#f472b6"/>
  </g>`;
}

function drawGiraffe(x, y, s, o = {}) {
  const c = o.color || '#fbbf24';
  return `<g transform="translate(${x},${y}) scale(${s})">
    <rect x="-18" y="-8" width="7" height="16" rx="3" fill="${shade(c, -0.1)}"/><rect x="11" y="-8" width="7" height="16" rx="3" fill="${shade(c, -0.1)}"/>
    <ellipse cx="0" cy="-34" rx="20" ry="24" fill="${c}"/>
    <rect x="-9" y="-94" width="16" height="52" rx="8" fill="${c}"/>
    <circle cx="-3" cy="-104" r="13" fill="${c}"/>
    <path d="M-8 -114 L-8 -124 M2 -114 L2 -124" stroke="#78350f" stroke-width="2.6" stroke-linecap="round"/>
    <circle cx="-8" cy="-124" r="2.6" fill="#78350f"/><circle cx="2" cy="-124" r="2.6" fill="#78350f"/>
    <circle cx="-8" cy="-108" r="2" fill="#1e293b"/>
    <ellipse cx="-16" cy="-100" rx="8" ry="6" fill="#fde68a"/>
    <g fill="#b45309" opacity="0.55"><circle cx="-8" cy="-42" r="5"/><circle cx="8" cy="-28" r="4"/><circle cx="-2" cy="-22" r="3.5"/><circle cx="-3" cy="-76" r="4"/></g>
  </g>`;
}

function drawDeer(x, y, s, o = {}) {
  return `<g transform="translate(${x},${y}) scale(${s})">
    <rect x="-18" y="-6" width="6" height="14" rx="3" fill="#78350f"/><rect x="12" y="-6" width="6" height="14" rx="3" fill="#78350f"/>
    <ellipse cx="0" cy="-22" rx="21" ry="18" fill="#a16207"/>
    <circle cx="22" cy="-42" r="13" fill="#a16207"/>
    <path d="M18 -52 Q8 -68 14 -78 M18 -52 Q26 -68 34 -74 M14 -64 L6 -66 M26 -66 L34 -68" fill="none" stroke="#78350f" stroke-width="3" stroke-linecap="round"/>
    <ellipse cx="32" cy="-40" rx="7" ry="5" fill="#fde68a"/>
    <circle cx="26" cy="-45" r="2" fill="#1e293b"/>
    <g fill="#fde68a" opacity="0.6"><circle cx="-8" cy="-24" r="3"/><circle cx="6" cy="-18" r="3"/><circle cx="-2" cy="-30" r="2.5"/></g>
  </g>`;
}

function drawAnt(x, y, s, o = {}) {
  return `<g transform="translate(${x},${y}) scale(${s})">
    <ellipse cx="-16" cy="-8" rx="9" ry="7" fill="#1f2937"/><ellipse cx="0" cy="-9" rx="7" ry="6" fill="#1f2937"/><circle cx="14" cy="-10" r="6" fill="#1f2937"/>
    <path d="M10 -16 Q14 -22 18 -20 M16 -14 Q22 -18 26 -14 M-18 -2 L-22 4 M-10 -2 L-10 5 M2 -2 L4 5 M8 -2 L12 4" fill="none" stroke="#1f2937" stroke-width="2" stroke-linecap="round"/>
    <circle cx="17" cy="-11" r="1.3" fill="#f8fafc"/>
  </g>`;
}

function drawBee(x, y, s, o = {}) {
  return `<g transform="translate(${x},${y}) scale(${s})">
    <ellipse cx="-8" cy="-20" rx="13" ry="8" fill="#e0f2fe" opacity="0.8"/><ellipse cx="8" cy="-20" rx="13" ry="8" fill="#e0f2fe" opacity="0.8"/>
    <ellipse cx="0" cy="-4" rx="20" ry="13" fill="#facc15"/>
    <path d="M-8 -16 L-8 8 M2 -17 L2 9 M11 -14 L11 7" stroke="#1f2937" stroke-width="4"/>
    <circle cx="-16" cy="-8" r="1.8" fill="#1f2937"/>
    <path d="M-20 -8 Q-26 -10 -28 -6" fill="none" stroke="#1f2937" stroke-width="1.6" stroke-linecap="round"/>
  </g>`;
}

function drawPeacock(x, y, s, o = {}) {
  const feather = (ang, col) => `<g transform="rotate(${ang})"><ellipse cx="0" cy="-46" rx="11" ry="34" fill="${col}"/><circle cx="0" cy="-68" r="8" fill="#0ea5e9"/><circle cx="0" cy="-68" r="4" fill="#fde047"/></g>`;
  return `<g transform="translate(${x},${y}) scale(${s})">
    <g opacity="0.95">${feather(-58, '#16a34a')}${feather(-30, '#0d9488')}${feather(0, '#0ea5e9')}${feather(30, '#2563eb')}${feather(58, '#7c3aed')}</g>
    <ellipse cx="0" cy="-16" rx="14" ry="17" fill="#1d4ed8"/>
    <circle cx="0" cy="-38" r="11" fill="#1d4ed8"/>
    <path d="M0 -46 L3 -54 L6 -46 Z" fill="#facc15"/>
    <polygon points="9,-39 18,-36 9,-33" fill="#facc15"/>
    <circle cx="4" cy="-41" r="1.8" fill="#fff"/>
    <path d="M-12 -16 Q-20 -22 -20 -30" fill="none" stroke="#1e3a8a" stroke-width="3" stroke-linecap="round"/>
  </g>`;
}

function drawCrow(x, y, s, o = {}) {
  const c = '#1f2937';
  return `<g transform="translate(${x},${y}) scale(${s})">
    <ellipse cx="0" cy="-14" rx="20" ry="16" fill="${c}"/>
    <circle cx="12" cy="-34" r="12" fill="${c}"/>
    <polygon points="22,-35 36,-31 22,-28" fill="#4b5563"/>
    <path d="M-12 -16 Q-2 -24 8 -14 Q0 -8 -12 -16 Z" fill="#374151"/>
    <path d="M-16 -4 Q-28 -26 -30 -8 Q-22 -2 -16 -4 Z" fill="#111827"/>
    <circle cx="15" cy="-36" r="2" fill="#f8fafc"/>
    <path d="M-18 -2 L-18 5 M-4 -2 L-4 5" stroke="#f59e0b" stroke-width="2.4" stroke-linecap="round"/>
  </g>`;
}

function drawDragon(x, y, s, o = {}) {
  const c = '#16a34a';
  return `<g transform="translate(${x},${y}) scale(${s})">
    <path d="M-46 2 Q-36 -18 -16 -12 Q2 -6 12 -18 Q24 -30 38 -20" fill="none" stroke="${c}" stroke-width="12" stroke-linecap="round"/>
    <path d="M-44 2 Q-40 -8 -32 -10 M-22 -14 Q-20 -24 -14 -20 M-2 -10 Q0 -20 6 -14" fill="none" stroke="#facc15" stroke-width="3" stroke-linecap="round"/>
    <circle cx="42" cy="-22" r="12" fill="${c}"/>
    <path d="M36 -32 Q34 -42 42 -36 Q44 -44 48 -34" fill="none" stroke="#facc15" stroke-width="3" stroke-linecap="round"/>
    <circle cx="46" cy="-24" r="2" fill="#fff7ed"/>
    <path d="M48 -17 Q54 -14 58 -18" fill="none" stroke="#dc2626" stroke-width="1.8" stroke-linecap="round"/>
  </g>`;
}

function drawPig(x, y, s, o = {}) {
  return `<g transform="translate(${x},${y}) scale(${s})">
    <ellipse cx="0" cy="-16" rx="20" ry="18" fill="#f9a8d4"/>
    <circle cx="0" cy="-40" r="16" fill="#f9a8d4"/>
    <polygon points="-14,-52 -10,-62 -3,-53" fill="#f472b6"/><polygon points="3,-53 10,-62 14,-52" fill="#f472b6"/>
    <ellipse cx="0" cy="-38" rx="8" ry="6" fill="#f472b6"/>
    <circle cx="-3" cy="-38" r="1.4" fill="#831843"/><circle cx="3" cy="-38" r="1.4" fill="#831843"/>
    ${eyes(0, -45, 6, o.sleep, 2)}
    <rect x="-14" y="-4" width="6" height="8" rx="3" fill="#f472b6"/><rect x="8" y="-4" width="6" height="8" rx="3" fill="#f472b6"/>
  </g>`;
}

function drawMonkey(x, y, s, o = {}) {
  return `<g transform="translate(${x},${y}) scale(${s})">
    <path d="M16 -14 Q38 -18 34 -34" fill="none" stroke="#92400e" stroke-width="5" stroke-linecap="round"/>
    <ellipse cx="0" cy="-18" rx="17" ry="19" fill="#92400e"/>
    <circle cx="0" cy="-42" r="15" fill="#92400e"/>
    <circle cx="-15" cy="-44" r="6" fill="#92400e"/><circle cx="15" cy="-44" r="6" fill="#92400e"/>
    <circle cx="-15" cy="-44" r="3" fill="#fde68a"/><circle cx="15" cy="-44" r="3" fill="#fde68a"/>
    <ellipse cx="0" cy="-40" rx="10" ry="9" fill="#fde68a"/>
    ${eyes(0, -44, 5, o.sleep, 2)}
    <path d="M-4 -37 Q0 -33 4 -37" fill="none" stroke="#78350f" stroke-width="1.7" stroke-linecap="round"/>
  </g>`;
}

function drawGoat(x, y, s, o = {}) {
  return `<g transform="translate(${x},${y}) scale(${s})">
    <ellipse cx="0" cy="-18" rx="20" ry="17" fill="#e7e5e4"/>
    <circle cx="18" cy="-38" r="12" fill="#e7e5e4"/>
    <path d="M12 -48 Q8 -60 14 -62 M22 -48 Q26 -60 22 -62" fill="none" stroke="#a8a29e" stroke-width="3.4" stroke-linecap="round"/>
    <path d="M22 -27 Q24 -18 22 -14" fill="none" stroke="#a8a29e" stroke-width="2.4" stroke-linecap="round"/>
    <circle cx="23" cy="-40" r="1.8" fill="#1e293b"/>
    <path d="M-14 -2 L-14 5 M8 -2 L8 5" stroke="#a8a29e" stroke-width="3.4" stroke-linecap="round"/>
  </g>`;
}

function drawSnake(x, y, s, o = {}) {
  return `<g transform="translate(${x},${y}) scale(${s})">
    <path d="M-36 0 Q-24 -18 -8 -6 Q4 6 16 -6 Q26 -16 34 -8" fill="none" stroke="#22c55e" stroke-width="9" stroke-linecap="round"/>
    <circle cx="38" cy="-9" r="8" fill="#22c55e"/>
    <circle cx="42" cy="-11" r="1.8" fill="#14532d"/>
    <path d="M44 -5 Q48 -3 50 -7" fill="none" stroke="#dc2626" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M-26 -6 Q-24 -12 -20 -10 M0 -8 Q2 -14 6 -12" fill="none" stroke="#86efac" stroke-width="2.4" stroke-linecap="round"/>
  </g>`;
}

function drawDog(x, y, s, o = {}) {
  const c = o.color || '#d97706';
  return `<g transform="translate(${x},${y}) scale(${s})">
    <path d="M16 -18 Q34 -20 36 -36" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round"/>
    <ellipse cx="0" cy="-17" rx="20" ry="19" fill="${c}"/>
    <circle cx="0" cy="-42" r="16" fill="${c}"/>
    <ellipse cx="-16" cy="-46" rx="6" ry="13" fill="${shade(c, -0.2)}"/><ellipse cx="16" cy="-46" rx="6" ry="13" fill="${shade(c, -0.2)}"/>
    <ellipse cx="0" cy="-34" rx="9" ry="7" fill="#fde68a"/>
    ${eyes(0, -45, 5.6, o.sleep)}
    <circle cx="0" cy="-37" r="2.6" fill="#451a03"/>
    <path d="M-4 -32 Q0 -28 4 -32" fill="none" stroke="#451a03" stroke-width="1.7" stroke-linecap="round"/>
  </g>`;
}

function drawCrocodile(x, y, s, o = {}) {
  return `<g transform="translate(${x},${y}) scale(${s})">
    <ellipse cx="0" cy="-12" rx="36" ry="13" fill="#15803d"/>
    <path d="M30 -12 Q48 -12 52 -6 Q50 0 30 0 Z" fill="#16a34a"/>
    <path d="M36 -4 L38 0 L40 -4 L42 0 L44 -4 L46 0" stroke="#f8fafc" stroke-width="2" fill="none"/>
    <circle cx="20" cy="-16" r="2.4" fill="#facc15"/>
    <path d="M-30 -2 L-34 6 M-22 -2 L-24 6 M26 -2 L24 6 M34 -2 L38 6" stroke="#15803d" stroke-width="4" stroke-linecap="round"/>
    <path d="M-8 -24 L-4 -30 L0 -23" fill="#15803d"/><path d="M6 -23 L10 -30 L14 -22" fill="#15803d"/>
  </g>`;
}

function drawStarChar(x, y, s, o = {}) {
  return `<g transform="translate(${x},${y}) scale(${s})">
    <circle cx="0" cy="-28" r="32" fill="#fde047" opacity="0.16"/>
    <polygon points="0,-58 8,-38 29,-36 13,-22 18,-2 0,-13 -18,-2 -13,-22 -29,-36 -8,-38" fill="#fde68a"/>
    ${eyes(0, -31, 5, o.sleep, 2.2, '#78350f')}
    <path d="M-4 -25 Q0 -21 4 -25" fill="none" stroke="#78350f" stroke-width="1.8" stroke-linecap="round"/>
  </g>`;
}

function drawMoonFace(x, y, s, o = {}) {
  return `<g transform="translate(${x},${y}) scale(${s})">
    <circle cx="0" cy="0" r="58" fill="#fef08a" opacity="0.18"/>
    <circle cx="0" cy="0" r="28" fill="#fef08a"/>${eyes(0, -5, 8, true, 2.6, '#a16207')}
    <path d="M-8 5 Q0 12 8 5" fill="none" stroke="#a16207" stroke-width="2.2" stroke-linecap="round"/>
    <circle cx="-16" cy="7" r="3" fill="#fbcfe8" opacity="0.65"/><circle cx="16" cy="7" r="3" fill="#fbcfe8" opacity="0.65"/>
  </g>`;
}

function drawCloudChar(x, y, s, o = {}) {
  return `<g transform="translate(${x},${y}) scale(${s})">
    <circle cx="-22" cy="2" r="15" fill="#f0f9ff"/><circle cx="0" cy="-8" r="20" fill="#f8fafc"/><circle cx="22" cy="2" r="16" fill="#f0f9ff"/>
    <rect x="-34" y="2" width="68" height="18" rx="9" fill="#f0f9ff"/>
    ${eyes(0, -1, 7, o.sleep, 2.2, '#1e3a5f')}
    <path d="M-5 7 Q0 11 5 7" fill="none" stroke="#f472b6" stroke-width="1.8" stroke-linecap="round"/>
  </g>`;
}

function drawPerson(x, y, s, o = {}) {
  const cloth = o.color || (o.female ? '#f9a8d4' : '#60a5fa');
  const hair = o.hair || (o.elder ? '#e5e7eb' : '#3f2a1d');
  const skin = o.skin || '#fcd5b5';
  const long = o.female ? `<path d="M-17 -44 Q-22 -22 -18 -12 L18 -12 Q22 -22 17 -44 Z" fill="${hair}"/>` : '';
  return `<g transform="translate(${x},${y}) scale(${s})">
    <ellipse cx="0" cy="-20" rx="16" ry="20" fill="${cloth}"/>
    <rect x="-11" y="-4" width="8" height="7" rx="3" fill="#475569"/><rect x="3" y="-4" width="8" height="7" rx="3" fill="#475569"/>
    <circle cx="0" cy="-48" r="15" fill="${skin}"/>
    ${long}
    <path d="M-15 -52 Q-12 -66 0 -62 Q12 -66 15 -52 Q8 -58 0 -56 Q-8 -58 -15 -52 Z" fill="${hair}"/>
    ${o.elder ? `<circle cx="0" cy="-63" r="5" fill="${hair}"/>` : ''}
    ${eyes(0, -49, 5, o.sleep, 2.2)}
    <path d="M-4 -43 Q0 -39 4 -43" fill="none" stroke="#b45309" stroke-width="1.7" stroke-linecap="round"/>
    <path d="M-16 -28 Q-24 -20 -20 -10 M16 -28 Q24 -20 20 -10" fill="none" stroke="${cloth}" stroke-width="6" stroke-linecap="round"/>
  </g>`;
}

function drawFairy(x, y, s, o = {}) {
  return `<g transform="translate(${x},${y}) scale(${s})">
    <ellipse cx="-20" cy="-38" rx="16" ry="20" fill="#c4b5fd" opacity="0.55" transform="rotate(-28 -20 -38)"/>
    <ellipse cx="20" cy="-38" rx="16" ry="20" fill="#c4b5fd" opacity="0.55" transform="rotate(28 20 -38)"/>
    <ellipse cx="0" cy="-20" rx="14" ry="18" fill="#ddd6fe"/>
    <circle cx="0" cy="-46" r="13" fill="#fcd5b5"/>
    <path d="M-14 -50 Q-10 -62 0 -58 Q10 -62 14 -50 Q6 -55 0 -54 Q-6 -55 -14 -50 Z" fill="#7c3aed"/>
    ${eyes(0, -47, 4.5, o.sleep, 2.1)}
    <path d="M-4 -41 Q0 -37 4 -41" fill="none" stroke="#b45309" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M14 -34 L26 -44" stroke="#fde047" stroke-width="2.4" stroke-linecap="round"/>
    <circle cx="27" cy="-45" r="4" fill="#fde047" opacity="0.8"/>
  </g>`;
}

function drawChild(x, y, s, o = {}) {
  const cloth = o.color || (o.girl ? '#f9a8d4' : '#93c5fd');
  const hair = o.hair || '#3f2a1d';
  return `<g transform="translate(${x},${y}) scale(${s})">
    <ellipse cx="0" cy="-18" rx="15" ry="17" fill="${cloth}"/>
    <circle cx="0" cy="-43" r="15" fill="#fcd5b5"/>
    <path d="M-15 -46 Q-12 -62 0 -58 Q12 -62 15 -46 Q8 -52 0 -50 Q-8 -52 -15 -46 Z" fill="${hair}"/>
    ${o.girl ? `<path d="M-15 -52 Q-22 -36 -18 -24 L-13 -28 Z" fill="${hair}"/>` : ''}
    ${eyes(0, -44, 5, o.sleep, 2.2)}
    <path d="M-4 -38 Q0 -34 4 -38" fill="none" stroke="#b45309" stroke-width="1.7" stroke-linecap="round"/>
    <ellipse cx="-16" cy="-16" rx="5" ry="7" fill="#fcd5b5"/><ellipse cx="16" cy="-16" rx="5" ry="7" fill="#fcd5b5"/>
    <rect x="-9" y="-3" width="7" height="6" rx="3" fill="#475569"/><rect x="2" y="-3" width="7" height="6" rx="3" fill="#475569"/>
  </g>`;
}

const CHAR_DRAW = {
  bear: drawBear, rabbit: drawRabbit, cat: drawCat, squirrel: drawSquirrel, turtle: drawTurtle,
  fox: drawFox, owl: drawOwl, hedgehog: drawHedgehog, sheep: drawSheep, elephant: drawElephant,
  whale: drawWhale, dolphin: drawDolphin, fish: drawFish, duck: drawDuck, chick: drawChick,
  chicken: drawChicken, rooster: (x, y, s, o = {}) => drawChicken(x, y, s, { ...o, rooster: true, color: '#fef3c7' }),
  goose: drawGoose, bird: drawBird, butterfly: drawButterfly, firefly: drawFirefly, snail: drawSnail,
  frog: drawFrog, buffalo: drawBuffalo, tiger: drawTiger, mouse: drawMouse, giraffe: drawGiraffe,
  deer: drawDeer, ant: drawAnt, bee: drawBee, peacock: drawPeacock, crow: drawCrow, dragon: drawDragon,
  pig: drawPig, monkey: drawMonkey, goat: drawGoat, snake: drawSnake, dog: drawDog, crocodile: drawCrocodile,
  star: drawStarChar, cloud: drawCloudChar, moonface: drawMoonFace,
  fairy: drawFairy,
  grandma: (x, y, s, o = {}) => drawPerson(x, y, s, { ...o, female: true, elder: true, hair: '#e5e7eb', color: '#e9d5ff' }),
  mother: (x, y, s, o = {}) => drawPerson(x, y, s, { ...o, female: true, color: '#fbcfe8' }),
  father: (x, y, s, o = {}) => drawPerson(x, y, s, { ...o, color: '#60a5fa' }),
  person: (x, y, s, o = {}) => drawPerson(x, y, s, o),
  child: drawChild,
  cuoi: (x, y, s, o = {}) => drawChild(x, y, s, { ...o, color: '#86efac', hair: '#1f2937' }),
};

// ============================================================
// 4. Bộ vẽ đồ vật / khung cảnh phụ
// ============================================================
function propFlowers(x, y, accent, seed = 0) {
  const cols = [accent, '#fbcfe8', '#fde68a', '#c4b5fd', '#fca5a5'];
  let out = '';
  for (let i = 0; i < 5; i++) {
    const fx = x + (i - 2) * 13 + (seed % 5);
    const fy = y - (i % 2) * 7;
    const c = cols[(i + seed) % cols.length];
    out += `<g transform="translate(${fx},${fy})"><path d="M0 0 L0 -16" stroke="#15803d" stroke-width="2"/><circle cx="-5" cy="-17" r="5" fill="${c}"/><circle cx="5" cy="-17" r="5" fill="${c}"/><circle cx="0" cy="-22" r="5" fill="${c}"/><circle cx="0" cy="-17" r="3" fill="#fde047"/></g>`;
  }
  return out;
}

function propTree(x, y, s, kind, accent) {
  if (kind === 'banyan' || kind === 'bigtree') {
    return `<g transform="translate(${x},${y}) scale(${s})">
      <path d="M-10 0 Q-14 -44 -4 -72 L8 -72 Q18 -40 14 0 Z" fill="#5b3a22"/>
      <path d="M-2 -58 Q-30 -68 -44 -94 M4 -64 Q28 -72 46 -92" fill="none" stroke="#5b3a22" stroke-width="7" stroke-linecap="round"/>
      <g fill="#14532d"><circle cx="-38" cy="-98" r="26"/><circle cx="0" cy="-112" r="34"/><circle cx="40" cy="-96" r="26"/><circle cx="-16" cy="-78" r="20"/><circle cx="20" cy="-80" r="20"/></g>
    </g>`;
  }
  if (kind === 'palm') {
    return `<g transform="translate(${x},${y}) scale(${s})">
      <path d="M0 0 Q-8 -52 2 -96" fill="none" stroke="#78350f" stroke-width="10" stroke-linecap="round"/>
      <path d="M2 -96 Q-36 -108 -52 -88 M2 -96 Q-34 -124 -48 -124 M2 -96 Q32 -120 52 -108 M2 -96 Q38 -104 54 -84 M2 -96 Q4 -132 10 -136" fill="none" stroke="#16a34a" stroke-width="7" stroke-linecap="round"/>
      <circle cx="2" cy="-88" r="8" fill="#78350f"/><circle cx="20" cy="-84" r="8" fill="#78350f"/>
    </g>`;
  }
  if (kind === 'banana' || kind === 'flowering') {
    return `<g transform="translate(${x},${y}) scale(${s})">
      <path d="M0 0 L0 -56" stroke="#78350f" stroke-width="8" stroke-linecap="round"/>
      <g fill="${accent}"><circle cx="-24" cy="-66" r="18"/><circle cx="0" cy="-78" r="22"/><circle cx="24" cy="-64" r="18"/><circle cx="-12" cy="-52" r="14"/><circle cx="14" cy="-54" r="14"/></g>
      <g fill="#f9a8d4" opacity="0.7"><circle cx="-18" cy="-70" r="4"/><circle cx="8" cy="-84" r="4"/><circle cx="20" cy="-64" r="4"/></g>
    </g>`;
  }
  if (kind === 'tea') {
    return `<g transform="translate(${x},${y}) scale(${s})">
      <ellipse cx="0" cy="-18" rx="34" ry="18" fill="#15803d"/><ellipse cx="-12" cy="-28" rx="20" ry="12" fill="#16a34a"/><ellipse cx="12" cy="-28" rx="18" ry="12" fill="#22c55e"/>
      <rect x="-26" y="-2" width="52" height="6" rx="3" fill="#78350f"/>
    </g>`;
  }
  return `<g transform="translate(${x},${y}) scale(${s})">
    <rect x="-7" y="-54" width="14" height="56" rx="6" fill="#7c4a24"/>
    <g fill="#15803d"><circle cx="0" cy="-68" r="28"/><circle cx="-26" cy="-52" r="20"/><circle cx="26" cy="-52" r="20"/></g>
    <g fill="#22c55e" opacity="0.55"><circle cx="-10" cy="-74" r="10"/><circle cx="14" cy="-62" r="9"/></g>
  </g>`;
}

function propHouse(x, y, s, color = '#f59e0b') {
  return `<g transform="translate(${x},${y}) scale(${s})">
    <rect x="-34" y="-40" width="68" height="40" rx="4" fill="${color}"/>
    <polygon points="-42,-40 0,-72 42,-40" fill="#b91c1c"/>
    <rect x="-10" y="-24" width="20" height="24" rx="3" fill="#7c2d12"/>
    <rect x="-26" y="-30" width="13" height="13" rx="2" fill="#fde68a"/>
    <rect x="13" y="-30" width="13" height="13" rx="2" fill="#fde68a"/>
  </g>`;
}

function propPagoda(x, y, s) {
  return `<g transform="translate(${x},${y}) scale(${s})">
    <rect x="-5" y="-30" width="10" height="30" fill="#94a3b8"/>
    <path d="M-32 -42 Q0 -58 32 -42 Q10 -48 0 -40 Q-10 -48 -32 -42 Z" fill="#b45309"/>
    <rect x="-18" y="-42" width="36" height="12" fill="#dc2626"/>
    <path d="M-44 -56 Q0 -74 44 -56 Q18 -64 0 -54 Q-18 -64 -44 -56 Z" fill="#b45309"/>
    <rect x="-24" y="-58" width="48" height="16" fill="#dc2626"/>
    <path d="M0 -74 Q4 -84 10 -88" fill="none" stroke="#b45309" stroke-width="3"/>
  </g>`;
}

function propWell(x, y, s) {
  return `<g transform="translate(${x},${y}) scale(${s})">
    <rect x="-32" y="-18" width="64" height="22" rx="5" fill="#94a3b8"/>
    <ellipse cx="0" cy="-18" rx="32" ry="9" fill="#475569"/><ellipse cx="0" cy="-17" rx="25" ry="6" fill="#38bdf8"/>
    <rect x="-30" y="-70" width="5" height="54" fill="#78350f"/><rect x="25" y="-70" width="5" height="54" fill="#78350f"/>
    <path d="M-36 -72 Q0 -88 36 -72" fill="none" stroke="#78350f" stroke-width="5"/>
  </g>`;
}

function propBoat(x, y, s, paper = false) {
  return `<g transform="translate(${x},${y}) scale(${s})">
    <polygon points="-40,0 40,0 26,20 -26,20" fill="${paper ? '#f8fafc' : '#92400e'}" stroke="${paper ? '#94a3b8' : '#5b3a22'}" stroke-width="2"/>
    <polygon points="0,-40 -26,0 26,0" fill="${paper ? '#f1f5f9' : '#e7e5e4'}" stroke="#94a3b8" stroke-width="2"/>
    <polygon points="0,-38 14,-30 0,-24" fill="#ef4444"/>
  </g>`;
}

function propTrain(x, y, s, color = '#3b82f6') {
  return `<g transform="translate(${x},${y}) scale(${s})">
    <rect x="-70" y="-40" width="60" height="38" rx="10" fill="${color}"/>
    <rect x="-4" y="-34" width="58" height="32" rx="10" fill="#8b5cf6"/>
    <rect x="62" y="-28" width="42" height="26" rx="8" fill="#ec4899"/>
    <rect x="-54" y="-34" width="16" height="14" rx="3" fill="#fef08a"/><rect x="10" y="-28" width="16" height="14" rx="3" fill="#fef08a"/><rect x="38" y="-28" width="14" height="14" rx="3" fill="#fef08a"/>
    <rect x="-62" y="-54" width="12" height="16" rx="3" fill="#fbbf24"/>
    <circle cx="-64" cy="-60" r="8" fill="#e2e8f0" opacity="0.7"/><circle cx="-50" cy="-66" r="10" fill="#e2e8f0" opacity="0.55"/>
    <circle cx="-54" cy="0" r="9" fill="#fde68a"/><circle cx="-20" cy="0" r="9" fill="#fde68a"/><circle cx="16" cy="0" r="9" fill="#fde68a"/><circle cx="44" cy="0" r="9" fill="#fde68a"/><circle cx="84" cy="0" r="9" fill="#fde68a"/>
  </g>`;
}

function propBalloon(x, y, s, accent) {
  return `<g transform="translate(${x},${y}) scale(${s})">
    <path d="M0 -96 Q-46 -92 -46 -54 Q-46 -14 0 8 Q46 -14 46 -54 Q46 -92 0 -96 Z" fill="${accent}"/>
    <path d="M-16 -92 Q-34 -50 -8 4 M16 -92 Q34 -50 8 4" fill="none" stroke="#fef3c7" stroke-width="6" opacity="0.5"/>
    <line x1="-12" y1="8" x2="-10" y2="28" stroke="#78350f" stroke-width="2.5"/><line x1="12" y1="8" x2="10" y2="28" stroke="#78350f" stroke-width="2.5"/>
    <rect x="-15" y="28" width="30" height="22" rx="5" fill="#92400e"/>
  </g>`;
}

function propLantern(x, y, s, star = true) {
  return `<g transform="translate(${x},${y}) scale(${s})">
    <circle cx="0" cy="0" r="34" fill="#fde047" opacity="0.18"/>
    <circle cx="0" cy="0" r="20" fill="#fde047" opacity="0.22"/>
    ${star ? '<polygon points="0,-26 8,-8 28,-6 13,7 18,26 0,15 -18,26 -13,7 -28,-6 -8,-8" fill="#ef4444" stroke="#facc15" stroke-width="2.5"/>' : '<path d="M-16 -18 Q0 -26 16 -18 L12 20 Q0 28 -12 20 Z" fill="#fbbf24" stroke="#b45309" stroke-width="2.5"/><rect x="-18" y="-22" width="36" height="5" rx="2" fill="#b45309"/><rect x="-18" y="18" width="36" height="5" rx="2" fill="#b45309"/>'}
  </g>`;
}

function propCake(x, y, s) {
  return `<g transform="translate(${x},${y}) scale(${s})">
    <rect x="-32" y="-26" width="64" height="28" rx="6" fill="#fbcfe8"/>
    <path d="M-32 -26 Q-26 -34 -18 -26 Q-10 -34 -2 -26 Q6 -34 14 -26 Q22 -34 32 -26" fill="none" stroke="#fff7ed" stroke-width="5"/>
    <rect x="-4" y="-46" width="8" height="20" fill="#facc15"/>
    <circle cx="0" cy="-48" r="5" fill="#f97316"/>
    <rect x="-36" y="2" width="72" height="5" rx="2" fill="#e2e8f0"/>
  </g>`;
}

function propBanhChung(x, y, s) {
  return `<g transform="translate(${x},${y}) scale(${s})">
    <ellipse cx="0" cy="-2" rx="50" ry="12" fill="#78350f"/>
    <rect x="-28" y="-34" width="56" height="34" rx="6" fill="#15803d"/>
    <path d="M-28 -34 L28 -34 M-28 -12 L28 -12 M-6 -34 L-6 -2 M6 -34 L6 -2" stroke="#fde68a" stroke-width="2.5"/>
    <rect x="-20" y="-44" width="40" height="10" rx="5" fill="#166534"/>
    <path d="M-24 -46 Q0 -60 24 -46" fill="none" stroke="#78350f" stroke-width="2"/>
  </g>`;
}

function propFruit(x, y, s, kind, accent) {
  if (kind === 'starfruit') {
    return `<g transform="translate(${x},${y}) scale(${s})">
      <rect x="-5" y="-52" width="10" height="54" rx="5" fill="#78350f"/>
      <circle cx="0" cy="-64" r="30" fill="#16a34a"/>
      <g fill="#facc15"><polygon points="-12,-65 -9,-57 0,-56 -7,-50 -5,-42 -12,-47 -19,-42 -17,-50 -24,-56 -15,-57"/><polygon points="10,-52 13,-46 20,-45 15,-40 17,-34 10,-38 3,-34 5,-40 0,-45 7,-46"/></g>
    </g>`;
  }
  if (kind === 'watermelon') {
    return `<g transform="translate(${x},${y}) scale(${s})">
      <circle cx="0" cy="-14" r="22" fill="#15803d"/><path d="M-16 -28 Q0 -36 16 -28" fill="none" stroke="#14532d" stroke-width="4"/>
      <path d="M-22 -12 Q0 10 22 -12 Q0 -4 -22 -12 Z" fill="#ef4444"/><circle cx="0" cy="-8" r="2" fill="#1f2937"/><circle cx="-8" cy="-9" r="1.5" fill="#1f2937"/><circle cx="8" cy="-9" r="1.5" fill="#1f2937"/>
    </g>`;
  }
  if (kind === 'pineapple') {
    return `<g transform="translate(${x},${y}) scale(${s})">
      <path d="M0 -46 L-12 -66 L-2 -56 L0 -72 L2 -56 L12 -66 Z" fill="#22c55e"/>
      <ellipse cx="0" cy="-24" rx="18" ry="24" fill="#eab308"/>
      <path d="M-12 -34 L12 -14 M-12 -14 L12 -34 M-8 -42 L10 -28" stroke="#b45309" stroke-width="2"/>
    </g>`;
  }
  if (kind === 'papaya') {
    return `<g transform="translate(${x},${y}) scale(${s})">
      <rect x="-4" y="-56" width="8" height="58" rx="4" fill="#78350f"/>
      <g fill="#16a34a"><ellipse cx="-22" cy="-62" rx="20" ry="8" transform="rotate(-28 -22 -62)"/><ellipse cx="22" cy="-62" rx="20" ry="8" transform="rotate(28 22 -62)"/><ellipse cx="0" cy="-68" rx="18" ry="9"/></g>
      <ellipse cx="-10" cy="-34" rx="9" ry="15" fill="#fb923c"/><ellipse cx="10" cy="-30" rx="9" ry="15" fill="#f97316"/>
    </g>`;
  }
  if (kind === 'coconut') {
    return `<g transform="translate(${x},${y}) scale(${s})">
      <circle cx="0" cy="-12" r="17" fill="#78350f"/><circle cx="-14" cy="-24" r="11" fill="#92400e"/><circle cx="12" cy="-26" r="10" fill="#a16207"/>
      <circle cx="-2" cy="-14" r="4" fill="#451a03"/>
    </g>`;
  }
  if (kind === 'corn') {
    return `<g transform="translate(${x},${y}) scale(${s})">
      <ellipse cx="0" cy="-32" rx="12" ry="30" fill="#facc15"/>
      <path d="M-11 -40 L11 -40 M-12 -26 L12 -26 M-11 -12 L11 -12" stroke="#ca8a04" stroke-width="2" opacity="0.7"/>
      <path d="M-14 -8 Q-22 -30 -12 -48 Q-2 -30 -8 -8 Z" fill="#22c55e"/>
      <path d="M14 -8 Q22 -30 12 -48 Q2 -30 8 -8 Z" fill="#16a34a"/>
      <path d="M-2 -60 Q2 -76 8 -82 M0 -60 Q4 -72 2 -80" fill="none" stroke="#fde68a" stroke-width="2.5" stroke-linecap="round"/>
    </g>`;
  }
  if (kind === 'lotus') {
    return `<g transform="translate(${x},${y}) scale(${s})">
      <ellipse cx="0" cy="0" rx="34" ry="8" fill="#15803d"/>
      <g fill="#f472b6"><ellipse cx="-15" cy="-10" rx="10" ry="20" transform="rotate(-28 -15 -10)"/><ellipse cx="15" cy="-10" rx="10" ry="20" transform="rotate(28 15 -10)"/><ellipse cx="0" cy="-16" rx="9" ry="22"/></g>
      <circle cx="0" cy="-12" r="6" fill="#fde047"/>
    </g>`;
  }
  if (kind === 'peach' || kind === 'apricot') {
    const col = kind === 'peach' ? '#fda4af' : '#fde047';
    return `<g transform="translate(${x},${y}) scale(${s})">
      <path d="M0 0 Q-8 -30 0 -56" fill="none" stroke="#78350f" stroke-width="7" stroke-linecap="round"/>
      <g fill="${col}"><circle cx="-20" cy="-64" r="9"/><circle cx="0" cy="-72" r="11"/><circle cx="20" cy="-62" r="9"/><circle cx="-12" cy="-52" r="8"/><circle cx="13" cy="-52" r="8"/></g>
      <circle cx="0" cy="-70" r="3" fill="#f59e0b"/>
    </g>`;
  }
  if (kind === 'lager') {
    return `<g transform="translate(${x},${y}) scale(${s})">
      <path d="M0 0 L0 -60" stroke="#78350f" stroke-width="8" stroke-linecap="round"/>
      <g fill="#a855f7"><circle cx="-22" cy="-68" r="15"/><circle cx="0" cy="-80" r="18"/><circle cx="22" cy="-66" r="15"/><circle cx="-10" cy="-52" r="12"/><circle cx="12" cy="-52" r="12"/></g>
    </g>`;
  }
  if (kind === 'flowers' || kind === 'tuberose' || kind === 'cockscomb' || kind === 'comay' || kind === 'morningglory' || kind === 'dill') {
    const col = kind === 'tuberose' ? '#f8fafc' : kind === 'cockscomb' ? '#ef4444' : kind === 'comay' ? '#c084fc' : kind === 'morningglory' ? '#d946ef' : kind === 'dill' ? '#86efac' : (accent || '#f9a8d4');
    return `<g transform="translate(${x},${y}) scale(${s})">
      <path d="M-12 0 Q-16 -18 -8 -30 M0 0 Q2 -20 8 -34 M12 0 Q18 -16 18 -26" fill="none" stroke="#15803d" stroke-width="2.5" stroke-linecap="round"/>
      <g fill="${col}"><circle cx="-8" cy="-32" r="6"/><circle cx="8" cy="-36" r="7"/><circle cx="18" cy="-28" r="5"/></g>
      <circle cx="-8" cy="-32" r="2.4" fill="#fde047"/><circle cx="8" cy="-36" r="2.4" fill="#fde047"/>
    </g>`;
  }
  if (kind === 'milktree') {
    return `<g transform="translate(${x},${y}) scale(${s})">
      <path d="M0 0 Q-6 -34 0 -62" fill="none" stroke="#78350f" stroke-width="10" stroke-linecap="round"/>
      <g fill="#15803d"><circle cx="-26" cy="-74" r="24"/><circle cx="4" cy="-86" r="28"/><circle cx="32" cy="-70" r="22"/></g>
      <g fill="#fde68a"><circle cx="-16" cy="-64" r="7"/><circle cx="14" cy="-72" r="7"/><circle cx="28" cy="-54" r="6"/></g>
    </g>`;
  }
  if (kind === 'grain') {
    return `<g transform="translate(${x},${y}) scale(${s})">
      <g fill="#eab308"><ellipse cx="-16" cy="-30" rx="7" ry="12" transform="rotate(-24 -16 -30)"/><ellipse cx="0" cy="-38" rx="8" ry="14"/><ellipse cx="16" cy="-30" rx="7" ry="12" transform="rotate(24 16 -30)"/></g>
      <path d="M-16 -18 Q0 -26 16 -18 M0 -10 L0 -48" fill="none" stroke="#ca8a04" stroke-width="2.5"/>
      <path d="M-22 0 Q-18 -18 -22 -30 M22 0 Q18 -18 22 -30" fill="none" stroke="#22c55e" stroke-width="3"/>
    </g>`;
  }
  return `<g transform="translate(${x},${y}) scale(${s})"><circle cx="0" cy="-14" r="16" fill="${accent || '#f59e0b'}"/><path d="M0 -30 Q4 -40 10 -42" fill="none" stroke="#15803d" stroke-width="3"/></g>`;
}

function propToothbrush(x, y, s) {
  return `<g transform="translate(${x},${y}) scale(${s})">
    <rect x="-24" y="-10" width="48" height="11" rx="5" fill="#0ea5e9"/>
    <rect x="10" y="-16" width="22" height="10" rx="4" fill="#f8fafc"/>
    <rect x="12" y="-22" width="18" height="8" rx="3" fill="#38bdf8"/>
    <circle cx="-14" cy="8" r="7" fill="#f472b6" opacity="0.8"/>
  </g>`;
}

function propBath(x, y, s) {
  return `<g transform="translate(${x},${y}) scale(${s})">
    <path d="M-42 -18 L-36 10 L36 10 L42 -18 Z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="3"/>
    <ellipse cx="0" cy="-18" rx="42" ry="10" fill="#bae6fd"/>
    <circle cx="-20" cy="-34" r="10" fill="#fff" opacity="0.8"/><circle cx="4" cy="-42" r="13" fill="#fff" opacity="0.75"/><circle cx="26" cy="-32" r="9" fill="#fff" opacity="0.8"/>
  </g>`;
}

function propMilk(x, y, s) {
  return `<g transform="translate(${x},${y}) scale(${s})">
    <path d="M-15 -28 L15 -28 L11 0 L-11 0 Z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>
    <rect x="-15" y="-32" width="30" height="6" rx="3" fill="#e2e8f0"/>
    <path d="M-8 -16 Q0 -8 8 -16" fill="none" stroke="#bae6fd" stroke-width="3"/>
  </g>`;
}

function propBowl(x, y, s) {
  return `<g transform="translate(${x},${y}) scale(${s})">
    <path d="M-26 -18 Q0 8 26 -18 Z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>
    <ellipse cx="0" cy="-18" rx="26" ry="8" fill="#fde68a"/>
    <path d="M-14 -28 Q0 -40 14 -28" fill="none" stroke="#f8fafc" stroke-width="3" opacity="0.8"/>
  </g>`;
}

function propShoes(x, y, s) {
  return `<g transform="translate(${x},${y}) scale(${s})">
    <rect x="-34" y="-8" width="64" height="8" rx="4" fill="#78350f"/>
    <path d="M-24 -8 Q-24 -20 -14 -20 Q-2 -20 2 -8 Z" fill="#ef4444"/>
    <path d="M6 -8 Q6 -20 16 -20 Q28 -20 32 -8 Z" fill="#ef4444"/>
  </g>`;
}

function propBlocks(x, y, s) {
  return `<g transform="translate(${x},${y}) scale(${s})">
    <rect x="-20" y="-16" width="20" height="16" rx="3" fill="#3b82f6"/><rect x="0" y="-16" width="20" height="16" rx="3" fill="#22c55e"/>
    <rect x="-10" y="-32" width="20" height="16" rx="3" fill="#ef4444"/>
    <rect x="-2" y="-48" width="14" height="16" rx="3" fill="#facc15"/>
  </g>`;
}

function propBook(x, y, s) {
  return `<g transform="translate(${x},${y}) scale(${s})">
    <rect x="-26" y="-18" width="52" height="18" rx="3" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>
    <path d="M0 -18 L0 0" stroke="#cbd5e1" stroke-width="2"/>
    <path d="M-20 -12 L-6 -12 M-20 -7 L-6 -7 M6 -12 L20 -12" stroke="#94a3b8" stroke-width="1.6"/>
    <rect x="-28" y="-4" width="56" height="5" rx="2" fill="#7c3aed"/>
  </g>`;
}

function propFan(x, y, s) {
  return `<g transform="translate(${x},${y}) scale(${s})">
    <path d="M0 0 L0 -34" stroke="#78350f" stroke-width="5" stroke-linecap="round"/>
    <path d="M0 -30 Q-30 -42 -34 -70 Q0 -56 34 -70 Q30 -42 0 -30 Z" fill="#fde68a" stroke="#d97706" stroke-width="2"/>
    <path d="M0 -34 L-18 -64 M0 -34 L0 -62 M0 -34 L18 -64" stroke="#d97706" stroke-width="1.6"/>
  </g>`;
}

function propChime(x, y, s) {
  return `<g transform="translate(${x},${y}) scale(${s})">
    <path d="M0 -52 L0 -36" stroke="#78350f" stroke-width="3"/>
    <ellipse cx="-12" cy="-30" rx="7" ry="10" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.6"/>
    <ellipse cx="2" cy="-34" rx="7" ry="10" fill="#e0f2fe" stroke="#94a3b8" stroke-width="1.6"/>
    <ellipse cx="15" cy="-28" rx="7" ry="10" fill="#fdf2f8" stroke="#94a3b8" stroke-width="1.6"/>
    <circle cx="0" cy="-12" r="4" fill="#38bdf8"/>
  </g>`;
}

function propEgg(x, y, s) {
  return `<g transform="translate(${x},${y}) scale(${s})">
    <circle cx="0" cy="-22" r="42" fill="#fde047" opacity="0.16"/>
    <ellipse cx="0" cy="-22" rx="20" ry="28" fill="#e0f2fe" stroke="#7dd3fc" stroke-width="2.5"/>
    <path d="M-12 -30 Q0 -42 10 -28 Q16 -14 0 -6 Q-16 -14 -12 -30 Z" fill="#fef9c3" opacity="0.7"/>
    <circle cx="-6" cy="-34" r="5" fill="#fff" opacity="0.8"/>
  </g>`;
}

function propJar(x, y, s) {
  return `<g transform="translate(${x},${y}) scale(${s})">
    <path d="M-18 -34 Q-26 -12 -18 0 L18 0 Q26 -12 18 -34 Z" fill="#e0f2fe" stroke="#7dd3fc" stroke-width="2.5"/>
    <rect x="-12" y="-42" width="24" height="8" rx="4" fill="#94a3b8"/>
    <g fill="#fde047"><circle cx="-8" cy="-20" r="3"/><circle cx="6" cy="-14" r="3"/><circle cx="2" cy="-26" r="2"/></g>
  </g>`;
}

function propMirror(x, y, s) {
  return `<g transform="translate(${x},${y}) scale(${s})">
    <circle cx="0" cy="-26" r="22" fill="#e0f2fe" stroke="#94a3b8" stroke-width="4"/>
    <path d="M-10 -32 Q-2 -40 8 -34" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
    <rect x="-4" y="-6" width="8" height="12" rx="3" fill="#94a3b8"/>
  </g>`;
}

function propPalette(x, y, s) {
  return `<g transform="translate(${x},${y}) scale(${s})">
    <ellipse cx="0" cy="-14" rx="30" ry="20" fill="#fde68a" stroke="#d97706" stroke-width="2"/>
    <circle cx="-16" cy="-20" r="5" fill="#ef4444"/><circle cx="-2" cy="-27" r="5" fill="#3b82f6"/><circle cx="14" cy="-22" r="5" fill="#22c55e"/><circle cx="12" cy="-8" r="5" fill="#a855f7"/>
    <ellipse cx="-8" cy="-10" rx="6" ry="4" fill="#fde68a"/>
  </g>`;
}

function propMortar(x, y, s) {
  return `<g transform="translate(${x},${y}) scale(${s})">
    <path d="M-24 -30 L24 -30 Q18 0 0 0 Q-18 0 -24 -30 Z" fill="#cbd5e1" stroke="#94a3b8" stroke-width="2.5"/>
    <ellipse cx="0" cy="-30" rx="24" ry="6" fill="#e2e8f0"/>
    <path d="M0 -30 L18 -68" stroke="#78350f" stroke-width="5" stroke-linecap="round"/>
    <ellipse cx="20" cy="-72" rx="7" ry="5" fill="#78350f"/>
  </g>`;
}

function propCookingPot(x, y, s) {
  return `<g transform="translate(${x},${y}) scale(${s})">
    <ellipse cx="0" cy="0" rx="46" ry="12" fill="#78350f"/>
    <path d="M-40 -16 Q-42 -48 0 -52 Q42 -48 40 -16 Q0 -4 -40 -16 Z" fill="#cbd5e1" stroke="#94a3b8" stroke-width="3"/>
    <ellipse cx="0" cy="-48" rx="30" ry="8" fill="#e2e8f0"/>
    <path d="M-16 -48 L16 -48" stroke="#94a3b8" stroke-width="4" stroke-linecap="round"/>
    <path d="M-26 -54 Q-10 -70 4 -56 Q16 -68 26 -54" fill="none" stroke="#f8fafc" stroke-width="4" stroke-linecap="round" opacity="0.8"/>
    <path d="M-44 -24 L-60 -28 M44 -24 L60 -28" stroke="#94a3b8" stroke-width="5" stroke-linecap="round"/>
  </g>`;
}

function propKitchen(x, y, s) {
  return `<g transform="translate(${x},${y}) scale(${s})">
    <rect x="-34" y="-40" width="68" height="40" rx="6" fill="#b45309"/>
    <path d="M-26 -18 Q0 -34 26 -18 Q0 -4 -26 -18 Z" fill="#1f2937"/>
    <path d="M-14 -26 Q-2 -44 10 -30 Q4 -22 -2 -26 Q2 -36 10 -44 Q18 -30 16 -22" fill="#f97316"/>
    <path d="M-18 -20 Q0 -42 18 -20" fill="none" stroke="#dc2626" stroke-width="3" opacity="0.8"/>
  </g>`;
}

function propGranary(x, y, s) {
  return `<g transform="translate(${x},${y}) scale(${s})">
    <rect x="-34" y="-42" width="68" height="42" rx="5" fill="#b45309"/>
    <polygon points="-42,-42 0,-72 42,-42" fill="#92400e"/>
    <ellipse cx="0" cy="-20" rx="24" ry="12" fill="#fde68a"/>
    <path d="M-22 -20 Q0 -34 22 -20" fill="none" stroke="#d97706" stroke-width="2.5"/>
    <rect x="-10" y="-36" width="20" height="8" rx="2" fill="#78350f"/>
  </g>`;
}

function propCarp(x, y, s) {
  return `<g transform="translate(${x},${y}) scale(${s})">
    <ellipse cx="0" cy="0" rx="26" ry="13" fill="#facc15"/>
    <polygon points="22,0 42,-14 42,14" fill="#f59e0b"/>
    <path d="M-6 -12 Q2 -24 10 -12 Z" fill="#fbbf24"/>
    <circle cx="-12" cy="-2" r="2.5" fill="#1e293b"/>
    <path d="M-20 4 Q-14 8 -8 4" fill="none" stroke="#b45309" stroke-width="1.8" stroke-linecap="round"/>
  </g>`;
}

// ============================================================
// 5. Cảnh nền
// ============================================================
function skyStars(rng, count, accent = '#fde68a') {
  let s = '';
  for (let i = 0; i < count; i++) {
    const x = +(rng() * 408 + 6).toFixed(1);
    const y = +(rng() * 120 + 6).toFixed(1);
    const r = +(rng() * 1.5 + 0.8).toFixed(1);
    const op = +(rng() * 0.5 + 0.42).toFixed(2);
    const col = i % 5 === 0 ? accent : (i % 7 === 0 ? '#e9d5ff' : '#fffbeb');
    s += `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}" opacity="${op}"/>`;
  }
  return s;
}

function crescentMoon(x, y, r, accent, glow = true) {
  return `${glow ? `<circle cx="${x}" cy="${y}" r="${r * 2.1}" fill="${accent}" opacity="0.1"/>` : ''}
    <path d="M${x} ${y - r} A${r} ${r} 0 1 1 ${x + r * 0.55} ${y + r * 0.84} A${r * 0.82} ${r * 0.82} 0 1 0 ${x} ${y - r} Z" fill="${accent}"/>`;
}

function fullMoon(x, y, r, accent) {
  return `<circle cx="${x}" cy="${y}" r="${r * 1.8}" fill="${accent}" opacity="0.12"/>
    <circle cx="${x}" cy="${y}" r="${r}" fill="${accent}"/>
    <circle cx="${x - r * 0.3}" cy="${y - r * 0.15}" r="${r * 0.18}" fill="${shade(accent, -0.12)}" opacity="0.45"/>
    <circle cx="${x + r * 0.32}" cy="${y + r * 0.28}" r="${r * 0.24}" fill="${shade(accent, -0.12)}" opacity="0.35"/>`;
}

function simpleCloud(x, y, s, col = '#e0f2fe', op = 0.7) {
  return `<g transform="translate(${x},${y}) scale(${s})" opacity="${op}" fill="${col}"><circle cx="-22" cy="2" r="15"/><circle cx="0" cy="-8" r="19"/><circle cx="22" cy="2" r="15"/><rect x="-34" y="2" width="68" height="17" rx="8"/></g>`;
}

function outdoorSky(uid, c1, c2, accent, rng) {
  return `<defs><linearGradient id="${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${mix(c2, '#0b1026', 0.25)}"/></linearGradient></defs>
    <rect width="420" height="220" fill="url(#${uid})"/>
    ${skyStars(rng, 26, accent)}
    ${simpleCloud(rng() > 0.5 ? 60 : 330, 44 + rng() * 14, 0.75, shade(c2, 0.45), 0.38)}`;
}

function renderBackground(bg, uid, c1, c2, accent, rng, ctx) {
  const green1 = mix('#14532d', c2, 0.25);
  const green2 = mix('#15803d', c2, 0.18);
  const grass = mix('#166534', c1, 0.15);
  if (bg === 'room') {
    const wallTop = mix(c1, '#2c2547', 0.35);
    const wallBot = mix(c2, '#3a3158', 0.3);
    const floor = '#3a2b24';
    let out = `<defs><linearGradient id="${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${wallTop}"/><stop offset="100%" stop-color="${wallBot}"/></linearGradient></defs>
      <rect width="420" height="220" fill="url(#${uid})"/>
      <rect x="0" y="176" width="420" height="44" fill="${floor}"/>
      <rect x="0" y="172" width="420" height="6" fill="${shade(floor, 0.16)}"/>
      <ellipse cx="${ctx.bed ? 290 : 210}" cy="200" rx="112" ry="15" fill="${shade(floor, 0.1)}"/>`;
    // Cửa sổ nhìn ra bầu trời đêm
    const wx = ctx.windowRight === false ? 58 : 306;
    out += `<g>
      <rect x="${wx}" y="22" width="88" height="76" rx="8" fill="#0b1233" stroke="#c7b8a1" stroke-width="5"/>
      ${skyStars(rng, 10, accent)}
      <circle cx="${wx + 30}" cy="46" r="2.2" fill="${accent}"/><circle cx="${wx + 62}" cy="70" r="2.4" fill="${accent}"/>
      ${crescentMoon(wx + 62, 44, 11, accent, false)}
      <path d="M${wx + 44} 98 V58 M${wx + 44} 60 H${wx}" stroke="#c7b8a1" stroke-width="3"/>
      <rect x="${wx - 6}" y="98" width="100" height="7" rx="3" fill="#b8a68e"/>
    </g>`;
    // Đèn ấm trong phòng
    out += `<circle cx="348" cy="122" r="38" fill="${accent}" opacity="0.08"/><circle cx="348" cy="122" r="20" fill="${accent}" opacity="0.12"/>`;
    return out;
  }
  if (bg === 'sky') {
    let out = outdoorSky(uid, c1, c2, accent, rng);
    out += `<g opacity="0.55">${simpleCloud(40 + rng() * 60, 168 + rng() * 18, 1.1, shade(c2, 0.42), 0.75)}${simpleCloud(310 + rng() * 40, 176 + rng() * 14, 1.2, shade(c2, 0.35), 0.65)}</g>`;
    out += `<path d="M0 204 Q100 192 210 202 T420 200 L420 220 L0 220 Z" fill="${shade(c2, 0.28)}" opacity="0.75"/>`;
    return out;
  }
  const skyPart = outdoorSky(uid, c1, c2, accent, rng);
  if (bg === 'garden' || bg === 'forest') {
    if (bg === 'forest') {
      let trees = '';
      for (let i = 0; i < 5; i++) {
        const tx = 20 + i * 95 + rng() * 24;
        const th = 96 + rng() * 36;
        trees += `<rect x="${tx}" y="${190 - th}" width="12" height="${th}" rx="5" fill="${shade('#1f3a2b', c2, 0.3)}"/><circle cx="${tx + 6}" cy="${178 - th}" r="${26 + rng() * 10}" fill="${mix('#0f3d2e', c2, 0.22)}"/><circle cx="${tx - 12}" cy="${176 - th}" r="18" fill="${mix('#14532d', c2, 0.24)}"/>`;
      }
      return skyPart + `<g opacity="0.9">${trees}</g><path d="M0 188 Q210 172 420 188 L420 220 L0 220 Z" fill="${mix('#0b2e22', c1, 0.3)}"/>`;
    }
    return skyPart + `<path d="M0 154 Q110 134 220 152 T420 146 L420 220 L0 220 Z" fill="${green1}"/><path d="M0 178 Q150 160 300 180 T420 176 L420 220 L0 220 Z" fill="${grass}"/>`;
  }
  if (bg === 'pond') {
    const waterTop = mix('#0e7490', c2, 0.35);
    const waterBot = mix('#0b4a6f', c1, 0.25);
    return `${skyPart}<rect x="0" y="104" width="420" height="116" fill="${waterTop}"/>
      <path d="M0 120 Q60 112 120 120 T240 120 T360 120 T420 118 L420 220 L0 220 Z" fill="${waterBot}" opacity="0.7"/>
      <g opacity="0.35" fill="#bae6fd"><ellipse cx="90" cy="140" rx="34" ry="3"/><ellipse cx="300" cy="156" rx="42" ry="3"/><ellipse cx="190" cy="178" rx="38" ry="3"/></g>
      <path d="M0 190 Q80 180 160 192 T320 190 T420 188 L420 220 L0 220 Z" fill="${mix('#134e4a', c1, 0.2)}"/>
      <g fill="#15803d" opacity="0.9"><rect x="16" y="96" width="4" height="66" rx="2"/><rect x="28" y="102" width="4" height="58" rx="2"/><rect x="392" y="98" width="4" height="62" rx="2"/><rect x="404" y="104" width="4" height="54" rx="2"/></g>`;
  }
  if (bg === 'river') {
    return `${skyPart}<path d="M0 132 Q100 116 210 134 T420 128 L420 220 L0 220 Z" fill="${green1}"/>
      <path d="M0 166 Q70 152 140 166 Q210 182 280 166 T420 168 L420 220 L0 220 Z" fill="${mix('#0b4a6f', c2, 0.3)}"/>
      <path d="M0 184 Q90 172 180 186 T360 184 T420 186 L420 220 L0 220 Z" fill="${mix('#0e7490', c2, 0.25)}" opacity="0.8"/>
      <g opacity="0.35" fill="#bae6fd"><ellipse cx="110" cy="192" rx="30" ry="2.6"/><ellipse cx="300" cy="200" rx="36" ry="2.8"/></g>`;
  }
  if (bg === 'beach') {
    return `${skyPart}<rect x="0" y="108" width="420" height="58" fill="${mix('#0e7490', c2, 0.2)}"/>
      <path d="M0 128 Q60 122 120 128 T240 128 T360 128 T420 127" fill="none" stroke="#bae6fd" stroke-width="2" opacity="0.5"/>
      <path d="M0 158 Q70 148 140 160 Q210 170 280 158 T420 160 L420 220 L0 220 Z" fill="#fde68a"/>
      <path d="M0 182 Q120 170 240 184 T420 178 L420 220 L0 220 Z" fill="#fef3c7" opacity="0.7"/>`;
  }
  if (bg === 'snow') {
    return `${outdoorSky(uid, '#1e2a55', '#41527a', accent, rng)}
      <path d="M0 162 Q110 140 220 158 T420 150 L420 220 L0 220 Z" fill="#dbeafe"/>
      <path d="M0 186 Q140 170 280 188 T420 182 L420 220 L0 220 Z" fill="#f8fafc"/>`;
  }
  if (bg === 'hill' || bg === 'field') {
    const hillCol = bg === 'field' ? mix('#ca8a04', c2, 0.15) : green1;
    let out = `${skyPart}<path d="M0 152 Q110 126 220 148 T420 138 L420 220 L0 220 Z" fill="${green1}"/>
      <path d="M0 176 Q150 154 300 180 T420 172 L420 220 L0 220 Z" fill="${bg === 'field' ? mix('#eab308', c2, 0.2) : green2}"/>`;
    if (bg === 'field') {
      out += `<g opacity="0.55" stroke="#92400e" stroke-width="2">`;
      for (let i = 0; i < 12; i++) {
        const x = 18 + i * 34;
        out += `<line x1="${x}" y1="196" x2="${x + 4}" y2="176"/>`;
      }
      out += `</g>`;
    }
    return out;
  }
  if (bg === 'mountain') {
    return `${skyPart}<polygon points="0,220 110,96 220,220" fill="${mix('#1e3a5f', c2, 0.4)}"/><polygon points="130,220 270,72 410,220" fill="${mix('#14532d', c2, 0.32)}"/><polygon points="232,128 270,72 310,128" fill="#e2e8f0" opacity="0.78"/><polygon points="60,220 150,130 240,220" fill="${mix('#15803d', c1, 0.25)}"/><path d="M0 196 Q210 182 420 198 L420 220 L0 220 Z" fill="${mix('#14532d', c1, 0.25)}"/>`;
  }
  if (bg === 'village') {
    let houses = '';
    for (let i = 0; i < 3; i++) {
      const hx = 62 + i * 132 + rng() * 20;
      const h = 42 + rng() * 16;
      houses += `<g opacity="0.95"><rect x="${hx - 30}" y="${188 - h}" width="60" height="${h}" rx="4" fill="${mix('#5b4636', c2, 0.25)}"/><polygon points="${hx - 38},${188 - h} ${hx},${170 - h} ${hx + 38},${188 - h}" fill="${mix('#7f1d1d', c2, 0.2)}"/><rect x="${hx - 14}" y="${182 - h}" width="14" height="14" rx="2" fill="${accent}" opacity="0.85"/></g>`;
    }
    return `${skyPart}<path d="M0 160 Q120 140 240 160 T420 154 L420 200 L0 200 Z" fill="${green1}"/>${houses}<path d="M0 194 Q210 180 420 194 L420 220 L0 220 Z" fill="${grass}"/>`;
  }
  if (bg === 'train') {
    return `${skyPart}<path d="M0 164 Q120 150 240 164 T420 158 L420 220 L0 220 Z" fill="${green1}"/>
      <path d="M0 198 Q210 186 420 198 L420 220 L0 220 Z" fill="#1e293b"/>
      <path d="M0 206 L420 206" stroke="#94a3b8" stroke-width="3" stroke-dasharray="16 12"/>
      <path d="M0 212 L420 212" stroke="#64748b" stroke-width="2"/>`;
  }
  if (bg === 'ocean') {
    const top = mix('#0e7490', c2, 0.35);
    const bottom = mix('#082f49', c1, 0.35);
    return `<defs><linearGradient id="${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${top}"/><stop offset="100%" stop-color="${bottom}"/></linearGradient></defs>
      <rect width="420" height="220" fill="url(#${uid})"/>
      <g opacity="0.16" fill="#bae6fd"><polygon points="80,0 130,0 350,220 260,220"/><polygon points="180,0 210,0 420,170 380,220"/></g>
      <path d="M0 196 Q110 186 220 200 T420 194 L420 220 L0 220 Z" fill="${mix('#334155', c2, 0.35)}"/>
      <g fill="#0e7490" opacity="0.65"><path d="M36 204 Q30 176 42 156 Q48 180 44 204 Z"/><path d="M382 206 Q376 174 390 152 Q396 180 392 206 Z"/></g>
      <g fill="#22d3ee" opacity="0.5"><circle cx="82" cy="106" r="3"/><circle cx="96" cy="88" r="1.8"/><circle cx="330" cy="132" r="2.4"/><circle cx="346" cy="112" r="1.6"/></g>`;
  }
  // Mặc định ngoài trời: cỏ + đồi
  return `${skyPart}<path d="M0 162 Q110 144 220 160 T420 152 L420 220 L0 220 Z" fill="${green1}"/><path d="M0 188 Q210 174 420 188 L420 220 L0 220 Z" fill="${grass}"/>`;
}

// ============================================================
// 6. Đồ vật theo slot
// ============================================================
const PROP_DRAWERS = {
  trees: (x, y, accent, rng) => propTree(x, y, 0.95, 'tree', accent),
  bigtree: (x, y, accent) => propTree(x, y, 1.05, 'bigtree', accent),
  banyan: (x, y, accent) => propTree(x, y, 1.05, 'banyan', accent),
  palm: (x, y, accent) => propTree(x, y, 1.05, 'palm', accent),
  tea: (x, y, accent) => propTree(x, y, 1.0, 'tea', accent),
  peach: (x, y, accent) => propFruit(x, y, 1.0, 'peach'),
  apricot: (x, y, accent) => propFruit(x, y, 1.0, 'apricot'),
  lager: (x, y, accent) => propFruit(x, y, 1.0, 'lager'),
  lotus: (x, y, accent) => propFruit(x, y, 0.9, 'lotus'),
  tuberose: (x, y, accent) => propFruit(x, y, 0.95, 'tuberose'),
  cockscomb: (x, y, accent) => propFruit(x, y, 0.95, 'cockscomb'),
  comay: (x, y, accent) => propFruit(x, y, 0.95, 'comay'),
  morningglory: (x, y, accent) => propFruit(x, y, 0.95, 'morningglory'),
  parasol: (x, y, accent) => propTree(x, y, 1.1, 'flowering', accent || '#a855f7'),
  dill: (x, y, accent) => propFruit(x, y, 0.95, 'dill'),
  starfruit: (x, y, accent) => propFruit(x, y, 0.95, 'starfruit'),
  watermelon: (x, y, accent) => propFruit(x, y, 0.95, 'watermelon'),
  pineapple: (x, y, accent) => propFruit(x, y, 0.95, 'pineapple'),
  papaya: (x, y, accent) => propFruit(x, y, 0.95, 'papaya'),
  milktree: (x, y, accent) => propFruit(x, y, 1.0, 'milktree'),
  coconut: (x, y, accent) => propFruit(x, y, 1.0, 'coconut'),
  corn: (x, y, accent) => propFruit(x, y, 0.95, 'corn'),
  grain: (x, y, accent) => propFruit(x, y, 0.95, 'grain'),
  flowers: (x, y, accent, rng) => propFlowers(x, y, accent, Math.floor(rng() * 9)),
  lamp: (x, y, accent) => `<g transform="translate(${x},${y}) scale(.9)"><rect x="-14" y="-4" width="28" height="6" rx="3" fill="#78350f"/><rect x="-3" y="-34" width="6" height="30" fill="#a16207"/><path d="M-16 -34 L16 -34 L10 -54 L-10 -54 Z" fill="${accent}"/><circle cx="0" cy="-46" r="22" fill="${accent}" opacity="0.12"/></g>`,
  house: (x, y, accent) => propHouse(x, y, 0.85),
  hut: (x, y, accent) => propHouse(x, y, 0.7, '#d97706'),
  pagoda: (x, y, accent) => propPagoda(x, y, 0.85),
  well: (x, y, accent) => propWell(x, y, 0.9),
  boat: (x, y, accent) => propBoat(x, y, 0.9, false),
  paperboat: (x, y, accent) => propBoat(x, y, 0.9, true),
  train: (x, y, accent) => propTrain(x, y, 0.72, '#3b82f6'),
  balloon: (x, y, accent) => propBalloon(x, y, 0.78, accent || '#fbbf24'),
  cake: (x, y, accent) => propCake(x, y, 0.9),
  banhchung: (x, y, accent) => propBanhChung(x, y, 0.85),
  pot: (x, y, accent) => propCookingPot(x, y, 0.85),
  kitchen: (x, y, accent) => propKitchen(x, y, 0.85),
  lantern: (x, y, accent, rng, star) => propLantern(x, y, 0.8, star !== false),
  toothbrush: (x, y, accent) => propToothbrush(x, y, 0.9),
  bath: (x, y, accent) => propBath(x, y, 0.85),
  bubbles: (x, y, accent, rng) => `<g opacity="0.85">${[0, 1, 2, 3, 4].map((i) => `<circle cx="${x + (rng() - 0.5) * 40}" cy="${y - 22 - rng() * 44}" r="${5 + rng() * 8}" fill="none" stroke="#e0f2fe" stroke-width="2"/>`).join('')}</g>`,
  milk: (x, y, accent) => propMilk(x, y, 0.95),
  bowl: (x, y, accent) => propBowl(x, y, 0.95),
  shoes: (x, y, accent) => propShoes(x, y, 0.9),
  blocks: (x, y, accent) => propBlocks(x, y, 0.9),
  toys: (x, y, accent) => propBlocks(x - 16, y, 0.72) + `<circle cx="${x + 16}" cy="${y - 10}" r="10" fill="#ef4444"/><circle cx="${x + 34}" cy="${y - 8}" r="8" fill="#3b82f6"/>`,
  book: (x, y, accent) => propBook(x, y, 0.9),
  fan: (x, y, accent) => propFan(x, y, 0.85),
  chime: (x, y, accent) => propChime(x, y, 0.9),
  egg: (x, y, accent) => propEgg(x, y, 0.8),
  jar: (x, y, accent) => propJar(x, y, 0.9),
  mirror: (x, y, accent) => propMirror(x, y, 0.9),
  palette: (x, y, accent) => propPalette(x, y, 0.9),
  mortar: (x, y, accent) => propMortar(x, y, 0.85),
  granary: (x, y, accent) => propGranary(x, y, 0.85),
  sack: (x, y, accent) => `<g transform="translate(${x},${y}) scale(.85)"><path d="M-18 0 Q-24 -30 -10 -38 Q0 -30 12 -38 Q24 -30 18 0 Z" fill="#e7d3a8"/><path d="M-8 -34 Q0 -26 8 -34" fill="none" stroke="#a16207" stroke-width="3"/></g>`,
  anthill: (x, y, accent) => `<g transform="translate(${x},${y}) scale(.9)"><path d="M-34 0 Q-20 -40 0 -44 Q22 -40 34 0 Z" fill="#92400e"/><g fill="#451a03"><circle cx="-12" cy="-10" r="3.4"/><circle cx="6" cy="-18" r="3.4"/><circle cx="14" cy="-6" r="3.4"/></g></g>`,
  tetpole: (x, y, accent) => `<g transform="translate(${x},${y}) scale(.9)"><rect x="-3" y="-112" width="6" height="114" fill="#166534"/><rect x="-18" y="-96" width="36" height="5" rx="2" fill="#78350f"/><circle cx="0" cy="-112" r="8" fill="#38bdf8"/><rect x="-12" y="-72" width="24" height="12" rx="3" fill="#ef4444"/><path d="M12 -60 L30 -54 L12 -48 Z" fill="#f59e0b"/></g>`,
  flute: (x, y, accent) => `<g transform="translate(${x},${y}) scale(.9)"><rect x="-26" y="-8" width="52" height="7" rx="3" fill="#b45309"/><circle cx="-10" cy="-4.5" r="1.8" fill="#451a03"/><circle cx="2" cy="-4.5" r="1.8" fill="#451a03"/><circle cx="14" cy="-4.5" r="1.8" fill="#451a03"/></g>`,
  bell: (x, y, accent) => `<g transform="translate(${x},${y}) scale(.8)"><path d="M0 -52 L0 -40" stroke="#78350f" stroke-width="4"/><path d="M-16 -38 Q0 -46 16 -38 L20 -8 L-20 -8 Z" fill="#a16207"/><circle cx="0" cy="-6" r="5" fill="#78350f"/><path d="M14 -30 L28 -26" stroke="#78350f" stroke-width="4" stroke-linecap="round"/></g>`,
  hammock: (x, y, accent) => `<g transform="translate(${x},${y}) scale(.85)"><path d="M-46 -40 Q0 -10 46 -40" fill="none" stroke="#fbbf24" stroke-width="4"/><path d="M-40 -44 Q0 -22 40 -44 Q24 -34 0 -32 Q-24 -34 -40 -44 Z" fill="#fde68a" opacity="0.8"/></g>`,
  mirror: (x, y, accent) => propMirror(x, y, 0.9),
  nest: (x, y, accent) => `<g transform="translate(${x},${y}) scale(.9)"><path d="M-30 -6 Q0 8 30 -6 Q20 -20 0 -18 Q-20 -20 -30 -6 Z" fill="#92400e"/><ellipse cx="0" cy="-10" rx="22" ry="7" fill="#b45309"/><circle cx="-8" cy="-14" r="6" fill="#fef3c7"/><circle cx="8" cy="-14" r="6" fill="#fef3c7"/></g>`,
  reeds: (x, y, accent) => `<g transform="translate(${x},${y})"><path d="M-16 0 Q-20 -34 -14 -52 M-2 0 Q0 -38 6 -56 M12 0 Q18 -30 16 -46" fill="none" stroke="#4d7c0f" stroke-width="3" stroke-linecap="round"/><ellipse cx="-14" cy="-54" rx="4" ry="9" fill="#a16207"/><ellipse cx="6" cy="-58" rx="4" ry="9" fill="#a16207"/></g>`,
  carp: (x, y, accent) => propCarp(x, y, 0.9),
  teapot: (x, y, accent) => `<g transform="translate(${x},${y}) scale(.85)"><ellipse cx="0" cy="-14" rx="22" ry="14" fill="#d97706"/><ellipse cx="0" cy="-28" rx="9" ry="4" fill="#b45309"/><path d="M20 -18 Q34 -20 30 -6" fill="none" stroke="#d97706" stroke-width="4" stroke-linecap="round"/><path d="M-22 -18 Q-34 -14 -30 -6" fill="none" stroke="#d97706" stroke-width="4"/></g>`,
  candles: (x, y, accent) => propCake(x, y, 0.8),
  fire: (x, y, accent) => `<g transform="translate(${x},${y}) scale(.8)"><path d="M-16 0 Q-22 -22 -4 -28 Q-8 -42 8 -48 Q10 -32 18 -28 Q26 -12 14 0 Z" fill="#f97316"/><path d="M-6 -2 Q-8 -16 2 -20 Q0 -30 8 -33 Q12 -22 12 -14 Q14 -6 8 -2 Z" fill="#fde047"/></g>`,
};

function drawProp(item, x, y, accent, rng, opts = {}) {
  const fn = PROP_DRAWERS[item];
  if (!fn) return '';
  return fn(x, y, accent, rng, opts.star);
}

// ============================================================
// 7. Phân tích + dựng cảnh
// ============================================================
function analyzeStory(story, page, pageIndex) {
  const base = SCENE_BASE[story.sceneType] || ['sky', [], []];
  const text = String(page || '').toLowerCase();
  const storyText = `${story.title || ''} ${story.summary || ''} ${story.sceneType || ''}`.toLowerCase();
  const bg = pickSetting(text, base[0], story);

  // Nhân vật chính của truyện luôn có mặt trước, sau đó đến nhân vật xuất hiện trong trang.
  const pageChars = detectChars(text);
  const baseChars = (base[2] || []).filter(Boolean);
  let chars = [...baseChars, ...pageChars];
  if (!chars.length) chars = detectChars(storyText);
  // Ưu tiên tối đa 3 nhân vật, tránh trùng
  const seen = new Set();
  chars = chars.filter((c) => (seen.has(c) ? false : (seen.add(c), true)));
  // Trong truyện con vật, "mẹ / ba / bà" là con vật trong truyện chứ không phải người.
  const animalSet = new Set(['whale', 'dolphin', 'fish', 'turtle', 'rabbit', 'squirrel', 'hedgehog', 'sheep', 'fox', 'bear', 'cat', 'owl', 'rooster', 'chick', 'chicken', 'duck', 'goose', 'peacock', 'crow', 'bird', 'butterfly', 'firefly', 'snail', 'frog', 'buffalo', 'tiger', 'mouse', 'deer', 'ant', 'bee', 'pig', 'monkey', 'goat', 'snake', 'dog', 'crocodile', 'giraffe', 'elephant', 'dragon']);
  const hasAnimal = chars.some((c) => animalSet.has(c));
  const hasHumanLead = chars.some((c) => ['child', 'person', 'fairy', 'grandma', 'cuoi'].includes(c));
  if (hasAnimal && !hasHumanLead) chars = chars.filter((c) => !['mother', 'father', 'grandma'].includes(c));
  chars = chars.slice(0, 3);
  if (!chars.length && bg === 'sky') chars = ['star'];

  let items = detectItems(text);
  if (!items.length) items = detectItems(storyText);
  if (!items.length) items = base[1] || [];
  const itemSet = new Set(items);
  // Các vật luôn gắn bối cảnh
  if (bg === 'room' && (hasAny(text, ['cửa sổ']) || base[1].includes('window'))) itemSet.add('window');
  if (hasAny(text, ['trăng', 'ngôi sao', 'vì sao', 'sao'])) itemSet.add('stars');
  if (hasAny(text, ['đèn', 'ngọn đèn', 'ánh sáng vàng'])) itemSet.add('lamp');
  if (hasAny(text, ['thuyền giấy'])) itemSet.add('paperboat');
  if (hasAny(text, ['cầu vồng'])) itemSet.add('rainbow');
  if (hasAny(text, ['hoa'])) itemSet.add('flowers');
  if (bg === 'room' && (itemSet.has('bed') || itemSet.has('pillow') || itemSet.has('blanket'))) itemSet.add('bed');

  const sleep = hasAny(text, ['nhắm mắt', 'khép mắt', 'ngủ say', 'ngủ ngon', 'ngủ thật', 'giấc ngủ', 'buồn ngủ', 'ngáp', 'khép đôi mắt', 'khép lại', 'nhắm hai mắt', 'nhắm mắt lại', 'ngủ sâu', 'ngủ ngoan', 'chìm vào giấc', 'thả lỏng']);
  const music = hasAny(text, ['hát', 'lời ru', 'khúc hát', 'ngân nga', 'ngân lên', 'tiếng sáo', 'chày gỗ', 'đàn', 'nhạc', 'chuông gió', 'đồng dao']);
  const rain = hasAny(text, ['mưa rào', 'cơn mưa', 'trời mưa', 'giọt mưa', 'mưa nhỏ', 'mưa bụi', 'mưa mát']);
  const wind = hasAny(text, ['gió', 'làn gió']);
  const love = hasAny(text, ['cảm ơn', 'thương yêu', 'yêu thương', 'cái ôm', 'ôm lấy', 'ôm ấp', 'hạnh phúc', 'ấm áp', 'nắm tay', 'tình bạn', 'tình cảm', 'yêu ba mẹ', 'yêu mẹ', 'yêu con']);
  const fireflies = hasAny(text, ['đom đóm']);
  const moonFull = hasAny(text, ['trăng tròn', 'trăng rằm', 'trăng tròn vành vạnh', 'vầng trăng khuyết', 'ông trăng']);

  return {
    bg, chars, items: [...itemSet], sleep, music, rain, wind, love, fireflies, moonFull,
    pageIndex,
    seed: hashStr(`${story.id}|${pageIndex}|${page || ''}`),
  };
}

function renderCharLayer(chars, ctx, groundY, c1, c2, accent) {
  const n = chars.length;
  if (!n) return '';
  let xs;
  if (ctx.bg === 'room' && ctx.items.includes('bed')) {
    xs = n === 1 ? [288] : n === 2 ? [245, 332] : [206, 280, 348];
  } else {
    xs = n === 1 ? [210] : n === 2 ? [132, 288] : [92, 210, 328];
  }
  const waterChars = new Set(['whale', 'dolphin', 'fish', 'duck', 'goose']);
  const inWater = ['ocean', 'pond', 'river', 'beach'].includes(ctx.bg);
  const bigChars = new Set(['elephant', 'giraffe', 'whale', 'dragon', 'cow', 'buffalo']);
  let out = '';
  chars.forEach((kind, i) => {
    const fn = CHAR_DRAW[kind] || CHAR_DRAW.star;
    const isWater = inWater && waterChars.has(kind);
    const baseScale = n === 1 ? 1.12 : n === 2 ? 0.98 : 0.82;
    let sc = baseScale * (bigChars.has(kind) ? 0.82 : 1);
    if (kind === 'whale') sc *= 1.25;
    if (kind === 'giraffe') sc *= 0.9;
    const x = xs[i] + (ctx.seed % 7) - 3;
    const y = isWater ? 176 : groundY;
    const opts = { sleep: ctx.bg === 'room' && ctx.sleep && i === 0 ? true : ctx.sleep && (kind === 'child' || kind === 'bear' || kind === 'rabbit' || kind === 'cat' || kind === 'squirrel' || kind === 'hedgehog' || kind === 'sheep' || kind === 'elephant' || kind === 'tiger' || kind === 'mouse' || kind === 'dog' || kind === 'fairy' || kind === 'grandma') };
    if (kind === 'child') { opts.girl = /bé|nàng|cô|em/.test(String(ctx.pageText || '')) || (ctx.seed % 2 === 0); }
    out += fn(x, y, sc, opts);
  });
  return out;
}

function renderItemLayer(items, ctx, accent, rng) {
  const skip = new Set(['window', 'bed', 'stars', 'cloud', 'clouds', 'rainbow', 'moon']);
  const list = items.filter((i) => !skip.has(i));
  const room = ctx.bg === 'room';
  let out = '';
  let slot = 0;
  for (const item of list) {
    if (slot >= 7) break;
    const side = slot % 2 === 0 ? -1 : 1;
    let x, y, s = 0.85;
    if (room) {
      const anchors = [[352, 190], [76, 190], [128, 182], [300, 182], [214, 190], [374, 168], [40, 168]];
      [x, y] = anchors[slot % anchors.length];
      s = 0.8;
    } else if (['ocean', 'pond', 'river', 'beach'].includes(ctx.bg)) {
      const anchors = [[92, 196], [330, 196], [122, 182], [306, 180], [210, 200], [56, 176], [368, 176]];
      [x, y] = anchors[slot % anchors.length];
      s = 0.82;
    } else {
      const anchors = [[68, 198], [352, 198], [118, 196], [304, 194], [182, 200], [38, 186], [386, 186]];
      [x, y] = anchors[slot % anchors.length];
      s = 0.82;
    }
    if (item === 'bigtree' || item === 'banyan') { x = 66; y = 196; s = 1.0; }
    if (item === 'house' || item === 'granary' || item === 'pagoda' || item === 'palm') { x = side < 0 ? 62 : 356; y = 198; s = 0.82; }
    if (item === 'tree') { x = side < 0 ? 44 : 378; y = 196; s = 0.8; }
    if (item === 'rainbow') continue;
    let drawn = '';
    const fn = PROP_DRAWERS[item];
    if (fn) drawn = fn(x, y, accent, rng, { star: item === 'lantern' ? ctx.pageIndex < 3 : false });
    if (item === 'lantern' && ctx.pageIndex >= 3) drawn = propLantern(x, y, 0.8, false);
    out += drawn;
    slot++;
  }
  return out;
}

function renderEffects(ctx, accent, rng) {
  let out = '';
  if (ctx.sleep) {
    out += `<g opacity="0.85" fill="${accent}" font-family="Arial, sans-serif" font-weight="700"><text x="338" y="86" font-size="14">z</text><text x="352" y="68" font-size="20">Z</text><text x="368" y="46" font-size="25">z</text></g>`;
  }
  if (ctx.music) {
    const notes = ['♪', '♫', '♪'];
    notes.forEach((n, i) => {
      out += `<text x="${96 + i * 38 + (ctx.seed % 9)}" y="${70 - (i % 2) * 16}" font-size="${16 + i * 2}" fill="${accent}" opacity="0.8" font-family="Arial, sans-serif">${n}</text>`;
    });
  }
  if (ctx.love) {
    const hx = [72, 344, 104, 318];
    hx.forEach((x, i) => {
      const y = 96 - i * 12 + (ctx.seed % 5);
      out += `<path d="M${x} ${y + 8} C${x - 10} ${y - 2} ${x - 10} ${y - 12} ${x} ${y - 8} C${x + 10} ${y - 12} ${x + 10} ${y - 2} ${x} ${y + 8} Z" fill="#fb7185" opacity="0.6"/>`;
    });
  }
  if (ctx.rain) {
    let drops = '';
    for (let i = 0; i < 30; i++) {
      const x = rng() * 420, y = rng() * 150;
      drops += `<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${(x - 4).toFixed(1)}" y2="${(y + 12).toFixed(1)}" stroke="#bae6fd" stroke-width="1.6" opacity="0.55"/>`;
    }
    out += drops;
  }
  if (ctx.wind) {
    out += `<g fill="none" stroke="#e0f2fe" stroke-width="1.8" opacity="0.4" stroke-linecap="round"><path d="M22 78 Q58 66 92 78 Q112 86 128 74"/><path d="M300 64 Q334 54 362 66 Q380 74 398 62"/></g>`;
  }
  if (ctx.fireflies) {
    for (let i = 0; i < 5; i++) {
      const x = 60 + ((ctx.seed + i * 67) % 300);
      const y = 90 + ((ctx.seed + i * 31) % 80);
      out += `<circle cx="${x}" cy="${y}" r="10" fill="#fef08a" opacity="0.16"/><circle cx="${x}" cy="${y}" r="3.4" fill="#fef08a"/>`;
    }
  }
  return out;
}

export function renderStoryIllustration(story, pageIndex = 0, scope = 'card') {
  const safeStory = story || {};
  if (GENERATED_STORY_IMAGE_KEYS.has(`${safeStory.id}:${pageIndex}`)) {
    const src = `./assets/images/${safeStory.id}-p${pageIndex}.jpg`;
    const alt = `${safeStory.title || 'Minh họa truyện'} - trang ${pageIndex + 1}`;
    const loading = scope === 'card' ? 'lazy' : 'eager';
    return `<img class="story-illustration-img" src="${esc(src)}" alt="${esc(alt)}" loading="${loading}" decoding="async" />`;
  }
  const pages = Array.isArray(safeStory.pages) ? safeStory.pages : [];
  const page = pages[pageIndex] || '';
  const palette = Array.isArray(safeStory.palette) && safeStory.palette.length >= 3 ? safeStory.palette : ['#1e1b4b', '#312e81', '#fde68a'];
  const [c1raw, c2raw, accentRaw] = palette;
  const accent = accentRaw || '#fde68a';
  let c1 = c1raw || '#1e1b4b';
  let c2 = c2raw || '#312e81';

  const ctx = analyzeStory(safeStory, page, pageIndex);
  ctx.pageText = page;
  if (ctx.bg === 'snow') c2 = '#41527a';
  const rng = makeRng(ctx.seed || 7);
  const uid = `sky-${scope}-${safeStory.id || 'story'}-${pageIndex}`;
  const bg = renderBackground(ctx.bg, uid, c1, c2, accent, rng, ctx);

  const groundY = ctx.bg === 'room' ? 199 : ctx.bg === 'ocean' ? 205 : 196;
  let scene = bg;

  // Rainbow / moon in background
  if (ctx.items.includes('rainbow')) {
    scene += `<path d="M40 186 A170 120 0 0 1 380 186" stroke="#fb7185" stroke-width="9" fill="none" opacity="0.72"/><path d="M54 186 A156 106 0 0 1 366 186" stroke="#facc15" stroke-width="9" fill="none" opacity="0.72"/><path d="M68 186 A142 92 0 0 1 352 186" stroke="#86efac" stroke-width="9" fill="none" opacity="0.72"/><path d="M82 186 A128 78 0 0 1 338 186" stroke="#7dd3fc" stroke-width="9" fill="none" opacity="0.72"/>`;
  }
  if (ctx.moonFull || ctx.bg !== 'room') {
    if (ctx.bg !== 'room') {
      scene += ctx.moonFull ? fullMoon(348, 52, 24, accent) : crescentMoon(350, 54, 21, accent);
    }
  }

  // Bàn/giường trong phòng
  if (ctx.bg === 'room' && ctx.items.includes('bed')) {
    scene += `<g transform="translate(28,168) scale(.9)">
      <rect x="0" y="-6" width="150" height="34" rx="9" fill="#4b2e4a"/>
      <rect x="8" y="-26" width="48" height="26" rx="11" fill="#e9d5ff"/>
      <path d="M60 -14 Q110 -24 156 -12 L156 16 Q104 8 60 16 Z" fill="${mix(accent, '#f472b6', 0.5)}" opacity="0.85"/>
      <rect x="0" y="24" width="150" height="8" rx="4" fill="#2f1e30"/>
    </g>`;
  }

  // Props background + foreground
  const props = renderItemLayer(ctx.items, ctx, accent, rng);
  const chars = renderCharLayer(ctx.chars, ctx, groundY, c1, c2, accent);
  // Vẽ đồ vật ở phía sau các nhân vật để nhân vật luôn nổi bật
  scene += props + chars + renderEffects(ctx, accent, rng);

  return `<svg viewBox="0 0 420 220" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(safeStory.title || 'Minh họa truyện')}" data-scene="${esc(ctx.bg)}" data-page="${pageIndex}">
    ${scene}
  </svg>`;
}

export function describeStoryScene(story, pageIndex = 0) {
  const pages = Array.isArray(story?.pages) ? story.pages : [];
  return analyzeStory(story || {}, pages[pageIndex] || '', pageIndex);
}
