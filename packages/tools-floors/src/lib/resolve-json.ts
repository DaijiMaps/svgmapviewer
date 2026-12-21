import { Schema as S } from 'effect'

export interface Point {
  x: number
  y: number
}

export type Addresses = Record<
  // address string (e.g. "A4F-Shops-1-1")
  string,
  // coord
  Point
>

export type Coords = Record<
  // shop name
  string,
  // coord
  readonly Point[]
>

export type ResolvedNames = Record<
  // shop name
  string,
  // address string (e.g. "A4F-Shops-1-1")
  readonly string[]
>

// ----

export const point_schema = S.Struct({
  x: S.Number,
  y: S.Number,
})

export const address_schema = S.Record(S.String, point_schema)

export const coords_schema = S.Record(S.String, S.Array(point_schema))

export const resolved_names_schema = S.Record(S.String, S.Array(S.String))

// ----

export const addresses_json_decoder = S.decodeEffect(
  S.fromJsonString(address_schema)
)
export const addresses_json_encoder = S.encodeSync(
  S.fromJsonString(address_schema, { space: 2 })
)

export const coords_json_decoder = S.decodeEffect(
  S.fromJsonString(coords_schema)
)
export const coords_json_encoder = S.encodeSync(
  S.fromJsonString(coords_schema, { space: 2 })
)

export const resolved_names_json_decoder = S.decodeEffect(
  S.fromJsonString(resolved_names_schema)
)
export const resolved_names_json_encoder = S.encodeSync(
  S.fromJsonString(resolved_names_schema, { space: 2 })
)
