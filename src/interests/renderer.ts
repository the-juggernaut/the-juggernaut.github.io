import { drawOrb, type Orb } from './sky.js';
import type { Bird } from './bird.js';

export class FlockRenderer {
  private readonly ink: CanvasRenderingContext2D;
  private birdColor = '';
  private accent = '';
  private moon = '';
  private width = 0;
  private height = 0;
  private protectedAreas: DOMRect[] = [];

  constructor(canvas: HTMLCanvasElement) {
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas 2D is unavailable');
    this.ink = context;
    this.updateColors();
  }

  updateColors() {
    const style = getComputedStyle(document.documentElement);
    this.birdColor = style.getPropertyValue('--ink').trim();
    this.accent = style.getPropertyValue('--accent').trim() || this.birdColor;
    this.moon = style.getPropertyValue('--moon').trim() || this.accent;
  }

  resize(w: number, h: number) {
    this.width = w;
    this.height = h;
    const ink = this.ink;
    // Keep the full-screen canvas near four megapixels on large Retina displays.
    const scale = Math.min(devicePixelRatio, 2, Math.sqrt(4000000 / (w * h)));
    ink.canvas.width = w * scale;
    ink.canvas.height = h * scale;
    ink.setTransform(scale, 0, 0, scale, 0, 0);
  }

  measure(elements: Element[]) {
    this.protectedAreas = elements.map((el) => el.getBoundingClientRect());
  }

  draw(birds: readonly Bird[], orb: Orb, day: boolean) {
    const { ink, width, height, accent, birdColor, protectedAreas } = this;
    ink.clearRect(0, 0, width, height);
    drawOrb(ink, orb, day, day ? accent : this.moon);
    for (const bird of birds) {
      const { x, y } = bird;
      const flap = Math.sin(bird.phase);
      const wing = 3 + 4 * flap;
      ink.save();
      if (
        protectedAreas.some(
          (rect) =>
            x > rect.left - 12 && x < rect.right + 12 && y > rect.top - 8 && y < rect.bottom + 8,
        )
      ) {
        ink.globalAlpha = 0.12;
      }
      ink.translate(x, y);
      ink.rotate(flap * 0.12 + bird.vy * 0.004);
      ink.scale(bird.size, bird.size);
      ink.fillStyle = bird.size > 1.57 ? accent : birdColor;
      ink.beginPath();
      ink.moveTo(-9, -wing);
      ink.bezierCurveTo(-5, -wing - 1, -3, -3, 0, -1);
      ink.bezierCurveTo(3, -3, 5, -wing - 1, 9, -wing);
      ink.quadraticCurveTo(6, 2 - wing, 3, 1);
      ink.quadraticCurveTo(1.5, 1.5, 0, 3.5);
      ink.quadraticCurveTo(-1.5, 1.5, -3, 1);
      ink.quadraticCurveTo(-6, 2 - wing, -9, -wing);
      ink.fill();
      ink.restore();
    }
  }
}
