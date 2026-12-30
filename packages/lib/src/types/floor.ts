// Floor
// FloorsConfig
// LabelText
// LabelTspan

export type LabelsTexts = readonly LabelText[]
export type LabelsTspans = readonly LabelTspan[]
export type LabelsMap = Map<string, LabelsTexts>
export type LabelsRecord = Record<string, LabelsTexts>
export type LabelsArrayEntry = readonly [string, LabelsTexts]
export type LabelsArray = readonly LabelsArrayEntry[]

export interface Floor {
  readonly name: string
  readonly href?: string | URL
  readonly labels?: LabelsTexts
  readonly layers?: readonly string[]
}

export interface LabelText {
  readonly attrs: Record<string, undefined | null | number | string>
  readonly children: LabelsTspans
}

export interface LabelTspan {
  readonly attrs: Record<string, undefined | null | number | string>
  readonly text: null | string
}

export interface FloorsConfig {
  readonly initialFidx: number
  readonly floors: readonly Floor[]
  readonly layers?: readonly Pick<Floor, 'name' | 'href'>[]
  readonly labelsMap?: LabelsArray | LabelsRecord | LabelsMap
  readonly labelsCircleRadius?: number
  readonly labelsCircleStyle?: string
  readonly labelsStyle?: string
}
