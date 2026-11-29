export const profile = {
  name: 'Clevin M Wilson',
  // The hero sets these as two lines, each scaled to fill the column, so
  // keep the character counts close or one line renders noticeably smaller.
  first: 'CLEVIN M',
  last: 'WILSON',
  role: 'Full Stack Developer / AI Engineer',
  tagline: ['I build web products and', 'the AI systems behind them.'],
  summary:
    'Full Stack Developer and AI Engineer with 3+ years of experience building scalable web applications and production-grade AI solutions. Experienced in React, Angular, Next.js, Node.js, Python and FastAPI, with expertise in Generative AI, RAG systems, prompt engineering, document intelligence and cloud-based application development.',
  location: 'Bangalore, Karnataka',
  timezone: 'IST',
  email: 'clevinmwilson@gmail.com',
  phones: ['+91 94002 51580', '+91 89210 70393'],
  resume: 'pdf/clevin_m_wilson_resume.pdf',
  socials: [
    { label: 'GitHub', href: 'https://github.com/clevinwilson' },
    { label: 'LinkedIn', href: 'https://in.linkedin.com/in/clevin-m-wilson-9800b51a9' },
    { label: 'Instagram', href: 'https://www.instagram.com/clevinmw' },
    { label: 'Twitter', href: 'https://twitter.com/ClevinMWilson' },
  ],
  stats: [
    { value: 3, suffix: '+', label: 'Years building' },
    { value: 16, suffix: '+', label: 'Projects shipped' },
    { value: 95, suffix: '%', label: 'RAG retrieval accuracy' },
    { value: 20, suffix: '+', label: 'REST APIs delivered' },
  ],
  education: [
    {
      degree: 'Master of Computer Application',
      school: 'Visvesvaraya Technological University',
      period: 'Aug 2020 — 2022',
    },
    {
      degree: 'Bachelor of Computer Application',
      school: 'Shree Devi College',
      period: 'Apr 2017 — 2020',
    },
  ],
};

export const CONTACT_ENDPOINT =
  'https://script.google.com/macros/s/AKfycbyfK38_K6NhzAt3OohX7WQZkPKQo2mVnpCkOqXdz9nbDV19aXsJDW_fxn0zooHtYd5g9g/exec';

export const VIDEO = {
  youtubeId: 'UDNUJCpXRDc',
  // Drop a file at public/video/intro.mp4 and set this to 'video/intro.mp4'
  // to serve it yourself instead of embedding YouTube.
  selfHosted: null,
  title: 'Project walkthrough',
};
