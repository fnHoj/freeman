class Direction {
    t: number;
    sx: number;
    sy: number;
    x: number;
    y: number;

    constructor(t: number, sx: number, sy: number, x: number, y: number) {
        this.t = t;
        this.sx = sx;
        this.sy = sy;
        this.x = x;
        this.y = y;
    }
}

class Note extends Direction {
    rh: boolean;
    swing: number | null;
    
    constructor(t: number, sx: number, sy: number, rh: boolean, swing: number | null | undefined, x: number, y: number) {
        super(t, sx, sy, x, y);
        this.rh = rh;
        this.swing = swing ?? null;
    }
}

class Hold {
    rh: boolean;
    nodes: Direction[];

    constructor(rh: boolean, nodes: Direction[]) {
        this.rh = rh;
        this.nodes = nodes;
    }
}

class TrailNode {
    x0: number;
    y0: number;
    v0: number;
    v1: number;
    o0: number;
    o1: number;
    w: number;
    wr: number;
    w2: number;
    t0: number;
    t1: number;
    dt: number;
    a: number;
    b: number;
    dx: number;
    dy: number;

    constructor(x0: number, y0: number, v0: number, v1: number, o0: number, w: number, t0: number, dt: number) {
        this.x0 = x0;
        this.y0 = y0;
        this.v0 = v0;
        this.v1 = v1;
        this.o0 = o0;
        this.w = w;
        this.wr = deg2rad(w);
        this.w2 = this.wr * this.wr;
        this.o1 = o0 + w * dt;
        this.t0 = t0;
        this.dt = dt;
        this.t1 = t0 + dt;
        this.a = (v1 - v0) / dt;
        this.b = this.a / this.w2;
        const c0 = Math.cos(deg2rad(o0));
        const s0 = Math.sin(deg2rad(o0));
        this.dx = x0 - v0 / this.wr * s0 - this.b * c0;
        this.dy = y0 + v0 / this.wr * c0 - this.b * s0;
    }

    at(t: number): {x: number, y: number, o: number, v: number, w: number} {
        t -= this.t0;
        const o = (this.o0 * (this.dt - t) + this.o1 * t) / this.dt;
        const c = Math.cos(deg2rad(o));
        const s = Math.sin(deg2rad(o));
        const v = this.v0 + this.a * t;
        if (this.w) {
            const vr = (this.v0 * (this.dt - t) + this.v1 * t) / (this.wr * this.dt);
            return {o, x: this.dx + vr * s + this.b * c, y: this.dy - vr * c + this.b * s, v, w: this.w};
        }
        const l = (this.v0 + this.a * t / 2) * t
        return {o, x: this.x0 + l * c, y: this.y0 + l * s, v, w: this.w};
    }
}

class HandNode {
    t: number;
    p: Vec3;
    v: Vec3;

    constructor(t: number, p: Vec3, v: Vec3) {
        this.t = t;
        this.p = p;
        this.v = v;
    }
}

function stamp(trail: TrailNode[], t: number, i: number = 0): {x: number, y: number, o: number, v: number, w: number} {
    while (i > 0 && t < trail[i].t0)
        i--;
    while (i + 1 < trail.length && t > trail[i].t1)
        i++;
    return trail[i].at(t);
}

function hold_at(h: Direction[], t: number, tr: TrailNode[], i: number = 0): Vec3 {
    while (i > 0 && t < h[i].t)
        i--;
    while (i + 2 < h.length && t > h[i + 1].t)
        i++;
    const u = (t - h[i].t) / (h[i + 1].t - h[i].t);
    const {x: hx, y: hy} = stamp(tr, t);
    const c0x = Math.cos(deg2rad(h[i].sx));
    const s0x = Math.sin(deg2rad(h[i].sx));
    const c0y = Math.cos(deg2rad(h[i].sy));
    const s0y = Math.sin(deg2rad(h[i].sy));
    const c1x = Math.cos(deg2rad(h[i + 1].sx));
    const s1x = Math.sin(deg2rad(h[i + 1].sx));
    const c1y = Math.cos(deg2rad(h[i + 1].sy));
    const s1y = Math.sin(deg2rad(h[i + 1].sy));
    const p0 = new Vec3(c0x * c0y, s0x * c0y, s0y);
    const p1 = new Vec3(c1x * c1y, s1x * c1y, s1y);
    return p0.mul(1 - u).add(p1.mul(u)).add(new Vec3(hx, hy));
}

class Song {
    title: string;
    artist: string;
    music: string;
    bpm: number;
    offset: number;
    start: number;
    end: number;
    x: number;
    y: number;
    o: number;
    diffs: Beatmap[];

    constructor(title: string, artist: string, music: string, bpm: number, offset: number,
            start: number, end: number, x: number, y: number, o: number, diffs: Beatmap[] = []) {
        this.title = title;
        this.artist = artist;
        this.music = music;
        this.bpm = bpm;
        this.offset = offset;
        this.start = start;
        this.end = end;
        this.x = x;
        this.y = y;
        this.o = o;
        this.diffs = diffs;
    }
}

class Beatmap {
    id: string;
    name: string;
    diff: number;
    rank: number;
    mapper: string;
    at: number;
    trail: TrailNode[];
    notes: Note[];
    holds: Hold[];
    lh: HandNode[];
    rh: HandNode[];
    markers: {t: number, x: number, y: number, o: number, rh: boolean, v: number}[];

    constructor(id: string, name: string, diff: number, rank: number, mapper: string, ar: number) {
        this.id = id;
        this.name = name;
        this.diff = diff;
        this.rank = rank;
        this.mapper = mapper;
        this.at = ar;
        this.trail = [];
        this.notes = [];
        this.holds = [];
        this.lh = [];
        this.rh = [];
        this.markers = [];
    }
};

const rt = 1.2;
const dm = 0.25;

async function load_song(name: string): Promise<Song> {
    const data = await fetch(`beatmaps/${encodeURIComponent(name)}/index.json`).then(res => res.json());
    const song = new Song(data.title, data.artist, data.music, data.bpm, data.offset, data.start, data.end, data.x, data.y, data.o);
    for (const diff of data.diffs) {
        const bdata = await fetch(`beatmaps/${encodeURIComponent(name)}/${encodeURIComponent(diff.id)}.json`).then(res => res.json());
        const beatmap = new Beatmap(diff.id, diff.name, diff.diff, diff.rank, diff.mapper, bdata.ar / (60000 / song.bpm));
        let x = song.x, y = song.y, o = song.o, t = -1e4;
        let v = 0, w = 0, tl = 0, tr = 0, vm0 = 0, vm1 = 0;
        for (const n of bdata.trail) {
            const t1: number = n.t;
            const dt = t1 - t;
            const vn = typeof n.v === "number" ? n.v : v;
            const v1 = n.a ? vn : v;
            const tn = new TrailNode(x, y, v, v1, o, w, t, dt);
            if (dt > 1e-8) {
                beatmap.trail.push(tn);
                vm0 = v - deg2rad(w) * rt;
                vm1 = v1 - deg2rad(w) * rt;
                if (vm0 >= 0 || vm1 >= 0) {
                    let x1 = tl + dt * (vm0 + vm1) / 2;
                    if (vm0 < 0) {
                        tl = 0;
                        x1 = vm1 ** 2 * dt / (2 * (vm1 - vm0));
                    }
                    else if (vm1 < 0) {
                        x1 = tl + vm0 ** 2 * dt / (2 * (vm0 - vm1));
                    }
                    for (let xm = Math.ceil(tl / dm) * dm; xm < x1; xm += dm) {
                        const tm = t + (vm0 === vm1 ? (xm - tl) / vm0 :
                            dt / (vm1 - vm0) * (Math.sqrt(vm0 ** 2 + 2 * (xm - tl) * (vm1 - vm0) / dt) - vm0));
                        const p = tn.at(tm);
                        beatmap.markers.push({
                            t: tm,
                            x: p.x - rt * Math.sin(deg2rad(p.o)),
                            y: p.y + rt * Math.cos(deg2rad(p.o)),
                            o: p.o,
                            rh: true,
                            v: (vm0 * (tm - t) + vm1 * (t1 - tm)) / dt
                        });
                    }
                    tl = vm1 < 0 ? 0 : x1;
                }
                vm0 = v + deg2rad(w) * rt;
                vm1 = v1 + deg2rad(w) * rt;
                if (vm0 >= 0 || vm1 >= 0) {
                    let x1 = tr + dt * (vm0 + vm1) / 2;
                    if (vm0 < 0) {
                        tr = 0;
                        x1 = vm1 ** 2 * dt / (2 * (vm1 - vm0));
                    }
                    else if (vm1 < 0) {
                        x1 = tr + vm0 ** 2 * dt / (2 * (vm0 - vm1));
                    }
                    for (let xm = Math.ceil(tr / dm) * dm; xm < x1; xm += dm) {
                        const tm = t + (vm0 === vm1 ? (xm - tr) / vm0 :
                            dt / (vm1 - vm0) * (Math.sqrt(vm0 ** 2 + 2 * (xm - tr) * (vm1 - vm0) / dt) - vm0));
                        const p = tn.at(tm);
                        beatmap.markers.push({
                            t: tm,
                            x: p.x + rt * Math.sin(deg2rad(p.o)),
                            y: p.y - rt * Math.cos(deg2rad(p.o)),
                            o: p.o,
                            rh: false,
                            v: (vm0 * (tm - t) + vm1 * (t1 - tm)) / dt
                        });
                    }
                    tr = vm1 < 0 ? 0 : x1;
                }
                ({x, y, o} = tn.at(t = t1));
            }
            v = vn;
            if (typeof n.w === "number")
                w = n.w;
        }
        beatmap.trail.push(new TrailNode(x, y, 0, 0, o, 0, t, 1e4));
        tl = tr = -Infinity;
        for (const n of bdata.notes) {
            const {x, y, o} = stamp(beatmap.trail, n.t);
            let p0 = new Vec3(1, 0, 0).rotY(-n.y).rotZ(o + n.x).add(new Vec3(x, y));
            t = n.t;
            beatmap.notes.push(new Note(t, o + n.x, n.y, n.rh, n.swing, x, y));
            if (t > (n.rh ? tr : tl)) {
                (n.rh ? beatmap.rh : beatmap.lh).push(new HandNode(t, p0,
                    (typeof n.swing === "number"
                        ? new Vec3(0, 0, -3.2 / beatmap.at).rotX(n.swing)
                        : new Vec3(3.2 / beatmap.at, 0, 0)
                    ).rotY(-n.y).rotZ(o + n.x)
                ));
            }
            if (n.hold) {
                const hold = [new Direction(n.t, o + n.x, n.y, x, y)];
                for (const h of n.hold) {
                    const {x, y, o} = stamp(beatmap.trail, h.t);
                    let p1 = new Vec3(1, 0, 0).rotY(-h.y).rotZ(o + h.x).add(new Vec3(x, y));
                    let v = p1.sub(p0).div(h.t - t);
                    hold.push(new Direction(h.t, o + h.x, h.y, x, y));
                    (n.rh ? beatmap.rh : beatmap.lh).push(
                        new HandNode(t, p0, v),
                        new HandNode(h.t, p1, v)
                    );
                    p0 = p1;
                    t = h.t;
                }
                beatmap.holds.push(new Hold(n.rh, hold));
                if (n.rh)
                    tr = t;
                else
                    tl = t;
            }
        }
        song.diffs.push(beatmap);
    }
    return song;
}
