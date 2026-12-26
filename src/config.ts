/**
 * ✏️  Personalise everything here.
 * Names can also be set from the link, e.g.  ?to=Priya&from=Abhi&wa=919876543210
 */
const params = new URLSearchParams(window.location.search);

export const CONFIG = {
  /** Who you're asking */
  to: params.get("to") ?? "Arunima",
  /** Your name, shown on the final ticket */
  from: params.get("from") ?? "me",
  /** Your WhatsApp number incl. country code, digits only (e.g. 919876543210). Leave empty to let them pick a chat. */
  whatsapp: params.get("wa") ?? import.meta.env.VITE_WHATSAPP ?? "",
  /** How many upcoming days to offer */
  daysToShow: 8,
};

export type Plan = { id: string; emoji: string; label: string; desc: string };

export const PLANS: Plan[] = [
  { id: "coffee", emoji: "☕", label: "Coffee", desc: "& a long chat" },
  { id: "dinner", emoji: "🍝", label: "Dinner", desc: "somewhere cosy" },
  { id: "movie", emoji: "🎬", label: "Movie", desc: "popcorn is on me" },
  { id: "walk", emoji: "🌅", label: "Sunset walk", desc: "+ street food" },
  { id: "arcade", emoji: "🕹️", label: "Arcade", desc: "loser buys dessert" },
  { id: "surprise", emoji: "🎁", label: "Surprise me", desc: "I'll plan it" },
];

export const TIMES = ["11:00 AM", "1:00 PM", "4:00 PM", "6:00 PM", "7:30 PM", "9:00 PM"];

/** Lines the "No" button cycles through as it runs away */
export const NO_LINES = [
  "No",
  "Are you sure?",
  "Think about it",
  "Maybe reconsider?",
  "Not this button",
  "Try the other one",
  "Still no?",
  "Just say yes",
];

export const SUB_LINES = [
  "Just you, me, and an evening worth remembering.",
  "That button seems a little shy…",
  "The other one is looking rather tempting now.",
  "You can even choose where we go.",
  "I'm not giving up that easily.",
];
