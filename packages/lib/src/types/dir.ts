export type Dir = -1 | 0 | 1

export interface HV {
  readonly h: Dir // -1 | 0 | 1 = left, none, right
  readonly v: Dir // -1 | 0 | 1 = top, none, bottom
  readonly th: number // angle (radian)
}
