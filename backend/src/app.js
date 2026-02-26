import express from 'express'
import cors from 'cors'
import { env } from './config/env.js'
import routes from './routes/index.js'

const app = express()

app.use(cors({ origin: env.FRONTEND_URL, credentials: true }))
app.use(express.json())

app.use('/api', routes)

app.use((err, req, res, next) => {
  const status = err.statusCode || 500
  const message = err.message || 'خطأ في الخادم'
  res.status(status).json({ success: false, message, errors: err.errors || {} })
})

export default app
