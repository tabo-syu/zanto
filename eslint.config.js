const js = require('@eslint/js');
const globals = require('globals');

// test/browser.js と tools/audio_test.html がページに置く関数
const page = Object.fromEntries(
  ['advance', 'pad', 'hashOf', 'takePicture', 'takeRecord', 'render'].map((n) => [n, 'readonly']),
);

module.exports = [
  { ignores: ['shots/**'] },
  js.configs.recommended,
  {
    files: ['**/*.js'],
    languageOptions: { sourceType: 'script', ecmaVersion: 2024 },
    rules: {
      'no-unused-vars': ['error', { args: 'none', caughtErrors: 'none' }],
      eqeqeq: 'error',
      'prefer-const': ['error', { destructuring: 'all' }],
      'no-empty': ['error', { allowEmptyCatch: true }],
    },
  },
  {
    // ゲーム本体: ブラウザで読む普通のスクリプト。共通の入れ物は Z だけ
    files: ['js/**/*.js'],
    languageOptions: { globals: { ...globals.browser, Z: 'readonly', module: 'readonly' } },
  },
  {
    // 1 つの関数に役割を詰め込みすぎないための上限。絵・音・地形は、部品を順に並べるだけの長い関数なので外す
    files: ['js/**/*.js'],
    ignores: ['js/art_*.js', 'js/audio.js', 'js/folk.js', 'js/level*.js', 'js/mesh.js'],
    rules: { complexity: ['error', 50] },
  },
  {
    // 描画と画面の表示は、ルールの状態 G を読むだけ。描くための値は、view.js の own() か V / UI に置く
    // （G の中の物を別の名前で書き換えることまでは見つけられない。それは test/screens.js が実行して確かめる）
    files: ['js/view.js', 'js/memory.js', 'js/ui.js'],
    rules: {
      'no-restricted-syntax': [
        'error',
        ...['AssignmentExpression[left.type="MemberExpression"] > .left', 'UpdateExpression > .argument'].flatMap(
          (at) =>
            ['', ' MemberExpression'].map((deep) => ({
              selector: `${at}${deep}[object.name="G"]`,
              message: '描画と画面の表示から、G を書き換えない',
            })),
        ),
      ],
    },
  },
  { files: ['js/core.js'], rules: { 'no-redeclare': 'off' } }, // Z を作る場所
  {
    files: ['test/**/*.js', 'tools/**/*.js', 'eslint.config.js'],
    languageOptions: {
      globals: { ...globals.node, ...globals.browser, Z: 'readonly', ...page },
    },
  },
  {
    // 調べ物に使う短いスクリプト。ページの中で動く関数を文字列や evaluate で渡すので、名前の検査はしない
    files: ['tools/**/*.js'],
    rules: {
      'no-undef': 'off',
      'no-unused-vars': 'off',
      'no-redeclare': 'off',
      'prefer-const': 'off',
      'no-constant-binary-expression': 'off',
    },
  },
];
