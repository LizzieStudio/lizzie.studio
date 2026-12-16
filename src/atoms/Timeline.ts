import { List, Set } from 'immutable';
import type { AnyAtom } from './atom';
import { getSnowStamp, type SnowStamp } from './SnowStamp';

export class TimelineEvent {
  constructor(atoms: AnyAtom[]) {
    this.stamp = getSnowStamp();
    this.writes = Set(atoms);
  }

  readonly stamp: SnowStamp;
  readonly writes: Set<AnyAtom>;
}

export class Timeline {
  events = List<TimelineEvent>();

  Append(atoms: AnyAtom[]) {
    this.Add(new TimelineEvent(atoms));
  }

  Add(event: TimelineEvent) {
    const index = this.events.findLastIndex(
      (target) => target.stamp < event.stamp,
    );
    this.events = this.events.insert(index + 1, event);
  }
}
