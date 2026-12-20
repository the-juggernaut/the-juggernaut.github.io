import { element } from '../../dom.js';
import type { Survey } from '../survey.js';

export default function mount(root: HTMLElement, survey: Survey) {
  root.innerHTML = `
    <p>Review an AI-proposed change to a survey question and its eligibility rule.</p>
    <div class="demo">
      <h4>Client request <span>“Include anyone who went to a gig in the last year.”</span></h4>
      <div id="diff">
        <p>Have you been to a gig in the past <del>6 months</del> <ins>12 months</ins>?</p>
        <code>months_since_last_gig ≤ <del>6</del> <ins>12</ins></code>
      </div>
      <div class="actions"><button id="apply">Apply both edits</button><output id="revision">Draft · 2 proposed edits</output></div>
      <p id="impact" aria-live="polite"></p>
    </div>`;

  const diff = element('#diff', root);
  const apply = element('#apply', root);
  const revision = element<HTMLOutputElement>('#revision', root);
  const impact = element('#impact', root);

  function render() {
    const applied = survey.months === 12;
    diff.classList.toggle('applied', applied);
    apply.textContent = applied ? 'Undo edits' : 'Apply both edits';
    revision.value = applied ? 'Draft updated · 2 edits applied' : 'Draft · 2 proposed edits';
    impact.textContent =
      'Last gig ' +
      survey.ageLabel +
      ' → ' +
      (survey.qualifies ? 'show venue question' : 'skip venue question');
  }
  render();
  apply.onclick = () => {
    survey.months = survey.months === 6 ? 12 : 6;
    render();
  };
}
