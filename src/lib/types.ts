export type Label = "confirmed" | "unclear" | "missing";

export type Category =
  | "project" | "page" | "feature" | "content" | "deadline"
  | "budget" | "style" | "constraint" | "approval";

/** The exact words behind a point, and where they sit in the original text. */
export interface Span {
  source: "request" | "reply";
  text: string;
  start: number;
  end: number;
}

/** Something the rules or the AI noticed. It is NOT trusted until it passes the Quote Lock. */
export interface Suggestion {
  from: "rules" | "ai";
  category: Category;
  title: string;
  quote: string;
  /** Known position, when the rules found it. The AI never supplies this. */
  start?: number;
  unclear?: boolean;
  reason?: string;
  question?: string;
}

export interface Point {
  id: string;
  label: Label;
  category: Category;
  title: string;
  reason: string;
  spans: Span[];
  /** Points that share a question key are settled by one answer. */
  key?: string;
  question?: string;
  from: "rules" | "ai" | "reply";
}

export interface Question {
  key: string;
  text: string;
  why: string;
  pointIds: string[];
}

export type Notice = "ai_off" | "ai_timeout" | "ai_busy" | "ai_failed" | "offline";

export interface Review {
  points: Point[];
  engine: "ai+rules" | "rules";
  /** AI suggestions the Quote Lock refused. */
  blocked: number;
  notice?: Notice;
}

export const MAX_LENGTH = 5000;
export const MIN_LENGTH = 10;
export const MAX_QUESTIONS = 7;
