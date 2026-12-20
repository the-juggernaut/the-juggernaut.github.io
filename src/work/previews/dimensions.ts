import { element } from '../../dom.js';
import type { Survey } from '../survey.js';

export default function mount(root: HTMLElement, survey: Survey) {
  root.innerHTML = `
    <p>Move the slider to test the survey routing. Apply edits in Change Management to extend the window from six months to twelve.</p>
    <div class="demo">
      <h4><label for="months-ago">Last gig · <output id="answer">9 months ago</output></label></h4>
      <input id="months-ago" type="range" min="1" max="18" value="9">
      <output id="route" aria-live="polite"></output>
      <code id="rule"></code>
    </div>`;

  const slider = element<HTMLInputElement>('#months-ago', root);
  const answer = element<HTMLOutputElement>('#answer', root);
  const route = element<HTMLOutputElement>('#route', root);
  const rule = element('#rule', root);

  slider.valueAsNumber = survey.age;
  function render() {
    answer.value = survey.ageLabel;
    route.value = survey.qualifies
      ? 'Q2 · Which venue did you visit most recently?'
      : 'Q3 · What kept you from going to a gig more recently?';
    rule.textContent =
      survey.age +
      (survey.qualifies ? ' ≤ ' : ' > ') +
      survey.months +
      ' months → ' +
      (survey.qualifies ? 'ask about venue' : 'skip venue');
  }
  render();
  slider.oninput = () => {
    survey.age = slider.valueAsNumber;
    render();
  };
}
