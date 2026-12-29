import { QUIZ_BASE_PATH, SITE_ORIGIN } from './config';
import type { Quiz } from './types';

export const SITE_NAME = 'Real Quiz';
export const DEFAULT_OG_IMAGE = 'og/real-quiz.png';
export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;

export const META_START_MARKER = '<!-- page-meta:start -->';
export const META_END_MARKER = '<!-- page-meta:end -->';

export interface PageMeta {
  title: string;
  description: string;
  /** Absolute canonical URL. */
  url: string;
  /** Absolute image URL for link previews. */
  image: string;
  imageAlt: string;
}

export function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

/** Intro shown before a quiz; shared by the app and link-preview metadata. */
export function introCopy(quiz: Quiz): string {
  if (quiz.intro !== undefined) {
    return quiz.intro;
  }
  const total = quiz.questions.length;
  return `${total} ${total === 1 ? 'question' : 'questions'} on ${quiz.subject}, as put to ${quiz.expertName} on Mastermind. Type your answers — close enough counts.`;
}

export function landingPageUrl(): string {
  return `${SITE_ORIGIN}${QUIZ_BASE_PATH}`;
}

export function quizPageUrl(slug: string): string {
  return `${SITE_ORIGIN}${QUIZ_BASE_PATH}${slug}/`;
}

export function ogImageUrl(path = DEFAULT_OG_IMAGE): string {
  return `${SITE_ORIGIN}${QUIZ_BASE_PATH}${path}`;
}

export function landingMeta(): PageMeta {
  return {
    title: SITE_NAME,
    description:
      'Mastermind specialist subjects turned into a simple quiz. Type your answers — close enough counts.',
    url: landingPageUrl(),
    image: ogImageUrl(),
    imageAlt: 'Real Quiz',
  };
}

export function quizMeta(
  quiz: Quiz,
  imagePath = DEFAULT_OG_IMAGE,
): PageMeta {
  const title = `${quiz.subject} — ${SITE_NAME}`;
  return {
    title,
    description: introCopy(quiz),
    url: quizPageUrl(quiz.id),
    image: ogImageUrl(imagePath),
    imageAlt: title,
  };
}

function metaTag(
  attribute: 'name' | 'property',
  key: string,
  content: string,
): string {
  return `    <meta ${attribute}="${key}" content="${escapeHtml(content)}" />`;
}

/** The `<head>` metadata shared by every page: description, Open Graph, Twitter and canonical. */
export function renderMetaTags(meta: PageMeta): string {
  return [
    metaTag('name', 'description', meta.description),
    metaTag('property', 'og:title', meta.title),
    metaTag('property', 'og:description', meta.description),
    metaTag('property', 'og:url', meta.url),
    metaTag('property', 'og:site_name', SITE_NAME),
    `    <meta property="og:locale" content="en_GB" />`,
    metaTag('property', 'og:type', 'website'),
    metaTag('property', 'og:image', meta.image),
    `    <meta property="og:image:type" content="image/png" />`,
    `    <meta property="og:image:width" content="${OG_IMAGE_WIDTH}" />`,
    `    <meta property="og:image:height" content="${OG_IMAGE_HEIGHT}" />`,
    metaTag('property', 'og:image:alt', meta.imageAlt),
    `    <meta name="twitter:card" content="summary_large_image" />`,
    metaTag('name', 'twitter:title', meta.title),
    metaTag('name', 'twitter:description', meta.description),
    metaTag('name', 'twitter:image', meta.image),
    metaTag('name', 'twitter:image:alt', meta.imageAlt),
    `    <link rel="canonical" href="${escapeHtml(meta.url)}" />`,
  ].join('\n');
}

/** Replace the `<title>` and marked metadata block in an HTML document. */
export function applyMeta(html: string, meta: PageMeta): string {
  const start = html.indexOf(META_START_MARKER);
  const end = html.indexOf(META_END_MARKER, start + META_START_MARKER.length);
  if (start === -1 || end === -1) {
    throw new Error('index.html is missing the page-meta markers');
  }
  if (!/<title>[\s\S]*?<\/title>/.test(html)) {
    throw new Error('index.html is missing a <title> element');
  }

  const block = [
    META_START_MARKER,
    renderMetaTags(meta),
    `    ${META_END_MARKER}`,
  ].join('\n');

  const withMeta =
    html.slice(0, start) + block + html.slice(end + META_END_MARKER.length);

  return withMeta.replace(
    /<title>[\s\S]*?<\/title>/,
    () => `<title>${escapeHtml(meta.title)}</title>`,
  );
}
