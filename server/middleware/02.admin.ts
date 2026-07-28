export default defineEventHandler((event) => {
  const url = getRequestURL(event)

  if (url.pathname.startsWith('/api/admin')) {
    const result = authorizeMiddleware(event, 'admin')
    if (!result?.ok) {
      return result?.response // <-- اینجا واقعاً متوقف میشه
    }
  }
})
