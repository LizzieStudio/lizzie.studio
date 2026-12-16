import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { defineAtom, genId, text } from './atom';
import { setSource } from './SnowSource';
import { reset } from './SnowStamp';
import { Timeline, TimelineEvent } from './Timeline';

beforeEach(() => {
  vi.useFakeTimers();
  reset();
  setSource(0);
});

afterEach(() => {
  vi.useRealTimers();
});

const MyAtom = defineAtom('MyAtom', ['id'], {
  id: genId(),
  text: text(),
});

test('timeline', () => {
  const timeline = new Timeline();
  const atom = MyAtom.Create({ text: 'foo' });
  timeline.Append([atom]);

  expect(MyAtom.Get(timeline, [atom.id])).toEqual(atom);
});

test('timeline add', () => {
  const timeline = new Timeline();
  const firstAtom = MyAtom.Create({ text: 'first' });
  const first = new TimelineEvent([firstAtom]);

  const secondAtom = { ...firstAtom, text: 'second' };
  const second = new TimelineEvent([secondAtom]);

  const thirdAtom = { ...firstAtom, text: 'third' };
  const third = new TimelineEvent([thirdAtom]);

  timeline.Add(second);
  expect(MyAtom.Get(timeline, [firstAtom.id])).toEqual(secondAtom);

  timeline.Add(first);
  expect(MyAtom.Get(timeline, [firstAtom.id])).toEqual(secondAtom);

  timeline.Add(third);
  expect(MyAtom.Get(timeline, [firstAtom.id])).toEqual(thirdAtom);
});

test('get only returns atoms of the requested type and id', () => {
  const Named = defineAtom('Named', ['name'], { name: text(), value: text() });
  const Other = defineAtom('Other', ['name'], { name: text(), value: text() });

  const timeline = new Timeline();
  const foo = Named.Create({ name: 'foo', value: 'a' });
  timeline.Append([foo]);
  timeline.Append([
    Named.Create({ name: 'bar', value: 'b' }),
    Other.Create({ name: 'foo', value: 'c' }),
  ]);

  expect(Named.Get(timeline, ['foo'])).toEqual(foo);
  expect(Named.Get(timeline, ['baz'])).toBeUndefined();
});

test('get matches every field of a composite id', () => {
  const Cell = defineAtom('Cell', ['row', 'column'], {
    row: text(),
    column: text(),
    value: text(),
  });

  const timeline = new Timeline();
  const a1 = Cell.Create({ row: 'a', column: '1', value: 'x' });
  timeline.Append([a1]);
  timeline.Append([Cell.Create({ row: 'a', column: '2', value: 'y' })]);

  expect(Cell.Get(timeline, ['a', '1'])).toEqual(a1);
});

test('listening', () => {
  const timeline = new Timeline();
  const atom = MyAtom.Create({ text: 'foo' });
  const listener = vi.fn(() => {});
  timeline.Listen(listener);

  timeline.Append([atom]);

  expect(listener).toHaveBeenCalledOnce();
});
