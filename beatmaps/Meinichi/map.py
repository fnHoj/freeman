from json import load, dump
from math import sin, cos, degrees, radians, atan2, asin, floor

def note(r: float, a: float, ccw: bool) -> tuple[float, float, float]:
    r = radians(r)
    cr = cos(r)
    r = sin(r)
    a = radians(a)
    ca = cos(a)
    a = sin(a)
    return (
        degrees(atan2(r * a, cr)),
        -degrees(asin(r * ca)),
        degrees((atan2(-cr * ca, a)) if ccw else atan2(cr * ca, -a))
    )

n: list[dict[str, float | bool | list[dict[str, float]]]] = []

with open("source.json") as source:
    for c in load(source):
        try:
            a: float = c["a"]
        except KeyError:
            try:
                n.append({
                    "t": c["t"],
                    "x": c["x"],
                    "y": c["y"],
                    "swing": c["swing"],
                    "rh": c["rh"],
                    "hold": c["hold"]
                })
            except KeyError:
                n.append({
                    "t": c["t"],
                    "x": c["x"],
                    "y": c["y"],
                    "swing": c["swing"],
                    "rh": c["rh"]
                })
        else:
            a1: float = c.get("a1", a)
            ccw: bool = c.get("ccw", a1 < a)
            x, y, swing = note(30, a, ccw)
            hn: dict[str, float | bool | list[dict[str, float]]] = {
                "t": c["t"],
                "x": x,
                "y": y,
                "swing": c.get("swing", swing),
                "rh": c["rh"]
            }
            n.append(hn)
            try:
                T = c["T"]
            except KeyError:
                continue
            hn["hold"] = []
            nh = floor(abs(a1 - a) / 10)
            for i in range(1, nh + 1):
                v: float = i / nh
                x, y, swing = note(30, a * (1 - v) + a1 * v, ccw)
                hn["hold"].append({"t": c["t"] + v * T, "x": x, "y": y}) # pyright: ignore[reportUnknownMemberType, reportAttributeAccessIssue]
            try:
                f: float = c["f"]
            except KeyError:
                continue
            for i in range(1, floor(T * f) + 1):
                dt: float = i / f
                v: float = dt / T
                x, y, swing = note(30, a * (1 - v) + a1 * v, ccw)
                dt = c["t"] + dt
                n.append({
                    "t": dt,
                    "x": x,
                    "y": y,
                    "swing": swing,
                    "rh": c["rh"]
                })

with open("liberity.json", "w") as beatmap:
    dump({
        "ar": 512,
        "trail": [
            {"t": 446},
            {"t": 448, "v": 0.25, "a": True},
            {"t": 454, "v": 0, "w": -15},
            {"t": 456, "v": 0.25, "w": 0},
            {"t": 462, "v": 0, "w": -15},
            {"t": 464, "v": 0.25, "w": 0},
            {"t": 476, "v": 0, "w": -10},
            {"t": 480, "v": 0.25, "w": 0},
            {"t": 486, "v": 0, "w": -15},
            {"t": 488, "v": 0.25, "w": 0},
            {"t": 494, "v": 0, "w": -15},
            {"t": 496, "v": 0.25, "w": 0},
            {"t": 508, "v": 0},
            {"t": 512, "w": 45},
            {"t": 519, "w": 0},
            {"t": 520, "w": -45},
            {"t": 524, "w": 0},
            {"t": 528, "w": -45},
            {"t": 531.5, "w": 0},
            {"t": 532, "w": 45},
            {"t": 535, "w": 0},
        ],
        "notes": sorted(n, key=lambda x: (x["t"], x["rh"]))
    }, beatmap)
