import { useEffect } from 'react'
import { DeviceTablet, Drop, GearSix, Needle, PaintBrush, Yarn } from '@phosphor-icons/react'
import VisitStudio from '../components/VisitStudio'

// Everything here comes from the client's brochure: name, story, vision, mission, crafts and team.
const img = (name) => `/images/about/${name}.webp`
const home = (name) => `/images/home/${name}.webp`

// Opening row: tall and short photos take turns, centred on one line.
const PHOTOS = [
  [img('artisan'), 'An artisan painting maroon flowers onto ivory Khadi'],
  [home('rvj-07'), 'Sleeveless ivory Khadi jacket with a fine maroon edge'],
  [img('rvj-05'), 'Khadi jacket with bright folk motifs, worn over jeans'],
  [img('rvj-03'), 'Long denim Khadi jacket printed with blue florals'],
]

const TECHNIQUES = [
  [Yarn, 'Authentic Khadi', 'The cloth itself, from fine ivory Khadi to raw denim.'],
  [Needle, 'Hand embroidery', 'Peacock feathers, lotuses and pearl blossoms, stitched by hand.'],
  [PaintBrush, 'Hand painting', 'Elephants, mandalas and the charkha, each painted straight onto the cloth.'],
  [DeviceTablet, 'Digital painting', 'Finely drawn artwork, from Warli scenes to garden florals, printed on Khadi.'],
  [Drop, 'Natural dyeing', 'Colour worked into the cloth by our dyeing artisan, Archnaben.'],
  [GearSix, 'Machine embroidery', 'Dense, even threadwork for Gamosa borders, geometric edges and florals.'],
]

const ARTISANS = [
  ['Mamtaben', 'Hangings and embellishment'],
  ['Hetal', 'Hand stitching'],
  ['Jyotiben', 'Traditional hand embroidery'],
  ['Jesalben', 'Hand painting'],
  ['Archnaben', 'Fabric dyeing'],
  ['Nazia', 'Garment tailoring'],
  ['Nimisha', 'Heritage mehndi art'],
]
const TEAM = [
  ['Krunal Kapadia', 'Chief Marketing Officer'],
  ['Rang Kapadia', 'Creative and AI Innovation Head'],
  ['Payal', 'Production and operations'],
  ['Rinkal', 'Digital marketing and brand growth'],
  ['Riya', 'Packaging design'],
  ['Aashka', 'Fashion and brand photography'],
  ['Aarti', 'Graphic design'],
  ['Smita Kapadia', 'Beauty and grooming'],
  ['Mishri Tank', 'Brand model'],
]
const MENTORS = [
  ['Yoginiben', 'CEO, Swaraj Ashram, Bardoli'],
  ['Alka', 'Artistic heritage'],
  ['Nikki', 'Nature inspiration'],
  ['Ridham Kapadia', 'Support and encouragement'],
]

const VISION = 'Keep India’s weaving heritage alive, and take its craftsmanship from Bardoli to the world.'

function Hero() {
  const enter = 'motion-safe:animate-[reveal_1s_var(--ease-silk)_both]'
  return (
    <section className="relative">
      {/* The gold band stops halfway down the photos, on a slight slant. */}
      <div aria-hidden className="absolute inset-x-0 bottom-[22%] top-0 bg-gold [clip-path:polygon(0_0,100%_0,100%_100%,0_calc(100%-1.5vw))] lg:bottom-[min(12.5vw,11.25rem)]" />
      <div className="container-x relative pt-14 text-center md:pt-20 lg:pt-[clamp(2.5rem,8vh,5rem)]">
        <h1 className={`mx-auto max-w-[16ch] text-[2.6rem] leading-[1.03] md:text-6xl lg:max-w-none xl:text-7xl ${enter}`}>Khadi, finished by hand in Bardoli</h1>
        <p className={`mx-auto mt-5 max-w-[54ch] text-lg leading-relaxed [animation-delay:120ms] ${enter}`}>
          Rangvanat makes sarees, jackets, co-ord sets and dupattas from authentic Khadi. Seven artisans embroider, paint, dye and stitch them.
        </p>
        <div className={`mt-10 grid grid-cols-2 items-center gap-3 [animation-delay:240ms] md:gap-5 lg:mt-12 lg:grid-cols-4 ${enter}`}>
          {PHOTOS.map(([src, alt], k) => (
            <img key={src} src={src} alt={alt} className={`w-full object-cover object-top ${k % 2 ? 'aspect-square lg:aspect-[6/5]' : 'aspect-[4/5] lg:aspect-[5/6]'}`} />
          ))}
        </div>
      </div>
    </section>
  )
}

function Name() {
  return (
    <section className="container-x pt-20 md:pt-28">
      <h2 className="max-w-[16ch] text-4xl md:text-6xl"><span className="text-maroon">Rang</span> is colour. <span className="text-gold-deep">Vanat</span> is weaving.</h2>
      <div className="mt-8 grid gap-6 text-lg leading-relaxed text-ink-soft md:mt-10 md:grid-cols-2 md:gap-16 lg:gap-24">
        <p>Rang stands for India’s vibrant colours: its festivals, traditions, culture and emotions, in every shade they come in.</p>
        <p>Vanat, <span lang="gu">વણાટ</span> in Gujarati, comes from India’s ancient art of weaving. The craft goes back over 5,000 years, to the Indus Valley Civilization.</p>
      </div>
    </section>
  )
}

function Founder() {
  return (
    <section className="container-x grid items-center gap-12 pt-20 md:pt-28 lg:grid-cols-[1fr_1.1fr] lg:gap-24">
      {/* The name card hangs half off the bottom of the photo; pb keeps room for it. */}
      <div className="relative pb-10">
        <img src="/images/founder-rachana-kapadia.jpg" alt="Rachana Kapadia, founder of Rangvanat" loading="lazy" width="1023" height="1537" className="aspect-square w-full object-cover object-[50%_12%]" />
        <div className="absolute inset-x-6 bottom-0 mx-auto max-w-sm rounded-md bg-white px-5 py-5 text-center shadow-[0_24px_50px_-28px_rgba(95,28,0,0.5)]">
          <p className="font-display text-2xl text-ink">Rachana Kapadia</p>
          <p className="mt-1 text-sm text-ink-soft">Designer, Founder &amp; Managing Director</p>
        </div>
      </div>
      <div>
        <h2 className="text-4xl md:text-[3.25rem]">It began in a village near Bardoli</h2>
        <div className="mt-6 grid max-w-[60ch] gap-5 text-lg leading-relaxed text-ink-soft">
          <p>Rachana was born in Madhi, and has spent over 20 years in fashion design, manufacturing, retail, exports and international exhibitions. She is the founder of both Rangvesh and Rangvanat.</p>
          <p>The legacy of Sardar Vallabhbhai Patel, and Mahatma Gandhi’s vision of Khadi and Swadeshi, led her to bring authentic Khadi into premium fashion.</p>
        </div>
        <p className="mt-8 max-w-[34ch] border-l-2 border-gold pl-5 font-display text-2xl italic leading-snug text-maroon">
          She works closely with women artisans, so that traditional crafts stay a livelihood as well as a heritage.
        </p>
      </div>
    </section>
  )
}

function Crafts() {
  return (
    <section className="container-x py-20 text-center md:py-28">
      <h2 className="text-4xl md:text-6xl">Six crafts, one cloth</h2>
      <p className="mx-auto mt-5 max-w-[46ch] text-lg leading-relaxed text-ink-soft">Every piece begins as Khadi. The design decides which of these crafts comes next.</p>
      <ul className="mt-12 grid gap-x-10 gap-y-12 sm:grid-cols-2 md:mt-16 lg:grid-cols-3 lg:gap-x-16 lg:gap-y-14">
        {TECHNIQUES.map(([Icon, name, text]) => (
          <li key={name}>
            <span aria-hidden className="mx-auto grid h-20 w-[5.5rem] place-items-center rounded-[58%_42%_47%_53%/52%_57%_43%_48%] bg-gold text-ink"><Icon size={38} weight="light" /></span>
            <h3 className="mt-5 text-2xl">{name}</h3>
            <p className="mx-auto mt-2 max-w-[34ch] leading-relaxed text-ink-soft">{text}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Vision() {
  return (
    <section className="grid bg-maroon text-cream-soft lg:min-h-[calc(100svh-72px)] lg:grid-cols-2">
      <img src={img('patola-saree')} alt="Patola-inspired Khadi saree with a green and red border" loading="lazy" width="810" height="941" className="aspect-[4/5] w-full object-cover object-top md:aspect-[4/3] lg:aspect-auto lg:h-full" />
      <div className="flex flex-col justify-center px-5 py-16 md:px-10 md:py-20 xl:px-20">
        <h2 className="font-sans text-base font-semibold tracking-normal text-gold">Our vision</h2>
        {/* The words darken in line by line as the sentence scrolls up (data-ink in index.css). */}
        <p data-ink className="mt-4 max-w-[20ch] text-balance font-display text-[2.4rem] leading-[1.12] tracking-[-0.015em] md:text-6xl">
          {VISION.split(' ').map((w, k) => <span key={k}>{w}{' '}</span>)}
        </p>
        <h2 className="mt-12 font-sans text-base font-semibold tracking-normal text-gold">Our mission</h2>
        <p className="mt-3 max-w-[44ch] text-lg leading-relaxed text-cream-soft/90">
          Support women and artisans through their craft, and preserve India’s artistic legacy.
        </p>
      </div>
    </section>
  )
}

function People({ title, people }) {
  return (
    <div>
      <h3 className="text-2xl md:text-3xl">{title}</h3>
      <dl className="mt-6 grid gap-x-10 gap-y-5 sm:grid-cols-2">
        {people.map(([name, role]) => (
          <div key={name}>
            <dt className="font-semibold text-ink">{name}</dt>
            <dd className="mt-0.5 text-ink-soft">{role}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

function Artisans() {
  return (
    <section className="py-20 md:py-28">
      <div className="container-x">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
          <div>
            <h2 className="text-4xl md:text-6xl">The artisans</h2>
            <p className="mt-5 max-w-[36ch] text-lg leading-relaxed text-ink-soft">The people who embroider, paint, dye and tailor our pieces.</p>
            <img src={home('rvj-06')} alt="Belted ivory Khadi jacket with a mirror-work border" loading="lazy" className="mt-10 hidden aspect-square w-full object-cover lg:block" />
          </div>
          <dl>
            {ARTISANS.map(([name, craft]) => (
              <div key={name} className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-t border-line py-4 last:border-b">
                <dt className="font-display text-[1.7rem] leading-tight text-maroon md:text-[2.75rem]">{name}</dt>
                <dd className="text-ink-soft md:text-lg">{craft}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="mt-20 grid gap-14 lg:grid-cols-[1.6fr_1fr] lg:gap-20">
          <People title="Studio and leadership" people={TEAM} />
          <People title="Mentors" people={MENTORS} />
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
      <Artisans />
      <VisitStudio />
    </>
  )
}
