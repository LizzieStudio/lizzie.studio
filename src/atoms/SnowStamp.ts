import * as z from 'zod';
import { source } from './SnowSource';

export const SnowStampSchema = z
  .number()
  .nonnegative()
  .int()
  .brand<'SnowStamp'>();
export type SnowStamp = z.infer<typeof SnowStampSchema>;

let logicTime = 0;
let offset = 0;

export function reset() {
  logicTime = 0;
  const now = Math.floor(performance.now());
  offset = now;
}

function claimHybridTime() {
  const time = Math.floor(performance.now()) - offset;
  const wallTime = time * 2 ** 6;
  logicTime = Math.max(wallTime, logicTime);
  const use = logicTime;
  logicTime++;
  return use;
}

export function getSnowStamp(): SnowStamp {
  return (claimHybridTime() * 2 ** 6 + source) as SnowStamp;
}

export function observe(snowStamp: SnowStamp | number) {
  const _snowStamp = SnowStampSchema.parse(snowStamp);
  const clock = Math.floor(_snowStamp / 2 ** 6);
  if (clock + 1 > logicTime) {
    logicTime = clock + 1;
    offset = Math.floor(performance.now()) - Math.floor(logicTime / 2 ** 6);
  }
}

export type Ref<N extends string> = SnowStamp & { __ref: N };
export function refSchema<N extends string>() {
  return SnowStampSchema as unknown as z.ZodType<Ref<N>>;
}
