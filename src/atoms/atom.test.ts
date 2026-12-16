/// <reference types="node" />
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { defineAtom, genId, ref, text } from './atom';
import { setSource } from './SnowSource';
import { getSnowStamp, type Ref, reset } from './SnowStamp';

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

  const what = MyAtom.Create({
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

test('parse an atom', () => {
  const MyAtom = defineAtom(
    'MyAtom',
    ['foo'],
    {
      foo: text(),
      parent: ref<'OtherAtom'>(),
    },
    {},
  );

  const data = {
    $type: 'MyAtom',
    foo: 'bar',
    parent: 50,
  };

  expect(MyAtom.Parse(data)).toEqual(data);
});

test('parse an atom', () => {
  const MyAtom = defineAtom(
    'MyAtom',
    ['foo'],
    {
      foo: text(),
    },
    {},
  );

  const data = {
    $type: 'MyAtom',
    foo: 2,
  };

  expect(() => MyAtom.Parse(data)).toThrow();
});
