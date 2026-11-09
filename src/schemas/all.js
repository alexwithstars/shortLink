export function prettyZodError (error) {
  const issues = error.issues.map(issue => {
    return {
      path: issue.path.join('.'),
      message: issue.message
    }
  })
  return issues
}
