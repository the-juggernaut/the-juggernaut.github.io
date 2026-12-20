import { element } from '../dom.js';
import { summarize } from './activity.js';
function setupHistory(data) {
    const snapshot = summarize(data);
    const history = element('.history');
    history.style.setProperty('--weeks', String(snapshot.weeks));
    const months = element('#months');
    const days = element('#days');
    const date = element('#date');
    const dayFormat = new Intl.DateTimeFormat('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC',
    });
    const end = element('#snapshot-end');
    end.dateTime = data.end;
    end.textContent = dayFormat.format(new Date(data.end));
    const cells = snapshot.days.map(({ date: day, count, level }, i) => {
        if ((day.getUTCDate() === 1 && day.getUTCMonth() % 2 === 1) || !i) {
            const label = document.createElement('span');
            label.textContent = day.toLocaleString('en', { month: 'short', timeZone: 'UTC' });
            label.style.gridColumn = String(Math.floor(i / 7) + 1);
            months.append(label);
        }
        const cell = document.createElement('i');
        cell.dataset.index = String(i);
        cell.dataset.level = String(level);
        cell.title = `${dayFormat.format(day)} · ${count} ${count === 1 ? 'contribution' : 'contributions'}`;
        days.append(cell);
        return cell;
    });
    let index = -1;
    function inspect(i) {
        cells[index]?.classList.remove('active');
        index = i;
        const cell = cells[i];
        cell?.classList.add('active');
        date.value = cell ? cell.title : snapshot.range;
    }
    element('#total').textContent = snapshot.total.toLocaleString('en-US') + ' contributions';
    inspect(-1);
    history.onpointerover = (event) => {
        if (event.target instanceof HTMLElement && event.target.dataset.index)
            inspect(Number(event.target.dataset.index));
    };
    history.onpointerleave = (event) => {
        if (event.pointerType === 'mouse')
            inspect(-1);
    };
    const arrows = {
        ArrowRight: 7,
        ArrowLeft: -7,
        ArrowDown: 1,
        ArrowUp: -1,
    };
    history.onkeydown = (event) => {
        const delta = arrows[event.key];
        if (!delta)
            return;
        event.preventDefault();
        inspect(index < 0 ? 0 : Math.max(0, Math.min(cells.length - 1, index + delta)));
        cells[index].scrollIntoView({ block: 'nearest', inline: 'nearest' });
    };
    element('#activity').hidden = false;
}
export async function loadHistory() {
    const response = await fetch('./activity.json');
    if (!response.ok)
        throw new Error(`Activity request failed (${response.status})`);
    setupHistory(await response.json());
}
