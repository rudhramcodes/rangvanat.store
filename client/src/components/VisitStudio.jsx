import { ADDRESS, PHONES, EMAIL, MAPS } from '../lib/site'
import { Button } from './ui'

// Closing block on Home and Our Story.
export default function VisitStudio() {
  return (
    <section className="container-x pb-16 md:pb-24">
      <div className="relative overflow-hidden bg-cream">
        {/* Khadi from the studio, fading into the card. */}
        <img src="/images/home/studio.webp" alt="" loading="lazy" width="585" height="460" className="aspect-[2/1] w-full object-cover md:absolute md:inset-y-0 md:right-0 md:aspect-auto md:h-full md:w-1/2 md:[mask-image:linear-gradient(to_right,transparent,#000_45%)]" />
        <div className="relative px-5 py-9 md:w-[56%] md:px-10 xl:w-1/2 md:py-16">
          <p className="eyebrow">Retail, wholesale and export</p>
          <h2 className="mt-2 text-4xl lg:text-5xl">Visit our Bardoli studio</h2>
          <p className="mt-4 max-w-md leading-relaxed text-ink">{ADDRESS}</p>
          <p className="mt-4 flex flex-wrap gap-x-5 gap-y-1 font-medium text-ink">
            {PHONES.map((p) => <a key={p} href={`tel:${p.replaceAll(' ', '')}`} className="whitespace-nowrap py-1 hover:text-maroon">{p}</a>)}
            <a href={`mailto:${EMAIL}`} className="py-1 hover:text-maroon">{EMAIL}</a>
          </p>
          <Button href={MAPS} target="_blank" rel="noreferrer" size="lg" className="mt-6">Get directions</Button>
        </div>
      </div>
    </section>
  )
}
