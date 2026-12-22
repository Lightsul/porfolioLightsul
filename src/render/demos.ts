import { estimateRangeKm } from '../client/demos/car-model';
import type { DemoCopy, DemoId } from '../content/types';
import { html, raw, type SafeHtml } from './html';

const initialSpeedKmh = 70;
const roadSecondsAtOneKmh = 28;

const carBody = raw(`
  <path d="M28 118q46-38 120-40 76 0 124 40z" fill="var(--bg)" />
  <path d="M122 78q16-26 38-26 22 0 34 28" />
  <path d="M78 92l-10 26M112 82l-6 36M206 84l8 34" />
  <circle cx="84" cy="126" r="15" fill="var(--panel)" />
  <circle cx="222" cy="126" r="15" fill="var(--panel)" />
`);

function renderCar(copy: DemoCopy['car']): SafeHtml {
  const label = copy.speedLabel.replace('{speed}', String(initialSpeedKmh));

  return html`
    <svg
      class="car-drawing"
      viewBox="0 0 300 150"
      fill="none"
      stroke="currentColor"
      stroke-width="5"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      ${carBody}
      <path class="road" d="M-60 144h420" stroke-dasharray="34 26" />
    </svg>
    <p class="big">
      <output data-range>${estimateRangeKm(initialSpeedKmh)}</output>
      <em>${copy.rangeUnit}</em>
    </p>
    <label>
      <span data-speed-label data-template="${copy.speedLabel}">${label}</span>
      <input
        type="range"
        min="40"
        max="110"
        value="${initialSpeedKmh}"
        data-road-seconds="${roadSecondsAtOneKmh}"
      />
    </label>
    <small>${copy.note}</small>
  `;
}

function renderReceipt(copy: DemoCopy['receipt']): SafeHtml {
  const steps = copy.steps.map(
    (step, index) =>
      html`<li
        class="${index === 0 ? 'is-done' : ''}"
        data-title="${copy.titles[index]}"
        data-button="${copy.buttons[index]}"
      >
        ${step}
      </li>`,
  );

  return html`
    <p class="big">${copy.titles[0]}</p>
    <ol class="steps">
      ${steps}
    </ol>
    <div><button class="button" type="button" data-next>${copy.buttons[0]}</button></div>
  `;
}

function renderNova(copy: DemoCopy['nova']): SafeHtml {
  const questions = copy.questions.map(
    (item) => html`<button type="button" aria-pressed="false">${item.question}</button>`,
  );
  const answers = copy.questions.map(
    (item) =>
      html`<div hidden>
        <p class="answer-text">${item.answer}</p>
        <blockquote hidden>${item.quote}</blockquote>
        <small class="verified" hidden>${copy.verified}</small>
      </div>`,
  );

  return html`
    <p><b>${copy.prompt}</b></p>
    <div class="questions">${questions}</div>
    <div class="answers" aria-live="polite" aria-busy="false">${answers}</div>
    <small>${copy.note}</small>
  `;
}

function renderRents(copy: DemoCopy['rents']): SafeHtml {
  const [firstOption] = copy.options;
  const buttons = copy.options.map(
    (option, index) =>
      html`<button
        type="button"
        aria-pressed="${index === 0}"
        data-value="${option.value}"
        data-percent="${option.percent}"
        data-explanation="${option.explanation}"
      >
        ${option.label}
      </button>`,
  );

  return html`
    <div class="toggle">${buttons}</div>
    <p class="big">
      <output>${firstOption?.value}</output>
      <em>${copy.unit}</em>
    </p>
    <div class="bar"><i></i></div>
    <p class="explanation">${firstOption?.explanation}</p>
  `;
}

function renderRobot(copy: DemoCopy['robot']): SafeHtml {
  return html`
    <p><b>${copy.prompt}</b></p>
    <svg class="drawing-area" role="img" aria-label="${copy.label}">
      <path
        class="robot-line"
        fill="none"
        stroke="var(--soft)"
        stroke-width="7"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <g class="robot">
        <rect x="-21" y="-15" width="42" height="30" rx="6" fill="var(--accent)" />
        <path d="M-13-18h10M5-18h10M-13 18h10M5 18h10" stroke="var(--ink)" stroke-width="7" />
        <circle cx="12" r="4" fill="#ffffff" />
      </g>
    </svg>
    <div><button class="button button-light" type="button" data-replay>${copy.replay}</button></div>
  `;
}

function renderKiosk(copy: DemoCopy['kiosk']): SafeHtml {
  const buttons = copy.items.map(
    (item) =>
      html`<button type="button" data-stock="${item.stock}">
        <b>${item.stock}</b>${item.name}
      </button>`,
  );

  return html`
    <p><b>${copy.prompt}</b></p>
    <div class="kiosk-screen"><div class="snacks">${buttons}</div></div>
    <small>${copy.note}</small>
  `;
}

function renderHand(copy: DemoCopy['hand']): SafeHtml {
  return html`
    <svg
      class="hand-drawing"
      viewBox="60 20 190 156"
      fill="none"
      stroke="currentColor"
      stroke-width="5"
      stroke-linecap="round"
      role="img"
      aria-label="${copy.alt}"
    >
      <path d="M150 156l-42-44M150 156l-22-96M150 156l4-112M150 156l30-100M150 156l54-70" />
      <g fill="var(--accent)" stroke="none">
        <circle cx="150" cy="156" r="10" />
        <circle cx="108" cy="112" r="8" />
        <circle cx="128" cy="60" r="8" />
        <circle cx="154" cy="44" r="8" />
        <circle cx="180" cy="56" r="8" />
        <circle cx="204" cy="86" r="8" />
      </g>
    </svg>
  `;
}

function renderDemoContent(demo: DemoId, copy: DemoCopy): SafeHtml {
  switch (demo) {
    case 'car':
      return renderCar(copy.car);
    case 'receipt':
      return renderReceipt(copy.receipt);
    case 'nova':
      return renderNova(copy.nova);
    case 'rents':
      return renderRents(copy.rents);
    case 'robot':
      return renderRobot(copy.robot);
    case 'kiosk':
      return renderKiosk(copy.kiosk);
    case 'hand':
      return renderHand(copy.hand);
  }
}

export function renderDemo(demo: DemoId, copy: DemoCopy): SafeHtml {
  return html`<div class="stage" data-demo="${demo}">${renderDemoContent(demo, copy)}</div>`;
}
