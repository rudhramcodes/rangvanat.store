import { Subscriber } from './subscriber.model.js'

// Same answer for a new and a known email, so nobody can test who is subscribed.
export const subscribe = async (req, res) => {
  const { email } = req.validated.body
  await Subscriber.updateOne({ email }, { $setOnInsert: { email } }, { upsert: true })
  res.status(201).json({ ok: true })
}
