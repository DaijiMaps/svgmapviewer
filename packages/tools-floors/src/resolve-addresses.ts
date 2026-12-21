import { Duration, Effect } from 'effect'

import { TextMeasureService } from './lib/TextMeasure.js'

const program = Effect.gen(function* () {
  const measurer = yield* TextMeasureService
  const [elapsed] = yield* measurer
    .measure('こんにちは世界')
    .pipe(Effect.repeat({ times: 999 }), Effect.timed)
  const box = yield* measurer.measure('こんにちは世界')
  console.log(box)
  console.log(Duration.toMillis(elapsed))
})

void Effect.runPromise(program.pipe(Effect.provide(TextMeasureService.layer)))

/*

*/
