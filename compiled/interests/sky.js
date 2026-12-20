const hour = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    hourCycle: 'h23',
});
export function isDaytime(now = new Date()) {
    const localHour = Number(hour.format(now));
    return localHour >= 6 && localHour < 18;
}
export function skyPosition(width, height, heading) {
    if (width < 800) {
        return { x: width - 59, y: heading.top + heading.height / 2, r: 14 };
    }
    return { x: width * 0.84, y: height * 0.24, r: Math.min(28, width * 0.023) };
}
export function drawOrb(ctx, orb, day, accent) {
    ctx.save();
    ctx.translate(orb.x, orb.y);
    ctx.scale(orb.r, orb.r);
    ctx.beginPath();
    if (day) {
        ctx.strokeStyle = accent;
        ctx.lineWidth = 0.075;
        ctx.arc(0, 0, 1, 0, Math.PI * 2);
        ctx.stroke();
        ctx.lineCap = 'round';
        ctx.beginPath();
        for (let i = 0; i < 16; i++) {
            ctx.rotate(Math.PI / 8);
            ctx.moveTo(1.24, 0);
            ctx.lineTo(i % 2 ? 1.44 : 1.62, 0);
        }
        ctx.stroke();
    }
    else {
        ctx.fillStyle = accent;
        ctx.rotate(-0.55);
        ctx.arc(0, 0, 1, Math.PI / 2, Math.PI * 1.5);
        ctx.bezierCurveTo(-0.55, -0.55, -0.55, 0.55, 0, 1);
        ctx.fill();
        for (const [x, y, size] of [
            [0.65, -0.25, 0.21],
            [0.15, -0.7, 0.09],
            [0.35, 0.46, 0.12],
        ]) {
            ctx.beginPath();
            ctx.moveTo(x, y - size);
            ctx.quadraticCurveTo(x, y, x + size, y);
            ctx.quadraticCurveTo(x, y, x, y + size);
            ctx.quadraticCurveTo(x, y, x - size, y);
            ctx.quadraticCurveTo(x, y, x, y - size);
            ctx.fill();
        }
    }
    ctx.restore();
}
// Blend into a tangent on approach, then let the flock take over again.
export function steerAround(bird, orb, dt) {
    const dx = bird.x - orb.x, dy = bird.y - orb.y;
    const safe = orb.r * 1.65 + 16;
    const distance = Math.hypot(dx, dy);
    if (distance > safe + 90)
        return;
    const nx = distance ? dx / distance : 1, ny = distance ? dy / distance : 0;
    const inward = -(nx * bird.vx + ny * bird.vy);
    if (distance < safe) {
        bird.x = orb.x + nx * safe;
        bird.y = orb.y + ny * safe;
    }
    if (inward <= 0)
        return;
    const turn = Math.sign(nx * bird.vy - ny * bird.vx) || 1;
    const force = inward * Math.min(1, 6 * dt * (1 - (distance - safe) / 90));
    bird.vx += (nx - ny * turn) * force;
    bird.vy += (ny + nx * turn) * force;
}
