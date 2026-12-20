import './style.css';

const app = document.querySelector<HTMLDivElement>('#app');
if (!app) throw new Error('#app が見つかりません');

const PREFECTURES = ['北海道','青森県','岩手県','宮城県','秋田県','山形県','福島県','茨城県','栃木県','群馬県','埼玉県','千葉県','東京都','神奈川県','新潟県','富山県','石川県','福井県','山梨県','長野県','岐阜県','静岡県','愛知県','三重県','滋賀県','京都府','大阪府','兵庫県','奈良県','和歌山県','鳥取県','島根県','岡山県','広島県','山口県','徳島県','香川県','愛媛県','高知県','福岡県','佐賀県','長崎県','熊本県','大分県','宮崎県','鹿児島県','沖縄県'];
const CATEGORIES = ['病院・診療所','歯科医院','薬局','訪問診療・訪問看護','介護施設','介護サービス','地域包括支援センター','障害福祉サービス','子育て支援','児童相談所','生活支援・相談窓口','生活困窮者支援','フードバンク','DV相談窓口','福祉団体・NPO','医療・介護制度'];

const SOURCES = [
  { name: '厚生労働省', url: 'https://www.mhlw.go.jp/', note: '医療・介護・福祉制度' },
  { name: 'こども家庭庁', url: 'https://www.cfa.go.jp/', note: '子ども・家庭支援情報' },
  { name: 'WAM NET', url: 'https://www.wam.go.jp/', note: '福祉・医療関連情報' },
  { name: 'e-Stat', url: 'https://www.e-stat.go.jp/', note: '人口・高齢化・地域統計' },
];

interface Bookmark { title: string; category: string; note: string }

function el<K extends keyof HTMLElementTagNameMap>(tag: K, className = '', text = ''): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

app.innerHTML = `
  <header class="site-header">
    <div class="site-header-inner">
      <a class="site-logo" href="#/">JAPAN CARE NETWORK</a>
      <nav class="site-nav" aria-label="メインナビゲーション">
        <a href="#/">トップ</a>
        <a href="#/search">支援情報検索</a>
        <a href="#/categories">支援分類</a>
        <a href="#/bookmarks">ブックマーク</a>
        <a href="#/regions">地域別</a>
        <a href="#/sources">データソース</a>
        <a href="#/about">運用方針</a>
      </nav>
    </div>
  </header>
  <main id="page-root" class="site-main"></main>
  <footer class="site-footer">
    <p>JAPAN CARE NETWORK — 全国医療・介護・福祉・生活支援ネットワーク</p>
    <p>開発・運用は完全無料です。緊急時は119などの公的な緊急窓口を優先してください。</p>
  </footer>`;
const rootElement = app.querySelector<HTMLElement>('#page-root');
if (!rootElement) throw new Error('#page-root が見つかりません');
const root: HTMLElement = rootElement;

function notice(): HTMLElement {
  return el('p', 'lead', '公式データ、事業者登録情報、利用者提供情報、未確認情報を区別して表示します。空き状況・受け入れ可否は、施設が公式に提供している情報がある場合に限って掲載します。');
}

function loadBookmarks(): Bookmark[] {
  try {
    const parsed = JSON.parse(localStorage.getItem('japan-care-network:bookmarks') ?? '[]') as Bookmark[];
    return Array.isArray(parsed) ? parsed : [];
  } catch { return []; }
}

function sourceCards(): HTMLElement {
  const grid = el('div', 'card-grid');
  for (const source of SOURCES) {
    const card = el('article', 'card');
    const link = el('a', 'button secondary', '公式ページを開く');
    link.href = source.url; link.target = '_blank'; link.rel = 'noopener noreferrer';
    card.append(el('h3', '', source.name), el('p', '', source.note), el('p', 'meta', '取得状況：公式ページへのリンク（自動取得は利用条件確認後に段階実装）'), link);
    grid.append(card);
  }
  return grid;
}

function renderHome(): void {
  const page = el('section', '');
  page.append(el('h1', '', '必要な支援を、すべての地域へ'), notice());
  const grid = el('div', 'card-grid');
  const cards: Array<[string, string, string]> = [
    ['支援情報検索', '支援分類・キーワードで検索', '#/search'],
    ['支援分類一覧', '医療・介護・福祉・子育て・生活支援', '#/categories'],
    ['ブックマーク', '気になる施設・窓口を保存（このブラウザ内）', '#/bookmarks'],
    ['地域別支援情報', '47都道府県の支援資源', '#/regions'],
    ['データソース', '公的情報源と利用条件', '#/sources'],
    ['運用方針', 'AI安全ルールと無料運用', '#/about'],
  ];
  for (const [title, text, href] of cards) {
    const card = el('article', 'card');
    const link = el('a', 'button secondary', '開く');
    link.href = href;
    card.append(el('h3', '', title), el('p', '', text), link);
    grid.append(card);
  }
  page.append(grid);
  root.replaceChildren(page);
}

function renderSearch(): void {
  const page = el('section', '');
  page.append(el('h1', '', '全国支援情報検索'), notice(),
    el('p', '', '公的データの自動取得は利用条件確認後に段階実装します。診断、介護認定の判定、給付受給資格の確定は行いません。'));
  const search = el('input', 'input');
  search.placeholder = '支援分類・キーワードで検索';
  search.setAttribute('aria-label', '支援分類・キーワードで検索');
  const list = el('div', 'card-grid');
  const draw = () => {
    list.replaceChildren();
    const q = search.value.trim();
    for (const category of CATEGORIES.filter((c) => !q || c.includes(q))) {
      const card = el('article', 'card');
      card.append(el('h3', '', category), el('p', '', '施設情報：未取得（公式ページで確認）'), el('p', 'meta', '空き状況・受け入れ可否は未確認。出典・更新日は公式情報で確認してください。'));
      list.append(card);
    }
    if (!list.children.length) list.append(el('p', '', '該当する支援分類がありません。'));
  };
  search.addEventListener('input', draw);
  draw();
  page.append(search, list, sourceCards());
  root.replaceChildren(page);
}

function renderCategories(): void {
  const page = el('section', '');
  page.append(el('h1', '', '支援分類一覧'), notice());
  const grid = el('div', 'card-grid');
  for (const category of CATEGORIES) {
    const card = el('article', 'card');
    card.append(el('h3', '', category), el('p', '', '利用条件や支給決定は自治体等が判断します。AIが利用資格を確定しません。'));
    grid.append(card);
  }
  page.append(grid);
  root.replaceChildren(page);
}

function renderBookmarks(): void {
  const page = el('section', '');
  page.append(el('h1', '', 'ブックマーク・相談準備メモ'), notice(),
    el('p', '', 'ブックマークはこのブラウザ内にのみ保存されます。病歴・診断情報・介護記録などの個人情報は登録しないでください。'));
  const key = 'japan-care-network:bookmarks';
  let items = loadBookmarks();
  const card = el('div', 'card');
  const draw = () => {
    card.replaceChildren();
    if (!items.length) card.append(el('p', '', 'ブックマークはまだありません。'));
    for (const item of items) {
      const row = el('div', 'row task-row');
      const del = el('button', 'button secondary', '削除');
      del.type = 'button';
      del.addEventListener('click', () => {
        if (!window.confirm(`「${item.title}」を削除しますか？`)) return;
        items = items.filter((x) => x !== item);
        localStorage.setItem(key, JSON.stringify(items));
        draw();
      });
      row.append(el('span', '', `${item.title}／分類：${item.category}／メモ：${item.note || '未入力'}`), del);
      card.append(row);
    }
  };
  draw();
  const form = el('form', 'form');
  const title = el('input', 'input'); title.required = true; title.placeholder = '施設・窓口の名称';
  const category = el('select', 'input');
  for (const c of CATEGORIES) { const opt = el('option', '', c); opt.value = c; category.append(opt); }
  const note = el('input', 'input'); note.placeholder = 'メモ・公式URL';
  const add = el('button', 'button', '保存する'); add.type = 'submit';
  form.append(title, category, note, add);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    items.unshift({ title: title.value.trim(), category: category.value, note: note.value.trim() });
    localStorage.setItem(key, JSON.stringify(items));
    draw();
    form.reset();
  });
  page.append(card, form);
  root.replaceChildren(page);
}

function renderRegions(): void {
  const page = el('section', '');
  page.append(el('h1', '', '地域別支援情報'), notice(),
    el('p', '', '統計上の施設数と実際の受け入れ能力を混同しません。'));
  const search = el('input', 'input');
  search.placeholder = '都道府県名で検索';
  search.setAttribute('aria-label', '都道府県名で検索');
  const list = el('div', 'card-grid');
  const draw = () => {
    list.replaceChildren();
    for (const pref of PREFECTURES.filter((p) => p.includes(search.value.trim()))) {
      const card = el('article', 'card');
      card.append(el('h3', '', pref), el('p', '', '医療・介護・福祉・相談窓口情報：未取得（公式ページで確認）'));
      list.append(card);
    }
    if (!list.children.length) list.append(el('p', '', '該当する都道府県がありません。'));
  };
  search.addEventListener('input', draw);
  draw();
  page.append(search, list);
  root.replaceChildren(page);
}

function renderSources(): void {
  const page = el('section', '');
  page.append(el('h1', '', 'データソース・更新状況'), notice(),
    el('p', '', '厚生労働省、医療情報ネット（ナビイ）、介護サービス情報公表システム、WAM NET、障害福祉サービス等情報公表システム、こども家庭庁、自治体、e-Stat、data.go.jpを優先して調査します。無断スクレイピングやアクセス制限の回避は行いません。'),
    sourceCards());
  root.replaceChildren(page);
}

function renderAbout(): void {
  const page = el('section', '');
  page.append(el('h1', '', '運用方針'),
    el('p', 'lead', '開発・運用は完全無料です。有料API・従量課金・自動アップグレード・自動チャージ・クレジットカード登録が必要な構成は採用しません。無料運用を確認できない機能は実装しません。'),
    el('p', '', 'AIは病気の診断、治療方法の確定、薬の服用指示、介護認定の判定、給付受給資格の確定、施設の受け入れ保証を行いません。緊急時は119などの公的な緊急窓口への連絡を優先してください。'),
    el('p', '', '個人の医療記録や介護記録を保存する機能は設けません。病歴・診断情報・検査結果・処方情報・保険証情報などは収集しません。'));
  root.replaceChildren(page);
}

function route(): void {
  const hash = location.hash;
  if (hash.startsWith('#/search')) renderSearch();
  else if (hash.startsWith('#/categories')) renderCategories();
  else if (hash.startsWith('#/bookmarks')) renderBookmarks();
  else if (hash.startsWith('#/regions')) renderRegions();
  else if (hash.startsWith('#/sources')) renderSources();
  else if (hash.startsWith('#/about')) renderAbout();
  else renderHome();
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', route);
route();
