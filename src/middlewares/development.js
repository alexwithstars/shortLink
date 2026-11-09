export function trackRequests () {
  return (req, res, next) => {
    res.on('finish', () => {
      console.log(res.statusCode, req.method, req.url)
    })
    next()
  }
}
