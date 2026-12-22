import { prefersReducedMotion } from '../motion';
import { find } from './dom';

const typingDelay = 18;

export function mount(root: HTMLElement): void {
  const buttons = Array.from(root.querySelectorAll<HTMLButtonElement>('.questions button'));
  const answers = Array.from(root.querySelectorAll<HTMLElement>('.answers > div'));
  const fullTexts = answers.map((answer) => find(answer, '.answer-text').textContent ?? '');
  let typingTimer: number | undefined;

  function showDetails(answer: HTMLElement): void {
    find<HTMLElement>(answer, 'blockquote').hidden = false;
    find<HTMLElement>(answer, '.verified').hidden = false;
  }

  function showAnswer(index: number): void {
    window.clearInterval(typingTimer);

    answers.forEach((answer, answerIndex) => {
      answer.hidden = answerIndex !== index;
      find<HTMLElement>(answer, 'blockquote').hidden = true;
      find<HTMLElement>(answer, '.verified').hidden = true;
    });

    const answer = answers[index];
    const fullText = fullTexts[index];

    if (!answer || fullText === undefined) {
      return;
    }

    const text = find(answer, '.answer-text');

    if (prefersReducedMotion()) {
      text.textContent = fullText;
      showDetails(answer);
      return;
    }

    let written = 0;
    text.textContent = '';

    typingTimer = window.setInterval(() => {
      written += 1;
      text.textContent = fullText.slice(0, written);

      if (written >= fullText.length) {
        window.clearInterval(typingTimer);
        showDetails(answer);
      }
    }, typingDelay);
  }

  buttons.forEach((button, index) => {
    button.addEventListener('click', () => {
      buttons.forEach((other) => other.setAttribute('aria-pressed', String(other === button)));
      showAnswer(index);
    });
  });
}
