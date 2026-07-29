import { STOPWORDS } from "./stopwords";
import type { PainPoint } from "./types";

const MAX_QUOTE_LENGTH = 160;
const MAX_QUOTES_PER_PHRASE = 2;
const MIN_PHRASE_OCCURRENCES = 2;

function tokenize(text: string): string[] {
  const words = text.toLowerCase().match(/[a-z']+/g) ?? [];
  return words.filter((word) => word.length > 2 && !STOPWORDS.has(word));
}

function capQuote(text: string): string {
  const trimmed = text.trim();
  if (trimmed.length <= MAX_QUOTE_LENGTH) return trimmed;
  return `${trimmed.slice(0, MAX_QUOTE_LENGTH).trimEnd()}…`;
}

function severityFor(count: number, maxCount: number): PainPoint["severity"] {
  const ratio = count / maxCount;
  if (ratio >= 0.66) return "high";
  if (ratio >= 0.33) return "medium";
  return "low";
}

/**
 * Ranks recurring unigram/bigram phrases across a stage's negative reviews. No stemming or
 * lemmatization — good enough to surface obviously recurring complaint themes for a human
 * reader, who will mentally merge near-duplicates (e.g. "arrived" vs "arrive") themselves.
 */
export function extractPainPoints(negativeTexts: string[], maxPhrases = 5): PainPoint[] {
  if (negativeTexts.length === 0) return [];

  const phraseCounts = new Map<string, number>();
  const phraseQuotes = new Map<string, string[]>();

  for (const text of negativeTexts) {
    const tokens = tokenize(text);
    const phrasesInReview = new Set<string>();
    for (let i = 0; i < tokens.length; i++) {
      phrasesInReview.add(tokens[i]);
      if (i < tokens.length - 1) phrasesInReview.add(`${tokens[i]} ${tokens[i + 1]}`);
    }

    for (const phrase of phrasesInReview) {
      phraseCounts.set(phrase, (phraseCounts.get(phrase) ?? 0) + 1);
      const quotes = phraseQuotes.get(phrase) ?? [];
      if (quotes.length < MAX_QUOTES_PER_PHRASE) {
        quotes.push(capQuote(text));
        phraseQuotes.set(phrase, quotes);
      }
    }
  }

  const ranked = [...phraseCounts.entries()]
    .filter(([, count]) => count >= MIN_PHRASE_OCCURRENCES)
    .sort((a, b) => b[1] - a[1])
    .slice(0, maxPhrases);

  const maxCount = ranked.length > 0 ? ranked[0][1] : 1;

  return ranked.map(([phrase, count], index) => ({
    id: `pain-${index}-${phrase.replace(/\s+/g, "-")}`,
    phrase,
    count,
    severity: severityFor(count, maxCount),
    sampleQuotes: phraseQuotes.get(phrase) ?? [],
  }));
}
