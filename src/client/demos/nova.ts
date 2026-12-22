import { prefersReducedMotion } from '../motion';
import { find } from './dom';

const typingDelay = 18;

export function mount(root: HTMLElement): void {
  const buttons = Array.from(root.querySelectorAll<HTMLButtonElement>('.questions button'));
  const answers = Array.from(root.querySelectorAll<HTMLElement>('.answers > div'));
  const fullTexts = answers.map((answer) => find(answer, '.answer-text').textContent ?? '');
  const answersBox = find<HTMLElement>(root, '.answers');
  let typingTimer: number | undefined;

  function showDetails(answer: HTMLElement): void {
    find<HTMLElement>(answer, 'blockquote').hidden = false;
    find<HTMLElement>(answer, '.verified').hidden = false;
  }

  // Pendant la frappe, la région live attend la fin pour annoncer la réponse entière
  function finishTyping(answer: HTMLElement): void {
    showDetails(answer);
    answersBox.setAttribute('aria-busy', 'false');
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
      finishTyping(answer);
      return;
    }

    let written = 0;
    text.textContent = '';
    answersBox.setAttribute('aria-busy', 'true');

    typingTimer = window.setInterval(() => {
      written += 1;
      text.textContent = fullText.slice(0, written);

      if (written >= fullText.length) {
        window.clearInterval(typingTimer);
        finishTyping(answer);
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
