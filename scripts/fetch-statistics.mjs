/**
 * 総務省統計局「統計ダッシュボード」WebAPIから医療・介護・福祉関連指標
 * （都道府県別・年次、2005年以降）を取得し public/data/statistics*.json を更新する。
 * 利用条件: 公共データ利用規約（第1.0版）（PDL1.0）。出典表示のうえ利用。
 * 実行: node scripts/fetch-statistics.mjs
 * 値がない年・地域は掲載しない（0とは扱わない）。
 */
import { readFile, writeFile } from 'node:fs/promises';

const API = 'https://dashboard.e-stat.go.jp/api/1.0/Json';
const MIN_YEAR = 2005;
const PREFECTURES = ['北海道','青森県','岩手県','宮城県','秋田県','山形県','福島県','茨城県','栃木県','群馬県','埼玉県','千葉県','東京都','神奈川県','新潟県','富山県','石川県','福井県','山梨県','長野県','岐阜県','静岡県','愛知県','三重県','滋賀県','京都府','大阪府','兵庫県','奈良県','和歌山県','鳥取県','島根県','岡山県','広島県','山口県','徳島県','香川県','愛媛県','高知県','福岡県','佐賀県','長崎県','熊本県','大分県','宮崎県','鹿児島県','沖縄県'];
const prefByCode = new Map(PREFECTURES.map((p, i) => [`${String(i + 1).padStart(2, '0')}000`, p]));

// 系列コードは getIndicatorInfo 検索で実在を確認（2026-12-21確認）
const WANTED = [
  ['1505040000000010000', '医師数', '人'],
  ['1505040000000110010', '医療施設に従事する医師数（人口10万人当たり）', '人'],
  ['1504010001000010010', '看護師数', '人'],
  ['1504010013000010010', '准看護師数', '人'],
  ['1505050000000010000', '歯科医師数', '人'],
  ['1505060000000010000', '薬剤師数', '人'],
  ['1505020000000010000', '病院数', '施設'],
  ['1505030000000010000', '病院病床数', '床'],
  ['1505030002000010010', '一般病床数', '床'],
  ['1503010100000010080', '訪問看護ステーション数', '事業所'],
  ['1503010400000010080', '訪問看護ステーション利用者数', '人'],
  ['1503040100000010031', '介護老人福祉施設数', '施設'],
  ['1503040200000010031', '介護老人福祉施設定員数', '人'],
  ['1503010100000010011', '介護老人保健施設数', '施設'],
  ['1503010200000010011', '介護老人保健施設定員数', '人'],
  ['1503040100000010080', '訪問介護事業所数', '事業所'],
  ['1503040100000010100', '通所介護事業所数', '事業所'],
  ['1503040100000010120', '居宅介護支援事業所数', '事業所'],
  ['1503040100000010011', '老人福祉施設数', '施設'],
  ['1503040100000010161', '有料老人ホーム数', '施設'],
  ['1503060101000010011', '保育所等数（社会福祉施設等調査）', '施設'],
  ['1503060701000010010', '保育所等利用待機児童数', '人'],
  ['1503060100000010192', '児童福祉施設等数', '施設'],
  ['1501010101000010010', '生活保護被保護実世帯数', '世帯'],
  ['1501010102000010040', '生活保護被保護実世帯数（高齢者世帯）', '世帯'],
  ['1501010201010010020', '生活保護被保護高齢者数（65歳以上）', '人'],
  ['0203010000000010000', '出生数', '人'],
  ['0203020010000010030', '死亡数（65歳以上）', '人'],
];

const asArray = (v) => (v == null ? [] : Array.isArray(v) ? v : [v]);
const pick = (o, n) => {
  if (!o || typeof o !== 'object') return undefined;
  const t = n.toLowerCase();
  const k = Object.keys(o).find((key) => key.replace(/^@/, '').toLowerCase() === t);
  return k === undefined ? undefined : o[k];
};

// 再取得できない指標は既存収録分を保持する（捏造・削除をしない）
const oldMeta = JSON.parse(await readFile(new URL('../public/data/statistics.json', import.meta.url), 'utf8'));
const oldRows = [];
for (const p of oldMeta.parts) oldRows.push(...JSON.parse(await readFile(new URL(`../public/data/${p}`, import.meta.url), 'utf8')).rows);

const rows = [];
const indicators = [];
for (const [code, name, unit] of WANTED) {
  const url = new URL(`${API}/getData`);
  for (const [k, v] of Object.entries({ Lang: 'JP', IndicatorCode: code, Cycle: '3', RegionalRank: '3', IsSeasonalAdjustment: '1', MetaGetFlg: 'Y' })) url.searchParams.set(k, v);
  const res = await fetch(url, { signal: AbortSignal.timeout(60000) });
  const json = res.ok ? await res.json() : null;
  const root = json?.GET_STATS;
  if (!res.ok || String(pick(root?.RESULT, 'status')) !== '0') {
    const kept = oldRows.filter((r) => r[1] === name);
    if (!kept.length) throw new Error(`${name}: HTTP ${res.status} / API status ${pick(root?.RESULT, 'status')}（既存分もなし）`);
    rows.push(...kept);
    const ys = kept.map((r) => r[2]);
    indicators.push({ indicator: name, code, unit, years: [Math.min(...ys), Math.max(...ys)] });
    console.log(name, '再取得できず既存分を保持', kept.length, '件');
    continue;
  }
  const years = [];
  let count = 0;
  for (const row of asArray(root.STATISTICAL_DATA?.DATA_INF?.DATA_OBJ)) {
    const v = row.VALUE;
    const pref = prefByCode.get(String(pick(v, 'regionCode')));
    const m = /^(\d{4})CY00$/.exec(String(pick(v, 'time')));
    if (!pref || !m || String(pick(v, 'indicator')) !== code) continue;
    const year = Number(m[1]);
    if (year < MIN_YEAR) continue;
    const num = Number(String(v.$ ?? '').replaceAll(',', '').trim());
    if (!Number.isFinite(num)) continue;
    rows.push([pref, name, year, num, unit]);
    years.push(year);
    count += 1;
  }
  if (!count) throw new Error(`${name}: データ0件`);
  indicators.push({ indicator: name, code, unit, years: [Math.min(...years), Math.max(...years)] });
  console.log(name, count, '件', Math.min(...years), '-', Math.max(...years));
}

rows.sort((a, b) => a[1].localeCompare(b[1], 'ja') || a[0].localeCompare(b[0], 'ja') || a[2] - b[2]);
const parts = [];
let chunk = [];
let size = 2;
for (const row of rows) {
  const s = Buffer.byteLength(JSON.stringify(row)) + 1;
  if (size + s > 170000 && chunk.length) { parts.push(chunk); chunk = []; size = 2; }
  chunk.push(row); size += s;
}
if (chunk.length) parts.push(chunk);

const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Tokyo' });
const partNames = parts.map((_, i) => `statistics-${i + 1}.json`);
for (let i = 0; i < parts.length; i++) {
  await writeFile(new URL(`../public/data/${partNames[i]}`, import.meta.url), JSON.stringify({ rows: parts[i] }));
}
await writeFile(new URL('../public/data/statistics.json', import.meta.url), JSON.stringify({
  source: '総務省統計局 統計ダッシュボード',
  sourceUrl: 'https://dashboard.e-stat.go.jp/',
  license: '公共データ利用規約（第1.0版）（PDL1.0）',
  retrievedAt: today,
  note: '統計ダッシュボードを加工して作成。サービスの内容は総務省統計局によって保証されたものではありません。値がない年・地域は掲載していません（0とは扱いません）。2005年以降の都道府県別年次値を収録。定員数は公式統計の定員であり、現在の空き状況・受け入れ可否を示すものではありません。',
  indicators,
  parts: partNames,
  total: rows.length,
}));
console.log(`合計 ${indicators.length}指標・${rows.length}件 / ${parts.length}分割 / 取得日 ${today}`);
