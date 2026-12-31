import type { Category } from "../types";

export interface VagueWord {
  pattern: RegExp;
  category: Category;
  title: string;
  reason: string;
  question: string;
}

const LOOK = "Could you share two or three examples whose look you like, and say what you like about them?";
const WHEN = "What exact date do you need this finished by?";
const SCOPE = "Could you list everything that must be in the first version?";
const MONEY = "What budget range should we plan for?";

/** Words that sound like a requirement but mean different things to different people. */
export const VAGUE_WORDS: VagueWord[] = [
  { pattern: /\b(modern|sleek|stylish|trendy|elegant|premium|classy|fancy|minimal(?:ist)?|professional(?:[- ]looking)?|beautiful|attractive|eye[- ]catching|cool|unique|creative|catchy|(?<!(?:user|mobile|budget|eco|phone)[- ])friendly|welcoming)\b/gi, category: "style", title: "Look and feel", reason: "means different things to different people", question: LOOK },
  { pattern: /\b(simple|clean|basic|nice|good[- ]looking|great)\b/gi, category: "style", title: "Look and feel", reason: "does not say what to include or leave out", question: LOOK },
  { pattern: /\b(user[- ]friendly|easy to use|intuitive)\b/gi, category: "style", title: "Ease of use", reason: "does not say who will use it or what must be easy", question: "Who will use it most, and which task must be easiest for them?" },
  { pattern: /\b(asap|as soon as possible|urgent(?:ly)?|quick(?:ly)?|soon|immediately|at the earliest|in a hurry)\b/gi, category: "deadline", title: "Deadline", reason: "is not a date", question: WHEN },
  { pattern: /\b((?:budget is|on a) (?:tight|low|limited|small)(?: budget)?|(?:tight|low|limited|small|reasonable) (?:budget|price|cost)|cheap|affordable|not too (?:expensive|costly))\b/gi, category: "budget", title: "Budget", reason: "does not give an amount", question: MONEY },
  { pattern: /\b(etc|and so on|and stuff|all the usual(?: \w+)?|usual (?:things|stuff|pages|features)|everything (?:else|needed|required|we need)|standard features|a few (?:pages|features|things)|some (?:pages|features|things))\b/gi, category: "page", title: "Full list of what to include", reason: "leaves the list open", question: SCOPE },
];

/** Words that turn a statement into a maybe. */
export const TENTATIVE =
  /\b(maybe|may be|perhaps|possibly|might|not sure|unsure|probably|thinking (?:of|about)|do we need|should we|if possible|if you can|would be nice|nice to have|optional(?:ly)?|later(?: on)?|eventually|some ?day|in (?:the )?future|phase (?:2|two)|around|roughly|approx(?:imately|\.)?|something like|or something)\b/i;

export const NON_ANSWER =
  /\b(not sure|unsure|don'?t know|no idea|you decide|up to you|whatever|will (?:tell|let) you|tbd|maybe|perhaps|probably|asap|as soon as possible|soon|quickly)\b/i;
