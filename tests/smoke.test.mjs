import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
const main = readFileSync(new URL('../src/main.ts', import.meta.url), 'utf8');
test('空き状況の未確認表示と公式確認済みガイドがある', () => {
  assert.match(main, /空き状況・受け入れ可否は公式提供情報がないため未確認/);
  assert.match(main, /確認状態：公式情報で確認/);
  assert.doesNotMatch(main, /未取得/);
});
test('公的情報源リンクがある', () => {
  assert.match(main, /mhlw\.go\.jp/);
  assert.match(main, /cfa\.go\.jp/);
});
test('公開サイトにGit情報がない', () => {
  assert.doesNotMatch(main, /github/i);
});
test('実データ（metaと施設一覧）が組み込まれている', () => {
  const meta = JSON.parse(readFileSync(new URL('../public/data/meta.json', import.meta.url), 'utf8'));
  assert.ok(meta.medicalTotal > 200000);
  assert.ok(meta.careTotal > 200000);
  assert.ok(meta.recordCount >= 10000);
  assert.equal(meta.prefectures.length, 47);
  assert.equal(meta.categories.length, 40);
  let total = 0;
  for (let i = 0; i < meta.chunks; i++) {
    const path = new URL(`../public/data/facilities-${i}.json`, import.meta.url);
    assert.ok(existsSync(path));
    total += JSON.parse(readFileSync(path, 'utf8')).length;
  }
  assert.equal(total, meta.recordCount);
  assert.match(main, /data\/meta\.json/);
  assert.match(main, /介護サービス情報公表システムから抽出したデータ/);
});
test('追加実データ（統計・フードバンク・児童相談所）が組み込まれている', () => {
  const stats = JSON.parse(readFileSync(new URL('../public/data/statistics.json', import.meta.url), 'utf8'));
  assert.equal(stats.indicators.length, 28);
  assert.ok(stats.total >= 17000);
  assert.equal(stats.retrievedAt, '2026-12-21');
  assert.ok(stats.indicators.some((i) => i.indicator === '介護老人福祉施設数'));
  assert.ok(stats.indicators.some((i) => i.indicator === '保育所等利用待機児童数'));
  let total = 0;
  for (const p of stats.parts) total += JSON.parse(readFileSync(new URL(`../public/data/${p}`, import.meta.url), 'utf8')).rows.length;
  assert.equal(total, stats.total);
  const support = JSON.parse(readFileSync(new URL('../public/data/support.json', import.meta.url), 'utf8'));
  assert.ok(support.foodbank.total >= 300);
  assert.ok(support.jisou.total >= 240);
  assert.match(main, /data\/statistics\.json/);
  assert.match(main, /フードバンクオープンリスト/);
  assert.match(main, /全国児童相談所一覧/);
});
test('困りごとガイドと検索強化・統計グラフがある', () => {
  assert.match(main, /困りごとガイド/);
  assert.match(main, /#\/guide/);
  assert.match(main, /児童相談所虐待対応ダイヤル「189」/);
  assert.match(main, /診断・介護認定の判定・給付受給資格の確定・受け入れ保証は行いません/);
  assert.match(main, /normalizeText/);
  assert.match(main, /検索結果をCSVで保存/);
  assert.match(main, /ブックマーク済み/);
  assert.match(main, /chart-bar/);
  assert.match(main, /前回公表値/);
  assert.match(main, /都道府県ランキング/);
  assert.match(main, /表示中の統計を出典付きCSVで保存/);
  assert.match(main, /28指標/);
});
test('文字サイズ切替・地図リンク・ブックマーク書き出し・地域別並び替えがある', () => {
  assert.match(main, /文字の大きさ/);
  assert.match(main, /data-font-size-button/);
  assert.match(main, /本文へ移動/);
  assert.match(main, /地図で見る/);
  assert.match(main, /住所をコピー/);
  assert.match(main, /ブックマークをCSVで保存/);
  assert.match(main, /地域別集計を出典付きCSVで保存/);
  assert.match(main, /全国合計（47都道府県）/);
  assert.match(main, /aria-live/);
});
test('緊急ダイヤル早見表・実データ都道府県絞り込み・ブックマーク分類絞り込みがある', () => {
  assert.match(main, /緊急・相談ダイヤル早見表/);
  assert.match(main, /0120-279-889/);
  assert.match(main, /tel:/);
  assert.match(main, /を都道府県で絞り込み/);
  assert.match(main, /表示条件の全件を出典付きCSVで保存/);
  assert.match(main, /ブックマークを分類で絞り込み/);
});
