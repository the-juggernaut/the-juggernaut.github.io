import { element } from '../dom.js';
import { isDaytime, skyPosition, type Orb } from './sky.js';
import { Flock } from './simulation.js';
import { FlockRenderer } from './renderer.js';

class FlockController {
  private readonly flock = new Flock();
  private readonly canvas = element<HTMLCanvasElement>('#sky');
  private readonly renderer = new FlockRenderer(this.canvas);
  private readonly heading = element('h1');
  private readonly main = element('main');
  private readonly controls = element('#flock');
  private readonly motion = element('#motion');
  private readonly speed = element<HTMLInputElement>('#speed');
  private readonly grouping = element<HTMLInputElement>('#grouping');
  private readonly orbLink = element('#orb-link');
  private readonly preview = element('#repo-preview');
  private readonly reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  private running = !this.reducedMotion.matches;
  private day = isDaytime();
  private orb!: Orb;
  private frame = 0;
  private lastTime = 0;

  start() {
    this.controls.hidden = false;
    this.resize();
    this.reset();
    this.setRunning(this.running);
    this.motion.onclick = () => this.setRunning(!this.running);
    element('#reset').onclick = () => this.reset();
    this.preview.addEventListener('toggle', () => this.positionPreview());
    document.addEventListener('click', (event) => this.onClick(event));
    window.addEventListener('resize', () => this.resize());
    window.addEventListener('scroll', () => this.measure(), { passive: true });
    document.fonts.ready.then(() => this.measure());
    document.addEventListener('visibilitychange', () => this.setRunning(this.running));
    this.reducedMotion.addEventListener('change', () =>
      this.setRunning(!this.reducedMotion.matches),
    );
    window.addEventListener('themechange', () => {
      this.renderer.updateColors();
      this.draw();
    });
    setInterval(() => {
      const current = isDaytime();
      if (this.day === current) return;
      this.day = current;
      if (!this.running) this.draw();
    }, 30000);
  }

  private resize() {
    const { clientWidth: width, clientHeight: height } = this.canvas;
    if (!width || !height) return;
    this.flock.resize(width, height);
    this.renderer.resize(width, height);
    this.measure();
  }

  private positionPreview() {
    const { preview, orb } = this;
    const { clientWidth: width, clientHeight: height } = this.canvas;
    const left = Math.max(
      16,
      Math.min(orb.x - preview.offsetWidth / 2, width - preview.offsetWidth - 16),
    );
    const top = Math.max(
      12,
      Math.min(orb.y + orb.r * 1.7 + 10, height - preview.offsetHeight - 12),
    );
    preview.style.left = left + 'px';
    preview.style.top = top + 'px';
  }

  private measure() {
    const { orbLink, heading, preview, main, controls } = this;
    const { clientWidth: width, clientHeight: height } = this.canvas;
    const orb = skyPosition(width, height, heading.getBoundingClientRect());
    this.orb = orb;
    orbLink.hidden = false;
    orbLink.style.left = orb.x + 'px';
    orbLink.style.top = orb.y + 'px';
    orbLink.style.width = orbLink.style.height = Math.ceil(orb.r * 3.4) + 'px';
    if (preview.matches(':popover-open')) this.positionPreview();

    this.renderer.measure([...main.children, controls]);
    this.draw(true);
  }

  private onClick(event: MouseEvent) {
    if (!(event.target instanceof Element)) return;
    if (
      event.target.closest('a, button, #flock, #repo-preview') ||
      window.getSelection()?.toString()
    )
      return;
    const { clientX: x, clientY: y } = event;
    const hitRadius = event instanceof PointerEvent && event.pointerType === 'touch' ? 26 : 18;

    this.flock.edit(x, y, hitRadius, this.running);
    this.draw(true);
  }

  private reset() {
    this.flock.reset();
    this.draw(true);
  }

  private draw(layoutChanged = false) {
    if (layoutChanged) {
      for (const bird of this.flock.birds) bird.keepClear(this.orb);
    }
    this.renderer.draw(this.flock.birds, this.orb, this.day);
  }

  private animate = (now: number) => {
    this.frame = requestAnimationFrame(this.animate);
    const elapsed = now - this.lastTime;
    if (elapsed < 1000 / 60 - 1) return;
    this.lastTime = now;
    const dt = Math.min(elapsed / 1000, 0.05) * this.speed.valueAsNumber;
    this.flock.step(dt, this.grouping.valueAsNumber, this.orb);
    this.draw();
  };

  private setRunning(value: boolean) {
    this.running = value;
    this.motion.textContent = value ? 'pause' : 'play';
    cancelAnimationFrame(this.frame);
    this.lastTime = performance.now();
    if (value && !document.hidden) this.frame = requestAnimationFrame(this.animate);
  }
}

new FlockController().start();
