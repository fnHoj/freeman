const canvas = document.getElementById("canvas") as HTMLCanvasElement;
const ctx = canvas.getContext("2d")!;
const map = document.getElementById("map") as HTMLCanvasElement;
const mctx = map.getContext("2d")!;

let fl = 320;

function circ(v: Vec3, r: number, f: number = fl) {
    if (v.z <= 0)
        return;
    const p = v.proj();
    ctx.arc(640 + f * p.x, 360 + f * p.y, r, -Math.PI, Math.PI);
}

function segment(v0: Vec3, v1: Vec3, f: number = fl) {
    if (v0.z <= 0) {
        if (v1.z > 0)
            segment(v1, v0);
        return;
    }
    const p0 = v0.proj();
    const p1 = v1.z > 0 ? v1.proj() :
        p0.add(new Vec2(v1.x * v0.z - v0.x * v1.z, v1.y * v0.z - v0.y * v1.z).mul(100));
    ctx.lineCap = "round";
    ctx.moveTo(640 + f * p0.x, 360 + f * p0.y);
    ctx.lineTo(640 + f * p1.x, 360 + f * p1.y);
}

const PUNCH: Vec3[] = [
    new Vec3(0, 0.1, 0),
    new Vec3(0, 0.07, 0.07),
    new Vec3(0, 0, 0.1),
    new Vec3(0, -0.07, 0.07),
    new Vec3(0, -0.1, 0),
    new Vec3(0, -0.07, -0.07),
    new Vec3(0, 0, -0.1),
    new Vec3(0, 0.07, -0.07),
];

const SWING: Vec3[] = [
    new Vec3(0, 0, 0.08),
    new Vec3(0, 0.1, 0.14),
    new Vec3(0, 0.1, -0.06),
    new Vec3(0, 0, -0.12),
    new Vec3(0, -0.1, -0.06),
    new Vec3(0, -0.1, 0.14),
];

function handpos(h: HandNode[], Td: number, t: number): Vec3 {
    let i = 0;
    while (i < h.length && h[i].t <= t)
        i++;
    if (!i)
        return h[0].p.add(h[0].v.mul(Td * Math.expm1((t - h[0].t) / Td)));
    if (i >= h.length)
        return h[h.length - 1].p.sub(h[h.length - 1].v.mul(Td * Math.expm1((h[h.length - 1].t - t) / Td)));
    return interpolate(t, Td,
        h[i - 1].t, h[i - 1].p, h[i - 1].v,
        h[i].t, h[i].p, h[i].v
    );
}

function render_note(n: Note, t: number, ar: number, x: number, y: number, o: number) {
    const d = (n.t - t) / ar;
    if (d > 1 || d < -0.2)
        return;
    if (typeof n.swing === "number") {
        if (d <= 0) {
            const v = SWING.map(v => v.add(new Vec3(1, 0, d * 2)).rotX(n.swing!).rotY(-n.sy).rotZ(n.sx).add(new Vec3(n.x - x, n.y - y, 0)).rotZ(-o).pm());
            const w = (Math.exp(d * 8) - Math.exp(-1.6)) / (1 - Math.exp(-1.6));
            ctx.lineWidth = 4 + 16 * w;
            ctx.strokeStyle = `alpha(from #fff / ${w})`;
            ctx.beginPath();
            for (let i = 0; i < v.length; i++) {
                segment(v[i ? i - 1 : v.length - 1], v[i]);
            }
            ctx.stroke();
            return;
        }
        let v = SWING.map(v => v.rotX(n.swing!).add(new Vec3(1, 0, 0)).rotY(-n.sy).rotZ(n.sx).add(new Vec3(n.x - x, n.y - y, 0)).rotZ(-o).pm());
        ctx.lineWidth = 8;
        ctx.strokeStyle = `alpha(from #f79 / ${1 - d})`;
        ctx.beginPath();
        for (let i = 0; i < v.length; i++) {
            segment(v[i ? i - 1 : v.length - 1], v[i]);
        }
        ctx.stroke();
        v = SWING.map(v => v.rotX(n.swing!).mul(1.1 + d * 4).add(new Vec3(1, 0, 0)).rotY(-n.sy).rotZ(n.sx).add(new Vec3(n.x - x, n.y - y, 0)).rotZ(-o).pm());
        ctx.lineWidth = 4;
        ctx.beginPath();
        for (let i = 0; i < v.length; i++) {
            segment(v[i ? i - 1 : v.length - 1], v[i]);
        }
        ctx.stroke();
    }
    else {
        if (d <= 0) {
            const v = PUNCH.map(v => v.add(new Vec3(1 - d * 2, 0, 0)).rotY(-n.sy).rotZ(n.sx).add(new Vec3(n.x - x, n.y - y, 0)).rotZ(-o).pm());
            const w = (Math.exp(d * 8) - Math.exp(-2.4)) / (1 - Math.exp(-2.4));
            ctx.lineWidth = 4 + 16 * w;
            ctx.strokeStyle = `alpha(from #fff / ${w})`;
            ctx.beginPath();
            for (let i = 0; i < v.length; i++) {
                segment(v[i ? i - 1 : v.length - 1], v[i]);
            }
            ctx.stroke();
            return;
        }
        let v = PUNCH.map(v => v.add(new Vec3(1, 0, 0)).rotY(-n.sy).rotZ(n.sx).add(new Vec3(n.x - x, n.y - y, 0)).rotZ(-o).pm());
        ctx.lineWidth = 8;
        ctx.strokeStyle = `alpha(from #7bf / ${1 - d})`;
        ctx.beginPath();
        for (let i = 0; i < v.length; i++) {
            segment(v[i ? i - 1 : v.length - 1], v[i]);
        }
        ctx.stroke();
        v = PUNCH.map(v => v.mul(1.1 + d * 4).add(new Vec3(1, 0, 0)).rotY(-n.sy).rotZ(n.sx).add(new Vec3(n.x - x, n.y - y, 0)).rotZ(-o).pm());
        ctx.lineWidth = 4;
        ctx.beginPath();
        for (let i = 0; i < v.length; i++) {
            segment(v[i ? i - 1 : v.length - 1], v[i]);
        }
        ctx.stroke();
    }
}

function render_hold(h: Direction[], t: number, b: Beatmap, x: number, y: number, o: number) {
    if (!h || t + b.at < h[0].t)
        return;
    const t1 = (t + b.at) * 2 - h[0].t;
    const v = h.map(d => {
        const {x: hx, y: hy} = stamp(b.trail, d.t);
        return new Vec3(
            Math.sin(deg2rad(d.sx)) * Math.cos(deg2rad(d.sy)) + hy - y,
            Math.sin(deg2rad(d.sy)),
            Math.cos(deg2rad(d.sx)) * Math.cos(deg2rad(d.sy)) + hx - x
        ).rotY(-o);
    });
    let ct = t, e = false, pt = Math.max(t, h[0].t), p = t < h[0].t ? v[0] : null;
    ctx.lineWidth = 16;
    ctx.beginPath();
    while (ct < h[0].t)
        ct += 0.5;
    for (let i = 0; i < h.length - 1; i++) {
        if (t >= h[i + 1].t)
            continue;
        while (ct < h[i + 1].t) {
            const u = (ct - h[i].t) / (h[i + 1].t - h[i].t);
            const p1 = v[i].mul(1 - u).add(v[i + 1].mul(u));
            if (p) {
                segment(p, p1);
                ctx.strokeStyle = `alpha(from #fff / ${
                    t >= h[0].t
                    ? 0.8 * (t1 - pt) / (t1 - t)
                    : 0.2 * (t1 - pt) / b.at})`;
                    ctx.lineWidth = 16;
            }
            else {
                const r = (h[h.length - 1].t - t) / b.at;
                ctx.strokeStyle = `alpha(from #fff / ${r * 8})`;
                ctx.lineWidth = 18 - 6 * (t - Math.floor(t));
                ctx.beginPath();
                circ(p1, 24 - 8 * (t - Math.floor(t)));
            }
            ctx.stroke();
            if (e)
                return;
            ctx.beginPath();
            p = p1;
            pt = ct;
            if ((ct += 0.5) >= t1) {
                ct = t1;
                e = true;
            }
        }
        segment(p!, v[i + 1]);
        p = v[i + 1];
    }
    ctx.strokeStyle = `alpha(from #fff / ${
        t >= h[0].t
        ? 0.8 * (t1 - pt) / (t1 - t)
        : 0.2 * (t1 - pt) / b.at})`;
        ctx.lineWidth = 16;
    ctx.stroke();
}

function render_trailnode(tr: TrailNode, t: number, ct: number, b: Beatmap, x: number, y: number, o: number) {
    const td = 0.5 * b.at;
    const rt = 0.8;
    const pt1 = tr.at(tr.t1);
    const ct1 = ct + td;
    const p0 = tr.at(ct);
    const p1 = tr.at(ct1);
    if (ct >= tr.t1 || ct1 < tr.t0)
        return;
    let pl0 = ct < tr.t0
        ? new Vec3(tr.y0 + rt * Math.cos(deg2rad(tr.o0)) - y, 1 - (tr.t0 - ct) / td, tr.x0 - rt * Math.sin(deg2rad(tr.o0)) - x).rotY(-o)
        : new Vec3(p0.y + rt * Math.cos(deg2rad(p0.o)) - y, 1, p0.x - rt * Math.sin(deg2rad(p0.o)) - x).rotY(-o);
    let pl1 = ct1 < tr.t1
        ? new Vec3(p1.y + rt * Math.cos(deg2rad(p1.o)) - y, 0, p1.x - rt * Math.sin(deg2rad(p1.o)) - x).rotY(-o)
        : new Vec3(pt1.y + rt * Math.cos(deg2rad(pt1.o)) - y, (ct1 - tr.t1) / td, pt1.x - rt * Math.sin(deg2rad(pt1.o)) - x).rotY(-o);
    if (rt * deg2rad(p0.w) < p0.v) {
        segment(pl0, pl1);
        pl0.y *= -1;
        pl1.y *= -1;
        segment(pl0, pl1);
    }
    pl0 = ct < tr.t0
        ? new Vec3(tr.y0 - rt * Math.cos(deg2rad(tr.o0)) - y, 1 - (tr.t0 - ct) / td, tr.x0 + rt * Math.sin(deg2rad(tr.o0)) - x).rotY(-o)
        : new Vec3(p0.y - rt * Math.cos(deg2rad(p0.o)) - y, 1, p0.x + rt * Math.sin(deg2rad(p0.o)) - x).rotY(-o);
    pl1 = ct1 < tr.t1
        ? new Vec3(p1.y - rt * Math.cos(deg2rad(p1.o)) - y, 0, p1.x + rt * Math.sin(deg2rad(p1.o)) - x).rotY(-o)
        : new Vec3(pt1.y - rt * Math.cos(deg2rad(pt1.o)) - y, (ct1 - tr.t1) / td, pt1.x + rt * Math.sin(deg2rad(pt1.o)) - x).rotY(-o);
    if (rt * deg2rad(p0.w) > -p0.v) {
        segment(pl0, pl1);
        pl0.y *= -1;
        pl1.y *= -1;
        segment(pl0, pl1);
    }
}

function render_beatmap(b: Beatmap, t: number, hand: boolean = false) {
    const {x, y, o} = stamp(b.trail, t);
    let cx = x, cy = y, co = o;
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, 1280, 720);
    ctx.strokeStyle = "#333";
    ctx.lineWidth = 4;
    mctx.lineCap = "round";
    mctx.fillStyle = "#000";
    mctx.fillRect(0, 0, 350, 350);
    mctx.strokeStyle = "#333";
    mctx.lineWidth = 2;
    mctx.beginPath();
    ctx.beginPath();
    for (let i = 0; i <= 7; i++) {
        segment(new Vec3(-y, 1, i - x).rotY(-o), new Vec3(7 - y, 1, i - x).rotY(-o));
        mctx.moveTo(i * 50, 0);
        mctx.lineTo(i * 50, 350);
    }
    for (let i = 0; i <= 7; i++) {
        segment(new Vec3(i - y, 1, -x).rotY(-o), new Vec3(i - y, 1, 7 - x).rotY(-o));
        mctx.moveTo(0, i * 50);
        mctx.lineTo(350, i * 50);
    }
    ctx.stroke();
    mctx.stroke();
    ctx.lineWidth = 16;
    mctx.strokeStyle = "#444";
    for (let i = 0; i < b.trail.length; i++) {
        mctx.beginPath();
        let t = b.trail[i].t0;
        let {x, y} = stamp(b.trail, t);
        mctx.moveTo(50 * x, 50 * y);
        for (; t < b.trail[i].t1; t++) {
            const {x, y} = stamp(b.trail, t);
            mctx.lineTo(50 * x, 50 * y);
        }
        ({x, y} = stamp(b.trail, b.trail[i].t1));
        mctx.lineTo(50 * x, 50 * y);
        mctx.stroke();
    }
    mctx.strokeStyle = "#fff";
    mctx.lineWidth = 6;
    mctx.beginPath();
    mctx.moveTo(50 * x, 50 * y);
    for (let i = 0.125; i < 1; i += 0.125) {
        const p = stamp(b.trail, t + b.at * i * 3);
        mctx.lineTo(50 * p.x, 50 * p.y);
        mctx.stroke();
        mctx.strokeStyle = `alpha(from #fff / ${1 - i})`;
        mctx.beginPath();
        mctx.moveTo(50 * p.x, 50 * p.y);
        cx = p.x;
        cy = p.y;
        co = p.o;
    }
    mctx.stroke();
    mctx.lineWidth = 2;
    mctx.strokeStyle = "#0ff";
    mctx.moveTo(50 * x, 50 * y);
    mctx.lineTo(50 * (x + Math.cos(deg2rad(o))), 50 * (y + Math.sin(deg2rad(o))));
    mctx.stroke();
    ctx.lineWidth = 16;
    for (let ct = t; ct < t + 2 * b.at; ct += b.at / 2) {
        ctx.strokeStyle = `alpha(from #8fc / ${(1 - (ct - t) / (2 * b.at)) / 2})`;
        ctx.beginPath();
        for (const tr of b.trail)
            render_trailnode(tr, t, ct, b, x, y, o);
        ctx.stroke();
    }
    for (const h of b.holds)
        render_hold(h.nodes, t, b, x, y, o);
    for (let i = b.notes.length - 1; i >= 0; i--)
        render_note(b.notes[i], t, b.at, x, y, o);
    if (hand) {
        const pl = handpos(b.lh, b.at / 8, t).sub(new Vec3(x, y)).pm().rotY(-o);
        const pr = handpos(b.rh, b.at / 8, t).sub(new Vec3(x, y)).pm().rotY(-o);
        ctx.fillStyle = "#0009";
        ctx.beginPath();
        circ(pl, 18);
        circ(pr, 18);
        ctx.fill();
        ctx.fillStyle = "#8fc";
        ctx.beginPath();
        circ(pl, 14);
        ctx.fill();
        ctx.fillStyle = "#fc8";
        ctx.beginPath();
        circ(pr, 14);
        ctx.fill();
    }
}
