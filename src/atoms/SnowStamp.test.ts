/// <reference types="vitest" />
import { expect, test, beforeEach, afterEach, vi } from 'vitest';
import { getSnowStamp, observe, reset } from './SnowStamp';
import {setSource} from './SnowSource';

beforeEach(() => {
  vi.useFakeTimers();
  reset();
  setSource(0);
});

afterEach(() => {
  vi.useRealTimers();
});

function shift(n: number) {
  return n * 2**6;
}

test('get a SnowStamp', () => {
  expect(getSnowStamp()).toBe(0);
});

test('get multiple SnowStamps', () => {
  const stamps = [getSnowStamp(), getSnowStamp(), getSnowStamp()];
  expect(stamps).toEqual([0, 1, 2].map(n => shift(n)));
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
