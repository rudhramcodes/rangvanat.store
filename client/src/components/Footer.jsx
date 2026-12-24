import { Link } from 'react-router'
import { Location, Call, Message } from './icons'
import { InstagramLogo } from '@phosphor-icons/react'
import { useApi } from '../lib/api'
import { PHONES, EMAIL, INSTAGRAM, ADDRESS, MAPS } from '../lib/site'

// Dark footer: cream text (about 9:1 on ink), gold headings and icons (about 6.5:1), the reversed logo.
const heading = 'font-sans text-xs font-semibold uppercase tracking-[0.12em] text-gold'
const link = 'text-cream-soft/75 underline-offset-4 transition-colors hover:text-cream-soft hover:underline'

export default function Footer() {
  const { data: categories = [] } = useApi('/categories')
  return (
    <footer className="bg-ink">
      <div className="container-x grid grid-cols-[1fr_auto] gap-x-6 gap-y-12 py-16 sm:grid-cols-2 md:gap-12 lg:grid-cols-[1.3fr_1fr_1fr_1.3fr]">
        <div className="max-md:col-span-2 max-md:flex max-md:flex-col max-md:items-center max-md:text-center">
          <img src="/images/full-logo-light.svg" alt="Rangvanat, Khadi Art by Rangvesh" className="w-44" />
          <p className="mt-6 max-w-xs leading-relaxed text-cream-soft/75">Authentic Khadi, crafted with women artisans in Bardoli, Gujarat.</p>
          <a href={INSTAGRAM} target="_blank" rel="noreferrer" className={`${link} mt-5 inline-flex items-center gap-2`}>
            <InstagramLogo size={20} weight="light" /> @rangvanat
          </a>
        </div>

        <div>
          <h3 className={heading}>Shop</h3>
          <ul className="mt-5 grid gap-2.5">
            {categories.map((c) => <li key={c._id}><Link to={`/category/${c.slug}`} className={link}>{c.name}</Link></li>)}
          </ul>
        </div>

        <div>
          <h3 className={heading}>Rangvanat</h3>
          <ul className="mt-5 grid gap-2.5">
            {[['Our Story', '/about'], ['Contact us', '/contact'], ['Shipping', '/shipping'], ['Returns & Exchange', '/returns'], ['Privacy Policy', '/privacy'], ['Terms', '/terms']].map(([label, to]) => (
              <li key={to}><Link to={to} className={link}>{label}</Link></li>
            ))}
          </ul>
        </div>

        <div className="grid content-start gap-5 text-cream-soft/75 max-md:col-span-2">
          <h3 className={heading}>Visit us</h3>
          <p className="flex gap-3 leading-relaxed"><span className="mt-0.5 flex shrink-0 text-gold"><Location size={20} /></span><a href={MAPS} target="_blank" rel="noreferrer" className={link}>{ADDRESS}</a></p>
          <p className="flex gap-3"><span className="mt-0.5 flex shrink-0 text-gold"><Call size={20} /></span>
            <span className="grid gap-1">{PHONES.map((p) => <a key={p} href={`tel:${p.replaceAll(' ', '')}`} className={link}>{p}</a>)}</span>
          </p>
          <p className="flex gap-3"><span className="mt-0.5 flex shrink-0 text-gold"><Message size={20} /></span><a href={`mailto:${EMAIL}`} className={link}>{EMAIL}</a></p>
        </div>
      </div>
      <div className="container-x border-t border-cream-soft/12 py-6 text-sm text-cream-soft/60">© {new Date().getFullYear()} Rangvanat. Khadi Art by Rangvesh.</div>
      {/* Closing wordmark, two-toned like the logo (RANG cream, VANAT gold) and fading out downward.
          SVG textLength stretches it to the content width at every screen size. Decorative only. */}
      <div aria-hidden className="container-x select-none overflow-hidden pt-2">
        <svg viewBox="0 0 1000 150" className="block w-full">
          <defs>
            <linearGradient id="wordmark-cream" gradientUnits="userSpaceOnUse" x1="0" y1="10" x2="0" y2="148">
              <stop offset="0.1" stopColor="#f7f2e8" stopOpacity="0.2" /><stop offset="1" stopColor="#f7f2e8" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="wordmark-gold" gradientUnits="userSpaceOnUse" x1="0" y1="10" x2="0" y2="148">
              <stop offset="0.1" stopColor="#cca756" stopOpacity="0.36" /><stop offset="1" stopColor="#cca756" stopOpacity="0" />
            </linearGradient>
          </defs>
          <text x="0" y="148" textLength="1000" lengthAdjust="spacingAndGlyphs" fontFamily="'Newsreader Variable', Georgia, serif" fontSize="196" fontWeight="500">
            <tspan fill="url(#wordmark-cream)">RANG</tspan><tspan fill="url(#wordmark-gold)">VANAT</tspan>
          </text>
        </svg>
      </div>
    </footer>
  )
}
