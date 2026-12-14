import { getSnowStamp, type SnowStamp } from './SnowStamp';

enum FieldType {
  Text,
  Ref,
  GenId,
}
export interface Field<T, K extends FieldType = FieldType> {
  readonly _type?: T;
  readonly $type: K;
}

export interface Query<A, K> {
  readonly _atomType?: A;
  readonly _keyType?: K;
}

export class AtomType<
  N extends string,
  A extends Record<string, Field<unknown>>,
  Q extends Record<string, Query<PropsOf<A>, unknown>>,
> {
  constructor(name: N, id: Array<keyof A>, props: A, queries: Q) {
    this.name = name;
    this.id = id;
    this.props = props;
    this.queries = queries;
  }

  name: N;
  id: Array<keyof A>;
  props: A;
  queries: Q;

  create(props: CreateProps<A>): Atom<AtomType<N, A, Q>> {
    const ids = {} as Record<string, SnowStamp>;
    for (const [name, field] of Object.entries(this.props)) {
      if (field.$type === FieldType.GenId) {
        ids[name] = getSnowStamp();
      }
    }
    return {
      $type: this.name,
      ...props,
      ...ids,
    } as Atom<AtomType<N, A, Q>>;
  }
}

export function defineAtom<
  N extends string,
  A extends Record<string, Field<unknown>>,
  Q extends Record<string, Query<PropsOf<A>, unknown>>,
>(name: N, id: [keyof A, ...Array<keyof A>], props: A, queries: Q) {
  return new AtomType(name, id, props, queries);
}

type PropsOf<P extends Record<string, Field<unknown>>> = {
  // the property names are the property names of P
  // if P[K] (that property value) is a field of T:
  // then it's value is T,
  // otherwise it's not allowed (never)
  [K in keyof P]: P[K] extends Field<infer T> ? T : never;
};

type CreateProps<P extends Record<string, Field<unknown>>> = {
  [K in keyof P as P[K] extends Field<unknown, FieldType.GenId>
    ? never
    : K]: P[K] extends Field<infer T> ? T : never;
};

export type Atom<A> =
  A extends AtomType<infer N, infer A, infer _Q>
    ? PropsOf<A> & { $type: N }
    : never;

export type AnyAtom = Atom<
  AtomType<
    string,
    Record<string, Field<unknown>>,
    Record<string, Query<Record<string, unknown>, unknown>>
  >
>;

export function text(): Field<string, FieldType.Text> {
  return {
    $type: FieldType.Text,
  };
}

export type Ref<N extends string> = SnowStamp & { __ref: N };
export function ref<T extends string>(): Field<Ref<T>, FieldType.Ref> {
  return {
    $type: FieldType.Ref,
  };
}

export type GenId<N extends string> = Ref<N>;
export function genId<N extends string>(): Field<GenId<N>, FieldType.GenId> {
  return {
    $type: FieldType.GenId,
  };
}
