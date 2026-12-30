import React from 'react'
import { ExternalLink, Mail, ShieldCheck } from 'lucide-react'

const PrivacyPolicy: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#F7F4EE] dark:bg-[#141416] text-[#18181B] dark:text-[#EFECE6] pt-16 pb-20 md:pb-12">
      {/* ── HEADER ── */}
      <section className="py-12 sm:py-16 border-b border-[#18181B]/10 dark:border-white/10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 font-mono text-xs text-[#B45309] dark:text-[#F59E0B]">
              <ShieldCheck className="w-4 h-4" strokeWidth={1.5} />
              <span>Effective Date: December 19, 2026</span>
            </div>
            <h1 className="font-heading font-semibold text-3xl sm:text-5xl text-[#18181B] dark:text-[#EFECE6] tracking-tight leading-tight">
              Privacy Policy for GLD Shikshalaya
            </h1>
            <div className="space-y-3 text-[#52504A] dark:text-[#A6A29A] text-base leading-relaxed pt-2">
              <p>
                GLD Shikshalaya is developed and maintained by Solo Stack Dev as a commercial educational application. This Service is provided by Solo Stack Dev and is intended for use as is.
              </p>
              <p>
                This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use the GLD Shikshalaya mobile application. By using our Service, you agree to the collection and use of information in accordance with this Privacy Policy.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── POLICY SECTIONS ── */}
      <section className="py-12 sm:py-14">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          {/* 1. Information We Collect */}
          <div className="bg-[#FCFBF8] dark:bg-[#1C1C1F] border border-[#18181B]/10 dark:border-white/10 rounded-xl p-6 sm:p-8 space-y-4">
            <h2 className="font-heading font-semibold text-xl sm:text-2xl text-[#18181B] dark:text-[#EFECE6]">
              1. Information We Collect
            </h2>
            <p className="text-sm sm:text-base text-[#52504A] dark:text-[#A6A29A] leading-relaxed">
              To provide and improve our Service, we may collect the following personal information:
            </p>

            <div className="space-y-4 pt-1">
              <div className="space-y-2">
                <h3 className="font-heading font-semibold text-base sm:text-lg text-[#18181B] dark:text-[#EFECE6]">
                  Personal Information Collected
                </h3>
                <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base text-[#52504A] dark:text-[#A6A29A] leading-relaxed">
                  <li>
                    <span className="font-medium text-[#18181B] dark:text-[#EFECE6]">Name, Email Address, and Profile Picture:</span>{' '}
                    Collected securely through Google Sign-In authentication to create and manage your user account.
                  </li>
                  <li>
                    <span className="font-medium text-[#18181B] dark:text-[#EFECE6]">Mobile Number:</span>{' '}
                    Collected strictly for identity verification, secure payment processing, and invoice generation.
                  </li>
                </ul>
              </div>

              <div className="space-y-2">
                <h3 className="font-heading font-semibold text-base sm:text-lg text-[#18181B] dark:text-[#EFECE6]">
                  Automatically Collected Information
                </h3>
                <p className="text-sm sm:text-base text-[#52504A] dark:text-[#A6A29A] leading-relaxed">
                  We may also collect limited technical information such as:
                </p>
                <ul className="list-disc pl-5 space-y-1.5 text-sm sm:text-base text-[#52504A] dark:text-[#A6A29A] leading-relaxed">
                  <li>Device type and operating system</li>
                  <li>App usage data</li>
                  <li>Log data (such as IP address, crash reports, and diagnostics)</li>
                </ul>
                <p className="text-sm sm:text-base text-[#52504A] dark:text-[#A6A29A] leading-relaxed">
                  This information helps us improve app performance, security, and reliability.
                </p>
              </div>
            </div>
          </div>

          {/* 2. How We Use Your Information */}
          <div className="bg-[#FCFBF8] dark:bg-[#1C1C1F] border border-[#18181B]/10 dark:border-white/10 rounded-xl p-6 sm:p-8 space-y-4">
            <h2 className="font-heading font-semibold text-xl sm:text-2xl text-[#18181B] dark:text-[#EFECE6]">
              2. How We Use Your Information
            </h2>
            <p className="text-sm sm:text-base text-[#52504A] dark:text-[#A6A29A] leading-relaxed">
              We use collected information for the following purposes:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-sm sm:text-base text-[#52504A] dark:text-[#A6A29A] leading-relaxed">
              <li>To authenticate users and manage account access</li>
              <li>To provide access to purchased courses and educational content</li>
              <li>To process payments securely</li>
              <li>To generate purchase receipts and invoices</li>
              <li>To maintain app security and prevent unauthorized access</li>
              <li>To improve app functionality, performance, and user experience</li>
              <li>To communicate important service-related updates</li>
            </ul>
          </div>

          {/* 3. Authentication and Third-Party Services */}
          <div className="bg-[#FCFBF8] dark:bg-[#1C1C1F] border border-[#18181B]/10 dark:border-white/10 rounded-xl p-6 sm:p-8 space-y-5">
            <div className="space-y-2">
              <h2 className="font-heading font-semibold text-xl sm:text-2xl text-[#18181B] dark:text-[#EFECE6]">
                3. Authentication and Third-Party Services
              </h2>
              <p className="text-sm sm:text-base text-[#52504A] dark:text-[#A6A29A] leading-relaxed">
                Our app uses trusted third-party services necessary for core functionality.
              </p>
            </div>

            <div className="space-y-4">
              <div className="p-4 rounded-lg bg-[#F7F4EE] dark:bg-[#26262A] border border-[#18181B]/10 dark:border-white/10 space-y-2">
                <h3 className="font-heading font-semibold text-base sm:text-lg text-[#18181B] dark:text-[#EFECE6]">
                  Google Sign-In
                </h3>
                <p className="text-sm sm:text-base text-[#52504A] dark:text-[#A6A29A] leading-relaxed">
                  We use Google Sign-In to securely authenticate users. Google may collect and process information according to its privacy policy:
                </p>
                <a
                  href="https://policies.google.com/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#B45309] dark:text-[#F59E0B] hover:underline"
                >
                  Google Privacy Policy
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              <div className="p-4 rounded-lg bg-[#F7F4EE] dark:bg-[#26262A] border border-[#18181B]/10 dark:border-white/10 space-y-2">
                <h3 className="font-heading font-semibold text-base sm:text-lg text-[#18181B] dark:text-[#EFECE6]">
                  Supabase
                </h3>
                <p className="text-sm sm:text-base text-[#52504A] dark:text-[#A6A29A] leading-relaxed">
                  We use Supabase for secure authentication management and cloud database storage of user account and application data.
                </p>
                <a
                  href="https://supabase.com/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#B45309] dark:text-[#F59E0B] hover:underline"
                >
                  Supabase Privacy Policy
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              <div className="p-4 rounded-lg bg-[#F7F4EE] dark:bg-[#26262A] border border-[#18181B]/10 dark:border-white/10 space-y-2">
                <h3 className="font-heading font-semibold text-base sm:text-lg text-[#18181B] dark:text-[#EFECE6]">
                  Payment Gateway Services
                </h3>
                <p className="text-sm sm:text-base text-[#52504A] dark:text-[#A6A29A] leading-relaxed">
                  We use secure third-party payment providers such as Cashfree to process payments. Information such as your mobile number and email address may be shared only as necessary to:
                </p>
                <ul className="list-disc pl-5 space-y-1 text-sm sm:text-base text-[#52504A] dark:text-[#A6A29A] leading-relaxed">
                  <li>Process transactions</li>
                  <li>Generate invoices</li>
                  <li>Prevent payment fraud</li>
                </ul>
                <a
                  href="https://www.cashfree.com/privacy-policy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#B45309] dark:text-[#F59E0B] hover:underline pt-1"
                >
                  Cashfree Privacy Policy
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>

          {/* 4. Data Sharing */}
          <div className="bg-[#FCFBF8] dark:bg-[#1C1C1F] border border-[#18181B]/10 dark:border-white/10 rounded-xl p-6 sm:p-8 space-y-4">
            <h2 className="font-heading font-semibold text-xl sm:text-2xl text-[#18181B] dark:text-[#EFECE6]">
              4. Data Sharing
            </h2>
            <p className="text-sm sm:text-base text-[#52504A] dark:text-[#A6A29A] leading-relaxed">
              We do not sell, rent, or trade your personal information to third parties.
            </p>
            <p className="text-sm sm:text-base text-[#52504A] dark:text-[#A6A29A] leading-relaxed">
              We only share data with trusted service providers when required to operate the app, including:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-sm sm:text-base text-[#52504A] dark:text-[#A6A29A] leading-relaxed">
              <li>Authentication providers</li>
              <li>Cloud storage/database providers</li>
              <li>Payment processors</li>
            </ul>
            <p className="text-sm sm:text-base text-[#52504A] dark:text-[#A6A29A] leading-relaxed">
              All third-party providers are expected to maintain appropriate security and confidentiality protections.
            </p>
          </div>

          {/* 5. Data Security */}
          <div className="bg-[#FCFBF8] dark:bg-[#1C1C1F] border border-[#18181B]/10 dark:border-white/10 rounded-xl p-6 sm:p-8 space-y-4">
            <h2 className="font-heading font-semibold text-xl sm:text-2xl text-[#18181B] dark:text-[#EFECE6]">
              5. Data Security
            </h2>
            <p className="text-sm sm:text-base text-[#52504A] dark:text-[#A6A29A] leading-relaxed">
              We value your trust and implement commercially reasonable safeguards to protect your personal information.
            </p>
            <p className="text-sm sm:text-base text-[#52504A] dark:text-[#A6A29A] leading-relaxed">
              Security measures include:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-sm sm:text-base text-[#52504A] dark:text-[#A6A29A] leading-relaxed">
              <li>Encryption of sensitive data during transmission using HTTPS/TLS</li>
              <li>Restricted access to personal data</li>
              <li>Secure cloud storage infrastructure</li>
              <li>Authentication and authorization controls</li>
            </ul>
            <p className="text-sm sm:text-base text-[#52504A] dark:text-[#A6A29A] leading-relaxed">
              While we strive to use industry-standard protections, no method of transmission or storage is 100% secure, and we cannot guarantee absolute security.
            </p>
          </div>

          {/* 6. Data Retention and Account Deletion */}
          <div className="bg-[#FCFBF8] dark:bg-[#1C1C1F] border border-[#18181B]/10 dark:border-white/10 rounded-xl p-6 sm:p-8 space-y-4">
            <h2 className="font-heading font-semibold text-xl sm:text-2xl text-[#18181B] dark:text-[#EFECE6]">
              6. Data Retention and Account Deletion
            </h2>
            <p className="text-sm sm:text-base text-[#52504A] dark:text-[#A6A29A] leading-relaxed">
              We retain personal data only for as long as necessary to provide the Service or comply with legal obligations.
            </p>
            <div className="space-y-2 pt-1">
              <h3 className="font-heading font-semibold text-base sm:text-lg text-[#18181B] dark:text-[#EFECE6]">
                Your Right to Delete Your Data
              </h3>
              <p className="text-sm sm:text-base text-[#52504A] dark:text-[#A6A29A] leading-relaxed">
                You may request deletion of your account and associated personal data at any time.
              </p>
              <div className="p-4 rounded-lg bg-[#F7F4EE] dark:bg-[#26262A] border border-[#18181B]/10 dark:border-white/10 space-y-2 text-sm sm:text-base text-[#52504A] dark:text-[#A6A29A]">
                <p className="font-medium text-[#18181B] dark:text-[#EFECE6]">How to request deletion:</p>
                <p>
                  Send an email to{' '}
                  <a
                    href="mailto:gldinstitution1312@gmail.com?subject=Account%20Deletion%20Request"
                    className="font-medium text-[#B45309] dark:text-[#F59E0B] hover:underline"
                  >
                    gldinstitution1312@gmail.com
                  </a>{' '}
                  with the subject: <span className="font-mono text-sm text-[#18181B] dark:text-[#EFECE6]">"Account Deletion Request"</span>
                </p>
                <p>
                  We will review and process your request and permanently delete eligible personal data within 7–14 business days, unless retention is required by law.
                </p>
              </div>
            </div>
          </div>

          {/* 7. Children's Privacy */}
          <div className="bg-[#FCFBF8] dark:bg-[#1C1C1F] border border-[#18181B]/10 dark:border-white/10 rounded-xl p-6 sm:p-8 space-y-4">
            <h2 className="font-heading font-semibold text-xl sm:text-2xl text-[#18181B] dark:text-[#EFECE6]">
              7. Children&rsquo;s Privacy
            </h2>
            <p className="text-sm sm:text-base text-[#52504A] dark:text-[#A6A29A] leading-relaxed">
              GLD Shikshalaya is not intended for children under the age of 13.
            </p>
            <p className="text-sm sm:text-base text-[#52504A] dark:text-[#A6A29A] leading-relaxed">
              We do not knowingly collect personal information from children under 13. If we discover that a child under 13 has provided personal information, we will promptly delete such information from our records.
            </p>
            <p className="text-sm sm:text-base text-[#52504A] dark:text-[#A6A29A] leading-relaxed">
              If you are a parent or guardian and believe your child has provided us with personal data, please contact us immediately.
            </p>
          </div>

          {/* 8. Changes to This Privacy Policy */}
          <div className="bg-[#FCFBF8] dark:bg-[#1C1C1F] border border-[#18181B]/10 dark:border-white/10 rounded-xl p-6 sm:p-8 space-y-4">
            <h2 className="font-heading font-semibold text-xl sm:text-2xl text-[#18181B] dark:text-[#EFECE6]">
              8. Changes to This Privacy Policy
            </h2>
            <p className="text-sm sm:text-base text-[#52504A] dark:text-[#A6A29A] leading-relaxed">
              We may update this Privacy Policy from time to time.
            </p>
            <p className="text-sm sm:text-base text-[#52504A] dark:text-[#A6A29A] leading-relaxed">
              Any changes will be posted on this page with an updated Effective Date. Users are encouraged to review this policy periodically.
            </p>
          </div>

          {/* 9. Contact Us */}
          <div className="bg-[#FCFBF8] dark:bg-[#1C1C1F] border border-[#18181B]/10 dark:border-white/10 rounded-xl p-6 sm:p-8 space-y-4">
            <h2 className="font-heading font-semibold text-xl sm:text-2xl text-[#18181B] dark:text-[#EFECE6]">
              9. Contact Us
            </h2>
            <p className="text-sm sm:text-base text-[#52504A] dark:text-[#A6A29A] leading-relaxed">
              If you have any questions, concerns, or requests regarding this Privacy Policy, please contact:
            </p>
            <a
              href="mailto:gldinstitution1312@gmail.com"
              className="inline-flex items-center gap-2 text-sm sm:text-base font-medium text-[#B45309] dark:text-[#F59E0B] hover:underline"
            >
              <Mail className="w-4 h-4" strokeWidth={1.5} />
              gldinstitution1312@gmail.com
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}

export default PrivacyPolicy
