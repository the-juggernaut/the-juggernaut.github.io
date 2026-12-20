import { element } from '../dom.js';
function setupHistory(data) {
    const history = element('.history');
    const months = element('#months');
    const days = element('#days');
    const date = element('#date');
    const dayFormat = new Intl.DateTimeFormat('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC',
    });
    const start = Date.parse(data.start);
    const cells = data.contributions.map((n, i) => {
        const day = new Date(start + i * 86400000);
        if ((day.getUTCDate() === 1 && day.getUTCMonth() % 2 === 1) || !i) {
            const label = document.createElement('span');
            label.textContent = day.toLocaleString('en', { month: 'short', timeZone: 'UTC' });
            label.style.gridColumn = Math.floor(i / 7) + 1 + ' / span 3';
            months.append(label);
        }
        const cell = document.createElement('i');
        cell.dataset.index = String(i);
        cell.dataset.level = String([1, 4, 8, 15].filter((min) => n >= min).length);
        cell.dataset.date = dayFormat.format(day);
        cell.title = cell.dataset.date + ' · ' + n + (n === 1 ? ' contribution' : ' contributions');
        days.append(cell);
        return cell;
    });
    let index = -1;
    function inspect(i) {
        cells[index]?.classList.remove('active');
        index = i;
        const cell = cells[i];
        cell?.classList.add('active');
        date.value = cell ? cell.title : 'Aug 2025 – Dec 2026';
    }
    element('#total').textContent =
        data.contributions.reduce((sum, n) => sum + n, 0).toLocaleString('en-US') + ' contributions';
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
    element('figure').hidden = false;
}
export async function loadHistory() {
    const response = await fetch('./activity.json');
    if (!response.ok)
        throw new Error(`Activity request failed (${response.status})`);
    setupHistory(await response.json());
}
