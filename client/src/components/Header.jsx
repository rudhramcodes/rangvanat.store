import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router'
import { gsap } from 'gsap'
import { Category, CloseSquare, Search as SearchIcon, User, Bag2, ChevronDown, ChevronRight, ArrowRight, Call, TickSquare } from './icons'
import { Heart, WhatsappLogo } from '@phosphor-icons/react'
import { useApi, inr } from '../lib/api'
import { useCart } from '../lib/cart'
import { PHONES, waLink, CRAFTS, STORIES } from '../lib/site'
import { Button, IconButton, CountBadge, Input } from './ui'

// z-index scale: mega-menu scrim 30, header and floating button 40, photo flying to the bag 45, drawer 50.
const MESSAGES = [
  'Authentic Khadi, handcrafted by women artisans in Bardoli',
  'Bespoke creations, retail, wholesale and export',
  'New: The Design Story Lookbook, 36 handcrafted pieces',
]
const tel = (p) => `tel:${p.replaceAll(' ', '')}`
// Staggered entrance: each item waits a little longer than the one before it.
const stagger = (i, base, step) => ({ transitionDelay: `${base + i * step}ms` })

// Underline grows from the left on hover and stays under the current page or the open menu.
const navLink = 'relative inline-flex items-center gap-1 py-2 text-[0.95rem] font-medium text-ink transition-colors duration-200 hover:text-maroon aria-[current=page]:text-maroon data-[open=true]:text-maroon after:absolute after:inset-x-0 after:bottom-0.5 after:h-[1.5px] after:origin-right after:scale-x-0 after:bg-maroon after:transition-transform after:duration-300 after:ease-(--ease-silk) hover:after:origin-left hover:after:scale-x-100 aria-[current=page]:after:scale-x-100 data-[open=true]:after:scale-x-100'
const menuHeading = 'text-xs font-semibold uppercase tracking-[0.12em] text-ink-soft'
// Same left-to-right underline as navLink.
const menuLink = 'relative inline-block text-[0.95rem] text-ink transition-colors hover:text-maroon after:absolute after:inset-x-0 after:-bottom-0.5 after:h-[1.5px] after:origin-right after:scale-x-0 after:bg-maroon after:transition-transform after:duration-300 after:ease-(--ease-silk) hover:after:origin-left hover:after:scale-x-100 focus-visible:after:scale-x-100'

function useEscape(active, fn) {
  useEffect(() => {
    if (!active) return
    const onKey = (e) => { if (e.key === 'Escape') fn() }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [active, fn])
}

function Announcement() {
  const [i, setI] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % MESSAGES.length), 4500)
    return () => clearInterval(t)
  }, [])
  const prev = (i + MESSAGES.length - 1) % MESSAGES.length
  return (
    <div className="bg-maroon text-cream-soft">
      <div className="container-x relative flex h-9 items-center text-[0.72rem] sm:text-[0.8rem]">
        <p className="relative h-5 w-full overflow-hidden text-left lg:pr-56" aria-live="polite">
          {MESSAGES.map((m, k) => (
            <span key={m} aria-hidden={k !== i}
              className={`absolute inset-0 truncate transition duration-700 ease-(--ease-silk) ${k === i ? 'translate-y-0 opacity-100' : k === prev ? '-translate-y-3 opacity-0' : 'translate-y-3 opacity-0'}`}>{m}</span>
          ))}
        </p>
        <a href={tel(PHONES[0])} className="absolute right-10 hidden items-center gap-1.5 transition-colors hover:text-gold lg:flex">
          <Call size={15} /> {PHONES[0]}
        </a>
      </div>
    </div>
  )
}

function Search({ className = '', id }) {
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const input = useRef(null)
  const submit = (e) => {
    e.preventDefault()
    const term = q.trim()
    navigate(term ? `/shop?q=${encodeURIComponent(term)}` : '/shop')
    input.current.blur()
  }
  return (
    <form role="search" onSubmit={submit} className={className}>
      <label htmlFor={id} className="sr-only">Search products</label>
      <Input ref={input} id={id} type="search" icon={SearchIcon} value={q} onChange={(e) => setQ(e.target.value)}
        onClear={() => { setQ(''); input.current.focus() }} enterKeyHint="search" autoComplete="off"
        placeholder="Search co-ord sets, sarees, jackets..." />
    </form>
  )
}

function Logo({ onClick }) {
  return (
    <Link to="/" onClick={onClick} aria-label="Rangvanat home" className="flex shrink-0 items-center gap-2.5 transition hover:opacity-85 active:scale-[0.98]">
      <img src="/images/logo-only.svg" alt="" className="h-9 w-auto max-[359px]:hidden xl:h-10" />
      <img src="/images/wordmark.svg" alt="Rangvanat" className="h-4 w-auto xl:h-5" />
    </Link>
  )
}

/* The Shop menu adds what the bar can't show: every category with a thumbnail, plus the other two ways
   to browse (craft and story) and the current lookbook. */
function MegaMenu({ open, close, categories, hover }) {
  const col = (k) => ({
    style: open ? stagger(k, 50, 45) : undefined,
    className: `transition duration-500 ease-(--ease-silk) ${open ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'}`,
  })
  return (
    <div id="shop-menu" inert={!open} {...hover}
      className={`absolute inset-x-0 top-full hidden border-t border-line bg-cream-soft shadow-[0_40px_60px_-40px_rgba(95,28,0,0.45)] transition-[opacity,transform,visibility] duration-300 ease-(--ease-silk) xl:block ${open ? 'visible translate-y-0 opacity-100' : 'invisible -translate-y-1.5 opacity-0'}`}>
      <div className="container-x grid grid-cols-12 gap-10 py-9">
        <div {...col(0)} className={`${col(0).className} col-span-5`}>
          <p className={menuHeading}>Categories</p>
          <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-1">
            {categories.map((c) => (
              <li key={c._id}>
                <Link to={`/category/${c.slug}`} onClick={close} className="group flex items-center gap-3 rounded-md p-1.5 transition-colors hover:bg-maroon/6">
                  <span className="size-11 shrink-0 overflow-hidden rounded-md bg-line/40">
                    {c.image && <img src={c.image} alt="" loading="lazy" className="size-full object-cover object-top transition-transform duration-500 group-hover:scale-110" />}
                  </span>
                  <span className="text-[0.95rem] font-medium text-ink transition-colors group-hover:text-maroon">{c.name}</span>
                </Link>
              </li>
            ))}
          </ul>
          <Link to="/shop" onClick={close} className="group mt-5 inline-flex items-center gap-1.5 px-1.5 text-sm font-semibold text-maroon">
            View all products <span className="flex transition-transform group-hover:translate-x-1"><ArrowRight size={16} /></span>
          </Link>
        </div>

        <div {...col(1)} className={`${col(1).className} col-span-2`}>
          <p className={menuHeading}>Shop by craft</p>
          <ul className="mt-4 space-y-3">
            {CRAFTS.map((c) => <li key={c.q}><Link to={`/shop?q=${c.q}`} onClick={close} className={menuLink}>{c.label}</Link></li>)}
          </ul>
        </div>

        <div {...col(2)} className={`${col(2).className} col-span-2`}>
          <p className={menuHeading}>Shop by story</p>
          <ul className="mt-4 space-y-3">
            {STORIES.map((s) => <li key={s.q}><Link to={`/shop?q=${s.q}`} onClick={close} className={menuLink}>{s.label}</Link></li>)}
          </ul>
        </div>

        <Link to="/shop" onClick={close} {...col(3)} className={`${col(3).className} group col-span-3 block`}>
          <div className="aspect-[4/3] overflow-hidden bg-line/40">
            <img src="/images/hero/coords-1024.webp" alt="" loading="lazy" className="size-full object-cover object-[78%_30%] transition-transform duration-700 ease-(--ease-silk) group-hover:scale-105" />
          </div>
          <p className="mt-3 font-display text-xl text-ink">The Design Story Lookbook</p>
          <p className="mt-0.5 inline-flex items-center gap-1.5 text-sm text-ink-soft group-hover:text-maroon">
            <span className="relative after:absolute after:inset-x-0 after:-bottom-0.5 after:h-[1.5px] after:origin-right after:scale-x-0 after:bg-maroon after:transition-transform after:duration-300 after:ease-(--ease-silk) group-hover:after:origin-left group-hover:after:scale-x-100 group-focus-visible:after:scale-x-100">36 handcrafted pieces</span> <span className="flex transition-transform group-hover:translate-x-1"><ArrowRight size={15} /></span>
          </p>
        </Link>
      </div>
    </div>
  )
}

function Drawer({ open, onClose, categories }) {
  const closeBtn = useRef(null)
  useEscape(open, onClose)
  useEffect(() => {
    document.documentElement.style.overflow = open ? 'hidden' : ''
    if (open) closeBtn.current?.focus({ preventScroll: true })
  }, [open])

  // Items slide in one after another once the panel is mostly open; on close they leave together.
  const item = (k) => ({
    style: open ? stagger(k, 140, 30) : undefined,
    className: `transition duration-500 ease-(--ease-silk) ${open ? 'translate-x-0 opacity-100' : '-translate-x-4 opacity-0'}`,
  })
  const links = [['New in', '/shop?sort=new'], ['Our Story', '/about'], ['Contact us', '/contact'], ['Account', '/account']]
  const row = 'flex items-center gap-3 rounded-md px-2 transition-colors hover:bg-maroon/5 active:bg-maroon/10'
  const footer = item(categories.length + links.length + 2)

  return (
    <div className={`fixed inset-0 z-50 xl:hidden ${open ? '' : 'pointer-events-none'}`} inert={!open}>
      <div onClick={onClose} aria-hidden
        className={`absolute inset-0 bg-ink/45 backdrop-blur-[3px] transition-opacity duration-500 ease-(--ease-silk) ${open ? 'opacity-100' : 'opacity-0'}`} />
      <nav aria-label="Mobile" role="dialog" aria-modal="true"
        className={`absolute inset-y-0 left-0 flex w-[88%] max-w-sm flex-col bg-cream-soft transition-[translate,box-shadow] duration-500 ease-(--ease-silk) ${open ? 'translate-x-0 shadow-[30px_0_60px_-30px_rgba(58,29,16,0.5)]' : '-translate-x-full'}`}>
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-line pl-5 pr-3">
          <Logo onClick={onClose} />
          <IconButton ref={closeBtn} label="Close menu" onClick={onClose}
            className={`duration-500! ${open ? 'rotate-0' : '-rotate-90'}`}>
            <CloseSquare size={24} />
          </IconButton>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain px-3 py-4">
          <p {...item(0)} className={`${item(0).className} ${menuHeading} px-2 pb-2`}>Shop</p>
          <ul>
            {categories.map((c, k) => (
              <li key={c._id} {...item(k + 1)}>
                <Link to={`/category/${c.slug}`} onClick={onClose} className={`${row} group py-2`}>
                  <span className="size-11 shrink-0 overflow-hidden rounded-md bg-line/40">
                    {c.image && <img src={c.image} alt="" loading="lazy" className="size-full object-cover object-top" />}
                  </span>
                  <span className="flex-1 text-base font-medium text-ink">{c.name}</span>
                  <span className="flex text-ink-soft/60 transition-transform group-active:translate-x-1"><ChevronRight size={16} /></span>
                </Link>
              </li>
            ))}
            <li {...item(categories.length + 1)}>
              <Link to="/shop" onClick={onClose} className={`${row} py-3 text-[0.95rem] font-semibold text-maroon`}>
                View all products <ArrowRight size={16} />
              </Link>
            </li>
          </ul>

          <ul className="mt-3 border-t border-line pt-3">
            {links.map(([label, to], k) => (
              <li key={to} {...item(categories.length + 2 + k)}>
                <Link to={to} onClick={onClose} className={`${row} py-3 text-[0.95rem] font-medium text-ink`}>{label}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div style={footer.style} className={`${footer.className} shrink-0 border-t border-line p-4`}>
          <Button href={waLink()} target="_blank" rel="noreferrer" size="lg" className="w-full">
            <WhatsappLogo size={20} weight="fill" /> Enquire on WhatsApp
          </Button>
          <a href={tel(PHONES[0])} className="mt-3 flex items-center justify-center gap-2 text-sm text-ink-soft">
            <Call size={16} /> {PHONES[0]}
          </a>
        </div>
      </nav>
    </div>
  )
}

/* Sends a copy of the product photo from its place on the page into the bag icon, then calls onLand.
   When the photo is scrolled out of view (phones), a small copy leaves from the button instead. */
function flyToBag({ photo, button }, bag, onLand) {
  const tl = gsap.timeline()
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return tl.call(onLand, null, 0.01)

  const end = bag.getBoundingClientRect()
  const headerBottom = bag.closest('header').getBoundingClientRect().bottom
  let from = photo.getBoundingClientRect()
  let covered = Math.max(0, headerBottom - from.top) // part of the photo already under the sticky header
  if (Math.min(from.bottom, innerHeight) - Math.max(from.top, headerBottom) < from.height * 0.35) {
    const b = button.getBoundingClientRect()
    from = new DOMRect(b.x + b.width / 2 - 42, b.y + b.height / 2 - 56, 84, 112)
    covered = 0
  }

  // Wide screens: one copy lifts and tilts, then glides over. Phones: a quick hop with two faint copies trailing.
  const wide = matchMedia('(min-width: 1024px)').matches
  const copies = (wide ? [1] : [1, 0.3, 0.15]).map((opacity) => {
    const img = photo.cloneNode()
    img.alt = ''
    img.setAttribute('aria-hidden', 'true')
    img.className = 'pointer-events-none fixed left-0 top-0 z-45 max-w-none object-cover object-top will-change-transform'
    gsap.set(img, { x: from.x, y: from.y, width: from.width, height: from.height, opacity })
    return img
  })
  document.body.append(...copies.toReversed())
  const cleanUp = () => { copies.forEach((c) => c.remove()); gsap.set(photo, { clearProps: 'opacity' }) }
  tl.eventCallback('onInterrupt', cleanUp)

  const x = end.x + end.width / 2 - from.width / 2
  const y = end.y + end.height / 2 - from.height / 2
  const scale = 30 / from.width
  const land = wide ? 1.7 : 0.75
  if (wide) {
    const glide = gsap.parseEase('sine.inOut')
    // Negative insets leave room for the shadow; the top one starts at the header's edge.
    tl.fromTo(copies, { clipPath: `inset(${covered}px -120px -120px -120px)` }, { clipPath: 'inset(-120px -120px -120px -120px)', duration: 0.5, ease: 'sine.inOut' }, 0)
      .to(copies, { scale: 0.62, rotate: -8, borderRadius: 20, boxShadow: '0 50px 90px -30px rgba(95,28,0,0.55)', duration: 0.55, ease: 'power2.inOut' }, 0)
      .to(copies, { x, duration: 1.2, ease: glide }, 0.5)
      // y runs a little ahead of x, which bends the straight line into an upward curve.
      .to(copies, { y, duration: 1.2, ease: (p) => glide(p) * (1.6 - 0.6 * glide(p)) }, 0.5)
      .to(copies, { scale, rotate: 6, duration: 1.15, ease: 'sine.inOut' }, 0.55)
      .to(copies, { opacity: 0, duration: 0.12 }, 1.62)
    // The photo on the page dims while its copy lifts off, then fades back in.
    tl.to(photo, { opacity: 0.25, duration: 0.3 }, 0).to(photo, { opacity: 1, duration: 0.7, ease: 'sine.inOut' }, 0.75)
  } else {
    const each = 0.045
    // x starts slower than y, so the path lifts first and then curves across to the bag.
    tl.fromTo(copies, { clipPath: `inset(${covered}px 0px 0px 0px round 0px)` },
      { clipPath: `inset(0px 0px 0px 0px round ${from.width * 0.12}px)`, duration: 0.25, ease: 'power1.out', stagger: each }, 0)
      .to(copies, { scale, duration: 0.65, ease: 'power2.inOut', stagger: each }, 0)
      .to(copies, { x, duration: 0.75, ease: 'power1.in', stagger: each }, 0)
      .to(copies, { y, duration: 0.75, ease: 'power1.inOut', stagger: each }, 0)
      .to(copies, { opacity: 0, duration: 0.08, stagger: each }, 0.71)
  }
  tl.call(onLand, null, land)
    .fromTo(bag.querySelector('[data-bag-icon]'), { rotate: -14, scale: 1.12 }, { rotate: 0, scale: 1, duration: 0.8, ease: 'elastic.out(1, 0.4)', immediateRender: false }, land)
    .fromTo(bag.querySelector('[data-bag-ring]'), { scale: 0.7, opacity: 0.8 }, { scale: 1.5, opacity: 0, duration: 0.6, ease: 'power2.out', immediateRender: false }, land)
    .call(cleanUp, null, land + 0.2)
  return tl
}

/* Bag icon with its count. After "Add to bag" the photo flies in, then a small preview opens under the icon. */
function Bag({ menuOpen }) {
  const { count, subtotal, justAdded } = useCart()
  const { pathname } = useLocation()
  const [landed, setLanded] = useState(null) // the justAdded whose photo has arrived
  const [closed, setClosed] = useState(null) // the justAdded whose preview was dismissed
  const [held, setHeld] = useState(false) // pointer or focus is on the preview, so it stays open
  const icon = useRef(null)
  const card = useRef(null)

  useEffect(() => {
    if (!justAdded) return
    const tl = flyToBag(justAdded, icon.current, () => setLanded(justAdded))
    return () => tl.kill()
  }, [justAdded])

  const flying = justAdded !== landed
  const line = justAdded?.line
  const open = Boolean(line) && !flying && closed !== justAdded && !menuOpen && pathname === `/product/${line.product.slug}`

  const close = useCallback(() => {
    if (card.current.contains(document.activeElement)) justAdded.button.focus({ preventScroll: true })
    setHeld(false)
    setClosed(justAdded)
  }, [justAdded])
  useEscape(open, close)
  useEffect(() => {
    if (!open || held) return
    const t = setTimeout(close, 6000)
    return () => clearTimeout(t)
  }, [open, held, close])

  return (
    <div className="relative">
      <IconButton ref={icon} to="/cart" label={`Cart, ${count} ${count === 1 ? 'item' : 'items'}`}>
        <span data-bag-ring aria-hidden className="pointer-events-none absolute inset-0 rounded-md border-2 border-gold opacity-0" />
        <span data-bag-icon className="flex"><Bag2 size={24} /></span>
        <CountBadge count={flying ? justAdded.before : count} />
      </IconButton>

      {line && (
        <div ref={card} role="group" aria-label="Added to your bag" inert={!open}
          onMouseEnter={() => setHeld(true)} onMouseLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}
          className={`absolute right-2.5 top-full z-10 mt-1 w-[min(22rem,calc(100vw-2.5rem))] origin-top-right rounded-md border border-line bg-cream-soft p-4 shadow-[0_30px_60px_-30px_rgba(95,28,0,0.55)] transition-[opacity,transform,visibility] duration-300 ease-(--ease-silk) ${open ? 'visible translate-y-0 scale-100 opacity-100' : 'invisible -translate-y-1.5 scale-[0.97] opacity-0'}`}>
          <div className="flex items-center justify-between">
            <p className="flex items-center gap-2 text-sm font-semibold text-maroon"><TickSquare size={20} /> Added to your bag</p>
            <IconButton label="Close" onClick={close} className="-mr-2.5 -mt-2.5 -mb-2"><CloseSquare size={20} /></IconButton>
          </div>
          <div className="mt-3 flex gap-4">
            <img src={line.product.image} alt="" className="aspect-[3/4] w-18 shrink-0 self-start bg-line/40 object-cover object-top" />
            <div className="min-w-0 flex-1">
              <p className="font-display text-lg leading-tight text-ink">{line.product.name}</p>
              <p className="mt-1.5 text-sm text-ink-soft">{line.size ? `Size ${line.size}` : 'One size'}, qty {line.qty}</p>
              <p className="mt-1.5 font-semibold tabular-nums text-ink">{inr(line.product.price * line.qty)}</p>
            </div>
          </div>
          <p className="mt-4 flex justify-between border-t border-line pt-3 text-sm text-ink-soft">
            Subtotal ({count} {count === 1 ? 'item' : 'items'}) <span className="font-semibold tabular-nums text-ink">{inr(subtotal)}</span>
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Button variant="outline" onClick={close} className="px-2!">Keep shopping</Button>
            <Button to="/cart" className="px-2!">View bag</Button>
          </div>
        </div>
      )}
    </div>
  )
}

export default function Header() {
  const [open, setOpen] = useState(false)
  const [mega, setMega] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { data: categories = [] } = useApi('/categories')
  const { saved } = useCart()
  const menuBtn = useRef(null)
  const shopBtn = useRef(null)
  const sentinel = useRef(null)
  const timer = useRef(null)

  // Shadow appears once the header detaches from the top; an observer, not a scroll listener.
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setScrolled(!e.isIntersecting))
    io.observe(sentinel.current)
    return () => { io.disconnect(); clearTimeout(timer.current) }
  }, [])

  // Hover waits a beat before opening and before closing, so the menu doesn't flicker as the pointer passes.
  const megaLater = (v, ms) => { clearTimeout(timer.current); timer.current = setTimeout(() => setMega(v), ms) }
  const hover = { onMouseEnter: () => megaLater(true, 90), onMouseLeave: () => megaLater(false, 180) }
  const closeMega = useCallback(() => { clearTimeout(timer.current); setMega(false) }, [])
  const escapeMega = useCallback(() => { closeMega(); shopBtn.current?.focus() }, [closeMega])
  useEscape(mega, escapeMega)

  const closeDrawer = useCallback(() => { setOpen(false); menuBtn.current?.focus({ preventScroll: true }) }, [])

  return (
    <>
      <Announcement />
      <div ref={sentinel} aria-hidden className="-mb-px h-px" />
      <header className={`sticky top-0 z-40 border-b bg-cream-soft/92 backdrop-blur-md transition-[box-shadow,border-color] duration-500 ${scrolled ? 'border-transparent shadow-[0_12px_30px_-20px_rgba(95,28,0,0.45)]' : 'border-line'}`}>
        <div className="container-x flex h-16 items-center gap-2 md:gap-6 xl:h-[72px] xl:gap-9">
          <IconButton ref={menuBtn} label="Open menu" aria-expanded={open} onClick={() => setOpen(true)} className="-ml-2.5 xl:hidden">
            <Category size={24} />
          </IconButton>
          <Logo />

          <nav aria-label="Main" className="hidden xl:block">
            <ul className="flex items-center gap-7">
              <li {...hover}>
                <button ref={shopBtn} onClick={() => (mega ? closeMega() : setMega(true))} aria-expanded={mega} aria-controls="shop-menu" data-open={mega} className={navLink}>
                  Shop <span className={`flex transition-transform duration-300 ease-(--ease-silk) ${mega ? 'rotate-180' : ''}`}><ChevronDown size={14} /></span>
                </button>
              </li>
              <li><Link to="/shop?sort=new" className={navLink}>New in</Link></li>
              <li><NavLink to="/about" className={navLink}>Our Story</NavLink></li>
              <li><NavLink to="/contact" className={navLink}>Contact us</NavLink></li>
            </ul>
          </nav>

          <Search id="search-desktop" className="ml-auto hidden w-full max-w-xl md:block xl:max-w-sm" />
          <div className="-mr-2.5 ml-auto flex items-center md:ml-0">
            {/* Phones can't fit three icons; Account stays in the drawer there. */}
            <IconButton to="/account" label="Account" className="max-sm:hidden"><User size={24} /></IconButton>
            <IconButton to="/shop?saved=1" label={`Saved pieces, ${saved.length}`}><Heart size={24} /><CountBadge count={saved.length} /></IconButton>
            <Bag menuOpen={mega} />
          </div>
        </div>

        <div className="container-x pb-3 md:hidden"><Search id="search-mobile" /></div>

        <MegaMenu open={mega} close={closeMega} categories={categories} hover={hover} />
      </header>

      {/* Dims the page under the open Shop menu; sits below the header and never catches the pointer. */}
      <div aria-hidden className={`pointer-events-none fixed inset-0 z-30 hidden bg-ink/25 transition-opacity duration-300 xl:block ${mega ? 'opacity-100' : 'opacity-0'}`} />

      <Drawer open={open} onClose={closeDrawer} categories={categories} />
    </>
  )
}
