import './theme.js';
import { element } from './dom.js';

const clock = element<HTMLTimeElement>('#local-time');
const bengaluruTime = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'Asia/Kolkata',
  hour: 'numeric',
  minute: '2-digit',
});

function updateClock() {
  const now = new Date();
  clock.dateTime = now.toISOString();
  clock.textContent = bengaluruTime.format(now);
}

updateClock();
setInterval(updateClock, 10000);
