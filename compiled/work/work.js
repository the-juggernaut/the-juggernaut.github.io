import { loadHistory } from './history.js';
import { element } from '../dom.js';
import { Survey } from './survey.js';
loadHistory().catch(console.error);
const survey = new Survey();
const dialog = element('#preview');
const previews = {
    changes: () => import('./previews/changes.js'),
    dimensions: () => import('./previews/dimensions.js'),
    agent: () => import('./previews/agent.js'),
};
for (const [name, load] of Object.entries(previews)) {
    const button = element(`[data-preview="${name}"]`);
    if (button.disabled)
        continue;
    button.onclick = async () => {
        const { default: mount } = await load();
        if (dialog.open)
            return;
        element('#preview-title').textContent = button.textContent;
        mount(element('#preview-body'), survey);
        dialog.showModal();
    };
}
