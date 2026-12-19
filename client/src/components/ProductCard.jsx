import { Link } from 'react-router'
import { inr } from '../lib/api'

export function ProductCardSkeleton({ className = '' }) {
  return (
    <div className={className} aria-hidden>
      <div className="aspect-[3/4] animate-pulse bg-line/50" />
      <div className="mt-3.5 h-3 w-14 animate-pulse rounded-sm bg-line/50" />
      <div className="mt-2 h-4 w-3/4 animate-pulse rounded-sm bg-line/50" />
      <div className="mt-2 h-4 w-16 animate-pulse rounded-sm bg-line/50" />
    </div>
  )
}

export default function ProductCard({ product, className = '' }) {
  const soldOut = product.inStock === false
  return (
    <Link to={`/product/${product.slug}`} className={`group block transition-transform duration-500 ease-(--ease-silk) hover:-translate-y-0.5 ${className}`}>
      <div className="relative aspect-[3/4] overflow-hidden bg-cream-soft ring-1 ring-line">
        <img
          src={product.images[0]}
          alt={product.name}
          loading="lazy"
          className={`size-full object-cover object-[center_20%] transition duration-700 ease-(--ease-silk) group-hover:scale-[1.03] ${soldOut ? 'opacity-60' : ''}`}
        />
        {soldOut && <span className="absolute left-3 top-3 rounded-md bg-cream-soft/95 px-2 py-1 text-xs font-semibold text-ink">Sold out</span>}
        {/* Sizes slide up on hover where there is a mouse; touch screens see them on the product page. */}
        {product.sizes?.length > 0 && (
          <p aria-hidden className="absolute inset-x-0 bottom-0 hidden translate-y-full bg-cream-soft/92 px-3 py-2.5 text-center text-xs font-medium tracking-[0.08em] text-ink backdrop-blur-sm transition-transform duration-500 ease-(--ease-silk) group-hover:translate-y-0 pointer-fine:block">
            {product.sizes.join('  ·  ')}
          </p>
        )}
      </div>
      <div className="mt-3.5">
        <p className="text-xs font-medium text-ink-soft">{product.code}</p>
        <h3 className="mt-1 font-sans text-[0.95rem] font-medium leading-snug tracking-normal text-ink transition-colors group-hover:text-maroon">{product.name}</h3>
        <p className="mt-1.5 text-[0.95rem] font-semibold text-maroon">{inr(product.price)}</p>
      </div>
    </Link>
  )
}
