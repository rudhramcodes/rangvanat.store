import { useEffect } from 'react'
import { Link } from 'react-router'
import { DeviceTablet, Drop, GearSix, Needle, PaintBrush, StarFour, Yarn } from '@phosphor-icons/react'
import { ArrowRight } from '../components/icons'
import VisitStudio from '../components/VisitStudio'

// Wording follows the client's brochure (name, story, vision, mission, team); its nine RANGVANAT values are on Home.
const img = (name) => `/images/about/${name}.webp`

// Opening fan, left to right: photo, alt text, shape. Outer cards are tallest; the last two mirror the first two.
const FAN = [
  ['hero-1', 'Ivory Khadi co-ord set with a coat of red and orange folk flowers', 'aspect-[303/409] [clip-path:url(#tab-mid)] md:aspect-[303/571] md:[clip-path:url(#tab-tall)]'],
  ['hero-2', 'Khadi dupatta with a deep blue border embroidered in gold', 'aspect-[303/409] [clip-path:url(#tab-mid)] max-md:hidden'],
  ['hero-3', 'An artisan painting maroon flowers onto ivory Khadi', 'aspect-[363/286] rounded-[20px] max-md:order-last max-md:col-span-2 md:mb-[13%] lg:rounded-3xl'],
  ['hero-4', 'A charkha painted by hand on a Khadi jacket', 'aspect-[303/409] [clip-path:url(#tab-mid-flip)] max-md:hidden'],
  ['hero-5', 'Khadi jacket with bright folk motifs, worn over jeans', 'aspect-[303/409] [clip-path:url(#tab-mid-flip)] md:aspect-[303/571] md:[clip-path:url(#tab-tall-flip)]'],
]

// Icon, name, text, line drawing (images/crafts, tinted in the same colour), dye-like accent, and the matching pieces in the shop.
// No product lists natural dyeing yet, so that card opens the whole shop, like Authentic Khadi, which is every piece.
const TECHNIQUES = [
  [Yarn, 'Authentic Khadi', 'The cloth itself, from fine ivory Khadi to raw denim.', 'khadi', '#8a6a26', '/shop'],
  [Needle, 'Hand embroidery', 'Peacock feathers, lotuses and pearl blossoms, stitched by hand.', 'hand-embroidery', '#8c2901', '/shop?craft=embroidery'],
  [PaintBrush, 'Hand painting', 'Elephants, mandalas and the charkha, each painted straight onto the cloth.', 'hand-painting', '#2f6043', '/shop?craft=painted'],
  [DeviceTablet, 'Digital painting', 'Finely drawn artwork, from Warli scenes to garden florals, printed on Khadi.', 'digital-painting', '#2f5170', '/shop?craft=print'],
  [Drop, 'Natural dyeing', 'Colour worked into the cloth by our dyeing artisan, Archnaben.', 'natural-dyeing', '#9c3f54', '/shop'],
  [GearSix, 'Machine embroidery', 'Dense, even threadwork for Gamosa borders, geometric edges and florals.', 'machine-embroidery', '#a35f1b', '/shop?craft=embroidery'],
]

// Team names and roles exactly as the brochure groups them.
const PILLARS = [
  ['Krunal Kapadia', 'Chief Marketing Officer'],
  ['Rang Kapadia', 'Creative & AI Innovation Head'],
]
const BRAND_TEAM = [
  ['Rachana Kapadia', 'Founder, Managing Director, Designer'],
  ['Payal', 'Head of Production & Operations'],
  ['Rinkal', 'Digital Marketing & Brand Growth Specialist'],
  ['Riya', 'Brand Packaging Design & Development Specialist'],
  ['Aashka', 'Fashion & Brand Photographer'],
  ['Aarti', 'Graphic Design Specialist'],
  ['Smita Kapadia', 'Beauty & Grooming Specialist'],
  ['Mishri Tank', 'Brand Model'],
]
// Artisans also get a photo (images/team) of their kind of work. These are our pieces, not portraits.
const ARTISANS = [
  ['Mamtaben', 'Hanging & Embellishment Artisan', 'embellishment', 'Saree border with green and gold tassels'],
  ['Hetal', 'Hand Stitching Artisan', 'stitching', 'Orange stitched edging on an ivory Khadi top'],
  ['Jyotiben', 'Traditional Hand Embroidery Artisan', 'embroidery', 'Red and orange embroidered flowers on a Khadi coat'],
  ['Jesalben', 'Hand Painting Artist', 'painting', 'A hand painting maroon flowers onto Khadi'],
  ['Archnaben', 'Fabric Dyeing Artisan', 'dyeing', 'Deep purple dupatta with white motifs'],
  ['Nazia', 'Garment Tailoring Artisan', 'tailoring', 'Tied belt and lace edge of a white Khadi jacket'],
  ['Nimisha', 'Heritage Mehndi Artist', 'mehndi', 'Mandala motifs on beige Khadi'],
]
const MENTORS = [
  ['Yoginiben', 'CEO, Swaraj Ashram, Bardoli'],
  ['Ridham Kapadia', 'Emotional Support & Encouragement Mentor'],
  ['Alka', 'Artistic Heritage Mentor'],
  ['Nikki', 'Nature Inspiration Mentor'],
]

// The hero's folder tab: rounded corners with a top edge that steps down on one side. Drawn for a 303-wide photo.
function TabShape({ id, h, flip }) {
  return (
    <clipPath id={id} clipPathUnits="objectBoundingBox">
      <path transform={flip ? `matrix(${-1 / 303} 0 0 ${1 / h} 1 0)` : `scale(${1 / 303} ${1 / h})`}
        d={`M20 0H132C168 0 156 30 192 30H283Q303 30 303 50V${h - 20}Q303 ${h} 283 ${h}H20Q0 ${h} 0 ${h - 20}V20Q0 0 20 0Z`} />
    </clipPath>
  )
}

function Hero() {
  const enter = 'motion-safe:animate-[reveal_1s_var(--ease-silk)_both]'
  return (
    <section className="container-x pt-6 md:pt-8">
      <nav aria-label="Breadcrumb" className="text-sm text-ink-soft">
        <ol className="flex flex-wrap items-center gap-2">
          <li><Link to="/" className="transition-colors hover:text-maroon">Home</Link></li>
          <li aria-hidden>/</li>
          <li aria-current="page" className="text-ink">Our Story</li>
        </ol>
      </nav>
      <div className="relative z-10 mx-auto pt-10 text-center text-lg md:pt-12 lg:max-w-[61%]">
        <h1 className={`text-[2.6rem] leading-[1.05] md:text-6xl lg:text-5xl xl:text-6xl ${enter}`}>Weaving colours into fabric, and fabric into stories</h1>
        <p className={`mx-auto mt-5 max-w-[48ch] text-balance leading-relaxed text-ink-soft [animation-delay:120ms] ${enter}`}>
          Inspired by Bardoli, where the legacy of Sardar Vallabhbhai Patel meets the spirit of Khadi.
        </p>
      </div>
      <svg aria-hidden width="0" height="0" className="absolute">
        <TabShape id="tab-tall" h={571} /><TabShape id="tab-tall-flip" h={571} flip />
        <TabShape id="tab-mid" h={409} /><TabShape id="tab-mid-flip" h={409} flip />
      </svg>
      {/* On wide screens the outer cards rise beside the text: 9.8% is how much taller they are than their neighbours. */}
      <div className="mt-10 grid grid-cols-2 items-end gap-3 md:grid-cols-[303fr_303fr_363fr_303fr_303fr] lg:mt-[calc(2.5rem-9.8%)] lg:gap-4">
        {FAN.map(([name, alt, shape], k) => (
          <img key={name} src={img(name)} alt={alt} style={{ animationDelay: `${200 + Math.abs(k - 2) * 90}ms` }} className={`w-full object-cover object-top ${shape} ${enter}`} />
        ))}
      </div>
    </section>
  )
}

function Name() {
  return (
    <section className="container-x pt-20 text-center md:pt-28">
      <h2 className="text-4xl md:text-6xl">More than a name</h2>
      <p className="mx-auto mt-5 max-w-[46ch] text-lg leading-relaxed text-ink-soft">Rangvanat is a celebration of India’s timeless weaving heritage.</p>
      <div className="mt-10 grid gap-x-4 gap-y-12 md:mt-14 md:grid-cols-2 lg:gap-x-6">
        <div>
          <img src={img('rang')} alt="Three women in hand-painted and patchwork Khadi in many colours" loading="lazy" className="aspect-[640/504] w-full rounded-[20px] object-cover" />
          <h3 className="mt-6 text-3xl text-maroon md:text-4xl">Rang</h3>
          <p className="mx-auto mt-3 max-w-[42ch] text-lg leading-relaxed text-ink-soft">India’s vibrant colours, traditions, festivals, culture, emotions and diversity.</p>
        </div>
        <div>
          <img src={img('vanat')} alt="A weaver working at a handloom" loading="lazy" className="aspect-[640/504] w-full rounded-[20px] object-cover" />
          <h3 className="mt-6 text-3xl text-gold-deep md:text-4xl">Vanat <span lang="gu" className="font-sans text-[0.7em]">(વણાટ)</span></h3>
          <p className="mx-auto mt-3 max-w-[42ch] text-lg leading-relaxed text-ink-soft">India’s ancient art of weaving, a tradition that dates back over 5,000 years to the Indus Valley Civilization.</p>
        </div>
      </div>
      <p className="mx-auto mt-12 max-w-[34ch] text-balance font-display text-2xl leading-snug md:mt-16 md:text-3xl">Together, they are the harmony of colour, craftsmanship, culture and heritage in every thread.</p>
    </section>
  )
}

function Founder() {
  return (
    <section className="container-x grid items-center gap-10 pt-20 md:grid-cols-[1fr_1.3fr] md:pt-28 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
      <figure className="relative aspect-[4/5] overflow-hidden rounded-[20px]">
        <img src="/images/founder-rachana-kapadia.jpg" alt="Rachana Kapadia, founder of Rangvanat" loading="lazy" width="1023" height="1537" className="size-full object-cover object-[50%_75%]" />
        <figcaption className="absolute inset-x-0 bottom-0 isolate px-4 pb-5 pt-16 text-center text-cream-soft lg:pb-7 lg:pt-20">
          {/* The photo blurs and darkens towards the bottom so the name stays readable over the white shirt. */}
          <span aria-hidden className="absolute inset-0 -z-10 bg-ink/65 backdrop-blur-lg [mask-image:linear-gradient(to_top,black_45%,rgb(0_0_0/0.85)_62%,rgb(0_0_0/0.35)_82%,transparent)]" />
          <p className="font-display text-2xl leading-tight lg:text-3xl">Rachana Kapadia</p>
          <p className="mt-1 text-sm">Designer, Founder &amp; Managing Director</p>
        </figcaption>
      </figure>
      <div>
        <h2 className="text-4xl md:text-5xl lg:text-6xl">The soul behind Rangvanat</h2>
        <div className="mt-6 grid max-w-[62ch] gap-4 leading-relaxed text-ink-soft lg:text-lg">
          <p>Rachana Kapadia is a fashion designer, entrepreneur and the founder of Rangvesh and Rangvanat. Born in Madhi, a small village near Bardoli, she brings over 20 years in fashion design, manufacturing, retail, exports and international exhibitions.</p>
          <p>Inspired by Sardar Vallabhbhai Patel and Mahatma Gandhi’s vision of Khadi and Swadeshi, she founded Rangvanat to bring authentic Khadi into premium global fashion while preserving the soul of Indian craftsmanship.</p>
          <p>She works closely with women artisans to create sustainable livelihoods and safeguard traditional Indian crafts. Her work has earned national and international recognition for excellence in fashion, entrepreneurship and the promotion of India’s cultural heritage.</p>
        </div>
      </div>
    </section>
  )
}

function Crafts() {
  return (
    <section className="container-x pt-20 md:pt-28">
      <div className="text-center">
        <h2 className="text-4xl md:text-6xl">Six crafts, one cloth</h2>
        <p className="mx-auto mt-5 max-w-[48ch] text-lg leading-relaxed text-ink-soft">We don’t simply create garments. We preserve the rhythm of the loom, the wisdom of artisans and the colours of India.</p>
      </div>
      <ul className="mt-10 grid gap-4 sm:grid-cols-2 md:mt-14 lg:grid-cols-3 lg:gap-6">
        {TECHNIQUES.map(([Icon, name, text, art, accent, to]) => (
          <li key={name} style={{ '--c': accent }}>
            <Link to={to} className="group relative flex h-full flex-col overflow-hidden rounded-[20px] border border-line/60 bg-white shadow-[0_8px_24px_-16px_rgb(58_29_16/0.25)] transition duration-300 ease-(--ease-silk) hover:bg-[oklch(from_var(--c)_0.965_0.025_h)] motion-safe:hover:-translate-y-1">
              <div className="px-5 pt-5 md:px-6 md:pt-6">
                <div className="flex items-center gap-3">
                  <span aria-hidden className="flex size-12 shrink-0 items-center justify-center rounded-full bg-[oklch(from_var(--c)_0.94_0.035_h)] text-(--c) transition-colors duration-300 group-hover:bg-white"><Icon size={24} /></span>
                  <h3 className="flex-1 text-xl transition-colors duration-300 group-hover:text-(--c) xl:text-2xl">{name}</h3>
                </div>
                <p className="mt-4 text-ink-soft">{text}</p>
              </div>
              <img src={`/images/crafts/${art}.webp`} alt="" loading="lazy" className="mt-auto aspect-[2/1] w-full object-contain object-bottom px-4 pb-4 pt-2 opacity-80 transition-opacity duration-300 group-hover:opacity-100" />
              <span aria-hidden className="absolute bottom-4 right-4 flex size-10 items-center justify-center rounded-full border border-line/60 bg-white text-ink transition-colors duration-300 group-hover:border-ink group-hover:bg-ink group-hover:text-white"><ArrowRight size={18} /></span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Vision() {
  return (
    <section className="container-x pt-20 md:pt-28">
      <div className="relative isolate grid items-center overflow-hidden rounded-[20px] bg-[#fcf1e4] md:grid-cols-[1.15fr_1fr] lg:grid-cols-[1.3fr_1fr]">
        <div className="px-6 pt-10 md:py-12 md:pl-10 md:pr-6 lg:pl-14 xl:pl-20">
          <p className="eyebrow lg:text-sm">Our vision</p>
          <h2 className="mt-4 text-[clamp(2rem,11.5vw,2.9rem)] leading-[1.02] text-maroon-deep md:text-5xl lg:text-[4rem] xl:text-[5.25rem]">From Bardoli <em className="block">to the world.</em></h2>
          <p className="mt-5 max-w-[46ch] text-ink lg:text-lg">We envision a world where India’s weaving traditions thrive and Bardoli’s artisans are known for their craft.</p>
          <div aria-hidden className="mt-7 flex w-44 items-center gap-2 text-gold-deep"><span className="h-px flex-1 bg-current opacity-60" /><StarFour size={12} weight="fill" /><span className="h-px flex-1 bg-current opacity-60" /></div>
          <h3 className="eyebrow mt-7 font-sans lg:text-sm">Our mission</h3>
          <p className="mt-3 max-w-[46ch] text-ink lg:text-lg">We empower women and artisans through the creation of fine Khadi clothing rooted in India’s textile heritage.</p>
        </div>
        {/* The arch: a thin gold line around the photo, open at the bottom. */}
        <div className="mx-auto mt-10 w-[68%] max-w-[26rem] rounded-t-full border border-b-0 border-gold-deep/70 px-1.5 pt-1.5 md:mb-5 md:mt-5 md:w-[86%] md:self-end lg:ml-0 lg:w-[78%]">
          <img src={img('patola-saree')} alt="Patola-inspired Khadi saree with a green and red border" loading="lazy" width="810" height="941" className="aspect-[4/5] w-full rounded-t-full object-cover object-[45%_50%]" />
        </div>
        <img src="/images/about/sprig.svg" alt="" loading="lazy" width="160" height="344" className="absolute -right-6 bottom-6 -z-10 w-24 md:hidden lg:-right-5 lg:bottom-auto lg:top-6 lg:block lg:w-40" />
      </div>
    </section>
  )
}

function People({ title, people, className, columns = '', children }) {
  return (
    <div className={`flex flex-col rounded-[20px] px-5 py-6 md:p-7 ${className}`}>
      <h3 className="text-[1.6rem]">{title}</h3>
      <dl className={`mt-5 grid gap-x-7 gap-y-4 ${columns}`}>
        {people.map(([name, role]) => (
          <div key={name}>
            <dt className="font-semibold text-ink">{name}</dt>
            <dd className="text-[0.95rem] leading-snug text-ink/85">{role}</dd>
          </div>
        ))}
      </dl>
      {children}
    </div>
  )
}

function Team() {
  return (
    <section className="mb-16 mt-20 bg-[#fcf1e4] py-16 md:mb-24 md:mt-28 md:py-24">
      <div className="container-x">
        <div className="text-center">
          <h2 className="text-4xl text-maroon-deep md:text-6xl">United by heritage, driven by creativity</h2>
          <p className="mx-auto mt-5 max-w-[48ch] text-balance text-lg leading-relaxed text-ink-soft">The Vamarang of Rangvanat: the people behind our designs, our crafts and our studio.</p>
        </div>
        {/* Seven arches in a row; below lg they swipe sideways. */}
        <ul aria-label="Artisan Team" className="-mx-5 mt-10 flex snap-x scroll-px-5 gap-3.5 overflow-x-auto px-5 pb-1 text-center [scrollbar-width:none] md:-mx-10 md:mt-14 md:scroll-px-10 md:px-10 lg:mx-0 lg:grid lg:grid-cols-7 lg:overflow-visible lg:px-0 xl:gap-4.5">
          {ARTISANS.map(([name, role, photo, alt]) => (
            <li key={name} className="w-[42%] max-w-44 shrink-0 snap-start lg:w-auto lg:max-w-none">
              <div className="rounded-t-full border border-b-0 border-gold-deep/70 px-1.25 pt-1.25">
                <img src={`/images/team/${photo}.webp`} alt={alt} loading="lazy" width="300" height="470" className="aspect-[3/4.7] w-full rounded-t-full object-cover" />
              </div>
              <h3 className="mt-4 text-[1.35rem] xl:text-2xl">{name}</h3>
              <p className="mt-1 text-balance text-sm leading-snug text-ink-soft">{role}</p>
            </li>
          ))}
        </ul>
        <div className="mt-10 grid gap-3 md:mt-14 md:grid-cols-2 md:gap-4.5 xl:grid-cols-[1fr_2fr_1.15fr]">
          <People title="Pillars of Rangvanat" people={PILLARS} className="bg-[#f3dca6] text-[#6b4a0c]">
            <img src="/images/crafts/khadi.webp" alt="" loading="lazy" className="mt-auto w-full max-w-72 self-center pt-6 brightness-[.55]" />
          </People>
          <People title="Brand & Leadership" people={BRAND_TEAM} columns="sm:grid-cols-2" className="bg-[#d3e0cd] text-[#24503a] md:max-xl:order-last md:max-xl:col-span-2" />
          <People title="Heritage & Mentorship" people={MENTORS} className="bg-[#f3cfc4] text-maroon" />
        </div>
      </div>
    </section>
  )
}

export default function About() {
  useEffect(() => { document.title = 'Our Story | Rangvanat' }, [])
  return (
    <>
      <Hero />
      <Name />
      <Founder />
      <Crafts />
      <Vision />
      <Team />
      <VisitStudio className="rounded-[20px]" />
    </>
  )
}
