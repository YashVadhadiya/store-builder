'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui'
import { 
  ShoppingCart, 
  Palette, 
  Check,
  Star,
  ArrowRight,
  Menu,
  X,
  Monitor,
  Smartphone,
  Eye
} from 'lucide-react'

const themes = [
  {
    id: 'minimal',
    name: 'Minimal',
    description: 'Clean and simple design focused on your products. Perfect for modern brands.',
    category: 'Fashion',
    rating: 4.9,
    reviews: 234,
    features: ['Responsive Design', 'Fast Loading', 'SEO Optimized'],
    color: 'from-gray-100 to-gray-200',
    popular: true,
  },
  {
    id: 'bold',
    name: 'Bold',
    description: 'Make a statement with striking visuals and bold typography.',
    category: 'Electronics',
    rating: 4.8,
    reviews: 189,
    features: ['Dark Mode', 'Animations', 'Custom Fonts'],
    color: 'from-violet-500 to-indigo-600',
    popular: true,
  },
  {
    id: 'elegant',
    name: 'Elegant',
    description: 'Sophisticated design with refined details for luxury brands.',
    category: 'Jewelry',
    rating: 4.9,
    reviews: 156,
    features: ['Elegant Typography', 'Image Zoom', 'Wishlist'],
    color: 'from-amber-400 to-orange-500',
    popular: false,
  },
  {
    id: 'modern',
    name: 'Modern',
    description: 'Contemporary design with clean lines and intuitive navigation.',
    category: 'Technology',
    rating: 4.7,
    reviews: 201,
    features: ['Grid Layout', 'Filter System', 'Quick View'],
    color: 'from-cyan-400 to-blue-500',
    popular: true,
  },
  {
    id: 'rustic',
    name: 'Rustic',
    description: 'Warm and inviting design perfect for handmade and artisan products.',
    category: 'Handmade',
    rating: 4.6,
    reviews: 98,
    features: ['Story Section', 'Gallery', 'Newsletter'],
    color: 'from-amber-600 to-yellow-600',
    popular: false,
  },
  {
    id: 'fresh',
    name: 'Fresh',
    description: 'Vibrant and colorful design for food, beverage, and lifestyle brands.',
    category: 'Food & Beverage',
    rating: 4.8,
    reviews: 143,
    features: ['Product Tabs', 'Reviews Section', 'Instagram Feed'],
    color: 'from-green-400 to-emerald-500',
    popular: false,
  },
  {
    id: 'professional',
    name: 'Professional',
    description: 'Corporate and trustworthy design for B2B and enterprise stores.',
    category: 'B2B',
    rating: 4.7,
    reviews: 87,
    features: ['Bulk Order', 'Quote System', 'Live Chat'],
    color: 'from-slate-600 to-slate-800',
    popular: false,
  },
  {
    id: 'playful',
    name: 'Playful',
    description: 'Fun and engaging design for toys, games, and kids products.',
    category: 'Kids & Toys',
    rating: 4.5,
    reviews: 112,
    features: ['Colorful Animations', 'Gift Finder', 'Age Filter'],
    color: 'from-pink-400 to-purple-500',
    popular: false,
  },
]

const categories = ['All', 'Fashion', 'Electronics', 'Jewelry', 'Technology', 'Handmade', 'Food & Beverage', 'B2B', 'Kids & Toys']

export default function ThemesPage() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState('All')

  const filteredThemes = selectedCategory === 'All' 
    ? themes 
    : themes.filter(theme => theme.category === selectedCategory)

  return (
    <div className="min-h-screen bg-white">
      <header className="fixed top-0 left-0 right-0 z-50 glass border-b border-gray-200">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center">
              <ShoppingCart className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900">StoreBuilder</span>
          </Link>
          
          <nav className="hidden md:flex items-center gap-8">
            <Link href="/themes" className="text-sm font-medium text-violet-600">Themes</Link>
            <Link href="/integrations" className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors">Integrations</Link>
            <Link href="/pricing" className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors">Pricing</Link>
            <Link href="/about" className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors">About</Link>
          </nav>
          
          <div className="flex items-center gap-2 sm:gap-3">
            <Link href="/auth/login" className="hidden sm:block">
              <Button variant="ghost">Sign in</Button>
            </Link>
            <Link href="/auth/register">
              <Button className="btn-gradient">Get Started</Button>
            </Link>
            <button 
              className="md:hidden p-2 hover:bg-gray-100 rounded-lg"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-gray-200 bg-white/95 backdrop-blur-sm">
            <nav className="container mx-auto px-4 py-4 space-y-3">
              <Link href="/themes" className="block py-2 text-violet-600">Themes</Link>
              <Link href="/integrations" className="block py-2 text-gray-600 hover:text-gray-900">Integrations</Link>
              <Link href="/about" className="block py-2 text-gray-600 hover:text-gray-900">About</Link>
              <div className="pt-3 border-t border-gray-100">
                <Link href="/auth/login" className="block py-2 text-gray-600 hover:text-gray-900">Sign in</Link>
              </div>
            </nav>
          </div>
        )}
      </header>

      <section className="pt-24 sm:pt-32 pb-12 bg-gradient-to-b from-violet-50 to-white">
        <div className="container mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-2 bg-violet-100 text-violet-700 rounded-full px-4 py-1.5 text-sm font-medium mb-6">
            <Palette className="h-4 w-4" />
            8+ Beautiful Themes
          </div>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-gray-900 mb-6">
            Choose Your Perfect
            <br />
            <span className="text-gradient">Store Theme</span>
          </h1>
          <p className="text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto mb-8">
            Select from our collection of professionally designed themes. 
            Each theme is fully customizable to match your brand.
          </p>
        </div>
      </section>

      <section className="py-8 bg-white border-b border-gray-100">
        <div className="container mx-auto px-4">
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-3 sm:px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  selectedCategory === category
                    ? 'bg-violet-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredThemes.map((theme) => (
              <div 
                key={theme.id}
                className="group bg-white rounded-2xl border border-gray-200 overflow-hidden card-hover"
              >
                <div className={`h-48 bg-gradient-to-br ${theme.color} relative overflow-hidden`}>
                  {theme.popular && (
                    <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-full text-xs font-medium text-violet-600">
                      Popular
                    </div>
                  )}
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40">
                    <Button className="gap-2 bg-white text-gray-900 hover:bg-gray-100">
                      <Eye className="h-4 w-4" />
                      Preview
                    </Button>
                  </div>
                  <div className="absolute inset-4 border-2 border-white/30 rounded-xl" />
                </div>
                
                <div className="p-5">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-lg font-semibold text-gray-900">{theme.name}</h3>
                    <span className="text-xs px-2 py-1 bg-gray-100 rounded-full text-gray-600">{theme.category}</span>
                  </div>
                  
                  <p className="text-sm text-gray-600 mb-4 line-clamp-2">{theme.description}</p>
                  
                  <div className="flex items-center gap-1 mb-4">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    <span className="text-sm font-medium text-gray-900">{theme.rating}</span>
                    <span className="text-sm text-gray-500">({theme.reviews} reviews)</span>
                  </div>
                  
                  <div className="flex flex-wrap gap-1 mb-4">
                    {theme.features.map((feature) => (
                      <span key={feature} className="text-xs px-2 py-1 bg-violet-50 text-violet-700 rounded-full">
                        {feature}
                      </span>
                    ))}
                  </div>
                  
                  <Button className="w-full gap-2 btn-gradient">
                    Use This Theme
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4">Every Theme Includes</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="text-center p-6">
              <div className="h-12 w-12 mx-auto mb-4 rounded-xl bg-violet-100 flex items-center justify-center">
                <Monitor className="h-6 w-6 text-violet-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Responsive Design</h3>
              <p className="text-sm text-gray-600">Looks perfect on all devices</p>
            </div>
            <div className="text-center p-6">
              <div className="h-12 w-12 mx-auto mb-4 rounded-xl bg-green-100 flex items-center justify-center">
                <Check className="h-6 w-6 text-green-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">SEO Optimized</h3>
              <p className="text-sm text-gray-600">Rank higher on search engines</p>
            </div>
            <div className="text-center p-6">
              <div className="h-12 w-12 mx-auto mb-4 rounded-xl bg-blue-100 flex items-center justify-center">
                <Smartphone className="h-6 w-6 text-blue-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Mobile First</h3>
              <p className="text-sm text-gray-600">Optimized for mobile shoppers</p>
            </div>
            <div className="text-center p-6">
              <div className="h-12 w-12 mx-auto mb-4 rounded-xl bg-orange-100 flex items-center justify-center">
                <Palette className="h-6 w-6 text-orange-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Fully Customizable</h3>
              <p className="text-sm text-gray-600">Match your brand perfectly</p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16 bg-gradient-to-r from-violet-600 to-indigo-600">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold text-white mb-4">Ready to Build Your Store?</h2>
          <p className="text-violet-200 mb-6 max-w-xl mx-auto">
            Choose a theme and start building your dream store today.
          </p>
          <Link href="/auth/register">
            <Button size="lg" className="bg-white text-violet-600 hover:bg-gray-100 gap-2">
              Get Started Free
              <ArrowRight className="h-5 w-5" />
            </Button>
          </Link>
        </div>
      </section>

      <footer className="bg-gray-900 text-gray-400 py-12">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8 mb-8">
            <div className="col-span-2 md:col-span-1">
              <Link href="/" className="flex items-center gap-2 mb-4">
                <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center">
                  <ShoppingCart className="h-5 w-5 text-white" />
                </div>
                <span className="text-xl font-bold text-white">StoreBuilder</span>
              </Link>
              <p className="text-sm">Build your e-commerce empire with the most powerful platform for online stores.</p>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-4">Product</h4>
              <ul className="space-y-2 text-sm">
                <li><Link href="/themes" className="hover:text-white transition-colors">Themes</Link></li>
                <li><Link href="/integrations" className="hover:text-white transition-colors">Integrations</Link></li>
                <li><Link href="#pricing" className="hover:text-white transition-colors">Pricing</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-4">Company</h4>
              <ul className="space-y-2 text-sm">
                <li><Link href="/about" className="hover:text-white transition-colors">About</Link></li>
                <li><Link href="/blog" className="hover:text-white transition-colors">Blog</Link></li>
                <li><Link href="/careers" className="hover:text-white transition-colors">Careers</Link></li>
                <li><Link href="/contact" className="hover:text-white transition-colors">Contact</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-4">Legal</h4>
              <ul className="space-y-2 text-sm">
                <li><Link href="#" className="hover:text-white transition-colors">Privacy Policy</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Terms of Service</Link></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-8 text-center text-sm">
            <p>&copy; {new Date().getFullYear()} StoreBuilder. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
