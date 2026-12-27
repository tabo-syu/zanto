// 基準のファイルを書き直すかどうかを、テストへ伝える
import type { TestProject } from 'vitest/node';

export default (project: TestProject) => {
  project.provide('updateBaselines', project.config.snapshotOptions.updateSnapshot === 'all');
};
