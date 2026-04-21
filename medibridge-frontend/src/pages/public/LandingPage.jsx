import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, CheckCircle2, Star } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { healthcareService } from '../../services/healthcareService'
import backgroundImage from '../../assets/background.png'
import background1Image from '../../assets/background1.png'
import background2Image from '../../assets/background2.png'
import background3Image from '../../assets/background3.png'
import background4Image from '../../assets/background4.png'
import patientsImage from '../../assets/patients.png'
import appointmentsImage from '../../assets/appointments.png'
import testsImage from '../../assets/tests.png'
import diagnosticCenterImage from '../../assets/diagnostic-center.png'
import testReportImage from '../../assets/test-report.png'
import healthplanImage from '../../assets/healthplan.png'
import healthStoreImage from '../../assets/healthStore.png'
import notificationImage from '../../assets/notify.png'
import contactImage from '../../assets/contact.png'

const heroSlides = [backgroundImage, background1Image, background2Image, background3Image, background4Image]

export function LandingPage() {
  const [currentSlide, setCurrentSlide] = useState(0)
  const [reviews, setReviews] = useState([])

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length)
    }, 2500)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    healthcareService.getAllReviews()
      .then((data) => { if (Array.isArray(data)) setReviews(data) })
      .catch(() => {})
  }, [])

  const highlights = [
    {
      title: 'Patients',
      subtitle: 'Seamless patient onboarding, profiles, and end-to-end care journey tracking.',
      image: patientsImage,
      link: '/register',
    },
    {
      title: 'Appointments',
      subtitle: 'Schedule, manage, and coordinate diagnostic appointments effortlessly.',
      image: appointmentsImage,
      link: '/register',
    },
    {
      title: 'Tests',
      subtitle: 'Browse, assign, and monitor diagnostic tests across centers with live tracking.',
      image: testsImage,
      link: '/register',
    },
    {
      title: 'Diagnostic Centers',
      subtitle: 'Explore diagnostic centers, compare services, and choose the right facility for your needs.',
      image: diagnosticCenterImage,
      link: '/register',
    },
    {
      title: 'Test Reports',
      subtitle: 'Access, download, and securely share your test reports anytime, anywhere.',
      image: testReportImage,
      link: '/register',
    },
    {
      title: 'Health Plans & Services',
      subtitle: 'Discover and enroll in health plans, insurance, and wellness services tailored to your needs.',
      image: healthplanImage,
      link: '/register',
    },
    {
      title: 'Health Store',
      subtitle: 'Browse and order medicines, health devices, and wellness products from our store.',
      image: healthStoreImage,
      link: '/register',
    },
    {
      title: 'Notifications',
      subtitle: 'Stay updated with real-time alerts via SMS and email for all your activities.',
      image: notificationImage,
      link: '/register',
    },
    {
      title: 'Contact',
      subtitle: 'Get in touch with our support team for any inquiries or assistance.',
      image: contactImage,
      link: '/contact',
    },
  ]

  const trustPoints = [
    'All your healthcare in one place',
    'Book appointments effortlessly',
    'Access reports anytime, anywhere',
    'Stay updated with real-time notifications',
  ]

  return (
    <div className="landing-page">
      {/* Hero */}
      <section className="landing-hero">
        <div className="landing-container">
          <div className="landing-hero-grid">
            <div className="landing-hero-media-wrap">
              <div className="hero-carousel">
                <div className="hero-carousel-stage">
                  <AnimatePresence>
                    <motion.img
                      key={currentSlide}
                      src={heroSlides[currentSlide]}
                      alt="MediBridge Platform"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.8, ease: 'easeInOut' }}
                    />
                  </AnimatePresence>
                </div>
                <div className="hero-carousel-dots">
                  {heroSlides.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      className={`hero-dot${idx === currentSlide ? ' active' : ''}`}
                      onClick={() => setCurrentSlide(idx)}
                      aria-label={`Slide ${idx + 1}`}
                    />
                  ))}
                </div>
              </div>
            </div>
            <div className="landing-hero-copy">
              <span className="landing-hero-badge">Connected Care Platform</span>
              <h1>Connecting Care.<br />Simplifying Lives.</h1>
              <p>
                MediBridge unifies diagnostics, appointments, prescriptions, test results, health plans, and notifications into one secure platform. 
                With robust authentication, access to medical records, subscription management, product ordering, user control, and audit logs, it delivers a seamless, secure, and complete healthcare experience.
              </p>
              <div className="landing-hero-cta">
                <Link to="/register"><Button>Get Started for free <ArrowRight size={16} /></Button></Link>
                <Link to="/login"><Button variant="secondary">Sign in</Button></Link>
              </div>
              <ul className="landing-trust-points">
                {trustPoints.map((point) => (
                  <li key={point}><CheckCircle2 size={14} /> {point}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="landing-features">
        <div className="landing-container">
          <div className="landing-section-header">
            <span className="landing-section-tag">Platform Capabilities</span>
            <h2>Everything you need to manage healthcare, in one place</h2>
            <p>From patient onboarding to test results and notifications, MediBridge streamlines the entire diagnostic workflow.</p>
          </div>
          <div className="landing-feature-grid">
            {highlights.map((item) => (
              <Link key={item.title} to={item.link} className="landing-feature-link">
                <Card className="landing-feature-card">
                  <div className="landing-feature-img-wrap">
                    <img src={item.image} alt={item.title} className="landing-feature-img" />
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.subtitle}</p>
                  <span className="feature-cta">Sign up to access <ArrowRight size={14} /></span>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="landing-stats">
        <div className="landing-container">
          <div className="landing-stats-grid">
            {[
              { number: '10,000+', label: 'Patients Served' },
              { number: '25,000+', label: 'Appointments Booked' },
              { number: '150+', label: 'Diagnostic Centers' },
              { number: '99.9%', label: 'Platform Uptime' },
            ].map((stat) => (
              <div key={stat.label} className="landing-stat-item">
                <div className="landing-stat-number">{stat.number}</div>
                <div className="landing-stat-label">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="landing-how-it-works">
        <div className="landing-container">
          <div className="landing-section-header">
            <span className="landing-section-tag">How It Works</span>
            <h2>Get started in 3 simple steps</h2>
            <p>From sign-up to receiving your results — it&apos;s fast, secure, and seamless.</p>
          </div>
          <div className="landing-steps-grid">
            {[
              { step: '1', title: 'Create Your Account', desc: 'Sign up for free and set up your patient profile with clinical details, allergies, and health history.' },
              { step: '2', title: 'Book & Manage', desc: 'Browse diagnostic centers, book appointments, order from the health store, and enroll in health plans.' },
              { step: '3', title: 'Track & Download', desc: 'Access test results, prescriptions, download PDF reports, and get real-time email notifications.' },
            ].map((item) => (
              <div key={item.step} className="landing-step">
                <div className="landing-step-number">{item.step}</div>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="landing-testimonials">
        <div className="landing-container">
          <div className="landing-section-header">
            <span className="landing-section-tag">What People Say</span>
            <h2>Trusted by patients and healthcare providers</h2>
            <p>Hear from real users who rely on MediBridge every day.</p>
          </div>
          <div className="landing-testimonial-grid">
            {(reviews.length > 0 ? reviews : [
              { id: 'f1', patientName: 'Ananya Sharma', createdAt: 'Patient', comment: 'MediBridge made managing my appointments so easy. I love the reminders and the intuitive dashboard!', rating: 5 },
              { id: 'f2', patientName: 'Dr. Rajesh Patel', createdAt: 'Physician', comment: 'Finally a platform that bridges the gap between patients and diagnostic centers. Highly recommended.', rating: 5 },
              { id: 'f3', patientName: 'Priya Nair', createdAt: 'Health Plan Subscriber', comment: 'The health plans are affordable and transparent. I feel secure knowing my family is covered.', rating: 4 },
            ]).map((t) => (
              <div key={t.id} className="landing-testimonial-card">
                <div className="testimonial-stars">
                  {Array.from({ length: t.rating }).map((_, j) => (
                    <Star key={j} size={16} fill="#f59e0b" stroke="#f59e0b" />
                  ))}
                  {Array.from({ length: 5 - t.rating }).map((_, j) => (
                    <Star key={`e${j}`} size={16} stroke="#d1d5db" />
                  ))}
                </div>
                <p className="testimonial-text">&ldquo;{t.comment}&rdquo;</p>
                <p className="testimonial-author">{t.patientName}</p>
                <p className="testimonial-role">{t.createdAt}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="landing-cta">
        <div className="landing-container">
          <h2>Ready to simplify your healthcare?</h2>
          <p>Join thousands of patients and providers on MediBridge — it&apos;s free to get started.</p>
          <Link to="/register"><Button style={{ padding: '14px 32px', fontSize: '1rem' }}>Get Started for Free <ArrowRight size={16} /></Button></Link>
        </div>
      </section>
    </div>
  )
}
