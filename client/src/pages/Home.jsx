import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { ArrowRight, ChevronLeft, ChevronRight } from '../components/icons'
import { WhatsappLogo } from '@phosphor-icons/react'
import { useApi } from '../lib/api'
import { waLink, CRAFTS, INSTAGRAM } from '../lib/site'
import { Button, IconButton } from '../components/ui'
import ProductCard, { ProductCardSkeleton } from '../components/ProductCard'
import VisitStudio from '../components/VisitStudio'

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
// Letter, word, meaning, and which part of its photo (public/images/home/name-1..9.webp) stays in view. The photos are
// free-licence Unsplash stand-ins: FdiCN85zhXY, jZJ8IoqaMFo, tEBgGsr0Wsc, xv7DTjnx2YQ, e7xzcIU8SSk, XCd_6nOdzjo, sT9zI42WgAc, uhwjvO5c3BI, YedIOI3w4cE.
const VALUES = [
  ['R', 'Roots', 'Rooted in India’s timeless weaving traditions.', 'object-[55%_50%]'],
  ['A', 'Artisan', 'Celebrating the skilled hands behind every masterpiece.', 'object-[50%_15%]'],
  ['N', 'Nature', 'Honouring natural fibres and sustainable living.', 'object-[50%_60%]'],
  ['G', 'Global Recognition', 'Taking India’s heritage from village looms to global recognition.', 'object-center'],
  ['V', 'Village', 'Where every thread begins.', 'object-[85%_60%]'],
  ['A', 'Art of Handweaving', 'Each thread is carefully interlaced on the loom, transforming yarn into timeless stories.', 'object-right'],
  ['N', 'Nation', 'Celebrating the spirit of India, preserving and sharing the nation’s rich handwoven heritage.', 'object-[50%_30%]'],
  ['A', 'Awareness', 'Creating mindful fashion that honours artisans, preserves tradition, and protects the planet.', 'object-[50%_45%]'],
  ['T', 'Timeless', 'Fashion that transcends trends, heritage woven into contemporary elegance for generations to come.', 'object-[50%_45%]'],
]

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

function ViewAll({ to, href, children }) {
  const Tag = to ? Link : 'a'
  return (
    <Tag {...(to ? { to } : { href, target: '_blank', rel: 'noreferrer' })} className="group -mb-2 inline-flex min-h-11 shrink-0 items-center gap-1.5 text-sm font-medium text-ink transition-colors hover:text-maroon">
      <span className={groupUnderline}>{children}</span>
      <span className="flex transition-transform duration-300 ease-(--ease-silk) group-hover:translate-x-1"><ArrowRight size={16} /></span>
    </Tag>
  )
}

// Title and one link on the right: the opening line of every row below the collections.
function SectionHead({ title, children }) {
  return (
    <div className="flex items-end justify-between gap-6">
      <h2 className="text-[1.75rem] max-[374px]:text-[6.7vw] md:text-4xl">{title}</h2>
      {children}
    </div>
  )
}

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
        <h2 id="categories-title" className="text-[1.75rem] max-[374px]:text-[6.7vw] md:text-4xl">Explore <span className="max-sm:hidden">our </span>collections</h2>
        <ViewAll to="/shop">View all</ViewAll>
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

function PieceRow({ items }) {
  return (
    <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 md:mt-10 md:gap-x-6 lg:grid-cols-4">
      {items ? items.map((p) => <li key={p._id}><ProductCard product={p} /></li>)
        : Array.from({ length: 4 }, (_, k) => <li key={k}><ProductCardSkeleton /></li>)}
    </ul>
  )
}

function Signature() {
  const { data, error } = useApi('/products?featured=1&limit=4')
  if (error) return null
  return (
    <section className="container-x pb-16 md:pb-24">
      <SectionHead title="Signature pieces"><ViewAll to="/shop">View all</ViewAll></SectionHead>
      <PieceRow items={data?.items} />
    </section>
  )
}

// Two photo banners. Below md a tall photo fades into the maroon and the copy rises into the fade; from md the copy sits on the photo, over a maroon shade.
function Banner({ src, alt, title, text, children }) {
  return (
    <div className="relative bg-maroon-deep text-cream-soft">
      <img src={img(src)} alt={alt} loading="lazy" width="1440" height="810" className="aspect-[4/5] w-full object-cover object-[92%_0] max-md:[mask-image:linear-gradient(to_top,transparent,#000_32%)] sm:aspect-[3/2] md:aspect-[2/1] md:object-top xl:aspect-video" />
      <div aria-hidden className="absolute inset-0 hidden bg-gradient-to-r from-maroon-deep/90 via-maroon-deep/75 via-42% to-transparent to-68% md:block" />
      <div className="relative -mt-12 px-5 pb-8 md:absolute md:inset-y-0 md:left-0 md:mt-0 md:flex md:w-[45%] md:flex-col md:items-start md:justify-center md:pb-0 md:pl-10 md:pr-0">
        <h2 className="text-4xl xl:text-[2.1rem]">{title}</h2>
        <p className="mt-3 max-w-[34ch] leading-relaxed text-cream-soft/90">{text}</p>
        <div className="mt-6">{children}</div>
      </div>
    </div>
  )
}

function Banners() {
  return (
    <section className="container-x grid gap-3 pb-16 md:gap-5 md:pb-24 xl:grid-cols-2">
      <Banner src="banner-stories" alt="Ivory Khadi saree with a maroon and gold border, worn in a carved stone corridor" title="Sarees that carry a story"
        text="Patola and Ramayana motifs on authentic Khadi, for weddings, festivals and family days.">
        <Button to="/category/sarees" variant="light">Shop sarees</Button>
      </Banner>
      <Banner src="banner-bespoke" alt="An artisan painting maroon flowers onto ivory Khadi" title="Made for you, by hand"
        text="Tell us the fabric, craft and size you want. Our Bardoli team will guide you from there.">
        <Button variant="light" href={waLink('Hi Rangvanat, I would like to discuss a bespoke order.')} target="_blank" rel="noreferrer">
          <WhatsappLogo size={18} weight="fill" /> Enquire on WhatsApp
        </Button>
      </Banner>
    </section>
  )
}

/* Full-screen while it is on screen: scrolling lights the name letter by letter, and each letter brings its
   meaning and photo (public/images/home/name-1..9.webp). CSS sticky holds it in place, so nothing hijacks the scroll. */
function Values() {
  const ref = useRef(null)
  const [active, setActive] = useState(0)
  const [near, setNear] = useState(false) // all nine photos load two screens ahead, so none appears late
  useEffect(() => {
    const onScroll = () => {
      const { top, height } = ref.current.getBoundingClientRect()
      const stage = ref.current.firstElementChild
      if (top < innerHeight * 3) setNear(true)
      const p = Math.min(1, Math.max(0, (parseFloat(getComputedStyle(stage).top) - top) / (height - stage.offsetHeight)))
      ref.current.style.setProperty('--p', p)
      setActive(Math.min(VALUES.length - 1, Math.floor(p * VALUES.length)))
    }
    onScroll()
    addEventListener('scroll', onScroll, { passive: true })
    addEventListener('resize', onScroll)
    return () => { removeEventListener('scroll', onScroll); removeEventListener('resize', onScroll) }
  }, [])

  return (
    // Photo, name, then meaning; from lg the photo takes the full height on the left and the rest stacks beside it.
    // Every order keeps the copy clear of the floating WhatsApp button. Type also scales with height, for short laptops.
    // --bar: the sticky header (the header stack minus its 36px announcement line). 45svh of scrolling per letter.
    <section ref={ref} aria-labelledby="values-title" className="h-[505svh] bg-maroon-deep text-cream-soft [--bar:calc(var(--chrome)-36px)]">
      <div className="container-x sticky top-(--bar) flex h-[calc(100svh-var(--bar))] flex-col gap-5 py-6 md:gap-8 lg:grid lg:grid-cols-[5fr_6fr] lg:grid-rows-[auto_auto_minmax(0,1fr)] lg:gap-x-16 lg:gap-y-[min(2rem,3svh)] lg:py-[min(4.5rem,8svh)] xl:gap-x-20">
        <h2 id="values-title" className="text-center text-2xl sm:text-[1.75rem] md:text-4xl lg:col-start-2 lg:text-left lg:text-3xl">What our name stands for</h2>

        <div aria-hidden className="relative min-h-0 flex-1 overflow-hidden lg:col-start-1 lg:row-span-3 lg:row-start-1">
          {VALUES.map(([, title, , position], k) => (
            <img key={title} src={img(`name-${k + 1}`)} alt="" loading={near ? 'eager' : 'lazy'}
              className={`absolute inset-0 size-full object-cover ${position} transition-[clip-path,scale] duration-900 ease-(--ease-silk) ${k <= active ? 'scale-100 [clip-path:inset(0)]' : 'scale-110 [clip-path:inset(100%_0_0_0)]'}`} />
          ))}
        </div>

        <div aria-hidden className="lg:col-start-2">
          <p className="grid grid-cols-9 text-center font-display text-[min(9.5vw,15svh)] font-medium leading-none lg:flex lg:justify-between lg:text-[min(4.9vw,4.5rem)]">
            {VALUES.map(([l, title], k) => (
              <span key={title} className={`transition-opacity duration-500 ${k < 4 ? '' : 'text-gold'} ${k <= active ? '' : 'opacity-20'}`}>{l}</span>
            ))}
          </p>
          <div className="mt-2 h-0.5 bg-cream-soft/20 lg:mt-3"><div className="h-full origin-left scale-x-(--p) bg-gold" /></div>
        </div>

        <ol className="grid lg:col-start-2">
          {VALUES.map(([l, title, text], k) => (
            <li key={title} className={`col-start-1 row-start-1 transition duration-600 ease-(--ease-silk) lg:self-center ${k === active ? 'delay-100' : `opacity-0 ${k < active ? '-translate-y-6' : 'translate-y-6'}`}`}>
              <h3 className="text-[min(2.25rem,9.5vw)] leading-none sm:text-5xl md:text-6xl lg:text-[min(4.5rem,10svh)] xl:text-[min(5.5rem,12svh)]"><span className="text-gold">{l}</span>{title.slice(1)}</h3>
              <p className="mt-3 max-w-[34ch] leading-relaxed text-cream-soft/85 max-sm:pr-16 md:text-xl md:leading-relaxed lg:mt-[min(1.5rem,3svh)]">{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function Seal() {
  return (
    <svg viewBox="0 0 200 200" role="img" aria-label="Rangvanat, handcrafted in Bardoli" className="w-40 xl:w-44">
      <defs><path id="seal-ring" d="M100 100m0 79a79 79 0 1 1 .01 0" /></defs>
      <g fill="none" className="stroke-gold"><circle cx="100" cy="100" r="97" /><circle cx="100" cy="100" r="68" /></g>
      <text className="fill-maroon font-sans text-[12.5px] font-medium"><textPath href="#seal-ring" textLength="488">HANDCRAFTED IN BARDOLI  ✦  AUTHENTIC KHADI  ✦  </textPath></text>
      <image href="/images/logo-only.svg" x="55" y="65" width="90" height="70" />
    </svg>
  )
}

function Founder() {
  return (
    <section className="container-x grid items-center gap-8 py-16 md:grid-cols-[1.15fr_1fr] md:gap-14 md:py-24 lg:grid-cols-[1.3fr_1fr_0.7fr] lg:gap-16">
      <div>
        <p className="eyebrow">The soul behind Rangvanat</p>
        <h2 className="mt-3 text-4xl md:text-5xl">Rachana Kapadia</h2>
        <p className="mt-2 text-ink-soft">Designer, Founder &amp; Managing Director</p>
        <p className="mt-6 max-w-[56ch] leading-relaxed text-ink-soft">
          Born in the village of Madhi near Bardoli, Rachana brings over 20 years of experience in fashion design, manufacturing, retail and exports.
          Inspired by Sardar Vallabhbhai Patel’s legacy and Mahatma Gandhi’s vision of Khadi and Swadeshi, she founded Rangvanat to carry
          authentic Khadi into premium fashion, working closely with women artisans.
        </p>
        <Button to="/about" size="lg" className="mt-8 max-md:w-full">Our Story</Button>
      </div>
      <img src="/images/founder-rachana-kapadia.jpg" alt="Rachana Kapadia, founder of Rangvanat" loading="lazy" width="1023" height="1537"
        className="mx-auto aspect-[5/6] w-full max-w-sm rounded-t-full object-cover object-[50%_35%] max-md:-order-1 md:max-w-none" />
      <div className="hidden items-center gap-6 md:col-span-2 md:flex md:justify-center md:text-left lg:col-span-1 lg:flex-col lg:text-center">
        <Seal />
        <p className="max-w-[16ch] font-display text-2xl italic leading-snug text-maroon">Khadi, from Bardoli to the global stage</p>
      </div>
    </section>
  )
}

function ShopByCraft() {
  return (
    <section className="container-x pb-16 md:pb-24">
      <SectionHead title="Shop by craft"><ViewAll to="/shop">View all</ViewAll></SectionHead>
      <div className="mt-8 grid grid-cols-2 gap-3 md:mt-10 md:gap-5 lg:grid-cols-4">
        {CRAFTS.map(({ label, q, img: name }) => (
          <Link key={q} to={`/shop?q=${q}`} className="group relative aspect-[3/4] overflow-hidden bg-line/40">
            <img src={img(name)} alt="" loading="lazy" className="size-full object-cover object-top transition duration-700 ease-(--ease-silk) group-hover:scale-[1.03]" />
            <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/5 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-3.5 text-cream-soft md:p-5">
              <h3 className="text-lg leading-tight md:text-2xl">{label}</h3>
              <span className="mb-0.5 flex shrink-0 transition-transform group-hover:translate-x-1"><ArrowRight size={20} /></span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}

// Picked by hand: jackets photographed on their own that no other section on this page shows.
const JACKET_EDIT = ['RVJ-08', 'RVJ-01', 'RVJ-03', 'RVJ-07']

function JacketEdit() {
  const { data, error } = useApi('/products?category=jackets&limit=50')
  if (error) return null
  return (
    <section className="container-x pb-16 md:pb-24">
      <SectionHead title="The jacket edit"><ViewAll to="/category/jackets">View all</ViewAll></SectionHead>
      <PieceRow items={data?.items.filter((p) => JACKET_EDIT.includes(p.code))} />
    </section>
  )
}

function Community() {
  return (
    <section className="container-x pb-16 md:pb-24">
      <SectionHead title="Khadi, up close"><ViewAll href={INSTAGRAM}>Instagram</ViewAll></SectionHead>
      {/* One link for all six; the heading's link is the one keyboards and screen readers use. */}
      <a href={INSTAGRAM} target="_blank" rel="noreferrer" tabIndex={-1} aria-hidden className="mt-8 grid grid-cols-3 gap-2 md:mt-10 md:gap-4 lg:grid-cols-6">
        {[1, 2, 3, 4, 5, 6].map((k) => (
          <span key={k} className="aspect-square overflow-hidden bg-line/40">
            <img src={img(`gram-${k}`)} alt="" loading="lazy" width="560" height="560" className="size-full object-cover transition duration-700 ease-(--ease-silk) hover:scale-[1.03]" />
          </span>
        ))}
      </a>
    </section>
  )
}

export default function Home() {
  return (
    <>
      <HeroSlider />
      <CategoryCircles />
      <Signature />
      <Banners />
      <Values />
      <Founder />
      <ShopByCraft />
      <JacketEdit />
      <Community />
      <VisitStudio />
    </>
  )
}
