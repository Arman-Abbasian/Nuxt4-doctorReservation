export default defineEventHandler((event) => {
  const url = getRequestURL(event)

  if (url.pathname.startsWith('/api/user')) {
    const result = authorizeMiddleware(event, 'user')
    if (!result.ok) {
      return result.response
    }
  }
})
