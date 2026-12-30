export default defineEventHandler((event) => {
  const url = getRequestURL(event)

  if (url.pathname.startsWith('/api/doctor')) {
    const result = authorizeMiddleware(event, 'doctor')
    if (!result.ok) {
      return result.response
    }
  }
})
