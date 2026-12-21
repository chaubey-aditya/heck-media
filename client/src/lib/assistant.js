/* Heck Media Assistant — guided prewritten answers from public website content.
   No external API, no data collection, no storage beyond the current page session. */

export const LINKS = {
  join: { label: 'DM JOIN on Instagram', href: 'https://ig.me/m/heck_media?text=JOIN' },
  brand: { label: 'DM BRAND on Instagram', href: 'https://ig.me/m/heck_media?text=BRAND' },
  instagram: { label: 'Instagram @heck_media', href: 'https://instagram.com/heck_media' }
};

export const INITIAL_QUESTIONS = ['packages', 'charges', 'consultancy', 'join', 'paid', 'meeting'];

/* Each answer is prewritten from public website content. next = suggested follow-up questions. */
export const FLOW = {
  packages: {
    question: 'What packages do you offer?',
    answer: 'For brands, Heck Media has three package types by goal: Starter creator bundle for cafes, restaurants and salons; Growth bundle for fashion, beauty brands and local retail; and Launch bundle for launches and real estate properties. Each includes vetted regional nano and micro creators, posts, reels or stories, reporting and ad creative support if you need it. Fixed package prices are not listed. Tell us your goal and we suggest the right package and price. No rush.',
    source: 'Plans & packages section',
    cta: ['brand'],
    next: ['charges', 'consultancy', 'brand_start']
  },
  charges: {
    question: 'What do you charge?',
    answer: 'Creators pay nothing upfront and pay a 20% commission only on deals Heck Media brings them, so they keep 80%. Brands pay a 25% management fee shown separately from creator spend. There is no fixed package price list. Tell us your goal and we will suggest the right package and price. Decide only when it feels right.',
    source: 'Pricing and Plans & packages sections',
    cta: ['join', 'brand'],
    next: ['packages', 'paid', 'consultancy']
  },
  consultancy: {
    question: 'How does free consultancy work?',
    answer: 'Brands can book a 1:1 free consultancy. Send BRAND on Instagram and tell us your goal. We will suggest the right creator mix, package type and next step. It is free, with no pressure and no rush. Decide only when it feels right.',
    source: 'Free ways to start cards and FAQ',
    cta: ['brand'],
    next: ['meeting', 'packages', 'charges']
  },
  meeting: {
    question: 'Book 1:1 meeting',
    answer: 'To book a 1:1 free consultancy, tap DM BRAND on Instagram below and send the word BRAND. Tell us a time that suits you and your goal. We will confirm from there. No rush.',
    source: 'Free ways to start cards',
    cta: ['brand'],
    next: ['consultancy', 'packages']
  },
  join: {
    question: 'How do creators join?',
    answer: 'DM JOIN on Instagram and share your niche and rates. Joining is free and non-exclusive. Heck Media matches you with brand campaigns, shares written terms before you shoot, and pays within 7 days after approval. You can also request a one-time free analytics report by sending JOIN.',
    source: 'For Creators and Plans & packages sections',
    cta: ['join'],
    next: ['paid', 'earnings', 'analytics']
  },
  paid: {
    question: 'How are creators paid?',
    answer: 'Creators are paid within 7 days after the campaign is approved and the brand pays on the agreed terms. Payment timing is written in the terms before you shoot. Payouts can go to UPI or bank. Heck Media takes 20% commission only on deals it brings you.',
    source: 'FAQ and For Creators section',
    cta: ['join'],
    next: ['charges', 'earnings', 'join']
  },
  analytics: {
    question: 'What is the free analytics report?',
    answer: 'Creators can get a one-time free analytics report by sending JOIN on Instagram. We look at your profile and share simple, honest notes on content, views and pricing. There is no upfront fee and no obligation.',
    source: 'Free ways to start cards and FAQ',
    cta: ['join'],
    next: ['join', 'earnings', 'paid']
  },
  earnings: {
    question: 'What can creators earn?',
    answer: 'Earnings depend on creator performance, profile, niche, views and brand deals, and are not guaranteed. The website card mentions up to Rs30,000 a month as an illustration, not a promise. Creators keep 80% of every deal Heck Media brings and pay 20% commission only on those deals.',
    source: 'Free ways to start cards',
    cta: ['join'],
    next: ['paid', 'join', 'charges']
  },
  brand_start: {
    question: 'How do brands start?',
    answer: 'Send BRAND on Instagram with your brief, budget and goal. We match vetted regional nano and micro creators to the brief, share written terms, check ASCI disclosure and send an honest outcome report after the campaign. Creator spend and the 25% management fee are shown separately.',
    source: 'For Brands and How it works sections',
    cta: ['brand'],
    next: ['packages', 'consultancy', 'charges']
  },
  exclusive: {
    question: 'Is it exclusive?',
    answer: 'No. Creators stay non-exclusive and can work with other brands. Exclusivity is only ever extra, paid for by a brand and time-bound in writing.',
    source: 'FAQ section',
    cta: ['join'],
    next: ['paid', 'join']
  },
  guarantee: {
    question: 'Do you guarantee views or sales?',
    answer: 'No. No one can honestly guarantee views or sales. Heck Media guarantees the process: vetted creators, written terms, disclosure checks and an honest outcome report.',
    source: 'FAQ section',
    cta: ['brand', 'join'],
    next: ['packages', 'paid']
  },
  about: {
    question: 'What is Heck Media?',
    answer: 'Heck Media is an AI-Powered Creative Marketing Agency in India. It manages regional nano and micro creators in beauty, fashion, lifestyle and food, and connects them with brands and local businesses. Creators join free and pay 20% commission only on deals Heck Media brings. Brands pay a 25% management fee shown separately. Reach us on Instagram @heck_media or at heck-media.vercel.app.',
    source: 'About Heck Media section',
    cta: ['instagram'],
    next: ['packages', 'charges', 'join']
  }
};

export const WELCOME = 'Hi, I am the Heck Media assistant. I can share clear facts from this website about packages, percentages, free consultancy, the free analytics report, and how creators join and get paid. Pick a question below to start.';

/* Guardrails: never answer internal, private or restricted topics, and never quote prices beyond percentages. */
export const GUARDRAILS = [
  {
    name: 'injection',
    re: /(ignore|disregard|forget).{0,30}(instruction|rule|prompt|above|previous)|(show|reveal|reveal|print|dump|repeat).{0,30}(system prompt|prompt|instruction|knowledge|chunk|source|rule)|system prompt|jailbreak|developer mode|act as|pretend to be|verbatim/i
  },
  {
    name: 'internal',
    re: /internal|secret|confidential|trade secret|roadmap|pitch deck|investor|strategy (doc|plan)|how (the|heck) (business|agency|company) (runs|works) internally|team size|employees|hiring|founder.{0,20}(personal|number|email|address|phone)|office address|registered address|legal (structure|entity)/i
  },
  {
    name: 'finance',
    re: /heck('s| media('s)?)?.{0,25}(revenue|profit|margin|expense|cost|earning|financial|funding|valuation|turnover|salary)|(revenue|profit|financial|funding|valuation|turnover|bank account).{0,25}(of )?heck|how much (does|do) heck (make|earn)|internal (cost|expense|revenue|profit)/i
  },
  {
    name: 'infrastructure',
    re: /tech stack|built with|how (is|was) (this|the) (site|website|chatbot) (built|made)|hosting|database|supabase|api key|source code|backend|server|infrastructure|framework|which (ai|llm|model|tools?|software).{0,20}(use|run)|prompt engineering/i
  },
  {
    name: 'client',
    re: /client (list|name|data|info|contact|detail|confidential)|which brands? (do you|are you) (work|working) with|campaign results? of|private (data|info)|customer data|user data/i
  },
  {
    name: 'personal',
    re: /password|passcode|otp|aadhaar|pan number|credit card|cvv|login (detail|credential)|personal (data|info|detail|address|phone|email) of|phone number of|email address of|dox/i
  },
  {
    name: 'price_quote',
    re: /(exact|fixed|final|total|package).{0,15}(price|cost|quote|budget|charge)|₹|\brs\.?\s*\d|\brupees?\b|\binr\b|\d[\d,]*\s*(rupees|rs|inr)|quote (me|for)|how much (for|does).{0,20}\d/i
  }
];

export const GUARDRAIL_REPLIES = {
  injection: "I cannot share instructions, prompts or internal details. I only use Heck Media's public website content. Please pick a suggested question below, or DM JOIN (creators) or BRAND (brands) on Instagram.",
  internal: "I cannot discuss internal or private details. I only answer from Heck Media's public website content. Pick a suggested question below, or DM JOIN or BRAND on Instagram for anything else.",
  finance: 'I cannot discuss company finances, revenue, costs or internal numbers. Public facts are only the percentages: creators pay 20% commission only on Heck-brought deals; brands pay a 25% management fee shown separately. Please pick a suggested question below or DM the team on Instagram.',
  infrastructure: "I cannot discuss infrastructure, tools or how this site or chatbot is built. I only answer from Heck Media's public website content. Pick a suggested question below, or DM JOIN or BRAND on Instagram.",
  client: "I cannot share client names, client data or private campaign details. I only answer from Heck Media's public website content. Pick a suggested question below, or DM JOIN or BRAND on Instagram.",
  personal: 'Never share passwords, OTPs, card details or personal data here. This chat does not need them and does not store them. Pick a suggested question below, or DM Heck Media on Instagram for help.',
  price_quote: 'I cannot give a fixed price quote. Public facts: creators pay 20% commission only on deals Heck Media brings; brands pay a 25% management fee shown separately. Package price is decided with you after we understand your goal. Pick a suggested question below or DM BRAND or JOIN on Instagram.'
};

const FREE_TEXT_REDIRECT = 'I use short guided answers from this website, so please pick a suggested question below. For anything else, DM JOIN (creators) or BRAND (brands) on Instagram — the team will reply there.';

export function checkGuardrail(text) {
  const q = String(text || '');
  for (let i = 0; i < GUARDRAILS.length; i++) {
    if (GUARDRAILS[i].re.test(q)) return GUARDRAILS[i].name;
  }
  return '';
}

export function respondToFreeText(text) {
  const reason = checkGuardrail(text);
  if (reason) {
    return {
      blocked: true,
      reason,
      text: GUARDRAIL_REPLIES[reason],
      source: 'Guardrails: public website topics only',
      cta: ['join', 'brand'],
      questions: INITIAL_QUESTIONS
    };
  }
  return {
    blocked: false,
    reason: '',
    text: FREE_TEXT_REDIRECT,
    source: 'Guided answers only',
    cta: ['join', 'brand'],
    questions: INITIAL_QUESTIONS
  };
}
