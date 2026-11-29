import 'dotenv/config'
import express from 'express'
import { createShortenerRouter } from './routes/shortener.js'
import { BASE_ROUTES, PRODUCTION, PORT, DEBUG_MODE, MODEL } from './utils/consts.js'
import { trackRequests } from './middlewares/development.js'
import { BAD_REQUEST } from './utils/reponse.js'
import path from 'node:path'

// --- Setup process
console.log('Starting server...')

if (DEBUG_MODE) {
  await (await import('./debug.js')).default()
}

const app = express()

app.disable('x-powered-by')
app.use(express.json())

if (!PRODUCTION) app.use(trackRequests())

app.get(BASE_ROUTES.PING, (_req, res) => {
  res.send('pong')
})

// --- View routes
app.use(BASE_ROUTES.APP, express.static(path.join(process.cwd(), 'src/view')))

app.get('/', (_req, res) => {
  res.status(302).redirect(BASE_ROUTES.APP)
})

// --- API routes
if (!MODEL) {
  console.error('MODEL environment variable is not set')
  process.exit(1)
}

let ShortenerModel
try {
  ShortenerModel = (await import(`./models/${MODEL}/shortener.js`)).ShortenerModel
} catch (err) {
  console.error(`Failed to load model: ${MODEL}`)
  console.error(err)
  process.exit(1)
}
app.use('/', createShortenerRouter(new ShortenerModel()))

app.use((_req, res) => {
  res.status(404).send('Not Found :(')
})

// --- Error handling
app.use((err, _req, res, _next) => {
  if (err.status === 400) {
    res.status(400).json(BAD_REQUEST([]))
    return
  }
  if (res.statusCode === 400) {
    res.json(err)
    return
  }
  if (res.statusCode !== 200) {
    res.json(err)
    return
  }
  res.status(400).json(err)
})

// --- Server management
const server = app.listen(PORT, () => {
  console.log(`listening on port ${PORT}`)
})

function closeServer () {
  server.close((err) => {
    console.log(`No longer listening on port ${PORT}`)
    if (err !== undefined) {
      console.error(err)
      process.exit(1)
    }
    process.exit(0)
  })
}

process.on('SIGINT', () => {
  closeServer()
})

process.on('SIGTERM', () => {
  closeServer()
})

export default app
