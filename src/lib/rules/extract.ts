import type { Suggestion } from "../types";
import { VAGUE_WORDS } from "./vague";

type Entry = [title: string, pattern: string];

const PAGES: Entry[] = [
  ["Home page", "home ?page"], ["Landing page", "landing page"], ["Menu page", "menu page"],
  ["About page", "about(?:[- ]us)? (?:page|section)"], ["Contact page", "contact(?:[- ]us)? (?:page|section)"],
  ["Services page", "services? page"], ["Pricing page", "pric(?:ing|es?) page"], ["Product pages", "products? pages?"],
  ["Gallery", "(?:photo |image )?gallery(?: page)?"], ["Blog", "blog(?: page| section)?"],
  ["FAQ", "faqs?(?: page| section)?"], ["Testimonials", "testimonials?(?: page| section)?"],
  ["Events page", "events? page"], ["Courses page", "courses? page"], ["Team page", "team page"],
];

const FEATURES: Entry[] = [
  ["Contact form", "(?:contact|enquiry|inquiry) form"], ["Registration form", "(?:registration|admission) form"],
  ["Online ordering", "online order(?:ing|s)?|order online|take orders online"],
  ["Payments", "online payments?|payment gateway|pay(?:ments?)? online|upi payments?|accept payments?|payment integration"],
  ["Login", "log[- ]?in|sign[- ]?in"], ["Sign-up", "sign[- ]?up"], ["User accounts", "(?:user|customer) accounts?|accounts? for (?:users|customers)"],
  ["Booking", "(?:online |appointment |table |slot )?bookings?|book (?:an? )?(?:appointment|table|slot|class)(?:e?s)?(?: online)?"],
  ["Shopping cart", "(?:shopping )?cart"], ["Checkout", "checkout"], ["Search", "search(?: bar| box| option)?"],
  ["Live chat", "live chat|chat (?:support|feature|option)"], ["Chatbot", "chatbot"], ["WhatsApp button", "whatsapp (?:button|chat|link)"],
  ["Admin panel", "admin (?:panel|dashboard|page)"], ["Donations", "donations?(?: page| button| option)?|donate(?: button| online)"], ["Newsletter", "newsletter(?: sign[- ]?up)?"],
  ["Map", "(?:google )?maps?"], ["Notifications", "(?:push |sms |email )?notifications?"], ["Reminders", "reminders?"],
  ["Reviews", "(?:customer |product )?reviews?"], ["Ratings", "ratings?"], ["Order tracking", "order tracking|track orders"], ["Delivery tracking", "delivery tracking|track deliver(?:y|ies)"],
  ["Reports", "(?:monthly |weekly |sales )?reports"], ["Attendance tracking", "attendance(?: tracking)?"],
  ["Social media links", "social media (?:links?|icons?)"], ["File upload", "(?:file|photo|document|image) uploads?"],
];

const PAGE_WORD = "home|about(?: us)?|contact(?: us)?|menu|services?|pricing|gallery|products?|events?|courses?|team|blog|faq";
const MONTH = "(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)";
/** Day and month together: something you could put on a calendar. */
export const EXACT_DATE = `(?:\\d{1,2}(?:st|nd|rd|th)?(?: of)? ${MONTH}(?:,? \\d{4})?|${MONTH} \\d{1,2}(?:st|nd|rd|th)?(?:,? \\d{4})?|\\d{1,2}[/-]\\d{1,2}[/-]\\d{2,4})\\b`;
const LOOSE_DATE = `(?:(?:in|within) (?:the next )?(?:\\d+|one|two|three|four|five|six|a|a few|few|couple of)(?: ?(?:-|to) ?\\d+)? (?:days?|weeks?|months?)|(?:by |before )?(?:the )?end of (?:the |this |next )?(?:day|week|month|year|${MONTH})|(?:by |before |in )?(?:next|this) (?:week|month|year|monday|tuesday|wednesday|thursday|friday|saturday|sunday)|(?:by|before) (?:monday|tuesday|wednesday|thursday|friday|saturday|sunday|tomorrow|${MONTH}|diwali|christmas|new year|eid|holi|pongal|sankranti))\\b`;
const AMOUNT = "(?:(?:₹|\\brs\\.?|\\binr|\\$|\\busd|€|£) ?\\d[\\d,]*(?:\\.\\d+)?(?: ?(?:k|lakhs?|lacs?|crores?)\\b)?|\\b\\d[\\d,]*(?:\\.\\d+)? ?(?:k|lakhs?|lacs?|crores?|thousand)?(?: )?(?:rupees|dollars|inr|usd)\\b)";
export const MONEY = `${AMOUNT}(?: ?(?:-|–|to) ?${AMOUNT})?`;

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** The sentence around a position, used to understand what a date is for. */
export function sentenceAt(text: string, at: number): string {
  const before = text.slice(0, at);
  const start = Math.max(before.lastIndexOf("\n"), before.search(/[.!?](?=\s[^.!?]*$)/)) + 1;
  const rest = text.slice(at).search(/[.!?](?:\s|$)|\n/);
  return text.slice(start, rest < 0 ? undefined : at + rest);
}

/** Finds plainly stated details with fixed patterns. Same input, same output, every time. */
export function extractByRules(text: string): Suggestion[] {
  const found: Suggestion[] = [];
  const add = (s: Omit<Suggestion, "from">) => {
    if (!found.some((f) => f.category === s.category && f.title === s.title && f.start === s.start)) found.push({ from: "rules", ...s });
  };
  const each = (source: string, fn: (m: RegExpExecArray) => void, flags = "gi") => {
    for (const m of text.matchAll(new RegExp(source, flags))) fn(m as RegExpExecArray);
  };

  // What is being made
  const PRODUCT = /\b(?:(?:mobile|android|ios|web|iphone) app(?:lication)?|web ?site|online (?:store|shop)|e-?commerce (?:site|store|website)|web portal|portal|(?:portfolio |business |company )?site|app|logo|poster|flyer|brochure|video|dashboard|landing page|presentation)\b(?: for (?:my|our|a|an|the) (?:(?!and\b|with\b|that\b|which\b|to\b|by\b|asap\b|so\b)[\w'’-]+ ?){1,3})?/gi;
  const product = [...text.matchAll(PRODUCT)].find((m) => !/\b(?:no|not|without|don['’]?t|do not) (?:(?:need|want|have) )?(?:an? |any |the )?$/i.test(text.slice(0, m.index)));
  if (product) {
    const quote = product[0].trimEnd();
    add({ category: "project", title: cap(quote), quote, start: product.index });
  }

  // "home, about and contact pages"
  const listed = new Set<string>();
  each(`\\b(?:${PAGE_WORD})(?:(?:\\s*,\\s*(?:and\\s+)?|\\s+and\\s+|\\s*&\\s*)(?:an? )?(?:${PAGE_WORD}))+\\s+pages?\\b`, (m) => {
    for (const w of m[0].matchAll(new RegExp(`\\b(?:${PAGE_WORD})\\b`, "gi"))) {
      const name = w[0].toLowerCase().replace(/ us$/, "");
      const title = name === "gallery" ? "Gallery" : name === "blog" ? "Blog" : name === "faq" ? "FAQ" : `${cap(name)} page`;
      listed.add(title);
      add({ category: "page", title, quote: m[0], start: m.index });
    }
  });
  for (const [title, p] of PAGES) each(`\\b(?:${p})\\b`, (m) => { if (!listed.has(title)) add({ category: "page", title, quote: m[0], start: m.index }); });
  for (const [title, p] of FEATURES) each(`\\b(?:${p})\\b`, (m) => add({ category: "feature", title, quote: m[0], start: m.index }));
  each("\\b(\\d{1,3}|one|two|three|four|five|six|seven|eight|nine|ten)[- ](?:web ?)?(pages?|screens?|languages|posts|products|versions|concepts)\\b", (m) =>
    add({ category: "page", title: cap(m[0]), quote: m[0], start: m.index }));

  // Who provides what
  each("\\b(?:i|we|you|he|she|they|my \\w+|our \\w+)(?: ?['’]ll| will| can| shall| should)(?: also)? (?:send|share|provide|give|write|supply|take|handle|make|upload|design|bring)\\b[^.!?;\\n]*", (m) => {
    const quote = m[0].split(/,| (?:but|so|and (?:we|i|you|then)) /i)[0].trimEnd();
    if (/\b(?:photo|image|picture|text|content|cop(?:y|ies)|logo|menu|price|video|detail|description|word|product|list|data|file|document|design|information|syllabus|recipe)/i.test(quote)) add({ category: "content", title: cap(quote), quote, start: m.index });
  });
  each("\\b(?:we|i)(?: already)? have (?:the |our |all |all the |a |some )?(?:logo|photos?|images?|pictures?|text|content|videos?)\\b[^.!?;,\\n]*|\\b(?:logo|photos?|content|text)(?: and (?:logo|photos?|content|text))? (?:is|are) ready\\b", (m) =>
    add({ category: "content", title: cap(m[0].trim()), quote: m[0].trim(), start: m.index }));

  each("\\b(?:we|i)(?: already)? have (?:the |our |a |my )?(?:own )?(?:domain|hosting)\\b[^.!?;,\\n]*", (m) =>
    add({ category: "constraint", title: cap(m[0].trim()), quote: m[0].trim(), start: m.index }));

  // Dates. A date only counts as the deadline when the sentence says the WORK is due then.
  const seenDates: [number, number][] = [];
  each(`\\b(?:(?:by|before|on|until|till) )?${EXACT_DATE}`, (m) => {
    seenDates.push([m.index, m.index + m[0].length]);
    const s = sentenceAt(text, m.index);
    const due = /\b(deadline|due|deliver(?:ed|y)?|ready|finish(?:ed)?|complete[d]?|done|go(?:es)? live|(?:site|website|app)[^.]{0,20}(?:live|launch)|need (?:it|this|the \w+))\b/i.test(s);
    const event = /\b(open(?:s|ing)?|wedding|event|exam|function|festival|inaugurat\w+|start(?:s|ing)?|begin(?:s|ning)?)\b/i.test(s);
    const clear = due && !event;
    add({ category: "deadline", title: clear ? `Ready ${/^(by|before|on|until|till) /i.test(m[0]) ? "" : "by "}${m[0]}` : `Date mentioned: ${m[0].replace(/^(by|before|on|until|till) /i, "")}`, quote: m[0], start: m.index, unclear: !clear,
      reason: clear ? undefined : "A date is given, but it may not be the day the work is due.",
      question: clear ? undefined : `You mentioned ${m[0].replace(/^(by|before|on|until|till) /i, "")}. What is happening that day, and by what date must the work be finished?` });
  });
  each(`\\b${LOOSE_DATE}`, (m) => {
    if (seenDates.some(([a, b]) => m.index < b && m.index + m[0].length > a)) return;
    add({ category: "deadline", title: `Timing: ${m[0]}`, quote: m[0], start: m.index, unclear: true, reason: `“${m[0]}” is not an exact date.`, question: `You said “${m[0]}”. What exact date should we plan for?` });
  });

  each(MONEY, (m) => add({ category: "budget", title: `Budget: ${m[0].trim()}`, quote: m[0].trim(), start: m.index + (m[0].length - m[0].trimStart().length) }));

  // Look
  const colour = "(?:red|blue|green|yellow|orange|purple|pink|black|white|gold(?:en)?|silver|grey|gray|brown|maroon|teal|navy)";
  each(`\\b${colour}(?:(?:, | and | & )${colour})*(?: and ${colour})?(?: colou?rs?| theme| colou?r scheme)?\\b`, (m) => {
    if (/colou?r|theme|scheme/i.test(sentenceAt(text, m.index))) add({ category: "style", title: `Colours: ${m[0]}`, quote: m[0], start: m.index });
  });
  each("\\b(?:just like|similar to|same as|like) (?!to\\b|it\\b|this\\b|that\\b|a\\b|an\\b|the\\b|we\\b|you\\b)[\\w&'’-]+(?:\\.(?:com|in|org))?", (m) => {
    if (/(would|i|we|you|don['’]t|do)\s*$/i.test(text.slice(0, m.index))) return;
    add({ category: "style", title: `Reference: ${m[0]}`, quote: m[0], start: m.index, unclear: true, reason: "It does not say which part should be similar.", question: `You said “${m[0]}”. Which parts should be similar, and which should be different?` });
  });

  // Limits
  each("\\b(?:(?:must|should|has to|needs? to) (?:also )?(?:work|run|load|open) (?:\\w+ )?(?:on|in|without) [^.!?;,\\n]+|mobile[- ](?:friendly|responsive)|works? offline|in (?:hindi|telugu|tamil|english|marathi|kannada|bengali|urdu)(?:(?:, | and )(?:hindi|telugu|tamil|english|marathi|kannada|bengali|urdu))*|(?:in|on|using|with) (?:wordpress|shopify|wix|react|flutter|webflow|woocommerce))\\b", (m) =>
    add({ category: "constraint", title: cap(m[0].trim()), quote: m[0].trim(), start: m.index }));
  each("\\b(?:no need (?:for|of)|(?:we )?(?:don['’]?t|do not) (?:need|want)|without|no) (?:an? |any |the )?((?!problem|idea|hurry|rush|worr|issue|budget|one\\b|need|matter|doubt|longer)[a-z][^.,;!?\\n]{2,40})", (m) => {
    const quote = m[0].split(/ (?:but|and (?:we|i|you)|for now|because|so|just|only) /i)[0].trimEnd();
    if (!FEATURES.some(([, p]) => new RegExp(`\\b(?:${p})\\b`, "i").test(quote))) add({ category: "constraint", title: `Not included: ${quote.replace(/^(?:no need (?:for|of)|(?:we )?(?:don['’]?t|do not) (?:need|want)|without|no) (?:an? |any |the )?/i, "")}`, quote, start: m.index });
  });

  // Who says yes at the end
  each("\\b(?:i|we|my \\w+|our \\w+|the \\w+)(?: will| ['’]ll| must| has to| have to)? (?:gives? (?:the )?)?(?:final )?(?:approv(?:e|al)|sign[- ]?off)\\b[^.!?;,\\n]*|\\b(?:done|finished|complete) when [^.!?;\\n]+", (m) =>
    add({ category: "approval", title: cap(m[0].trim()), quote: m[0].trim(), start: m.index }));

  // Vague words
  for (const v of VAGUE_WORDS) for (const m of text.matchAll(v.pattern))
    add({ category: v.category, title: `${v.title}: “${m[0]}”`, quote: m[0], start: m.index, unclear: true, reason: `“${m[0]}” ${v.reason}.`, question: v.question });

  return found;
}
