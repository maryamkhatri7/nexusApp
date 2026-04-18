require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

const User        = require('../models/User.model');
const Meeting     = require('../models/Meeting.model');
const Document    = require('../models/Document.model');
const Transaction = require('../models/Transaction.model');
const Post        = require('../models/Post.model');

/* ── helpers ──────────────────────────────────────────────── */
const d = (offsetDays, h = 10, m = 0) => {
  const dt = new Date();
  dt.setDate(dt.getDate() + offsetDays);
  dt.setHours(h, m, 0, 0);
  return dt;
};
const roomId = () =>
  `nexus-${Date.now()}-${Math.random().toString(36).substr(2, 8)}`;

/* ── SEED ─────────────────────────────────────────────────── */
const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('🔌 Connected. Clearing old data…');

  await Promise.all([
    User.deleteMany(),
    Meeting.deleteMany(),
    Document.deleteMany(),
    Transaction.deleteMany(),
    Post.deleteMany(),
  ]);

  const pw = await bcrypt.hash('password123', 12);

  /* ════════════════════════════════════════════════
     USERS
  ════════════════════════════════════════════════ */
  const [
    james, sarah, ahmed, priya, lena,          // investors
    hania, carlos, fatima, kwame, usman,       // entrepreneurs
  ] = await User.insertMany([

    /* ── INVESTORS ── */
    {
      name: 'James Okafor',
      email: 'james@nexus.demo',
      password: pw,
      role: 'investor',
      bio: 'Angel investor with 14 years across FinTech and HealthTech. Backed 35+ startups; 4 exits including a $120M acquisition. I write the first cheque and stay involved.',
      location: 'Lagos, Nigeria',
      phone: '+234 802 000 0001',
      investmentRange: { min: 50_000, max: 500_000 },
      investmentSectors: ['FinTech', 'HealthTech', 'EdTech', 'AgriTech'],
      portfolioCompanies: ['Flutterwave (early)', 'Andela (seed)', 'Moove Africa'],
      isEmailVerified: true,
    },
    {
      name: 'Sarah Chen',
      email: 'sarah@nexus.demo',
      password: pw,
      role: 'investor',
      bio: 'VC Partner at Horizon Fund — $350M AUM. Focus on AI/ML, SaaS B2B, and deep tech. Led $60M+ in investments across Series A and B. Stanford MBA.',
      location: 'San Francisco, USA',
      phone: '+1 415 000 0002',
      investmentRange: { min: 200_000, max: 3_000_000 },
      investmentSectors: ['AI/ML', 'SaaS', 'B2B Software', 'DeepTech'],
      portfolioCompanies: ['Scale AI', 'Rippling (Series B)', 'Cohere'],
      isEmailVerified: true,
    },
    {
      name: 'Ahmed Al-Rashid',
      email: 'ahmed@nexus.demo',
      password: pw,
      role: 'investor',
      bio: 'Managing Director of Al-Rashid Capital — $400M family office. Focused on MENA, South Asia, and emerging market logistics. I invest in people first, ideas second.',
      location: 'Dubai, UAE',
      phone: '+971 50 000 0003',
      investmentRange: { min: 500_000, max: 10_000_000 },
      investmentSectors: ['Logistics', 'E-Commerce', 'Real Estate Tech', 'Retail'],
      portfolioCompanies: ['Noon.com (early)', 'Fetchr', 'Careem (pre-Uber)'],
      isEmailVerified: true,
    },
    {
      name: 'Priya Mehta',
      email: 'priya@nexus.demo',
      password: pw,
      role: 'investor',
      bio: 'Impact investor and ex-Goldman Sachs MD. Focus on climate tech, sustainable agriculture, and clean energy. Proud to have backed 18 female-led startups.',
      location: 'Mumbai, India',
      phone: '+91 98200 00004',
      investmentRange: { min: 100_000, max: 1_500_000 },
      investmentSectors: ['ClimaTech', 'GreenEnergy', 'AgriTech', 'WaterTech'],
      portfolioCompanies: ['ReNew Power', 'AgroStar', 'Ather Energy'],
      isEmailVerified: true,
    },
    {
      name: 'Lena Hoffmann',
      email: 'lena@nexus.demo',
      password: pw,
      role: 'investor',
      bio: 'General Partner at BerlinVC. Europe-first but globally curious. Ex-Rocket Internet operator turned investor. I love marketplaces and consumer apps with strong network effects.',
      location: 'Berlin, Germany',
      phone: '+49 30 0000 0005',
      investmentRange: { min: 150_000, max: 2_000_000 },
      investmentSectors: ['Marketplace', 'Consumer Apps', 'Future of Work', 'Creator Economy'],
      portfolioCompanies: ['Gorillas (seed)', 'Pitch.com', 'Personio'],
      isEmailVerified: true,
    },

    /* ── ENTREPRENEURS ── */
    {
      name: 'Hania Malik',
      email: 'hania@nexus.demo',
      password: pw,
      role: 'entrepreneur',
      bio: 'Founder & CEO of MedFlow AI — making hospital-grade diagnostics accessible to rural Pakistan. Ex-Stanford researcher, 2 patents, 3 pilot hospitals live.',
      location: 'Lahore, Pakistan',
      phone: '+92 300 000 0006',
      startupName: 'MedFlow AI',
      startupStage: 'mvp',
      industry: 'HealthTech',
      fundingNeeded: 500_000,
      isEmailVerified: true,
    },
    {
      name: 'Carlos Rivera',
      email: 'carlos@nexus.demo',
      password: pw,
      role: 'entrepreneur',
      bio: 'CEO of GreenRoute — sustainable last-mile delivery with an EV fleet across LATAM. 12K deliveries/month, 40% cheaper than legacy couriers, zero emissions.',
      location: 'Mexico City, Mexico',
      phone: '+52 55 0000 0007',
      startupName: 'GreenRoute',
      startupStage: 'growth',
      industry: 'LogisTech',
      fundingNeeded: 1_200_000,
      isEmailVerified: true,
    },
    {
      name: 'Fatima Al-Zahrawi',
      email: 'fatima@nexus.demo',
      password: pw,
      role: 'entrepreneur',
      bio: 'Building Madrasa.io — the Duolingo for Arabic. AI-personalized curriculum, 55K active learners across 12 countries, 4.8★ App Store rating. Seed-funded, now raising Series A.',
      location: 'Riyadh, Saudi Arabia',
      phone: '+966 50 000 0008',
      startupName: 'Madrasa.io',
      startupStage: 'growth',
      industry: 'EdTech',
      fundingNeeded: 1_500_000,
      isEmailVerified: true,
    },
    {
      name: 'Kwame Asante',
      email: 'kwame@nexus.demo',
      password: pw,
      role: 'entrepreneur',
      bio: 'Co-founder of PayBridge — cross-border payment rails for Sub-Saharan Africa. Processing $3.2M/month, 95K active merchants, licensed in 6 countries.',
      location: 'Accra, Ghana',
      phone: '+233 24 000 0009',
      startupName: 'PayBridge',
      startupStage: 'scaling',
      industry: 'FinTech',
      fundingNeeded: 3_000_000,
      isEmailVerified: true,
    },
    {
      name: 'Usman Tariq',
      email: 'usman@nexus.demo',
      password: pw,
      role: 'entrepreneur',
      bio: 'Founder of EdNext — live cohort-based learning for professionals in South Asia. 1,200 paid students, $180K ARR, 94% completion rate (industry avg is 12%).',
      location: 'Karachi, Pakistan',
      phone: '+92 21 000 0010',
      startupName: 'EdNext',
      startupStage: 'mvp',
      industry: 'EdTech',
      fundingNeeded: 350_000,
      isEmailVerified: true,
    },
  ]);

  const investors     = [james, sarah, ahmed, priya, lena];
  const entrepreneurs = [hania, carlos, fatima, kwame, usman];
  const all           = [...investors, ...entrepreneurs];

  console.log(`👤 ${all.length} users created`);

  /* ════════════════════════════════════════════════
     MEETINGS  (past / upcoming / pending mix)
  ════════════════════════════════════════════════ */
  const meetings = await Meeting.insertMany([
    // ── Accepted upcoming ──
    { title: 'Seed Round Discussion — MedFlow AI', organizer: hania._id, participant: james._id, scheduledAt: d(2, 14, 0), duration: 60, status: 'accepted', roomId: roomId(), description: 'Deep dive into MedFlow AI diagnostics MVP, pilot results from 3 hospitals, and $500K seed ask.' },
    { title: 'PayBridge Series A Due Diligence', organizer: sarah._id, participant: kwame._id, scheduledAt: d(4, 10, 30), duration: 90, status: 'accepted', roomId: roomId(), description: 'Reviewing unit economics, churn, cross-border license status, and Series A terms.' },
    { title: 'GreenRoute — Al-Rashid Capital Meeting', organizer: carlos._id, participant: ahmed._id, scheduledAt: d(6, 15, 0), duration: 60, status: 'accepted', roomId: roomId(), description: 'Exploring $1.2M growth investment for LATAM EV fleet expansion into Colombia and Peru.' },
    { title: 'Madrasa.io — Impact Portfolio Review', organizer: priya._id, participant: fatima._id, scheduledAt: d(7, 11, 0), duration: 60, status: 'accepted', roomId: roomId(), description: 'Impact metrics, language learning outcomes, MENA expansion strategy discussion.' },
    { title: 'EdNext Product Demo', organizer: usman._id, participant: lena._id, scheduledAt: d(3, 16, 0), duration: 45, status: 'accepted', roomId: roomId(), description: 'Live walkthrough of cohort platform, student outcomes, and marketplace expansion roadmap.' },

    // ── Pending ──
    { title: 'MedFlow AI — Sarah Chen Intro Call', organizer: hania._id, participant: sarah._id, scheduledAt: d(9, 13, 0), duration: 30, status: 'pending', roomId: roomId(), description: 'Introductory call to explore AI/ML fit with Horizon Fund portfolio.' },
    { title: 'PayBridge — Ahmed Al-Rashid Meeting', organizer: kwame._id, participant: ahmed._id, scheduledAt: d(11, 10, 0), duration: 60, status: 'pending', roomId: roomId(), description: 'Exploring strategic investment from MENA family office for African market expansion.' },
    { title: 'GreenRoute — Priya Mehta ClimaTech Call', organizer: carlos._id, participant: priya._id, scheduledAt: d(14, 9, 30), duration: 45, status: 'pending', roomId: roomId(), description: 'EV fleet climate impact metrics and ESG reporting for Priya\'s impact fund.' },
    { title: 'EdNext — James Okafor Discovery Call', organizer: usman._id, participant: james._id, scheduledAt: d(10, 14, 0), duration: 30, status: 'pending', roomId: roomId(), description: 'First call — exploring fit with James\'s EdTech portfolio thesis.' },

    // ── Past / completed ──
    { title: 'MedFlow AI — Initial Pitch', organizer: hania._id, participant: james._id, scheduledAt: d(-10, 11, 0), duration: 60, status: 'completed', roomId: roomId(), description: 'First pitch meeting. James expressed strong interest; proceeding to due diligence.' },
    { title: 'PayBridge — Lena Hoffmann Intro', organizer: kwame._id, participant: lena._id, scheduledAt: d(-7, 15, 0), duration: 30, status: 'completed', roomId: roomId(), description: 'Introductory call. Good fit on vision but geography mismatch — referred to James.' },
    { title: 'Madrasa.io — Seed Closing Call', organizer: fatima._id, participant: priya._id, scheduledAt: d(-5, 10, 0), duration: 90, status: 'completed', roomId: roomId(), description: 'Final call before term sheet signing. Agreed on $750K seed at $4M pre-money.' },
    { title: 'GreenRoute — Term Sheet Review', organizer: ahmed._id, participant: carlos._id, scheduledAt: d(-3, 14, 0), duration: 60, status: 'completed', roomId: roomId(), description: 'Reviewed final term sheet. Carlos accepted; legal team engaged.' },
    { title: 'EdNext — Cohort Model Workshop', organizer: usman._id, participant: lena._id, scheduledAt: d(-14, 16, 0), duration: 120, status: 'completed', roomId: roomId(), description: 'Deep-dive session on cohort learning model, retention data, and pricing strategy.' },
    { title: 'Investor Network Sync', organizer: james._id, participant: sarah._id, scheduledAt: d(-2, 9, 0), duration: 30, status: 'completed', roomId: roomId(), description: 'Quarterly co-investor sync: sharing deal flow, portfolio updates.' },
  ]);

  console.log(`📅 ${meetings.length} meetings created`);

  /* ════════════════════════════════════════════════
     DOCUMENTS
  ════════════════════════════════════════════════ */
  const PDF = 'https://www.w3.org/WAI/WCAG21/Techniques/pdf/PDF1.pdf';

  const docs = await Document.insertMany([
    { title: 'MedFlow AI — Seed Round Pitch Deck', uploadedBy: hania._id, sharedWith: [james._id, sarah._id], fileUrl: PDF, fileType: 'application/pdf', fileSize: 3_200_000, category: 'pitch_deck', status: 'shared', version: 2, description: 'Full investor pitch deck: market size, problem, solution, traction (3 hospital pilots), team, and $500K seed ask at $3M pre-money valuation.' },
    { title: 'MedFlow AI × James Okafor — NDA', uploadedBy: hania._id, sharedWith: [james._id], fileUrl: PDF, fileType: 'application/pdf', fileSize: 420_000, category: 'nda', status: 'signed', description: 'Mutual NDA covering all proprietary information exchanged during due diligence.', signatures: [{ signedBy: james._id, signatureImage: 'data:image/png;base64,iVBORw0KGgo=', signedAt: d(-8) }] },
    { title: 'MedFlow AI — Financial Projections 2024–2027', uploadedBy: hania._id, sharedWith: [james._id], fileUrl: PDF, fileType: 'application/pdf', fileSize: 1_100_000, category: 'financial', status: 'shared', description: '3-year P&L, unit economics per hospital, CAC/LTV breakdown, and path to profitability.' },
    { title: 'PayBridge — Series A Investor Memo', uploadedBy: kwame._id, sharedWith: [sarah._id, ahmed._id], fileUrl: PDF, fileType: 'application/pdf', fileSize: 2_800_000, category: 'pitch_deck', status: 'shared', version: 1, description: 'Comprehensive memo covering $3.2M monthly GMV, 95K merchants, regulatory landscape across 6 African nations, and Series A terms.' },
    { title: 'PayBridge — Due Diligence Data Room Index', uploadedBy: kwame._id, sharedWith: [sarah._id], fileUrl: PDF, fileType: 'application/pdf', fileSize: 650_000, category: 'financial', status: 'shared', description: 'Index and access guide to PayBridge full data room including audited financials, cap table, and legal docs.' },
    { title: 'GreenRoute — Term Sheet (Draft v2)', uploadedBy: ahmed._id, sharedWith: [carlos._id], fileUrl: PDF, fileType: 'application/pdf', fileSize: 890_000, category: 'term_sheet', status: 'shared', description: 'Proposed $1.2M investment: $900K equity + $300K convertible note at 8% interest, 20% discount on next round.' },
    { title: 'GreenRoute — NDA (Signed)', uploadedBy: carlos._id, sharedWith: [ahmed._id], fileUrl: PDF, fileType: 'application/pdf', fileSize: 390_000, category: 'nda', status: 'signed', description: 'Executed NDA between GreenRoute S.A. de C.V. and Al-Rashid Capital.', signatures: [{ signedBy: ahmed._id, signatureImage: 'data:image/png;base64,iVBORw0KGgo=', signedAt: d(-4) }, { signedBy: carlos._id, signatureImage: 'data:image/png;base64,iVBORw0KGgo=', signedAt: d(-3) }] },
    { title: 'Madrasa.io — Seed Round Pitch Deck', uploadedBy: fatima._id, sharedWith: [priya._id, lena._id], fileUrl: PDF, fileType: 'application/pdf', fileSize: 4_100_000, category: 'pitch_deck', status: 'shared', version: 3, description: '55K learners, 4.8★ App Store, 12-country presence, AI personalization engine, and $1.5M Series A raise.' },
    { title: 'Madrasa.io — User Research Report (MENA)', uploadedBy: fatima._id, sharedWith: [priya._id], fileUrl: PDF, fileType: 'application/pdf', fileSize: 5_200_000, category: 'other', status: 'shared', description: 'In-depth research across UAE, Saudi, Egypt, Jordan, and Pakistan. 1,200 interviews, learner personas, and competitive landscape.' },
    { title: 'EdNext — Platform Demo Deck', uploadedBy: usman._id, sharedWith: [lena._id, james._id], fileUrl: PDF, fileType: 'application/pdf', fileSize: 2_400_000, category: 'pitch_deck', status: 'shared', version: 1, description: 'Cohort-based learning platform overview: 1,200 students, $180K ARR, 94% completion rate, and $350K seed ask.' },
  ]);

  console.log(`📄 ${docs.length} documents created`);

  /* ════════════════════════════════════════════════
     TRANSACTIONS
  ════════════════════════════════════════════════ */
  const txs = await Transaction.insertMany([
    // James
    { user: james._id, type: 'deposit',    amount: 500_000, status: 'completed', description: 'Q1 investment capital — Al-Rashid co-invest round' },
    { user: james._id, type: 'deposit',    amount: 250_000, status: 'completed', description: 'Personal capital top-up — deal pipeline Q2' },
    { user: james._id, type: 'transfer',   amount: 100_000, status: 'completed', recipient: hania._id, description: 'Tranche 1 of 5 — MedFlow AI seed investment' },
    { user: james._id, type: 'transfer',   amount: 50_000,  status: 'completed', recipient: usman._id, description: 'EdNext exploratory bridge — convertible note' },
    { user: james._id, type: 'withdrawal', amount: 20_000,  status: 'completed', description: 'Legal & due diligence fees — Q1' },

    // Sarah
    { user: sarah._id, type: 'deposit',    amount: 2_000_000, status: 'completed', description: 'Horizon Fund LP capital draw — Q2 deployment' },
    { user: sarah._id, type: 'transfer',   amount: 500_000,   status: 'completed', recipient: kwame._id, description: 'PayBridge Series A first close tranche' },
    { user: sarah._id, type: 'withdrawal', amount: 35_000,    status: 'completed', description: 'Fund administration & compliance fees' },

    // Ahmed
    { user: ahmed._id, type: 'deposit',    amount: 5_000_000, status: 'completed', description: 'Family office capital allocation — H1 2024' },
    { user: ahmed._id, type: 'transfer',   amount: 900_000,   status: 'completed', recipient: carlos._id, description: 'GreenRoute equity tranche — term sheet executed' },
    { user: ahmed._id, type: 'transfer',   amount: 300_000,   status: 'pending', recipient: carlos._id, description: 'GreenRoute convertible note — pending legal sign-off' },
    { user: ahmed._id, type: 'withdrawal', amount: 50_000,    status: 'completed', description: 'Escrow fees and wire charges' },

    // Priya
    { user: priya._id, type: 'deposit',    amount: 1_000_000, status: 'completed', description: 'Impact Fund IV — LP close proceeds' },
    { user: priya._id, type: 'transfer',   amount: 750_000,   status: 'completed', recipient: fatima._id, description: 'Madrasa.io seed round — signed & wired' },
    { user: priya._id, type: 'withdrawal', amount: 15_000,    status: 'completed', description: 'Due diligence and travel expenses' },

    // Entrepreneurs receiving
    { user: hania._id,  type: 'deposit',    amount: 100_000, status: 'completed', description: 'James Okafor — MedFlow AI seed tranche 1' },
    { user: hania._id,  type: 'withdrawal', amount: 8_000,   status: 'completed', description: 'Hospital pilot setup & equipment' },
    { user: carlos._id, type: 'deposit',    amount: 900_000, status: 'completed', description: 'Al-Rashid Capital — GreenRoute equity investment' },
    { user: carlos._id, type: 'withdrawal', amount: 120_000, status: 'completed', description: 'EV fleet acquisition — 15 vehicles Colombia' },
    { user: fatima._id, type: 'deposit',    amount: 750_000, status: 'completed', description: 'Priya Mehta / Impact Fund — Madrasa.io seed' },
    { user: fatima._id, type: 'withdrawal', amount: 45_000,  status: 'completed', description: 'Server infrastructure & AI model fine-tuning' },
    { user: kwame._id,  type: 'deposit',    amount: 500_000, status: 'completed', description: 'Sarah Chen / Horizon Fund — PayBridge Series A first close' },
    { user: kwame._id,  type: 'withdrawal', amount: 80_000,  status: 'completed', description: 'Regulatory licensing — Kenya & Tanzania' },
    { user: usman._id,  type: 'deposit',    amount: 50_000,  status: 'completed', description: 'James Okafor — EdNext bridge note' },
    { user: usman._id,  type: 'withdrawal', amount: 12_000,  status: 'completed', description: 'Platform infrastructure & content production' },
  ]);

  console.log(`💳 ${txs.length} transactions created`);

  /* ════════════════════════════════════════════════
     FEED POSTS
  ════════════════════════════════════════════════ */
  const posts = await Post.insertMany([

    /* ── Hania (MedFlow AI) ── */
    {
      author: hania._id,
      caption: `🏥 Big news: MedFlow AI just completed our 3rd hospital pilot in rural Punjab, Pakistan.\n\nResults so far:\n• 94% diagnostic accuracy (vs 78% manual)\n• 3.2x faster patient throughput\n• Zero missed critical diagnoses in 6 months\n\nWe are raising a $500K seed round to scale to 15 hospitals by Q3. If you're an investor in HealthTech, I'd love to connect. DM me or schedule a call on Nexus.`,
      type: 'seeking',
      amountNeeded: 500_000,
      createdAt: d(-1, 9),
    },
    {
      author: hania._id,
      caption: `📊 MedFlow AI Update — Month 8\n\nWe've now served 1,847 patients across our 3 pilot hospitals. Here's what we learned:\n\n→ Rural doctors trust the AI when it explains its reasoning (not just gives a result)\n→ Voice input in Urdu/Punjabi increased adoption by 3x\n→ Offline-first architecture is non-negotiable in rural settings\n\nBuilding in public. Ask me anything.`,
      type: 'update',
      createdAt: d(-5, 11),
    },
    {
      author: hania._id,
      caption: `🎉 Milestone: MedFlow AI received approval from Pakistan's DRAP (Drug Regulatory Authority) for our diagnostic software classification.\n\nThis was 14 months in the making. One more barrier crossed. 🚀`,
      type: 'milestone',
      createdAt: d(-12, 10),
    },

    /* ── Carlos (GreenRoute) ── */
    {
      author: carlos._id,
      caption: `🚚⚡ GreenRoute hit 12,000 deliveries in a single month — entirely on our EV fleet.\n\nThat's 12,000 deliveries with ZERO diesel. In Mexico City alone we prevented an estimated 18 tons of CO₂.\n\nWe are raising $1.2M to expand our fleet into Colombia and Peru. Investors who care about sustainability + great unit economics: let's talk.`,
      type: 'seeking',
      amountNeeded: 1_200_000,
      createdAt: d(-2, 14),
    },
    {
      author: carlos._id,
      caption: `Interesting data from our last quarter:\n\nOur EV delivery cost is 38% lower than traditional courier services in CDMX. Not because we're subsidizing it — because electric vehicles simply have lower operating costs.\n\nThe math works. The planet wins. Clients are happy.\n\nThis is what sustainable business actually looks like.`,
      type: 'update',
      createdAt: d(-8, 10),
    },

    /* ── Fatima (Madrasa.io) ── */
    {
      author: fatima._id,
      caption: `📱 55,000 Arabic learners. 12 countries. 4.8 stars on the App Store.\n\nMadrasa.io started as a side project 18 months ago because I couldn't find a good app to teach my daughter Arabic. Today it's the fastest-growing Arabic learning platform in the world.\n\nNow we're raising our Series A — $1.5M to expand our AI curriculum engine and launch a B2B product for schools and corporations.\n\nInvestors: the Arabic learning market is $2.3B and barely digitized. Let's talk.`,
      type: 'seeking',
      amountNeeded: 1_500_000,
      createdAt: d(-3, 9),
    },
    {
      author: fatima._id,
      caption: `🏆 We just crossed 55K active learners on Madrasa.io — completely organic, no paid ads.\n\nThe secret? We actually focus on outcomes. Our curriculum adapts every 48 hours based on what each learner struggles with. Average learner goes from zero to conversational in 6 months.\n\nCompare that to the 2% completion rate on most language apps. We're at 71%.`,
      type: 'milestone',
      createdAt: d(-9, 15),
    },
    {
      author: fatima._id,
      caption: `Behind the scenes: How we built our AI Arabic tutoring engine.\n\nMost language apps use spaced repetition (Duolingo model). We use a completely different approach — conversational flow modeling based on Arabic dialectal variation.\n\nEgyptian Arabic is different from Gulf Arabic is different from Levantine. Our model accounts for this and adapts to where the learner wants to use the language.\n\nHappy to share a technical deep-dive with any interested investors or engineers.`,
      type: 'update',
      createdAt: d(-16, 12),
    },

    /* ── Kwame (PayBridge) ── */
    {
      author: kwame._id,
      caption: `💸 PayBridge processed $3.2M in cross-border transactions this month. That's 47% MoM growth.\n\nAfrica's payment infrastructure is broken. Sending money from Ghana to Nigeria costs 8-12% in fees with 3-5 day settlement. We do it in 4 hours for 1.8%.\n\nSeries A is open. $3M round. We have $500K committed from Horizon Fund. Room for 2-3 more investors who understand Africa's digital economy.`,
      type: 'seeking',
      amountNeeded: 3_000_000,
      createdAt: d(-1, 16),
    },
    {
      author: kwame._id,
      caption: `Just received our 6th country payment processing license — Tanzania.\n\nLicensed now in: Ghana, Nigeria, Kenya, Uganda, Rwanda, Tanzania.\n\nThe regulatory work is slow and expensive but it's our moat. No competitor has more than 3 of these licenses. Each one took 9-18 months.`,
      type: 'milestone',
      createdAt: d(-6, 11),
    },
    {
      author: kwame._id,
      caption: `Merchant story: Amara sells handmade kente cloth from Kumasi, Ghana to buyers in London and Toronto.\n\nBefore PayBridge, she used Western Union. Each transfer took 5 days and cost $40+ in fees. She was losing customers who didn't want to wait.\n\nWith PayBridge: 4 hours, $3 flat fee. Her sales doubled in 3 months.\n\nThis is why we do what we do.`,
      type: 'update',
      createdAt: d(-13, 14),
    },

    /* ── Usman (EdNext) ── */
    {
      author: usman._id,
      caption: `EdNext hit 1,200 paid students this month 🎉\n\n$180K ARR. 94% course completion. Students in 8 countries.\n\nWe're building the live cohort learning experience that async video courses can't replicate. Small batches, real instructors, peer accountability.\n\nRaising $350K seed to hire 3 engineers and expand our instructor network. Drop a message if interested.`,
      type: 'seeking',
      amountNeeded: 350_000,
      createdAt: d(-2, 10),
    },
    {
      author: usman._id,
      caption: `The online education industry has a dirty secret: 96% of students who enroll in async courses never finish them.\n\nEdNext's completion rate: 94%.\n\nWhy? Because learning is social. Our cohorts run for 6 weeks, max 25 students, with 3 live sessions per week. You can't ghost your cohort.\n\nAsync video is convenient. Live cohorts are transformative.`,
      type: 'update',
      createdAt: d(-11, 9),
    },

    /* ── Investor posts (insights, portfolio updates) ── */
    {
      author: james._id,
      caption: `What I look for when an entrepreneur pitches me at seed stage:\n\n1. Do they understand their customer better than anyone else?\n2. Is the market real, or are they creating it?\n3. Can they recruit? The first 10 hires define the company.\n4. How do they respond when I push back on their assumptions?\n\nI don't need a perfect deck. I need to believe you'll figure it out.`,
      type: 'update',
      createdAt: d(-4, 10),
    },
    {
      author: sarah._id,
      caption: `Horizon Fund Portfolio Update — Q2 2024\n\nExcited to share that three of our portfolio companies crossed major milestones this quarter:\n\n• PayBridge: Licensed in 6 African nations, $3.2M monthly GMV\n• One portfolio SaaS hit $1M ARR\n• First healthcare AI company in portfolio received regulatory approval\n\nAfrica + South Asia are where the next decade of growth is happening. We're doubling down.`,
      type: 'update',
      createdAt: d(-7, 14),
    },
    {
      author: priya._id,
      caption: `Impact investing isn't charity. It's finding the most undervalued markets in the world.\n\nMadrasa.io serves a $2.3B Arabic learning market that Silicon Valley completely ignores.\nMedFlow AI addresses healthcare deserts that affect 1.2 billion people.\n\nThe best returns of the next decade will come from investors willing to go where others aren't looking.`,
      type: 'update',
      createdAt: d(-10, 11),
    },
    {
      author: lena._id,
      caption: `Thesis update: Why I'm now paying close attention to EdTech in South Asia and MENA.\n\n• Massive young population (60% under 30)\n• Mobile-first learners who skipped desktop entirely\n• English + local language bilingual instruction as moat\n• Creator economy + EdTech crossover is happening\n\nIf you're building in this space, I want to hear from you.`,
      type: 'update',
      createdAt: d(-15, 9),
    },
    {
      author: ahmed._id,
      caption: `Al-Rashid Capital is actively looking to deploy $10M across 6-8 companies in MENA and South Asia over the next 12 months.\n\nFocus areas:\n• Logistics and last-mile delivery\n• E-commerce enablement\n• B2B SaaS with regional moats\n• Fintech infrastructure\n\nTicket size: $500K–$3M. We move fast and stay involved. If you're raising, reach out.`,
      type: 'update',
      createdAt: d(-18, 10),
    },
  ]);

  console.log(`📝 ${posts.length} feed posts created`);

  /* ════════════════════════════════════════════════
     SEED COMMENTS on posts
  ════════════════════════════════════════════════ */
  // Add comments directly via Post.findByIdAndUpdate for realistic interactions
  await Post.findByIdAndUpdate(posts[0]._id, { $push: { comments: { $each: [
    { author: james._id,  text: 'Impressive pilot results, Hania. The 94% accuracy number is what stands out to me. How does it perform on edge cases — rare conditions in rural populations?', createdAt: d(-1, 10) },
    { author: sarah._id,  text: 'This is exactly the kind of HealthTech I have been looking for. The regulatory pathway in Pakistan is underrated as a moat. Sending you a meeting request.', createdAt: d(-1, 11) },
    { author: priya._id,  text: 'The offline-first approach is smart. Most HealthTech startups ignore infrastructure realities in emerging markets. Well done.', createdAt: d(-1, 14) },
  ]}}});

  await Post.findByIdAndUpdate(posts[3]._id, { $push: { comments: { $each: [
    { author: ahmed._id,  text: 'GreenRoute is exactly what LATAM logistics needs. The CO₂ numbers are compelling for our ESG reporting requirements. Let\'s talk expansion into the Gulf.', createdAt: d(-2, 15) },
    { author: priya._id,  text: '18 tons of CO₂ prevented in a month is significant at your stage. What does this look like at 10x scale?', createdAt: d(-2, 16) },
    { author: lena._id,   text: 'The 38% cost advantage is the real story here. Sustainability that\'s also cheaper wins every time. Love this.', createdAt: d(-1, 9) },
  ]}}});

  await Post.findByIdAndUpdate(posts[5]._id, { $push: { comments: { $each: [
    { author: priya._id,  text: 'The B2B angle for Madrasa is interesting — corporate Arabic training is a massive underserved market in the Gulf. Have you piloted with any companies yet?', createdAt: d(-3, 10) },
    { author: lena._id,   text: '55K learners organically is a very strong signal. What channels are driving growth?', createdAt: d(-3, 12) },
    { author: james._id,  text: 'The Arabic learning market is one I have been watching. Fatima let\'s find time this week.', createdAt: d(-2, 9) },
  ]}}});

  await Post.findByIdAndUpdate(posts[8]._id, { $push: { comments: { $each: [
    { author: sarah._id,  text: 'The 47% MoM growth at $3.2M GMV is exceptional. The license moat is real — most investors underestimate how hard those are to get. Excited to be part of your round.', createdAt: d(-1, 17) },
    { author: james._id,  text: 'PayBridge is doing what M-Pesa should have done regionally 10 years ago. The settlement time improvement alone is worth the switch for merchants.', createdAt: d(-1, 18) },
  ]}}});

  await Post.findByIdAndUpdate(posts[11]._id, { $push: { comments: { $each: [
    { author: lena._id,  text: '94% completion vs industry 2-4% is extraordinary. How do you handle students who fall behind? Is there a make-up mechanism?', createdAt: d(-2, 11) },
    { author: james._id, text: 'The cohort model reminds me of what Lambda School tried to build but with better unit economics. Keen to chat this week, Usman.', createdAt: d(-2, 14) },
  ]}}});

  /* ── Likes ── */
  await Post.findByIdAndUpdate(posts[0]._id,  { likes: [james._id, sarah._id, priya._id, lena._id, ahmed._id] });
  await Post.findByIdAndUpdate(posts[3]._id,  { likes: [ahmed._id, priya._id, lena._id, james._id] });
  await Post.findByIdAndUpdate(posts[5]._id,  { likes: [priya._id, lena._id, james._id, sarah._id, kwame._id] });
  await Post.findByIdAndUpdate(posts[8]._id,  { likes: [sarah._id, james._id, ahmed._id, priya._id] });
  await Post.findByIdAndUpdate(posts[11]._id, { likes: [lena._id, james._id, sarah._id] });
  await Post.findByIdAndUpdate(posts[13]._id, { likes: [hania._id, carlos._id, fatima._id, kwame._id, usman._id] });
  await Post.findByIdAndUpdate(posts[14]._id, { likes: [kwame._id, usman._id, hania._id] });

  console.log('💬 Comments and likes added');

  /* ════════════════════════════════════════════════
     SUMMARY
  ════════════════════════════════════════════════ */
  console.log(`
╔════════════════════════════════════════════════╗
║          ✅  NEXUS SEED COMPLETE               ║
╠════════════════════════════════════════════════╣
║  👤 Users        ${String(all.length).padEnd(29)}║
║  📅 Meetings     ${String(meetings.length).padEnd(29)}║
║  📄 Documents    ${String(docs.length).padEnd(29)}║
║  💳 Transactions ${String(txs.length).padEnd(28)}║
║  📝 Feed Posts   ${String(posts.length).padEnd(29)}║
╠════════════════════════════════════════════════╣
║  🔑 Password for ALL accounts: password123     ║
╠════════════════════════════════════════════════╣
║  INVESTORS                                     ║
║  james@nexus.demo   — Angel, Lagos             ║
║  sarah@nexus.demo   — VC Partner, SF           ║
║  ahmed@nexus.demo   — Family Office, Dubai     ║
║  priya@nexus.demo   — Impact Investor, Mumbai  ║
║  lena@nexus.demo    — VC Partner, Berlin       ║
╠════════════════════════════════════════════════╣
║  ENTREPRENEURS                                 ║
║  hania@nexus.demo   — MedFlow AI, Lahore       ║
║  carlos@nexus.demo  — GreenRoute, Mexico City  ║
║  fatima@nexus.demo  — Madrasa.io, Riyadh       ║
║  kwame@nexus.demo   — PayBridge, Accra         ║
║  usman@nexus.demo   — EdNext, Karachi          ║
╚════════════════════════════════════════════════╝
`);

  await mongoose.disconnect();
};

seed().catch(err => { console.error('❌ Seed failed:', err); process.exit(1); });
