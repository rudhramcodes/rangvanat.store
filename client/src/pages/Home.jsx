import { useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, TickSquare } from '../components/icons'
import { WhatsappLogo } from '@phosphor-icons/react'
import { useApi } from '../lib/api'
import { waLink, ADDRESS, PHONES, EMAIL, MAPS, CRAFTS, STORIES } from '../lib/site'
import { Button, IconButton } from '../components/ui'
import ProductCard, { ProductCardSkeleton } from '../components/ProductCard'

gsap.registerPlugin(ScrollTrigger)

// Home page content is static by design; products and categories come from the API.
const img = (name) => `/images/home/${name}.webp`
const SLIDES = [
  {
    // coords and sarees photos are wider than 16:9 (backdrop extended on the left), so they anchor right on phones too.
    name: 'coords', tab: 'Co-ord sets', tone: 'light', scrim: true, pos: 'object-right md:landscape:object-[100%_0%]',
    kicker: 'Hand-painted Khadi', title: 'Signature Co-ords', text: 'Breathable, handspun and made for every day.', cta: 'Shop co-ord sets', to: '/category/co-ord-sets',
  },
  {
    name: 'jackets', tab: 'Jackets', tone: 'dark', scrim: false, pos: 'md:landscape:object-[95%_0%]',
    kicker: 'New season', title: 'Jackets & Dresses', text: 'Mirror work, embroidery and heritage prints.', cta: 'Shop jackets', to: '/category/jackets',
  },
  {
    name: 'sarees', tab: 'Sarees', tone: 'light', scrim: true, pos: 'object-right md:landscape:object-[100%_0%]',
    kicker: 'Handwoven Khadi', title: 'Heritage Sarees', text: 'Ramayana, Patola and Krishna, told on Khadi.', cta: 'Shop sarees', to: '/category/sarees',
  },
]
const VALUES = [
  ['R', 'Roots', 'Rooted in India’s timeless weaving traditions.'],
  ['A', 'Artisan', 'Celebrating the skilled hands behind every masterpiece.'],
  ['N', 'Nature', 'Honouring natural fibres and sustainable living.'],
  ['G', 'Global Recognition', 'Taking India’s heritage from village looms to global recognition.'],
  ['V', 'Village', 'Where every thread begins.'],
  ['A', 'Art of Handweaving', 'Each thread is carefully interlaced on the loom, transforming yarn into timeless stories.'],
  ['N', 'Nation', 'Celebrating the spirit of India, preserving and sharing the nation’s rich handwoven heritage.'],
  ['A', 'Awareness', 'Creating mindful fashion that honours artisans, preserves tradition, and protects the planet.'],
  ['T', 'Timeless', 'Fashion that transcends trends, heritage woven into contemporary elegance for generations to come.'],
]
const letterColor = (i) => (i < 4 ? 'text-maroon' : 'text-gold')

function HeroSlider() {
  const [{ i, from, auto }, setS] = useState({ i: 0, from: 0, auto: false })
  const ref = useRef(null)
  const touch = useRef(null)
  const n = SLIDES.length
  const go = (k, auto = false) => setS({ i: (k + n) % n, from: i, auto })

  // Swipe on touch screens: the slides follow the finger (written straight to a CSS variable, no re-render),
  // and on release a drag of 50px, or a quick flick, changes the slide; otherwise it springs back.
  const setDrag = (dx) => {
    const el = ref.current
    if (dx === null) { delete el.dataset.drag; el.style.setProperty('--drag', '0px') }
    else { el.dataset.drag = ''; el.style.setProperty('--drag', `${dx}px`) }
  }
  const onTouchStart = (e) => { touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY, lock: null, t: e.timeStamp } }
  const onTouchMove = (e) => {
    const t = touch.current
    if (!t) return
    const dx = e.touches[0].clientX - t.x, dy = e.touches[0].clientY - t.y
    if (t.lock === null && Math.hypot(dx, dy) > 8) t.lock = Math.abs(dx) > Math.abs(dy) // horizontal drag or page scroll
    if (t.lock) setDrag(dx)
  }
  const onTouchEnd = (e) => {
    const t = touch.current
    if (!t) return
    touch.current = null
    setDrag(null)
    const dx = e.changedTouches[0].clientX - t.x
    const v = Math.abs(dx) / Math.max(1, e.timeStamp - t.t) // finger speed, px per ms
    if (t.lock && (Math.abs(dx) > 50 || (Math.abs(dx) > 15 && v > 0.4))) go(dx < 0 ? i + 1 : i - 1)
  }
  const onKeyDown = (e) => {
    if (e.key === 'ArrowRight') go(i + 1)
    else if (e.key === 'ArrowLeft') go(i - 1)
  }

  const dark = SLIDES[i].tone === 'dark'

  // One timeline, drawn twice: thin centred bars under the phone banner, labelled tabs on wide screens.
  // Only the visible one runs its fill animation (display:none stops it), so the slide advances once.
  const timeline = (labelled) => SLIDES.map((s, k) => {
    const active = k === i
    return (
      <button key={s.name} type="button" onClick={() => go(k)} aria-current={active} aria-label={`Slide ${k + 1} of ${n}: ${s.tab}`}
        className={labelled ? 'group py-2 text-left' : 'grid size-11 place-items-center'}>
        {/* Phones: a 44px tap square around a thin 36px bar. */}
        <span className={`relative block h-[2px] ${labelled ? 'w-full' : 'w-9'} overflow-hidden rounded-full bg-current/25 transition-colors group-hover:bg-current/45`}>
          {active ? (
            // The fill doubles as the autoplay timer: its animationend advances the slide. It never pauses;
            // a manual change remounts it, so the timer restarts from zero on the new slide.
            <span key={i} onAnimationEnd={() => go(i + 1, true)}
              className="absolute inset-0 origin-left bg-current animate-[slide-progress_6.5s_linear_forwards] motion-reduce:animate-none" />
          ) : k < i && <span className="absolute inset-0 bg-current/55" />}
        </span>
        {labelled && (
          <span className={`mt-2.5 block truncate text-[0.82rem] font-medium transition-opacity duration-300 ${active ? '' : 'opacity-60 group-hover:opacity-90'}`}>{s.tab}</span>
        )}
      </button>
    )
  })

  return (
    <section ref={ref} aria-roledescription="carousel" aria-label="Featured collections"
      className="group/hero relative grid touch-pan-y overflow-hidden md:landscape:h-[calc(100svh-var(--chrome))] md:landscape:min-h-[560px]"
      onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={onTouchEnd} onTouchCancel={onTouchEnd} onKeyDown={onKeyDown}>
      {/* Slides share one grid cell, so the section takes the height of a slide. Phones: they sit side by side
          (-1, 0, +1 slide widths) and slide in from the swipe side, on every screen size. */}
      {SLIDES.map((s, k) => {
        const Heading = k === 0 ? 'h1' : 'h2'
        const active = k === i
        const isDark = s.tone === 'dark'
        let off = (k - i + n) % n
        if (off > n / 2) off -= n
        return (
          <div key={s.name} data-slide={k} aria-hidden={!active} aria-roledescription="slide" style={{ '--off': off }}
            className={`relative col-start-1 row-start-1 will-change-[translate] translate-x-[calc(var(--off)*100%+var(--drag,0px))] transition-[translate] ease-swipe ${auto ? 'duration-1000' : 'duration-800'} group-data-drag/hero:transition-none motion-reduce:transition-none ${active ? 'z-10' : 'pointer-events-none'} ${active || k === from ? '' : 'transition-none!'}`}>
            {/* Photo: its own 16:9 shape on phones (tap to shop); fills the slide on wide screens. */}
            <Link to={s.to} tabIndex={-1} aria-hidden className="relative block aspect-video overflow-hidden bg-line/40 md:landscape:absolute md:landscape:inset-0 md:landscape:aspect-auto">
              <img src={`/images/hero/${s.name}-1672.webp`} srcSet={`/images/hero/${s.name}-1024.webp 1024w, /images/hero/${s.name}-1672.webp 1672w`}
                sizes="100vw" alt="" width="1672" height="941" decoding="async"
                loading={k === 0 ? 'eager' : 'lazy'} fetchPriority={k === 0 ? 'high' : undefined}
                className={`absolute inset-0 size-full object-cover ${s.pos} transition-transform duration-[7000ms] ease-out motion-reduce:transition-none ${active ? 'scale-100' : 'scale-[1.04]'}`} />
              {s.scrim && <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-ink/45 via-ink/15 to-transparent" />}
            </Link>

            {/* Phones and portrait tablets: the same placement as wide screens, scaled down: copy on the free wall
                in the left 45% of the banner, vertically and horizontally centred, in the slide's tone.
                The subtitle returns from 640px. pointer-events-none lets taps reach the banner link; only the
                button takes them back. */}
            <div className={`pointer-events-none absolute inset-0 grid grid-cols-[9fr_11fr] px-4 pb-6 sm:px-8 sm:pb-10 md:landscape:hidden ${isDark ? 'text-ink' : 'text-cream-soft'}`}>
              <div className="flex flex-col items-center justify-center">
                <div className="flex flex-col items-center text-center">
                  <p className={`text-[0.625rem] font-semibold uppercase tracking-[0.12em] sm:text-xs sm:tracking-[0.18em] ${isDark ? 'text-maroon' : 'text-cream-soft/90'}`}>{s.kicker}</p>
                  {/* Titles break onto two lines, as on desktop, so they stop short of the models. */}
                  <Heading className="mt-1 max-w-[6em] text-[1.4rem] leading-[1.05] sm:mt-2 sm:text-4xl">{s.title}</Heading>
                  <p className={`mt-2 hidden max-w-xs text-sm leading-relaxed sm:block ${isDark ? 'text-ink-soft' : 'text-cream-soft/90'}`}>{s.text}</p>
                  <div className="pointer-events-auto mt-2.5 sm:mt-5">
                    {/* The after: layer grows the tap area to 44px without making the button bigger in the banner. */}
                    <Button to={s.to} tabIndex={active ? 0 : -1} variant={isDark ? 'primary' : 'light'} size="sm" className="relative h-8! px-3! text-xs! after:absolute after:-inset-1.5 after:content-[''] sm:h-9! sm:px-4! sm:text-sm!">{s.cta}</Button>
                  </div>
                </div>
              </div>
            </div>

            {/* Wide screens: banner copy over the free wall. Below 1280px the group fills most of the width,
                so the copy sits in the top-left corner; from 1280px it is centred in the left part. */}
            <div className={`container-x absolute inset-0 hidden px-24 md:landscape:grid md:landscape:grid-cols-[1fr_2fr] xl:landscape:grid-cols-[2fr_3fr] ${isDark ? 'text-ink' : 'text-cream-soft'}`}>
              <div className="flex flex-col items-center pt-12 xl:justify-center xl:pt-0">
                <div className="flex flex-col items-center text-center">
                  <p className={`text-sm font-semibold uppercase tracking-[0.2em] ${isDark ? 'text-maroon' : 'text-cream-soft/90'}`}>{s.kicker}</p>
                  <Heading className="mt-3 pb-1 text-[clamp(2.25rem,4.6vw,4.75rem)] leading-[1.04]">{s.title}</Heading>
                  <p className={`mt-3 max-w-md text-lg leading-relaxed xl:max-w-sm xl:text-xl 2xl:max-w-lg ${isDark ? 'text-ink-soft' : 'text-cream-soft/90'}`}>{s.text}</p>
                  <div className="mt-8">
                    <Button to={s.to} tabIndex={active ? 0 : -1} variant={isDark ? 'primary' : 'light'} size="lg" className="min-w-56 xl:min-w-64">{s.cta}</Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )
      })}

      {/* Phones and portrait tablets: thin bars along the bottom of the banner, under the copy column like on
          wide screens. Colour follows the active slide's copy. */}
      <div className={`pointer-events-none absolute inset-x-0 bottom-0 z-20 grid grid-cols-[9fr_11fr] px-4 transition-colors duration-700 sm:bottom-2 sm:px-8 md:landscape:hidden ${dark ? 'text-ink' : 'text-cream-soft'}`}>
        <div role="group" aria-label="Choose a slide" className="pointer-events-auto flex justify-self-center">
          {timeline(false)}
        </div>
      </div>

      {/* Wide screens: soft bottom shade on light-copy slides (the timeline sits over a rug in two photos),
          then labelled tabs centred under the copy column. Colour follows the active slide's copy. */}
      <div aria-hidden className={`pointer-events-none absolute inset-x-0 bottom-0 z-10 hidden h-32 bg-gradient-to-t from-ink/55 to-transparent transition-opacity duration-700 md:landscape:block ${dark ? 'opacity-0' : 'opacity-100'}`} />
      <div className={`container-x absolute inset-x-0 bottom-0 z-20 hidden px-24 pb-8 transition-colors duration-700 md:landscape:grid md:landscape:grid-cols-[1fr_2fr] xl:landscape:grid-cols-[2fr_3fr] ${dark ? 'text-ink' : 'text-cream-soft'}`}>
        <div role="group" aria-label="Choose a slide" className="grid w-full max-w-md grid-cols-3 gap-5 justify-self-center">
          {timeline(true)}
        </div>
      </div>

      {/* Edge arrows on wide screens; phones swipe or tap the bars. */}
      <div className="absolute left-5 top-1/2 z-20 hidden -translate-y-1/2 md:landscape:block">
        <IconButton tone="glass" label="Previous slide" onClick={() => go(i - 1)} className="size-12! rounded-full!"><ChevronLeft size={22} /></IconButton>
      </div>
      <div className="absolute right-5 top-1/2 z-20 hidden -translate-y-1/2 md:landscape:block">
        <IconButton tone="glass" label="Next slide" onClick={() => go(i + 1)} className="size-12! rounded-full!"><ChevronRight size={22} /></IconButton>
      </div>
    </section>
  )
}

// Left-to-right underline (same as the Header links), drawn when the parent .group is hovered or focused.
const groupUnderline = 'relative after:absolute after:inset-x-0 after:-bottom-0.5 after:h-[1.5px] after:origin-right after:scale-x-0 after:bg-maroon after:transition-transform after:duration-300 after:ease-(--ease-silk) group-hover:after:origin-left group-hover:after:scale-x-100 group-focus-visible:after:scale-x-100'

// Still in the shop and menus, just not on the Home row.
const HIDDEN_CATEGORIES = ['menswear', 'designer-fabrics']
// Square 320px photos made for the circles (public/images/home/cat-<slug>.webp); others use the category's own image.
const CATEGORY_PHOTOS = ['co-ord-sets', 'jackets', 'dresses', 'sarees', 'dupattas', 'bottoms', 'menswear']
const categoryPhoto = (c) => CATEGORY_PHOTOS.includes(c.slug) ? img(`cat-${c.slug}`) : c.image

function CategoryCircles() {
  const { data, error } = useApi('/categories')
  if (error) return null
  return (
    <section aria-labelledby="categories-title" className="container-x py-14 md:py-20">
      <div className="flex items-end justify-between gap-6">
        <h2 id="categories-title" className="text-[1.75rem] md:text-4xl">Explore our collections</h2>
        <Link to="/shop" className="group -mb-2 inline-flex min-h-11 shrink-0 items-center gap-1.5 text-sm font-medium text-ink transition-colors hover:text-maroon">
          <span className={groupUnderline}>View all</span>
          <span className="flex transition-transform duration-300 ease-(--ease-silk) group-hover:translate-x-1"><ArrowRight size={16} /></span>
        </Link>
      </div>
      {/* 3 across on phones and tablets (two rows of 6), all six in one row from lg. */}
      <ul className="mt-8 grid grid-cols-3 gap-x-5 gap-y-8 sm:gap-x-10 md:mt-10 lg:grid-cols-6 lg:gap-x-10 xl:gap-x-14">
        {(data ? data.filter((c) => !HIDDEN_CATEGORIES.includes(c.slug)) : Array.from({ length: 6 }, () => null)).map((c, k) => (
          <li key={c?._id || k}>
            {c ? (
              <Link to={`/category/${c.slug}`} className="group flex flex-col items-center text-center">
                <div className="aspect-square w-full max-w-40 overflow-hidden rounded-full bg-cream">
                  {categoryPhoto(c) && <img src={categoryPhoto(c)} alt="" loading="lazy" width="320" height="320" className="size-full object-cover object-top transition-transform duration-500 ease-(--ease-silk) group-hover:scale-[1.03]" />}
                </div>
                <p className="mt-3 inline-flex items-center gap-1 text-[0.8rem] font-medium leading-snug text-ink transition-colors group-hover:text-maroon sm:text-sm md:text-[0.95rem]">
                  <span className={groupUnderline}>{c.name}</span>
                  <span className="hidden transition-transform duration-300 ease-(--ease-silk) group-hover:translate-x-0.5 sm:flex"><ArrowRight size={14} /></span>
                </p>
              </Link>
            ) : <div className="mx-auto aspect-square w-full max-w-40 animate-pulse rounded-full bg-line/50" />}
          </li>
        ))}
      </ul>
    </section>
  )
}

// Bento: tall, wide, then two singles. grid-flow-dense back-fills the gaps.
const CRAFT_TILES = ['row-span-2', 'col-span-2', '', '']

function ShopByCraft() {
  return (
    <section className="py-16 md:py-24">
      <div className="container-x">
        <h2 className="text-center text-3xl md:text-5xl">Shop by craft</h2>
        <div className="mt-10 grid grid-flow-dense auto-rows-[220px] grid-cols-2 gap-3 md:mt-12 md:auto-rows-[300px] md:gap-5 lg:grid-cols-3">
          {CRAFTS.map(({ label, q, img: name }, k) => (
            <Link key={q} to={`/shop?q=${q}`} className={`group relative overflow-hidden bg-line/40 ${CRAFT_TILES[k]}`}>
              <img src={img(name)} alt="" loading="lazy" className={`absolute inset-0 size-full object-cover transition duration-700 ease-(--ease-silk) group-hover:scale-105 ${k === 1 ? 'object-[center_45%]' : 'object-top'}`} />
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/5 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 text-cream-soft md:p-6">
                <h3 className="text-xl leading-tight md:text-3xl">{label}</h3>
                <span className="mb-1.5 flex shrink-0 transition-transform group-hover:translate-x-1"><ArrowRight size={22} /></span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

function Signature() {
  const { data, error } = useApi('/products?featured=1&limit=12')
  const track = useRef(null)
  const scroll = (dir) => { track.current.scrollBy({ left: dir * track.current.clientWidth * 0.8, behavior: 'smooth' }) }
  const card = 'w-[70vw] shrink-0 snap-start sm:w-[42vw] md:w-[300px]'
  return (
    <section className="py-20 md:py-24">
      <div className="container-x flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="eyebrow">From the lookbook</p>
          <h2 className="mt-3 text-4xl md:text-5xl">Signature pieces</h2>
        </div>
        <div className="flex items-center gap-2">
          <IconButton label="Scroll left" onClick={() => scroll(-1)} className="border border-line hover:border-maroon"><ArrowLeft size={20} /></IconButton>
          <IconButton label="Scroll right" onClick={() => scroll(1)} className="border border-line hover:border-maroon"><ArrowRight size={20} /></IconButton>
        </div>
      </div>
      {error ? <p className="container-x mt-10 text-ink-soft">These pieces couldn’t load right now. Please refresh the page.</p> : (
        <div ref={track} className="container-x mt-10 flex snap-x snap-mandatory scroll-px-5 gap-5 overflow-x-auto pb-4 [scrollbar-width:none] md:scroll-px-10 md:gap-7">
          {data ? data.items.map((p) => <ProductCard key={p._id} product={p} className={card} />)
            : Array.from({ length: 4 }, (_, k) => <ProductCardSkeleton key={k} className={card} />)}
        </div>
      )}
    </section>
  )
}

function Bespoke() {
  return (
    <section className="pb-20 md:pb-28">
      <div className="container-x grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <div>
          <h2 className="text-4xl md:text-6xl">Made for you, by hand.</h2>
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-ink-soft">
            Need a custom size, a coordinated look for an occasion, or a wholesale order? Share your idea and our Bardoli team will guide you on fabric, craft and fit.
          </p>
          <ul className="mt-7 grid gap-3 text-ink">
            {['Bespoke and couture creations', 'Retail, wholesale and export orders', 'Hand-finished by women artisans'].map((t) => (
              <li key={t} className="flex items-center gap-3"><span className="flex text-maroon"><TickSquare size={20} /></span>{t}</li>
            ))}
          </ul>
          <Button href={waLink('Hi Rangvanat, I would like to discuss a bespoke order.')} target="_blank" rel="noreferrer" size="lg" className="mt-9">
            <WhatsappLogo size={18} weight="fill" /> Enquire on WhatsApp
          </Button>
        </div>
        <div className="grid grid-cols-2 items-start gap-4 md:gap-6">
          <img src={img('rvj-08')} alt="Ivory mirror-work Khadi jacket" loading="lazy" className="aspect-[3/4] w-full object-cover object-top" />
          <img src={img('rvc-06')} alt="Assamese Gamosa embroidered co-ord set" loading="lazy" className="mt-12 aspect-[3/4] w-full object-cover object-top md:mt-20" />
        </div>
      </div>
    </section>
  )
}

function StoriesEdit() {
  return (
    <section className="grid lg:grid-cols-2">
      <img src={img('rvdt-01')} alt="Krishna peacock feather dupatta in royal blue and ivory Khadi" loading="lazy" className="h-[420px] w-full object-cover md:h-[520px] lg:h-full lg:min-h-[600px]" />
      <div className="flex flex-col justify-center px-5 py-14 md:px-16 lg:py-20">
        <h2 className="text-4xl md:text-6xl">Devotion, woven into Khadi.</h2>
        <p className="mt-5 max-w-md text-lg leading-relaxed text-ink-soft">
          Krishna’s peacock feather, the Ramayana chaupais, the sacred Shankh and the Seven Chakras, each interpreted by hand.
        </p>
        <div className="mt-8 flex max-w-lg flex-wrap gap-3">
          {STORIES.map(({ label, q }) => (
            <Button key={q} to={`/shop?q=${q}`} variant="outline" size="sm">{label}</Button>
          ))}
        </div>
      </div>
    </section>
  )
}

function NewIn() {
  const { data, error } = useApi('/products?sort=new&limit=8')
  if (error) return null
  return (
    <section className="py-20 md:py-28">
      <div className="container-x">
        <h2 className="text-center text-4xl md:text-5xl">New in</h2>
        <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 lg:grid-cols-4">
          {data ? data.items.map((p) => <ProductCard key={p._id} product={p} />)
            : Array.from({ length: 8 }, (_, k) => <ProductCardSkeleton key={k} />)}
        </div>
        <div className="mt-14 text-center"><Button to="/shop" variant="outline" size="lg">Shop the collection</Button></div>
      </div>
    </section>
  )
}

function Values() {
  const ref = useRef(null)
  const [active, setActive] = useState(0)
  useLayoutEffect(() => {
    const mm = gsap.matchMedia(ref)
    mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
      ScrollTrigger.create({
        trigger: ref.current,
        start: 'top top',
        end: `+=${VALUES.length * 60}%`,
        pin: true,
        snap: { snapTo: 1 / (VALUES.length - 1), duration: 0.4, ease: 'power2.out' },
        onUpdate: (self) => setActive(Math.round(self.progress * (VALUES.length - 1))),
      })
    })
    return () => mm.revert()
  }, [])

  return (
    <section ref={ref} aria-labelledby="values-title" className="relative border-t border-line">
      {/* Desktop with motion: pinned, scroll walks through the letters of the name. */}
      <div className="hidden min-h-[100dvh] flex-col items-center justify-center py-16 text-center lg:motion-safe:flex">
        <h2 id="values-title" className="font-display text-3xl italic text-ink-soft">What our name stands for</h2>
        <p aria-hidden className="mt-10 flex font-display text-[clamp(5rem,10.5vw,10rem)] font-medium leading-none">
          {VALUES.map(([l], k) => (
            <span key={k} className={`${letterColor(k)} px-[0.04em] transition-opacity duration-500 ${k === active ? 'opacity-100' : 'opacity-20'}`}>{l}</span>
          ))}
        </p>
        <div className="relative mt-14 h-36 w-full max-w-2xl">
          {VALUES.map(([, title, text], k) => (
            <div key={k} aria-hidden={k !== active} className={`absolute inset-0 transition duration-500 ease-(--ease-silk) ${k === active ? 'opacity-100' : 'pointer-events-none translate-y-4 opacity-0'}`}>
              <h3 className="text-4xl text-maroon md:text-5xl">{title}</h3>
              <p className="mx-auto mt-4 max-w-xl text-lg leading-relaxed text-ink-soft">{text}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Mobile and reduced motion: a plain list. */}
      <div className="container-x py-20 lg:motion-safe:hidden">
        <h2 className="text-4xl md:text-5xl">What our name stands for</h2>
        <ol className="mt-12 grid gap-x-12 gap-y-10 md:grid-cols-2">
          {VALUES.map(([l, title, text], k) => (
            <li key={k} data-reveal className="flex gap-5">
              <span className={`font-display text-6xl leading-none ${letterColor(k)}`}>{l}</span>
              <div>
                <h3 className="text-2xl text-maroon">{title}</h3>
                <p className="mt-2 leading-relaxed text-ink-soft">{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function Founder() {
  return (
    <section className="py-20 md:py-28">
      <div className="container-x grid items-center gap-16 lg:grid-cols-[0.85fr_1.15fr] lg:gap-24">
        <div data-reveal className="relative mx-auto w-full max-w-md lg:mx-0">
          <div aria-hidden className="absolute inset-0 translate-x-5 translate-y-5 border border-gold" />
          <img src="/images/founder-rachana-kapadia.jpg" alt="Rachana Kapadia, founder of Rangvanat" loading="lazy" width="1023" height="1537" className="relative aspect-[4/5] w-full object-cover object-top" />
        </div>
        <div>
          <p className="eyebrow">The soul behind Rangvanat</p>
          <h2 className="mt-5 text-5xl md:text-6xl">Rachana Kapadia</h2>
          <p className="mt-3 text-ink-soft">Designer, Founder &amp; Managing Director</p>
          <div className="ornament my-8 max-w-[12rem]"><i /></div>
          <p className="max-w-[60ch] leading-relaxed text-ink-soft">
            Born in the village of Madhi near Bardoli, Rachana brings over 20 years of experience in fashion design, manufacturing, retail and exports.
            Inspired by the legacy of Sardar Vallabhbhai Patel and Mahatma Gandhi’s vision of Khadi and Swadeshi, she founded Rangvanat to carry
            authentic Khadi into premium fashion, working closely with women artisans.
          </p>
          <p className="mt-8 max-w-[34ch] font-display text-2xl italic leading-snug text-maroon md:text-3xl">
            Her vision: to take Khadi and Indian artisanship from Bardoli to the global stage.
          </p>
          <Button to="/about" variant="outline" size="lg" className="mt-10">Our Story</Button>
        </div>
      </div>
    </section>
  )
}

function VisitStudio() {
  return (
    <section className="pb-20 md:pb-28">
      <div className="container-x">
        <div className="relative overflow-hidden bg-maroon px-6 py-16 text-center text-cream-soft md:px-16 md:py-20">
          <img src="/images/logo-only.svg" alt="" aria-hidden className="pointer-events-none absolute -right-16 -top-10 w-[420px] opacity-[0.08] md:w-[560px]" />
          <h2 className="relative text-4xl md:text-6xl">Visit our Bardoli studio</h2>
          <p className="relative mx-auto mt-5 max-w-xl leading-relaxed text-cream-soft/85">{ADDRESS}</p>
          <p className="relative mt-3 text-cream-soft/85">
            {PHONES.map((p, k) => <span key={p}>{k > 0 && <span className="px-2 text-gold">|</span>}<a href={`tel:${p.replaceAll(' ', '')}`} className="hover:text-gold">{p}</a></span>)}
          </p>
          <a href={`mailto:${EMAIL}`} className="relative mt-2 inline-block text-cream-soft/85 hover:text-gold">{EMAIL}</a>
          <p className="relative mt-8 font-display text-2xl text-gold md:text-3xl">Retail | Wholesale | Export</p>
          <Button href={MAPS} target="_blank" rel="noreferrer" variant="gold" size="lg" className="relative mt-8">Get directions</Button>
        </div>
      </div>
    </section>
  )
}

export default function Home() {
  return (
    <>
      <HeroSlider />
      <CategoryCircles />
      <ShopByCraft />
      <Signature />
      <Bespoke />
      <StoriesEdit />
      <NewIn />
      <Values />
      <Founder />
      <VisitStudio />
    </>
  )
}
