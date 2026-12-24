import { Link } from 'react-router'
import { inr } from '../lib/api'
import { useCart } from '../lib/cart'
import { Heart } from '@phosphor-icons/react' // Iconly's heart has a shine mark inside that reads as a stray dot
import { IconButton } from './ui'

export function ProductCardSkeleton({ className = '' }) {
  return (
    <div className={className} aria-hidden>
      <div className="aspect-[3/4] animate-pulse bg-line/50" />
      <div className="mt-3 h-4 w-3/4 animate-pulse rounded-sm bg-line/50" />
      <div className="mt-2 h-4 w-16 animate-pulse rounded-sm bg-line/50" />
    </div>
  )
}

export default function ProductCard({ product, className = '' }) {
  const { saved, toggleSaved } = useCart()
  const soldOut = product.inStock === false
  const isSaved = saved.includes(product._id)
  return (
    <div className={`group relative transition-transform duration-500 ease-(--ease-silk) hover:-translate-y-0.5 ${className}`}>
      <Link to={`/product/${product.slug}`} className="block">
        <div className="relative aspect-[3/4] overflow-hidden bg-cream">
          <img
            src={product.images[0]}
            alt=""
            loading="lazy"
            className={`size-full object-cover object-[center_20%] transition duration-700 ease-(--ease-silk) group-hover:scale-[1.03] ${soldOut ? 'opacity-60' : ''}`}
          />
          {soldOut && <span className="absolute left-3 top-3 rounded-md bg-cream-soft/95 px-2 py-1 text-xs font-semibold text-ink">Sold out</span>}
        </div>
        <h3 className="mt-3 font-sans text-[0.95rem] font-semibold leading-snug tracking-normal text-ink transition-colors group-hover:text-maroon">{product.name}</h3>
        <p className="mt-0.5 text-[0.95rem] text-ink-soft">{inr(product.price)}</p>
      </Link>
      {/* 44px tap area around a small circle, which keeps the heart visible on dark photos. */}
      <IconButton label={`Save ${product.name}`} aria-pressed={isSaved} onClick={() => toggleSaved(product._id)} className="absolute! right-0.5 top-0.5 hover:bg-transparent!">
        <span className={`grid size-8 place-items-center rounded-full bg-cream-soft/85 ${isSaved ? 'text-maroon' : ''}`}><Heart size={18} weight={isSaved ? 'fill' : 'regular'} /></span>
      </IconButton>
    </div>
  )
}
