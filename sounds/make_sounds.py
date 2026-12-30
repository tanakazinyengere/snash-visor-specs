"""Makes the four place sounds and two answer tones. Mono 44.1 kHz so Lens Studio can place them in space.
Each has a sharp start and many frequencies, which is easier to point to than a single steady tone."""
import math, random, struct, wave, pathlib
RATE = 44100
here = pathlib.Path(__file__).parent.parent / "SnashVisor" / "Assets" / "Sounds"

def tone(seconds, parts, decay, noise=0.0, hits=(0.0,)):
    random.seed(7)
    out = [0.0] * int(RATE * seconds)
    for start in hits:
        for i in range(int(RATE * start), len(out)):
            t = i / RATE - start
            env = math.exp(-t * decay) * min(1.0, t / 0.002)
            v = sum(a * math.sin(2 * math.pi * f * t) for f, a in parts)
            v += noise * (random.random() * 2 - 1) * math.exp(-t * 60)
            out[i] += v * env
    peak = max(abs(v) for v in out) or 1.0
    return [v / peak * 0.85 for v in out]

SOUNDS = {
    "door":  tone(0.9, [(180, 1.0), (410, .5), (980, .25)], 22, noise=.7, hits=(0.0, 0.22)),   # two knocks
    "chair": tone(1.1, [(660, 1.0), (1320, .4), (2710, .2)], 5, noise=.15),                     # soft bell
    "table": tone(0.9, [(1760, 1.0), (2630, .5), (4200, .25)], 9, noise=.2, hits=(0.0, 0.14, 0.28)),  # glass taps
    "step":  tone(0.9, [(95, 1.0), (190, .5), (620, .2)], 14, noise=.6, hits=(0.0, 0.3)),       # footfalls
    "right": tone(0.5, [(880, 1.0), (1320, .6)], 9),
    "again": tone(0.5, [(300, 1.0), (240, .7)], 9),
}
for name, data in SOUNDS.items():
    with wave.open(str(here / f"{name}.wav"), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE)
        w.writeframes(b"".join(struct.pack("<h", int(v * 32767)) for v in data))
    print(name, f"{len(data)/RATE:.1f}s")
