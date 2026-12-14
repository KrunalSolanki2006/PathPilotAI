const makeInsetShadow = (rgb) =>
  `inset 0 -32px 34px -14px rgba(${rgb}, 0.11), inset 0 -10px 16px -6px rgba(${rgb}, 0.06), 0 8px 20px -10px rgba(${rgb}, 0.07)`;

export const DOMAIN_THEMES = {
  'core computer science': {
    cardBg: 'bg-white border-indigo-200/90 hover:border-indigo-400',
    boxShadow: makeInsetShadow('79, 70, 229'),
    iconBox: 'bg-indigo-600/12 text-indigo-700',
    accentText: 'text-indigo-700',
    badgeBg: 'bg-indigo-100/90 text-indigo-800 border-indigo-200',
  },
  'programming languages': {
    cardBg: 'bg-white border-blue-200/90 hover:border-[#2555E8]',
    boxShadow: makeInsetShadow('37, 85, 232'),
    iconBox: 'bg-[#2555E8]/12 text-[#2555E8]',
    accentText: 'text-[#2555E8]',
    badgeBg: 'bg-blue-100/90 text-[#1E40AF] border-blue-200',
  },
  'web development': {
    cardBg: 'bg-white border-sky-200/90 hover:border-sky-400',
    boxShadow: makeInsetShadow('2, 132, 199'),
    iconBox: 'bg-sky-600/12 text-sky-700',
    accentText: 'text-sky-700',
    badgeBg: 'bg-sky-100/90 text-sky-800 border-sky-200',
  },
  'ai and machine learning': {
    cardBg: 'bg-white border-violet-200/90 hover:border-violet-400',
    boxShadow: makeInsetShadow('124, 58, 237'),
    iconBox: 'bg-violet-600/12 text-violet-700',
    accentText: 'text-violet-700',
    badgeBg: 'bg-violet-100/90 text-violet-800 border-violet-200',
  },
  'qa engineering': {
    cardBg: 'bg-white border-emerald-200/90 hover:border-emerald-400',
    boxShadow: makeInsetShadow('5, 150, 105'),
    iconBox: 'bg-emerald-600/12 text-emerald-700',
    accentText: 'text-emerald-700',
    badgeBg: 'bg-emerald-100/90 text-emerald-800 border-emerald-200',
  },
  'cloud and devops': {
    cardBg: 'bg-white border-amber-200/90 hover:border-amber-400',
    boxShadow: makeInsetShadow('217, 119, 6'),
    iconBox: 'bg-amber-500/15 text-amber-800',
    accentText: 'text-amber-800',
    badgeBg: 'bg-amber-100/90 text-amber-900 border-amber-200',
  },
  'networking and cybersecurity': {
    cardBg: 'bg-white border-rose-200/90 hover:border-rose-400',
    boxShadow: makeInsetShadow('225, 29, 72'),
    iconBox: 'bg-rose-600/12 text-rose-700',
    accentText: 'text-rose-700',
    badgeBg: 'bg-rose-100/90 text-rose-800 border-rose-200',
  },
  'app development and aptitude': {
    cardBg: 'bg-white border-teal-200/90 hover:border-teal-400',
    boxShadow: makeInsetShadow('13, 148, 136'),
    iconBox: 'bg-teal-600/12 text-teal-700',
    accentText: 'text-teal-700',
    badgeBg: 'bg-teal-100/90 text-teal-800 border-teal-200',
  },
};

const SUBJECT_PALETTE = [
  {
    cardBg: 'bg-white border-blue-200/90 hover:border-[#2555E8]',
    boxShadow: makeInsetShadow('37, 85, 232'),
    accentText: 'text-[#2555E8]',
  },
  {
    cardBg: 'bg-white border-violet-200/90 hover:border-violet-400',
    boxShadow: makeInsetShadow('124, 58, 237'),
    accentText: 'text-violet-700',
  },
  {
    cardBg: 'bg-white border-emerald-200/90 hover:border-emerald-400',
    boxShadow: makeInsetShadow('5, 150, 105'),
    accentText: 'text-emerald-700',
  },
  {
    cardBg: 'bg-white border-amber-200/90 hover:border-amber-400',
    boxShadow: makeInsetShadow('217, 119, 6'),
    accentText: 'text-amber-800',
  },
  {
    cardBg: 'bg-white border-sky-200/90 hover:border-sky-400',
    boxShadow: makeInsetShadow('2, 132, 199'),
    accentText: 'text-sky-700',
  },
  {
    cardBg: 'bg-white border-rose-200/90 hover:border-rose-400',
    boxShadow: makeInsetShadow('225, 29, 72'),
    accentText: 'text-rose-700',
  },
  {
    cardBg: 'bg-white border-indigo-200/90 hover:border-indigo-400',
    boxShadow: makeInsetShadow('79, 70, 229'),
    accentText: 'text-indigo-700',
  },
  {
    cardBg: 'bg-white border-teal-200/90 hover:border-teal-400',
    boxShadow: makeInsetShadow('13, 148, 136'),
    accentText: 'text-teal-700',
  },
  {
    cardBg: 'bg-white border-cyan-200/90 hover:border-cyan-400',
    boxShadow: makeInsetShadow('8, 145, 178'),
    accentText: 'text-cyan-700',
  },
];

export function getDomainTheme(domainName = '') {
  const key = String(domainName).trim().toLowerCase();
  if (DOMAIN_THEMES[key]) return DOMAIN_THEMES[key];

  // Fallback fuzzy match
  const matched = Object.keys(DOMAIN_THEMES).find(
    (k) => key.includes(k) || k.includes(key)
  );
  return matched ? DOMAIN_THEMES[matched] : DOMAIN_THEMES['programming languages'];
}

export function getSubjectTheme(subjectName = '', index = 0) {
  return SUBJECT_PALETTE[index % SUBJECT_PALETTE.length];
}
