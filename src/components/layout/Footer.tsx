import React from 'react'
import { Link } from 'react-router-dom'
import { Youtube, Instagram, Facebook, MapPin, Phone } from 'lucide-react'

const Footer: React.FC = () => {
  const quickLinks = [
    { path: '/', label: 'Home' },
    { path: '/courses', label: 'Academic courses' },
    { path: '/tests', label: 'Online CBT tests' },
    { path: '/typing-tests', label: 'Typing skill lab' },
    { path: '/study-material', label: 'Study material & papers' },
    { path: '/about', label: 'About GLD' },
    { path: '/contact', label: 'Admissions and campus' }
  ]

  const testLinks = [
    { path: '/tests', label: 'Supreme Court JCA series' },
    { path: '/tests', label: 'SSC CGL full mocks' },
    { path: '/tests', label: 'Patna High Court clerk' },
    { path: '/typing-tests', label: 'SSC CHSL & CGL typing drills' }
  ]

  const socialLinks = [
    { icon: Youtube, url: 'https://www.youtube.com/@GLDinstitution', label: 'YouTube' },
    { icon: Instagram, url: 'https://instagram.com', label: 'Instagram' },
    { icon: Facebook, url: 'https://facebook.com', label: 'Facebook' }
  ]

  return (
    <footer className="bg-[#141416] text-[#EFECE6] pt-16 pb-24 md:pb-12 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 mb-12">
          {/* Col 1: Brand & Description */}
          <div className="md:col-span-5 space-y-4">
            <Link to="/" className="inline-flex items-center gap-3 group">
              <img
                src="/icon.png"
                alt="GLD Shikshalaya"
                className="w-10 h-10 rounded-lg object-contain border border-white/15 bg-[#1C1C1F]"
              />
              <div className="flex flex-col">
                <span className="font-heading font-semibold text-lg tracking-tight text-[#EFECE6] group-hover:text-[#D97706] transition-colors duration-150">
                  GLD Shikshalaya
                </span>
                <span className="text-xs text-[#858179]">
                  Institute of Academic Excellence &bull; Est. 2014
                </span>
              </div>
            </Link>

            <p className="text-[#A6A29A] text-sm leading-relaxed max-w-sm">
              Offline classroom coaching for School Boards (8th–12th), computer-based mock examinations for competitive exams, and structured typing skill training.
            </p>

            {/* Google Play Badge */}
            <div className="pt-2">
              <a
                href="https://play.google.com/store/apps/details?id=com.solostackdev.gldshikshalaya"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 bg-[#1C1C1F] hover:bg-[#26262A] text-[#EFECE6] px-4 py-2.5 rounded-lg border border-white/12 transition-colors duration-150"
              >
                <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M3.6 1.48L14.37 12 3.6 22.52c-.38-.34-.6-.83-.6-1.37V2.85c0-.54.22-1.03.6-1.37z" />
                  <path fill="#FBBC04" d="M17.7 8.78L14.37 12l3.33 3.22 3.75-2.15c.67-.38.67-1.76 0-2.14l-3.75-2.15z" />
                  <path fill="#34A853" d="M14.37 12L3.6 22.52c.45.41 1.13.46 1.69.14l12.41-7.14L14.37 12z" />
                  <path fill="#EA4335" d="M17.7 8.78L5.29 1.64C4.73 1.32 4.05 1.37 3.6 1.78L14.37 12l3.33-3.22z" />
                </svg>
                <div className="text-left">
                  <span className="block text-[11px] text-[#858179] leading-none">Get it on</span>
                  <span className="text-xs font-semibold text-[#EFECE6]">Google Play</span>
                </div>
              </a>
            </div>
          </div>

          {/* Col 2: Navigation Links */}
          <div className="md:col-span-2 space-y-3">
            <h4 className="font-heading font-medium text-sm text-[#EFECE6]">
              Quick links
            </h4>
            <ul className="space-y-2.5 text-xs">
              {quickLinks.map(({ path, label }) => (
                <li key={path}>
                  <Link to={path} className="text-[#A6A29A] hover:text-[#EFECE6] transition-colors duration-150">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Practice Portals */}
          <div className="md:col-span-2 space-y-3">
            <h4 className="font-heading font-medium text-sm text-[#EFECE6]">
              Exam portals
            </h4>
            <ul className="space-y-2.5 text-xs">
              {testLinks.map(({ path, label }) => (
                <li key={label}>
                  <Link to={path} className="text-[#A6A29A] hover:text-[#EFECE6] transition-colors duration-150">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 4: Campus Contact & Social */}
          <div className="md:col-span-3 space-y-3">
            <h4 className="font-heading font-medium text-sm text-[#EFECE6]">
              Campus &amp; support
            </h4>
            <div className="space-y-2.5 text-xs text-[#A6A29A]">
              <p className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#858179] flex-shrink-0 mt-0.5" strokeWidth={1.5} />
                <span>Gali 18 Hari Nagar Extn, Badarpur, New Delhi, Delhi 110044</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#858179] flex-shrink-0" strokeWidth={1.5} />
                <span className="font-mono">+91 9999302537</span>
              </p>
            </div>

            <div className="flex gap-2.5 pt-2">
              {socialLinks.map(({ icon: Icon, url, label }) => (
                <a
                  key={label}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="w-8 h-8 rounded-lg bg-[#1C1C1F] border border-white/10 flex items-center justify-center text-[#A6A29A] hover:text-[#EFECE6] hover:border-white/25 transition-colors duration-150"
                >
                  <Icon size={16} strokeWidth={1.5} />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Footer Bottom Line */}
        <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-[#858179]">
          <p>&copy; {new Date().getFullYear()} GLD Shikshalaya. All rights reserved.</p>
          <div className="flex gap-4">
            <Link to="/contact" className="hover:text-[#A6A29A] transition-colors">
              Terms and conditions
            </Link>
            <Link to="/privacy-policy" className="hover:text-[#A6A29A] transition-colors">
              Privacy policy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
