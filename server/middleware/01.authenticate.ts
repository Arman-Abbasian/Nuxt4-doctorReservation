export default defineEventHandler(async (event) => {
  const url = getRequestURL(event)
  if (
    url.pathname === '/api/auth/me' ||
    url.pathname.startsWith('/api/admin') ||
    url.pathname.startsWith('/api/user') ||
    url.pathname.startsWith('/api/doctor') ||
    url.pathname.startsWith('/api/comment')
  ) {
    const result = await authenticateMiddleware(event)

    if (!result.ok) {
      return result.response // <-- اینجا واقعاً متوقف میشه
    }
  }
})
