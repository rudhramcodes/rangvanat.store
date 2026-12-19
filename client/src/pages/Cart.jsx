import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { WhatsappLogo } from '@phosphor-icons/react'
import { useApi, inr } from '../lib/api'
import { useCart } from '../lib/cart'
import { waLink } from '../lib/site'
import { Button } from '../components/ui'
import { ArrowLeft, Bag2, CloseSquare } from '../components/icons'
import ProductCard, { ProductCardSkeleton } from '../components/ProductCard'

const MAX_QTY = 10 // the cart caps a line at 10

export default function Cart() {
  const { items, add, setQty, remove, clear } = useCart()
  // Live catalogue, so each line shows today's price and stock rather than the price saved when it was added.
  // shortcut: one request for up to 100 products; switch to a priced-cart endpoint when the catalogue grows.
  const { data, error } = useApi('/products?limit=100')
  const [removed, setRemoved] = useState(null)
  const [coupon, setCoupon] = useState('') // saved code, sent with the order
  const timer = useRef(null)

  useEffect(() => { document.title = 'Your bag | Rangvanat' }, [])
  useEffect(() => {
    document.documentElement.dataset.plain = ''
    return () => { delete document.documentElement.dataset.plain; clearTimeout(timer.current) }
  }, [])

  const live = (line) => data?.items.find((x) => x._id === line.product._id)
  const lines = items.map((line) => {
    const p = live(line)
    // Unavailable: gone from the catalogue, sold out, or the saved size is no longer offered.
    const unavailable = data ? !p || p.inStock === false || (p.sizes.length > 0 && !p.sizes.includes(line.size)) : false
    return { line, p, unavailable, price: p?.price ?? line.product.price }
  })
  const buyable = lines.filter((l) => !l.unavailable)
  const count = buyable.reduce((n, l) => n + l.line.qty, 0)
  const subtotal = buyable.reduce((n, l) => n + l.price * l.line.qty, 0)
  const blocked = lines.some((l) => l.unavailable)

  // `removed` holds the lines just taken out (one, or the whole bag), so Undo can put them back.
  const forget = (lines) => {
    setRemoved(lines)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setRemoved(null), 6000)
  }
  const removeLine = (line) => { remove(line); forget([line]) }
  const clearBag = () => { forget(items); clear() }
  const undo = () => { removed.forEach(add); setRemoved(null) }

  const order = waLink(['Hi Rangvanat, I would like to order:',
    ...buyable.map(({ line }) => `• ${line.product.name} (${line.product.code})${line.size ? `, size ${line.size}` : ''} × ${line.qty}`),
    `Subtotal: ${inr(subtotal)}`,
    ...(coupon ? [`Coupon code: ${coupon}`] : [])].join('\n'))

  return (
    <>
      <div className="container-x pt-6 md:pt-8">
        <nav aria-label="Breadcrumb" className="text-sm text-ink-soft">
          <ol className="flex flex-wrap items-center gap-2">
            <li><Link to="/" className="transition-colors hover:text-maroon">Home</Link></li>
            <li aria-hidden>/</li>
            <li aria-current="page" className="text-ink">Your bag</li>
          </ol>
        </nav>
        {/* Visible title removed by design; the breadcrumb names the page, this keeps it for screen readers. */}
        <h1 className="sr-only">Your bag</h1>
      </div>

      {removed && (
        <div className="container-x mt-6">
          <p role="status" className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-line bg-cream-soft px-4 py-3 text-sm text-ink">
            <span>{removed.length === 1 ? <><span className="font-medium">{removed[0].product.name}</span> was removed from your bag.</> : 'Your shopping bag was cleared.'}</span>
            <button type="button" onClick={undo} className="font-semibold text-maroon underline-offset-4 hover:underline">Undo</button>
          </p>
        </div>
      )}

      {items.length === 0 ? <Empty /> : (
        <section className="container-x grid gap-10 pb-20 pt-10 md:pt-14 lg:grid-cols-[1fr_380px] lg:gap-14 xl:gap-20">
          <div>
            {/* Column labels for the line table on wide screens. */}
            <div className="hidden grid-cols-[1fr_120px_130px_110px] gap-6 border-b border-line pb-3 text-xs font-semibold uppercase tracking-[0.12em] text-ink-soft md:grid">
              <span>Product</span><span>Price</span><span>Quantity</span><span className="text-right">Total</span>
            </div>
            <ul>
              {lines.map(({ line, p, unavailable, price }) => (
                <Line key={`${line.product._id}-${line.size}`} line={line} price={price} unavailable={unavailable} slug={p?.slug ?? line.product.slug}
                  onQty={(q) => setQty(line, Math.min(MAX_QTY, Math.max(1, q)))} onRemove={() => removeLine(line)} />
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
              <Link to="/shop" className="group inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-maroon">
                <span className="flex transition-transform duration-300 ease-(--ease-silk) group-hover:-translate-x-1"><ArrowLeft size={18} /></span>
                Continue shopping
              </Link>
              <button type="button" onClick={clearBag}
                className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-ink-soft transition-colors hover:text-maroon">
                <CloseSquare size={18} /> Clear shopping bag
              </button>
            </div>
          </div>

          <aside aria-labelledby="summary-title" className="lg:sticky lg:top-[calc(var(--chrome)-12px)] lg:self-start">
            <h2 id="summary-title" className="font-sans text-2xl font-bold uppercase tracking-[0.02em] text-ink">Summary</h2>
            <div className="mt-5 rounded-xl border border-line bg-white/70 px-5 pt-2">
              <dl className="divide-y divide-dashed divide-line text-[0.95rem]">
                <div className="grid gap-3 py-4">
                  {[['Total items', count], ['Sub total', data || !error ? inr(subtotal) : '—'], ['Est. delivery', 'At checkout']].map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-4">
                      <dt className="text-ink-soft">{k}</dt>
                      <dd className={`text-right font-medium tabular-nums ${k === 'Est. delivery' ? 'text-ink-soft' : 'text-ink'}`}>{v}</dd>
                    </div>
                  ))}
                </div>
                <div className="flex items-baseline justify-between gap-4 py-4">
                  <dt className="font-medium text-ink">Estimated total</dt>
                  <dd className="text-xl font-semibold tabular-nums text-ink">{inr(subtotal)}</dd>
                </div>
              </dl>
              <Coupon saved={coupon} onSave={setCoupon} />
            </div>
            {blocked && <p role="alert" className="mt-4 text-sm font-medium text-maroon">Remove the pieces marked unavailable to continue.</p>}
            {error && <p role="alert" className="mt-4 text-sm text-ink-soft">Prices couldn’t be refreshed; the final total is confirmed at checkout.</p>}
            <Button to={blocked || !count ? undefined : '/checkout'} disabled={blocked || !count} size="lg"
              className="mt-5 w-full rounded-full! bg-maroon-deep! uppercase tracking-[0.08em] hover:bg-ink!">Checkout</Button>
            <Button href={order} target="_blank" rel="noreferrer" variant="outline" size="lg"
              className="mt-3 w-full rounded-full! border-line! bg-white/60 uppercase tracking-[0.08em] text-ink! hover:border-maroon! hover:bg-cream-soft! hover:text-maroon!">
              <WhatsappLogo size={20} weight="fill" className="text-[#25d366]" /> Order on WhatsApp
            </Button>
          </aside>
        </section>
      )}
    </>
  )
}

/* Coupon box. shortcut: there is no coupon system yet, so a code is saved and sent with the order for the team
   to apply when they confirm it; no discount is shown here. Wire to a coupon endpoint when one exists. */
function Coupon({ saved, onSave }) {
  const [code, setCode] = useState(saved)
  const [msg, setMsg] = useState(saved ? 'saved' : '')
  const submit = (e) => {
    e.preventDefault()
    const c = code.trim().toUpperCase()
    if (!c) { setMsg('empty'); return }
    if (!/^[A-Z0-9-]{3,20}$/.test(c)) { setMsg('invalid'); return }
    setCode(c); onSave(c); setMsg('saved')
  }
  return (
    <form onSubmit={submit} noValidate className="-mx-5 rounded-b-xl border-t border-line bg-cream/60 px-5 py-4">
      <label htmlFor="coupon" className="sr-only">Coupon code</label>
      <div className="flex items-center rounded-full border border-line bg-white p-1 transition-[border-color,box-shadow] focus-within:border-maroon focus-within:shadow-[0_0_0_3px_rgb(140_41_1/0.12)]">
        <input id="coupon" value={code} onChange={(e) => { setCode(e.target.value); setMsg('') }} placeholder="Coupon Code"
          autoComplete="off" spellCheck={false} aria-describedby="coupon-msg" aria-invalid={msg === 'invalid' || msg === 'empty'}
          className="h-10 min-w-0 flex-1 bg-transparent pl-4 text-[0.95rem] uppercase text-ink outline-none placeholder:normal-case placeholder:text-ink-soft/70" />
        <button type="submit" className="h-10 shrink-0 rounded-full bg-maroon-deep px-5 text-xs font-semibold uppercase tracking-[0.1em] text-cream-soft transition-[background-color,transform] duration-200 hover:bg-ink active:scale-95">
          Apply
        </button>
      </div>
      <p id="coupon-msg" role="status" className={`px-1 text-sm empty:hidden ${msg === 'saved' ? 'mt-2 text-ink-soft' : 'mt-2 text-maroon'}`}>
        {msg === 'saved' && <>Code <span className="font-semibold text-ink">{saved}</span> saved. We’ll apply it when we confirm your order.</>}
        {msg === 'empty' && 'Enter a coupon code first.'}
        {msg === 'invalid' && 'Coupon codes use letters and numbers only (3–20 characters).'}
      </p>
    </form>
  )
}

function Line({ line, price, unavailable, slug, onQty, onRemove }) {
  const { product, size, qty } = line
  const to = `/product/${slug}`
  return (
    <li className="grid grid-cols-[88px_1fr] gap-x-4 gap-y-3 border-b border-line py-6 md:grid-cols-[1fr_120px_130px_110px] md:items-center md:gap-6">
      <div className="flex gap-4 md:col-span-1">
        <Link to={to} className="block w-[88px] shrink-0 overflow-hidden bg-cream-soft ring-1 ring-line md:w-24">
          <img src={product.image} alt={product.name} loading="lazy" className={`aspect-[3/4] w-full object-cover object-top ${unavailable ? 'opacity-50' : ''}`} />
        </Link>
        <div className="hidden min-w-0 md:block"><LineText product={product} size={size} to={to} unavailable={unavailable} onRemove={onRemove} /></div>
      </div>

      {/* Phones: details beside the photo, then price, quantity and total under it. */}
      <div className="min-w-0 md:hidden"><LineText product={product} size={size} to={to} unavailable={unavailable} onRemove={onRemove} price={price} /></div>

      <p className="hidden tabular-nums text-ink md:block">{inr(price)}</p>
      <div className="col-span-2 flex items-center justify-between gap-4 md:col-span-1 md:block">
        <Stepper qty={qty} onQty={onQty} disabled={unavailable} label={product.name} />
        <p className="font-semibold tabular-nums text-maroon md:hidden">{unavailable ? '—' : inr(price * qty)}</p>
      </div>
      <p className="hidden text-right font-semibold tabular-nums text-maroon md:block">{unavailable ? '—' : inr(price * qty)}</p>
    </li>
  )
}

function LineText({ product, size, to, unavailable, onRemove, price }) {
  return (
    <>
      <p className="text-xs font-medium text-ink-soft">{product.code}</p>
      <Link to={to} className="mt-0.5 block font-medium leading-snug text-ink transition-colors hover:text-maroon">{product.name}</Link>
      <p className="mt-1 text-sm text-ink-soft">Size: {size || 'One size'}</p>
      {price != null && <p className="mt-1 text-sm tabular-nums text-ink">{inr(price)}</p>}
      {unavailable && <p className="mt-1.5 inline-block rounded-md bg-maroon/10 px-2 py-0.5 text-xs font-semibold text-maroon">No longer available</p>}
      <button type="button" onClick={onRemove} aria-label={`Remove ${product.name} from your bag`}
        className="mt-2 inline-flex min-h-9 items-center gap-1.5 text-sm text-ink-soft transition-colors hover:text-maroon">
        <CloseSquare size={16} /> Remove
      </button>
    </>
  )
}

function Stepper({ qty, onQty, disabled, label }) {
  const btn = 'grid size-10 place-items-center text-lg text-ink transition-colors hover:text-maroon disabled:opacity-35'
  return (
    <div className={`inline-flex h-10 items-center rounded-md border border-line bg-cream-soft ${disabled ? 'opacity-50' : ''}`} role="group" aria-label={`Quantity of ${label}`}>
      <button type="button" onClick={() => onQty(qty - 1)} disabled={disabled || qty <= 1} aria-label="Decrease quantity" className={btn}>−</button>
      <span className="w-7 text-center text-sm font-medium tabular-nums" aria-live="polite">{qty}</span>
      <button type="button" onClick={() => onQty(qty + 1)} disabled={disabled || qty >= MAX_QTY} aria-label="Increase quantity" className={btn}>+</button>
    </div>
  )
}

function Empty() {
  const { data } = useApi('/products?featured=1&limit=4')
  return (
    <section className="container-x pb-20">
      <div className="mx-auto max-w-md py-16 text-center">
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-maroon/8 text-maroon"><Bag2 size={30} /></span>
        <h2 className="mt-6 text-3xl md:text-4xl">Your bag is empty</h2>
        <p className="mt-3 text-ink-soft">Pieces you add will wait here. Start with the collection, handcrafted in Authentic Khadi.</p>
        <Button to="/shop" size="lg" className="mt-8">Shop the collection</Button>
      </div>
      <div className="border-t border-line pt-14">
        <h2 className="text-3xl md:text-4xl">Signature pieces</h2>
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-4">
          {data ? data.items.map((p) => <ProductCard key={p._id} product={p} />) : Array.from({ length: 4 }, (_, k) => <ProductCardSkeleton key={k} />)}
        </div>
      </div>
    </section>
  )
}
