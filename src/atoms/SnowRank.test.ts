/// <reference types="vitest" />
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { getSnowRank, getSnowRankBetween, getSnowRanks } from './SnowRank';
import { reset } from './SnowStamp';

beforeEach(() => {
  vi.useFakeTimers();
  reset();
});

afterEach(() => {
  vi.useRealTimers();
});

test('gets empty snowrank', () => {
  expect(getSnowRank()).toMatchInlineSnapshot(`"---------"`);
});

test('gets empty snowrank at bottom', () => {
  vi.advanceTimersByTime(1);
  expect(getSnowRank('bottom')).toMatchInlineSnapshot(`"*zzzzzzyzz"`);
});

test('bottom smaller than top', () => {
  let ranks = [getSnowRank('bottom'), getSnowRank('top')];
  for (const ms of [1, 1, 1000, 365 * 24 * 60 * 60 * 1000]) {
    vi.advanceTimersByTime(ms);
    ranks = [getSnowRank('bottom'), ...ranks, getSnowRank('top')];
  }
  expect([...ranks].sort()).toEqual(ranks);
});

test('get multiple snowranks', () => {
  expect(getSnowRanks(2)).toMatchInlineSnapshot(`
    [
      "---------",
      "-------/-",
    ]
  `);
});

test('get snowrank between', () => {
  const before = getSnowRank();
  const after = getSnowRank();
  const between = getSnowRankBetween(before, after);
  expect([before, between, after]).toMatchInlineSnapshot(`
    [
      "---------",
      "--------T-------0-",
      "-------/-",
    ]
  `);
  expect(before < between).toBeTruthy();
  expect(between < after).toBeTruthy();
});

test('get snowrank between far apart', () => {
  const before = getSnowRank();
  vi.advanceTimersByTime(365 * 24 * 60 * 60 * 1000);
  const after = getSnowRank();
  const between = getSnowRankBetween(before, after);
  expect([before, between, after]).toMatchInlineSnapshot(`
    [
      "---------",
      "-C-RLgGk-/-",
      "-RLgGk---",
    ]
  `);
  expect(before < between).toBeTruthy();
  expect(between < after).toBeTruthy();
});

test('multiple between', () => {
  const before = getSnowRank('bottom');
  const after = getSnowRank();
  const between3 = getSnowRankBetween(before, after);
  const between2 = getSnowRankBetween(before, between3);
  const between4 = getSnowRankBetween(between3, after);
  const first = getSnowRankBetween(null, before);
  const last = getSnowRankBetween(after, null);
  const ranks = [first, before, between2, between3, between4, after, last];
  expect([...ranks].sort()).toEqual(ranks);
});
