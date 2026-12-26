export type Vec = Readonly<{
  readonly x: number
  readonly y: number
}>

export type Vecs = Readonly<Vec[]>

export type Conv = (p: Vec) => Vec
