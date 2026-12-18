import { Link } from 'react-router'
import { CloseSquare } from './icons'

/* The site's controls. Every button, link-button, icon button and input comes from here, so they share
   one radius (rounded-md), one height scale (36 / 44 / 48) and one press response. */

const press = 'transition-[background-color,color,border-color,box-shadow,transform,opacity] duration-200 ease-(--ease-silk) active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50'

const VARIANTS = {
  primary: 'bg-maroon text-cream-soft shadow-[0_8px_20px_-12px_rgba(95,28,0,0.7)] hover:bg-maroon-deep',
  outline: 'border border-maroon/70 text-maroon hover:border-maroon hover:bg-maroon hover:text-cream-soft',
  light: 'bg-cream-soft text-maroon hover:bg-white',
  gold: 'bg-gold text-ink hover:bg-[#d9b968]',
  ghost: 'text-ink hover:bg-maroon/8 hover:text-maroon',
}
const SIZES = {
  sm: 'h-9 px-3.5 text-sm',
  md: 'h-11 px-5 text-[0.95rem]',
  lg: 'h-12 px-7 text-base',
}

// Renders a router Link with `to`, an anchor with `href`, otherwise a button.
function Pressable({ to, href, className, children, ...rest }) {
  if (to) return <Link to={to} className={className} {...rest}>{children}</Link>
  if (href) return <a href={href} className={className} {...rest}>{children}</a>
  return <button type="button" className={className} {...rest}>{children}</button>
}

export function Button({ variant = 'primary', size = 'md', className = '', ...rest }) {
  return (
    <Pressable
      className={`inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md font-medium ${press} ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...rest}
    />
  )
}

// `glass` is for icon buttons sitting on photos: a frosted dark fill keeps them visible on any image.
const TONES = {
  default: 'text-ink hover:bg-maroon/8 hover:text-maroon',
  glass: 'border border-cream-soft/25 bg-ink/35 text-cream-soft backdrop-blur-md hover:border-cream-soft hover:bg-cream-soft hover:text-maroon',
}

// Square 44px hit area for an icon. `label` is required: it is the only name a screen reader gets.
export function IconButton({ label, tone = 'default', className = '', ...rest }) {
  return (
    <Pressable
      aria-label={label}
      className={`relative grid size-11 shrink-0 place-items-center rounded-md active:scale-90 ${press} ${TONES[tone]} ${className}`}
      {...rest}
    />
  )
}

export function CountBadge({ count }) {
  if (!count) return null
  // key replays the pop every time the count changes.
  return (
    <span key={count} aria-hidden
      className="absolute right-0.5 top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-maroon px-1 text-[10px] font-semibold leading-none text-cream-soft ring-2 ring-cream-soft motion-safe:animate-[badge-pop_.45s_var(--ease-silk)]">
      {count > 99 ? '99+' : count}
    </span>
  )
}

/* Text input with an optional leading icon and a clear button. Controlled: pass value + onChange,
   and onClear to show the clear button while there is text. */
export function Input({ icon: Icon, onClear, className = '', ref, ...rest }) {
  return (
    <div className={`group relative ${className}`}>
      {Icon && <span aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 flex -translate-y-1/2 text-ink-soft transition-colors duration-200 group-focus-within:text-maroon"><Icon size={19} /></span>}
      <input
        ref={ref}
        className={`h-11 w-full rounded-xl border border-line bg-white/75 text-[0.95rem] text-ink outline-none transition-[border-color,background-color,box-shadow] duration-200 ease-(--ease-silk) placeholder:text-ink-soft/75 hover:border-ink-soft/45 focus:border-maroon focus:bg-white focus:shadow-[0_0_0_3px_rgb(140_41_1/0.12)] [&::-webkit-search-cancel-button]:hidden ${Icon ? 'pl-11' : 'pl-3.5'} ${onClear ? 'pr-10' : 'pr-3.5'}`}
        {...rest}
      />
      {onClear && (
        <button type="button" onClick={onClear} aria-label="Clear" tabIndex={rest.value ? 0 : -1}
          className={`absolute right-1.5 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-ink-soft hover:bg-maroon/10 hover:text-maroon active:scale-90 ${press} ${rest.value ? 'scale-100 opacity-100' : 'pointer-events-none scale-75 opacity-0'}`}>
          <CloseSquare size={17} />
        </button>
      )}
    </div>
  )
}
