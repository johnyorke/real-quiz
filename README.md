# Real Quiz

Mastermind specialist subjects turned into a simple, mobile-first quiz. Type
an answer — close enough counts.

Live at <https://www.johnyorke.me/games/real-quiz/> (for example
`/games/real-quiz/the-office/`).

## Adding a quiz

1. Create `src/quizzes/<slug>.ts` exporting a `Quiz` with `id: '<slug>'`
   (lowercase, hyphenated). Use `the-office.ts` as a template.
2. Register it in `src/quizzes/index.ts`.
3. Run `npm test` and `npm run build`.

The build emits `/games/real-quiz/<slug>/` for every registered quiz and the
index page at `/games/real-quiz/` lists them automatically. Pushing to `main`
runs the tests and dispatches `real-quiz-updated` to the blog, which rebuilds
the whole app from source, so no workflow or blog changes are needed for a new
quiz. The blog's games page links once to the Real Quiz menu, which lists every
registered quiz automatically.

## Link previews

Each built page gets its own `<title>`, description, canonical URL, Open Graph
and Twitter tags, generated from the quiz data by the Vite plugin, so shared
links (iMessage, Slack, etc.) show the quiz rather than the app shell. The
preview images live in `public/og/` at 1200×630: `real-quiz.png` is the
fallback, and `og/<slug>.png` is used when present. A new quiz works without a
custom image; add one to give its links a dedicated card.

## Development

```sh
npm install
npm run dev     # http://localhost:5173/games/real-quiz/
npm test
npm run build
npm run preview
```

## Answer matching

Answers ignore case, punctuation, accents and filler lead-ins, accept extra
words, partial answers and small typos, and each question can list extra
accepted variants in `accepted`. A player can also mark a wrong answer as
correct on the feedback screen.
