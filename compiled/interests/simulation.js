import { Bird, offset } from './bird.js';
export class Flock {
    members = [];
    nextScatter = 8;
    radius = 0;
    width = 1;
    height = 1;
    get birds() {
        return this.members;
    }
    resize(width, height) {
        for (const bird of this.members) {
            bird.x *= width / this.width;
            bird.y *= height / this.height;
        }
        this.width = width;
        this.height = height;
        this.radius = Math.min(360, Math.max(135, Math.sqrt(width * height) * 0.21));
    }
    reset() {
        this.members.length = 0;
        const count = this.width < 600 ? 22 : 42;
        const columns = Math.max(1, Math.round(Math.sqrt((count * this.width) / this.height)));
        const rows = Math.ceil(count / columns);
        // Jitter each starting cell so birds begin apart without forming a grid.
        for (let i = 0; i < count; i++) {
            const x = ((i % columns) + 0.2 + Math.random() * 0.6) / columns;
            const y = (Math.floor(i / columns) + 0.2 + Math.random() * 0.6) / rows;
            this.members.push(new Bird(x * this.width, y * this.height));
        }
        this.nextScatter = 8;
    }
    edit(x, y, hitRadius, running) {
        let nearest = -1;
        this.members.forEach((bird, i) => {
            const distance = Math.hypot(bird.x - x, bird.y - y);
            if (distance < hitRadius) {
                nearest = i;
                hitRadius = distance;
            }
        });
        if (nearest >= 0)
            this.members.splice(nearest, 1);
        else if (this.members.length < 100)
            this.members.push(new Bird(x, y));
        if (running)
            this.scatter(x, y);
    }
    scatter(x, y) {
        for (const bird of this.members) {
            const dx = offset(bird.x - x, this.width);
            const dy = offset(bird.y - y, this.height);
            const distance = Math.hypot(dx, dy);
            if (distance && distance <= this.radius)
                bird.scatter(dx, dy, distance);
        }
    }
    step(dt, groupingPercent, orb) {
        const birds = this.members;
        // The midpoint preserves the original flock. Separation stays active even at zero.
        const grouping = groupingPercent / 50;
        const reach = this.radius * (0.55 + 0.45 * grouping);
        const cohesion = 0.85 * grouping * grouping;
        this.nextScatter -= dt;
        if (this.nextScatter <= 0 && birds.length) {
            const center = birds[Math.floor(Math.random() * birds.length)];
            this.scatter(center.x, center.y);
            this.nextScatter = 10 + Math.random() * 6;
        }
        // Every pair reads the same frame's positions and velocities.
        for (let i = 0; i < birds.length; i++) {
            const a = birds[i];
            for (let j = i + 1; j < birds.length; j++) {
                const b = birds[j];
                const dx = offset(b.x - a.x, this.width);
                const dy = offset(b.y - a.y, this.height);
                a.interact(b, dx, dy, reach * reach, grouping, cohesion);
            }
        }
        for (const bird of birds)
            bird.advance(dt, this.width, this.height, orb);
    }
}
