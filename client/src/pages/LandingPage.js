import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import './LandingPage.css';

const features = [
  { icon: '🤖', title: 'Qwisha AI', desc: 'Tell our AI what you want — it builds your surprise page automatically with the perfect message, layout, and effects.' },
  { icon: '🎨', title: '4 Beautiful Templates', desc: 'Choose from four stunning, fully customizable templates. Edit colors, fonts, photos, and text till it\'s perfect.' },
  { icon: '📸', title: 'Photo Gallery', desc: 'Add up to 10 photos with personalized captions. Your memories, beautifully displayed.' },
  { icon: '✨', title: 'Magic Effects', desc: 'Balloons, confetti, fireworks, sparkles, cake animations — make it feel like a real celebration.' },
  { icon: '📱', title: 'Instant QR Code', desc: 'Get a unique link and QR code instantly. Share it, print it, or hide it in a card.' },
  { icon: '💌', title: 'Personal Letter', desc: 'Write from the heart or let Qwisha AI craft the perfect letter for your special someone.' }
];

const steps = [
  { num: '01', title: 'Tell Qwisha AI', desc: 'Describe the occasion, who it\'s for, what you feel, what effects you want.' },
  { num: '02', title: 'Pick Your Template', desc: 'AI generates 4 unique templates. Choose one that speaks to you.' },
  { num: '03', title: 'Make It Yours', desc: 'Edit every detail — photos, text, colors, animations, fonts.' },
  { num: '04', title: 'Share the Magic', desc: 'Get your link & QR code. Watch their face light up.' }
];

export default function LandingPage() {
  const heroRef = useRef();

  useEffect(() => {
    const handleMouse = (e) => {
      if (!heroRef.current) return;
      const { clientX, clientY } = e;
      const x = (clientX / window.innerWidth - 0.5) * 20;
      const y = (clientY / window.innerHeight - 0.5) * 20;
      heroRef.current.style.setProperty('--mx', `${x}px`);
      heroRef.current.style.setProperty('--my', `${y}px`);
    };
    window.addEventListener('mousemove', handleMouse);
    return () => window.removeEventListener('mousemove', handleMouse);
  }, []);

  return (
    <div className="landing">
      {/* Navbar */}
      <nav className="nav">
        <div className="nav-inner">
          <div className="nav-logo">
            <span className="logo-q">Q</span>wisha
          </div>
          <div className="nav-links">
            <a href="#features">Features</a>
            <a href="#how">How It Works</a>
            <a href="#about">About</a>
          </div>
          <div className="nav-actions">
            <Link to="/auth?mode=login" className="nav-login">Log In</Link>
            <Link to="/auth?mode=register" className="btn-primary nav-cta">Get Started Free</Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="hero" ref={heroRef}>
        <div className="hero-bg">
          <div className="blob blob1" />
          <div className="blob blob2" />
          <div className="blob blob3" />
          <div className="floating-emojis">
            {['🎉','💕','🎈','✨','🎂','💫','🌟','🎊'].map((e, i) => (
              <span key={i} className={`floating-emoji fe-${i+1}`}>{e}</span>
            ))}
          </div>
        </div>
        <div className="hero-content">
          <div className="hero-badge">✨ Turn love into a link</div>
          <h1 className="hero-title">
            Create Magical<br />
            <span className="gradient-text">Surprise Pages</span><br />
            for Your Loved Ones
          </h1>
          <p className="hero-subtitle">
            Tell Qwisha AI what you feel. It builds a beautiful, personalized surprise page — 
            complete with photos, letters, animations — then gives you a QR code to share.
          </p>
          <div className="hero-actions">
            <Link to="/auth?mode=register" className="btn-primary hero-btn">
              🪄 Create Your Surprise
            </Link>
            <Link to="/s/demo" className="btn-secondary hero-btn">
              👀 See a Demo
            </Link>
          </div>
          <p className="hero-note">Free to start · No credit card needed</p>
        </div>
        <div className="hero-visual">
          <div className="phone-mockup">
            <div className="phone-screen">
              <div className="mock-header">Happy Birthday Mom! 🎂</div>
              <div className="mock-photo" />
              <div className="mock-text-lines">
                <div className="mock-line" style={{width:'80%'}} />
                <div className="mock-line" style={{width:'60%'}} />
                <div className="mock-line" style={{width:'70%'}} />
              </div>
              <div className="mock-effects">🎈 🎊 ✨ 🎈</div>
              <div className="mock-qr">
                <div className="qr-dots">
                  {Array(16).fill(0).map((_,i) => <div key={i} className="qr-dot" style={{background: Math.random()>0.4 ? '#1a1a2e' : 'transparent'}} />)}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="features-section" id="features">
        <div className="section-inner">
          <div className="section-label">What Qwisha Offers</div>
          <h2 className="section-title">Everything you need to create the <em>perfect</em> surprise</h2>
          <div className="features-grid">
            {features.map((f, i) => (
              <div key={i} className="feature-card">
                <div className="feature-icon">{f.icon}</div>
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="how-section" id="how">
        <div className="section-inner">
          <div className="section-label">How It Works</div>
          <h2 className="section-title">From idea to <em>magic</em> in 4 steps</h2>
          <div className="steps-grid">
            {steps.map((s, i) => (
              <div key={i} className="step-card">
                <div className="step-num">{s.num}</div>
                <h3>{s.title}</h3>
                <p>{s.desc}</p>
                {i < steps.length - 1 && <div className="step-arrow">→</div>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Story */}
      <section className="story-section" id="about">
        <div className="story-inner">
          <div className="story-emoji">💌</div>
          <h2>Born from a Birthday Gift</h2>
          <p>
            Qwisha was born when a CS student wanted to give his mother something truly special for her birthday — 
            not flowers, not a card, but a personalized digital experience filled with photos, heartfelt letters, 
            balloons, and sparkles. He coded it himself, deployed it, made a QR code, and hid it in a greeting card.
          </p>
          <p>
            When she scanned it, she cried happy tears. <strong>That moment became Qwisha.</strong>
          </p>
          <Link to="/auth?mode=register" className="btn-primary">Start Creating Your Story</Link>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section">
        <div className="cta-inner">
          <h2>Ready to make someone cry happy tears?</h2>
          <p>Join thousands creating magical moments with Qwisha.</p>
          <Link to="/auth?mode=register" className="btn-primary cta-btn">
            🎉 Create Your First Surprise — Free
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="footer-inner">
          <div className="footer-logo">
            <span className="logo-q">Q</span>wisha
          </div>
          <p>Making love visible, one QR code at a time. 💕</p>
          <div className="footer-links">
            <a href="#features">Features</a>
            <a href="#how">How It Works</a>
            <Link to="/auth">Sign Up</Link>
          </div>
          <p className="footer-copy">© 2025 Qwisha. Made with 💕</p>
        </div>
      </footer>
    </div>
  );
}
