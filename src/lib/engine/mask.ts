/**
 * Hides contact details before the message goes to the AI. Each hidden character is
 * swapped one for one, so quote positions still match the original.
 */
const PRIVATE = [
  /[\w.+-]+@[\w-]+(?:\.[\w-]+)*/g, // email addresses and UPI IDs
  /(?:\+?\d{1,3}[ -]?)?\b\d{5}[ -]?\d{5}\b/g, // Indian mobile numbers
  /\+\d[\d ()-]{7,}\d/g, // other international numbers
];

export function maskPrivate(text: string): string {
  return PRIVATE.reduce((t, re) => t.replace(re, (m) => m.replace(/[^\s]/g, "#")), text);
}
