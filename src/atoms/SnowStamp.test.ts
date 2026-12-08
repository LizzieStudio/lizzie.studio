/// <reference types="vitest" />
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { setSource } from './SnowSource';
import { getSnowStamp, observe, reset } from './SnowStamp';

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

test('get a SnowStamp', () => {
  expect(getSnowStamp()).toBe(0);
});

test('get multiple SnowStamps', () => {
  const stamps = [getSnowStamp(), getSnowStamp(), getSnowStamp()];
  expect(stamps).toEqual([0, 1, 2].map((n) => shift(n)));
});

test('wait 1 second', () => {
  expect(getSnowStamp()).toBe(0);
  vi.advanceTimersByTime(1000);
  expect(getSnowStamp()).toBe(shift(shift(1000)));
});

test('use a source', () => {
  setSource(1);
  expect(getSnowStamp()).toBe(1);
  vi.advanceTimersByTime(1000);
  expect(getSnowStamp()).toBe(shift(shift(1000)) + 1);
});

test('observe a source', () => {
  observe(shift(5));
  expect(getSnowStamp()).toBe(shift(6));
});

test('offset with reset', () => {
  expect(getSnowStamp()).toBe(0);
  vi.advanceTimersByTime(1000);
  expect(getSnowStamp()).toBe(shift(shift(1000)));
  reset();
  expect(getSnowStamp()).toBe(0);
  vi.advanceTimersByTime(1000);
  expect(getSnowStamp()).toBe(shift(shift(1000)));
});

test('fractional time', () => {
  vi.advanceTimersByTime(0.5);
  expect(getSnowStamp()).toBe(0);
});

test('clock forward to observe', () => {
  observe(shift(shift(1)));
  vi.advanceTimersByTime(1);
  expect(getSnowStamp()).toBe(shift(shift(2)));
});

test(`don't update offset for older ids`, () => {
  vi.advanceTimersByTime(500);
  expect(getSnowStamp()).toBe(shift(shift(500)));
  observe(shift(shift(250)));
  vi.advanceTimersByTime(1);
  expect(getSnowStamp()).toBe(shift(shift(501)));
});

test(`observing our own latest stamp doesn't rewind the clock`, () => {
  const stamp = getSnowStamp();
  vi.advanceTimersByTime(10);
  observe(stamp);
  expect(getSnowStamp()).toBe(shift(shift(10)));
});

test('stamp is greater than peers on the same tick', () => {
  const peer = 1;
  observe(peer);
  const ours = getSnowStamp();
  expect(ours).toBe(shift(1));
});
