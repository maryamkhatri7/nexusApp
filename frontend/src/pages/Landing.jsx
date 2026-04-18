import { Link } from 'react-router-dom';
import { TrendingUp, Shield, Video, FileText, Calendar, Users, Star, ArrowRight, CheckCircle, Zap } from 'lucide-react';

const stats = [
  { value: '$2.4B+', label: 'Capital Deployed' },
  { value: '8,200+', label: 'Active Members' },
  { value: '1,400+', label: 'Deals Closed' },
  { value: '94%', label: 'Success Rate' },
];
const features = [
  { icon: Users,     title: 'Smart Matching',      desc: 'AI-powered matching connects entrepreneurs with investors aligned to their sector, stage, and vision.',               color: 'bg-teal-50 text-teal-600',   border: 'border-teal-100' },
  { icon: Calendar,  title: 'Meeting Scheduler',   desc: 'Book, accept, and manage meetings with conflict detection and one-click video call access.',                        color: 'bg-amber-50 text-amber-600', border: 'border-amber-100' },
  { icon: Video,     title: 'HD Video Calls',      desc: 'Built-in WebRTC video calling with screen sharing, in-call chat, raise hand, and pinnable tiles.',                 color: 'bg-blue-50 text-blue-600',   border: 'border-blue-100' },
  { icon: FileText,  title: 'Document Chamber',    desc: 'Upload pitch decks, NDAs, term sheets. Sign documents digitally with canvas-based e-signatures.',                  color: 'bg-purple-50 text-purple-600', border: 'border-purple-100' },
  { icon: TrendingUp,title: 'Payment Simulation',  desc: 'Simulate deposits, withdrawals, and investment transfers with full transaction history.',                           color: 'bg-emerald-50 text-emerald-600', border: 'border-emerald-100' },
  { icon: Shield,    title: 'Bank-Grade Security', desc: 'JWT auth, bcrypt encryption, OTP verification, and role-based access control on every route.',                    color: 'bg-red-50 text-red-600',     border: 'border-red-100' },
];
const howItWorks = [
  { step: '01', title: 'Create your profile',  desc: 'Sign up as an investor or entrepreneur. Complete your profile with funding needs or investment preferences.' },
  { step: '02', title: 'Discover & connect',   desc: 'Browse verified members filtered by sector, stage, and investment range. Schedule a meeting with one click.' },
  { step: '03', title: 'Meet & negotiate',     desc: 'Schedule calls, run video meetings, share documents, and collect e-signatures — all inside Nexus.' },
  { step: '04', title: 'Close the deal',       desc: 'Simulate investment transfers, track transactions, and manage your portfolio from your dashboard.' },
];
const testimonials = [
  { name: 'Sarah Chen',   role: 'Series A Founder, TechFlow',    avatar: 'S', text: 'Nexus connected me with three investors in a week. Closed our $2M round entirely through the platform.', stars: 5 },
  { name: 'James Okafor', role: 'Angel Investor, Lagos Capital',  avatar: 'J', text: 'The document signing and video call features save me hours per deal. Best investor tool I have used.',   stars: 5 },
  { name: 'Priya Mehta',  role: 'Co-founder, MedAI',             avatar: 'P', text: 'From first meeting to signed term sheet in 12 days. The scheduling and meeting flow is seamless.',        stars: 5 },
];

export default function Landing() {
  return (
    <div className="landing-page">
      {/* ── Navbar ── */}
      <nav className="landing-nav">
        <div className="landing-nav-inner">
          <Link to="/" className="landing-brand">
            <img src="/nexuslogo.jpg" alt="Nexus" className="landing-logo-img" onError={e=>{e.target.style.display='none'}}/>
            <div>
              <p className="landing-brand-name">Nexus</p>
              <p className="landing-brand-tag">Connect &amp; Close Deals</p>
            </div>
          </Link>
          <div className="landing-nav-links">
            <a href="#features">Features</a>
            <a href="#how">How it works</a>
            <a href="#testimonials">Testimonials</a>
          </div>
          <div className="landing-nav-ctas">
            <Link to="/login" className="landing-nav-signin">Sign in</Link>
            <Link to="/register" className="btn-primary landing-nav-start">Get started free</Link>
          </div>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="landing-hero">
        <div className="landing-hero-glow" />
        <div className="landing-hero-blob1" />
        <div className="landing-hero-blob2" />
        <div className="landing-hero-content">
          <div className="landing-hero-badge">
            <span className="landing-badge-dot" />
            Now live — join 8,200+ members on Nexus
          </div>
          <h1 className="landing-hero-h1">
            Where great ideas meet
            <span className="landing-hero-h1-accent"> serious capital</span>
          </h1>
          <p className="landing-hero-sub">
            Nexus is the all-in-one platform for entrepreneurs and investors — matching, meetings, video calls, documents, and payments in one place.
          </p>
          <div className="landing-hero-ctas">
            <Link to="/register" className="landing-cta-primary">Start for free <ArrowRight size={15}/></Link>
            <Link to="/login" className="landing-cta-secondary">Sign in to dashboard</Link>
          </div>

          {/* Mockup */}
          <div className="landing-mockup-wrap">
            <div className="landing-mockup-browser">
              <div className="landing-mockup-bar">
                <div className="landing-mockup-dots">
                  <span style={{background:'#f87171'}}/><span style={{background:'#fbbf24'}}/><span style={{background:'#34d399'}}/>
                </div>
                <div className="landing-mockup-url">nexus.app/dashboard</div>
              </div>
              <div className="landing-mockup-body">
                <div className="landing-mockup-stats">
                  {[{label:'Active Meetings',val:'12',c:'text-teal-600'},{label:'Documents',val:'28',c:'text-purple-600'},{label:'Balance',val:'$480K',c:'text-emerald-600'},{label:'Network',val:'340',c:'text-amber-600'}].map(({label,val,c})=>(
                    <div key={label} className="landing-mockup-stat">
                      <p className={`landing-mockup-stat-val ${c}`}>{val}</p>
                      <p className="landing-mockup-stat-label">{label}</p>
                    </div>
                  ))}
                </div>
                <div className="landing-mockup-meetings">
                  <p className="landing-mockup-section-title">Upcoming Meetings</p>
                  {[{name:'James O.',time:'Today 2:00 PM',status:'accepted'},{name:'Sarah M.',time:'Tomorrow 10:00 AM',status:'pending'},{name:'Priya K.',time:'Apr 14, 4:00 PM',status:'accepted'}].map(m=>(
                    <div key={m.name} className="landing-mockup-meeting-row">
                      <div className="landing-mockup-avatar">{m.name[0]}</div>
                      <div className="flex-1">
                        <p className="landing-mockup-name">{m.name}</p>
                        <p className="landing-mockup-time">{m.time}</p>
                      </div>
                      <span className={`landing-mockup-status ${m.status==='accepted'?'accepted':'pending'}`}>{m.status}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Stats ── */}
      <section className="landing-stats-section">
        <div className="landing-stats-grid">
          {stats.map(({value,label})=>(
            <div key={label} className="landing-stat-item">
              <p className="landing-stat-value">{value}</p>
              <p className="landing-stat-label">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Features ── */}
      <section id="features" className="landing-section landing-section-white">
        <div className="landing-section-inner">
          <div className="landing-section-header">
            <div className="landing-pill teal">Everything you need</div>
            <h2 className="landing-section-h2">One platform. Every deal tool.</h2>
            <p className="landing-section-sub">From first intro to signed term sheet — Nexus handles every step of the investor-entrepreneur relationship.</p>
          </div>
          <div className="landing-features-grid">
            {features.map(({icon:Icon,title,desc,color,border})=>(
              <div key={title} className={`landing-feature-card border ${border}`}>
                <div className={`landing-feature-icon ${color}`}><Icon size={20}/></div>
                <h3 className="landing-feature-title">{title}</h3>
                <p className="landing-feature-desc">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How it works ── */}
      <section id="how" className="landing-section landing-section-cream">
        <div className="landing-section-inner">
          <div className="landing-section-header">
            <div className="landing-pill gold">Simple process</div>
            <h2 className="landing-section-h2">From signup to closed deal</h2>
            <p className="landing-section-sub">Most deals on Nexus close within 30 days of the first meeting.</p>
          </div>
          <div className="landing-steps-grid">
            {howItWorks.map(({step,title,desc})=>(
              <div key={step} className="landing-step-card">
                <p className="landing-step-num">{step}</p>
                <h3 className="landing-step-title">{title}</h3>
                <p className="landing-step-desc">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Testimonials ── */}
      <section id="testimonials" className="landing-section landing-section-white">
        <div className="landing-section-inner">
          <div className="landing-section-header">
            <div className="landing-pill purple">Real results</div>
            <h2 className="landing-section-h2">Trusted by founders and investors</h2>
          </div>
          <div className="landing-testimonials-grid">
            {testimonials.map(({name,role,avatar,text,stars})=>(
              <div key={name} className="landing-testimonial-card">
                <div className="landing-stars">
                  {Array(stars).fill(0).map((_,i)=><Star key={i} size={13} className="text-amber-400 fill-amber-400"/>)}
                </div>
                <p className="landing-testimonial-text">"{text}"</p>
                <div className="landing-testimonial-author">
                  <div className="landing-testimonial-avatar">{avatar}</div>
                  <div>
                    <p className="landing-testimonial-name">{name}</p>
                    <p className="landing-testimonial-role">{role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="landing-cta-section">
        <div className="landing-section-inner landing-cta-inner">
          <h2 className="landing-cta-h2">Ready to raise or invest?</h2>
          <p className="landing-cta-sub">Join thousands of entrepreneurs and investors already on Nexus. Free to get started.</p>
          <div className="landing-cta-btns">
            <Link to="/register?role=entrepreneur" className="landing-cta-white">I am an Entrepreneur <ArrowRight size={15}/></Link>
            <Link to="/register?role=investor"     className="landing-cta-gold">I am an Investor <ArrowRight size={15}/></Link>
          </div>
          <div className="landing-cta-trust">
            {['No credit card required','Free forever plan','Cancel anytime'].map(t=>(
              <span key={t} className="landing-trust-item"><CheckCircle size={12}/> {t}</span>
            ))}
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="landing-footer">
        <div className="landing-footer-brand">
          <img src="/nexuslogo.jpg" alt="Nexus" className="landing-footer-logo" onError={e=>{e.target.style.display='none'}}/>
          <span>Nexus</span>
        </div>
        <p>© 2025 Nexus Platform. Built for the future of venture capital.</p>
      </footer>
    </div>
  );
}
