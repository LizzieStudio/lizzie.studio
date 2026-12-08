/// <reference types="vitest" />
import { expect, test } from 'vitest';
import { setSource, source } from './SnowSource';

test('fails on invalid values', () => {
  expect(() => setSource(-1)).toThrow();
  expect(() => setSource(2 ** 6)).toThrow();
  expect(() => setSource(0.5)).toThrow();
});

test('passes on valid values', () => {
  setSource(1);
  expect(source).toBe(1);
  setSource(0);
  expect(source).toBe(0);
  setSource(2 ** 6 - 1);
  expect(source).toBe(2 ** 6 - 1);
});
