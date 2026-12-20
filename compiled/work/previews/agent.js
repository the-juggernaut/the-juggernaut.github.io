import { element } from '../../dom.js';
export default function mount(root) {
    root.innerHTML = `
    <p>Follow a survey from design to programming, then test both paths.</p>
    <div class="demo">
      <h4>“Build a survey about live music.”</h4>
      <ol id="steps" aria-live="polite"></ol>
      <button id="advance">Start task</button>
    </div>`;
    const advance = element('#advance', root);
    const steps = element('#steps', root);
    const stages = [
        [
            'Design · Ask about gigs in the last 12 months. Only ask attendees about venues.',
            'Approve handoff',
        ],
        [
            'Programming · Kept the 12-month window and added a skip rule for non-attendees.',
            'Test both paths',
        ],
        ['QA · Attendees see the venue question. Everyone else skips it.', 'Reset'],
    ];
    advance.onclick = () => {
        const next = stages[steps.children.length];
        if (!next) {
            steps.replaceChildren();
            advance.textContent = 'Start task';
            return;
        }
        const item = document.createElement('li');
        item.textContent = next[0];
        steps.append(item);
        advance.textContent = next[1];
    };
}
