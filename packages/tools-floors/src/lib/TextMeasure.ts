import { Context, Effect, Layer } from 'effect'
import { chromium, type Browser, type Page } from 'playwright'

const FONT_FAMILY_DEFAULT = '"Noto Sans CJK JP"'
const FONT_SIZE_DEFAULT = 16

export interface TextBoundingBox {
  readonly width: number
  readonly height: number
  readonly actualBoundingBoxAscent: number
  readonly actualBoundingBoxDescent: number
}

declare global {
  interface Window {
    __measureCtx?: CanvasRenderingContext2D
  }
}

interface TextMeasure {
  readonly measure: (
    text: string,
    fontFamily?: string,
    fontSizePx?: number
  ) => Effect.Effect<TextBoundingBox, Error>
}

export class TextMeasureService extends Context.Service<
  TextMeasureService,
  TextMeasure
>()('TextMeasureService') {
  static readonly layer = Layer.effect(
    this,
    Effect.gen(function* () {
      const browser: Browser = yield* Effect.acquireRelease(
        Effect.tryPromise({
          try: () => chromium.launch({ headless: true }),
          catch: (e) => new Error(`Failed to launch browser: ${String(e)}`),
        }),
        (browser) => Effect.promise(() => browser.close())
      )

      const page: Page = yield* Effect.tryPromise({
        try: () => browser.newPage(),
        catch: (e) => new Error(`Failed to create page: ${String(e)}`),
      })

      yield* Effect.tryPromise({
        try: () =>
          page.evaluate(() => {
            const canvas = document.createElement('canvas')
            const ctx = canvas.getContext('2d')
            if (!ctx) throw new Error('2D context not available')
            window.__measureCtx = ctx
          }),
        catch: (e) => new Error(`Failed to init canvas context: ${String(e)}`),
      })

      const measure = (
        text: string,
        fontFamily = FONT_FAMILY_DEFAULT,
        fontSizePx = FONT_SIZE_DEFAULT
      ) =>
        Effect.tryPromise({
          try: async () => {
            return await page.evaluate(
              ({ text, font }) => {
                const ctx = window.__measureCtx!
                if (!ctx) throw new Error('2D context not available')
                if (ctx.font !== font) {
                  ctx.font = font
                }
                const metrics = ctx.measureText(text)
                return {
                  width: metrics.width,
                  height:
                    metrics.actualBoundingBoxAscent +
                    metrics.actualBoundingBoxDescent,
                  actualBoundingBoxAscent: metrics.actualBoundingBoxAscent,
                  actualBoundingBoxDescent: metrics.actualBoundingBoxDescent,
                }
              },
              { text, font: `${fontSizePx}px ${fontFamily}` }
            )
          },
          catch: (e) => new Error(`Failed to measure text: ${String(e)}`),
        })

      return { measure }
    })
  )
}
