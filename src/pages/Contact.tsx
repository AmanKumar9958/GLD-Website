import React, { useState } from 'react'
import {
  Mail,
  Phone,
  MapPin,
  Send,
  CheckCircle2
} from 'lucide-react'

const Contact: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    courseInterest: 'Academics (8th-12th)',
    message: ''
  })
  const [submitted, setSubmitted] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const msg = `Hello GLD Shikshalaya, My name is ${formData.name}. I am interested in ${formData.courseInterest}. ${formData.message}`
    window.open(`https://wa.me/919999302537?text=${encodeURIComponent(msg)}`, '_blank')
    setSubmitted(true)
  }

  const contactInfo = [
    {
      icon: Phone,
      title: 'Telephone & WhatsApp',
      value: '+91 9999302537',
      sub: 'Monday to Saturday • 8:00 AM – 8:00 PM'
    },
    {
      icon: Mail,
      title: 'Official email',
      value: 'info@gldinstitutions.com',
      sub: 'For admissions and student support'
    },
    {
      icon: MapPin,
      title: 'Campus address',
      value: 'Milk Shop 12003 Shop 4 Prop No I 1258G I Block, Gali 18 Hari Nagar Extn, Badarpur, New Delhi, Delhi 110044',
      sub: 'Near Gali 18, Hari Nagar Extension'
    }
  ]

  return (
    <div className="min-h-screen bg-[#F7F4EE] text-[#18181B] pt-16 pb-20 md:pb-12">
      {/* ── HEADER ── */}
      <section className="py-12 sm:py-16 border-b border-[#18181B]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-3">
            <span className="font-mono text-xs text-[#B45309]">Admissions &amp; counseling</span>
            <h1 className="font-heading font-semibold text-4xl sm:text-5xl text-[#18181B] tracking-tight leading-tight">
              Connect with our faculty and mentors
            </h1>
            <p className="text-[#52504A] text-base leading-relaxed">
              Have questions about course batches, CBT test enrollment, or campus timings? Visit our center or message us directly via WhatsApp and phone.
            </p>
          </div>
        </div>
      </section>

      {/* ── MAIN CONTENT ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Column */}
          <div className="lg:col-span-6 space-y-6">
            <div className="academic-card p-6 sm:p-7 space-y-6">
              <h2 className="font-heading font-semibold text-xl text-[#18181B]">
                Campus contact details
              </h2>

              <div className="space-y-5">
                {contactInfo.map(({ icon: Icon, title, value, sub }) => (
                  <div key={title} className="flex items-start gap-3.5">
                    <div className="p-2.5 rounded-lg bg-[#EFEBE2] text-[#18181B] shrink-0">
                      <Icon className="w-4 h-4" strokeWidth={1.5} />
                    </div>
                    <div>
                      <h3 className="font-heading font-medium text-sm text-[#18181B]">{title}</h3>
                      <p className="text-[#18181B] text-sm font-medium mt-0.5">{value}</p>
                      <p className="text-xs text-[#736E66] mt-0.5">{sub}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Factual Campus Info Row */}
            <div className="grid grid-cols-3 gap-3">
              <div className="academic-card p-4">
                <p className="font-mono text-xs text-[#736E66]">Consultation</p>
                <p className="text-xs sm:text-sm font-medium text-[#18181B] mt-1">Campus advice</p>
              </div>
              <div className="academic-card p-4">
                <p className="font-mono text-xs text-[#736E66]">Schedule</p>
                <p className="text-xs sm:text-sm font-medium text-[#18181B] mt-1">Mon – Sat</p>
              </div>
              <div className="academic-card p-4">
                <p className="font-mono text-xs text-[#736E66]">Format</p>
                <p className="text-xs sm:text-sm font-medium text-[#18181B] mt-1">Campus + Online</p>
              </div>
            </div>

            {/* Google Map */}
            <div className="rounded-xl overflow-hidden border border-[#18181B]/12 h-64 bg-[#EFEBE2] relative">
              <iframe
                src="https://maps.google.com/maps?q=GLD%20Institutions%2C%20Badarpur%2C%20New%20Delhi&t=&z=15&ie=UTF8&iwloc=&output=embed"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen={false}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="GLD Shikshalaya Badarpur campus location"
                className="absolute inset-0"
              />
            </div>
          </div>

          {/* Right Column: Inquiry Form */}
          <div className="lg:col-span-6">
            <div className="academic-card p-6 sm:p-8 space-y-6">
              <div>
                <span className="font-mono text-xs text-[#B45309]">Admissions inquiry</span>
                <h2 className="font-heading font-semibold text-2xl sm:text-3xl text-[#18181B] mt-1">
                  Schedule campus counseling
                </h2>
                <p className="text-[#52504A] text-sm mt-1.5 leading-relaxed">
                  Share your details and our faculty will connect with you on WhatsApp or telephone.
                </p>
              </div>

              {submitted ? (
                <div className="p-6 rounded-xl bg-[#EDF5EE] border border-[#15803D]/25 text-center space-y-3">
                  <CheckCircle2 className="w-10 h-10 text-[#15803D] mx-auto" strokeWidth={1.5} />
                  <h3 className="font-heading font-semibold text-lg text-[#18181B]">Inquiry prepared</h3>
                  <p className="text-xs text-[#52504A] leading-relaxed">
                    Your inquiry details have been opened in WhatsApp. You can also reach us directly at +91 9999302537.
                  </p>
                  <button
                    onClick={() => setSubmitted(false)}
                    className="h-9 px-4 rounded-lg bg-[#18181B] text-[#F7F4EE] text-xs font-medium cursor-pointer"
                  >
                    Send another query
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label htmlFor="name" className="block text-xs font-medium text-[#18181B] mb-1.5">
                      Student or parent name *
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Full name"
                      className="w-full h-11 px-3.5 rounded-lg border border-[#18181B]/15 text-sm text-[#18181B] placeholder-[#736E66] focus:outline-none focus:border-[#B45309] bg-[#F7F4EE]"
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="phone" className="block text-xs font-medium text-[#18181B] mb-1.5">
                      WhatsApp or phone number *
                    </label>
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="+91 98765 43210"
                      className="w-full h-11 px-3.5 rounded-lg border border-[#18181B]/15 text-sm text-[#18181B] placeholder-[#736E66] focus:outline-none focus:border-[#B45309] bg-[#F7F4EE]"
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="courseInterest" className="block text-xs font-medium text-[#18181B] mb-1.5">
                      Program interested in *
                    </label>
                    <select
                      id="courseInterest"
                      name="courseInterest"
                      value={formData.courseInterest}
                      onChange={handleChange}
                      className="w-full h-11 px-3.5 rounded-lg border border-[#18181B]/15 text-sm text-[#18181B] focus:outline-none focus:border-[#B45309] bg-[#F7F4EE]"
                    >
                      <option value="Academics (8th-10th All Subjects)">Class 8th to 10th (All Subjects)</option>
                      <option value="Academics (11th-12th PCB)">Class 11th &amp; 12th (Science PCB)</option>
                      <option value="Academics (11th-12th Arts)">Class 11th &amp; 12th (Arts Stream)</option>
                      <option value="CBT Mock Test Series (Court & SSC)">Competitive CBT Mock Test Series</option>
                      <option value="Computer Applications (DCA / ADCA)">Computer Applications (DCA / ADCA)</option>
                      <option value="Spoken English & Communication">Spoken English &amp; Personality</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="message" className="block text-xs font-medium text-[#18181B] mb-1.5">
                      Query or message (optional)
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      placeholder="Ask about batch timings or syllabus..."
                      rows={4}
                      className="w-full p-3.5 rounded-lg border border-[#18181B]/15 text-sm text-[#18181B] placeholder-[#736E66] focus:outline-none focus:border-[#B45309] bg-[#F7F4EE]"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full h-11 px-6 rounded-lg font-medium text-sm text-[#F7F4EE] bg-[#18181B] hover:bg-[#B45309] transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Send className="w-4 h-4" strokeWidth={1.5} />
                    <span>Send inquiry on WhatsApp</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Contact
