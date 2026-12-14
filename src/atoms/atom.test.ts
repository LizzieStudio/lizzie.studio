/// <reference types="node" />
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { defineAtom, genId, type Ref, ref, text } from './atom';
import { setSource } from './SnowSource';
import { getSnowStamp, reset } from './SnowStamp';

beforeEach(() => {
  vi.useFakeTimers();
  reset();
  setSource(0);
});

afterEach(() => {
  vi.useRealTimers();
});

function shift(n: number) {
  return n * 2 ** 6;
}

test('defines an atom', () => {
  const MyAtom = defineAtom(
    'MyAtom',
    ['id'],
    {
      id: genId(),
      text: text(),
      other: ref<'other'>(),
    },
    {},
  );

  const what = MyAtom.create({
    text: 'some text',
    other: getSnowStamp() as Ref<'other'>,
  });

  expect(what).toEqual({
    $type: 'MyAtom',
    id: shift(1),
    text: 'some text',
    other: 0,
  });
});
