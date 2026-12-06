// Run after npm run build: node --test tests/lesson-rights.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const cases = [
  ['kokugo2/kaeru-no-eraso', '著作権保護期間中', 'ライセンス未確認'],
  ['kotoko3/maruyama-masao-chokokka', '著作権保護期間中', 'CC BY 4.0'],
  ['kotoko3/kobayashi-mujou-toiu-koto', '著作権保護期間中', 'CC BY 4.0'],
  ['kokugo3/tebukuro-wo-kaini', 'パブリックドメイン', 'CC BY 4.0'],
  ['kotokoeigo1/sentence-patterns', 'CC BY-SA 4.0', 'CC BY-SA 4.0'],
];

for (const [lesson, original, editorial] of cases) {
  test(`consistent rights notice: ${lesson}`, () => {
    for (const view of ['library', 'reader', 'lesson-plan', 'worksheet']) {
      const path = `dist/${view}/${lesson}/index.html`;
      const html = readFileSync(path, 'utf8');
      const notice = html.match(/<span class="lesson-rights"[^>]*>([\s\S]*?)<\/span>\s*<\/span>/)?.[1];
      assert.ok(notice, path);
      const plain = notice.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ');
      assert.ok(plain.includes(`原典： ${original} ／ ひらく独自の編集・解説： ${editorial}`), `${path}: ${plain}`);
      assert.match(plain, /第三者の著作物・引用部分を除く/);
      if (view !== 'worksheet' && lesson.includes('maruyama')) {
        assert.doesNotMatch(html, /『世界』創刊号/);
      }
    }
  });
}

test('API does not override per-lesson rights', () => {
  const api = JSON.parse(readFileSync('dist/api/lessons.json', 'utf8'));
  assert.doesNotMatch(api.license, /Public Domain/);
  const statuses = new Map(api.lessons.map((lesson) => [lesson.id, lesson.license_original]));
  assert.equal(statuses.get('kaeru-no-eraso'), 'AllRightsReserved');
  assert.equal(api.lessons.find((lesson) => lesson.id === 'kaeru-no-eraso')?.license_editorial, 'Unknown');
  assert.equal(statuses.get('maruyama-masao-chokokka'), 'AllRightsReserved');
  assert.equal(statuses.get('tebukuro-wo-kaini'), 'PublicDomain');
  assert.equal(statuses.get('sentence-patterns'), 'CC-BY-SA-4.0');
});
