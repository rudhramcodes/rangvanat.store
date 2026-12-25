import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router'
import { CartProvider } from './lib/cart'
import Header from './components/Header'
import Newsletter from './components/Newsletter'
import Footer from './components/Footer'
import Floating from './components/Floating'
import { Button } from './components/ui'
import Home from './pages/Home'
import Shop from './pages/Shop'
import Product from './pages/Product'
import Cart from './pages/Cart'
import About from './pages/About'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return null
}

function NotFound() {
  return (
    <section className="container-x grid min-h-[60dvh] place-content-center text-center">
      <h1 className="text-5xl md:text-6xl">Page not found</h1>
      <p className="mt-4 text-ink-soft">This page doesn't exist yet, or it has moved.</p>
      <Button to="/" size="lg" className="mx-auto mt-8">Back to home</Button>
    </section>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <CartProvider>
        <ScrollToTop />
        <Header />
        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/category/:slug" element={<Shop />} />
            <Route path="/product/:slug" element={<Product />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/about" element={<About />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <Newsletter />
        <Footer />
        <Floating />
      </CartProvider>
    </BrowserRouter>
  )
}
