import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router'
import { WhatsappLogo } from '@phosphor-icons/react'
import { useApi, inr } from '../lib/api'
import { useCart } from '../lib/cart'
import { PHONES, waLink } from '../lib/site'
import { Button, IconButton } from '../components/ui'
import { ArrowLeft, ArrowRight, Call, Location, People, ShieldDone, TickSquare } from '../components/icons'
import ProductCard, { ProductCardSkeleton } from '../components/ProductCard'

const MAX_QTY = 10 // the cart caps a line at 10
const tel = (p) => `tel:${p.replaceAll(' ', '')}`
// Feature lines that name a technique, listed as "Craft" (the rest are fabric, palette and silhouette).
const CRAFT = /hand|embroider|paint|print|mirror|bead|button|shell|thread|tassel|work/i
const eyebrow = 'text-xs font-semibold uppercase tracking-[0.16em] text-gold-deep'

export default function Product() {
  const { slug } = useParams()
  const { data: p, error } = useApi(`/products/${slug}`)

  useEffect(() => { if (p) document.title = `${p.name} (${p.code}) | Rangvanat` }, [p])
  // Plain ground like the shop: the linen texture stays on Home only (index.css, html[data-plain]).
  useEffect(() => {
    document.documentElement.dataset.plain = ''
    return () => { delete document.documentElement.dataset.plain }
  }, [])

  if (error) {
    return (
      <section className="container-x grid min-h-[60dvh] place-content-center text-center">
        <h1 className="text-5xl md:text-6xl">Piece not found</h1>
        <p className="mt-4 text-ink-soft">This piece may have moved, or is no longer in the collection.</p>
        <Button to="/shop" size="lg" className="mx-auto mt-8">Browse the collection</Button>
      </section>
    )
  }

  return (
    <>
      <div className="container-x pt-6 md:pt-8">
        <nav aria-label="Breadcrumb" className="text-sm text-ink-soft">
          <ol className="flex flex-wrap items-center gap-2">
            <li><Link to="/" className="transition-colors hover:text-maroon">Home</Link></li>
            <li aria-hidden>/</li>
            <li><Link to="/shop" className="transition-colors hover:text-maroon">Shop</Link></li>
            {p && <>
              <li aria-hidden>/</li>
              <li><Link to={`/category/${p.category.slug}`} className="transition-colors hover:text-maroon">{p.category.name}</Link></li>
              <li aria-hidden>/</li>
              <li aria-current="page" className="text-ink">{p.name}</li>
            </>}
          </ol>
        </nav>
      </div>

      {p ? <>
        <Summary key={p._id} p={p} />
        <Information p={p} />
        <Related p={p} />
      </> : <SummarySkeleton />}
    </>
  )
}

/* Top of the page: photos on the left; name, price, size, stock, add to bag and share on the right. */
function Summary({ p }) {
  const { add } = useCart()
  const [size, setSize] = useState(p.sizes.length === 1 ? p.sizes[0] : '')
  const [qty, setQty] = useState(1)
  const [missing, setMissing] = useState(false)
  const [added, setAdded] = useState(false)
  const timer = useRef(null)
  useEffect(() => () => clearTimeout(timer.current), [])

  const needsSize = p.sizes.length > 0
  const soldOut = p.inStock === false
  const enquire = waLink(`Hi Rangvanat, I'm interested in ${p.name} (${p.code})${size ? `, size ${size}` : ''}.`)

  const addToBag = () => {
    if (needsSize && !size) { setMissing(true); return }
    add({ product: { _id: p._id, slug: p.slug, code: p.code, name: p.name, price: p.price, image: p.images[0] }, size, qty })
    setAdded(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setAdded(false), 2600)
  }

  return (
    <section className="container-x grid gap-10 pb-16 pt-6 md:pt-8 lg:grid-cols-[minmax(0,520px)_1fr] lg:gap-14 xl:gap-20">
      <Gallery images={p.images} alt={`${p.name}, ${p.type}`} />

      <div className="lg:pt-2">
        <p className={eyebrow}>{p.category.name}</p>
        <h1 className="mt-3 text-[2.4rem] leading-[1.05] md:text-5xl">{p.name}</h1>
        {p.tagline && <p className="mt-3 font-display text-xl italic text-ink-soft">{p.tagline}</p>}
        <p className="mt-6 text-[2rem] font-semibold leading-none text-maroon">{inr(p.price)}</p>

        <div className="mt-8 border-t border-line pt-6">
          {needsSize ? (
            <div role="group" aria-labelledby="size-label">
              <div className="flex items-baseline justify-between gap-4">
                <p id="size-label" className="text-sm font-semibold text-ink">
                  Size{size && <span className="ml-1.5 font-normal text-ink-soft">{size}</span>}
                </p>
                <a href={waLink(`Hi Rangvanat, I'd like a custom fit for ${p.name} (${p.code}).`)} target="_blank" rel="noreferrer"
                  className="text-sm font-medium text-maroon underline-offset-4 hover:underline">Need a custom fit?</a>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {p.sizes.map((s) => (
                  <button key={s} type="button" aria-pressed={size === s} onClick={() => { setSize(s); setMissing(false) }}
                    className={`h-11 min-w-14 rounded-md border px-4 text-sm font-medium transition-[background-color,border-color,color,transform] duration-200 ease-(--ease-silk) active:scale-95 ${size === s ? 'border-maroon bg-maroon text-cream-soft' : 'border-line bg-cream-soft text-ink hover:border-maroon hover:text-maroon'}`}>
                    {s}
                  </button>
                ))}
              </div>
              {missing && <p role="alert" className="mt-3 text-sm font-medium text-maroon">Please choose a size first.</p>}
            </div>
          ) : (
            <p className="text-sm"><span className="font-semibold text-ink">Size</span><span className="ml-1.5 text-ink-soft">One size</span></p>
          )}

          {/* Availability and SKU, side by side as in a product spec line. */}
          <dl className="mt-6 flex flex-wrap gap-x-12 gap-y-2 text-sm">
            <div className="flex gap-2">
              <dt className="font-semibold text-ink">Availability:</dt>
              <dd className={soldOut ? 'text-ink-soft' : 'text-ink'}>{soldOut ? 'Sold out' : 'In stock'}</dd>
            </div>
            <div className="flex gap-2"><dt className="font-semibold text-ink">SKU:</dt><dd className="text-ink">{p.code}</dd></div>
          </dl>

          <div className="mt-6 flex gap-3">
            <div className="flex h-12 shrink-0 items-center rounded-md border border-line bg-cream-soft" role="group" aria-label="Quantity">
              <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1} aria-label="Decrease quantity"
                className="grid size-12 place-items-center text-lg text-ink transition-colors hover:text-maroon disabled:opacity-35">−</button>
              <span className="w-8 text-center font-medium tabular-nums" aria-live="polite">{qty}</span>
              <button type="button" onClick={() => setQty((q) => Math.min(MAX_QTY, q + 1))} disabled={qty >= MAX_QTY} aria-label="Increase quantity"
                className="grid size-12 place-items-center text-lg text-ink transition-colors hover:text-maroon disabled:opacity-35">+</button>
            </div>
            <Button size="lg" className="flex-1" onClick={addToBag} disabled={soldOut}>
              {soldOut ? 'Sold out' : added ? <><TickSquare size={20} /> Added to bag</> : 'Add to bag'}
            </Button>
          </div>
          <Button href={enquire} target="_blank" rel="noreferrer" variant="outline" size="lg" className="mt-3 w-full">
            <WhatsappLogo size={20} weight="fill" /> Enquire on WhatsApp
          </Button>
          <p className="sr-only" role="status">{added ? `${p.name} added to your bag` : ''}</p>
        </div>

        {/* Three facts true of every piece (all 36 list "Crafted in India" in their booklet features). */}
        <ul className="mt-6 grid grid-cols-3 gap-3 rounded-md border border-line bg-cream-soft/60 px-3 py-5 text-center text-xs font-medium leading-snug text-ink sm:text-sm">
          {[[ShieldDone, 'Authentic Khadi'], [People, 'Finished by women artisans'], [Location, 'Made in India']].map(([Icon, label]) => (
            <li key={label} className="grid justify-items-center gap-2"><span className="flex text-gold-deep"><Icon size={24} /></span>{label}</li>
          ))}
        </ul>
      </div>
    </section>
  )
}

// Main photo, with the thumbnail column to its right once a piece has more than one photo.
function Gallery({ images, alt }) {
  const [index, setIndex] = useState(0)
  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-start">
      <div className="flex-1 overflow-hidden bg-cream-soft ring-1 ring-line">
        <img src={images[index]} alt={alt} width="600" height="800" fetchPriority="high" className="aspect-[3/4] w-full object-cover object-top" />
      </div>
      {images.length > 1 && (
        <div className="flex gap-3 md:flex-col" role="group" aria-label="Product photos">
          {images.map((src, k) => (
            <button key={src} type="button" onClick={() => setIndex(k)} aria-label={`Photo ${k + 1}`} aria-pressed={k === index}
              className={`w-16 shrink-0 overflow-hidden ring-1 transition md:w-20 ${k === index ? 'ring-maroon' : 'ring-line opacity-70 hover:opacity-100'}`}>
              <img src={src} alt="" className="aspect-[3/4] w-full object-cover object-top" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

/* Middle of the page: tabbed description on the left, additional information on the right. */
function Information({ p }) {
  const craft = p.features.filter((f) => CRAFT.test(f) && !/^100%/.test(f))
  const tabs = [
    ['description', 'Description', (
      <>
        {p.story && <p>{p.story}</p>}
        <p className={`font-medium text-ink ${p.story ? 'mt-6' : ''}`}>Product details</p>
        <ul className="mt-3 grid gap-2">{p.features.map((f) => <li key={f} className="flex gap-3"><Dot />{f}</li>)}</ul>
      </>
    )],
    ...(p.inspiredBy?.length ? [['inspired', 'Inspired by', (
      <ul className="grid gap-2">{p.inspiredBy.map((t) => <li key={t} className="flex gap-3"><Dot />{t}</li>)}</ul>
    )]] : []),
    ['delivery', 'Delivery & returns', (
      <>
        {/* shortcut: policy texts are not written yet; this points to the team until the client supplies them */}
        <p>For delivery times, care advice and returns on this piece, talk to our Bardoli team. We reply on WhatsApp, or call us.</p>
        <a href={tel(PHONES[0])} className="mt-4 inline-flex items-center gap-2 font-medium text-maroon underline-offset-4 hover:underline">
          <Call size={18} /> {PHONES[0]}
        </a>
      </>
    )],
  ]
  const info = [
    ['Product code', p.code],
    ['Category', p.category.name],
    ['Type', p.type],
    ['Sizes', p.sizes.length ? p.sizes.join(', ') : 'One size'],
    ...(craft.length ? [['Craft', craft.join(' · ')]] : []),
    ['Made in', 'India'],
  ]
  return (
    <section className="border-t border-line py-16">
      <div className="container-x grid gap-14 lg:grid-cols-[1.6fr_1fr] lg:gap-20">
        <Tabs tabs={tabs} />
        <div>
          <h2 className="text-3xl">Additional information</h2>
          <dl className="mt-6 grid gap-5">
            {info.map(([k, v]) => (
              <div key={k}>
                <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-ink">{k}</dt>
                <dd className="mt-1.5 leading-relaxed text-ink-soft">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}

// Tabs (WAI-ARIA pattern): arrow keys, Home and End move between tabs.
function Tabs({ tabs }) {
  const [active, setActive] = useState(tabs[0][0])
  const refs = useRef({})
  const onKey = (e) => {
    const i = tabs.findIndex(([id]) => id === active)
    const next = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key]
    if (next == null) return
    e.preventDefault()
    const id = tabs[(next + tabs.length) % tabs.length][0]
    setActive(id)
    refs.current[id]?.focus()
  }
  return (
    <div>
      <div role="tablist" aria-label="Product information" onKeyDown={onKey} className="flex gap-5 overflow-x-auto border-b border-line [scrollbar-width:none] sm:gap-8">
        {tabs.map(([id, label]) => (
          <button key={id} ref={(el) => { refs.current[id] = el }} type="button" role="tab" id={`tab-${id}`} aria-controls={`panel-${id}`}
            aria-selected={id === active} tabIndex={id === active ? 0 : -1} onClick={() => setActive(id)}
            className={`relative -mb-px whitespace-nowrap pb-3.5 font-display text-lg transition-colors sm:text-2xl md:text-[1.7rem] ${id === active ? 'text-ink' : 'text-ink-soft/70 hover:text-ink'}`}>
            {label}
            <span aria-hidden className={`absolute inset-x-0 bottom-0 h-0.5 origin-left bg-maroon transition-transform duration-300 ease-(--ease-silk) ${id === active ? 'scale-x-100' : 'scale-x-0'}`} />
          </button>
        ))}
      </div>
      {tabs.map(([id, , body]) => (
        <div key={id} role="tabpanel" id={`panel-${id}`} aria-labelledby={`tab-${id}`} hidden={id !== active} className="pt-7 leading-relaxed text-ink-soft">
          {body}
        </div>
      ))}
    </div>
  )
}

const Dot = () => <span aria-hidden className="mt-[0.6em] size-1.5 shrink-0 rotate-45 bg-gold" />

function SummarySkeleton() {
  return (
    <div className="container-x grid gap-10 pb-20 pt-8 lg:grid-cols-[minmax(0,520px)_1fr] lg:gap-14 xl:gap-20" aria-hidden>
      <div className="aspect-[3/4] animate-pulse bg-line/50" />
      <div className="space-y-4">
        <div className="h-4 w-24 animate-pulse rounded-sm bg-line/50" />
        <div className="h-12 w-3/4 animate-pulse rounded-sm bg-line/50" />
        <div className="h-8 w-28 animate-pulse rounded-sm bg-line/50" />
        <div className="h-12 w-full animate-pulse rounded-md bg-line/50" />
      </div>
    </div>
  )
}

/* Bottom: a sliding row of related pieces. Same category first, topped up with featured pieces when the
   category is small (sarees has two). */
function Related({ p }) {
  const { data: same } = useApi(`/products?category=${p.category.slug}&limit=10`)
  const { data: featured } = useApi('/products?featured=1&limit=10')
  const track = useRef(null)
  const [edge, setEdge] = useState({ start: true, end: false })
  const ready = same && featured
  const picks = ready
    ? [...same.items, ...featured.items].filter((x, k, all) => x._id !== p._id && all.findIndex((y) => y._id === x._id) === k).slice(0, 10)
    : []
  const onScroll = () => {
    const t = track.current
    if (t) setEdge({ start: t.scrollLeft < 8, end: t.scrollLeft + t.clientWidth > t.scrollWidth - 8 })
  }
  useEffect(onScroll, [ready])
  const scroll = (dir) => track.current.scrollBy({ left: dir * track.current.clientWidth * 0.9, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  const card = 'w-[calc((100%-1rem)/2)] shrink-0 snap-start md:w-[calc((100%-3rem)/3)] lg:w-[calc((100%-4.5rem)/4)]'
  const arrow = 'border border-line bg-cream-soft shadow-[0_10px_24px_-14px_rgba(95,28,0,0.5)] hover:border-maroon disabled:opacity-0!'

  return (
    <section className="border-t border-line py-16 md:py-20">
      <div className="container-x">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-4xl md:text-5xl">You may also like</h2>
          <Link to={`/category/${p.category.slug}`} className="text-sm font-semibold text-maroon underline-offset-4 hover:underline">More {p.category.name.toLowerCase()}</Link>
        </div>
        <div className="relative mt-10">
          <div ref={track} onScroll={onScroll} className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 [scrollbar-width:none] md:gap-6">
            {ready ? picks.map((x) => <ProductCard key={x._id} product={x} className={card} />)
              : Array.from({ length: 4 }, (_, k) => <ProductCardSkeleton key={k} className={card} />)}
          </div>
          {/* Arrows sit on the row's edges, level with the photos; hidden at each end. */}
          <IconButton label="Previous pieces" onClick={() => scroll(-1)} disabled={edge.start} className={`absolute! -left-4 top-[38%] hidden! -translate-y-1/2 md:grid! xl:-left-6 ${arrow}`}><ArrowLeft size={20} /></IconButton>
          <IconButton label="Next pieces" onClick={() => scroll(1)} disabled={edge.end} className={`absolute! -right-4 top-[38%] hidden! -translate-y-1/2 md:grid! xl:-right-6 ${arrow}`}><ArrowRight size={20} /></IconButton>
        </div>
      </div>
    </section>
  )
}
