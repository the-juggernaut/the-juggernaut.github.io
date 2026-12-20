import { steerAround, type Orb } from './sky.js';

const burstDuration = 0.65;
const separation = 45;

// Signed shortest distance across a wrapping screen.
export function offset(delta: number, span: number) {
  return delta - span * Math.round(delta / span);
}

export class Bird {
  private count = 0;
  private alignX = 0;
  private alignY = 0;
  private repelX = 0;
  private repelY = 0;
  private burst = 0;
  vx: number;
  vy: number;
  phase: number;
  readonly size: number;

  constructor(
    public x: number,
    public y: number,
  ) {
    const angle = Math.random() * 2 * Math.PI;
    this.vx = 55 * Math.cos(angle);
    this.vy = 55 * Math.sin(angle);
    this.phase = Math.random() * 2 * Math.PI;
    this.size = 0.95 + Math.random() * 0.75;
  }

  scatter(dx: number, dy: number, distance: number) {
    this.burst = burstDuration;
    this.vx += (dx / distance) * 90;
    this.vy += (dy / distance) * 90;
  }

  // Accumulate equal and opposite forces before either bird moves.
  interact(
    other: Bird,
    dx: number,
    dy: number,
    reachSquared: number,
    grouping: number,
    cohesion: number,
  ) {
    const squared = dx * dx + dy * dy;
    if (squared > reachSquared) return;
    this.count++;
    other.count++;
    const ax = (other.vx - this.vx) * grouping + dx * cohesion;
    const ay = (other.vy - this.vy) * grouping + dy * cohesion;
    this.alignX += ax;
    this.alignY += ay;
    other.alignX -= ax;
    other.alignY -= ay;
    if (squared < separation * separation) {
      const distance = Math.sqrt(squared);
      const force = (8 * (separation - distance)) / Math.max(distance, 0.1);
      this.repelX -= dx * force;
      this.repelY -= dy * force;
      other.repelX += dx * force;
      other.repelY += dy * force;
    }
  }

  advance(dt: number, width: number, height: number, orb: Orb) {
    const count = this.count || 1;
    this.burst = Math.max(0, this.burst - dt);
    const steer = (1 - this.burst / burstDuration) / count;
    this.vx += (this.alignX * steer + this.repelX) * dt;
    this.vy += (this.alignY * steer + this.repelY) * dt;
    steerAround(this, orb, dt);
    const speed = Math.hypot(this.vx, this.vy) || 1;
    const scale = Math.min(90 + 80 * this.burst, Math.max(52, speed)) / speed;
    this.vx *= scale;
    this.vy *= scale;
    this.x = (this.x + this.vx * dt + width) % width;
    this.y = (this.y + this.vy * dt + height) % height;
    this.phase += dt * (5 + this.size * 1.7);

    this.count = this.alignX = this.alignY = this.repelX = this.repelY = 0;
    this.keepClear(orb);
  }

  keepClear(orb: Orb) {
    steerAround(this, orb, 0);
  }
}
