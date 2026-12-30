import { readBody, getQuery, getRouterParams } from 'h3'
import type { ZodType, output } from 'zod'
import { errorResponse } from './response'

export async function validateMiddleware<T extends ZodType<any>>(
  event: any,
  schema: T,
) {
  try {
    const method = event.method?.toUpperCase()
    const hasBody = method && !['GET', 'HEAD'].includes(method)

    const input = {
      params: getRouterParams(event),
      query: getQuery(event),
      body: hasBody ? await readBody(event) : undefined,
    }

    const parsed = schema.parse(input) as output<T>
    return {
      ok: true as const,
      data: parsed,
    }
  } catch (error: any) {
    const zodErrors = error?.issues || error?.errors

    if (zodErrors) {
      const formatted = zodErrors.map((err: any) => ({
        field: err.path.slice(1).join('.'),
        message: err.message,
      }))

      return {
        ok: false as const,
        response: errorResponse(event, 400, 'خطای اعتبارسنجی', formatted),
      }
    }

    return {
      ok: false as const,
      response: errorResponse(event, 500, 'خطای سرور', error?.message ?? null),
    }
  }
}
