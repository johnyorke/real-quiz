import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { SITE_ORIGIN } from '../config';
import {
  DEFAULT_OG_IMAGE,
  META_END_MARKER,
  META_START_MARKER,
  applyMeta,
  landingMeta,
  quizMeta,
  renderMetaTags,
} from '../meta';
import { QUIZZES, QUIZ_SLUGS } from '../quizzes';
import { TINTIN_QUIZ } from '../quizzes/tintin';
import type { Quiz } from '../types';

describe('link-preview metadata', () => {
  it('builds landing metadata with absolute URLs', () => {
    const meta = landingMeta();
    expect(meta.title).toBe('Real Quiz');
    expect(meta.description).toContain('Mastermind specialist subjects');
    expect(meta.url).toBe(`${SITE_ORIGIN}/games/real-quiz/`);
    expect(meta.image).toBe(
      `${SITE_ORIGIN}/games/real-quiz/${DEFAULT_OG_IMAGE}`,
    );
  });

  it('gives each quiz its own title, description and URL', () => {
    const meta = quizMeta(TINTIN_QUIZ, 'og/tintin.png');
    expect(meta.title).toBe('The Tintin Books of Hergé — Real Quiz');
    expect(meta.description).toBe(TINTIN_QUIZ.intro);
    expect(meta.url).toBe(`${SITE_ORIGIN}/games/real-quiz/tintin/`);
    expect(meta.image).toBe(
      `${SITE_ORIGIN}/games/real-quiz/og/tintin.png`,
    );
    expect(meta.imageAlt).toBe('The Tintin Books of Hergé — Real Quiz');
  });

  it('falls back to the generic preview image when a quiz has no card', () => {
    const meta = quizMeta(TINTIN_QUIZ);
    expect(meta.image).toBe(
      `${SITE_ORIGIN}/games/real-quiz/${DEFAULT_OG_IMAGE}`,
    );
  });

  it('generates a generic intro for quizzes without one', () => {
    const quiz: Quiz = {
      id: 'test-quiz',
      subject: 'Testing',
      source: 'Mastermind · BBC Two · 1 January 2026',
      expertName: 'Alex Tester',
      expertScore: 1,
      questions: [
        {
          id: 'q1',
          prompt: 'What is the name of this quiz?',
          answer: 'Test Quiz',
          accepted: ['Test Quiz'],
        },
      ],
    };
    const meta = quizMeta(quiz);
    expect(meta.description).toBe(
      '1 question on Testing, as put to Alex Tester on Mastermind. Type your answers — close enough counts.',
    );
  });

  it('gives every registered quiz absolute preview metadata', () => {
    for (const slug of QUIZ_SLUGS) {
      const quiz = QUIZZES[slug];
      expect(quiz).toBeDefined();
      if (quiz === undefined) {
        continue;
      }
      const meta = quizMeta(quiz);
      expect(meta.title).toContain('Real Quiz');
      expect(meta.description.length).toBeGreaterThan(20);
      expect(meta.url).toBe(`${SITE_ORIGIN}/games/real-quiz/${slug}/`);
      expect(meta.image.startsWith(`${SITE_ORIGIN}/games/real-quiz/og/`)).toBe(
        true,
      );
    }
  });

  it('renders Open Graph, Twitter and canonical tags with escaping', () => {
    const tags = renderMetaTags({
      title: 'Rock & Roll "Live" — Real Quiz',
      description: "L'Office <UK> & friends",
      url: 'https://www.johnyorke.me/games/real-quiz/rock/',
      image: 'https://www.johnyorke.me/games/real-quiz/og/rock.png',
      imageAlt: 'Rock & Roll "Live" — Real Quiz',
    });

    expect(tags).toContain(
      '<meta property="og:title" content="Rock &amp; Roll &quot;Live&quot; — Real Quiz" />',
    );
    expect(tags).toContain(
      '<meta name="description" content="L&#039;Office &lt;UK&gt; &amp; friends" />',
    );
    expect(tags).toContain('<meta property="og:type" content="website" />');
    expect(tags).toContain('<meta property="og:site_name" content="Real Quiz" />');
    expect(tags).toContain(
      '<meta property="og:image" content="https://www.johnyorke.me/games/real-quiz/og/rock.png" />',
    );
    expect(tags).toContain(
      '<meta property="og:image:width" content="1200" />',
    );
    expect(tags).toContain(
      '<meta property="og:image:height" content="630" />',
    );
    expect(tags).toContain(
      '<meta name="twitter:card" content="summary_large_image" />',
    );
    expect(tags).toContain(
      '<link rel="canonical" href="https://www.johnyorke.me/games/real-quiz/rock/" />',
    );
  });

  it('replaces the title and metadata block in a page', () => {
    const html = [
      '<!doctype html>',
      '<html>',
      '  <head>',
      '    <title>Real Quiz</title>',
      `    ${META_START_MARKER}`,
      '    <meta name="description" content="old" />',
      `    ${META_END_MARKER}`,
      '  </head>',
      '  <body><script type="module" src="/assets/index.js"></script></body>',
      '</html>',
    ].join('\n');

    const output = applyMeta(html, quizMeta(TINTIN_QUIZ, 'og/tintin.png'));
    expect(output).toContain('<title>The Tintin Books of Hergé — Real Quiz</title>');
    expect(output).not.toContain('content="old"');
    expect(output).toContain(
      '<meta property="og:url" content="https://www.johnyorke.me/games/real-quiz/tintin/" />',
    );
    expect(output).toContain(
      '<script type="module" src="/assets/index.js"></script>',
    );
  });

  it('throws when the metadata markers are missing', () => {
    expect(() => applyMeta('<html><head><title>x</title></head></html>', landingMeta())).toThrow(
      /page-meta markers/,
    );
  });

  it('keeps the page-meta markers in index.html for the build plugin', () => {
    const html = readFileSync(join(process.cwd(), 'index.html'), 'utf8');
    expect(html).toContain(META_START_MARKER);
    expect(html).toContain(META_END_MARKER);
  });
});
