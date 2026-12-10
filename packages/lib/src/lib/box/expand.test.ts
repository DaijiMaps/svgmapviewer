import { expect, test } from '@rstest/core'

import { expandAtCenter } from './expand'
import { box, fixZero } from './main'

test('expandAtCenter', () => {
  const a = box(0, 0, 1, 1)
  const b = box(1, 1, 1, 1)

  const a1 = expandAtCenter(a, 1)
  const a2 = expandAtCenter(a, 2)
  expect(fixZero(a1)).toEqual(fixZero(a))
  expect(fixZero(a2)).toEqual(fixZero(box(-0.5, -0.5, 2, 2)))

  const b1 = expandAtCenter(b, 1)
  const b2 = expandAtCenter(b, 2)
  expect(fixZero(b1)).toEqual(fixZero(b))
  expect(fixZero(b2)).toEqual(fixZero(box(0.5, 0.5, 2, 2)))
})
