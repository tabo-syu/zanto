// oxlint に足す検査。描画と画面の表示は、ルールの状態（game）を読むだけにする。
// game の中の物を別の名前で書き換えることまでは見つけられない。それは e2e/page/screens.test.ts が実行して確かめる
const base = (node) => {
  while (node.type === 'MemberExpression' || node.type === 'TSNonNullExpression' || node.type === 'TSAsExpression')
    node = node.type === 'MemberExpression' ? node.object : node.expression;
  return node;
};

export default {
  meta: { name: 'zanto' },
  rules: {
    'readonly-state': {
      create(context) {
        const check = (node) => {
          if (node.type !== 'Identifier' && base(node).name === 'game')
            context.report({ node, message: '描画と画面の表示から、game を書き換えない' });
        };
        return {
          AssignmentExpression: (node) => check(node.left),
          UpdateExpression: (node) => check(node.argument),
          UnaryExpression: (node) => node.operator === 'delete' && check(node.argument),
        };
      },
    },
  },
};
