import { GAMES_PATH, QUIZ_BASE_PATH } from '../config';
import {
  QUIZZES,
  QUIZ_SLUGS,
  quizForSlug,
  quizPath,
  quizSlugFromPath,
} from '../quizzes';
import {
  comparisonFor,
  createQuizState,
  currentQuestion,
  currentRecord,
  nextQuestion,
  overrideCurrentAnswer,
  resultFor,
  scoreState,
  startQuiz,
  submitAnswer,
  tierFor,
} from '../quiz/game';
import type { Quiz, QuizState, Screen } from '../types';

type FocusTarget = 'input' | 'feedback' | 'summary' | null;

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function bestScoreKey(quizId: string): string {
  return `real-quiz:${quizId}:best`;
}

function readBestScore(quizId: string): number | null {
  try {
    const raw = window.localStorage.getItem(bestScoreKey(quizId));
    if (raw === null) {
      return null;
    }
    const parsed = Number.parseInt(raw, 10);
    return Number.isFinite(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function writeBestScore(quizId: string, score: number): void {
  try {
    window.localStorage.setItem(bestScoreKey(quizId), String(score));
  } catch {
    // Storage can be unavailable (private browsing); the quiz still works.
  }
}

function pageShell(content: string, progress: number | null): string {
  const bar =
    progress === null
      ? ''
      : `
        <div
          class="progress-track"
          role="progressbar"
          aria-label="Quiz progress"
          aria-valuemin="0"
          aria-valuemax="100"
          aria-valuenow="${progress}"
        >
          <span class="progress-fill" style="width: ${progress}%"></span>
        </div>`;

  return `
    <div class="page">
      ${bar}
      <header class="site-header">
        <a class="wordmark" href="${QUIZ_BASE_PATH}">Real Quiz</a>
        <a class="header-link" href="${GAMES_PATH}">All games</a>
      </header>
      <main class="stage">${content}</main>
    </div>
  `;
}

function quizListHtml(): string {
  const items = QUIZ_SLUGS.map((slug) => {
    const quiz = QUIZZES[slug];
    if (quiz === undefined) {
      return '';
    }
    const count = quiz.questions.length;
    return `
      <li>
        <a class="quiz-link" href="${quizPath(slug, QUIZ_BASE_PATH)}">
          <span class="quiz-link-body">
            <span class="quiz-link-title">${escapeHtml(quiz.subject)}</span>
            <span class="quiz-link-meta">${count} ${count === 1 ? 'question' : 'questions'} · ${escapeHtml(quiz.source)}</span>
          </span>
          <span class="quiz-link-arrow" aria-hidden="true">→</span>
        </a>
      </li>
    `;
  }).join('');

  return `<ul class="quiz-list">${items}</ul>`;
}

function renderLanding(): string {
  return pageShell(
    `
      <section class="screen landing">
        <h1 class="hero">Real Quiz</h1>
        <p class="lead">
          Questions from Mastermind specialist subjects, turned into a simple
          quiz. Type your answers — close enough counts.
        </p>
        ${quizListHtml()}
      </section>
    `,
    null,
  );
}

function renderNotFound(slug: string): string {
  return pageShell(
    `
      <section class="screen landing">
        <p class="kicker">Not found</p>
        <h1 class="screen-title">No quiz here</h1>
        <p class="lead">
          There isn't a quiz at “${escapeHtml(slug)}”. Try one of these instead.
        </p>
        ${quizListHtml()}
      </section>
    `,
    null,
  );
}

export function mount(root: HTMLElement): void {
  const slug = quizSlugFromPath(window.location.pathname, QUIZ_BASE_PATH);
  const quiz = quizForSlug(slug);

  if (quiz !== null) {
    document.title = `${quiz.subject} — Real Quiz`;
    new QuizApp(root, quiz);
    return;
  }

  if (slug === null) {
    document.title = 'Real Quiz';
    root.innerHTML = renderLanding();
  } else {
    document.title = 'Quiz not found — Real Quiz';
    root.innerHTML = renderNotFound(slug);
  }
}

export class QuizApp {
  private readonly root: HTMLElement;
  private readonly quiz: Quiz;
  private state: QuizState = createQuizState();
  private bestScore: number | null;
  private newBest = false;
  private previousScreen: Screen | null = null;
  private focusTarget: FocusTarget = null;

  constructor(root: HTMLElement, quiz: Quiz) {
    this.root = root;
    this.quiz = quiz;
    this.bestScore = readBestScore(quiz.id);
    this.root.addEventListener('click', this.handleClick);
    this.root.addEventListener('submit', this.handleSubmit);
    window.addEventListener('keydown', this.handleKeyDown);
    this.render();
  }

  private handleClick = (event: MouseEvent): void => {
    const target = event.target;
    if (!(target instanceof Element)) {
      return;
    }

    const actionElement = target.closest<HTMLElement>('[data-action]');
    if (actionElement === null) {
      return;
    }

    switch (actionElement.dataset.action) {
      case 'start':
      case 'restart':
        this.start();
        break;
      case 'pass':
        if (this.state.screen === 'question') {
          this.submit('');
        }
        break;
      case 'override':
        this.state = overrideCurrentAnswer(this.state);
        this.focusTarget = 'feedback';
        this.render();
        break;
      case 'next':
        this.advance();
        break;
      default:
        break;
    }
  };

  private handleSubmit = (event: SubmitEvent): void => {
    const form = event.target;
    if (!(form instanceof HTMLFormElement) || form.dataset.form !== 'answer') {
      return;
    }

    event.preventDefault();
    const input = form.querySelector<HTMLInputElement>('#answer-input');
    if (input === null) {
      return;
    }

    if (input.value.trim().length === 0) {
      input.focus();
      return;
    }

    this.submit(input.value);
  };

  private handleKeyDown = (event: KeyboardEvent): void => {
    if (event.key !== 'Enter' || event.defaultPrevented) {
      return;
    }
    if (event.metaKey || event.ctrlKey || event.altKey) {
      return;
    }

    const target = event.target;
    if (
      target instanceof Element &&
      target.closest('button, a, input, textarea, select') !== null
    ) {
      return;
    }

    if (this.state.screen === 'intro') {
      event.preventDefault();
      this.start();
    } else if (this.state.screen === 'feedback') {
      event.preventDefault();
      this.advance();
    }
  };

  private start(): void {
    this.state = startQuiz();
    this.newBest = false;
    this.focusTarget = 'input';
    this.render();
  }

  private submit(rawAnswer: string): void {
    const outcome = submitAnswer(this.quiz, this.state, rawAnswer);
    this.state = outcome.state;
    this.focusTarget = 'feedback';
    this.render();
  }

  private advance(): void {
    if (this.state.screen !== 'feedback') {
      return;
    }

    const next = nextQuestion(this.quiz, this.state);
    this.state = next;

    if (next.screen === 'summary') {
      const score = scoreState(next);
      if (this.bestScore === null || score > this.bestScore) {
        this.bestScore = score;
        this.newBest = true;
        writeBestScore(this.quiz.id, score);
      } else {
        this.newBest = false;
      }
      this.focusTarget = 'summary';
    } else {
      this.focusTarget = 'input';
    }

    this.render();
  }

  private progressPercent(): number | null {
    if (this.state.screen === 'intro') {
      return null;
    }

    const total = this.quiz.questions.length;
    if (total === 0) {
      return 100;
    }
    return Math.round((this.state.answers.length / total) * 100);
  }

  private introCopy(): string {
    if (this.quiz.intro !== undefined) {
      return this.quiz.intro;
    }
    const total = this.quiz.questions.length;
    return `${total} ${total === 1 ? 'question' : 'questions'} on ${this.quiz.subject}, as put to ${this.quiz.expertName} on Celebrity Mastermind. Type your answers — close enough counts.`;
  }

  private render(): void {
    const previousScreen = this.previousScreen;
    let content = '';

    switch (this.state.screen) {
      case 'intro':
        content = this.renderIntro();
        break;
      case 'question':
        content = this.renderQuestion();
        break;
      case 'feedback':
        content = this.renderFeedback();
        break;
      case 'summary':
        content = this.renderSummary();
        break;
    }

    this.root.innerHTML = pageShell(content, this.progressPercent());

    this.previousScreen = this.state.screen;
    if (previousScreen !== null && previousScreen !== this.state.screen) {
      window.scrollTo(0, 0);
    }
    this.applyFocus();
  }

  private applyFocus(): void {
    const target = this.focusTarget;
    this.focusTarget = null;

    if (target === null) {
      return;
    }

    if (target === 'input') {
      const input = this.root.querySelector<HTMLInputElement>('#answer-input');
      const finePointer = window.matchMedia(
        '(hover: hover) and (pointer: fine)',
      ).matches;

      if (input !== null && finePointer) {
        input.focus({ preventScroll: true });
        return;
      }

      this.root
        .querySelector<HTMLElement>('#question-heading')
        ?.focus({ preventScroll: true });
      return;
    }

    if (target === 'feedback') {
      this.root
        .querySelector<HTMLElement>('#feedback-heading')
        ?.focus({ preventScroll: true });
      return;
    }

    if (target === 'summary') {
      this.root
        .querySelector<HTMLElement>('#summary-heading')
        ?.focus({ preventScroll: true });
    }
  }

  private renderIntro(): string {
    const total = this.quiz.questions.length;
    const best =
      this.bestScore === null
        ? '—'
        : `${Math.min(this.bestScore, total)}/${total}`;

    return `
      <section class="screen intro" aria-labelledby="intro-title">
        <p class="kicker">Specialist subject</p>
        <h1 id="intro-title" class="screen-title">${escapeHtml(this.quiz.subject)}</h1>
        <p class="lead">${escapeHtml(this.introCopy())}</p>
        <p class="meta">
          <span>${total} questions</span>
          <span aria-hidden="true">·</span>
          <span>${escapeHtml(this.quiz.expertName)} scored ${this.quiz.expertScore}/${total}</span>
          <span aria-hidden="true">·</span>
          <span>Your best: ${best}</span>
        </p>
        <div class="actions">
          <button type="button" class="btn btn-primary" data-action="start">Start</button>
          <span class="key-hint">press Enter ↵</span>
        </div>
        <p class="footnote">${escapeHtml(this.quiz.source)}</p>
      </section>
    `;
  }

  private renderQuestion(): string {
    const question = currentQuestion(this.quiz, this.state);
    if (question === null) {
      return '';
    }

    const total = this.quiz.questions.length;
    const score = scoreState(this.state);

    return `
      <section class="screen question" aria-labelledby="question-heading">
        <div class="counter">
          <span>Question <strong>${this.state.index + 1}</strong> of ${total}</span>
          <span class="counter-score">${score} ${score === 1 ? 'point' : 'points'}</span>
        </div>
        <h2 id="question-heading" class="question-text" tabindex="-1">
          ${escapeHtml(question.prompt)}
        </h2>
        <form class="answer-form" data-form="answer" novalidate>
          <label class="sr-only" for="answer-input">Your answer</label>
          <input
            id="answer-input"
            class="answer-input"
            name="answer"
            type="text"
            autocomplete="off"
            autocapitalize="words"
            autocorrect="off"
            spellcheck="false"
            enterkeyhint="send"
            maxlength="120"
            placeholder="Type your answer…"
            aria-describedby="answer-hint"
          />
          <p id="answer-hint" class="hint">Capitals and spelling don't matter.</p>
          <div class="actions">
            <button type="submit" class="btn btn-primary">OK</button>
            <button type="button" class="btn btn-text" data-action="pass">Pass</button>
            <span class="key-hint">press Enter ↵</span>
          </div>
        </form>
      </section>
    `;
  }

  private renderFeedback(): string {
    const question = currentQuestion(this.quiz, this.state);
    const record = currentRecord(this.state);
    if (question === null || record === null) {
      return '';
    }

    const total = this.quiz.questions.length;
    const isLast = this.state.index + 1 >= total;
    const tone = record.correct
      ? 'is-correct'
      : record.passed
        ? 'is-passed'
        : 'is-wrong';
    const title = record.correct
      ? record.overridden
        ? 'Counted'
        : 'Correct'
      : record.passed
        ? 'Passed'
        : 'Not quite';
    const icon = record.correct ? '✓' : record.passed ? '–' : '✕';
    const userAnswer = record.passed
      ? 'Passed'
      : escapeHtml(record.response);
    const userRowClass = record.correct
      ? ' is-correct'
      : record.passed
        ? ' is-passed'
        : ' is-wrong';
    const override =
      !record.correct && !record.passed
        ? `<button type="button" class="btn btn-text override" data-action="override">
            That was right — count it
          </button>`
        : '';

    return `
      <section class="screen feedback ${tone}" aria-labelledby="feedback-heading">
        <p class="counter">
          <span>Question <strong>${this.state.index + 1}</strong> of ${total}</span>
        </p>
        <div class="verdict-row">
          <span class="verdict-icon" aria-hidden="true">${icon}</span>
          <h2 id="feedback-heading" class="verdict" tabindex="-1">${title}</h2>
        </div>
        <p class="recap">${escapeHtml(question.prompt)}</p>
        <dl class="answers">
          <div class="answer-row${userRowClass}">
            <dt>You said</dt>
            <dd>${userAnswer}</dd>
          </div>
          <div class="answer-row is-answer">
            <dt>Answer</dt>
            <dd>${escapeHtml(question.answer)}</dd>
          </div>
        </dl>
        ${override}
        <div class="actions">
          <button type="button" class="btn btn-primary" data-action="next">
            ${isLast ? 'See score' : 'Next'}
          </button>
          <span class="key-hint">press Enter ↵</span>
        </div>
      </section>
    `;
  }

  private renderSummary(): string {
    const result = resultFor(this.quiz, this.state);
    const tier = tierFor(result.score, result.total);
    const comparison = comparisonFor(
      result.score,
      this.quiz.expertScore,
      this.quiz.expertName,
      result.total,
    );
    const badge = this.newBest ? '<p class="best-badge">New best score</p>' : '';

    const items = result.records
      .map((record, index) => {
        const question = this.quiz.questions[index];
        if (question === undefined) {
          return '';
        }

        const showAnswer = !record.correct || record.overridden;
        const userAnswer = record.passed
          ? 'Passed'
          : record.response.length > 0
            ? record.response
            : 'No answer';

        return `
          <li class="breakdown-item ${record.correct ? 'is-correct' : 'is-wrong'}">
            <span class="breakdown-mark" aria-hidden="true">${record.correct ? '✓' : '✕'}</span>
            <div class="breakdown-body">
              <p class="breakdown-question">${index + 1}. ${escapeHtml(question.prompt)}</p>
              <p class="breakdown-answer">
                <span class="breakdown-label">You</span>${escapeHtml(userAnswer)}
              </p>
              ${
                showAnswer
                  ? `<p class="breakdown-answer">
                      <span class="breakdown-label">Answer</span>${escapeHtml(question.answer)}
                    </p>`
                  : ''
              }
            </div>
          </li>
        `;
      })
      .join('');

    return `
      <section class="screen summary" aria-labelledby="summary-heading">
        <p class="kicker">You scored</p>
        <div class="score" role="img" aria-label="Score: ${result.score} out of ${result.total}">
          <span class="score-number">${result.score}</span>
          <span class="score-total">/ ${result.total}</span>
        </div>
        <h1 id="summary-heading" class="screen-title" tabindex="-1">
          ${escapeHtml(tier.title)}
        </h1>
        <p class="lead">${escapeHtml(tier.line)}</p>
        <p class="compare">${escapeHtml(comparison.text)}</p>
        ${badge}
        <ol class="breakdown" aria-label="Answer breakdown">${items}</ol>
        <div class="actions actions-stack">
          <button type="button" class="btn btn-primary btn-block" data-action="restart">
            Play again
          </button>
          <a class="btn btn-outline btn-block" href="${GAMES_PATH}">All games</a>
        </div>
        <p class="footnote">${escapeHtml(this.quiz.source)}</p>
      </section>
    `;
  }
}
