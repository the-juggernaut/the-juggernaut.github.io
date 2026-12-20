import { loadHistory } from './history.js';
import { element } from '../dom.js';
import { Survey } from './survey.js';
import changes from './previews/changes.js';
import dimensions from './previews/dimensions.js';
import agent from './previews/agent.js';

const survey = new Survey();
const dialog = element<HTMLDialogElement>('#preview');
const previews = { changes, dimensions, agent };

for (const [name, mount] of Object.entries(previews)) {
  const button = element(`[data-preview="${name}"]`);
  button.onclick = () => {
    element('#preview-title').textContent = button.textContent;
    mount(element('#preview-body'), survey);
    dialog.showModal();
  };
}

loadHistory().catch(console.error);
