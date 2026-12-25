import { useState } from 'react'
import { useLocation } from 'react-router'
import { api } from '../lib/api'
import { Message } from './icons'
import { Button, Input } from './ui'

// Sits above the footer on every page except the bag, where nothing should compete with checkout.
export default function Newsletter() {
  const { pathname } = useLocation()
  const [email, setEmail] = useState('')
  const [state, setState] = useState({})

  async function submit(e) {
    e.preventDefault()
    setState({ sending: true })
    try {
      await api('/newsletter', { method: 'POST', body: { email } })
      setEmail('')
      setState({ message: 'Thank you. You’re on the list.' })
    } catch (err) {
      setState({ error: true, message: err.message })
    }
  }

  if (pathname === '/cart') return null
  return (
    <section className="border-t border-line bg-cream">
      <div className="container-x py-16 text-center md:py-24">
        <h2 className="text-4xl lg:text-5xl">Be the first to see <span className="block text-maroon">our latest collection</span></h2>
        <p className="mx-auto mt-4 max-w-md leading-relaxed text-ink">Subscribe to our newsletter for new Khadi pieces and stories from the studio.</p>
        <form onSubmit={submit} className="mx-auto mt-8 flex max-w-md flex-col gap-3 sm:flex-row">
          <Input type="email" required maxLength={254} autoComplete="email" aria-label="Email address" placeholder="Enter your email" icon={Message}
            value={email} onChange={(e) => { setEmail(e.target.value); setState({}) }} className="flex-1" />
          <Button type="submit" disabled={state.sending}>Subscribe</Button>
        </form>
        <p role="status" className={`mt-3 min-h-6 text-[0.95rem] ${state.error ? 'text-maroon' : 'text-ink'}`}>{state.message}</p>
      </div>
    </section>
  )
}
