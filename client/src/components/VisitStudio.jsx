import { ADDRESS, PHONES, EMAIL, MAPS } from '../lib/site'
import { Button } from './ui'

// Closing block on Home and Our Story.
export default function VisitStudio() {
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
