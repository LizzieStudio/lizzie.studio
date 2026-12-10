import * as z from 'zod';
import { getSnowStamp, type SnowStamp } from './SnowStamp';

export const SnowRank = z.string().brand<'SnowRank'>();
export type SnowRank = z.infer<typeof SnowRank>;

const alphabet =
  '*-/0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';

function encode(side: 'top' | 'bottom', snowStamp: SnowStamp) {
  let result = '';
  let n = snowStamp as number;
  for (let i = 0; i < 9; i++) {
    const digit = n % 64;
    result = alphabet[(side === 'top' ? digit : 63 - digit) + 1] + result;
    n = Math.floor(n / 64);
  }
  return side === 'top' ? result : `*${result}`;
}

export function getSnowRank(side: 'top' | 'bottom' = 'top') {
  return encode(side, getSnowStamp()) as SnowRank;
}

export function getSnowRanks(count = 0, side: 'top' | 'bottom' = 'top') {
  const result: SnowRank[] = [];
  for (let i = 0; i < count; i++) {
    result.push(getSnowRank(side));
  }
  return result;
}

export function getSnowRankBetween(
  before: SnowRank | null,
  after: SnowRank | null,
) {
  let result = '';
  let i = 0;
  while (before !== null || after !== null) {
    const b = alphabet.indexOf(before?.[i] ?? '');
    const a = alphabet.indexOf(after?.[i] ?? 'z');
    if (b === a) {
      result += alphabet.charAt(b);
    } else if (b === a - 1) {
      result += alphabet.charAt(b);
      after = null;
    } else {
      result += alphabet.charAt(b + Math.floor((a - b) / 2));
      before = null;
      after = null;
    }
    i++;
  }
  return (result + encode('top', getSnowStamp())) as SnowRank;
}
