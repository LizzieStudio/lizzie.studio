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

export interface Field<T extends ZodType, G extends boolean> {
  readonly zodType: T;
  readonly isGenerated: G;
}

export interface Query<A, K> {
  readonly _atomType?: A;
  readonly _keyType?: K;
}

export class AtomType<
  N extends string,
  F extends Record<string, Field<ZodType, boolean>>,
  Q extends Record<string, Query<PropsOf<F>, unknown>>,
> {
  constructor(
    name: N,
    id: [keyof F & string, ...Array<keyof F & string>],
    fields: F,
    queries: Q,
  ) {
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
  readonly id: [keyof F & string, ...Array<keyof F & string>];
  readonly fields: F;
  readonly queries: Q;
  readonly schema: ZodObject<ShapeOf<N, F>>;

  create(props: CreateProps<F>): Atom<N, F> {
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

  parse(input: unknown): Atom<N, F> {
    return this.schema.parse(input);
  }
}

type ShapeOf<
  N extends string,
  F extends Record<string, Field<ZodType, boolean>>,
> = { $type: ZodLiteral<N> } & { [K in keyof F]: F[K]['zodType'] };

/**
 * Defines a new type of atom.
 *
 * @param name - The name of this type of atom.
 * @param id - The key used to determine each atom's unique identity.
 * @param fields - The properies of the atom and their legal values.
 */
export function defineAtom<
  N extends string,
  F extends Record<string, Field<ZodType, boolean>>,
  Q extends Record<string, Query<PropsOf<F>, unknown>>,
>(
  name: N,
  id: [keyof F & string, ...Array<keyof F & string>],
  fields: F,
  queries: Q,
) {
  return new AtomType(name, id, fields, queries);
}

type PropsOf<P extends Record<string, Field<ZodType, boolean>>> = {
  // the property names are the property names of P
  // if P[K] (that property value) is a field of T:
  // then it's value is T,
  // otherwise it's not allowed (never)
  [K in keyof P]: P[K] extends Field<infer T, boolean> ? output<T> : never;
};

type CreateProps<P extends Record<string, Field<ZodType, boolean>>> = {
  [K in keyof P as P[K] extends Field<ZodType, true>
    ? never
    : K]: P[K] extends Field<infer T, boolean> ? output<T> : never;
};

export type Atom<
  N extends string,
  F extends Record<string, Field<ZodType, boolean>>,
> = output<ZodObject<ShapeOf<N, F>>>;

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
