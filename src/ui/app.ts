import { THE_OFFICE_QUIZ } from '../data/the-office';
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

const BEST_SCORE_KEY = 'big-quiz:the-office:best';

type FocusTarget = 'input' | 'feedback' | 'summary' | 'start' | null;

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function readBestScore(): number | null {
  try {
    const raw = window.localStorage.getItem(BEST_SCORE_KEY);
    if (raw === null) {
      return null;
    }
    const parsed = Number.parseInt(raw, 10);
    return Number.isFinite(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function writeBestScore(score: number): void {
  try {
    window.localStorage.setItem(BEST_SCORE_KEY, String(score));
  } catch {
    // Storage can be unavailable (private browsing); the quiz still works.
  }
}

export class App {
  private readonly root: HTMLElement;
  private readonly quiz: Quiz = THE_OFFICE_QUIZ;
  private state: QuizState = createQuizState();
  private bestScore: number | null = readBestScore();
  private newBest = false;
  private previousScreen: Screen | null = null;
  private focusTarget: FocusTarget = null;

  constructor(root: HTMLElement) {
    this.root = root;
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
        this.state = startQuiz();
        this.newBest = false;
        this.focusTarget = 'input';
        this.render();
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
    if (this.state.screen !== 'feedback') {
      return;
    }

    const target = event.target;
    if (
      target instanceof Element &&
      target.closest('button, a, input, textarea, select') !== null
    ) {
      return;
    }

    event.preventDefault();
    this.advance();
  };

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
        writeBestScore(score);
      } else {
        this.newBest = false;
      }
      this.focusTarget = 'summary';
    } else {
      this.focusTarget = 'input';
    }

    this.render();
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

    this.root.innerHTML = `
      <div class="app-shell">
        <div class="backdrop" aria-hidden="true"></div>
        <header class="topbar">
          <div class="brand" aria-label="Big Quiz">
            <span class="brand-mark" aria-hidden="true">BQ</span>
            <span class="brand-name">Big Quiz</span>
          </div>
          <a class="topbar-link" href="/games/">All games</a>
        </header>
        <main class="stage">${content}</main>
      </div>
    `;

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
      return;
    }

    if (target === 'start') {
      this.root
        .querySelector<HTMLElement>('[data-action="start"]')
        ?.focus({ preventScroll: true });
    }
  }

  private renderHud(questionNumber: number): string {
    const total = this.quiz.questions.length;
    const score = scoreState(this.state);

    return `
      <div class="hud">
        <span class="hud-label">Question <strong>${questionNumber}</strong> of ${total}</span>
        <span class="hud-score">${score} ${score === 1 ? 'point' : 'points'}</span>
      </div>
      ${this.renderProgress()}
    `;
  }

  private renderProgress(): string {
    const total = this.quiz.questions.length;
    const answered = this.state.answers.length;

    const segments = this.quiz.questions
      .map((_, index) => {
        const record = this.state.answers[index];
        if (record !== undefined) {
          return `<span class="seg ${record.correct ? 'is-correct' : 'is-wrong'}"></span>`;
        }
        if (index === this.state.index && this.state.screen === 'question') {
          return '<span class="seg is-current"></span>';
        }
        return '<span class="seg"></span>';
      })
      .join('');

    return `
      <div
        class="progress"
        role="progressbar"
        aria-label="Quiz progress"
        aria-valuemin="0"
        aria-valuemax="${total}"
        aria-valuenow="${answered}"
      >${segments}</div>
    `;
  }

  private renderIntro(): string {
    const total = this.quiz.questions.length;
    const best =
      this.bestScore === null
        ? '—'
        : `${Math.min(this.bestScore, total)}/${total}`;

    return `
      <section class="card intro-card" aria-labelledby="intro-title">
        <p class="eyebrow">Specialist subject</p>
        <h1 id="intro-title" class="hero-title">The <em>Office</em></h1>
        <p class="lede">
          Ten questions on Wernham Hogg's finest, as put to
          <strong>${escapeHtml(this.quiz.expertName)}</strong>
          in the 2026 Celebrity Mastermind Christmas special.
        </p>
        <dl class="facts">
          <div>
            <dt>Questions</dt>
            <dd>${total}</dd>
          </div>
          <div>
            <dt>Jimi's score</dt>
            <dd>${this.quiz.expertScore}/${total}</dd>
          </div>
          <div>
            <dt>Your best</dt>
            <dd>${best}</dd>
          </div>
        </dl>
        <button type="button" class="btn btn-primary btn-block" data-action="start">
          Take the chair
        </button>
        <p class="small-print">
          Free-text answers — don't worry about capitals or exact spelling. Close enough counts.
        </p>
        <p class="source">${escapeHtml(this.quiz.source)}</p>
      </section>
    `;
  }

  private renderQuestion(): string {
    const question = currentQuestion(this.quiz, this.state);
    if (question === null) {
      return '';
    }

    const longClass = question.prompt.length > 165 ? ' is-long' : '';

    return `
      <section class="card question-card" aria-labelledby="question-heading">
        ${this.renderHud(this.state.index + 1)}
        <h2
          id="question-heading"
          class="question-text${longClass}"
          tabindex="-1"
        >${escapeHtml(question.prompt)}</h2>
        <form class="answer-form" data-form="answer">
          <label class="input-label" for="answer-input">Your answer</label>
          <input
            id="answer-input"
            class="answer-input"
            name="answer"
            type="text"
            required
            autocomplete="off"
            autocapitalize="words"
            autocorrect="off"
            spellcheck="false"
            enterkeyhint="send"
            maxlength="120"
            placeholder="Type it here…"
            aria-describedby="answer-hint"
          />
          <p id="answer-hint" class="input-hint">
            Capitals, spelling and punctuation are forgiven.
          </p>
          <div class="actions">
            <button type="submit" class="btn btn-primary btn-grow">Lock it in</button>
            <button type="button" class="btn btn-ghost" data-action="pass">Pass</button>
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

    const isLast = this.state.index + 1 >= this.quiz.questions.length;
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
      ? '<em>Passed</em>'
      : escapeHtml(record.response);
    const userRowClass = record.correct
      ? ' is-correct'
      : record.passed
        ? ' is-passed'
        : ' is-wrong';
    const override =
      !record.correct && !record.passed
        ? `<button type="button" class="override-link" data-action="override">
            That was right, actually — count it
          </button>`
        : '';

    return `
      <section class="card feedback-card ${tone}" aria-labelledby="feedback-heading">
        ${this.renderHud(this.state.index + 1)}
        <div class="verdict-row">
          <span class="verdict-icon" aria-hidden="true">${icon}</span>
          <h2 id="feedback-heading" class="verdict-title" tabindex="-1">${title}</h2>
        </div>
        <p class="question-recap">${escapeHtml(question.prompt)}</p>
        <dl class="answer-compare">
          <div class="compare-row${userRowClass}">
            <dt>Your answer</dt>
            <dd>${userAnswer}</dd>
          </div>
          <div class="compare-row is-correct">
            <dt>The answer</dt>
            <dd>${escapeHtml(question.answer)}</dd>
          </div>
        </dl>
        ${override}
        <div class="actions">
          <button type="button" class="btn btn-primary btn-block" data-action="next">
            ${isLast ? 'See my score' : 'Next question'}
          </button>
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
    const percent =
      result.total === 0
        ? 0
        : Math.round((result.score / result.total) * 100);
    const badge = this.newBest
      ? '<p class="best-badge">New personal best</p>'
      : '';

    const items = result.records
      .map((record, index) => {
        const question = this.quiz.questions[index];
        if (question === undefined) {
          return '';
        }

        const showAnswer =
          !record.correct || record.overridden || record.passed;
        const userAnswer = record.passed
          ? 'Passed'
          : record.response.length > 0
            ? record.response
            : 'No answer';

        return `
          <li class="breakdown-item ${record.correct ? 'is-correct' : 'is-wrong'}">
            <span class="mark" aria-hidden="true">${record.correct ? '✓' : '✕'}</span>
            <div class="breakdown-body">
              <p class="breakdown-question">${index + 1}. ${escapeHtml(question.prompt)}</p>
              <p class="breakdown-answer breakdown-yours">
                <span class="lbl">You</span>${escapeHtml(userAnswer)}
              </p>
              ${
                showAnswer
                  ? `<p class="breakdown-answer breakdown-correct">
                      <span class="lbl">Answer</span>${escapeHtml(question.answer)}
                    </p>`
                  : ''
              }
            </div>
          </li>
        `;
      })
      .join('');

    return `
      <section class="card summary-card" aria-labelledby="summary-heading">
        <p class="eyebrow">Quiz complete</p>
        <div
          class="score-ring"
          style="--pct: ${percent}%"
          role="img"
          aria-label="Score: ${result.score} out of ${result.total}"
        >
          <div class="score-ring-inner">
            <span class="score-number">${result.score}</span>
            <span class="score-total">/ ${result.total}</span>
          </div>
        </div>
        <h1 id="summary-heading" class="tier-title" tabindex="-1">
          ${escapeHtml(tier.title)}
        </h1>
        <p class="tier-line">${escapeHtml(tier.line)}</p>
        <p class="compare-line is-${comparison.tone}">${escapeHtml(comparison.text)}</p>
        ${badge}
        <ol class="breakdown" aria-label="Answer breakdown">${items}</ol>
        <div class="actions actions-stack">
          <button type="button" class="btn btn-primary btn-block" data-action="restart">
            Play again
          </button>
          <a class="btn btn-ghost btn-block" href="/games/">Back to games</a>
        </div>
        <p class="source">${escapeHtml(this.quiz.source)}</p>
      </section>
    `;
  }
}
