// Brings an existing database's photos, story and tagline in line with seed/products.json, for products that list "images" there.
// Deploy the photos first. Run from server/. Preview: node --env-file=.env scripts/sync-images.js   Write: add --apply
import { readFileSync, existsSync } from 'node:fs'
import { basename } from 'node:path'
import { connectDB, disconnectDB } from '../src/config/db.js'
import { SEED_DIR } from '../src/constants/index.js'
import { Category } from '../src/modules/catalog/category.model.js'
import { Product } from '../src/modules/catalog/product.model.js'

const COVERS = {
  'co-ord-sets': '/uploads/products/e01518c7-1748-406d-a7e7-127a032d151d.webp',
  bottoms: '/uploads/products/00bb56a8-cf4d-4ca5-b9bd-d27bd4b74a3a.webp',
}
const apply = process.argv.includes('--apply')

const targets = [
  ...JSON.parse(readFileSync(`${SEED_DIR}products.json`, 'utf8')).filter((p) => p.images)
    .map(({ code, images, story, tagline }) => [Product, { code }, { images, story, tagline }]),
  ...Object.entries(COVERS).map(([slug, image]) => [Category, { slug }, { image }]),
]
const missing = targets.flatMap(([, , want]) => want.images ?? want.image).filter((url) => !existsSync(`${SEED_DIR}images/${basename(url)}`))
if (missing.length) throw new Error(`Not in seed/images: ${missing.join(', ')}`)

await connectDB()
let changed = 0
for (const [Model, key, want] of targets) {
  const name = Object.values(key)[0]
  const doc = await Model.findOne(key)
  if (!doc) { console.log(`${name}: not in this database, skipped`); continue }
  const before = doc.toObject()
  doc.set(want)
  const fields = doc.modifiedPaths()
  if (!fields.length) continue
  changed++
  for (const f of fields) console.log(`${name} ${f}\n  now: ${before[f]}\n  new: ${want[f]}`)
  if (apply) await doc.save()
}
console.log(apply ? `${changed} updated` : `${changed} would change. Nothing written; add --apply to write.`)
await disconnectDB()
