import './style.css';

const app = document.querySelector<HTMLDivElement>('#app');
if (!app) throw new Error('#app が見つかりません');

const PREFECTURES = ['北海道','青森県','岩手県','宮城県','秋田県','山形県','福島県','茨城県','栃木県','群馬県','埼玉県','千葉県','東京都','神奈川県','新潟県','富山県','石川県','福井県','山梨県','長野県','岐阜県','静岡県','愛知県','三重県','滋賀県','京都府','大阪府','兵庫県','奈良県','和歌山県','鳥取県','島根県','岡山県','広島県','山口県','徳島県','香川県','愛媛県','高知県','福岡県','佐賀県','長崎県','熊本県','大分県','宮崎県','鹿児島県','沖縄県'];
const BOOKMARK_CATEGORIES = ['病院・診療所','歯科医院','薬局','訪問診療・訪問看護','介護施設','介護サービス','地域包括支援センター','障害福祉サービス','子育て支援','児童相談所','生活支援・相談窓口','生活困窮者支援','フードバンク','DV相談窓口','福祉団体・NPO','医療・介護制度'];

const SOURCES = [
  { name: '厚生労働省「医療情報ネットのオープンデータ」', url: 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/kenkou_iryou/iryou/newpage_43373.html', note: '病院・診療所・歯科診療所・助産所・薬局（2026年6月1日時点）', status: '取得済み・集計と抽出一覧を掲載（2026年12月20日取得）' },
  { name: '厚生労働省「介護サービスの情報公表システム オープンデータ」', url: 'https://www.mhlw.go.jp/stf/kaigo-kouhyou_opendata.html', note: '介護サービス事業所35種類（2026年6月末時点、2026年7月9日出力）', status: '取得済み・集計と抽出一覧を掲載（2026年12月20日取得）。介護サービス情報公表システムから抽出したデータを加工して作成' },
  { name: 'こども家庭庁', url: 'https://www.cfa.go.jp/', note: '子ども・家庭支援情報', status: '公式情報で確認（2026年12月20日確認）。児童相談所一覧・虐待対応ダイヤル189等の公式案内へリンク。一覧データの取り込みは利用条件確認後' },
  { name: 'WAM NET（独立行政法人福祉医療機構）', url: 'https://www.wam.go.jp/sfkohyoout/', note: '障害福祉サービス事業所検索（全国の事業所を名称・所在地・サービス提供地域等で検索可能）', status: '公式情報で確認（2026年12月20日確認）。事業所検索は公式システムへリンク' },
  { name: '総務省統計局「統計ダッシュボード」', url: 'https://dashboard.e-stat.go.jp/', note: '医師数・看護師数・病院数・病床数・訪問看護・介護施設・保育・待機児童・生活保護・出生数等28指標の都道府県別年次値（2005年以降）', status: '取得済み・実データページに掲載（2026年12月21日再取得・拡充）。公共データ利用規約（第1.0版）（PDL1.0）' },
  { name: '農林水産省「フードバンクオープンリスト」', url: 'https://www.maff.go.jp/j/syouan/access/index.html', note: 'フードバンク活動団体351件（令和8年11月時点）', status: '取得済み・実データページに掲載（2026年12月20日取得）。公共データ利用規約（第1.0版）（PDL1.0）に基づき出典を表示' },
  { name: 'こども家庭庁「全国児童相談所一覧」', url: 'https://www.cfa.go.jp/policies/jidougyakutai/jisou-ichiran/', note: '児童相談所・支所等262件（令和8年4月1日現在）', status: '取得済み・実データページに掲載（2026年12月20日取得）。公共データ利用規約（第1.0版）（PDL1.0）に基づき出典を表示' },
  { name: 'e-Stat', url: 'https://www.e-stat.go.jp/', note: '人口・高齢化・地域統計', status: '公式情報で確認（2026年12月20日確認）。政府統計の総合窓口へリンク' },
];


// 公式ページで確認した支援窓口ガイド（確認日：2026年12月20日）
const SUPPORT_GUIDES = [
  { name: '障害福祉サービス', summary: '障害者総合支援法に基づくサービス。居宅介護・生活介護・就労継続支援・共同生活援助などがあり、利用は市区町村への申請と支給決定が前提です。全国の事業所はWAM NETの障害福祉サービス事業所検索で名称・所在地・サービス提供地域から探せます。', source: 'WAM NET（独立行政法人福祉医療機構）「障害福祉サービス事業所検索」', url: 'https://www.wam.go.jp/sfkohyoout/' },
  { name: '地域包括支援センター', summary: '市町村が設置主体となり、保健師・社会福祉士・主任介護支援専門員等を配置して、住民の健康保持と生活安定のために必要な援助を行い、地域住民を包括的に支援する窓口です。担当は住所によって異なります。所在地は各市町村ホームページや介護サービス情報公表システムで確認できます。', source: '厚生労働省「地域包括ケアシステム」／介護サービス情報公表システム', url: 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/hukushi_kaigo/kaigo_koureisha/chiiki-houkatsu/' },
  { name: '児童相談所・子育て支援', summary: '児童相談所は都道府県・指定都市等が設置する、こどもの健やかな成長について専門的に相談できる機関です（全国243か所、令和8年4月1日現在）。虐待かもと思ったときは児童相談所虐待対応ダイヤル「189」（通話料無料）で近くの児童相談所につながります。一般的な子育て相談は児童相談所相談専用ダイヤル0120-189-783（通話料無料）です。', source: 'こども家庭庁「児童相談所虐待対応ダイヤル189について」「児童相談所一覧」', url: 'https://www.cfa.go.jp/policies/jidougyakutai/gyakutai-taiou-dial' },
  { name: '生活困窮者支援・生活支援窓口', summary: '生活困窮者自立支援制度は、経済的に困窮し最低限度の生活を維持できなくなるおそれのある人を対象に、仕事・住まい・家計などの相談を受け、支援プランを作って支援する制度です。相談窓口（自立相談支援機関）はお住まいの都道府県・市町村に設けられ、相談は無料で秘密は守られます。家族など周りからの相談も受け付けます。', source: '政府広報オンライン「様々な事情で暮らしにお困りのかたのための相談窓口があります！」（取材協力：厚生労働省）', url: 'https://www.gov-online.go.jp/useful/article/201504/2.html' },
  { name: 'DV相談窓口', summary: 'DV相談ナビ「#8008（はれれば）」は全国共通の電話番号で、発信地等の情報から最寄りの配偶者暴力相談支援センターに自動転送されます（通話料は発信者負担、相談は各機関の受付時間内）。DV相談プラスは24時間受付の電話相談0120-279-889（通話料無料）です。命の危険を感じたら110番へ。', source: '内閣府男女共同参画局「DV相談ナビ」「DV相談プラス」（警察庁 犯罪被害者白書の相談先一覧でも確認）', url: 'https://www.npa.go.jp/hanzaihigai/whitepaper/2025/zenbun/siryo/siryo-9.html' },
  { name: 'フードバンク', summary: 'フードバンクは、食品関連事業者等から未利用食品の寄附を受け、こども食堂・こども宅食・生活困窮者・福祉施設等に無償で提供する活動を行う団体です。農林水産省は掲載希望のあった団体を「フードバンクオープンリスト」として公表しています（令和8年11月時点349団体）。問い合わせは各団体へ直接行います。', source: '農林水産省「円滑な食品アクセスの確保」', url: 'https://www.maff.go.jp/j/syouan/access/index.html' },
];

function supportGuideCards(): HTMLElement {
  const wrap = el('div', '');
  wrap.append(el('h2', '', 'その他の支援窓口ガイド（公式情報で確認）'),
    el('p', '', '医療・介護の実データに含まれない支援分野について、公式ページで確認した内容を掲載しています。一覧データそのものは各公式システムで確認してください。'));
  const grid = el('div', 'card-grid');
  for (const g of SUPPORT_GUIDES) {
    const card = el('article', 'card');
    const link = el('a', 'button secondary', '公式ページを開く');
    link.href = g.url; link.target = '_blank'; link.rel = 'noopener noreferrer';
    card.append(el('h3', '', g.name), el('p', '', g.summary),
      el('p', 'meta', `出典：${g.source}／確認日：2026年12月20日／確認状態：公式情報で確認`), link);
    grid.append(card);
  }
  wrap.append(grid);
  return wrap;
}

type Facility = [string, string, string, string, string, string, number];
interface CategoryStat { name: string; count: number; source: number }
interface PrefStat { name: string; medical: number; care: number; hospital: number; clinic: number; dental: number; pharmacy: number; tokuyo: number; roken: number; groupHome: number }
interface Meta { generated: string; recordCount: number; chunks: number; medicalTotal: number; careTotal: number; categories: CategoryStat[]; prefectures: PrefStat[] }
interface Bookmark { title: string; category: string; note: string }

let metaCache: Meta | null = null;
let facilitiesCache: Facility[] | null = null;

async function loadMeta(): Promise<Meta> {
  if (!metaCache) {
    const res = await fetch('data/meta.json');
    if (!res.ok) throw new Error('データの読み込みに失敗しました');
    metaCache = (await res.json()) as Meta;
  }
  return metaCache;
}
async function loadFacilities(): Promise<Facility[]> {
  if (!facilitiesCache) {
    const meta = await loadMeta();
    const parts = await Promise.all(
      Array.from({ length: meta.chunks }, async (_, i) => {
        const res = await fetch(`data/facilities-${i}.json`);
        if (!res.ok) throw new Error('施設データの読み込みに失敗しました');
        return (await res.json()) as Facility[];
      }),
    );
    facilitiesCache = parts.flat();
  }
  return facilitiesCache;
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, className = '', text = ''): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}
const fmt = (n: number) => n.toLocaleString('ja-JP');

const FONT_SIZE_KEY = 'japan-care-network:font-size';
function applyFontSize(value: string): void {
  const size = ['standard', 'large', 'xlarge'].includes(value) ? value : 'standard';
  document.documentElement.dataset.fontSize = size;
  try { localStorage.setItem(FONT_SIZE_KEY, size); } catch { /* 保存できない環境では表示のみ */ }
  document.querySelectorAll<HTMLButtonElement>('[data-font-size-button]').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.fontSizeButton === size));
  });
}

app.innerHTML = `
  <a class="skip-link" href="#page-root">本文へ移動</a>
  <header class="site-header">
    <div class="site-header-inner">
      <a class="site-logo" href="#/">JAPAN CARE NETWORK</a>
      <nav class="site-nav" aria-label="メインナビゲーション">
        <a href="#/">トップ</a>
        <a href="#/guide">困りごとガイド</a>
        <a href="#/search">支援情報検索</a>
        <a href="#/categories">支援分類</a>
        <a href="#/bookmarks">ブックマーク</a>
        <a href="#/regions">地域別</a>
        <a href="#/data">実データ</a>
        <a href="#/sources">データソース</a>
        <a href="#/about">運用方針</a>
      </nav>
      <div class="font-size-controls" role="group" aria-label="文字の大きさ">
        <span>文字の大きさ</span>
        <button type="button" class="button secondary" data-font-size-button="standard" aria-pressed="true">標準</button>
        <button type="button" class="button secondary" data-font-size-button="large" aria-pressed="false">大</button>
        <button type="button" class="button secondary" data-font-size-button="xlarge" aria-pressed="false">特大</button>
      </div>
    </div>
  </header>
  <main id="page-root" class="site-main" tabindex="-1"></main>
  <footer class="site-footer">
    <p>JAPAN CARE NETWORK — 全国医療・介護・福祉・生活支援ネットワーク</p>
    <p>出典：厚生労働省「医療情報ネットのオープンデータ」（2026年6月1日時点）、厚生労働省「介護サービス情報公表システムから抽出したデータ」（2026年6月末時点）を加工して作成。2026年12月20日取得。統計は総務省統計局「統計ダッシュボード」（2026年12月21日再取得）、フードバンクは農林水産省、児童相談所はこども家庭庁の公表データを加工して作成（2026年12月20日取得）。</p>
    <p>開発・運用は完全無料です。緊急時は119などの公的な緊急窓口を優先してください。</p>
  </footer>`;
document.querySelectorAll<HTMLButtonElement>('[data-font-size-button]').forEach((b) => {
  b.addEventListener('click', () => applyFontSize(b.dataset.fontSizeButton ?? 'standard'));
});
try { applyFontSize(localStorage.getItem(FONT_SIZE_KEY) ?? 'standard'); } catch { applyFontSize('standard'); }
const rootElement = app.querySelector<HTMLElement>('#page-root');
if (!rootElement) throw new Error('#page-root が見つかりません');
const root: HTMLElement = rootElement;

function notice(): HTMLElement {
  return el('p', 'lead', '公式オープンデータの実データを掲載しています。空き状況・受け入れ可否は公式提供情報がないため未確認です（掲載していません）。診断、介護認定の判定、給付受給資格の確定は行いません。');
}
function dataNote(meta: Meta): HTMLElement {
  return el('p', 'meta', `全件集計：医療機関・薬局等 ${fmt(meta.medicalTotal)}件（2026年6月1日時点）＋介護サービス事業所 ${fmt(meta.careTotal)}件（2026年6月末時点）＝ ${fmt(meta.medicalTotal + meta.careTotal)}件。検索できる詳細一覧は、都道府県・分類ごとに均等に抽出した ${fmt(meta.recordCount)}件です（全件ではありません）。出典・取得日・利用条件はデータソース画面に明記しています。`);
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
    card.append(el('h3', '', source.name), el('p', '', source.note), el('p', 'meta', `取得状況：${source.status}`), link);
    grid.append(card);
  }
  return grid;
}

const EMERGENCY_DIALS: Array<[string, string, string]> = [
  ['119', '消防・救急', '命の危険・急な体調悪化・火災'],
  ['110', '警察', '事件・事故・暴力の危険'],
  ['189', '児童相談所虐待対応ダイヤル（通話料無料）', 'こどもの虐待かもと思ったとき'],
  ['0120-189-783', '児童相談所相談専用ダイヤル（通話料無料）', '一般的な子育て相談'],
  ['#8008', 'DV相談ナビ（通話料は発信者負担）', '最寄りの配偶者暴力相談支援センターへ転送'],
  ['0120-279-889', 'DV相談プラス（24時間受付・通話料無料）', 'DVの電話相談'],
];
function emergencyDialCard(): HTMLElement {
  const card = el('article', 'card notice');
  card.append(el('h2', '', '緊急・相談ダイヤル早見表'),
    el('p', '', '緊急時は検索より先に電話してください。相談先は公式情報で確認済みです（確認日：2026年12月20日／確認状態：公式情報で確認）。'));
  const grid = el('div', 'card-grid');
  for (const [number, name, note] of EMERGENCY_DIALS) {
    const item = el('article', 'card stat-card');
    const link = el('a', 'button secondary', `${number}へ電話`);
    link.href = `tel:${number.replace('#', '%23')}`;
    link.setAttribute('aria-label', `${name} ${number}へ電話`);
    item.append(el('p', 'stat-value', number), el('p', 'stat-label', name), el('p', 'meta', note), link);
    grid.append(item);
  }
  card.append(grid);
  return card;
}

async function renderHome(): Promise<void> {
  const page = el('section', '');
  page.append(el('h1', '', '必要な支援を、すべての地域へ'), notice(), emergencyDialCard());
  const stats = el('div', 'card-grid');
  stats.append(el('p', '', '実データを読み込んでいます…'));
  page.append(stats);
  const grid = el('div', 'card-grid');
  const cards: Array<[string, string, string]> = [
    ['困りごとガイド', '介護・通院・子育て・生活困窮など、状況を選ぶと相談先と探し方を案内', '#/guide'],
    ['支援情報検索', '病院・診療所・薬局・介護事業所をキーワード・都道府県・分類で検索', '#/search'],
    ['支援分類一覧', '医療5分類＋介護サービス35種類の全件件数', '#/categories'],
    ['ブックマーク', '気になる施設・窓口を保存（このブラウザ内）', '#/bookmarks'],
    ['地域別支援情報', '47都道府県の医療・介護事業所数（全件集計）', '#/regions'],
    ['実データ', '医療・介護・福祉統計28指標、フードバンク351件、児童相談所262件', '#/data'],
    ['データソース', '公的情報源・取得日・利用条件', '#/sources'],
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
  try {
    const meta = await loadMeta();
    stats.replaceChildren();
    const items: Array<[string, string]> = [
      [fmt(meta.medicalTotal), '医療機関・薬局等（全件、2026年6月1日時点）'],
      [fmt(meta.careTotal), '介護サービス事業所（全件、2026年6月末時点）'],
      [fmt(meta.recordCount), '検索できる詳細一覧（都道府県・分類ごとに均等抽出）'],
      ['40', '分類（医療5＋介護サービス35種類）'],
    ];
    for (const [value, label] of items) {
      const card = el('article', 'card stat-card');
      card.append(el('p', 'stat-value', value), el('p', 'stat-label', label));
      stats.append(card);
    }
    page.insertBefore(dataNote(meta), grid);
  } catch {
    stats.replaceChildren(el('p', '', 'データの読み込みに失敗しました。再読み込みしてください。'));
  }
}

const BOOKMARK_KEY = 'japan-care-network:bookmarks';
function isBookmarked(title: string, note: string): boolean {
  return loadBookmarks().some((b) => b.title === title && b.note === note);
}
function facilityCard(f: Facility): HTMLElement {
  const [name, category, pref, address, extra, url, source] = f;
  const card = el('article', 'card');
  card.append(el('h3', '', name));
  card.append(el('p', 'meta', `${category}／${pref}／${source === 0 ? '医療情報ネット（2026年6月1日時点）' : '介護サービス情報公表システム（2026年6月末時点）'}`));
  card.append(el('p', '', address || '所在地：未確認'));
  if (extra) card.append(el('p', '', extra));
  card.append(el('p', 'meta', '空き状況・受け入れ可否：未確認（公式提供情報がないため掲載していません）'));
  const actions = el('div', 'row');
  if (url) {
    const link = el('a', 'button secondary', '施設の公式ページ');
    link.href = url; link.target = '_blank'; link.rel = 'noopener noreferrer';
    actions.append(link);
  }
  const note = [address, url].filter(Boolean).join(' ');
  const save = el('button', 'button secondary', isBookmarked(name, note) ? 'ブックマーク済み' : 'ブックマーク');
  save.type = 'button';
  save.setAttribute('aria-label', `${name}をブックマーク`);
  save.addEventListener('click', () => {
    const items = loadBookmarks();
    if (items.some((b) => b.title === name && b.note === note)) {
      localStorage.setItem(BOOKMARK_KEY, JSON.stringify(items.filter((b) => !(b.title === name && b.note === note))));
      save.textContent = 'ブックマーク';
    } else {
      items.unshift({ title: name, category, note });
      localStorage.setItem(BOOKMARK_KEY, JSON.stringify(items));
      save.textContent = 'ブックマーク済み';
    }
  });
  actions.append(save);
  if (address) {
    const mapLink = el('a', 'button secondary', '地図で見る');
    mapLink.href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name} ${address}`)}`;
    mapLink.target = '_blank'; mapLink.rel = 'noopener noreferrer';
    mapLink.setAttribute('aria-label', `${name}を地図で見る（外部サイト）`);
    const copy = el('button', 'button secondary', '住所をコピー');
    copy.type = 'button';
    copy.setAttribute('aria-label', `${name}の住所をコピー`);
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(`${name} ${address}`);
        copy.textContent = 'コピーしました';
      } catch {
        copy.textContent = 'コピーできませんでした';
      }
      window.setTimeout(() => { copy.textContent = '住所をコピー'; }, 2000);
    });
    actions.append(mapLink, copy);
  }
  card.append(actions);
  return card;
}

// キーワード検索の正規化：全角半角・大文字小文字・カタカナひらがなの違いを吸収する
function normalizeText(s: string): string {
  return s.normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
}

// 困りごとガイド：公式情報で確認した相談先・探し方の案内（診断・資格判定はしない）
interface GuideEntry { id: string; title: string; lead: string; steps: string[]; links: Array<[string, string, boolean]>; caution: string }
const GUIDES: GuideEntry[] = [
  {
    id: 'kaigo', title: '親や家族の介護で困っている',
    lead: '介護の相談は、まずお住まいの市区町村の窓口と地域包括支援センターが入口です。介護保険サービスの利用には市区町村への申請と要介護認定が必要です（判定は自治体が行います）。',
    steps: ['市区町村の介護保険担当窓口、または住所地を担当する地域包括支援センターに相談する', 'ケアプランの作成を担う居宅介護支援（ケアマネジャー）の事業所を探す', '訪問介護・通所介護など、必要なサービスの事業所を都道府県・市区町村で絞って比べる', '空き状況・受け入れ可否は本サイトでは未確認のため、事業所へ直接確認する'],
    links: [['居宅介護支援を検索', '#/search?cat=' + encodeURIComponent('居宅介護支援'), false], ['訪問介護を検索', '#/search?cat=' + encodeURIComponent('訪問介護'), false], ['通所介護を検索', '#/search?cat=' + encodeURIComponent('通所介護'), false], ['厚生労働省「地域包括ケアシステム」', 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/hukushi_kaigo/kaigo_koureisha/chiiki-houkatsu/', true]],
    caution: '要介護認定の結果やサービスの利用可否を本サイトが判定・保証することはありません。',
  },
  {
    id: 'iryo', title: '病院・診療所・薬局を探したい',
    lead: '医療機関・薬局等は厚生労働省「医療情報ネットのオープンデータ」（2026年6月1日時点）の抽出一覧で探せます。診療科目・診療時間などの詳細は各施設の公式ページで確認してください。',
    steps: ['都道府県と分類（病院・診療所・歯科診療所・薬局）で絞り込む', '市区町村名や施設名をキーワードに入れる（スペース区切りで複数条件）', '候補をブックマークして比べ、公式ページ・電話で受診方法を確認する'],
    links: [['病院を検索', '#/search?cat=' + encodeURIComponent('病院'), false], ['診療所を検索', '#/search?cat=' + encodeURIComponent('診療所'), false], ['薬局を検索', '#/search?cat=' + encodeURIComponent('薬局'), false], ['厚生労働省「医療情報ネットのオープンデータ」', 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/kenkou_iryou/iryou/newpage_43373.html', true]],
    caution: '病気の診断や治療方法の確定は行いません。急な体調悪化や命の危険がある場合は119番を優先してください。',
  },
  {
    id: 'shogai', title: '障害福祉サービスを使いたい',
    lead: '障害者総合支援法に基づくサービス（居宅介護・生活介護・就労継続支援・共同生活援助など）は、市区町村への申請と支給決定が前提です。全国の事業所はWAM NETの障害福祉サービス事業所検索で探せます。',
    steps: ['お住まいの市区町村の障害福祉担当窓口に相談する', 'WAM NETで名称・所在地・サービス提供地域から事業所を探す', '利用の可否・空き状況は事業所と自治体に確認する'],
    links: [['WAM NET 障害福祉サービス事業所検索', 'https://www.wam.go.jp/sfkohyoout/', true], ['支援分類と窓口ガイド', '#/categories', false]],
    caution: '支給決定や利用資格を本サイトが確定することはありません。',
  },
  {
    id: 'kodomo', title: '子育て・こどものことで相談したい',
    lead: '児童相談所はこどもの健やかな成長について専門的に相談できる機関です。虐待かもと思ったときは児童相談所虐待対応ダイヤル「189」（通話料無料）で近くの児童相談所につながります。一般的な子育て相談は0120-189-783（通話料無料）です。',
    steps: ['緊急性がある場合は189へ電話する', 'お住まいの地域の児童相談所・支所を実データページで探す', '子育て支援の窓口は市区町村の担当課にも相談できる'],
    links: [['児童相談所一覧（実データ）', '#/data', false], ['こども家庭庁「児童相談所虐待対応ダイヤル189について」', 'https://www.cfa.go.jp/policies/jidougyakutai/gyakutai-taiou-dial', true]],
    caution: 'こどもの安全に今すぐ危険がある場合は110番・119番を優先してください。',
  },
  {
    id: 'seikatsu', title: '生活費・仕事・住まいで困っている',
    lead: '生活困窮者自立支援制度では、仕事・住まい・家計などの相談を受け、支援プランを作って支援します。相談窓口（自立相談支援機関）はお住まいの都道府県・市町村に設けられ、相談は無料で秘密は守られます。家族など周りからの相談も受け付けます。',
    steps: ['お住まいの自治体の自立相談支援機関に相談する', '食料支援が必要な場合はフードバンク活動団体を探し、各団体へ直接問い合わせる', '利用可否・在庫は本サイトでは未確認のため、団体へ確認する'],
    links: [['フードバンク一覧（実データ）', '#/data', false], ['政府広報オンライン「暮らしにお困りのかたのための相談窓口」', 'https://www.gov-online.go.jp/useful/article/201504/2.html', true]],
    caution: '給付の受給資格や支援の可否を本サイトが確定・保証することはありません。',
  },
  {
    id: 'dv', title: 'DV・暴力のことで相談したい',
    lead: 'DV相談ナビ「#8008（はれれば）」は全国共通の電話番号で、最寄りの配偶者暴力相談支援センターに自動転送されます（通話料は発信者負担、相談は各機関の受付時間内）。DV相談プラスは24時間受付の電話相談0120-279-889（通話料無料）です。',
    steps: ['命の危険を感じたら110番へ', '相談は#8008、または24時間受付の0120-279-889へ', '安全な場所・安全な端末から相談する'],
    links: [['内閣府男女共同参画局等の相談先一覧（警察庁）', 'https://www.npa.go.jp/hanzaihigai/whitepaper/2025/zenbun/siryo/siryo-9.html', true], ['支援分類と窓口ガイド', '#/categories', false]],
    caution: '本サイトは相談内容を保存しません。ブックマークにも個人を特定できる情報を登録しないでください。',
  },
];

function renderGuide(params: URLSearchParams): void {
  const page = el('section', '');
  page.append(el('h1', '', '困りごとガイド'), notice(),
    el('p', 'notice card', '緊急時：命の危険・急な体調悪化は119番、事件・暴力は110番、こどもの虐待かもと思ったら189（通話料無料）を優先してください。'),
    el('p', '', '状況を選ぶと、公式情報で確認した相談先と探し方の手順を案内します。これは情報案内であり、診断・介護認定の判定・給付受給資格の確定・受け入れ保証は行いません。相談先の確認日：2026年12月20日／確認状態：公式情報で確認。'));
  const chips = el('div', 'row');
  for (const g of GUIDES) {
    const a = el('a', 'chip', g.title);
    a.href = `#/guide?topic=${encodeURIComponent(g.id)}`;
    chips.append(a);
  }
  page.append(chips);
  const selected = GUIDES.find((g) => g.id === params.get('topic'));
  const shown = selected ? [selected] : GUIDES;
  for (const g of shown) {
    const card = el('article', 'card guide-card');
    card.append(el('h2', '', g.title), el('p', '', g.lead));
    const ol = el('ol', 'guide-steps');
    for (const s of g.steps) ol.append(el('li', '', s));
    card.append(ol);
    const actions = el('div', 'row');
    for (const [label, href, external] of g.links) {
      const a = el('a', 'button secondary', label);
      a.href = href;
      if (external) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
      actions.append(a);
    }
    card.append(actions, el('p', 'meta', g.caution));
    page.append(card);
  }
  if (selected) {
    const all = el('a', 'chip', 'すべての困りごとを見る');
    all.href = '#/guide';
    page.append(all);
  }
  root.replaceChildren(page);
}

async function renderSearch(params: URLSearchParams): Promise<void> {
  const page = el('section', '');
  page.append(el('h1', '', '全国支援情報検索'), notice(), el('p', '', '実データを読み込んでいます…'));
  root.replaceChildren(page);
  let meta: Meta; let facilities: Facility[];
  try {
    meta = await loadMeta();
    facilities = await loadFacilities();
  } catch {
    page.append(el('p', '', 'データの読み込みに失敗しました。再読み込みしてください。'));
    return;
  }
  page.replaceChildren(el('h1', '', '全国支援情報検索'), notice(), dataNote(meta));

  const controls = el('div', 'filter-row');
  const keyword = el('input', 'input');
  keyword.placeholder = '施設名・住所・市区町村で検索（スペース区切りで複数条件）';
  keyword.setAttribute('aria-label', 'キーワード検索');
  keyword.value = params.get('q') ?? '';
  const prefSelect = el('select', 'input');
  prefSelect.setAttribute('aria-label', '都道府県で絞り込み');
  const allPref = el('option', '', 'すべての都道府県'); allPref.value = ''; prefSelect.append(allPref);
  for (const p of PREFECTURES) { const o = el('option', '', p); o.value = p; prefSelect.append(o); }
  prefSelect.value = params.get('pref') ?? '';
  const catSelect = el('select', 'input');
  catSelect.setAttribute('aria-label', '分類で絞り込み');
  const allCat = el('option', '', 'すべての分類'); allCat.value = ''; catSelect.append(allCat);
  for (const c of meta.categories) { const o = el('option', '', `${c.name}（全件 ${fmt(c.count)}件）`); o.value = c.name; catSelect.append(o); }
  catSelect.value = params.get('cat') ?? '';
  const sourceSelect = el('select', 'input');
  sourceSelect.setAttribute('aria-label', '医療・介護で絞り込み');
  for (const [v, t] of [['', '医療・介護すべて'], ['0', '医療機関・薬局等'], ['1', '介護サービス事業所']] as const) {
    const o = el('option', '', t); o.value = v; sourceSelect.append(o);
  }
  sourceSelect.value = params.get('src') ?? '';
  const sortSelect = el('select', 'input');
  sortSelect.setAttribute('aria-label', '並び順');
  for (const [v, t] of [['', '並び順：抽出順'], ['name', '並び順：施設名順'], ['pref', '並び順：都道府県・施設名順'], ['cat', '並び順：分類・施設名順']] as const) {
    const o = el('option', '', t); o.value = v; sortSelect.append(o);
  }
  sortSelect.value = params.get('sort') ?? '';
  controls.append(keyword, prefSelect, catSelect, sourceSelect, sortSelect);

  const count = el('p', 'meta');
  count.setAttribute('aria-live', 'polite');
  const list = el('div', 'card-grid');
  const more = el('button', 'button secondary', 'もっと見る');
  more.type = 'button';
  const clear = el('button', 'button secondary', '条件をクリア');
  clear.type = 'button';
  const csvButton = el('button', 'button secondary', '検索結果をCSVで保存');
  csvButton.type = 'button';
  const toolbar = el('div', 'row');
  toolbar.append(clear, csvButton);
  let shown = 60;
  let currentFiltered: Facility[] = [];
  const draw = () => {
    const terms = normalizeText(keyword.value).split(/[\s　]+/).filter(Boolean);
    const filtered = facilities.filter((f) => {
      if (prefSelect.value && f[2] !== prefSelect.value) return false;
      if (catSelect.value && f[1] !== catSelect.value) return false;
      if (sourceSelect.value && String(f[6]) !== sourceSelect.value) return false;
      if (!terms.length) return true;
      const haystack = normalizeText(`${f[0]} ${f[1]} ${f[2]} ${f[3]} ${f[4]}`);
      return terms.every((t) => haystack.includes(t));
    });
    if (sortSelect.value === 'name') filtered.sort((a, b) => a[0].localeCompare(b[0], 'ja'));
    else if (sortSelect.value === 'pref') filtered.sort((a, b) => a[2].localeCompare(b[2], 'ja') || a[0].localeCompare(b[0], 'ja'));
    else if (sortSelect.value === 'cat') filtered.sort((a, b) => a[1].localeCompare(b[1], 'ja') || a[0].localeCompare(b[0], 'ja'));
    currentFiltered = filtered;
    // 検索条件をURLに残し、共有・再読み込みで同じ結果を開けるようにする
    const next = new URLSearchParams();
    if (keyword.value.trim()) next.set('q', keyword.value.trim());
    if (prefSelect.value) next.set('pref', prefSelect.value);
    if (catSelect.value) next.set('cat', catSelect.value);
    if (sourceSelect.value) next.set('src', sourceSelect.value);
    if (sortSelect.value) next.set('sort', sortSelect.value);
    const query = next.toString();
    history.replaceState(null, '', query ? `#/search?${query}` : '#/search');
    count.textContent = `抽出一覧 ${fmt(facilities.length)}件中 ${fmt(filtered.length)}件が該当（${fmt(Math.min(shown, filtered.length))}件を表示中）`;
    list.replaceChildren(...filtered.slice(0, shown).map(facilityCard));
    if (!filtered.length) list.append(el('p', '', '該当する施設がありません。抽出一覧は全件ではないため、見つからない場合は公式ページで確認してください。'));
    more.style.display = filtered.length > shown ? '' : 'none';
    csvButton.disabled = !filtered.length;
  };
  for (const c of [keyword, prefSelect, catSelect, sourceSelect, sortSelect]) {
    c.addEventListener('input', () => { shown = 60; draw(); });
  }
  more.addEventListener('click', () => { shown += 60; draw(); });
  clear.addEventListener('click', () => {
    keyword.value = ''; prefSelect.value = ''; catSelect.value = ''; sourceSelect.value = ''; sortSelect.value = '';
    shown = 60; draw();
  });
  csvButton.addEventListener('click', () => {
    const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
    const lines = [['施設名', '分類', '都道府県', '住所', '補足', '公式URL', '出典', '空き状況・受け入れ可否'].join(',')];
    for (const f of currentFiltered) {
      lines.push([f[0], f[1], f[2], f[3], f[4], f[5],
        f[6] === 0 ? '厚生労働省 医療情報ネットのオープンデータ（2026年6月1日時点）' : '厚生労働省 介護サービス情報公表システムから抽出したデータ（2026年6月末時点）',
        '未確認（公式提供情報がないため掲載していません）'].map(esc).join(','));
    }
    const blob = new Blob(['\ufeff' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'japan-care-network-search.csv';
    a.click();
    URL.revokeObjectURL(a.href);
  });
  draw();
  page.append(controls, toolbar, count, list, more, sourceCards());
  root.replaceChildren(page);
}

async function renderCategories(): Promise<void> {
  const page = el('section', '');
  page.append(el('h1', '', '支援分類一覧'), notice(), el('p', '', '実データを読み込んでいます…'));
  root.replaceChildren(page);
  try {
    const meta = await loadMeta();
    page.replaceChildren(el('h1', '', '支援分類一覧'), notice(), dataNote(meta),
      el('p', '', '件数は公式オープンデータ全件の集計です。分類を選ぶと抽出一覧を検索できます。利用条件や支給決定は自治体等が判断します。AIが利用資格を確定しません。'));
    const grid = el('div', 'card-grid');
    for (const c of meta.categories) {
      const card = el('article', 'card');
      const link = el('a', 'button secondary', 'この分類を検索');
      link.href = `#/search?cat=${encodeURIComponent(c.name)}`;
      card.append(el('h3', '', c.name), el('p', 'stat-value', fmt(c.count)), el('p', 'meta', c.source === 0 ? '医療情報ネット（2026年6月1日時点）全件' : '介護サービス情報公表システム（2026年6月末時点）全件'), link);
      grid.append(card);
    }
    page.append(grid, supportGuideCards());
  } catch {
    page.append(el('p', '', 'データの読み込みに失敗しました。再読み込みしてください。'));
  }
}

function renderBookmarks(): void {
  const page = el('section', '');
  page.append(el('h1', '', 'ブックマーク・相談準備メモ'), notice(),
    el('p', '', 'ブックマークはこのブラウザ内にのみ保存されます。病歴・診断情報・介護記録などの個人情報は登録しないでください。'));
  const key = 'japan-care-network:bookmarks';
  let items = loadBookmarks();
  const bookmarkSearch = el('input', 'input');
  bookmarkSearch.placeholder = 'ブックマークを名称・分類・メモで検索';
  bookmarkSearch.setAttribute('aria-label', 'ブックマークを検索');
  const bookmarkCategory = el('select', 'input');
  bookmarkCategory.setAttribute('aria-label', 'ブックマークを分類で絞り込み');
  const allBookmarkCategories = el('option', '', 'すべての分類'); allBookmarkCategories.value = '';
  bookmarkCategory.append(allBookmarkCategories);
  for (const c of [...new Set([...BOOKMARK_CATEGORIES, ...items.map((i) => i.category)])]) {
    const o = el('option', '', c); o.value = c; bookmarkCategory.append(o);
  }
  const bookmarkCount = el('p', 'meta');
  bookmarkCount.setAttribute('aria-live', 'polite');
  const card = el('div', 'card');
  const draw = () => {
    card.replaceChildren();
    const q = bookmarkSearch.value.trim();
    const shownItems = items.filter((i) => (!q || `${i.title} ${i.category} ${i.note}`.includes(q)) && (!bookmarkCategory.value || i.category === bookmarkCategory.value));
    bookmarkCount.textContent = `保存済み ${fmt(items.length)}件中 ${fmt(shownItems.length)}件を表示中（このブラウザ内にのみ保存）`;
    if (!items.length) card.append(el('p', '', 'ブックマークはまだありません。'));
    else if (!shownItems.length) card.append(el('p', '', '検索に該当するブックマークがありません。'));
    for (const item of shownItems) {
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
  bookmarkSearch.addEventListener('input', draw);
  bookmarkCategory.addEventListener('input', draw);
  const bookmarkTools = el('div', 'row');
  const exportCsv = el('button', 'button secondary', 'ブックマークをCSVで保存');
  exportCsv.type = 'button';
  exportCsv.addEventListener('click', () => {
    const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
    const lines = [['名称', '分類', 'メモ・公式URL'].map(esc).join(','),
      ...items.map((i) => [i.title, i.category, i.note].map(esc).join(','))];
    const blob = new Blob(['\ufeff' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'japan-care-network-bookmarks.csv';
    a.click();
    URL.revokeObjectURL(a.href);
  });
  const printButton = el('button', 'button secondary', '印刷する');
  printButton.type = 'button';
  printButton.addEventListener('click', () => window.print());
  const clearAll = el('button', 'button secondary', 'すべて削除');
  clearAll.type = 'button';
  clearAll.addEventListener('click', () => {
    if (!items.length) return;
    if (!window.confirm(`ブックマーク${items.length}件をすべて削除しますか？この操作は取り消せません。`)) return;
    items = [];
    localStorage.setItem(key, JSON.stringify(items));
    draw();
  });
  bookmarkTools.append(exportCsv, printButton, clearAll);
  draw();
  const form = el('form', 'form');
  const title = el('input', 'input'); title.required = true; title.placeholder = '施設・窓口の名称';
  const category = el('select', 'input');
  for (const c of BOOKMARK_CATEGORIES) { const opt = el('option', '', c); opt.value = c; category.append(opt); }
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
  const bookmarkControls = el('div', 'filter-row');
  bookmarkControls.append(bookmarkSearch, bookmarkCategory);
  page.append(bookmarkControls, bookmarkCount, bookmarkTools, card, form);
  root.replaceChildren(page);
}

async function renderRegions(): Promise<void> {
  const page = el('section', '');
  page.append(el('h1', '', '地域別支援情報'), notice(), el('p', '', '実データを読み込んでいます…'));
  root.replaceChildren(page);
  try {
    const meta = await loadMeta();
    page.replaceChildren(el('h1', '', '地域別支援情報'), notice(), dataNote(meta),
      el('p', '', '都道府県別の件数は公式オープンデータ全件の集計です。統計上の施設数と実際の受け入れ能力を混同しないでください。空き状況・受け入れ可否は未確認です。'));
    const search = el('input', 'input');
    search.placeholder = '都道府県名で検索';
    search.setAttribute('aria-label', '都道府県名で検索');
    const sortSelect = el('select', 'input');
    sortSelect.setAttribute('aria-label', '地域別の並び順');
    for (const [v, t] of [['', '並び順：都道府県順'], ['medical', '並び順：医療機関・薬局等が多い順'], ['care', '並び順：介護事業所が多い順'], ['hospital', '並び順：病院が多い順'], ['tokuyo', '並び順：介護老人福祉施設が多い順'], ['medical-asc', '並び順：医療機関・薬局等が少ない順'], ['care-asc', '並び順：介護事業所が少ない順']] as const) {
      const o = el('option', '', t); o.value = v; sortSelect.append(o);
    }
    const regionCsv = el('button', 'button secondary', '地域別集計を出典付きCSVで保存');
    regionCsv.type = 'button';
    regionCsv.addEventListener('click', () => {
      const esc = (v: string | number) => `"${String(v).replaceAll('"', '""')}"`;
      const lines = [['都道府県', '医療機関・薬局等', '病院', '診療所', '歯科診療所', '薬局', '介護事業所', '介護老人福祉施設', '介護老人保健施設', 'グループホーム', '出典'].map(esc).join(','),
        ...meta.prefectures.map((p) => [p.name, p.medical, p.hospital, p.clinic, p.dental, p.pharmacy, p.care, p.tokuyo, p.roken, p.groupHome,
          '厚生労働省 医療情報ネットのオープンデータ（2026年6月1日時点）／介護サービス情報公表システムから抽出したデータ（2026年6月末時点）'].map(esc).join(','))];
      const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'japan-care-network-regions.csv';
      a.click();
      URL.revokeObjectURL(a.href);
    });
    const regionControls = el('div', 'filter-row');
    regionControls.append(search, sortSelect);
    const wrap = el('div', 'table-wrap');
    const draw = () => {
      const q = search.value.trim();
      const rows = meta.prefectures.filter((p) => !q || p.name.includes(q));
      const sortKey = sortSelect.value;
      if (sortKey === 'medical') rows.sort((a, b) => b.medical - a.medical);
      else if (sortKey === 'care') rows.sort((a, b) => b.care - a.care);
      else if (sortKey === 'hospital') rows.sort((a, b) => b.hospital - a.hospital);
      else if (sortKey === 'tokuyo') rows.sort((a, b) => b.tokuyo - a.tokuyo);
      else if (sortKey === 'medical-asc') rows.sort((a, b) => a.medical - b.medical);
      else if (sortKey === 'care-asc') rows.sort((a, b) => a.care - b.care);
      const table = el('table', 'data-table');
      const head = el('tr', '');
      for (const h of ['都道府県', '医療機関・薬局等', '病院', '診療所', '歯科診療所', '薬局', '介護事業所', '介護老人福祉施設', '介護老人保健施設', 'グループホーム', '検索']) {
        head.append(el('th', '', h));
      }
      const thead = el('thead', ''); thead.append(head); table.append(thead);
      const tbody = el('tbody', '');
      for (const p of rows) {
        const tr = el('tr', '');
        tr.append(el('td', '', p.name));
        for (const v of [p.medical, p.hospital, p.clinic, p.dental, p.pharmacy, p.care, p.tokuyo, p.roken, p.groupHome]) {
          tr.append(el('td', 'num', fmt(v)));
        }
        const td = el('td', '');
        const link = el('a', 'chip', '施設を見る');
        link.href = `#/search?pref=${encodeURIComponent(p.name)}`;
        td.append(link); tr.append(td);
        tbody.append(tr);
      }
      if (!rows.length) {
        const tr = el('tr', ''); const td = el('td', '', '該当する都道府県がありません。'); td.colSpan = 11; tr.append(td); tbody.append(tr);
      }
      table.append(tbody);
      const tfoot = el('tfoot', '');
      const totalRow = el('tr', '');
      totalRow.append(el('td', '', '全国合計（47都道府県）'));
      const sums = [meta.prefectures.reduce((a, p) => a + p.medical, 0), meta.prefectures.reduce((a, p) => a + p.hospital, 0),
        meta.prefectures.reduce((a, p) => a + p.clinic, 0), meta.prefectures.reduce((a, p) => a + p.dental, 0),
        meta.prefectures.reduce((a, p) => a + p.pharmacy, 0), meta.prefectures.reduce((a, p) => a + p.care, 0),
        meta.prefectures.reduce((a, p) => a + p.tokuyo, 0), meta.prefectures.reduce((a, p) => a + p.roken, 0),
        meta.prefectures.reduce((a, p) => a + p.groupHome, 0)];
      for (const v of sums) totalRow.append(el('td', 'num', fmt(v)));
      totalRow.append(el('td', '', ''));
      tfoot.append(totalRow);
      table.append(tfoot);
      wrap.replaceChildren(table);
    };
    search.addEventListener('input', draw);
    sortSelect.addEventListener('input', draw);
    draw();
    page.append(regionControls, regionCsv, wrap,
      el('p', 'meta', '件数が多い・少ないことは、人口規模の違いを調整していないため、支援の充実度や受け入れ可否を示すものではありません。'));
  } catch {
    page.append(el('p', '', 'データの読み込みに失敗しました。再読み込みしてください。'));
  }
}

interface StatsMeta { source: string; license: string; retrievedAt: string; note: string; indicators: Array<{ indicator: string; code: string; unit: string; years: number[] }>; parts: string[]; total: number }
type StatRow = [string, string, number, number, string];
interface SupportData { retrievedAt: string; foodbank: { source: string; note: string; total: number; rows: string[][] }; jisou: { source: string; note: string; total: number; rows: string[][] } }

async function renderData(): Promise<void> {
  const page = el('section', '');
  page.append(el('h1', '', '実データ（医療・福祉統計／フードバンク／児童相談所）'), notice(), el('p', '', '実データを読み込んでいます…'));
  root.replaceChildren(page);
  try {
    const [statsMeta, support] = await Promise.all([
      fetch('data/statistics.json').then((r) => { if (!r.ok) throw new Error(); return r.json() as Promise<StatsMeta>; }),
      fetch('data/support.json').then((r) => { if (!r.ok) throw new Error(); return r.json() as Promise<SupportData>; }),
    ]);
    const parts = await Promise.all(statsMeta.parts.map(async (p) => {
      const r = await fetch(`data/${p}`); if (!r.ok) throw new Error();
      return ((await r.json()) as { rows: StatRow[] }).rows;
    }));
    const rows = parts.flat();
    page.replaceChildren(el('h1', '', '実データ（医療・福祉統計／フードバンク／児童相談所）'), notice(),
      el('p', 'meta', `出典：${statsMeta.source}（${statsMeta.license}、${statsMeta.retrievedAt}取得）。${statsMeta.note}`),
      el('p', '', `医療・福祉統計 ${statsMeta.indicators.length}指標・${fmt(statsMeta.total)}件（都道府県別・年次値）。指標と都道府県を選ぶと推移を表示します。統計上の数値であり、施設の空き状況・受け入れ可否を示すものではありません。`));
    const controls = el('div', 'filter-row');
    const indSelect = el('select', 'input'); indSelect.setAttribute('aria-label', '指標で絞り込み');
    for (const i of statsMeta.indicators) { const o = el('option', '', `${i.indicator}（${i.unit}、${i.years[0]}〜${i.years[1]}年）`); o.value = i.indicator; indSelect.append(o); }
    const prefSelect = el('select', 'input'); prefSelect.setAttribute('aria-label', '都道府県で絞り込み');
    for (const p of PREFECTURES) { const o = el('option', '', p); o.value = p; prefSelect.append(o); }
    controls.append(indSelect, prefSelect);
    const summary = el('div', 'card-grid');
    const chart = el('div', 'card chart-card');
    const wrap = el('div', 'table-wrap');
    const ranking = el('div', 'table-wrap');
    const csvBtn = el('button', 'button secondary', '表示中の統計を出典付きCSVで保存');
    csvBtn.type = 'button';
    csvBtn.addEventListener('click', () => {
      const sel = rows.filter((r) => r[1] === indSelect.value && r[0] === prefSelect.value).sort((a, b) => a[2] - b[2]);
      const esc = (v: string | number) => `"${String(v).replaceAll('"', '""')}"`;
      const lines = [['都道府県', '指標', '年', '値', '単位', '出典', '取得日'].map(esc).join(','),
        ...sel.map((r) => [r[0], r[1], r[2], r[3], r[4], statsMeta.source, statsMeta.retrievedAt].map(esc).join(','))];
      const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
      const a = el('a', '');
      a.href = URL.createObjectURL(blob);
      a.download = `care-statistics-${prefSelect.value}-${indSelect.value}.csv`;
      a.click();
      URL.revokeObjectURL(a.href);
    });
    const drawStats = () => {
      const sel = rows.filter((r) => r[1] === indSelect.value && r[0] === prefSelect.value).sort((a, b) => a[2] - b[2]);
      summary.replaceChildren();
      chart.replaceChildren();
      if (sel.length) {
        const first = sel[0]!; const latest = sel[sel.length - 1]!;
        const prev = sel.length > 1 ? sel[sel.length - 2]! : null;
        const diff = (v: number) => `${v > 0 ? '+' : ''}${fmt(v)}`;
        const cards: Array<[string, string]> = [
          [`${fmt(latest[3])}${latest[4]}`, `${latest[0]}・${latest[1]}（最新 ${latest[2]}年）`],
          [prev ? `${diff(latest[3] - prev[3])}${latest[4]}` : 'データなし', prev ? `前回公表値（${prev[2]}年）との差` : '前回公表値との差'],
          [`${diff(latest[3] - first[3])}${latest[4]}`, `${first[2]}年から${latest[2]}年までの変化`],
        ];
        for (const [value, label] of cards) {
          const card = el('article', 'card stat-card');
          card.append(el('p', 'stat-value', value), el('p', 'stat-label', label));
          summary.append(card);
        }
        chart.append(el('h3', '', `${latest[0]} ${latest[1]}の推移（${first[2]}〜${latest[2]}年）`));
        const max = Math.max(...sel.map((r) => r[3]), 1);
        for (const r of sel) {
          const row = el('div', 'chart-row');
          const barWrap = el('div', 'chart-bar-wrap');
          const bar = el('div', 'chart-bar');
          bar.style.width = `${Math.max(1, Math.round((r[3] / max) * 100))}%`;
          bar.title = `${r[2]}年：${fmt(r[3])}${r[4]}`;
          barWrap.append(bar);
          row.append(el('span', 'chart-year', `${r[2]}年`), barWrap, el('span', 'chart-value', `${fmt(r[3])}${r[4]}`));
          chart.append(row);
        }
        chart.append(el('p', 'meta', '公表値がある年だけを表示しています。値がない年は0とは扱いません。'));
      }
      const table = el('table', 'data-table');
      const head = el('tr', ''); for (const h of ['都道府県', '指標', '年', '値', '単位']) head.append(el('th', '', h));
      const thead = el('thead', ''); thead.append(head); table.append(thead);
      const tbody = el('tbody', '');
      for (const r of sel) { const tr = el('tr', ''); tr.append(el('td', '', r[0]), el('td', '', r[1]), el('td', 'num', String(r[2])), el('td', 'num', fmt(r[3])), el('td', '', r[4])); tbody.append(tr); }
      if (!sel.length) { const tr = el('tr', ''); const td = el('td', '', 'この組み合わせの公表値はありません（データなし）。'); td.colSpan = 5; tr.append(td); tbody.append(tr); }
      table.append(tbody); wrap.replaceChildren(table);
      // 選択指標の最新公表年における47都道府県ランキング（公表値がある県のみ）
      const indRows = rows.filter((r) => r[1] === indSelect.value);
      const latestYear = indRows.length ? Math.max(...indRows.map((r) => r[2])) : 0;
      const ranked = indRows.filter((r) => r[2] === latestYear).sort((a, b) => b[3] - a[3]);
      const rTable = el('table', 'data-table');
      const rHead = el('tr', ''); for (const h of ['順位', '都道府県', `${indSelect.value}（${latestYear}年）`, '単位']) rHead.append(el('th', '', h));
      const rThead = el('thead', ''); rThead.append(rHead); rTable.append(rThead);
      const rBody = el('tbody', '');
      ranked.forEach((r, i) => {
        const tr = el('tr', '');
        tr.append(el('td', 'num', String(i + 1)), el('td', '', r[0] + (r[0] === prefSelect.value ? '（選択中）' : '')), el('td', 'num', fmt(r[3])), el('td', '', r[4]));
        rBody.append(tr);
      });
      if (!ranked.length) { const tr = el('tr', ''); const td = el('td', '', '公表値はありません（データなし）。'); td.colSpan = 4; tr.append(td); rBody.append(tr); }
      rTable.append(rBody);
      ranking.replaceChildren(el('h3', '', `都道府県ランキング（${indSelect.value}・最新公表年 ${latestYear}年）`),
        el('p', 'meta', '公式統計の公表値による順位です。人口規模の違いを調整していないため、支援の充実度や受け入れ可否を示すものではありません。'), rTable);
    };
    indSelect.addEventListener('input', drawStats); prefSelect.addEventListener('input', drawStats); drawStats();
    page.append(controls, summary, chart, csvBtn, wrap, ranking);

    const listSection = (title: string, meta: { source: string; note: string; total: number }, items: string[][], card: (r: string[]) => HTMLElement) => {
      const sec = el('section', '');
      sec.append(el('h2', '', `${title}（${fmt(meta.total)}件）`),
        el('p', 'meta', `出典：${meta.source}／取得日：${support.retrievedAt}／利用条件：公共データ利用規約（第1.0版）（PDL1.0）に基づき出典を表示`),
        el('p', '', meta.note));
      const search = el('input', 'input'); search.placeholder = '名称・住所・都道府県で検索'; search.setAttribute('aria-label', `${title}を検索`);
      const prefFilter = el('select', 'input'); prefFilter.setAttribute('aria-label', `${title}を都道府県で絞り込み`);
      const allPrefs = el('option', '', 'すべての都道府県'); allPrefs.value = '__all__'; prefFilter.append(allPrefs);
      const prefCounts = new Map<string, number>();
      for (const r of items) prefCounts.set(r[1] ?? '', (prefCounts.get(r[1] ?? '') ?? 0) + 1);
      for (const pref of PREFECTURES) {
        if (!prefCounts.has(pref)) continue;
        const o = el('option', '', `${pref}（${fmt(prefCounts.get(pref) ?? 0)}件）`); o.value = pref; prefFilter.append(o);
      }
      if (prefCounts.has('')) { const o = el('option', '', `都道府県未掲載（${fmt(prefCounts.get('') ?? 0)}件）`); o.value = ''; prefFilter.append(o); }
      const csvListBtn = el('button', 'button secondary', '表示条件の全件を出典付きCSVで保存'); csvListBtn.type = 'button';
      let currentFiltered: string[][] = [];
      csvListBtn.addEventListener('click', () => {
        const esc = (v: string) => `"${v.replaceAll('"', '""')}"`;
        const lines = [['名称', '都道府県', '所在地', '電話・補足', '公式URL・補足', '補足2', '補足3', '出典', '取得日'].map(esc).join(','),
          ...currentFiltered.map((r) => [...r, meta.source, support.retrievedAt].map(esc).join(','))];
        const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
        const a = el('a', ''); a.href = URL.createObjectURL(blob);
        a.download = `japan-care-network-${title}.csv`; a.click(); URL.revokeObjectURL(a.href);
      });
      const count = el('p', 'meta'); count.setAttribute('aria-live', 'polite'); const grid = el('div', 'card-grid');
      const more = el('button', 'button secondary', 'もっと見る'); more.type = 'button';
      let shown = 60;
      const draw = () => {
        const q = search.value.trim();
        const filtered = items.filter((r) => (!q || r.join(' ').includes(q)) && (prefFilter.value === '__all__' || (r[1] ?? '') === prefFilter.value));
        currentFiltered = filtered;
        csvListBtn.disabled = !filtered.length;
        count.textContent = `${fmt(filtered.length)}件が該当（${fmt(Math.min(shown, filtered.length))}件を表示中）`;
        grid.replaceChildren(...filtered.slice(0, shown).map(card));
        if (!filtered.length) grid.append(el('p', '', '該当する項目がありません。'));
        more.style.display = filtered.length > shown ? '' : 'none';
      };
      search.addEventListener('input', () => { shown = 60; draw(); });
      prefFilter.addEventListener('input', () => { shown = 60; draw(); });
      more.addEventListener('click', () => { shown += 60; draw(); });
      const listControls = el('div', 'filter-row'); listControls.append(search, prefFilter);
      draw(); sec.append(listControls, csvListBtn, count, grid, more);
      return sec;
    };
    page.append(listSection('フードバンク活動団体', support.foodbank, support.foodbank.rows, (r) => {
      const c = el('article', 'card');
      c.append(el('h3', '', r[0]), el('p', 'meta', `フードバンク／${r[1] || '都道府県は所在地の原文で確認'}`),
        el('p', '', r[2] || '所在地：データなし'));
      if (r[3]) c.append(el('p', '', `電話：${r[3]}`));
      c.append(el('p', 'meta', `食品取扱量（令和6年度）：${r[5] ? `${r[5]}トン` : '未掲載'}／冷蔵・冷凍設備：${r[6] || '未掲載'}／利用可否・在庫：未確認（公式提供情報がないため掲載していません）`));
      if (r[4]) { const a = el('a', 'button secondary', '団体の公式ページ'); a.href = r[4]; a.target = '_blank'; a.rel = 'noopener noreferrer'; c.append(a); }
      return c;
    }));
    page.append(listSection('児童相談所・支所等', support.jisou, support.jisou.rows, (r) => {
      const c = el('article', 'card');
      c.append(el('h3', '', r[0]), el('p', 'meta', `児童相談所／${r[1]}／${r[4]}`), el('p', '', r[2]));
      if (r[3]) c.append(el('p', '', `電話：${r[3]}`));
      return c;
    }));
  } catch {
    page.append(el('p', '', 'データの読み込みに失敗しました。再読み込みしてください。'));
  }
}

function renderSources(): void {
  const page = el('section', '');
  page.append(el('h1', '', 'データソース・更新状況'), notice(),
    el('p', '', '利用条件を確認できる公式オープンデータだけを取り込んでいます。無断スクレイピングやアクセス制限の回避は行いません。利用条件が未確認のデータは取り込まず、公式リンクに留めます。'),
    el('h2', '', '掲載データの出典・取得日・対象期間・利用条件'),
    el('p', '', '1）医療機関・薬局等：出典「厚生労働省 医療情報ネットのオープンデータ」（2026年6月1日時点、2026年12月20日取得）。厚生労働省ホームページの利用規約（公共データ利用規約／CC BY 4.0互換）の条件の下、出典を表示して利用しています。本サイトは同データを加工して作成したもので、国が作成したものではありません。'),
    el('p', '', '2）介護サービス事業所：出典「厚生労働省 介護サービスの情報公表システム オープンデータ」（2026年6月末時点・2026年7月9日出力、2026年12月20日取得）。介護サービス情報公表システムから抽出したデータであることを表示し、厚生労働省ホームページの利用規約の条件の下で、加工して利用しています。'),
    el('p', '', '詳細一覧は全件ではなく、都道府県・分類ごとに住所順で均等に抽出した一部です。全件の件数は分類・地域別の集計表に掲載しています。施設の現在の営業状況・空き状況・受け入れ可否は未確認です。利用前に公式ページ・施設へ確認してください。'),
    el('p', '', '3）医療・介護・福祉統計28指標：出典「総務省統計局 統計ダッシュボード」（2026年12月21日再取得・拡充）。定員数は公式統計の定員であり、現在の空き状況・受け入れ可否を示すものではありません。公共データ利用規約（第1.0版）（PDL1.0）の条件の下、出典を表示して利用しています。統計ダッシュボードを加工して作成したもので、サービスの内容は総務省統計局によって保証されたものではありません。'),
    el('p', '', '4）フードバンク：出典「農林水産省 フードバンクオープンリスト」（令和8年11月時点、2026年12月20日取得）。公共データ利用規約（第1.0版）（PDL1.0）に基づき出典を表示して利用しています。利用可否・在庫は公式提供情報がないため掲載していません。'),
    el('p', '', '5）児童相談所：出典「こども家庭庁 全国児童相談所一覧」（令和8年4月1日現在、2026年12月20日取得）。公共データ利用規約（第1.0版）（PDL1.0）に基づき出典を表示して利用しています。'),
    el('p', '', '障害福祉サービス・地域包括支援センター・児童相談所・生活困窮者支援・DV相談窓口・フードバンクについては、公式ページで確認した案内を支援分類ページの「その他の支援窓口ガイド」に掲載しています（確認日：2026年12月20日、確認状態：公式情報で確認）。事業所・窓口の一覧データそのものは各公式システムで確認してください。'),
    sourceCards());
  root.replaceChildren(page);
}

function renderAbout(): void {
  const page = el('section', '');
  page.append(el('h1', '', '運用方針'),
    el('p', 'lead', '開発・運用は完全無料です。有料API・従量課金・自動アップグレード・自動チャージ・クレジットカード登録が必要な構成は採用しません。無料運用を確認できない機能は実装しません。'),
    el('p', '', 'AIは病気の診断、治療方法の確定、薬の服用指示、介護認定の判定、給付受給資格の確定、施設の受け入れ保証を行いません。緊急時は119などの公的な緊急窓口への連絡を優先してください。'),
    el('p', '', '個人の医療記録や介護記録を保存する機能は設けません。病歴・診断情報・検査結果・処方情報・保険証情報などは収集しません。'),
    el('p', '', '掲載データは公式オープンデータの時点情報です。公式情報で確認できた内容だけを掲載し、確認できない項目（空き状況・受け入れ可否など）は理由とともにその旨を表示します。数値を捏造しません。'));
  root.replaceChildren(page);
}

function route(): void {
  const hash = location.hash || '#/';
  const [path = '#/', query] = hash.split('?');
  const params = new URLSearchParams(query ?? '');
  if (path.startsWith('#/guide')) renderGuide(params);
  else if (path.startsWith('#/search')) void renderSearch(params);
  else if (path.startsWith('#/categories')) void renderCategories();
  else if (path.startsWith('#/bookmarks')) renderBookmarks();
  else if (path.startsWith('#/regions')) void renderRegions();
  else if (path.startsWith('#/data')) void renderData();
  else if (path.startsWith('#/sources')) renderSources();
  else if (path.startsWith('#/about')) renderAbout();
  else void renderHome();
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', route);
route();
