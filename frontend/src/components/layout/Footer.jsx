import { Link } from 'react-router-dom';
import { GraduationCap } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-navy/8 bg-cream-soft/80">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <Link to="/" className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-lavender-soft border border-lavender-border text-purple-accent">
                <GraduationCap className="h-4 w-4" />
              </div>
              <span className="font-display text-base font-bold text-navy">BloomIQ Global</span>
            </Link>
            <p className="text-xs leading-relaxed text-navy-muted">
              International education consultancy serving students across India with transparent
              admissions, counselling, and visa guidance.
            </p>
          </div>

          <div>
            <h4 className="font-display text-xs font-bold uppercase tracking-wider text-navy">
              Study Abroad
            </h4>
            <ul className="mt-3 space-y-2 text-xs text-navy-muted">
              <li>
                <Link to="/study-abroad" className="hover:text-purple-accent">
                  Study Abroad Guide
                </Link>
              </li>
              <li>
                <Link to="/countries" className="hover:text-purple-accent">
                  Countries
                </Link>
              </li>
              <li>
                <Link to="/universities" className="hover:text-purple-accent">
                  Universities
                </Link>
              </li>
              <li>
                <Link to="/courses" className="hover:text-purple-accent">
                  Courses
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display text-xs font-bold uppercase tracking-wider text-navy">
              Consultancy
            </h4>
            <ul className="mt-3 space-y-2 text-xs text-navy-muted">
              <li>
                <Link to="/about" className="hover:text-purple-accent">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/services" className="hover:text-purple-accent">
                  Services
                </Link>
              </li>
              <li>
                <Link to="/pricing" className="hover:text-purple-accent">
                  Pricing
                </Link>
              </li>
              <li>
                <Link to="/book-consultation" className="hover:text-purple-accent">
                  Book Consultation
                </Link>
              </li>
              <li>
                <Link to="/success-stories" className="hover:text-purple-accent">
                  Success Stories
                </Link>
              </li>
              <li>
                <Link to="/blog" className="hover:text-purple-accent">
                  Blog
                </Link>
              </li>
              <li>
                <Link to="/faqs" className="hover:text-purple-accent">
                  FAQs
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-purple-accent">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display text-xs font-bold uppercase tracking-wider text-navy">
              Policies
            </h4>
            <ul className="mt-3 space-y-2 text-xs text-navy-muted">
              <li>
                <Link to="/privacy-policy" className="hover:text-purple-accent">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms-and-conditions" className="hover:text-purple-accent">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link to="/refund-policy" className="hover:text-purple-accent">
                  Refund Policy
                </Link>
              </li>
              <li>
                <Link to="/cancellation-policy" className="hover:text-purple-accent">
                  Cancellation Policy
                </Link>
              </li>
              <li>
                <Link to="/service-delivery-policy" className="hover:text-purple-accent">
                  Service Delivery Policy
                </Link>
              </li>
              <li>
                <Link to="/cookie-policy" className="hover:text-purple-accent">
                  Cookie Policy
                </Link>
              </li>
              <li>
                <Link to="/data-handling-policy" className="hover:text-purple-accent">
                  Data Handling Policy
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-navy/8 pt-6 text-xs text-navy-muted sm:flex-row">
          <p>&copy; {new Date().getFullYear()} BloomIQ Global. All rights reserved.</p>
          <p>Serving students across India</p>
        </div>
      </div>
    </footer>
  );
}
