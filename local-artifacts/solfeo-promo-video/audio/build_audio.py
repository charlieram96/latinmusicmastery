#!/usr/bin/env python3
"""
Soundtrack for the Solfeo Aplicado promo.

Layers, all placed from audio/cues.json (exported from the composition, so picture and sound share one clock):
  score     audio/src/score.mp3, 95 BPM, downbeat on the drop, ducked under speech
  narrator  audio/src/vo/*.wav, one take per line
  voice     the course's own sung C major scale (Aurielle), stretched from 100 to 95 BPM
  effects   synthesised here from the cue list: whooshes, taps, note pings, impacts

    python3 audio/build_audio.py            # -> audio/out/soundtrack.wav (+ stems with --stems)

Needs: ffmpeg (with librubberband), numpy, scipy, soundfile, pyloudnorm.
"""
import json, os, subprocess, sys
import numpy as np
import soundfile as sf
from scipy import signal
from scipy.ndimage import minimum_filter1d, uniform_filter1d
import pyloudnorm as pyln

SR = 48000
HERE = os.path.dirname(os.path.abspath(__file__))
SRC, OUT = os.path.join(HERE, 'src'), os.path.join(HERE, 'out')
CUES = json.load(open(os.path.join(HERE, 'cues.json')))
DUR, BEAT = CUES['duration'], 60.0 / CUES['bpm']
N = int(round(DUR * SR))
TARGET_LUFS, CEILING_DB, VO_GAIN = -14.0, -1.6, 5.0

db = lambda x: 10 ** (x / 20.0)


# ------------------------------------------------------------------ basics
def decode(path, af=None):
    cmd = ['ffmpeg', '-v', 'error', '-i', path] + (['-af', af] if af else []) + ['-f', 'f32le', '-ac', '2', '-ar', str(SR), '-']
    raw = subprocess.run(cmd, check=True, capture_output=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)


def bus():
    return np.zeros((N, 2))


def place(dst, x, t, gain=1.0):
    i = int(round(t * SR))
    if i < 0:
        x, i = x[-i:], 0
    n = min(len(x), len(dst) - i)
    if n > 0:
        dst[i:i + n] += x[:n] * gain


def stereo(x, pan=0.0):
    """mono -> stereo, constant power, pan in [-1, 1]"""
    a = (pan + 1) * np.pi / 4
    return np.stack([x * np.cos(a), x * np.sin(a)], axis=1) * np.sqrt(2) / 1.0 * 0.7071


def filt(x, kind, f, order=2):
    sos = signal.butter(order, f, kind, fs=SR, output='sos')
    return signal.sosfiltfilt(sos, x, axis=0)


def peak_eq(x, f, gain_db, q=1.0):
    a = 10 ** (gain_db / 40.0); w = 2 * np.pi * f / SR; alpha = np.sin(w) / (2 * q)
    b = [1 + alpha * a, -2 * np.cos(w), 1 - alpha * a]; aa = [1 + alpha / a, -2 * np.cos(w), 1 - alpha / a]
    return signal.lfilter(np.array(b) / aa[0], np.array(aa) / aa[0], x, axis=0)


def fade(x, fin=0.005, fout=0.02):
    x = x.copy(); a, b = int(fin * SR), int(fout * SR)
    if a: x[:a] *= np.linspace(0, 1, a)[(...,) + (None,) * (x.ndim - 1)]
    if b: x[-b:] *= np.linspace(1, 0, b)[(...,) + (None,) * (x.ndim - 1)]
    return x


def follower(level, att, rel, rate=1000.0):
    """attack/release smoothing of a control-rate signal"""
    out = np.empty_like(level); a, r = np.exp(-1 / (att * rate)), np.exp(-1 / (rel * rate)); y = level[0]
    for i, v in enumerate(level):
        y = (a if v > y else r) * (y - v) + v
        out[i] = y
    return out


def control(x, rate=1000):
    """peak envelope of a signal at control rate"""
    hop = SR // rate; m = np.abs(x).max(axis=1) if x.ndim > 1 else np.abs(x)
    n = len(m) // hop
    return m[:n * hop].reshape(n, hop).max(axis=1)


def upsample(c, n, rate=1000):
    return np.interp(np.arange(n) / SR, (np.arange(len(c)) + 0.5) / rate, c)


def compress(x, thr=-18.0, ratio=3.0, att=0.004, rel=0.09, knee=6.0, makeup=0.0):
    env = follower(control(x), att, rel)
    lvl = 20 * np.log10(env + 1e-9) - thr
    gr = np.where(lvl <= -knee / 2, 0.0, np.where(lvl >= knee / 2, lvl * (1 - 1 / ratio), (1 - 1 / ratio) * (lvl + knee / 2) ** 2 / (2 * knee)))
    return x * db(makeup - upsample(gr, len(x)))[:, None]


def reverb_ir(rt60=1.8, predelay=0.02, lo=300, hi=6500, seed=1):
    rng = np.random.default_rng(seed); n = int(SR * rt60 * 1.25); t = np.arange(n) / SR
    ir = rng.standard_normal((n, 2)) * np.exp(-6.91 * t / rt60)[:, None] * np.minimum(1, t / 0.015)[:, None]
    ir = filt(filt(ir, 'highpass', lo), 'lowpass', hi)
    # the tail gets darker as it decays
    dark = filt(ir, 'lowpass', 2200); mix = np.clip(t / (rt60 * 0.7), 0, 1)[:, None]
    ir = ir * (1 - mix) + dark * mix
    ir = np.vstack([np.zeros((int(predelay * SR), 2)), ir])
    return ir / np.sqrt((ir ** 2).sum(axis=0).mean())


def reverb(x, ir):
    return np.stack([signal.fftconvolve(x[:, c], ir[:, c])[:len(x)] for c in (0, 1)], axis=1)


def rms_db(x):
    return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)


# ------------------------------------------------------------------ synthesised effects
RNG = np.random.default_rng(20261218)


def svf_sweep(noise, f0, f1, q=2.0, curve=1.0):
    """band-pass with a moving centre frequency (state variable filter)"""
    n = len(noise); out = np.empty(n); lo = bp = 0.0
    fr = f0 * (f1 / f0) ** (np.linspace(0, 1, n) ** curve)
    fc = 2 * np.sin(np.pi * np.minimum(fr, SR / 6.5) / SR); damp = 1.0 / q
    for i in range(n):
        hp = noise[i] - lo - damp * bp
        bp += fc[i] * hp; lo += fc[i] * bp
        out[i] = bp
    return out


def fx_whoosh(e):
    dur = e.get('dur', 0.5); n = int(dur * SR); t = np.linspace(0, 1, n)
    up = e.get('dir', 1) >= 0
    body = svf_sweep(RNG.standard_normal(n), 300 if up else 5200, 5200 if up else 300, q=1.6)
    air = filt(RNG.standard_normal(n), 'highpass', 6000) * 0.25
    peak = e.get('peak', 0.62)
    env = np.where(t < peak, (t / peak) ** 2.2, ((1 - t) / (1 - peak)) ** 1.6)
    x = (body + air) * env
    pan = np.linspace(-0.6, 0.6, n) * (1 if up else -1) * e.get('travel', 1)
    a = (pan + 1) * np.pi / 4
    return np.stack([x * np.cos(a), x * np.sin(a)], axis=1) * 0.11, 0.25


def fx_rise(e):
    """a swell that ends exactly at t + dur"""
    dur = e.get('dur', 1.2); n = int(dur * SR); t = np.linspace(0, 1, n)
    x = svf_sweep(RNG.standard_normal(n), 500, 7000, q=1.2, curve=1.6) + filt(RNG.standard_normal(n), 'highpass', 5000) * 0.5 * t
    env = t ** 2.6
    env[-int(0.012 * SR):] *= np.linspace(1, 0, int(0.012 * SR))
    w = 0.5 + 0.5 * t
    return np.stack([x * env * w, np.roll(x, 211) * env * w], axis=1) * 0.085, 0.35


def fx_boom(e):
    dur = 1.6; n = int(dur * SR); t = np.arange(n) / SR
    f = 44 + 52 * np.exp(-t * 22)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 3.2)
    thump = filt(RNG.standard_normal(n), 'lowpass', 180) * np.exp(-t * 16) * 1.5
    x = np.tanh((x + thump) * 1.4) * np.minimum(1, t / 0.003)
    return stereo(x) * 0.42, 0.12


def fx_impact(e):
    """final hit: weight, a bright crack and a long tail"""
    n = int(2.6 * SR); t = np.arange(n) / SR
    boom, _ = fx_boom(e)
    crack = filt(RNG.standard_normal((n, 2)), 'highpass', 1800) * np.exp(-t * 9)[:, None] * 0.14
    out = np.zeros((n, 2)); out[:len(boom)] += boom * 1.1; out += crack
    return out, 0.6


def fx_tick(e):
    f = e.get('f', 1900); n = int(0.09 * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * f * t) * np.exp(-t * 70) + np.sin(2 * np.pi * f * 2.7 * t) * np.exp(-t * 120) * 0.35
    x += filt(RNG.standard_normal(n), 'highpass', 4000) * np.exp(-t * 300) * 0.3
    return stereo(x * np.minimum(1, t / 0.0006), e.get('pan', 0)) * 0.13, 0.1


def fx_clave(e):
    """conductor's beat: a short wooden knock (two damped modes), warmer than a UI tick"""
    f = e.get('f', 1240); n = int(0.16 * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * f * t) * np.exp(-t * 46) + 0.45 * np.sin(2 * np.pi * f * 1.52 * t + 0.6) * np.exp(-t * 70) + 0.2 * np.sin(2 * np.pi * f * 2.9 * t) * np.exp(-t * 140)
    x += filt(RNG.standard_normal(n), 'bandpass', [900, 4000]) * np.exp(-t * 400) * 0.25
    return stereo(x * np.minimum(1, t / 0.0008), e.get('pan', 0)) * 0.15, 0.22


def fx_tap(e):
    """finger on glass: a soft, dull knock"""
    n = int(0.12 * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * (240 + 260 * np.exp(-t * 60)) * t) * np.exp(-t * 55)
    x += filt(RNG.standard_normal(n), 'bandpass', [1500, 5000]) * np.exp(-t * 180) * 0.35
    return stereo(x * np.minimum(1, t / 0.001), e.get('pan', 0)) * 0.2, 0.06


def tone(midi, dur=1.4, bright=0.82):
    """a warm struck tone, between a felt piano and an electric piano"""
    f = 440.0 * 2 ** ((midi - 69) / 12.0); n = int(dur * SR); t = np.arange(n) / SR; y = np.zeros(n)
    for k in range(1, 10):
        fk = f * k * np.sqrt(1 + 0.00035 * k * k)
        if fk > 11000: break
        y += (bright ** (k - 1)) / k ** 1.1 * np.exp(-(1.7 + 0.85 * k) * t) * np.sin(2 * np.pi * fk * t + 0.4 * k)
    hammer = filt(RNG.standard_normal(n), 'bandpass', [f * 1.5, min(9000, f * 9)]) * np.exp(-t * 110) * 0.25
    y = (y + hammer) * np.minimum(1, t / 0.003)
    y[-int(0.04 * SR):] *= np.linspace(1, 0, int(0.04 * SR))
    return y


def fx_note(e):
    midi = e.get('midi', 72)
    x = tone(midi, e.get('dur', 1.3), e.get('bright', 0.8))
    return stereo(x, e.get('pan', np.clip((midi - 72) / 18.0, -0.5, 0.5))) * 0.16, e.get('wet', 0.3)


def fx_bell(e):
    """glassy confirmation ping"""
    f = 440.0 * 2 ** ((e.get('midi', 84) - 69) / 12.0); n = int(1.6 * SR); t = np.arange(n) / SR
    x = sum(a * np.exp(-d * t) * np.sin(2 * np.pi * f * r * t) for r, a, d in ((1, 1, 4.5), (2.0, 0.35, 7), (3.01, 0.22, 10), (4.2, 0.1, 14)))
    return stereo(x * np.minimum(1, t / 0.002), e.get('pan', 0)) * 0.1, 0.45


def fx_chime(e):
    """correct answer: a quick rising major arpeggio"""
    n = int(2.2 * SR); out = np.zeros((n, 2))
    for i, m in enumerate(e.get('notes', [79, 84, 88])):
        b, _ = fx_bell({'midi': m, 'pan': (i - 1) * 0.3}); k = int(i * 0.085 * SR)
        out[k:k + len(b)] += b[:n - k] * (0.9 + 0.1 * i)
    return out, 0.5


def fx_pop(e):
    """a small firework: thump, crackle"""
    n = int(0.7 * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * (90 + 160 * np.exp(-t * 40)) * t) * np.exp(-t * 18) * 0.7
    crackle = filt(RNG.standard_normal(n), 'highpass', 3000) * np.exp(-((t - 0.05) / 0.16) ** 2) * (RNG.random(n) > 0.86) * 0.9
    return stereo(x + crackle, e.get('pan', 0)) * 0.2, 0.4


def fx_sparkle(e):
    """a scatter of tiny high bells"""
    dur = e.get('dur', 0.9); n = int((dur + 1.2) * SR); out = np.zeros((n, 2)); scale = [84, 86, 88, 91, 93, 96, 98, 100]
    r = np.random.default_rng(int(e['t'] * 1000))
    for i in range(e.get('count', 9)):
        b, _ = fx_bell({'midi': scale[r.integers(len(scale))], 'pan': r.uniform(-0.8, 0.8)}); k = int(r.uniform(0, dur) * SR)
        out[k:k + len(b)] += b[:n - k] * r.uniform(0.25, 0.6)
    return out, 0.5


def fx_scratch(e):
    """stylus on glass / pencil on paper for the tracing strokes"""
    dur = e.get('dur', 1.0); n = int(dur * SR); t = np.linspace(0, 1, n)
    x = filt(RNG.standard_normal(n), 'bandpass', [700, 3400], 3)             # soft graphite, not hiss
    wob = np.interp(t, np.linspace(0, 1, 40), 0.35 + 0.65 * RNG.random(40))
    env = np.minimum(1, t / 0.04) * np.minimum(1, (1 - t) / 0.08) * wob
    pan = np.linspace(e.get('from', -0.3), e.get('to', 0.3), n); a = (pan + 1) * np.pi / 4
    return np.stack([x * env * np.cos(a), x * env * np.sin(a)], axis=1) * 0.045, 0.1


def fx_shimmer(e):
    """soft rising glass cluster (words turning into notes)"""
    dur = e.get('dur', 1.2); n = int((dur + 1.5) * SR); out = np.zeros((n, 2))
    for i, m in enumerate(e.get('notes', [72, 76, 79, 84, 88, 91])):
        b, _ = fx_bell({'midi': m, 'pan': -0.6 + 1.2 * i / 5}); k = int(i * dur / 7 * SR)
        out[k:k + len(b)] += b[:n - k] * 0.42
    return out, 0.6


def fx_swell(e):
    """reverse-style tonal swell into a downbeat, ends at t + dur"""
    dur = e.get('dur', 1.4); n = int(dur * SR); t = np.linspace(0, 1, n); tt = np.arange(n) / SR
    x = sum(np.sin(2 * np.pi * 440.0 * 2 ** ((m - 69) / 12) * tt + i) for i, m in enumerate(e.get('notes', [60, 67, 72, 76]))) / 4
    x = x * t ** 3 * (1 + 0.25 * np.sin(2 * np.pi * 5.5 * tt))
    x[-int(0.02 * SR):] *= np.linspace(1, 0, int(0.02 * SR))
    return stereo(x) * 0.12, 0.5


FX = {k[3:]: v for k, v in list(globals().items()) if k.startswith('fx_')}


# ------------------------------------------------------------------ layers
def build_music():
    m = decode(os.path.join(SRC, 'score.mp3'))
    out = bus(); place(out, m, CUES['musicOffset'])
    return out


def trim_speech(x, pad_in=0.012, pad_out=0.09):
    """cut leading/trailing silence of a take; returns (audio, offset of the first speech sample)"""
    env = follower(control(x, 200), 0.005, 0.05, 200.0); lvl = 20 * np.log10(env + 1e-9)
    act = np.where(lvl > lvl.max() - 34)[0]
    # ignore isolated blips before the real onset
    runs = np.split(act, np.where(np.diff(act) > 6)[0] + 1)
    runs = [r for r in runs if len(r) >= 8] or [act]
    a = max(0, int((runs[0][0] / 200 - pad_in) * SR)); b = min(len(x), int((runs[-1][-1] / 200 + pad_out) * SR))
    return fade(x[a:b], 0.008, 0.05), runs[0][0] / 200 - a / SR


def build_vo():
    out = bus(); marks = {}
    for cid, t in CUES['vo'].items():
        x = decode(os.path.join(SRC, 'vo', cid + '.wav'))
        x = filt(x, 'highpass', 75, 3)
        x, lead = trim_speech(x)
        # even out take-to-take level on the voiced part, then polish
        loud = x[np.abs(x).max(axis=1) > db(-36)]
        x = x * db(-19.0 - rms_db(loud))
        x = peak_eq(x, 220, -1.5, 0.9); x = peak_eq(x, 3600, 2.2, 0.8); x = peak_eq(x, 9000, 2.0, 0.7); x = peak_eq(x, 11500, 1.8, 0.6)
        x = compress(x, thr=-20, ratio=3.2, att=0.004, rel=0.11, makeup=2.5)
        place(out, x, t - lead); marks[cid] = (t, t - lead + len(x) / SR)
    return out, marks


def build_sung():
    """the course recording: do re mi fa sol la si do, 0.6 s per note from 0.0, stretched to the film's beat"""
    k = 100.0 / CUES['bpm']                                              # 1.0526
    src = os.path.join(SRC, 'course', 'escala-do-mayor-aurielle-100bpm.mp3')
    x = decode(src, f"rubberband=tempo={1 / k:.6f}:pitchq=quality:formant=preserved")
    x = filt(x, 'highpass', 120, 2)
    # level each note: the recording starts soft and grows
    steps = np.ones(len(x))
    for i in range(8):
        a, b = int(i * BEAT * SR), int((i + 1) * BEAT * SR)
        steps[a:b] = db(np.clip(-17.5 + i * 0.45 - rms_db(x[a:b]), -8, 9))
    x = x * uniform_filter1d(steps, int(0.04 * SR))[:, None]
    x = peak_eq(x, 2800, 1.5, 0.8)
    x = compress(x, thr=-20, ratio=2.5, att=0.008, rel=0.15, makeup=3.0)
    end = 4.63 * k                                                        # end of the top do
    dry = bus();
    scale = fade(x[:int(end * SR)], 0.004, 0.07)
    place(dry, scale, CUES['scale'][0])
    a = 2.23 * k                                                          # the "s" of sol
    pick = fade(x[int(a * SR):int(end * SR)], 0.01, 0.07)
    place(dry, pick, CUES['pickup'][0] - (2.40 * k - a))
    return dry


def build_fx():
    dry, wet = bus(), bus()
    for e in CUES['sfx']:
        if e['name'] not in FX:
            print('  ! unknown effect', e['name']); continue
        x, send = FX[e['name']](e)
        g = db(e.get('gain', 0.0))
        t = e['t'] - (e.get('dur', 0) if e['name'] in ('rise', 'swell') and e.get('end', True) else 0)
        place(dry, x, t, g); place(wet, x, t, g * e.get('wet', send))
    return dry, wet


def pad_intro():
    """a breath of air under the first lines, before the score's own pad arrives"""
    dur = 6.2; n = int(dur * SR); t = np.arange(n) / SR; out = np.zeros((n, 2))
    for i, (m, a) in enumerate(((36, 0.5), (48, 0.9), (55, 0.55), (60, 0.5), (64, 0.3), (67, 0.22))):
        f = 440.0 * 2 ** ((m - 69) / 12)
        for c, det in ((0, -0.0025), (1, 0.0025)):
            out[:, c] += a * np.sin(2 * np.pi * f * (1 + det) * t + i * 1.3 + c) * (1 + 0.18 * np.sin(2 * np.pi * (0.11 + 0.03 * i) * t + i))
    air = filt(RNG.standard_normal((n, 2)), 'bandpass', [500, 3500]) * 0.02
    env = np.interp(t, [0, 1.6, 4.4, dur], [0, 1, 0.8, 0])
    return filt(out * 0.035 + air, 'lowpass', 2600) * env[:, None]


def duck_curve(vo, depth_db, lookahead=0.09, att=0.07, rel=0.38):
    env = control(vo); act = (env > db(-38)).astype(float)
    k = int(lookahead * 1000)
    act = np.maximum.reduce([np.roll(act, -i) for i in range(0, k + 1, 10)])   # open before the word
    act = follower(act, att, rel)
    return db(-depth_db * upsample(act, N))


def limiter(x, ceiling_db=CEILING_DB, look=0.005, rel=0.08):
    c = db(ceiling_db)
    # inter-sample peaks: measure on a 4x oversampled copy so the ceiling holds in dBTP, not just in samples
    up = np.abs(signal.resample_poly(x, 4, 1, axis=0)).max(axis=1)
    pk = np.maximum(np.abs(x).max(axis=1), up[:len(x) * 4].reshape(len(x), 4).max(axis=1))
    g = np.minimum(1.0, c / np.maximum(pk, 1e-9)); L = int(look * SR) | 1
    g = minimum_filter1d(g, L * 2 + 1)
    # release: let the gain recover slowly, never above the instantaneous need
    r = np.exp(-1 / (rel * SR)); out = np.empty_like(g); y = 1.0
    for i in range(len(g)):
        y = g[i] if g[i] < y else 1 - (1 - y) * r
        out[i] = y
    out = np.minimum(uniform_filter1d(out, L), g)
    return x * out[:, None]


def main():
    os.makedirs(OUT, exist_ok=True)
    print('score…'); music = build_music()
    print('narrator…'); vo, marks = build_vo()
    print('sung scale…'); sung = build_sung()
    print('effects…'); fx_dry, fx_wet = build_fx()

    plate, hall = reverb_ir(2.1, 0.028, 350, 7000, seed=3), reverb_ir(2.8, 0.02, 250, 6000, seed=5)
    room = reverb_ir(0.45, 0.004, 300, 6000, seed=9)

    # --- score: ride it under speech and song; clear the midrange more than the groove
    speech_duck = duck_curve(vo, 1.0)                      # 0..1 dB curve reused with different depths
    act = -20 * np.log10(speech_duck)                      # 0..1 activity
    sung_act = -20 * np.log10(duck_curve(sung, 1.0, 0.05, 0.05, 0.5))
    mid = filt(filt(music, 'highpass', 350), 'lowpass', 5000); rest = music - mid
    pres = filt(filt(mid, 'highpass', 1300), 'lowpass', 3800); mid = mid - pres       # the band where brass masks consonants
    music_mix = pres * db(-14.5 * act - 3.0 * sung_act)[:, None] + mid * db(-10.5 * act - 3.0 * sung_act)[:, None] + rest * db(-5.0 * act - 1.5 * sung_act)[:, None]
    # automation: (time, dB)
    auto = [(0, -2.0), (9.2, -2.0), (10.0, 0.0), (14.8, -0.5), (15.1, -1.6), (20.0, -1.6), (20.3, -0.5), (35.0, -0.5), (36.0, -2.2), (40.3, -2.2), (40.7, -3.9), (44.6, -3.9), (45.3, -2.2), (50.3, -0.5), (50.5, 0.5), (57.8, 0.5), (DUR, 0.5)]
    music_mix *= db(np.interp(np.arange(N) / SR, *zip(*auto)))[:, None]
    music_mix *= db(-5.0)
    # the last hit rings out a little longer than the recording allows
    hit = int(CUES['hit'] * SR); tail_src = np.zeros_like(music_mix); tail_src[hit - int(0.02 * SR):hit + int(0.5 * SR)] = music_mix[hit - int(0.02 * SR):hit + int(0.5 * SR)]
    music_mix += reverb(tail_src, hall) * 0.22

    # --- voices
    vo_mix = vo + reverb(vo, room) * 0.07
    sung_mix = sung * db(2.5) + reverb(sung, plate) * 0.38 + reverb(sung, hall) * 0.13

    # --- effects
    fx_mix = fx_dry + reverb(fx_wet, hall) * 0.5
    fx_mix *= db(-2.0 * act)[:, None]
    intro = bus(); place(intro, pad_intro(), 0.0, db(3.0))

    mix = music_mix + vo_mix * db(VO_GAIN) + sung_mix + fx_mix + intro
    mix = filt(mix, 'highpass', 28, 2)
    # fade the very end to digital silence
    e = int(0.35 * SR); mix[-e:] *= np.linspace(1, 0, e)[:, None] ** 1.5
    mix[:int(0.01 * SR)] *= np.linspace(0, 1, int(0.01 * SR))[:, None]

    meter = pyln.Meter(SR)
    gain = TARGET_LUFS - meter.integrated_loudness(mix)
    mix = limiter(mix * db(gain))
    for _ in range(2):                                     # limiting shaves loudness; settle on target
        mix = limiter(mix * db(TARGET_LUFS - meter.integrated_loudness(mix)))
    tp = 20 * np.log10(np.abs(signal.resample_poly(mix, 4, 1, axis=0)).max())
    lufs = meter.integrated_loudness(mix)
    sf.write(os.path.join(OUT, 'soundtrack.wav'), mix.astype(np.float32), SR, subtype='PCM_24')

    def seg(x, a, b): return rms_db(x[int(a * SR):int(b * SR)])
    rep = [f'integrated {lufs:.2f} LUFS, true peak {tp:.2f} dBTP, duration {len(mix) / SR:.3f} s']
    for cid, (a, b) in marks.items():
        rep.append(f'{cid:12s} {a:6.2f}-{b:6.2f}  voice {seg(vo_mix * db(VO_GAIN), a, b):6.1f} dB  score {seg(music_mix, a, b):6.1f} dB')
    open(os.path.join(OUT, 'mix_report.txt'), 'w').write('\n'.join(rep) + '\n'); print('\n'.join(rep))
    if '--stems' in sys.argv:
        for name, x in (('score', music_mix), ('narrator', vo_mix), ('sung', sung_mix), ('effects', fx_mix + intro)):
            sf.write(os.path.join(OUT, f'stem_{name}.wav'), (x * db(gain)).astype(np.float32), SR, subtype='PCM_16')


if __name__ == '__main__':
    main()
