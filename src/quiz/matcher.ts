import type { Question } from '../types';

const LEAD_IN =
  /^(?:(?:the\s+)?answer\s+is|i\s+think(?:\s+(?:it\s+is|its|it\s+s))?|it\s+is|it\s+was|its)\s+/;

const ARTICLES = new Set(['a', 'an', 'the']);

/** Lowercase, strip accents and punctuation, and tidy whitespace. */
export function normalizeAnswer(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/['’`]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/\s+/g, ' ');
}

function stripLeadIns(value: string): string {
  let text = normalizeAnswer(value);
  let changed = true;

  while (changed) {
    changed = false;
    const match = text.match(LEAD_IN);
    if (match !== null) {
      text = text.slice(match[0].length).trim();
      changed = true;
    }
  }

  return text;
}

/** Reduce an answer to its comparable core: no filler lead-ins or leading articles. */
export function canonicalAnswer(value: string): string {
  const tokens = stripLeadIns(value).split(' ').filter(Boolean);

  while (tokens.length > 1 && ARTICLES.has(tokens[0])) {
    tokens.shift();
  }

  return tokens.join(' ');
}

export function levenshtein(a: string, b: string): number {
  if (a === b) {
    return 0;
  }
  if (a.length === 0) {
    return b.length;
  }
  if (b.length === 0) {
    return a.length;
  }

  let previous = Array.from({ length: b.length + 1 }, (_, index) => index);

  for (let i = 1; i <= a.length; i += 1) {
    const current = new Array<number>(b.length + 1);
    current[0] = i;

    for (let j = 1; j <= b.length; j += 1) {
      const substitution = previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1);
      current[j] = Math.min(
        previous[j] + 1,
        current[j - 1] + 1,
        substitution,
      );
    }

    previous = current;
  }

  return previous[b.length];
}

function fuzzyEnough(a: string, b: string): boolean {
  if (a === b) {
    return true;
  }
  if (a.length < 4 || b.length < 4) {
    return false;
  }

  const longest = Math.max(a.length, b.length);
  const similarity = 1 - levenshtein(a, b) / longest;
  return similarity >= 0.8;
}

function tokenMatches(user: string, target: string): boolean {
  if (user === target) {
    return true;
  }
  if (user.length < 4 || target.length < 4) {
    return false;
  }
  if (user.startsWith(target) || target.startsWith(user)) {
    return true;
  }
  return fuzzyEnough(user, target);
}

function containsAllTokens(needle: string[], haystack: string[]): boolean {
  if (needle.length === 0 || needle.length > haystack.length) {
    return false;
  }

  const used = new Set<number>();

  for (const token of needle) {
    const index = haystack.findIndex(
      (candidate, position) =>
        !used.has(position) && tokenMatches(token, candidate),
    );

    if (index === -1) {
      return false;
    }
    used.add(index);
  }

  return true;
}

function isMeaningful(tokens: string[]): boolean {
  if (tokens.some((token) => token.length >= 4)) {
    return true;
  }
  return tokens.length >= 2 && tokens.join('').length >= 4;
}

/**
 * Generous free-text answer check: ignores case, punctuation and accents,
 * tolerates small typos, and accepts partial answers ("Botham" for
 * "Ian Botham", "dead parrots" for "The Dead Parrots").
 */
export function isAnswerCorrect(
  question: Pick<Question, 'answer' | 'accepted'>,
  rawAnswer: string,
): boolean {
  const user = canonicalAnswer(rawAnswer);
  if (user.length === 0) {
    return false;
  }

  const userTokens = user.split(' ');
  const userCompact = user.replaceAll(' ', '');
  const variants = [question.answer, ...question.accepted]
    .map(canonicalAnswer)
    .filter((variant) => variant.length > 0);

  for (const target of variants) {
    if (user === target) {
      return true;
    }

    if (userCompact === target.replaceAll(' ', '')) {
      return true;
    }

    if (fuzzyEnough(user, target)) {
      return true;
    }

    const targetTokens = target.split(' ');
    if (!isMeaningful(userTokens)) {
      continue;
    }

    if (containsAllTokens(userTokens, targetTokens)) {
      return true;
    }
    if (containsAllTokens(targetTokens, userTokens)) {
      return true;
    }
  }

  return false;
}
