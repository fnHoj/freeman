function deg2rad(deg: number): number {
    return deg * Math.PI / 180;
}

class Vec2 {
    x: number; y: number;

    constructor(x: number = 0, y: number = 0) {
        this.x = x;
        this.y = y;
    }

    len(): number {
        return Math.hypot(this.x, this.y);
    }
    copy(): Vec2 {
        return new Vec2(this.x, this.y);
    }
    neg(): Vec2 {
        return new Vec2(-this.x, -this.y);
    }
    unit(): Vec2 {
        return this.div(this.len());
    }
    add(other: Vec2): Vec2 {
        return new Vec2(this.x + other.x, this.y + other.y);
    }
    sub(other: Vec2): Vec2 {
        return new Vec2(this.x - other.x, this.y - other.y);
    }
    mul(k: number): Vec2 {
        return new Vec2(this.x * k, this.y * k);
    }
    div(k: number): Vec2 {
        return new Vec2(this.x / k, this.y / k);
    }
}

class Vec3 {
    x: number; y: number; z: number;

    constructor(x: number = 0, y: number = 0, z: number = 0) {
        this.x = x;
        this.y = y;
        this.z = z;
    }

    copy(): Vec3 {
        return new Vec3(this.x, this.y, this.z);
    }
    neg(): Vec3 {
        return new Vec3(-this.x, -this.y, -this.z);
    }
    add(other: Vec3): Vec3 {
        return new Vec3(this.x + other.x, this.y + other.y, this.z + other.z);
    }
    sub(other: Vec3): Vec3 {
        return new Vec3(this.x - other.x, this.y - other.y, this.z - other.z);
    }
    mul(k: number): Vec3 {
        return new Vec3(this.x * k, this.y * k, this.z * k);
    }
    div(k: number): Vec3 {
        return new Vec3(this.x / k, this.y / k, this.z / k);
    }
    proj(): Vec2 {
        return new Vec2(this.x / this.z, this.y / this.z);
    }
    pm(): Vec3 {
        return new Vec3(this.y, this.z, this.x);
    }
    rotX(t: number): Vec3 {
        t = deg2rad(t);
        const c = Math.cos(t);
        const s = Math.sin(t);
        return new Vec3(this.x, this.y * c - this.z * s, this.y * s + this.z * c);
    }
    rotY(t: number): Vec3 {
        t = deg2rad(t);
        const c = Math.cos(t);
        const s = Math.sin(t);
        return new Vec3(this.x * c + this.z * s, this.y, this.z * c - this.x * s);
    }
    rotZ(t: number): Vec3 {
        t = deg2rad(t);
        const c = Math.cos(t);
        const s = Math.sin(t);
        return new Vec3(this.x * c - this.y * s, this.x * s + this.y * c, this.z);
    }
}

function cs(Td: number, T2: number, dt: number) {
    const C = Math.cosh(T2 / Td);
    const S = Math.sinh(T2 / Td);
    const a = dt / Td;
    return {
        c: (Math.cosh(a) - C) * Td / S,
        s: (Math.sinh(a) - S * dt / T2) / (C / Td - S / T2)
    };
}

function interpolate(t: number, Td: number,
        t0: number, p0: Vec3, v0: Vec3,
        t1: number, p1: Vec3, v1: Vec3): Vec3 {
    const T = t1 - t0;
    const v = p1.sub(p0).div(T);
    const {c, s} = cs(Td, T / 2, t - (t0 + t1) / 2);
    return p0.add(v.mul(t - t0)).add(v1.sub(v0).mul(c / 2)).add(v0.add(v1).div(2).sub(v).mul(s));
}
