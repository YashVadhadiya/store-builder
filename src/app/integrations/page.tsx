'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui'
import { 
  ShoppingCart, 
  CreditCard,
  Truck,
  BarChart3,
  Mail,
  MessageSquare,
  Globe,
  Zap,
  Shield,
  Check,
  ArrowRight,
  Menu,
  X,
  ExternalLink
} from 'lucide-react'

const integrationCategories = [
  { id: 'all', name: 'All Integrations' },
  { id: 'payments', name: 'Payments' },
  { id: 'shipping', name: 'Shipping' },
  { id: 'analytics', name: 'Analytics' },
  { id: 'marketing', name: 'Marketing' },
  { id: 'crm', name: 'CRM' },
]

const integrations = [
  {
    id: 'stripe',
    name: 'Stripe',
    description: 'Accept payments from customers worldwide with the most powerful payment platform.',
    category: 'payments',
    logo: CreditCard,
    features: ['Credit & Debit Cards', 'International Payments', 'Subscription Billing', 'Fraud Prevention'],
    status: 'available',
    popular: true,
  },
  {
    id: 'razorpay',
    name: 'Razorpay',
    description: 'Complete payment solution for businesses in India with UPI, cards, and wallets.',
    category: 'payments',
    logo: CreditCard,
    features: ['UPI Payments', 'Auto-detect Payment Method', 'Instant Refunds', 'Recurring Payments'],
    status: 'available',
    popular: true,
  },
  {
    id: 'paypal',
    name: 'PayPal',
    description: 'Let customers pay with their PayPal account for a seamless checkout experience.',
    category: 'payments',
    logo: CreditCard,
    features: ['PayPal Checkout', 'Pay Later Options', 'Buyer Protection', 'International Support'],
    status: 'available',
    popular: false,
  },
  {
    id: 'shiprocket',
    name: 'ShipRocket',
    description: 'India\'s most used eCommerce shipping solution with 17+ courier partners.',
    category: 'shipping',
    logo: Truck,
    features: ['Multiple Couriers', 'Auto Shipping Rules', 'Tracking', 'COD Support'],
    status: 'available',
    popular: true,
  },
  {
    id: 'delhivery',
    name: 'Delhivery',
    description: 'Reliable logistics and supply chain services across India.',
    category: 'shipping',
    logo: Truck,
    features: ['Pan-India Coverage', 'Express Delivery', 'Warehousing', 'Reverse Logistics'],
    status: 'available',
    popular: false,
  },
  {
    id: 'dtdc',
    name: 'DTDC',
    description: 'Express logistics services with domestic and international shipping.',
    category: 'shipping',
    logo: Truck,
    features: ['Express Shipping', 'International Courier', 'COD Services', 'Bulk Shipping'],
    status: 'available',
    popular: false,
  },
  {
    id: 'google-analytics',
    name: 'Google Analytics',
    description: 'Track your store traffic and understand customer behavior.',
    category: 'analytics',
    logo: BarChart3,
    features: ['Real-time Analytics', 'E-commerce Tracking', 'Goal Tracking', 'Custom Reports'],
    status: 'available',
    popular: true,
  },
  {
    id: 'facebook-pixel',
    name: 'Facebook Pixel',
    description: 'Track conversions and optimize your Facebook advertising.',
    category: 'analytics',
    logo: BarChart3,
    features: ['Conversion Tracking', 'Custom Audiences', 'Retargeting', 'ROAS Measurement'],
    status: 'available',
    popular: true,
  },
  {
    id: 'mailchimp',
    name: 'Mailchimp',
    description: 'Send beautiful email campaigns and automate your marketing.',
    category: 'marketing',
    logo: Mail,
    features: ['Email Campaigns', 'Automation', 'A/B Testing', 'Audience Management'],
    status: 'available',
    popular: true,
  },
  {
    id: 'sendgrid',
    name: 'SendGrid',
    description: 'Email delivery platform for transactional and marketing emails.',
    category: 'marketing',
    logo: Mail,
    features: ['Transactional Emails', 'Email Templates', 'Delivery Analytics', 'Webhooks'],
    status: 'available',
    popular: false,
  },
  {
    id: 'whatsapp',
    name: 'WhatsApp Business',
    description: 'Connect with customers on WhatsApp for orders and support.',
    category: 'marketing',
    logo: MessageSquare,
    features: ['Order Updates', 'Customer Support', 'Broadcast Messages', 'Catalog Sharing'],
    status: 'coming-soon',
    popular: false,
  },
  {
    id: 'hubspot',
    name: 'HubSpot CRM',
    description: 'Free CRM to organize, track, and nurture your leads and customers.',
    category: 'crm',
    logo: MessageSquare,
    features: ['Contact Management', 'Deal Pipeline', 'Email Tracking', 'Meeting Scheduling'],
    status: 'coming-soon',
    popular: false,
  },
  {
    id: 'zoho-crm',
    name: 'Zoho CRM',
    description: 'Complete CRM solution for sales, marketing, and customer support.',
    category: 'crm',
    logo: MessageSquare,
    features: ['Sales Automation', 'Lead Management', 'Analytics', 'Multi-channel Support'],
    status: 'coming-soon',
    popular: false,
  },
  {
    id: 'zendesk',
    name: 'Zendesk',
    description: 'Customer service software and support ticketing system.',
    category: 'crm',
    logo: MessageSquare,
    features: ['Ticket Management', 'Live Chat', 'Knowledge Base', 'Multi-channel Support'],
    status: 'coming-soon',
    popular: false,
  },
]

export default function IntegrationsPage() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState('all')

  const filteredIntegrations = selectedCategory === 'all' 
    ? integrations 
    : integrations.filter(i => i.category === selectedCategory)

  const availableCount = integrations.filter(i => i.status === 'available').length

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
            <Link href="/integrations" className="text-sm font-medium text-violet-600">Integrations</Link>
            <Link href="/about" className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors">About</Link>
            <Link href="/contact" className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors">Contact</Link>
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
              <Link href="/integrations" className="block py-2 text-violet-600">Integrations</Link>
              <Link href="/about" className="block py-2 text-gray-600 hover:text-gray-900">About</Link>
              <Link href="/contact" className="block py-2 text-gray-600 hover:text-gray-900">Contact</Link>
              <div className="pt-3 border-t border-gray-100">
                <Link href="/auth/login" className="block py-2 text-gray-600 hover:text-gray-900">Sign in</Link>
              </div>
            </nav>
          </div>
        )}
      </header>

      <section className="pt-24 sm:pt-32 pb-12 bg-gradient-to-b from-indigo-50 to-white">
        <div className="container mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-2 bg-indigo-100 text-indigo-700 rounded-full px-4 py-1.5 text-sm font-medium mb-6">
            <Zap className="h-4 w-4" />
            {availableCount}+ Integrations Available
          </div>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-gray-900 mb-6">
            Powerful Integrations
            <br />
            <span className="text-gradient">For Your Store</span>
          </h1>
          <p className="text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto mb-8">
            Connect your store with the tools you already use. 
            Seamless integrations with payment gateways, shipping providers, and more.
          </p>
        </div>
      </section>

      <section className="py-8 bg-white border-b border-gray-100">
        <div className="container mx-auto px-4">
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
            {integrationCategories.map((category) => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`px-3 sm:px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  selectedCategory === category.id
                    ? 'bg-violet-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {category.name}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredIntegrations.map((integration) => (
              <div 
                key={integration.id}
                className="bg-white rounded-2xl border border-gray-200 p-6 card-hover"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-violet-100 to-indigo-100 flex items-center justify-center">
                    <integration.logo className="h-6 w-6 text-violet-600" />
                  </div>
                  {integration.status === 'coming-soon' ? (
                    <span className="text-xs px-2 py-1 bg-amber-100 text-amber-700 rounded-full font-medium">
                      Coming Soon
                    </span>
                  ) : (
                    <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded-full font-medium">
                      Available
                    </span>
                  )}
                </div>
                
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="text-lg font-semibold text-gray-900">{integration.name}</h3>
                  {integration.popular && (
                    <span className="text-xs px-2 py-0.5 bg-violet-100 text-violet-700 rounded-full">
                      Popular
                    </span>
                  )}
                </div>
                
                <p className="text-sm text-gray-600 mb-4">{integration.description}</p>
                
                <div className="space-y-2 mb-4">
                  {integration.features.slice(0, 3).map((feature) => (
                    <div key={feature} className="flex items-center gap-2 text-sm text-gray-600">
                      <Check className="h-4 w-4 text-green-500" />
                      {feature}
                    </div>
                  ))}
                </div>
                
                <Button 
                  variant="outline" 
                  className="w-full gap-2"
                  disabled={integration.status === 'coming-soon'}
                >
                  {integration.status === 'coming-soon' ? 'Notify Me' : 'Connect'}
                  <ExternalLink className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4">Why Our Integrations?</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-gray-200">
              <div className="h-12 w-12 mb-4 rounded-xl bg-violet-100 flex items-center justify-center">
                <Zap className="h-6 w-6 text-violet-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">One-Click Setup</h3>
              <p className="text-sm text-gray-600">Connect integrations in minutes without any technical knowledge.</p>
            </div>
            <div className="bg-white p-6 rounded-2xl border border-gray-200">
              <div className="h-12 w-12 mb-4 rounded-xl bg-green-100 flex items-center justify-center">
                <Shield className="h-6 w-6 text-green-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Secure & Reliable</h3>
              <p className="text-sm text-gray-600">All integrations are built with security best practices.</p>
            </div>
            <div className="bg-white p-6 rounded-2xl border border-gray-200">
              <div className="h-12 w-12 mb-4 rounded-xl bg-blue-100 flex items-center justify-center">
                <Globe className="h-6 w-6 text-blue-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Works Everywhere</h3>
              <p className="text-sm text-gray-600">Integrations work seamlessly across all devices and regions.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16 bg-gradient-to-r from-violet-600 to-indigo-600">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold text-white mb-4">Need a Custom Integration?</h2>
          <p className="text-violet-200 mb-6 max-w-xl mx-auto">
            We offer custom integration development for enterprise customers.
          </p>
          <Link href="/contact">
            <Button size="lg" className="bg-white text-violet-600 hover:bg-gray-100 gap-2">
              Contact Us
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
