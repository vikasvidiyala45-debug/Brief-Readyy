export const HIDDEN = "[hidden]";

/**
 * Takes contact details out before the message goes to the AI. The Quote Lock always
 * searches the original message, so this never changes where a quote is found.
 */
const PRIVATE = [
  /[\w.+-]+@[\w-]+(?:\.[\w-]+)*/g, // email addresses and UPI IDs
  /(?:\+?\d{1,3}[ -]?)?\b\d{5}[ -]?\d{5}\b/g, // Indian mobile numbers
  /\+\d[\d ()-]{7,}\d/g, // other international numbers
];

export function maskPrivate(text: string): string {
  return PRIVATE.reduce((t, re) => t.replace(re, HIDDEN), text);
}
