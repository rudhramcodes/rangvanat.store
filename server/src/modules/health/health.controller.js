import mongoose from 'mongoose'

export const health = (_req, res) => {
  const db = mongoose.connection.readyState === 1
  res.status(db ? 200 : 503).json({ ok: db, db: db ? 'connected' : 'disconnected', uptime: Math.round(process.uptime()) })
}
