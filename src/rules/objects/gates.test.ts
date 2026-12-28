import { expect, test } from 'vitest';
import { game } from '..';
import { itemsOf, NORTH, play, startGame } from '../testing';
import { PLACES } from '../../stage/places';

test('水車は、水門を開けるまで動かない。開けると回り始める', () => {
  startGame();
  const wheel = game.objects.find((object) => object.type === 'wheel');
  expect(wheel?.angle).toBe(0);
  play(60);
  expect(wheel?.angle).toBe(0);
  game.flags.drain = 1;
  play(60);
  expect(wheel?.angle).toBeLessThan(0);
});

test('弁の前の記憶を見ながら弁を回すと、記憶が終わった後も、カメラは水の引く所を映している', () => {
  const player = startGame();
  game.foes = [];
  player.has.handle = 1;
  const memory = itemsOf('mem').find((item) => item.id === 'm7')!;
  player.place(memory.x, memory.y, memory.z, NORTH);
  play(180);
  expect(game.memory?.place.id).toBe('m7');
  player.place(memory.x, memory.y + 0.2, memory.z, NORTH);
  play(3);
  expect(game.prompt?.label).toBe('回す');
  play(1, { use: 1 });
  while (game.memory) {
    play(1);
    expect(game.cameraTarget).toEqual(PLACES.cistern.look);
  }
  expect(game.sequence).toBeTruthy();
});
