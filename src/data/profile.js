// Single source of truth for every word on the site.
// Content is taken from Pratham_Gangola_CV_2026.pdf — edit here, not in components.

export const YEAR = new Date().getFullYear()

export const profile = {
  name: 'Pratham Singh Gangola',
  shortName: 'Pratham Gangola',
  initials: 'PG',
  role: 'Software Engineer',
  location: 'Noida, India',
  timezone: 'Asia/Kolkata',
  email: 'prathamgangola121@gmail.com',
  // The CV links LinkedIn without printing the URL — replace with the real profile URL.
  linkedin: 'https://www.linkedin.com/',
  available: true,
  headline: ['Engineering', 'enterprise systems', 'that quietly', 'just work.'],
  intro:
    'Specialist at HCLTech, building license management, AI-assisted dashboards and access control for an enterprise cybersecurity platform. Before that, three years at Newgen shipping credit-scoring and onboarding systems for banks.',
  about: [
    'I work where business rules meet code — the scoring logic that decides a loan, the license check that decides who gets in, the dashboard permission that decides what someone sees.',
    'My comfort zone is full-stack delivery: Java, JavaScript and SQL on the ground, MongoDB and an AI chatbot on the current platform. I own features end-to-end, from requirement analysis through UAT, SIT and production — and I write the documentation so the next person doesn’t have to guess.',
  ],
  stats: [
    { value: '3+', label: 'Years shipping production software' },
    { value: '8.92', label: 'CGPA, B.Tech — DIT University' },
    { value: '2×', label: 'Microsoft Azure certifications' },
    { value: 'Top 3', label: 'Rank in B.Tech, three years running' },
  ],
}

export const capabilities = [
  'Java', 'JavaScript', 'SQL', 'MongoDB', 'Stored Procedures', 'Query Tuning',
  'AI Chatbots', 'Dashboard Builders', 'RBAC', 'License Systems', 'Credit Scoring',
  'Newgen Platform', 'Go', 'React', 'Azure',
]

export const experience = [
  {
    company: 'HCLTech',
    role: 'Specialist',
    period: 'Oct 2025 — Present',
    location: 'Noida, Uttar Pradesh',
    summary:
      'Building core platform capabilities for an enterprise cybersecurity management product.',
    points: [
      'Designed unique license-key generation for client-specific product licensing.',
      'Enforced license expiry, active status and maximum-user limits per client.',
      'Built an AI chatbot embedded in the dashboard builder to guide dashboard creation.',
      'Shipped multiple dynamic dashboard-builder features — widgets, personas, user-specific views.',
      'Managed MongoDB data correction and consistency for newly released features.',
    ],
  },
  {
    company: 'Newgen Software',
    role: 'Application Engineer',
    period: 'Jan 2023 — Sep 2025',
    location: 'Noida, Uttar Pradesh',
    summary:
      'Full-stack delivery on Newgen’s low-code platform for banking and lending clients.',
    points: [
      'Redesigned existing forms into streamlined, user-friendly workflows.',
      'Implemented and tested JavaScript validation rules to protect data integrity.',
      'Built with Java, JavaScript and SQL — complex stored procedures, transformation scripts, query tuning.',
      'Took features from requirement analysis through UAT, SIT and production deployment.',
      'Documented every change for long-term maintainability and team knowledge sharing.',
    ],
  },
]

export const projects = [
  {
    id: '01',
    title: 'Enterprise Cybersecurity Management Platform',
    org: 'HCLTech',
    period: '2025 — Now',
    tags: ['Licensing', 'AI Chatbot', 'RBAC', 'MongoDB'],
    lede: 'License management, an AI-assisted dashboard builder and role-aware access control.',
    points: [
      'License system with unique key generation for client-specific access and entitlement control.',
      'Validation logic enforcing expiry duration, active status and maximum users per licensed client.',
      'AI-powered chatbot that assists users inside the dashboard builder.',
      'Customisable dashboards, widgets, personas and user-specific views.',
      'Role-based and user/agent-based dashboard access — users see only what they own, are assigned, or are permitted.',
      'Persona and widget descriptions for richer context and clearer configuration.',
      'Client-specific personas designed from API docs, business requirements and customer use cases.',
    ],
  },
  {
    id: '02',
    title: 'COE 2.0',
    org: 'Newgen Software',
    period: '2024 — 2025',
    tags: ['Lending', 'Scoring', 'SQL'],
    lede: 'A dynamic loan-scoring engine and straight-through processing rules.',
    points: [
      'Dynamic scoring module that re-weights output on bureau score — and reallocates when the score is zero.',
      'New banking-history fields feeding an enhanced credit-scoring model.',
      'Optimised templates auto-dispatched at initiation, submission and other key stages.',
      'Standardised STLA (Straight Through Loan Application) classification on credit score, amount, adverse checks and deviations.',
      'Faster access and review of documents submitted during the application.',
    ],
  },
  {
    id: '03',
    title: 'Global Customer Onboarding Portal',
    org: 'Newgen Software',
    period: '2024',
    tags: ['Portal', 'Java', 'JavaScript', 'SQL'],
    lede: 'A custom portal widget with a secure pipeline into the bank’s back office.',
    points: [
      'Designed and built a custom widget to the client’s exact portal requirements.',
      'Portal and back-office validation in JavaScript and Java.',
      'SQL pipeline capturing portal input and transferring it securely to back-office staff.',
    ],
  },
  {
    id: '04',
    title: 'Copy Data',
    org: 'Newgen Software',
    period: '2023 — 2024',
    tags: ['Onboarding', 'UX'],
    lede: 'Pre-populating applications for repeat customers — no more re-typing.',
    points: [
      'Eliminated redundant data entry for existing customers.',
      'Pre-populated new applications, cutting processing time for repeat customers.',
      'A faster, friendlier experience for bank staff and applicants alike.',
    ],
  },
  {
    id: '05',
    title: 'Credit Scoring Module',
    org: 'Newgen Software',
    period: '2023',
    tags: ['Risk', 'Algorithms'],
    lede: 'Weighting creditworthiness by loan type and grading applicant risk.',
    points: [
      'Identified key creditworthiness factors — age, education, income — weighted by loan type.',
      'Algorithms analysing historical data to predict risk and grade applicants.',
      'Built to scale with growing application volume while staying simple for staff.',
    ],
  },
  {
    id: '06',
    title: 'Ticket Booking CLI',
    org: 'Personal',
    period: '2025',
    tags: ['Go', 'Concurrency'],
    lede: 'A small Go application to learn the language from first principles.',
    points: [
      'Loops, conditionals, slices, maps and user input via Scan.',
      'Go’s concurrency model with WaitGroup; time.Sleep to simulate delays.',
      'Formatted I/O with the fmt package.',
    ],
  },
]

export const recognition = [
  { year: 'Award', title: 'Pinnacle Performance Award', org: 'Newgen Software', note: 'For dedication and effective issue management.' },
  { year: '2021—23', title: '2nd Rank, B.Tech — two consecutive years', org: 'DIT University', note: 'Academic distinction awards totalling ₹15,000.' },
  { year: '2020—21', title: '3rd Rank, B.Tech', org: 'DIT University', note: 'Academic distinction with a ₹10,000 award.' },
  { year: '2022—23', title: 'Placement Activities Appreciation', org: 'DIT University', note: 'For helping fellow students reach their career goals.' },
  { year: 'Cert.', title: 'Microsoft Certified: Azure Fundamentals', org: 'Microsoft', note: 'AZ-900' },
  { year: 'Cert.', title: 'Microsoft Certified: Azure AI Fundamentals', org: 'Microsoft', note: 'AI-900' },
]

export const education = {
  school: 'DIT University',
  degree: 'Bachelor of Technology',
  place: 'Dehradun, Uttarakhand',
  score: '8.92 CGPA',
}
