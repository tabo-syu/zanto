// 画面のテストの記録。前の区切りからの全コマの記録と、その時の画像を、基準（e2e/base/screens/）と比べる
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { expect } from 'vitest';
import { ROOT } from '../../tools/build/bundle';
import { readBaseline, readTextBaseline } from '../baseline';
import type { GamePage } from './game_page';

// 画像は、機械や Chromium の版の違いで少し変わる。1 色の差が 12 を超える点が 0.5% を超えたら違いとする
const COLOR_TOLERANCE = 12;
const AREA_TOLERANCE = 0.005;
const FAILED_PICTURES = path.join(ROOT, 'shots');

const readPixels = (png: Buffer) => sharp(png).removeAlpha().raw().toBuffer({ resolveWithObject: true });

/** 基準と違えば、違いを表す画像を shots/ に書いて、違いを文章で返す */
const comparePicture = async (name: string, picture: Buffer) => {
  const baseline = readBaseline(`screens/${name}.png`, picture);
  if (!baseline) return `${name}: 基準の画像がない`;
  const [actual, expected] = await Promise.all([readPixels(picture), readPixels(baseline)]);
  const { width, height } = actual.info;
  if (width !== expected.info.width || height !== expected.info.height)
    return `${name}: 画像の大きさが違う（基準 ${expected.info.width}x${expected.info.height}、今回 ${width}x${height}）`;
  // 違う点は赤、同じ点は暗くした今回の画像
  const differences = Buffer.alloc(width * height * 3);
  let differentPixels = 0;
  for (let offset = 0; offset < differences.length; offset += 3) {
    const isDifferent = [0, 1, 2].some(
      (color) => Math.abs(actual.data[offset + color] - expected.data[offset + color]) > COLOR_TOLERANCE,
    );
    if (isDifferent) {
      differentPixels++;
      differences[offset] = 255;
    } else differences.fill(actual.data[offset + 1] >> 2, offset, offset + 3);
  }
  const share = differentPixels / (width * height);
  if (share <= AREA_TOLERANCE) return null;
  fs.mkdirSync(FAILED_PICTURES, { recursive: true });
  const failedPicture = (kind: string) => path.join(FAILED_PICTURES, `${name}_${kind}.png`);
  fs.writeFileSync(failedPicture('今回'), picture);
  fs.writeFileSync(failedPicture('基準'), baseline);
  await sharp(differences, { raw: { width, height, channels: 3 } })
    .png()
    .toFile(failedPicture('違い'));
  return `${name}: 画像の ${(share * 100).toFixed(1)}% が違う（shots/${name}_違い.png）`;
};

export class ScreenRecorder {
  private readonly records: Record<string, unknown> = {};
  private readonly pictureProblems: string[] = [];
  private readonly game: GamePage;
  private readonly name: string;

  constructor(game: GamePage, name: string) {
    this.game = game;
    this.name = name;
  }

  /** ここまでの記録に label と名前を付けて区切る */
  async record(label: string) {
    this.records[label] = await this.game.evaluate(() => testing.takeRecord());
  }
  /** ここまでの記録を区切って、今の画面を画像でも残す */
  async recordWithPicture(label: string) {
    const png = Buffer.from(await this.game.evaluate(() => testing.takePicture()), 'base64');
    // 容量を減らすために、縦横を半分にする
    const { width, height } = await sharp(png).metadata();
    const picture = await sharp(png)
      .resize(width >> 1, height >> 1, { kernel: 'cubic' })
      .removeAlpha()
      .png({ compressionLevel: 9 })
      .toBuffer();
    const problem = await comparePicture(`${this.name}_${label}`.replaceAll(' ', '-'), picture);
    if (problem) this.pictureProblems.push(problem);
    await this.record(label);
  }

  /** 画面とは別に調べた値を、記録に加える */
  recordValue(label: string, value: string) {
    this.records[label] = value;
  }

  /** 記録を基準と比べる */
  expectSameAsBaseline() {
    const current = JSON.stringify(this.records, null, 1) + '\n';
    const baseline = readTextBaseline(`screens/${this.name}.json`, current);
    expect({ pictures: this.pictureProblems, records: this.records }).toEqual({
      pictures: [],
      records: baseline && (JSON.parse(baseline) as unknown),
    });
  }
}
