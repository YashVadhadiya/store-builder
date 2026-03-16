'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui'
import { 
  ShoppingCart, 
  Calendar,
  Clock,
  User,
  ArrowRight,
  Menu,
  X,
  Tag
} from 'lucide-react'

const categories = ['All', 'E-commerce Tips', 'Product Updates', 'Success Stories', 'Tutorials', 'Industry News']

const blogPosts = [
  {
    id: 1,
    slug: '10-ecommerce-trends-2024',
    title: '10 E-commerce Trends to Watch in 2024',
    excerpt: 'Stay ahead of the curve with these emerging trends that are shaping the future of online retail.',
    category: 'Industry News',
    author: 'Priya Patel',
    date: '2024-01-15',
    readTime: '8 min read',
    featured: true,
  },
  {
    id: 2,
    slug: 'how-to-optimize-product-pages',
    title: 'How to Optimize Your Product Pages for Higher Conversions',
    excerpt: 'Learn proven strategies to turn more visitors into customers with optimized product pages.',
    category: 'E-commerce Tips',
    author: 'Arjun Reddy',
    date: '2024-01-12',
    readTime: '6 min read',
    featured: false,
  },
  {
    id: 3,
    slug: 'storebuilder-2-0-release',
    title: 'Introducing StoreBuilder 2.0: Faster, Smarter, Better',
    excerpt: 'We are excited to announce the biggest update to StoreBuilder with new features and improvements.',
    category: 'Product Updates',
    author: 'Rahul Sharma',
    date: '2024-01-10',
    readTime: '5 min read',
    featured: false,
  },
  {
    id: 4,
    slug: 'setting-up-stripe-payments',
    title: 'Complete Guide to Setting Up Stripe Payments',
    excerpt: 'A step-by-step tutorial on integrating Stripe payments into your StoreBuilder store.',
    category: 'Tutorials',
    author: 'Vikram Singh',
    date: '2024-01-08',
    readTime: '10 min read',
    featured: false,
  },
  {
    id: 5,
    slug: 'success-story-fashions-boutique',
    title: 'How Fashion Boutique Increased Sales by 300%',
    excerpt: 'Read about how one fashion retailer transformed their business with StoreBuilder.',
    category: 'Success Stories',
    author: 'Sneha Gupta',
    date: '2024-01-05',
    readTime: '7 min read',
    featured: false,
  },
  {
    id: 6,
    slug: 'abandoned-cart-recovery',
    title: 'The Ultimate Guide to Abandoned Cart Recovery',
    excerpt: 'Recover lost sales with these proven abandoned cart recovery strategies.',
    category: 'E-commerce Tips',
    author: 'Priya Patel',
    date: '2024-01-03',
    readTime: '9 min read',
    featured: false,
  },
  {
    id: 7,
    slug: 'seo-for-ecommerce',
    title: 'SEO Best Practices for E-commerce Stores',
    excerpt: 'Improve your store visibility and drive organic traffic with these SEO tips.',
    category: 'E-commerce Tips',
    author: 'Arjun Reddy',
    date: '2024-01-01',
    readTime: '11 min read',
    featured: false,
  },
  {
    id: 8,
    slug: 'mobile-commerce-optimization',
    title: 'Mobile Commerce Optimization: A Complete Guide',
    excerpt: 'With 70% of traffic coming from mobile, learn how to optimize your store for mobile shoppers.',
    category: 'Tutorials',
    author: 'Vikram Singh',
    date: '2023-12-28',
    readTime: '8 min read',
    featured: false,
  },
]

export default function BlogPage() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState('All')

  const filteredPosts = selectedCategory === 'All' 
    ? blogPosts 
    : blogPosts.filter(post => post.category === selectedCategory)

  const featuredPost = blogPosts.find(post => post.featured)
  const regularPosts = filteredPosts.filter(post => !post.featured)

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  }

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
            <Link href="/themes" className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors">Themes</Link>
            <Link href="/integrations" className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors">Integrations</Link>
            <Link href="/about" className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors">About</Link>
            <Link href="/blog" className="text-sm font-medium text-violet-600">Blog</Link>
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
              <Link href="/themes" className="block py-2 text-gray-600 hover:text-gray-900">Themes</Link>
              <Link href="/integrations" className="block py-2 text-gray-600 hover:text-gray-900">Integrations</Link>
              <Link href="/about" className="block py-2 text-gray-600 hover:text-gray-900">About</Link>
              <Link href="/blog" className="block py-2 text-violet-600">Blog</Link>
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
            <Tag className="h-4 w-4" />
            Latest Updates
          </div>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-gray-900 mb-6">
            StoreBuilder
            <br />
            <span className="text-gradient">Blog</span>
          </h1>
          <p className="text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto">
            E-commerce tips, product updates, success stories, and industry insights.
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

      {selectedCategory === 'All' && featuredPost && (
        <section className="py-8 sm:py-12 bg-white">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto">
              <Link href={`/blog/${featuredPost.slug}`} className="block group">
                <div className="bg-gradient-to-br from-violet-600 to-indigo-600 rounded-2xl p-6 sm:p-10 text-white">
                  <span className="inline-block px-3 py-1 bg-white/20 rounded-full text-xs font-medium mb-4">
                    Featured
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-bold mb-4 group-hover:underline">{featuredPost.title}</h2>
                  <p className="text-violet-200 mb-6 text-sm sm:text-base">{featuredPost.excerpt}</p>
                  <div className="flex flex-wrap items-center gap-4 text-sm text-violet-200">
                    <span className="flex items-center gap-1">
                      <User className="h-4 w-4" />
                      {featuredPost.author}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      {formatDate(featuredPost.date)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      {featuredPost.readTime}
                    </span>
                  </div>
                </div>
              </Link>
            </div>
          </div>
        </section>
      )}

      <section className="py-8 sm:py-12 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {regularPosts.map((post) => (
              <Link key={post.id} href={`/blog/${post.slug}`} className="block group">
                <article className="bg-white rounded-2xl border border-gray-200 overflow-hidden card-hover h-full">
                  <div className="h-40 bg-gradient-to-br from-gray-100 to-gray-200 relative">
                    <span className="absolute top-3 left-3 px-2 py-1 bg-white/90 backdrop-blur-sm rounded-full text-xs font-medium text-violet-600">
                      {post.category}
                    </span>
                  </div>
                  <div className="p-5">
                    <h3 className="font-semibold text-gray-900 mb-2 group-hover:text-violet-600 transition-colors line-clamp-2">
                      {post.title}
                    </h3>
                    <p className="text-sm text-gray-600 mb-4 line-clamp-2">{post.excerpt}</p>
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        <User className="h-3 w-3" />
                        {post.author}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {post.readTime}
                      </span>
                    </div>
                  </div>
                </article>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-xl mx-auto text-center bg-gray-50 rounded-2xl p-8 border border-gray-200">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Subscribe to Our Newsletter</h2>
            <p className="text-gray-600 mb-6">Get the latest e-commerce tips and updates delivered to your inbox.</p>
            <form className="flex flex-col sm:flex-row gap-3">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 h-12 px-4 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
              <Button className="h-12 px-6 btn-gradient gap-2">
                Subscribe
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>
          </div>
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
