import * as z from 'zod';

export const SnowSource = z
  .number()
  .min(0)
  .max(2 ** 6 - 1)
  .int()
  .brand<'SnowSource'>();
export type SnowSource = z.infer<typeof SnowSource>;

export let source = 0 as SnowSource;

export function setSource(n: SnowSource | number) {
  source = SnowSource.parse(n);
}
