import {
  literal,
  type output,
  strictObject,
  string,
  type ZodLiteral,
  type ZodObject,
  type ZodString,
  type ZodType,
} from 'zod';
import { getSnowStamp, type Ref, refSchema, type SnowStamp } from './SnowStamp';
import type { Timeline } from './Timeline';

export interface Field<T extends ZodType, G extends boolean> {
  readonly zodType: T;
  readonly isGenerated: G;
}

export class AtomType<
  N extends string,
  F extends Fields,
  I extends IdKeys<F>,
  Q extends Record<string, LookupQuery<F, readonly (keyof F & string)[]>>,
> {
  constructor(name: N, id: I, fields: F, queries: Q = {} as Q) {
    this.name = name;
    this.id = id;
    this.fields = fields;
    this.queries = queries;
    const schema = {
      $type: literal(name),
    } as Record<string, ZodType>;
    for (const [key, value] of Object.entries(fields)) {
      schema[key] = value.zodType;
    }
    this.schema = strictObject(schema) as ZodObject<ShapeOf<N, F>>;
  }

  readonly name: N;
  readonly id: I;
  readonly fields: F;
  readonly queries: Q;
  readonly schema: ZodObject<ShapeOf<N, F>>;

  Get(timeline: Timeline, id: KeyValues<F, I>): Atom<N, F> | undefined {
    const key = id as readonly unknown[];
    const matches = (atom: AnyAtom) =>
      atom.$type === this.name &&
      this.id.every((field, i) => atom[field] === key[i]);

    return timeline.events
      .findLast((event) => event.writes.some(matches))
      ?.writes.find(matches) as Atom<N, F> | undefined;
  }

  Create(props: CreateProps<F>): Atom<N, F> {
    const ids = {} as Record<string, SnowStamp>;
    for (const [name, field] of Object.entries(this.fields)) {
      if (field.isGenerated) {
        ids[name] = getSnowStamp();
      }
    }
    return {
      $type: this.name,
      ...props,
      ...ids,
    } as Atom<N, F>;
  }

  Parse(input: unknown): Atom<N, F> {
    return this.schema.parse(input);
  }
}

type ShapeOf<N extends string, F extends Fields> = { $type: ZodLiteral<N> } & {
  [K in keyof F]: F[K]['zodType'];
};

type IdKeys<F extends Fields> = readonly [
  keyof F & string,
  ...(keyof F & string)[],
];

/**
 * Defines a new type of atom.
 *
 * @param name - The name of this type of atom.
 * @param id - The key used to determine each atom's unique identity.
 * @param fields - The properies of the atom and their legal values.
 */
export function defineAtom<
  N extends string,
  F extends Fields,
  const I extends IdKeys<F>,
  Q extends Record<string, LookupQuery<F, readonly (keyof F & string)[]>>,
>(name: N, id: I, fields: F, queries: Q = {} as Q) {
  return new AtomType(name, id, fields, queries);
}

type PropsOf<P extends Fields> = {
  // the property names are the property names of P
  // if P[K] (that property value) is a field of T:
  // then it's value is T,
  // otherwise it's not allowed (never)
  [K in keyof P]: P[K] extends Field<infer T, boolean> ? output<T> : never;
};

type CreateProps<P extends Fields> = {
  [K in keyof P as P[K] extends Field<ZodType, true>
    ? never
    : K]: P[K] extends Field<infer T, boolean> ? output<T> : never;
};

type Fields = Record<string, Field<ZodType, boolean>>;

type KeyValues<F extends Fields, K extends readonly (keyof F & string)[]> = {
  [I in keyof K]: PropsOf<F>[K[I] & keyof F];
};

export type Getters<N extends string, F extends Fields, Q> = {
  readonly [Name in keyof Q]: Q[Name] extends LookupQuery<F, infer K>
    ? (key: KeyValues<F, K>) => Atom<N, F>[]
    : never;
};

export type Atom<N extends string, F extends Fields> = output<
  ZodObject<ShapeOf<N, F>>
>;

export type AtomOf<T extends { schema: ZodType }> = output<T['schema']>;

export interface AnyAtom {
  readonly $type: string;
  readonly [key: string]: unknown;
}

export function text(): Field<ZodString, false> {
  return {
    zodType: string(),
    isGenerated: false,
  };
}

export function ref<T extends string>(): Field<ZodType<Ref<T>>, false> {
  return {
    zodType: refSchema<T>(),
    isGenerated: false,
  };
}

export function genId<T extends string>(): Field<ZodType<Ref<T>>, true> {
  return {
    zodType: refSchema<T>(),
    isGenerated: true,
  };
}

export interface LookupOptions<F extends Fields> {
  where?: (atom: F) => boolean;
  order?: Array<keyof F & string>;
}
export function Lookup<
  F extends Fields,
  K extends readonly (keyof F & string)[],
>(keys: K, { where, order }: LookupOptions<F> = {}) {
  return new LookupQuery(keys, where ?? (() => true), order);
}

class LookupQuery<F extends Fields, K extends readonly (keyof F & string)[]> {
  constructor(
    keys: K,
    where: (atom: F) => boolean,
    order?: Array<keyof F & string>,
  ) {
    this.keys = keys;
    this.where = where;
    this.order = order;
  }

  readonly keys: K;
  readonly where: (atom: F) => boolean;
  readonly order?: Array<keyof F & string>;
}
