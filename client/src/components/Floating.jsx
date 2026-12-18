import { WhatsappLogo } from '@phosphor-icons/react'
import { waLink } from '../lib/site'

export default function Floating() {
  return (
    <a
      href={waLink()} target="_blank" rel="noreferrer" aria-label="Enquire on WhatsApp"
      className="fixed bottom-5 right-5 z-40 grid size-14 place-items-center rounded-full bg-[#25d366] text-white shadow-[0_12px_30px_-10px_rgba(95,28,0,0.5)] transition-transform hover:scale-105 active:scale-95"
    >
      <WhatsappLogo size={30} weight="fill" />
    </a>
  )
}
