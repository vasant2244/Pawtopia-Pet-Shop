import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowDown, ArrowRight, BadgeCheck, Bird, Check, ChevronDown, ChevronLeft,
  ChevronRight, Clock3, Fish, Heart, House, Leaf, LockKeyhole, Mail, Menu, Minus,
  PawPrint, Plus, Search, ShieldCheck, ShoppingBag, SlidersHorizontal, Sparkles,
  Truck, X, type LucideIcon,
} from 'lucide-react'
import type { Category, Product } from './lib/catalog'
import { placeOrder as saveOrder, fetchProducts } from './lib/supabaseStore'
import { supabaseConfigured } from './lib/supabase'
import './App.css'

const sampleProducts: Product[] = [
  { id: 1, name: 'Royal Canin Adult Dog Food', category: 'Dogs', price: 2399, originalPrice: 2799, rating: 4.9, reviews: 248, image: 'https://images.unsplash.com/photo-1589924691995-400dc9ecc119?auto=format&fit=crop&w=700&q=85', description: 'Complete, balanced nutrition made for adult dogs. Supports digestion, healthy skin and a shiny coat.', tag: 'Bestseller' },
  { id: 2, name: 'Plush Teddy Bear Toy', category: 'Dogs', price: 499, originalPrice: 699, rating: 4.8, reviews: 192, image: 'https://images.unsplash.com/photo-1535294435445-d7249524ef2e?auto=format&fit=crop&w=700&q=85', description: 'A soft, squeaky companion for playtime and cuddles. Made with pet-safe materials.' },
  { id: 3, name: 'Retractable Dog Leash', category: 'Accessories', price: 749, originalPrice: 999, rating: 4.7, reviews: 114, image: 'https://images.unsplash.com/photo-1601758228041-f3b2795255f1?auto=format&fit=crop&w=700&q=85', description: 'A comfortable-grip, easy-lock leash that gives your pup room to explore safely.' },
  { id: 4, name: 'Whiskas Ocean Fish Cat Food', category: 'Cats', price: 599, originalPrice: 749, rating: 4.8, reviews: 331, image: 'https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&w=700&q=85', description: 'A delicious everyday recipe with essential nutrients to support your cat at every meal.', tag: 'Popular' },
  { id: 5, name: 'Interactive Feather Cat Toy', category: 'Cats', price: 349, originalPrice: 499, rating: 4.6, reviews: 87, image: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=700&q=85', description: 'Encourages curious cats to chase, pounce and play. A fun way to keep indoor cats active.' },
  { id: 6, name: 'Premium Parrot Seed Mix', category: 'Birds', price: 299, originalPrice: 399, rating: 4.7, reviews: 64, image: 'https://images.unsplash.com/photo-1552728089-57bdde30beb3?auto=format&fit=crop&w=700&q=85', description: 'A carefully selected seed blend to add variety to your bird’s daily feeding routine.' },
  { id: 7, name: 'Gentle Pet Grooming Kit', category: 'Accessories', price: 899, originalPrice: 1199, rating: 4.8, reviews: 156, image: 'https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?auto=format&fit=crop&w=700&q=85', description: 'Everyday grooming tools for a comfortable at-home brushing routine.' },
  { id: 8, name: 'Cloud Nine Pet Bed', category: 'Small Pets', price: 1299, originalPrice: 1699, rating: 4.9, reviews: 203, image: 'https://images.unsplash.com/photo-1591946614720-90a587da4a36?auto=format&fit=crop&w=700&q=85', description: 'A plush, washable resting spot designed to make nap time extra cozy.', tag: 'Fan favourite' },
  { id: 9, name: 'AquaCare Fish Flakes', category: 'Fish', price: 399, originalPrice: 499, rating: 4.5, reviews: 49, image: 'https://images.unsplash.com/photo-1522069169874-c58ec4b76be5?auto=format&fit=crop&w=700&q=85', description: 'A floating everyday food for ornamental fish, with a balanced mix of nutrients.' },
  { id: 10, name: 'Tortoise Habitat Starter', category: 'Reptiles', price: 1599, originalPrice: 1999, rating: 4.6, reviews: 32, image: 'https://images.unsplash.com/photo-1437622368342-7a3d73a34c8f?auto=format&fit=crop&w=700&q=85', description: 'A thoughtful starter set for building a comfortable, enriching reptile habitat.', isNew: true },
]

const categories: { name: Category; image: string; icon: LucideIcon }[] = [
  { name: 'Dogs', image: 'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=500&q=80', icon: PawPrint },
  { name: 'Cats', image: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=500&q=80', icon: PawPrint },
  { name: 'Birds', image: 'https://images.unsplash.com/photo-1552728089-57bdde30beb3?auto=format&fit=crop&w=500&q=80', icon: Bird },
  { name: 'Fish', image: 'https://images.unsplash.com/photo-1522069169874-c58ec4b76be5?auto=format&fit=crop&w=500&q=80', icon: Fish },
  { name: 'Small Pets', image: 'https://images.unsplash.com/photo-1425082661705-1834bfd09dca?auto=format&fit=crop&w=500&q=80', icon: House },
  { name: 'Reptiles', image: 'https://images.unsplash.com/photo-1437622368342-7a3d73a34c8f?auto=format&fit=crop&w=500&q=80', icon: Leaf },
  { name: 'Accessories', image: 'https://images.unsplash.com/photo-1601758228041-f3b2795255f1?auto=format&fit=crop&w=500&q=80', icon: ShoppingBag },
]

const adoptions = [
  { name: 'Milo', detail: '2 years · Indie mix', place: 'Bandra, Mumbai', image: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=600&q=85' },
  { name: 'Cleo', detail: '8 months · Tabby', place: 'Indiranagar, Bengaluru', image: 'https://images.unsplash.com/photo-1513360371669-4adf3dd7dff8?auto=format&fit=crop&w=600&q=85' },
  { name: 'Peanut', detail: '1 year · Indian parrot', place: 'Jubilee Hills, Hyderabad', image: 'https://images.unsplash.com/photo-1552728089-57bdde30beb3?auto=format&fit=crop&w=600&q=85' },
]

const animePets = [
  { name: 'Mochi', type: 'Anime dog', image: '/anime-dog.svg', color: '#dceefa' },
  { name: 'Suki', type: 'Anime cat', image: '/anime-cat.svg', color: '#f7dfe6' },
  { name: 'Coco', type: 'Anime rabbit', image: '/anime-rabbit.svg', color: '#edf3d8' },
  { name: 'Rio', type: 'Anime parrot', image: '/anime-bird.svg', color: '#dff2e6' },
]

const testimonials = [
  { name: 'Ananya Mehta', pet: 'Pet parent to Bruno', quote: 'Pawtopia made shopping for Bruno so easy. The food arrived quickly and he absolutely loves his new toy!', photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80' },
  { name: 'Rohan Kapoor', pet: 'Pet parent to Chai', quote: 'Finally a place with thoughtful products and a team that really understands what pets need.', photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&q=80' },
  { name: 'Priya Nair', pet: 'Pet parent to Mochi', quote: 'The quality is wonderful, checkout was simple, and Mochi’s new bed is now her favourite place.', photo: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=120&q=80' },
]

type Modal = 'checkout' | null
type Cart = Record<number, number>
const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`

function readSaved<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) as T : fallback
  } catch (error) {
    console.warn(`Could not load ${key} from local storage.`, error)
    return fallback
  }
}

function App() {
  const [cart, setCart] = useState<Cart>(() => readSaved('pawtopia-cart', {}))
  const [wishlist, setWishlist] = useState<number[]>(() => readSaved('pawtopia-wishlist', []))
  const [catalog, setCatalog] = useState<Product[]>(sampleProducts)
  const [catalogStatus, setCatalogStatus] = useState<'demo' | 'loading' | 'live' | 'error'>(
    supabaseConfigured ? 'loading' : 'demo',
  )
  const [backendNotice, setBackendNotice] = useState('')
  const [orderLoading, setOrderLoading] = useState(false)
  const [category, setCategory] = useState<Category | 'All' | 'Wishlist'>('All')
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('Popular')
  const [maxPrice, setMaxPrice] = useState(3000)
  const [minRating, setMinRating] = useState(0)
  const [visibleCount, setVisibleCount] = useState(8)
  const [cartOpen, setCartOpen] = useState(false)
  const [mobileMenu, setMobileMenu] = useState(false)
  const [shopMenu, setShopMenu] = useState(false)
  const [dark, setDark] = useState(false)
  const [modal, setModal] = useState<Modal>(null)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [toast, setToast] = useState('')
  const [coupon, setCoupon] = useState('')
  const [couponApplied, setCouponApplied] = useState(false)
  const [reviewIndex, setReviewIndex] = useState(0)
  const [reviewPaused, setReviewPaused] = useState(false)
  const [secondsLeft, setSecondsLeft] = useState(5 * 3600 + 24 * 60 + 31)
  const [quantity, setQuantity] = useState(1)
  const searchInput = useRef<HTMLInputElement>(null)

  useEffect(() => { localStorage.setItem('pawtopia-cart', JSON.stringify(cart)) }, [cart])
  useEffect(() => { localStorage.setItem('pawtopia-wishlist', JSON.stringify(wishlist)) }, [wishlist])
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        searchInput.current?.focus()
      }
      if (event.key === 'Escape') {
        setCartOpen(false)
        setMobileMenu(false)
        setShopMenu(false)
        setModal(null)
        setSelectedProduct(null)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])
  useEffect(() => {
    if (!supabaseConfigured) return
    let active = true
    fetchProducts()
      .then((loadedProducts) => {
        if (!active) return
        setCatalog(loadedProducts)
        setCatalogStatus('live')
        setBackendNotice('')
      })
      .catch((error: unknown) => {
        if (!active) return
        const detail = error instanceof Error ? error.message : 'Unexpected catalog error.'
        setCatalog(sampleProducts)
        setCatalogStatus('error')
        setBackendNotice(`${detail} Showing the sample catalog until Supabase is available.`)
      })
    return () => { active = false }
  }, [])
  useEffect(() => {
    const timer = window.setInterval(() => setSecondsLeft((seconds) => seconds > 0 ? seconds - 1 : 5 * 3600 + 24 * 60 + 31), 1000)
    return () => window.clearInterval(timer)
  }, [])
  useEffect(() => {
    if (reviewPaused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = window.setInterval(() => {
      setReviewIndex((index) => (index + 1) % testimonials.length)
    }, 6500)
    return () => window.clearInterval(timer)
  }, [reviewPaused])
  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(''), 2600)
    return () => window.clearTimeout(timer)
  }, [toast])

  const filteredProducts = useMemo(() => {
    let result = catalog.filter((product) => {
      const matchesCategory = category === 'All' || (category === 'Wishlist' ? wishlist.includes(product.id) : product.category === category)
      const matchesSearch = `${product.name} ${product.category} ${product.description}`.toLowerCase().includes(search.toLowerCase())
      return matchesCategory && matchesSearch && product.price <= maxPrice && product.rating >= minRating
    })
    if (sort === 'Price: low to high') result = [...result].sort((a, b) => a.price - b.price)
    if (sort === 'Price: high to low') result = [...result].sort((a, b) => b.price - a.price)
    if (sort === 'Top rated') result = [...result].sort((a, b) => b.rating - a.rating)
    if (sort === 'Newest') result = [...result].sort((a, b) => Number(b.isNew) - Number(a.isNew))
    return result
  }, [catalog, category, search, maxPrice, minRating, sort, wishlist])

  const cartCount = Object.values(cart).reduce((sum, count) => sum + count, 0)
  const subtotal = catalog.reduce((sum, product) => sum + product.price * (cart[product.id] ?? 0), 0)
  const shipping = subtotal === 0 || subtotal >= 999 ? 0 : 79
  const discount = couponApplied && coupon.trim().toUpperCase() === 'PAW10'
    ? Math.round(subtotal * 0.1)
    : 0
  const total = subtotal + shipping - discount
  const shippingProgress = Math.min(subtotal / 999 * 100, 100)
  const remainingForFreeShipping = Math.max(999 - subtotal, 0)
  const hasActiveFilters = Boolean(search.trim()) || category !== 'All' || maxPrice < 3000 || minRating > 0
  const time = `${String(Math.floor(secondsLeft / 3600)).padStart(2, '0')}:${String(Math.floor(secondsLeft % 3600 / 60)).padStart(2, '0')}:${String(secondsLeft % 60).padStart(2, '0')}`

  const announce = (message: string) => setToast(message)
  const addToCart = (id: number, amount = 1) => {
    setCart((current) => ({ ...current, [id]: (current[id] ?? 0) + amount }))
    announce('Added to your Pawtopia cart!')
  }
  const setItemCount = (id: number, amount: number) => {
    setCart((current) => {
      const next = { ...current }
      if (amount <= 0) delete next[id]
      else next[id] = amount
      return next
    })
  }
  const toggleWishlist = (id: number) => {
    const saved = wishlist.includes(id)
    setWishlist((current) => saved ? current.filter((item) => item !== id) : [...current, id])
    announce(saved ? 'Removed from your wishlist.' : 'Saved to your wishlist.')
  }
  const showCategory = (next: Category | 'All' | 'Wishlist') => {
    setCategory(next)
    setVisibleCount(8)
    setMobileMenu(false)
    setShopMenu(false)
    document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' })
  }
  const clearFilters = () => {
    setSearch('')
    setCategory('All')
    setMaxPrice(3000)
    setMinRating(0)
    setVisibleCount(8)
  }
  const showProduct = (product: Product) => {
    setQuantity(1)
    setSelectedProduct(product)
  }
  const applyCoupon = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (coupon.trim().toUpperCase() === 'PAW10' && subtotal > 0) {
      const amount = Math.round(subtotal * 0.1)
      setCouponApplied(true)
      announce(`PAW10 applied — you saved ${inr(amount)}!`)
    } else {
      setCouponApplied(false)
      announce('Try code PAW10 for 10% off your order.')
    }
  }
  const goToCheckout = () => {
    setCartOpen(false)
    setModal('checkout')
  }
  const completeCheckout = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!cartCount) return
    if (!supabaseConfigured) {
      announce('Configure Supabase to save orders. Your cart is unchanged.')
      return
    }
    const formData = new FormData(event.currentTarget)
    const customerName = String(formData.get('customerName') ?? '').trim()
    const email = String(formData.get('email') ?? '').trim()
    const deliveryAddress = String(formData.get('deliveryAddress') ?? '').trim()
    const paymentMethod = String(formData.get('paymentMethod') ?? '')
    setOrderLoading(true)
    try {
      const orderId = await saveOrder({
        customerName,
        email,
        deliveryAddress,
        paymentMethod,
        couponCode: couponApplied ? coupon.trim().toUpperCase() : '',
        items: catalog
          .filter((product) => cart[product.id] > 0)
          .map((product) => ({ productId: product.id, quantity: cart[product.id] })),
      })
      setModal(null)
      setCart({})
      setCouponApplied(false)
      setCoupon('')
      announce(`Order ${orderId.slice(0, 8)} created. Payment is not collected in this demo.`)
    } catch (error) {
      announce(error instanceof Error ? error.message : 'Could not place your order.')
    } finally {
      setOrderLoading(false)
    }
  }

  return (
    <div className={`pawtopia ${dark ? 'dark-mode' : ''}`}>
      <div className="announcement">
        <span>Free Shipping on Orders Above ₹999 <b>·</b> 100% Pet Safe Products <b>·</b> Happy Pets, Happy You!</span>
      </div>
      <header className="site-header">
        <nav className="main-nav" aria-label="Main navigation">
          <button type="button" className="mobile-menu-button" aria-label="Open menu" onClick={() => setMobileMenu(true)}><Menu /></button>
          <a className="logo" href="#home" aria-label="Pawtopia home"><span className="logo-icon"><PawPrint size={25} fill="currentColor" /></span><span>PAW<span>TOPIA</span><small>CARE. LOVE. REPEAT.</small></span></a>
          <div className="nav-links">
            <a href="#home">Home</a>
            <div className="nav-dropdown-wrap">
              <button type="button" onClick={() => setShopMenu(!shopMenu)}>Shop <ChevronDown size={14} /></button>
              {shopMenu && <div className="nav-dropdown">{categories.map((item) => <button key={item.name} type="button" onClick={() => showCategory(item.name)}>{item.name}<ArrowRight size={13} /></button>)}</div>}
            </div>
            <a href="#categories">Pets</a><a href="#offers">Offers</a><a href="#about">About us</a><a href="#adopt">Adoption</a><a href="#footer">Contact</a>
          </div>
          <label className="header-search"><Search size={17} /><input ref={searchInput} value={search} onChange={(event) => { setSearch(event.target.value); setCategory('All') }} placeholder="Search products..." aria-label="Search products" aria-controls="products" />{search && <button className="clear-search" type="button" aria-label="Clear search" onClick={() => { setSearch(''); setCategory('All'); searchInput.current?.focus() }}><X size={14} /></button>}<kbd>Ctrl/⌘ K</kbd></label>
          <div className="nav-tools">
            <button type="button" className="tool-button" title="Wishlist" aria-label="Wishlist" onClick={() => showCategory(category === 'Wishlist' ? 'All' : 'Wishlist')}><Heart size={20} fill={category === 'Wishlist' ? 'currentColor' : 'none'} />{wishlist.length > 0 && <span className="tool-count">{wishlist.length}</span>}</button>
            <button type="button" className="tool-button cart-trigger" aria-label="Open cart" onClick={() => setCartOpen(true)}><ShoppingBag size={20} /><span className="tool-count">{cartCount}</span></button>
            <button type="button" className="theme-button" aria-label="Toggle dark mode" onClick={() => setDark(!dark)}>{dark ? '☀' : '☾'}</button>
          </div>
        </nav>
      </header>
      <div className={`backend-status ${backendNotice ? 'backend-error' : `backend-${catalogStatus}`}`} role={backendNotice ? 'alert' : 'status'}>
        {backendNotice || (catalogStatus === 'demo' && 'Demo catalog · Add Supabase values to .env.local to enable live products and guest checkout.')}
        {!backendNotice && catalogStatus === 'loading' && 'Connecting to the Pawtopia catalog…'}
        {!backendNotice && catalogStatus === 'live' && 'Live product catalog connected · Guest checkout is available.'}
      </div>

      <main>
        <section className="hero" id="home">
          <div className="hero-pattern pattern-one">✳</div><div className="hero-pattern pattern-two">✿</div>
          <div className="hero-copy">
            <span className="hero-kicker"><PawPrint size={14} /> A little more love for every paw</span>
            <h1>Everything your pet<br />needs, <em>all in one place.</em></h1>
            <p>Discover feel-good food, playful toys and everyday essentials, thoughtfully picked for your best friend.</p>
            <div className="hero-buttons"><button className="button-primary" type="button" onClick={() => showCategory('All')}>Shop now <ArrowRight size={17} /></button><a className="button-secondary" href="#categories">Explore products <ArrowDown size={16} /></a></div>
            <div className="hero-trust"><div className="mini-avatars"><img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=80&q=75" alt="" /><img src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=80&q=75" alt="" /><img src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=80&q=75" alt="" /></div><div><span className="trust-stars">★★★★★</span><small>Loved by 12,000+ pet parents</small></div></div>
          </div>
          <div className="hero-photo-grid">
            <div className="hero-photo main-pet"><img src="https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=900&q=90" alt="Golden retriever enjoying the sunshine" /><span className="photo-tag"><PawPrint size={14} /> Best friends, best finds</span></div>
            <div className="hero-photo kitten-photo"><img src="https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&w=400&q=85" alt="Curious kitten" /></div>
            <div className="hero-photo rabbit-photo"><img src="https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?auto=format&fit=crop&w=400&q=85" alt="Cute rabbit" /></div>
            <div className="hero-photo parrot-photo"><img src="https://images.unsplash.com/photo-1552728089-57bdde30beb3?auto=format&fit=crop&w=360&q=85" alt="Colorful parrot" /></div>
            <div className="hero-pet-note"><span>🐦</span><span>Made for every<br /><strong>kind of companion</strong></span></div>
            <div className="hero-sparkle sparkle-a">✦</div><div className="hero-sparkle sparkle-b">✧</div>
          </div>
        </section>

        <section className="benefit-ribbon" aria-label="Shopping benefits">
          <div><Truck size={21} /><span><b>Free shipping</b><small>On orders over ₹999</small></span></div>
          <div><ShieldCheck size={21} /><span><b>Pet-safe promise</b><small>Good things, checked</small></span></div>
          <div><BadgeCheck size={21} /><span><b>Happy-pet guarantee</b><small>Love every little thing</small></span></div>
          <div><LockKeyhole size={21} /><span><b>Secure checkout</b><small>Your details stay safe</small></span></div>
        </section>

        <section className="section categories-section" id="categories">
          <div className="section-title"><div><span className="section-kicker">WHO ARE WE SHOPPING FOR?</span><h2>A little something for <em>everybody.</em></h2></div><button className="text-link" type="button" onClick={() => showCategory('All')}>View all categories <ArrowRight size={16} /></button></div>
          <div className="category-cards">{categories.map(({ name, image, icon: Icon }, index) => <motion.button className="category-card" key={name} type="button" onClick={() => showCategory(name)} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .2 }} transition={{ duration: .4, delay: index * .06 }}><img src={image} alt="" /><span className="category-card-shade" /><span className="category-card-icon"><Icon size={16} /></span><span className="category-card-copy"><b>{name}</b><small>Shop now <ArrowRight size={13} /></small></span></motion.button>)}</div>
        </section>

        <section className="offer-banner" id="offers">
          <div className="offer-copy"><span className="offer-label"><Sparkles size={14} /> A little treat for your bestie</span><h2>UP TO <strong>50% OFF</strong></h2><p>On premium pet products. Because they deserve the good stuff.</p><div className="countdown-label"><Clock3 size={15} /> Ends in</div><div className="countdown"><span>{time.slice(0, 2)}<small>HRS</small></span><i>:</i><span>{time.slice(3, 5)}<small>MIN</small></span><i>:</i><span>{time.slice(6, 8)}<small>SEC</small></span></div><button type="button" className="offer-button" onClick={() => showCategory('All')}>Shop the deal <ArrowRight size={16} /></button></div>
          <div className="offer-photo"><img src="https://images.unsplash.com/photo-1537151608828-ea2b11777ee8?auto=format&fit=crop&w=850&q=90" alt="Happy dog ready to play" /><span className="offer-sticker">GOOD<br />DOG<br /><b>ENERGY</b></span></div>
          <div className="offer-doodle">✳</div>
        </section>

        <section className="anime-gallery" aria-labelledby="anime-gallery-title">
          <div className="section-title">
            <div><span className="section-kicker">A PAWTOPIA EXCLUSIVE</span><h2 id="anime-gallery-title">Anime friends <em>with big hearts.</em></h2></div>
            <span className="anime-gallery-label"><Sparkles size={14} /> New portraits</span>
          </div>
          <div className="anime-gallery-grid">
            {animePets.map((pet, index) => (
              <motion.article
                className="anime-card"
                key={pet.name}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: .2 }}
                transition={{ duration: .4, delay: index * .08 }}
              >
                <button type="button" className="anime-card-image" onClick={() => announce(`${pet.name} is part of the Pawtopia anime pack!`)} aria-label={`View ${pet.name}`}>
                  <img src={pet.image} alt={`Cute anime illustration of ${pet.name}, an ${pet.type}`} loading="lazy" />
                  <span className="anime-card-glow" style={{ background: pet.color }} />
                </button>
                <div className="anime-card-copy"><span>{pet.type}</span><h3>{pet.name}</h3><Heart size={16} /></div>
              </motion.article>
            ))}
          </div>
        </section>

        <section className="section products-section" id="products">
          <div className="section-title product-title"><div><span className="section-kicker">THE PET-PARENT FAVOURITES</span><h2>{category === 'All' ? <>Bestsellers for <em>happy days.</em></> : category === 'Wishlist' ? <>Your <em>favourites.</em></> : <>Shop for <em>{category.toLowerCase()}.</em></>}</h2></div><span className="product-total">{filteredProducts.length} lovely finds</span></div>
          <div className="shop-controls">
            <div className="filter-chips"><button type="button" className={category === 'All' ? 'chip active-chip' : 'chip'} onClick={() => setCategory('All')}>All products</button><button type="button" className={category === 'Wishlist' ? 'chip active-chip' : 'chip'} onClick={() => setCategory('Wishlist')}><Heart size={13} /> Wishlist</button><span className="filter-divider" /><label className="range-filter"><SlidersHorizontal size={14} /><span>Up to {inr(maxPrice)}</span><input aria-label="Maximum price" type="range" min="300" max="3000" step="100" value={maxPrice} onChange={(event) => setMaxPrice(Number(event.target.value))} /></label><select aria-label="Filter by rating" value={minRating} onChange={(event) => setMinRating(Number(event.target.value))}><option value={0}>All ratings</option><option value={4}>4★ & up</option><option value={4.5}>4.5★ & up</option></select>{hasActiveFilters && <button type="button" className="clear-filters" onClick={clearFilters}><X size={12} /> Clear filters</button>}</div><label className="sort-select">Sort by <select value={sort} onChange={(event) => setSort(event.target.value)}><option>Popular</option><option>Price: low to high</option><option>Price: high to low</option><option>Top rated</option><option>Newest</option></select><ChevronDown size={14} /></label></div>
          <div className="product-grid">{filteredProducts.slice(0, visibleCount).map((product, index) => <motion.article className="product-card" key={product.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * .035 }}><div className="product-image-wrap"><button type="button" className="product-image-button" onClick={() => showProduct(product)} aria-label={`Quick view ${product.name}`}><img src={product.image} alt={product.name} loading="lazy" /></button>{(product.tag || product.isNew) && <span className="product-tag">{product.tag ?? 'Just landed'}</span>}<button type="button" className={`wishlist-button ${wishlist.includes(product.id) ? 'wish-active' : ''}`} aria-label={wishlist.includes(product.id) ? 'Remove from wishlist' : 'Add to wishlist'} onClick={() => toggleWishlist(product.id)}><Heart size={18} fill={wishlist.includes(product.id) ? 'currentColor' : 'none'} /></button><button type="button" className="quick-view-button" onClick={() => showProduct(product)}>Quick view</button></div><div className="product-card-info"><span className="product-category">{product.category} · Pawtopia picks</span><button className="product-name" type="button" onClick={() => showProduct(product)}>{product.name}</button><div className="product-rating"><span>★★★★★</span><small>{product.rating} ({product.reviews})</small></div><div className="product-buy-row"><div><b>{inr(product.price)}</b><s>{inr(product.originalPrice)}</s><span className="discount-label">{Math.round((1 - product.price / product.originalPrice) * 100)}% off</span></div><button type="button" className="add-cart-button" aria-label={`Add ${product.name} to cart`} onClick={() => addToCart(product.id)}><Plus size={17} /></button></div></div></motion.article>)}</div>
          {filteredProducts.length === 0 && <div className="empty-products"><PawPrint size={27} /><h3>No products found just yet</h3><p>Try a different search or relax your filters.</p><button type="button" onClick={clearFilters}>Clear filters</button></div>}
          {visibleCount < filteredProducts.length && <button className="load-more" type="button" onClick={() => setVisibleCount((count) => count + 4)}>Load more good stuff <ArrowDown size={15} /></button>}
        </section>

        <section className="adoption-section" id="adopt"><div className="adoption-heading"><div><span className="section-kicker">A HOME FULL OF LOVE</span><h2>ADOPT, <em>DON'T SHOP!</em></h2><p>Give a loving home to a pet in need. Your new best friend is waiting.</p></div><a href="#footer" className="text-link">How adoption works <ArrowRight size={15} /></a></div><div className="adoption-cards">{adoptions.map((pet, index) => <motion.article className="adoption-card" key={pet.name} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .2 }} transition={{ duration: .4, delay: index * .1 }}><div className="adoption-photo"><img src={pet.image} alt={`${pet.name}, available for adoption`} /></div><div className="adoption-info"><div><h3>{pet.name}</h3><p>{pet.detail}</p><small><span className="location-dot">●</span> {pet.place}</small></div><button type="button" onClick={() => announce(`Email hello@pawtopia.in to learn about adopting ${pet.name}.`)}>Meet {pet.name} <ArrowRight size={14} /></button></div></motion.article>)}</div></section>

        <section className="why-section" id="about"><div className="why-art"><img src="https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=900&q=85" alt="Two joyful dogs out for a walk" /><span className="why-sticker"><PawPrint size={18} /> Good care<br />is our thing</span></div><div className="why-copy"><span className="section-kicker">A LITTLE MORE THOUGHTFUL</span><h2>Because they’re<br /><em>family, too.</em></h2><p>We believe caring for your pet should feel as joyful as the love they give you. That’s why every Pawtopia pick is chosen with their wellbeing — and your peace of mind — at heart.</p><div className="why-points"><div><span>01</span><b>Thoughtfully picked</b><small>Only the good stuff makes the cut.</small></div><div><span>02</span><b>Made with care</b><small>Pet-safe choices, always.</small></div><div><span>03</span><b>Here for you both</b><small>Real people who love pets, too.</small></div></div></div></section>

        <section className="testimonial-section" aria-label="Customer reviews" onMouseEnter={() => setReviewPaused(true)} onMouseLeave={() => setReviewPaused(false)} onFocusCapture={() => setReviewPaused(true)} onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setReviewPaused(false) }}><span className="section-kicker">HAPPY HOMES, HAPPY HEARTS</span><h2>A little love from <em>our community.</em></h2><div className="testimonial-card"><button type="button" aria-label="Previous review" onClick={() => setReviewIndex((index) => (index + testimonials.length - 1) % testimonials.length)}><ChevronLeft /></button><AnimatePresence mode="wait"><motion.div className="testimonial-content" key={reviewIndex} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .25 }}><div className="testimonial-stars">★★★★★</div><blockquote>“{testimonials[reviewIndex].quote}”</blockquote><div className="reviewer"><img src={testimonials[reviewIndex].photo} alt="" /><span><b>{testimonials[reviewIndex].name}</b><small>{testimonials[reviewIndex].pet}</small></span><BadgeCheck size={17} /></div></motion.div></AnimatePresence><button type="button" aria-label="Next review" onClick={() => setReviewIndex((index) => (index + 1) % testimonials.length)}><ChevronRight /></button></div><div className="testimonial-dots">{testimonials.map((item, index) => <button type="button" key={item.name} aria-label={`Show review ${index + 1}`} className={index === reviewIndex ? 'dot-active' : ''} onClick={() => setReviewIndex(index)} />)}</div></section>

        <section className="newsletter-section"><div className="newsletter-paw"><PawPrint size={35} /></div><div><span className="section-kicker">NOTES FOR PET PEOPLE</span><h2>A little joy in your inbox.</h2><p>Pet-care tips, new favourites & a treat for your first order.</p></div><form onSubmit={(event) => { event.preventDefault(); announce('You’re on the list — welcome to the pack!'); event.currentTarget.reset() }}><Mail size={17} /><input type="email" placeholder="Your email address" required aria-label="Email address" /><button type="submit">Join the pack <ArrowRight size={15} /></button></form></section>
      </main>

      <footer className="site-footer" id="footer"><div className="footer-main"><div className="footer-brand"><a className="logo footer-logo" href="#home"><span className="logo-icon"><PawPrint size={24} fill="currentColor" /></span><span>PAW<span>TOPIA</span><small>CARE. LOVE. REPEAT.</small></span></a><p>Making everyday pet care a little more joyful. For every paw, fin, feather and friend.</p><div className="social-links"><a href="https://instagram.com" aria-label="Instagram">ig</a><a href="https://facebook.com" aria-label="Facebook">f</a><a href="https://youtube.com" aria-label="YouTube">▶</a></div></div><div><h3>Shop</h3>{categories.slice(0, 5).map((item) => <button key={item.name} type="button" onClick={() => showCategory(item.name)}>{item.name}</button>)}</div><div><h3>Good to know</h3><a href="#adopt">Adoption</a><a href="#offers">Offers</a><a href="#categories">Our promise</a><a href="#footer">FAQs & help</a></div><div className="footer-contact"><h3>Need a hand?</h3><p>We’re pet people, too. Say hello and we’ll be happy to help.</p><a href="mailto:hello@pawtopia.in">hello@pawtopia.in</a><small>Mon–Sat, 9am–6pm IST</small></div></div><div className="footer-bottom"><span>© 2025 PAWTOPIA. Made with love & a few paw prints.</span><span><a href="#footer">Privacy</a><a href="#footer">Terms</a><span>India · ₹ INR</span></span></div></footer>

      <AnimatePresence>
        {cartOpen && <><motion.button className="overlay" type="button" aria-label="Close cart" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setCartOpen(false)} /><motion.aside className="cart-drawer" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 28 }}><div className="drawer-heading"><div><span className="section-kicker">PAWTOPIA BAG</span><h2>Your cart <small>({cartCount})</small></h2></div><button type="button" aria-label="Close cart" onClick={() => setCartOpen(false)}><X /></button></div>        <div className="cart-lines">{catalog.filter((product) => cart[product.id]).map((product) => <div className="cart-line" key={product.id}><img src={product.image} alt="" /><div className="cart-line-info"><b>{product.name}</b><span>{inr(product.price)}</span><div className="quantity-control"><button type="button" aria-label="Decrease quantity" onClick={() => setItemCount(product.id, cart[product.id] - 1)}><Minus size={13} /></button><span>{cart[product.id]}</span><button type="button" aria-label="Increase quantity" onClick={() => setItemCount(product.id, cart[product.id] + 1)}><Plus size={13} /></button></div></div><button className="remove-line" type="button" aria-label={`Remove ${product.name}`} onClick={() => setItemCount(product.id, 0)}><X size={15} /></button></div>)}{cartCount === 0 && <div className="empty-cart"><ShoppingBag size={34} /><h3>Your bag is taking a nap.</h3><p>Add some lovely finds for your pet.</p><button type="button" onClick={() => { setCartOpen(false); showCategory('All') }}>Explore the shop</button></div>}</div>{cartCount > 0 && <div className="cart-summary"><div className="shipping-progress"><div><Truck size={14} /><span>{remainingForFreeShipping > 0 ? `Add ${inr(remainingForFreeShipping)} more for free shipping` : 'You unlocked free shipping!'}</span></div><div className="shipping-progress-track" role="progressbar" aria-label="Progress toward free shipping" aria-valuemin={0} aria-valuemax={999} aria-valuenow={Math.min(subtotal, 999)}><span style={{ width: `${shippingProgress}%` }} /></div></div><form className="coupon-form" onSubmit={applyCoupon}><input value={coupon} onChange={(event) => setCoupon(event.target.value)} placeholder="Coupon code (try PAW10)" aria-label="Coupon code" /><button type="submit">Apply</button></form><div><span>Subtotal</span><b>{inr(subtotal)}</b></div><div><span>Shipping</span><b>{shipping ? inr(shipping) : 'Free'}</b></div>{discount > 0 && <div className="discount-row"><span>PAW10 discount</span><b>−{inr(discount)}</b></div>}<div className="cart-total"><span>Total</span><b>{inr(total)}</b></div><button className="checkout-button" type="button" onClick={goToCheckout}>Proceed to checkout <ArrowRight size={17} /></button><p><LockKeyhole size={13} /> Secure checkout · UPI, cards & COD</p></div>}</motion.aside></>}
        {selectedProduct && <><motion.button className="overlay modal-overlay" type="button" aria-label="Close product details" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelectedProduct(null)} /><motion.div className="product-modal" role="dialog" aria-modal="true" aria-label={selectedProduct.name} initial={{ opacity: 0, y: 18, scale: .98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12 }}><button type="button" className="modal-close" aria-label="Close" onClick={() => setSelectedProduct(null)}><X /></button><div className="modal-product-image"><img src={selectedProduct.image} alt={selectedProduct.name} /></div><div className="modal-product-info"><span className="section-kicker">{selectedProduct.category} · PAWTOPIA PICK</span><h2>{selectedProduct.name}</h2><div className="modal-rating"><span>★★★★★</span> {selectedProduct.rating} ({selectedProduct.reviews} reviews)</div><div className="modal-price">{inr(selectedProduct.price)} <s>{inr(selectedProduct.originalPrice)}</s></div><p>{selectedProduct.description}</p><ul><li><Check size={15} /> Pet-safe and quality checked</li><li><Check size={15} /> Ships from India</li><li><Check size={15} /> Easy returns within 7 days</li></ul><div className="modal-actions"><div className="quantity-control"><button type="button" aria-label="Decrease quantity" onClick={() => setQuantity(Math.max(1, quantity - 1))}><Minus size={13} /></button><span>{quantity}</span><button type="button" aria-label="Increase quantity" onClick={() => setQuantity(quantity + 1)}><Plus size={13} /></button></div><button className="checkout-button" type="button" onClick={() => { addToCart(selectedProduct.id, quantity); setSelectedProduct(null) }}>Add to cart · {inr(selectedProduct.price * quantity)}</button></div><button className="modal-wishlist" type="button" onClick={() => toggleWishlist(selectedProduct.id)}><Heart size={15} fill={wishlist.includes(selectedProduct.id) ? 'currentColor' : 'none'} /> {wishlist.includes(selectedProduct.id) ? 'Saved to wishlist' : 'Add to wishlist'}</button></div></motion.div></>}
        {modal && (
          <>
            <motion.button className="overlay modal-overlay" type="button" aria-label="Close dialog" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setModal(null)} />
            <motion.div className="form-modal" role="dialog" aria-modal="true" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <button className="modal-close" type="button" aria-label="Close" onClick={() => setModal(null)}><X /></button>
              <span className="section-kicker">GUEST CHECKOUT</span>
              <h2>Let’s get the good stuff to you.</h2>
              <p className="form-intro">{supabaseConfigured ? 'Your order will be saved securely. Payment processing is not connected yet.' : 'Add Supabase credentials to save guest orders. No payment will be collected in this preview.'}</p>
              <form onSubmit={completeCheckout}>
                <label>Full name<input name="customerName" required placeholder="Your name" /></label>
                <label>Email address<input name="email" required type="email" placeholder="you@example.com" /></label>
                <label>Delivery address<textarea name="deliveryAddress" required placeholder="House, street, city, PIN code" rows={3} /></label>
                <label>Payment method<select name="paymentMethod"><option>UPI</option><option>Credit / debit card</option><option>Net banking</option><option>Cash on delivery</option></select></label>
                <div className="checkout-preview-total"><span>Order total</span><b>{inr(total)}</b></div>
                <button className="checkout-button" type="submit" disabled={orderLoading || !supabaseConfigured}>{orderLoading ? 'Saving order…' : supabaseConfigured ? 'Place order' : 'Connect Supabase to place order'} <ArrowRight size={16} /></button>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <AnimatePresence>{mobileMenu && <><motion.button className="overlay" aria-label="Close menu" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMobileMenu(false)} /><motion.aside className="mobile-drawer" initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }}><div><a className="logo" href="#home" onClick={() => setMobileMenu(false)}><span className="logo-icon"><PawPrint size={22} fill="currentColor" /></span><span>PAW<span>TOPIA</span><small>CARE. LOVE. REPEAT.</small></span></a><button type="button" aria-label="Close menu" onClick={() => setMobileMenu(false)}><X /></button></div>{['Home', 'Offers', 'Adoption', 'Contact'].map((link) => <a key={link} href={link === 'Home' ? '#home' : link === 'Offers' ? '#offers' : link === 'Adoption' ? '#adopt' : '#footer'} onClick={() => setMobileMenu(false)}>{link}<ArrowRight size={15} /></a>)}<p>Shop by pet</p>{categories.map(({ name, icon: Icon }) => <button className="mobile-category-link" key={name} type="button" onClick={() => showCategory(name)}><Icon size={17} />{name}<ArrowRight size={14} /></button>)}</motion.aside></>}</AnimatePresence>
      <AnimatePresence>{toast && <motion.div className="toast" role="status" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}><Check size={16} />{toast}</motion.div>}</AnimatePresence>
    </div>
  )
}

export default App
