"use strict";
function deg2rad(deg) {
    return deg * Math.PI / 180;
}
class Vec2 {
    x;
    y;
    constructor(x = 0, y = 0) {
        this.x = x;
        this.y = y;
    }
    len() {
        return Math.hypot(this.x, this.y);
    }
    copy() {
        return new Vec2(this.x, this.y);
    }
    neg() {
        return new Vec2(-this.x, -this.y);
    }
    unit() {
        return this.div(this.len());
    }
    add(other) {
        return new Vec2(this.x + other.x, this.y + other.y);
    }
    sub(other) {
        return new Vec2(this.x - other.x, this.y - other.y);
    }
    mul(k) {
        return new Vec2(this.x * k, this.y * k);
    }
    div(k) {
        return new Vec2(this.x / k, this.y / k);
    }
}
class Vec3 {
    x;
    y;
    z;
    constructor(x = 0, y = 0, z = 0) {
        this.x = x;
        this.y = y;
        this.z = z;
    }
    copy() {
        return new Vec3(this.x, this.y, this.z);
    }
    neg() {
        return new Vec3(-this.x, -this.y, -this.z);
    }
    add(other) {
        return new Vec3(this.x + other.x, this.y + other.y, this.z + other.z);
    }
    sub(other) {
        return new Vec3(this.x - other.x, this.y - other.y, this.z - other.z);
    }
    mul(k) {
        return new Vec3(this.x * k, this.y * k, this.z * k);
    }
    div(k) {
        return new Vec3(this.x / k, this.y / k, this.z / k);
    }
    proj() {
        return new Vec2(this.x / this.z, this.y / this.z);
    }
    pm() {
        return new Vec3(this.y, this.z, this.x);
    }
    rotX(t) {
        t = deg2rad(t);
        const c = Math.cos(t);
        const s = Math.sin(t);
        return new Vec3(this.x, this.y * c - this.z * s, this.y * s + this.z * c);
    }
    rotY(t) {
        t = deg2rad(t);
        const c = Math.cos(t);
        const s = Math.sin(t);
        return new Vec3(this.x * c + this.z * s, this.y, this.z * c - this.x * s);
    }
    rotZ(t) {
        t = deg2rad(t);
        const c = Math.cos(t);
        const s = Math.sin(t);
        return new Vec3(this.x * c - this.y * s, this.x * s + this.y * c, this.z);
    }
}
function cs(Td, T2, dt) {
    const C = Math.cosh(T2 / Td);
    const S = Math.sinh(T2 / Td);
    const a = dt / Td;
    return {
        c: (Math.cosh(a) - C) * Td / S,
        s: (Math.sinh(a) - S * dt / T2) / (C / Td - S / T2)
    };
}
function interpolate(t, Td, t0, p0, v0, t1, p1, v1) {
    const T = t1 - t0;
    const v = p1.sub(p0).div(T);
    const { c, s } = cs(Td, T / 2, t - (t0 + t1) / 2);
    return p0.add(v.mul(t - t0)).add(v1.sub(v0).mul(c / 2)).add(v0.add(v1).div(2).sub(v).mul(s));
}
