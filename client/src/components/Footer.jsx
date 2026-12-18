import { Link } from 'react-router'
import { Location, Call, Message } from './icons'
import { InstagramLogo } from '@phosphor-icons/react'
import { useApi } from '../lib/api'
import { PHONES, EMAIL, INSTAGRAM, ADDRESS, MAPS } from '../lib/site'

const heading = 'font-sans text-xs font-semibold uppercase tracking-[0.12em] text-ink'
const link = 'text-ink-soft transition-colors hover:text-maroon'

export default function Footer() {
  const { data: categories = [] } = useApi('/categories')
  return (
    <footer className="border-t border-line">
      <div className="container-x grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1.3fr]">
        <div>
          <img src="/images/full-logo.svg" alt="Rangvanat, Khadi Art by Rangvesh" className="w-44" />
          <p className="mt-6 max-w-xs leading-relaxed text-ink-soft">Authentic Khadi, crafted with women artisans in Bardoli, Gujarat.</p>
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

        <div className="grid content-start gap-5 text-ink-soft">
          <h3 className={heading}>Visit us</h3>
          <p className="flex gap-3 leading-relaxed"><span className="mt-0.5 flex shrink-0 text-maroon"><Location size={20} /></span><a href={MAPS} target="_blank" rel="noreferrer" className={link}>{ADDRESS}</a></p>
          <p className="flex gap-3"><span className="mt-0.5 flex shrink-0 text-maroon"><Call size={20} /></span>
            <span className="grid gap-1">{PHONES.map((p) => <a key={p} href={`tel:${p.replaceAll(' ', '')}`} className={link}>{p}</a>)}</span>
          </p>
          <p className="flex gap-3"><span className="mt-0.5 flex shrink-0 text-maroon"><Message size={20} /></span><a href={`mailto:${EMAIL}`} className={link}>{EMAIL}</a></p>
        </div>
      </div>
      <div className="container-x border-t border-line py-6 text-sm text-ink-soft">© {new Date().getFullYear()} Rangvanat. Khadi Art by Rangvesh.</div>
      <div className="band" aria-hidden />
    </footer>
  )
}
