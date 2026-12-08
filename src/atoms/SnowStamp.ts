import * as z from 'zod';
import { source } from './SnowSource';

export const SnowStamp = z.number().positive().int().brand<"SnowStamp">();
export type SnowStamp = z.infer<typeof SnowStamp>;

export let getTime = () => performance.now();

let logicTime = 0;
let offset = 0;

export function reset() {
  logicTime = 0;
  let now = performance.now();
  offset = now;
}

function claimHybridTime() {
  let time = performance.now() - offset;
  let wallTime = time * 2**6;
  logicTime = Math.max(wallTime, logicTime);
  let use = logicTime;
  logicTime++;
  return use;
}

export function getSnowStamp(): SnowStamp {
  return claimHybridTime() * 2**6 + source as SnowStamp;
}

export function observe(snowStamp: SnowStamp | number) {
  let _snowStamp = SnowStamp.parse(snowStamp);
  let clock = Math.floor(_snowStamp / 2**6);
  logicTime = Math.max(clock + 1, logicTime);
}
