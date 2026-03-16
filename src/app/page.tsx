'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function HomePage() {
  const router = useRouter()

  useEffect(() => {
    router.push('/auth/login')
  }, [router])

  return null
}

/*
================================================================================
PREVIOUS HOMEPAGE CODE - COMMENTED OUT FOR FUTURE USE
================================================================================
To re-enable the homepage, delete the code above (lines 1-15) and uncomment 
the code below.

import Link from 'next/link'
import { Button } from '@/components/ui'
import { PricingSection } from '@/components/pricing-section'
import { 
  ArrowRight, 
  ShoppingCart, 
  CreditCard, 
  BarChart3, 
  Shield, 
  Zap,
  Globe,
  Palette,
  Star,
  Menu,
  X
} from 'lucide-react'
import { useState } from 'react'

const features = [
  {
    icon: ShoppingCart,
    title: 'Easy Product Management',
    description: 'Add products, manage inventory, and organize categories with an intuitive interface.',
    color: 'bg-blue-500',
  },
  {
    icon: CreditCard,
    title: 'Secure Payments',
    description: 'Accept payments globally with Stripe integration and multiple payment options.',
    color: 'bg-green-500',
  },
  {
    icon: BarChart3,
    title: 'Powerful Analytics',
    description: 'Track sales, customers, and growth with real-time analytics dashboard.',
    color: 'bg-purple-500',
  },
  {
    icon: Shield,
    title: 'Enterprise Security',
    description: 'Built with security best practices. Your data is always safe and protected.',
    color: 'bg-red-500',
  },
  {
    icon: Globe,
    title: 'Custom Domains',
    description: 'Use your own domain name and build your brand identity.',
    color: 'bg-orange-500',
  },
  {
    icon: Palette,
    title: 'Beautiful Themes',
    description: 'Choose from stunning themes or customize to match your brand.',
    color: 'bg-pink-500',
  },
]

const pricing = [
  {
    name: 'Starter',
    price: '₹1,499',
    description: 'Perfect for small businesses just getting started',
    features: ['100 Products', '1GB Storage', 'Basic Analytics', 'Email Support', '1% Transaction Fee'],
    cta: 'Start Free Trial',
    popular: false,
  },
  {
    name: 'Growth',
    price: '₹3,999',
    description: 'For growing businesses that need more power',
    features: ['1,000 Products', '5GB Storage', 'Advanced Analytics', 'Priority Support', 'No Transaction Fees', 'Custom Domain', 'Abandoned Cart Recovery'],
    cta: 'Start Free Trial',
    popular: true,
  },
  {
    name: 'Scale',
    price: '₹7,999',
    description: 'For high-volume stores with advanced needs',
    features: ['Unlimited Products', '20GB Storage', 'Full Analytics Suite', '24/7 Phone Support', 'API Access', 'White Label Option', 'Custom Integrations', 'Dedicated Account Manager'],
    cta: 'Contact Sales',
    popular: false,
  },
]

const testimonials = [
  {
    name: 'Sarah Johnson',
    role: 'Fashion Boutique Owner',
    content: 'StoreBuilder helped me launch my online store in just one afternoon. The interface is so intuitive!',
    rating: 5,
  },
  {
    name: 'Michael Chen',
    role: 'Electronics Retailer',
    content: 'Finally, a platform that just works. No technical headaches, just sales.',
    rating: 5,
  },
  {
    name: 'Emma Williams',
    role: 'Handmade Crafts Seller',
    content: 'The analytics helped me understand my customers better and increase sales by 40%.',
    rating: 5,
  },
]

export default function HomePage() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  return (
    <div className="min-h-screen bg-white">
      <header className="fixed top-0 left-0 right-0 z-50 glass border-b border-gray-200">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center">
              <ShoppingCart className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900">StoreBuilder</span>
          </div>
          
          <nav className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors">Features</a>
            <a href="#pricing" className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors">Pricing</a>
            <a href="#testimonials" className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors">Testimonials</a>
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
              <a 
                href="#features" 
                className="block py-2 text-gray-600 hover:text-gray-900"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Features
              </a>
              <a 
                href="#pricing" 
                className="block py-2 text-gray-600 hover:text-gray-900"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Pricing
              </a>
              <a 
                href="#testimonials" 
                className="block py-2 text-gray-600 hover:text-gray-900"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Testimonials
              </a>
              <div className="pt-3 border-t border-gray-100">
                <Link href="/auth/login" className="block py-2 text-gray-600 hover:text-gray-900">
                  Sign in
                </Link>
              </div>
            </nav>
          </div>
        )}
      </header>

      <section className="pt-24 sm:pt-32 pb-12 sm:pb-20 px-4 overflow-hidden">
        <div className="container mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-violet-100 text-violet-700 rounded-full px-3 sm:px-4 py-1.5 text-xs sm:text-sm font-medium mb-4 sm:mb-6">
            <Zap className="h-3 w-3 sm:h-4 sm:w-4" />
            Launch your store in minutes, not months
          </div>
          <h1 className="text-3xl sm:text-5xl md:text-7xl font-bold text-gray-900 mb-4 sm:mb-6 leading-tight px-2">
            Build Your E-commerce
            <br />
            <span className="text-gradient">Empire Today</span>
          </h1>
          <p className="text-base sm:text-xl text-gray-600 max-w-2xl mx-auto mb-6 sm:mb-10 px-4">
            Create a beautiful, fully-functional online store without any coding. 
            Start selling in minutes with our powerful platform.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 mb-10 sm:mb-16">
            <Link href="/auth/register" className="w-full sm:w-auto">
              <Button size="lg" className="btn-gradient gap-2 h-12 px-8 text-base sm:text-lg w-full sm:w-auto">
                Start Free Trial
                <ArrowRight className="h-5 w-5" />
              </Button>
            </Link>
          </div>

          <div className="relative max-w-4xl mx-auto">
            <div className="absolute inset-0 bg-gradient-to-r from-violet-600/30 to-indigo-600/30 blur-3xl rounded-full"></div>
            <div className="relative grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6 p-6 sm:p-8">
              <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-lg border border-gray-100 text-center card-hover">
                <div className="h-12 w-12 sm:h-14 sm:w-14 mx-auto mb-3 sm:mb-4 rounded-xl bg-blue-100 flex items-center justify-center">
                  <ShoppingCart className="h-6 w-6 sm:h-7 sm:w-7 text-blue-600" />
                </div>
                <p className="text-2xl sm:text-3xl font-bold text-gray-900">10K+</p>
                <p className="text-xs sm:text-sm text-gray-500 mt-1">Active Stores</p>
              </div>
              <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-lg border border-gray-100 text-center card-hover">
                <div className="h-12 w-12 sm:h-14 sm:w-14 mx-auto mb-3 sm:mb-4 rounded-xl bg-green-100 flex items-center justify-center">
                  <CreditCard className="h-6 w-6 sm:h-7 sm:w-7 text-green-600" />
                </div>
                <p className="text-2xl sm:text-3xl font-bold text-gray-900">$50M+</p>
                <p className="text-xs sm:text-sm text-gray-500 mt-1">GMV Processed</p>
              </div>
              <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-lg border border-gray-100 text-center card-hover">
                <div className="h-12 w-12 sm:h-14 sm:w-14 mx-auto mb-3 sm:mb-4 rounded-xl bg-purple-100 flex items-center justify-center">
                  <Shield className="h-6 w-6 sm:h-7 sm:w-7 text-purple-600" />
                </div>
                <p className="text-2xl sm:text-3xl font-bold text-gray-900">99.9%</p>
                <p className="text-xs sm:text-sm text-gray-500 mt-1">Uptime</p>
              </div>
              <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-lg border border-gray-100 text-center card-hover">
                <div className="h-12 w-12 sm:h-14 sm:w-14 mx-auto mb-3 sm:mb-4 rounded-xl bg-yellow-100 flex items-center justify-center">
                  <Star className="h-6 w-6 sm:h-7 sm:w-7 text-yellow-600" />
                </div>
                <p className="text-2xl sm:text-3xl font-bold text-gray-900">4.9/5</p>
                <p className="text-xs sm:text-sm text-gray-500 mt-1">Rating</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="py-12 sm:py-24 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-8 sm:mb-16">
            <h2 className="text-2xl sm:text-4xl font-bold text-gray-900 mb-3 sm:mb-4">Everything You Need</h2>
            <p className="text-base sm:text-xl text-gray-600 max-w-2xl mx-auto px-4">
              Powerful features to help you build, manage, and grow your online business.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-8">
            {features.map((feature) => (
              <div 
                key={feature.title} 
                className="bg-white p-6 sm:p-8 rounded-xl sm:rounded-2xl border border-gray-200 card-hover"
              >
                <div className={`h-10 w-10 sm:h-12 sm:w-12 rounded-xl ${feature.color} flex items-center justify-center mb-4 sm:mb-6`}>
                  <feature.icon className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
                </div>
                <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2 sm:mb-3">{feature.title}</h3>
                <p className="text-sm sm:text-base text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <PricingSection />

      <section id="testimonials" className="py-12 sm:py-24 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-8 sm:mb-16">
            <h2 className="text-2xl sm:text-4xl font-bold text-gray-900 mb-3 sm:mb-4">Loved by Entrepreneurs</h2>
            <p className="text-base sm:text-xl text-gray-600">See what our customers are saying</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-8 max-w-6xl mx-auto">
            {testimonials.map((testimonial) => (
              <div key={testimonial.name} className="bg-white p-6 sm:p-8 rounded-xl sm:rounded-2xl border border-gray-200">
                <div className="flex gap-1 mb-3 sm:mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 sm:h-5 sm:w-5 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-sm sm:text-base text-gray-600 mb-4 sm:mb-6">&quot;{testimonial.content}&quot;</p>
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 sm:h-10 sm:w-10 rounded-full bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center text-white font-medium text-sm">
                    {testimonial.name[0]}
                  </div>
                  <div>
                    <div className="font-medium text-gray-900 text-sm sm:text-base">{testimonial.name}</div>
                    <div className="text-xs sm:text-sm text-gray-500">{testimonial.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-24 bg-gradient-to-r from-violet-600 to-indigo-600">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-2xl sm:text-4xl font-bold text-white mb-3 sm:mb-4">Ready to Start Selling?</h2>
          <p className="text-base sm:text-xl text-violet-200 mb-6 sm:mb-8 max-w-2xl mx-auto px-4">
            Join thousands of entrepreneurs who trust StoreBuilder for their online business.
          </p>
          <Link href="/auth/register">
            <Button size="lg" className="bg-white text-violet-600 hover:bg-gray-100 gap-2 h-12 px-6 sm:px-8">
              Create Your Free Store
              <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5" />
            </Button>
          </Link>
          <p className="text-violet-200 mt-3 sm:mt-4 text-xs sm:text-sm">No credit card required • 14-day free trial</p>
        </div>
      </section>

      <footer className="bg-gray-900 text-gray-400 py-8 sm:py-16">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8 mb-6 sm:mb-8">
            <div className="col-span-2 md:col-span-1">
              <div className="flex items-center gap-2 mb-3 sm:mb-4">
                <div className="h-9 w-9 sm:h-10 sm:w-10 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center">
                  <ShoppingCart className="h-4 w-4 sm:h-5 sm:w-5 text-white" />
                </div>
                <span className="text-lg sm:text-xl font-bold text-white">StoreBuilder</span>
              </div>
              <p className="text-xs sm:text-sm">Build your e-commerce empire with the most powerful platform for online stores.</p>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-3 sm:mb-4 text-sm sm:text-base">Product</h4>
              <ul className="space-y-1.5 sm:space-y-2 text-xs sm:text-sm">
                <li><Link href="#features" className="hover:text-white transition-colors">Features</Link></li>
                <li><Link href="#pricing" className="hover:text-white transition-colors">Pricing</Link></li>
                <li><Link href="/themes" className="hover:text-white transition-colors">Themes</Link></li>
                <li><Link href="/integrations" className="hover:text-white transition-colors">Integrations</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-3 sm:mb-4 text-sm sm:text-base">Company</h4>
              <ul className="space-y-1.5 sm:space-y-2 text-xs sm:text-sm">
                <li><Link href="/about" className="hover:text-white transition-colors">About</Link></li>
                <li><Link href="/blog" className="hover:text-white transition-colors">Blog</Link></li>
                <li><Link href="/careers" className="hover:text-white transition-colors">Careers</Link></li>
                <li><Link href="/contact" className="hover:text-white transition-colors">Contact</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-3 sm:mb-4 text-sm sm:text-base">Legal</h4>
              <ul className="space-y-1.5 sm:space-y-2 text-xs sm:text-sm">
                <li><Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
                <li><Link href="/terms" className="hover:text-white transition-colors">Terms of Service</Link></li>
                <li><Link href="/cookies" className="hover:text-white transition-colors">Cookie Policy</Link></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-6 sm:pt-8 text-center text-xs sm:text-sm">
            <p>© {new Date().getFullYear()} StoreBuilder. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
*/
