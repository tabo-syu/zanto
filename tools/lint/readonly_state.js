// oxlint に足す検査。描画と画面の表示は、ルールの状態（game）を読むだけにする。
// game の中の物を別の名前で書き換えることまでは見つけられない。それは e2e/page/screens.test.ts が実行して確かめる
const base = (n) => {
  while (n.type === 'MemberExpression' || n.type === 'TSNonNullExpression' || n.type === 'TSAsExpression')
    n = n.type === 'MemberExpression' ? n.object : n.expression;
  return n;
};

export default {
  meta: { name: 'zanto' },
  rules: {
    'readonly-state': {
      create(context) {
        const check = (n) => {
          if (n.type !== 'Identifier' && base(n).name === 'game')
            context.report({ node: n, message: '描画と画面の表示から、game を書き換えない' });
        };
        return {
          AssignmentExpression: (n) => check(n.left),
          UpdateExpression: (n) => check(n.argument),
          UnaryExpression: (n) => n.operator === 'delete' && check(n.argument),
        };
      },
    },
  },
};
