import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { useApi } from '../lib/api'
import { useCart } from '../lib/cart'
import { CRAFTS } from '../lib/site'
import { Button, IconButton } from '../components/ui'
import { ArrowRight, ChevronDown, ChevronLeft, ChevronRight, CloseSquare, Filter } from '../components/icons'
import ProductCard, { ProductCardSkeleton } from '../components/ProductCard'

/* One page for /shop, /shop?q=… and /category/:slug. The whole catalogue is fetched once (36 pieces) and
   filtered here, so switching category or filter is instant and every option can show its count.
   shortcut: loads at most 100 products in one request; move filtering to the API when the catalogue outgrows that. */

const PER_PAGE = [12, 24, 48] // multiples of 3 and 4, so pages fill whole rows in either grid size
const SORTS = [['featured', 'Featured'], ['new', 'New in'], ['price', 'Price: low to high'], ['-price', 'Price: high to low']]
const SORTERS = {
  featured: (a, b) => b.featured - a.featured || a.code.localeCompare(b.code),
  new: (a, b) => b.createdAt.localeCompare(a.createdAt),
  price: (a, b) => a.price - b.price,
  '-price': (a, b) => b.price - a.price,
}
const BANDS = [['0-5000', 'Under ₹5,000', 0, 5000], ['5000-10000', '₹5,000 – ₹10,000', 5000, 10000], ['10000-15000', '₹10,000 – ₹15,000', 10000, 15000], ['15000', '₹15,000 and above', 15000, Infinity]]
const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL']
const CRAFT_MATCH = { painted: /paint/i, embroidery: /embroider/i, print: /print/i, mirror: /mirror/i }
// One line per category, from the booklet.
const ABOUT = {
  'co-ord-sets': 'Hand-painted, embroidered and printed co-ord sets in Authentic Khadi.',
  jackets: 'Mirror work, folk hand painting and denim Khadi, cut as statement jackets.',
  dresses: 'Long and midi dresses with Tree of Life embroidery and heritage prints.',
  bottoms: 'Flared bottoms in hand-painted Khadi and raw denim Khadi.',
  sarees: 'Patola and Ramayana stories, carried onto Khadi drapes.',
  dupattas: 'Krishna, Jamdani, Warli and Pichwai, told on Khadi dupattas.',
  menswear: 'Modi jackets in Authentic Khadi and raw denim Khadi.',
  'designer-fabrics': 'Authentic Khadi fabrics with folk illustration, for bespoke and designer pieces.',
}
const LISTS = ['price', 'size', 'craft']

const words = (p) => [p.name, p.type, ...(p.features || [])].join(' ')
const TESTS = {
  category: (p, v) => p.category?.slug === v,
  price: (p, vs) => vs.some((k) => { const b = BANDS.find((x) => x[0] === k); return b && p.price >= b[2] && p.price < b[3] }),
  size: (p, vs) => vs.some((s) => p.sizes?.includes(s)),
  craft: (p, vs) => vs.some((c) => CRAFT_MATCH[c]?.test(words(p))),
  stock: (p) => p.inStock !== false,
  saved: (p, ids) => ids.has(p._id),
}
const isOn = (v) => (Array.isArray(v) ? v.length > 0 : Boolean(v))
// `skip` leaves one filter out, so that filter's own options count what picking them would show.
const apply = (items, f, skip) => items.filter((p) => Object.entries(f).every(([k, v]) => k === skip || !isOn(v) || TESTS[k](p, v)))
const countBy = (items, f, key, test) => apply(items, f, key).filter(test).length

export default function Shop() {
  const { slug } = useParams()
  const [params, setParams] = useSearchParams()
  const { saved } = useCart()
  const q = params.get('q')?.trim() || ''
  const sort = SORTERS[params.get('sort')] ? params.get('sort') : 'featured'
  const f = {
    category: slug || '',
    ...Object.fromEntries(LISTS.map((k) => [k, params.get(k)?.split(',').filter(Boolean) ?? []])),
    stock: params.get('stock') === '1',
    saved: params.get('saved') === '1' && new Set(saved),
  }

  const { data, error } = useApi(`/products?limit=100${q ? `&q=${encodeURIComponent(q)}` : ''}`)
  const { data: categories = [] } = useApi('/categories')
  const items = data?.items ?? []
  const results = apply(items, f).sort(SORTERS[sort])
  const category = categories.find((c) => c.slug === slug)
  const active = LISTS.reduce((n, k) => n + f[k].length, 0) + (f.stock ? 1 : 0) + (f.saved ? 1 : 0)

  const [sidebar, setSidebar] = useState(true)
  const [drawer, setDrawer] = useState(false)
  const closeDrawer = useCallback(() => setDrawer(false), []) // stable, so the open drawer keeps focus while filters change
  const [dense, setDense] = useState(false)
  const editorial = !slug && !q && !active
  const per = PER_PAGE.includes(Number(params.get('show'))) ? Number(params.get('show')) : PER_PAGE[0]
  const pages = Math.max(1, Math.ceil(results.length / per))
  const page = Math.min(Math.max(Number.parseInt(params.get('page'), 10) || 1, 1), pages)
  const start = (page - 1) * per
  const end = Math.min(page * per, results.length)
  const grid = useRef(null)

  const title = category?.name ?? (slug ? 'Collection' : q ? `“${q}”` : f.saved ? 'Saved pieces' : 'Shop all')
  useEffect(() => { document.title = `${q && !slug ? `Search: ${q}` : title} | Rangvanat` }, [title, q, slug])

  // Any filter or sort change starts again from page 1.
  const update = (fn) => setParams((p) => { const next = new URLSearchParams(p); next.delete('page'); fn(next); return next }, { replace: true, preventScrollReset: true })
  const toggle = (key, value) => update((p) => {
    const list = f[key].includes(value) ? f[key].filter((x) => x !== value) : [...f[key], value]
    if (list.length) p.set(key, list.join(',')); else p.delete(key)
  })
  const setFlag = (key, on) => update((p) => (on ? p.set(key, '1') : p.delete(key)))
  const clearAll = () => update((p) => { LISTS.forEach((k) => p.delete(k)); p.delete('stock'); p.delete('saved') })
  const rest = new URLSearchParams(params)
  rest.delete('page')
  const keep = rest.size ? `?${rest}` : ''
  const pageHref = (n) => { const p = new URLSearchParams(rest); if (n > 1) p.set('page', n); return { search: p.size ? `?${p}` : '' } }

  // A new page brings the top of the grid into view (not on first load).
  const shownPage = useRef(page)
  useEffect(() => {
    if (shownPage.current === page) return
    shownPage.current = page
    grid.current?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' })
  }, [page])

  const catCount = (s) => countBy(items, f, 'category', (p) => !s || p.category?.slug === s)
  const filters = { items, f, toggle, setFlag, saved }
  const chips = [
    ...f.price.map((k) => [k, BANDS.find((b) => b[0] === k)?.[1], () => toggle('price', k)]),
    ...f.size.map((s) => [s, `Size ${s}`, () => toggle('size', s)]),
    ...f.craft.map((c) => [c, CRAFTS.find((x) => x.q === c)?.label, () => toggle('craft', c)]),
    ...(f.stock ? [['stock', 'In stock', () => setFlag('stock', false)]] : []),
    ...(f.saved ? [['saved', 'Saved', () => setFlag('saved', false)]] : []),
  ].filter(([, label]) => label)

  const cols = dense ? 'lg:grid-cols-4' : 'lg:grid-cols-3'

  return (
    <>
      {/* Collection header */}
      <section className="border-b border-line">
        <div className="container-x pb-6 pt-6 md:pb-8 md:pt-8">
          <nav aria-label="Breadcrumb" className="text-sm text-ink-soft">
            <ol className="flex flex-wrap items-center gap-2">
              <li><Link to="/" className="transition-colors hover:text-maroon">Home</Link></li>
              <li aria-hidden>/</li>
              {slug ? <>
                <li><Link to="/shop" className="transition-colors hover:text-maroon">Shop</Link></li>
                <li aria-hidden>/</li>
                <li aria-current="page" className="text-ink">{title}</li>
              </> : <li aria-current="page" className="text-ink">Shop</li>}
            </ol>
          </nav>
          <div className="mt-5 max-w-2xl">
              {q && !slug && <p className="eyebrow">Search results</p>}
              <h1 className="mt-2 text-[2.4rem] leading-none md:text-[3.4rem]">{title}</h1>
              <p className="mt-3 text-lg leading-relaxed text-ink-soft">
                {ABOUT[slug] ?? (q ? 'Pieces whose name, craft or story mention your search.' : f.saved ? 'The pieces you marked with a heart, kept in this browser.' : 'Authentic Khadi designer wear, hand-finished by women artisans in Bardoli.')}
              </p>
          </div>

          {/* Category rail: scrolls sideways on small screens, wraps on wide ones. */}
          {categories.length > 0 && (
            <ul className="-mx-5 mt-6 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0">
              <li><CategoryChip to={`/shop${keep}`} current={!slug} label="All" count={data && catCount('')} /></li>
              {categories.map((c) => <li key={c._id}><CategoryChip to={`/category/${c.slug}${keep}`} current={slug === c.slug} label={c.name} count={data && catCount(c.slug)} /></li>)}
            </ul>
          )}
        </div>
      </section>

      {/* Toolbar: scrolls away with the page. */}
      <div className="border-b border-line">
        <div className="container-x flex h-14 items-center gap-3">
          <Button variant="ghost" size="sm" onClick={() => setDrawer(true)} className="-ml-3.5 lg:hidden!" aria-haspopup="dialog">
            <Filter size={18} /> Filters{active > 0 && <span className="text-maroon">({active})</span>}
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setSidebar((v) => !v)} aria-expanded={sidebar} aria-controls="shop-filters" className="-ml-3.5 hidden! lg:inline-flex!">
            <Filter size={18} /> {sidebar ? 'Hide filters' : 'Show filters'}{active > 0 && <span className="text-maroon">({active})</span>}
          </Button>
          <p className="hidden text-sm text-ink-soft md:block" aria-live="polite">
            {data ? `${results.length} ${results.length === 1 ? 'piece' : 'pieces'}` : 'Loading…'}
          </p>
          <div className="ml-auto flex items-center gap-2">
            <Select label="Sort by" labelClass="hidden sm:block" options={SORTS} value={sort}
              onChange={(v) => update((p) => (v === 'featured' ? p.delete('sort') : p.set('sort', v)))} />
            <div className="hidden items-center gap-1 border-l border-line pl-3 lg:flex" role="group" aria-label="Grid size">
              <DensityButton cols={3} on={!dense} onClick={() => setDense(false)} />
              <DensityButton cols={4} on={dense} onClick={() => setDense(true)} />
            </div>
          </div>
        </div>
      </div>

      <div className="container-x py-8 md:py-10">
        <div className={`grid gap-10 ${sidebar ? 'lg:grid-cols-[240px_1fr] xl:gap-14' : ''}`}>
          {sidebar && (
            <aside id="shop-filters" aria-label="Filters" className="hidden lg:block">
              <div className="sticky top-[calc(var(--chrome)-12px)] max-h-[calc(100dvh-var(--chrome)-12px)] overflow-y-auto overscroll-contain pb-6 pr-2 [scrollbar-width:none]">
                <div className="flex h-9 items-center justify-between">
                  <h2 className="font-sans text-sm font-semibold uppercase tracking-[0.14em] text-ink">Filter by</h2>
                  {active > 0 && <button type="button" onClick={clearAll} className="text-sm font-medium text-maroon underline-offset-4 hover:underline">Clear all</button>}
                </div>
                <Filters {...filters} />
              </div>
            </aside>
          )}

          <div ref={grid} className="min-w-0 scroll-mt-[calc(var(--chrome)-12px)]">
            {chips.length > 0 && (
              <ul className="mb-7 flex flex-wrap items-center gap-2" aria-label="Active filters">
                {chips.map(([key, label, remove]) => (
                  <li key={key}>
                    <button type="button" onClick={remove} aria-label={`Remove filter: ${label}`}
                      className="group inline-flex h-9 items-center gap-1.5 rounded-md border border-line bg-cream-soft pl-3 pr-2 text-sm text-ink transition-colors hover:border-maroon hover:text-maroon active:scale-[0.97]">
                      {label}<span className="flex text-ink-soft group-hover:text-maroon"><CloseSquare size={16} /></span>
                    </button>
                  </li>
                ))}
                <li><button type="button" onClick={clearAll} className="h-9 px-2 text-sm font-medium text-maroon underline-offset-4 hover:underline">Clear all</button></li>
              </ul>
            )}

            {error ? (
              <State title="The collection couldn’t load" text="Please check your connection and try again.">
                <Button onClick={() => location.reload()} variant="outline">Try again</Button>
              </State>
            ) : !data ? (
              <div className={`grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 ${cols}`}>
                {Array.from({ length: 9 }, (_, k) => <ProductCardSkeleton key={k} />)}
              </div>
            ) : f.saved && !saved.length ? (
              <State title="No saved pieces yet" text="Tap the heart on any piece and it will wait for you here.">
                <Button to="/shop">Browse all pieces</Button>
              </State>
            ) : results.length === 0 ? (
              <State title="Nothing matches these filters" text="Try removing a filter, or browse the whole collection.">
                {active > 0 && <Button onClick={clearAll}>Clear filters</Button>}
                <Button to="/shop" variant="outline">Browse all pieces</Button>
              </State>
            ) : (
              <>
                {/* The editorial banner is a full-width row; grid-flow-dense backfills the row it interrupts, at any column count. */}
                <ul className={`grid grid-flow-row-dense grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 md:gap-y-12 ${cols}`}>
                  {results.slice(start, end).flatMap((p, k) => [
                    editorial && page === 1 && k === 6 && <li key="editorial" className="col-span-full"><Editorial /></li>,
                    <li key={p._id}><ProductCard product={p} /></li>,
                  ])}
                </ul>
                {/* Shown while there is more than the smallest page, so a bigger page size can always be undone. */}
                {results.length > PER_PAGE[0] && (
                  <Pagination page={page} pages={pages} from={start + 1} to={end} total={results.length} href={pageHref}
                    per={per} onPer={(n) => update((p) => (n === PER_PAGE[0] ? p.delete('show') : p.set('show', n)))} />
                )}
              </>
            )}
          </div>
        </div>
      </div>

      <FilterDrawer open={drawer} onClose={closeDrawer} onClear={clearAll} count={results.length} active={active}>
        <Filters {...filters} />
      </FilterDrawer>
    </>
  )
}

// Page numbers to show: first, last, and the current page with its neighbours; gaps become an ellipsis.
// pageList(5, 9) -> [1, '…4', 4, 5, 6, '…9', 9]; each '…n' string renders as an ellipsis.
function pageList(page, pages) {
  const near = [...new Set([1, page - 1, page, page + 1, pages])].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b)
  return near.flatMap((n, i) => (i && n - near[i - 1] > 1 ? [`…${n}`, n] : [n]))
}

function Pagination({ page, pages, from, to, total, href, per, onPer }) {
  // Editorial pagination: borderless text steps and serif page numbers; a short maroon rule marks the current page.
  const step = 'group inline-flex h-11 min-w-11 items-center justify-center gap-2 px-1 text-sm font-medium transition-[color,transform] duration-200 ease-(--ease-silk)'
  const rule = 'absolute inset-x-2.5 bottom-1.5 h-[2px] origin-center rounded-full bg-maroon transition-transform duration-300 ease-(--ease-silk)'
  const edge = (n, label, text, dir) => {
    const off = n < 1 || n > pages
    const arrow = <span className={`flex transition-transform duration-300 ease-(--ease-silk) ${off ? '' : dir < 0 ? 'group-hover:-translate-x-1' : 'group-hover:translate-x-1'}`}>{dir < 0 ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}</span>
    const word = <span className="hidden underline-offset-[6px] group-hover:underline sm:inline">{text}</span>
    const body = dir < 0 ? <>{arrow}{word}</> : <>{word}{arrow}</>
    return off
      ? <span aria-disabled="true" className={`${step} cursor-not-allowed text-ink-soft/40 [&_span]:no-underline!`}>{body}</span>
      : <Link to={href(n)} preventScrollReset aria-label={label} className={`${step} text-ink hover:text-maroon active:scale-[0.97]`}>{body}</Link>
  }
  return (
    <nav aria-label="Pagination" className="mt-16 flex flex-col items-center gap-5 border-t border-line pt-8 sm:flex-row sm:justify-between">
      <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-3 sm:flex-nowrap sm:justify-start">
        <p className="whitespace-nowrap text-sm text-ink-soft">
          Showing <span className="font-medium text-ink">{from}–{to}</span> of {total} pieces
        </p>
        {/* The label stays for screen readers only. */}
        <Select label="Pieces per page" labelClass="sr-only" options={PER_PAGE.map((n) => [n, String(n)])} value={per} onChange={onPer} width="gap-1.5!" menu="w-20" up />
      </div>
      {pages > 1 && <ul className="flex items-center gap-1 sm:gap-3">
        <li className="sm:mr-3">{edge(page - 1, 'Previous page', 'Previous', -1)}</li>
        {pageList(page, pages).map((n) => (typeof n === 'string'
          ? <li key={n} aria-hidden className="w-6 text-center font-display text-lg text-ink-soft">…</li>
          : (
            <li key={n}>
              <Link to={href(n)} preventScrollReset aria-label={`Page ${n}`} aria-current={n === page ? 'page' : undefined}
                className={`group relative grid size-11 place-items-center font-display text-xl tabular-nums transition-colors duration-200 ${n === page ? 'text-maroon' : 'text-ink-soft hover:text-ink'}`}>
                {String(n).padStart(2, '0')}
                <span aria-hidden className={`${rule} ${n === page ? 'scale-x-100' : 'scale-x-0 bg-ink/40 group-hover:scale-x-100'}`} />
              </Link>
            </li>
          )))}
        <li className="sm:ml-3">{edge(page + 1, 'Next page', 'Next', 1)}</li>
      </ul>}
    </nav>
  )
}

function CategoryChip({ to, current, label, count }) {
  return (
    <Link to={to} aria-current={current ? 'page' : undefined}
      className={`inline-flex h-10 items-center whitespace-nowrap rounded-md border px-4 text-sm font-medium transition-[background-color,border-color,color,transform] duration-200 active:scale-[0.97] ${current ? 'border-maroon bg-maroon text-cream-soft' : 'border-line bg-cream-soft/70 text-ink hover:border-maroon hover:text-maroon'}`}>
      {label}{count != null && <span className={`ml-2 text-xs tabular-nums ${current ? 'text-cream-soft/75' : 'text-ink-soft'}`}>{count}</span>}
    </Link>
  )
}

// Site-styled select: a button that opens a listbox (WAI-ARIA select-only pattern) instead of the OS menu.
// options: [[value, label]]. `up` opens the menu above the button (used near the page footer).
function Select({ label, labelClass = '', options, value, onChange, width = 'min-w-36 sm:min-w-44', menu = 'w-60', up = false }) {
  const id = useId()
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const root = useRef(null)
  const button = useRef(null)
  const list = useRef(null)
  const current = Math.max(0, options.findIndex(([v]) => v === value))

  const show = (k = current) => { setActive(k); setOpen(true); requestAnimationFrame(() => list.current?.focus({ preventScroll: true })) }
  const close = (refocus = true) => { setOpen(false); if (refocus) button.current?.focus({ preventScroll: true }) }
  const pick = (k) => { onChange(options[k][0]); close() }

  // A press anywhere outside closes the menu without stealing focus back.
  useEffect(() => {
    if (!open) return
    const onDown = (e) => { if (!root.current?.contains(e.target)) close(false) }
    addEventListener('pointerdown', onDown)
    return () => removeEventListener('pointerdown', onDown)
  }, [open])

  const onButtonKey = (e) => {
    if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) { e.preventDefault(); show(e.key === 'ArrowUp' ? Math.max(current - 1, 0) : current) }
  }
  const onListKey = (e) => {
    const last = options.length - 1
    const keys = {
      ArrowDown: () => setActive((k) => Math.min(k + 1, last)), ArrowUp: () => setActive((k) => Math.max(k - 1, 0)),
      Home: () => setActive(0), End: () => setActive(last), Enter: () => pick(active), ' ': () => pick(active), Escape: () => close(),
    }
    if (e.key === 'Tab') return close(false)
    if (keys[e.key]) { e.preventDefault(); keys[e.key]() }
  }

  return (
    <div ref={root} className="relative flex items-center gap-2">
      <span id={`${id}-label`} className={`text-sm text-ink-soft ${labelClass}`}>{label}</span>
      <button ref={button} type="button" aria-haspopup="listbox" aria-expanded={open} aria-labelledby={`${id}-label ${id}-button`} id={`${id}-button`}
        onClick={() => (open ? close() : show())} onKeyDown={onButtonKey}
        className={`flex h-10 ${width} items-center justify-between gap-3 rounded-md border bg-cream-soft/80 pl-3.5 pr-2.5 text-sm font-medium text-ink transition-[border-color,background-color,box-shadow] duration-200 ease-(--ease-silk) hover:border-ink-soft/50 hover:bg-cream-soft active:scale-[0.98] ${open ? 'border-maroon bg-cream-soft shadow-[0_0_0_3px_rgb(140_41_1/0.12)]' : 'border-line'}`}>
        {options[current][1]}
        <span className={`flex text-ink-soft transition-transform duration-300 ease-(--ease-silk) ${open ? 'rotate-180 text-maroon' : ''}`}><ChevronDown size={16} /></span>
      </button>

      <ul ref={list} role="listbox" tabIndex={-1} aria-labelledby={`${id}-label`} aria-activedescendant={open ? `${id}-${active}` : undefined}
        onKeyDown={onListKey} inert={!open}
        className={`absolute right-0 z-40 ${menu} ${up ? 'bottom-[calc(100%+8px)] origin-bottom-right' : 'top-[calc(100%+8px)] origin-top-right'} rounded-lg border border-line bg-cream-soft p-1.5 shadow-[0_24px_48px_-20px_rgba(95,28,0,0.4)] outline-none transition-[opacity,transform,visibility] duration-200 ease-(--ease-silk) ${open ? 'visible scale-100 opacity-100' : 'invisible scale-95 opacity-0'}`}>
        {options.map(([v, text], k) => {
          const selected = k === current
          return (
            <li key={v} id={`${id}-${k}`} role="option" aria-selected={selected}
              onClick={() => pick(k)} onPointerMove={() => setActive(k)}
              className={`flex h-10 cursor-pointer items-center justify-between rounded-md px-3 text-sm transition-colors duration-150 ${k === active ? 'bg-maroon/8' : ''} ${selected ? 'font-semibold text-maroon' : 'text-ink'}`}>
              {text}
              {/* Check mark for the chosen order (Iconly has no plain tick). */}
              {selected && <svg aria-hidden width="16" height="16" viewBox="0 0 16 16"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

// Tiny drawn grid (3 or 4 columns): Iconly has no grid-density icon.
function DensityButton({ cols, on, onClick }) {
  return (
    <IconButton label={`${cols} per row`} aria-pressed={on} onClick={onClick} className={`size-10! ${on ? 'text-maroon' : 'text-ink-soft'}`}>
      <span aria-hidden className="grid gap-[3px]" style={{ gridTemplateColumns: `repeat(${cols}, 4px)` }}>
        {Array.from({ length: cols * 2 }, (_, k) => <span key={k} className="h-[7px] rounded-[1px] bg-current" />)}
      </span>
    </IconButton>
  )
}

function Group({ title, children }) {
  const [open, setOpen] = useState(true)
  const id = useId()
  return (
    <div className="border-b border-line py-4">
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls={id}
        className="flex w-full items-center justify-between py-1 text-left text-[0.95rem] font-semibold text-ink transition-colors hover:text-maroon">
        {title}
        <span className={`flex text-ink-soft transition-transform duration-300 ease-(--ease-silk) ${open ? 'rotate-180' : ''}`}><ChevronDown size={16} /></span>
      </button>
      {/* grid-rows 0fr -> 1fr animates the height without measuring it. */}
      <div id={id} className={`grid transition-[grid-template-rows] duration-300 ease-(--ease-silk) ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`} inert={!open}>
        <div className="overflow-hidden"><div className="pt-3">{children}</div></div>
      </div>
    </div>
  )
}

function Check({ checked, onChange, label, count }) {
  return (
    <label className={`group flex min-h-10 cursor-pointer items-center gap-3 text-[0.95rem] ${count === 0 && !checked ? 'text-ink-soft/50' : 'text-ink'}`}>
      <input type="checkbox" checked={checked} onChange={onChange} disabled={count === 0 && !checked}
        className="peer size-[18px] shrink-0 cursor-pointer appearance-none rounded-[4px] border border-ink-soft/50 bg-cream-soft transition-colors checked:border-maroon checked:bg-maroon group-hover:border-maroon disabled:cursor-not-allowed checked:bg-[url('data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%2016%2016%22%3E%3Cpath%20d=%22M3.5%208.5l3%203%206-7%22%20fill=%22none%22%20stroke=%22%23f7f2e8%22%20stroke-width=%222%22%20stroke-linecap=%22round%22%20stroke-linejoin=%22round%22/%3E%3C/svg%3E')]" />
      <span className="flex-1 transition-colors group-hover:text-maroon">{label}</span>
      <span className="text-xs tabular-nums text-ink-soft">{count}</span>
    </label>
  )
}

function Filters({ items, f, toggle, setFlag, saved }) {
  const sizes = SIZES.filter((s) => items.some((p) => p.sizes?.includes(s)))
  return (
    <div>
      <Group title="Price">
        {BANDS.map(([k, label, lo, hi]) => (
          <Check key={k} label={label} checked={f.price.includes(k)} onChange={() => toggle('price', k)}
            count={countBy(items, f, 'price', (p) => p.price >= lo && p.price < hi)} />
        ))}
      </Group>

      {sizes.length > 0 && (
        <Group title="Size">
          <div className="grid grid-cols-3 gap-2">
            {sizes.map((s) => {
              const n = countBy(items, f, 'size', (p) => p.sizes?.includes(s))
              const on = f.size.includes(s)
              return (
                <button key={s} type="button" aria-pressed={on} onClick={() => toggle('size', s)} disabled={!n && !on}
                  className={`h-10 rounded-md border text-sm font-medium transition-[background-color,border-color,color,transform] duration-200 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 ${on ? 'border-maroon bg-maroon text-cream-soft' : 'border-line bg-cream-soft/70 text-ink hover:border-maroon hover:text-maroon'}`}>
                  {s}
                </button>
              )
            })}
          </div>
          <p className="mt-3 text-xs leading-relaxed text-ink-soft">Sarees, dupattas and fabrics come in one size.</p>
        </Group>
      )}

      <Group title="Craft">
        {CRAFTS.map((c) => (
          <Check key={c.q} label={c.label} checked={f.craft.includes(c.q)} onChange={() => toggle('craft', c.q)}
            count={countBy(items, f, 'craft', (p) => CRAFT_MATCH[c.q]?.test(words(p)))} />
        ))}
      </Group>

      <Group title="Availability">
        <Check label="In stock" checked={f.stock} onChange={() => setFlag('stock', !f.stock)} count={countBy(items, f, 'stock', TESTS.stock)} />
      </Group>

      <Group title="Saved">
        <Check label="Pieces you hearted" checked={Boolean(f.saved)} onChange={() => setFlag('saved', !f.saved)} count={countBy(items, f, 'saved', (p) => saved.includes(p._id))} />
      </Group>
    </div>
  )
}

function FilterDrawer({ open, onClose, onClear, count, active, children }) {
  const panel = useRef(null)
  useEffect(() => {
    if (!open) return
    const prev = document.activeElement
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    document.documentElement.style.overflow = 'hidden'
    addEventListener('keydown', onKey)
    panel.current?.focus({ preventScroll: true })
    return () => { document.documentElement.style.overflow = ''; removeEventListener('keydown', onKey); prev?.focus?.({ preventScroll: true }) }
  }, [open, onClose])

  return (
    <div className={`fixed inset-0 z-50 lg:hidden ${open ? '' : 'pointer-events-none'}`} inert={!open}>
      <div onClick={onClose} aria-hidden className={`absolute inset-0 bg-ink/45 backdrop-blur-[3px] transition-opacity duration-500 ease-(--ease-silk) ${open ? 'opacity-100' : 'opacity-0'}`} />
      <div ref={panel} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Filters"
        className={`absolute inset-y-0 right-0 flex w-[90%] max-w-sm flex-col bg-cream-soft shadow-[-30px_0_60px_-30px_rgba(58,29,16,0.5)] outline-none transition-transform duration-500 ease-(--ease-silk) ${open ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-line pl-5 pr-3">
          <p className="font-display text-2xl">Filters{active > 0 && <span className="ml-1.5 font-sans text-base text-maroon">({active})</span>}</p>
          <IconButton label="Close filters" onClick={onClose}><CloseSquare size={24} /></IconButton>
        </div>
        <div className="flex-1 overflow-y-auto overscroll-contain px-5">{children}</div>
        <div className="grid shrink-0 grid-cols-2 gap-3 border-t border-line p-4">
          <Button variant="outline" onClick={onClear} disabled={!active}>Clear all</Button>
          <Button onClick={onClose}>Show {count} {count === 1 ? 'piece' : 'pieces'}</Button>
        </div>
      </div>
    </div>
  )
}

function State({ title, text, children }) {
  return (
    <div className="mx-auto max-w-md py-20 text-center">
      <div className="ornament mx-auto w-40" aria-hidden><i /></div>
      <h2 className="mt-6 text-3xl md:text-4xl">{title}</h2>
      <p className="mt-3 text-ink-soft">{text}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">{children}</div>
    </div>
  )
}

// The one editorial break in the full collection: who makes the pieces.
function Editorial() {
  return (
    <Link to="/about" className="group grid h-[300px] grid-cols-2 overflow-hidden md:h-[340px] lg:grid-cols-[1fr_1.15fr] bg-maroon text-cream-soft transition-transform duration-500 ease-(--ease-silk) hover:-translate-y-0.5">
      <div className="overflow-hidden">
        <img src="/images/home/rvj-07.webp" alt="Hand-embroidered Indian floral Khadi jacket" loading="lazy"
          className="size-full object-cover object-top transition duration-700 ease-(--ease-silk) group-hover:scale-[1.03]" />
      </div>
      <div className="flex flex-col justify-center p-5 md:p-8 xl:p-10">
        <p className="text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-gold md:text-xs">Made in Bardoli</p>
        <h2 className="mt-3 text-2xl text-cream-soft md:text-4xl">Every piece is finished by hand.</h2>
        <p className="mt-3 hidden text-cream-soft/80 md:block">Women artisans hand-paint, embroider and finish each Khadi piece in our Bardoli studio.</p>
        <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-gold transition-[gap] duration-300 group-hover:gap-3">Our story <ArrowRight size={16} /></span>
      </div>
    </Link>
  )
}
