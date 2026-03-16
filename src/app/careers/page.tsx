'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui'
import { 
  ShoppingCart, 
  Briefcase,
  MapPin,
  Clock,
  Users,
  Heart,
  Coffee,
  Laptop,
  ArrowRight,
  Menu,
  X,
  Building,
  Globe
} from 'lucide-react'

const perks = [
  { icon: Laptop, title: 'Remote-First', description: 'Work from anywhere in the world' },
  { icon: Heart, title: 'Health Insurance', description: 'Comprehensive medical coverage for you and family' },
  { icon: Coffee, title: 'Flexible Hours', description: 'Work when you are most productive' },
  { icon: Users, title: 'Team Events', description: 'Regular team outings and retreats' },
  { icon: Globe, title: 'Learning Budget', description: '$2,000/year for courses and conferences' },
  { icon: Briefcase, title: 'Stock Options', description: 'Own a piece of the company' },
]

const departments = ['All', 'Engineering', 'Product', 'Design', 'Marketing', 'Sales', 'Operations']

const jobs = [
  {
    id: 1,
    title: 'Senior Frontend Engineer',
    department: 'Engineering',
    location: 'Remote',
    type: 'Full-time',
    experience: '5+ years',
    description: 'Build beautiful and performant user interfaces for our e-commerce platform.',
  },
  {
    id: 2,
    title: 'Backend Engineer',
    department: 'Engineering',
    location: 'Remote',
    type: 'Full-time',
    experience: '3+ years',
    description: 'Design and build scalable APIs and services that power thousands of stores.',
  },
  {
    id: 3,
    title: 'Product Manager',
    department: 'Product',
    location: 'Remote',
    type: 'Full-time',
    experience: '4+ years',
    description: 'Define product strategy and work with engineering to deliver amazing features.',
  },
  {
    id: 4,
    title: 'Senior Product Designer',
    department: 'Design',
    location: 'Remote',
    type: 'Full-time',
    experience: '5+ years',
    description: 'Create intuitive and beautiful designs that delight our users.',
  },
  {
    id: 5,
    title: 'Growth Marketing Manager',
    department: 'Marketing',
    location: 'Remote',
    type: 'Full-time',
    experience: '3+ years',
    description: 'Drive user acquisition and retention through innovative marketing strategies.',
  },
  {
    id: 6,
    title: 'Content Marketing Writer',
    department: 'Marketing',
    location: 'Remote',
    type: 'Full-time',
    experience: '2+ years',
    description: 'Create compelling content that educates and inspires e-commerce entrepreneurs.',
  },
  {
    id: 7,
    title: 'Enterprise Sales Representative',
    department: 'Sales',
    location: 'Bangalore, India',
    type: 'Full-time',
    experience: '4+ years',
    description: 'Help enterprise customers succeed with StoreBuilder.',
  },
  {
    id: 8,
    title: 'Customer Success Manager',
    department: 'Operations',
    location: 'Remote',
    type: 'Full-time',
    experience: '2+ years',
    description: 'Ensure our customers achieve their goals with StoreBuilder.',
  },
]

export default function CareersPage() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [selectedDepartment, setSelectedDepartment] = useState('All')

  const filteredJobs = selectedDepartment === 'All' 
    ? jobs 
    : jobs.filter(job => job.department === selectedDepartment)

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
            <Link href="/careers" className="text-sm font-medium text-violet-600">Careers</Link>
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
              <Link href="/careers" className="block py-2 text-violet-600">Careers</Link>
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
            We&apos;re Hiring!
          </div>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-gray-900 mb-6">
            Join Our
            <br />
            <span className="text-gradient">Amazing Team</span>
          </h1>
          <p className="text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto">
            Help us build the future of e-commerce. We&apos;re looking for passionate people 
            to join our mission.
          </p>
        </div>
      </section>

      <section className="py-12 sm:py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4">Why Work With Us?</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {perks.map((perk) => (
              <div key={perk.title} className="flex items-start gap-4 p-6 bg-gray-50 rounded-2xl">
                <div className="h-12 w-12 rounded-xl bg-violet-100 flex items-center justify-center flex-shrink-0">
                  <perk.icon className="h-6 w-6 text-violet-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">{perk.title}</h3>
                  <p className="text-sm text-gray-600">{perk.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4">Open Positions</h2>
            <p className="text-gray-600">{jobs.length} open roles across all departments</p>
          </div>
          
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mb-8">
            {departments.map((department) => (
              <button
                key={department}
                onClick={() => setSelectedDepartment(department)}
                className={`px-3 sm:px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  selectedDepartment === department
                    ? 'bg-violet-600 text-white'
                    : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
                }`}
              >
                {department}
              </button>
            ))}
          </div>

          <div className="max-w-4xl mx-auto space-y-4">
            {filteredJobs.map((job) => (
              <div 
                key={job.id}
                className="bg-white rounded-2xl border border-gray-200 p-6 card-hover"
              >
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">{job.title}</h3>
                    <p className="text-sm text-gray-600 mb-4">{job.description}</p>
                    <div className="flex flex-wrap gap-2">
                      <span className="inline-flex items-center gap-1 px-3 py-1 bg-violet-50 text-violet-700 rounded-full text-xs font-medium">
                        <Building className="h-3 w-3" />
                        {job.department}
                      </span>
                      <span className="inline-flex items-center gap-1 px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-medium">
                        <MapPin className="h-3 w-3" />
                        {job.location}
                      </span>
                      <span className="inline-flex items-center gap-1 px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-medium">
                        <Clock className="h-3 w-3" />
                        {job.type}
                      </span>
                      <span className="inline-flex items-center gap-1 px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-medium">
                        <Briefcase className="h-3 w-3" />
                        {job.experience}
                      </span>
                    </div>
                  </div>
                  <Button className="gap-2 btn-gradient flex-shrink-0">
                    Apply Now
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16 bg-gradient-to-r from-violet-600 to-indigo-600">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold text-white mb-4">Don&apos;t See the Right Role?</h2>
          <p className="text-violet-200 mb-6 max-w-xl mx-auto">
            We&apos;re always looking for talented people. Send us your resume and we&apos;ll keep you in mind for future openings.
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
