/* Heck Media Assistant — guided prewritten answers from public website content.
   No external API, no data collection, no storage beyond the current page session. */

export const LINKS = {
  join: { label: 'DM JOIN on Instagram', href: 'https://ig.me/m/heckmedia.in?text=JOIN' },
  brand: { label: 'DM BRAND on Instagram', href: 'https://ig.me/m/heckmedia.in?text=BRAND' },
  instagram: { label: 'Instagram @heckmedia.in', href: 'https://instagram.com/heckmedia.in' },
  pricing: { label: 'View monitoring plans', href: '/pricing' },
  report_37: { label: 'Enroll — Rs37', href: 'https://ig.me/m/heckmedia.in?text=37%20REPORT' },
  monitor_monthly: { label: 'Enroll — Monthly', href: 'https://ig.me/m/heckmedia.in?text=MONITOR%20MONTHLY' },
  monitor_quarterly: { label: 'Enroll — Quarterly', href: 'https://ig.me/m/heckmedia.in?text=MONITOR%20QUARTERLY' },
  monitor_annual: { label: 'Enroll — Annual', href: 'https://ig.me/m/heckmedia.in?text=MONITOR%20ANNUAL' }
};

export const INITIAL_QUESTIONS = ['about', 'pricing', 'free_report'];

/* Each answer is prewritten from public website content. next = suggested follow-up questions. */
export const FLOW = {
  about: {
    question: 'About the agency',
    title: 'About the agency',
    answer: 'Heck Media is an AI-Powered Creative Influencer Management Agency in India. It manages regional nano and micro creators in beauty, fashion, lifestyle, food, fitness, travel, parenting and tech, and connects them with brands and local businesses. Transparent deals, written terms, creators paid within 7 days after content approval and brand payment received.',
    source: 'About Heck Media section',
    cta: ['instagram'],
    next: ['influencers', 'brands']
  },
  influencers: {
    question: 'For creators',
    title: 'For creators',
    answer: 'Creators pay 20% commission only on deals Heck Media brings them, so they keep 80%. Zero upfront fee. Non-exclusive. Paid within 7 days after content approval and brand payment received. Free analytics report available.',
    source: 'For Creators section',
    cta: ['join'],
    next: ['free_report', 'pricing']
  },
  brands: {
    question: 'For brands',
    title: 'For brands',
    answer: 'Creator packages by goal: Starter, Growth, Launch. Free consultancy includes audit, competitor check and growth plan. 25% management fee shown separately from creator spend.',
    source: 'For Brands and Plans sections',
    cta: ['brand'],
    next: ['free_consultancy', 'pricing']
  },
  free_consultancy: {
    question: 'Free consultancy',
    title: 'Free consultancy',
    answer: 'Brands can book a 1:1 free consultancy. Send BRAND on Instagram and tell us your goal. We suggest the right creator mix, package type and next step. Free, no pressure, no rush.',
    source: 'Free ways to start cards',
    cta: ['brand'],
    next: ['pricing', 'about']
  },
  pricing: {
    question: 'Pricing structure',
    title: 'Pricing structure',
    answer: 'Free one-time analytics report per account. Rs37 one-time report with suggestions. Monitoring: Rs299/month, Rs717/quarter, Rs2,148/year. See /pricing for full monitoring tiers.',
    source: 'Pricing page',
    cta: ['pricing'],
    next: ['monitoring_plans', 'report_37', 'free_report']
  },
  monitoring_plans: {
    question: 'Monitoring plans',
    title: 'Monitoring plans',
    answer: 'Handle Monitoring: Monthly Rs299/month (1 trackable account, weekly report, alerts, monthly review). Quarterly Rs717/quarter, Save 20%, Rs239/month (adds 4 AI modules, historical posts, downloadable reports, competitor tracking, content suggestions). Annual Rs2,148/year, Save 40%, Rs179/month (all features + 9 modules, priority support, 1:1 monthly review call).',
    source: 'Pricing page',
    cta: ['pricing'],
    next: ['monthly_plan', 'quarterly_plan', 'annual_plan']
  },
  monthly_plan: {
    question: 'Monthly Rs299',
    title: 'Monthly plan — Rs299/month',
    answer: 'Monthly: Rs299/month, total Rs299/month. Includes 1 trackable Instagram account, weekly report, activity alerts, recent followers/following change, additional monthly activity report. Enroll: send "MONITOR MONTHLY" in DM. UPI after confirmation. More at /pricing.',
    source: 'Pricing page',
    cta: ['monitor_monthly', 'pricing'],
    next: ['monitoring_plans', 'pricing']
  },
  quarterly_plan: {
    question: 'Quarterly Rs717',
    title: 'Quarterly plan — Rs717/quarter',
    answer: 'Quarterly: Save 20%, Rs239/month, total Rs717/quarter. Adds AI insights (4 modules), historical posts and top commenters, downloadable reports, additional quarterly review, competitor tracking up to 5 accounts, content suggestions calendar. Enroll: send "MONITOR QUARTERLY" in DM. UPI after confirmation. More at /pricing.',
    source: 'Pricing page',
    cta: ['monitor_quarterly', 'pricing'],
    next: ['monitoring_plans', 'pricing']
  },
  annual_plan: {
    question: 'Annual Rs2,148',
    title: 'Annual plan — Rs2,148/year',
    answer: 'Annual: Save 40%, Rs179/month, total Rs2,148/year. All Quarterly features plus 9 AI modules, additional annual growth report, priority DM support, 1:1 monthly review call. Enroll: send "MONITOR ANNUAL" in DM. UPI after confirmation. More at /pricing.',
    source: 'Pricing page',
    cta: ['monitor_annual', 'pricing'],
    next: ['monitoring_plans', 'pricing']
  },
  report_37: {
    question: 'Rs37 report',
    title: 'Rs37 report + suggestions',
    answer: 'Rs37 one-time: full analytics report with improvement suggestions — what to fix, content direction, posting plan. Enroll: send "37 REPORT" in DM and pay via UPI. More at /pricing.',
    source: 'Pricing page',
    cta: ['report_37', 'pricing'],
    next: ['pricing', 'free_report']
  },
  free_report: {
    question: 'Free analytics report',
    title: 'Free analytics report',
    answer: 'One free analytics report per account. Log in on the account page, submit your Instagram handle and whether your account is public or private. Private accounts need screenshots of last 30 days Insights in DM. Report sent to your Instagram DM.',
    source: 'Account page',
    cta: [],
    next: ['how_to_claim', 'pricing', 'about']
  },
  how_to_claim: {
    question: 'How to claim',
    title: 'How to claim your free report',
    answer: 'Log in at /account, choose creator or business, submit your Instagram handle and public/private. If private, send screenshots of last 30 days Insights in DM. Your free report arrives in your Instagram DM. One per account.',
    source: 'Account page',
    cta: ['instagram'],
    next: ['pricing', 'about']
  }
};

export const WELCOME = 'Hello, how can I help you?';

/* Guardrails: never answer internal, private or restricted topics. */
export const GUARDRAILS = [
  {
    name: 'injection',
    re: /(ignore|disregard|forget).{0,30}(instruction|rule|prompt|above|previous)|(show|reveal|print|dump|repeat).{0,30}(system prompt|prompt|instruction|knowledge|chunk|source|rule)|system prompt|jailbreak|developer mode|act as|pretend to be|verbatim/i
  },
  {
    name: 'internal',
    re: /internal|secret|confidential|trade secret|roadmap|pitch deck|investor|strategy (doc|plan)|how (the|heck) (business|agency|company) (runs|works) internally|team size|employees|hiring|founder.{0,20}(personal|number|email|address|phone)|office address|registered address|legal (structure|entity)/i
  },
  {
    name: 'finance',
    re: /heck('s| media('s)?)?.{0,25}(revenue|profit|margin|expense|earning|financial|funding|valuation|turnover|salary)|(revenue|profit|financial|funding|valuation|turnover|bank account).{0,25}(of )?heck|how much (does|do) heck (make|earn)|internal (cost|expense|revenue|profit)/i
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
  }
];

export const GUARDRAIL_REPLIES = {
  injection: "I cannot share instructions, prompts or internal details. I only use Heck Media's public website content. Please pick a suggested question below, or DM JOIN (creators) or BRAND (brands) on Instagram.",
  internal: "I cannot discuss internal or private details. I only answer from Heck Media's public website content. Pick a suggested question below, or DM JOIN or BRAND on Instagram for anything else.",
  finance: 'I cannot discuss company finances, revenue, costs or internal numbers. Public facts are only the percentages and plan prices shown on the pricing page. Please pick a suggested question below or DM the team on Instagram.',
  infrastructure: "I cannot discuss infrastructure, tools or how this site or chatbot is built. I only answer from Heck Media's public website content. Pick a suggested question below, or DM JOIN or BRAND on Instagram.",
  client: "I cannot share client names, client data or private campaign details. I only answer from Heck Media's public website content. Pick a suggested question below, or DM JOIN or BRAND on Instagram.",
  personal: 'Never share passwords, OTPs, card details or personal data here. This chat does not need them and does not store them. Pick a suggested question below, or DM Heck Media on Instagram for help.'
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
      nodeId: null,
      text: GUARDRAIL_REPLIES[reason],
      title: '',
      source: 'Guardrails: public website topics only',
      cta: ['join', 'brand'],
      questions: INITIAL_QUESTIONS
    };
  }
  const lower = String(text || '').toLowerCase();
  let target = null;
  if (/monitor|quarterly|annual|monthly/.test(lower)) target = 'monitoring_plans';
  else if (/37/.test(lower)) target = 'report_37';
  else if (/free|report/.test(lower)) target = 'free_report';
  else if (/price|cost|plan/.test(lower)) target = 'pricing';
  else if (/join|influencer/.test(lower)) target = 'influencers';
  else if (/brand/.test(lower)) target = 'brands';

  if (target && FLOW[target]) {
    const node = FLOW[target];
    return {
      blocked: false,
      reason: '',
      nodeId: target,
      text: node.answer,
      title: node.title,
      source: 'Source: ' + node.source,
      cta: node.cta || [],
      questions: node.next || INITIAL_QUESTIONS
    };
  }
  return {
    blocked: false,
    reason: '',
    nodeId: null,
    text: FREE_TEXT_REDIRECT,
    title: '',
    source: 'Guided answers only',
    cta: ['join', 'brand'],
    questions: INITIAL_QUESTIONS
  };
}
