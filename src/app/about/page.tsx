'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui'
import { 
  ShoppingCart, 
  Users,
  Store,
  Globe,
  Heart,
  Target,
  Award,
  TrendingUp,
  ArrowRight,
  Menu,
  X,
  Linkedin,
  Twitter
} from 'lucide-react'

const stats = [
  { label: 'Active Stores', value: '10,000+', icon: Store },
  { label: 'GMV Processed', value: '$50M+', icon: TrendingUp },
  { label: 'Team Members', value: '50+', icon: Users },
  { label: 'Countries', value: '25+', icon: Globe },
]

const values = [
  {
    icon: Target,
    title: 'Customer First',
    description: 'Every decision we make starts with our customers. Your success is our success.',
  },
  {
    icon: Heart,
    title: 'Passion for Excellence',
    description: 'We strive for excellence in everything we do, from code to customer support.',
  },
  {
    icon: Award,
    title: 'Innovation',
    description: 'We constantly push boundaries to bring you the latest e-commerce technologies.',
  },
  {
    icon: Users,
    title: 'Transparency',
    description: 'We believe in honest communication and building trust with our community.',
  },
]

const team = [
  {
    name: 'Rahul Sharma',
    role: 'Founder & CEO',
    bio: 'Former Amazon engineer with 10+ years in e-commerce.',
    linkedin: '#',
    twitter: '#',
  },
  {
    name: 'Priya Patel',
    role: 'CTO',
    bio: 'Ex-Google engineer passionate about scalable systems.',
    linkedin: '#',
    twitter: '#',
  },
  {
    name: 'Arjun Reddy',
    role: 'Head of Product',
    bio: 'Product leader with experience at Shopify and Flipkart.',
    linkedin: '#',
    twitter: '#',
  },
  {
    name: 'Sneha Gupta',
    role: 'Head of Design',
    bio: 'Award-winning designer focused on user experience.',
    linkedin: '#',
    twitter: '#',
  },
  {
    name: 'Vikram Singh',
    role: 'VP of Sales',
    bio: '15+ years helping businesses grow online.',
    linkedin: '#',
    twitter: '#',
  },
]

const milestones = [
  { year: '2020', title: 'Founded', description: 'StoreBuilder was founded with a mission to democratize e-commerce.' },
  { year: '2021', title: '1,000 Stores', description: 'Reached our first milestone of 1,000 active stores on the platform.' },
  { year: '2022', title: 'Series A', description: 'Raised $5M Series A to expand our product and team.' },
  { year: '2023', title: 'Global Expansion', description: 'Expanded to 25+ countries with support for multiple currencies.' },
  { year: '2024', title: '10,000 Stores', description: 'Crossed 10,000 active stores and $50M GMV processed.' },
]

export default function AboutPage() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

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
            <Link href="/about" className="text-sm font-medium text-violet-600">About</Link>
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
              <Link href="/integrations" className="block py-2 text-gray-600 hover:text-gray-900">Integrations</Link>
              <Link href="/about" className="block py-2 text-violet-600">About</Link>
              <Link href="/contact" className="block py-2 text-gray-600 hover:text-gray-900">Contact</Link>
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
            <Users className="h-4 w-4" />
            Our Story
          </div>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-gray-900 mb-6">
            Building the Future of
            <br />
            <span className="text-gradient">E-commerce</span>
          </h1>
          <p className="text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto">
            We&apos;re on a mission to empower entrepreneurs and businesses 
            to build successful online stores without technical barriers.
          </p>
        </div>
      </section>

      <section className="py-12 sm:py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center p-6 bg-gray-50 rounded-2xl">
                <div className="h-12 w-12 mx-auto mb-4 rounded-xl bg-violet-100 flex items-center justify-center">
                  <stat.icon className="h-6 w-6 text-violet-600" />
                </div>
                <p className="text-3xl font-bold text-gray-900 mb-1">{stat.value}</p>
                <p className="text-sm text-gray-600">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4">Our Story</h2>
            <p className="text-gray-600 leading-relaxed">
              StoreBuilder was born from a simple observation: building an online store shouldn&apos;t require 
              a computer science degree. In 2020, our founder Rahul experienced firsthand the frustration 
              of setting up an e-commerce store. The existing solutions were either too complex, too expensive, 
              or too limited.
            </p>
            <p className="text-gray-600 leading-relaxed mt-4">
              We set out to create a platform that combines the power of enterprise-level e-commerce 
              with the simplicity that entrepreneurs deserve. Today, StoreBuilder powers over 10,000 
              stores across 25+ countries, and we&apos;re just getting started.
            </p>
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4">Our Values</h2>
            <p className="text-gray-600 max-w-xl mx-auto">The principles that guide everything we do</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((value) => (
              <div key={value.title} className="p-6 bg-white rounded-2xl border border-gray-200 card-hover">
                <div className="h-12 w-12 mb-4 rounded-xl bg-gradient-to-br from-violet-100 to-indigo-100 flex items-center justify-center">
                  <value.icon className="h-6 w-6 text-violet-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{value.title}</h3>
                <p className="text-sm text-gray-600">{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4">Our Journey</h2>
          </div>
          <div className="max-w-3xl mx-auto">
            <div className="relative">
              <div className="absolute left-4 sm:left-1/2 top-0 bottom-0 w-0.5 bg-violet-200 transform sm:-translate-x-1/2" />
              {milestones.map((milestone, index) => (
                <div key={milestone.year} className={`relative flex items-center mb-8 ${index % 2 === 0 ? 'sm:flex-row' : 'sm:flex-row-reverse'}`}>
                  <div className={`hidden sm:block sm:w-1/2 ${index % 2 === 0 ? 'sm:pr-12 sm:text-right' : 'sm:pl-12'}`}>
                    <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                      <span className="text-sm font-medium text-violet-600">{milestone.year}</span>
                      <h3 className="text-lg font-semibold text-gray-900 mt-1">{milestone.title}</h3>
                      <p className="text-sm text-gray-600 mt-2">{milestone.description}</p>
                    </div>
                  </div>
                  <div className="absolute left-4 sm:left-1/2 w-4 h-4 bg-violet-600 rounded-full transform -translate-x-1/2 border-4 border-white shadow" />
                  <div className="sm:hidden ml-12 bg-white p-4 rounded-xl border border-gray-200">
                    <span className="text-sm font-medium text-violet-600">{milestone.year}</span>
                    <h3 className="font-semibold text-gray-900">{milestone.title}</h3>
                    <p className="text-sm text-gray-600 mt-1">{milestone.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4">Meet Our Team</h2>
            <p className="text-gray-600 max-w-xl mx-auto">The passionate people behind StoreBuilder</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            {team.map((member) => (
              <div key={member.name} className="text-center p-6 bg-gray-50 rounded-2xl card-hover">
                <div className="h-20 w-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center">
                  <span className="text-2xl font-bold text-white">{member.name[0]}</span>
                </div>
                <h3 className="font-semibold text-gray-900">{member.name}</h3>
                <p className="text-sm text-violet-600 font-medium mb-2">{member.role}</p>
                <p className="text-xs text-gray-600 mb-4">{member.bio}</p>
                <div className="flex items-center justify-center gap-3">
                  <a href={member.linkedin} className="text-gray-400 hover:text-violet-600 transition-colors">
                    <Linkedin className="h-4 w-4" />
                  </a>
                  <a href={member.twitter} className="text-gray-400 hover:text-violet-600 transition-colors">
                    <Twitter className="h-4 w-4" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16 bg-gradient-to-r from-violet-600 to-indigo-600">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold text-white mb-4">Join Our Team</h2>
          <p className="text-violet-200 mb-6 max-w-xl mx-auto">
            We&apos;re always looking for talented people to join our mission.
          </p>
          <Link href="/careers">
            <Button size="lg" className="bg-white text-violet-600 hover:bg-gray-100 gap-2">
              View Open Positions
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
