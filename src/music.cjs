// NEON RIFT · 100 BPM · stereo offline synthesizer
const fs = require('node:fs'),
  R = 44100,
  B = 0.6,
  N = 96 * R,
  T = Math.PI * 2
let seed = 1987
const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2147483648 - 1
const buf = () => new Float32Array(N),
  L = buf(),
  D = buf(),
  A = buf(),
  C = buf()
const { sin, exp, min, max } = Math
function voice(beat, len, pan, send, osc) {
  let offset = Math.round(beat * B * R),
    n = min(N - offset, Math.round(len * R))
  for (let i = 0; i < n; i++) {
    const v = osc(i / R) * min(1, (n - i) / 200),
      j = i + offset,
      l = v * (1 - pan),
      r = v * (1 + pan)
    L[j] += l
    D[j] += r
    A[j] += send * l
    C[j] += send * r
  }
}
function synth(kind, b, note, len, amp, pan = 0) {
  let f = 440 * 2 ** ((note - 69) / 12),
    p = 0,
    q = 0.2,
    s = 0.4,
    lo = 0,
    lp = 0
  const pad = kind === 'pad',
    bass = kind === 'bass',
    lead = kind === 'lead'
  voice(b, len, pan, bass ? 0.015 : pad ? 0.38 : 0.52, (t) => {
    let hz = (f / R) * (lead ? 1 + 0.004 * sin(33 * t) * min(1, t * 3) - 0.04 * exp(-65 * t) : 1)
    p = (p + hz) % 1
    q = (q + hz * 1.006) % 1
    s = (s + hz * 0.995) % 1
    let env = pad
      ? min(1, t * 2.7, (len - t) * 1.3)
      : bass
        ? min(1, 180 * t, (len - t) * 18)
        : lead
          ? min(1, 30 * t, (len - t) * 4)
          : min(1, 240 * t) * exp(-9 * t)
    let cutoff = pad
      ? 600 + 430 * sin(t * 2 + note)
      : bass
        ? 210 + 820 * exp(-17 * t)
        : lead
          ? 1650 + 450 * sin(t * 6)
          : 480 + 4100 * exp(-17 * t)
    let k = 1 - exp((-T * cutoff) / R),
      raw = p + q + s - 1.5 + (lead ? (p < 0.43 ? 0.4 : -0.4) : 0)
    lo += k * (raw - lo + 0.75 * (lo - lp))
    lp += k * (lo - lp)
    return amp * env * (lp + (bass ? 0.78 * sin(T * p) : 0.22 * sin(T * p)))
  })
}
function hit(b, type, vol = 1, pitch = 100) {
  let h = 0,
    l = 0,
    z = 0
  voice(
    b,
    type === 'h' ? 0.19 : 0.68,
    type === 'h' ? rand() * 0.32 : 0,
    type === 'k' ? 0 : type === 's' ? 0.32 : 0.13,
    (t) => {
      let r = rand(),
        hi = r - h
      h = r
      l += 0.28 * (r - l)
      z += 0.07 * (l - z)
      if (type === 'k')
        return (
          vol *
          (0.82 * sin(T * (49 * t + 2.55 * (1 - exp(-55 * t)))) * exp(-8 * t) + 0.18 * hi * exp(-270 * t))
        )
      if (type === 's')
        return (
          vol *
          (0.37 * sin(T * (171 * t + 0.86 * (1 - exp(-80 * t)))) * exp(-24 * t) +
            (l - z) * 1.32 * (exp(-10 * t) + 0.27 * min(1, t * 35) * min(1, max(0, (0.28 - t) * 28))) +
            0.13 * hi * exp(-25 * t))
        )
      if (type === 't')
        return vol * (0.59 * sin(T * (pitch * t + 1.23 * (1 - exp(-35 * t)))) + 0.15 * l) * exp(-8 * t)
      return vol * hi * 0.103 * exp(-36 * t)
    },
  )
}
function swell(b) {
  let l = 0,
    h = 0
  voice(b - 4, 4.4, 0, 0.7, (t) => {
    let a = min(1, t / 2.4) ** 3
    l += (0.012 + 0.32 * a) * (rand() - l)
    h += 0.06 * (l - h)
    return 0.34 * (l - h) * a * exp(-3 * max(0, t - 2.4))
  })
}
const chords = [
  [28, 52, 55, 59, 66],
  [24, 48, 55, 59, 64],
  [31, 50, 55, 59, 62],
  [26, 50, 57, 62, 66],
  [33, 52, 57, 60, 64],
  [23, 51, 54, 59, 63],
]
const song = [
  0, 0, 1, 1, 0, 0, 1, 3, 0, 1, 2, 3, 0, 1, 4, 5, 1, 3, 0, 0, 1, 3, 4, 5, 0, 1, 2, 3, 0, 1, 4, 5, 1, 3, 0, 0,
  1, 5, 0, 0,
]
const motif = [
  [0, 71, 1.35],
  [1.5, 74, 0.45],
  [2, 76, 2.7],
  [5, 71, 1],
  [6, 67, 1.8],
  [8, 69, 0.9],
  [9, 71, 1.8],
  [11, 66, 0.85],
  [12, 62, 2.7],
]
for (let bar = 0; bar < 40; bar++) {
  let b = 4 * bar,
    [root, ...ch] = chords[song[bar]],
    drop = bar >= 16 && bar < 20,
    full = bar >= 8 && bar < 36 && !drop
  ch.forEach((v, i) => synth('pad', b, v, 3.35, 0.105, [-0.5, 0.4, -0.23, 0.57][i]))
  synth('pad', b, root + 12, 3, 0.12)
  if (bar >= 38) {
    if (bar === 38) synth('bass', b, root, 3.95, 0.36)
    continue
  }
  for (let i = 0; i < 16; i++) {
    let at = b + i / 4
    if (i % 2 === 0 || (full && bar >= 12)) {
      let j = [0, 1, 2, 1, 3, 2, 1, 2, 0, 1, 2, 3, 2, 1, 3, 1][i]
      synth(
        'arp',
        at,
        ch[j] + (i % 2 ? 12 : 0),
        0.43,
        (drop ? 0.095 : 0.18) * (i % 2 ? 0.54 : 1),
        0.29 * sin(i * 1.4),
      )
    }
    if (full && (i % 2 === 0 || bar >= 24)) hit(at, 'h', i % 4 === 2 ? 1 : 0.35)
  }
  let pattern = full ? [0, 0.75, 1.5, 2, 2.75, 3.5] : [0, 2]
  pattern.forEach((d, i) =>
    synth('bass', b + d, root + (i === 5 ? 12 : 0), full ? 0.31 : 0.98, drop ? 0.16 : 0.36),
  )
  if (full || (bar >= 4 && !drop)) {
    for (let d of full ? [0, 2, 2.75] : [0, 2]) hit(b + d, 'k', d === 2.75 ? 0.62 : 1)
    if (full) for (let d of [1, 3]) hit(b + d, 's', 0.83)
  }
  if (bar % 8 === 7 || bar === 19 || bar === 37)
    [0, 0.5, 0.75, 1.5].forEach((d, i) => hit(b + 2 + d, 't', 0.88, 162 - i * 26))
}
for (let b of [16, 32, 64, 80, 96, 128, 152]) swell(b)
for (let start of [32, 48, 96, 112, 128]) {
  for (let [d, n, len] of motif) {
    if (start === 48 || start === 112) {
      if (d >= 8) n = [72, 72, 69, 71][[8, 9, 11, 12].indexOf(d)]
    }
    if (start === 128) n = [67, 69, 71, 69, 66, 64, 67, 71, 76][motif.findIndex((a) => a[0] === d)]
    synth('lead', start + d, n, len * 0.6 + 0.22, 0.15, 0.07)
    if (start >= 96) synth('lead', start + d, n - 12, len * 0.6 + 0.22, 0.09, -0.24)
  }
}
synth('lead', 150, 75, 1.35, 0.13)
synth('lead', 152, 76, 3.6, 0.15)
const out = Buffer.alloc(N * 4)
let al = 0,
  ar = 0
for (let i = 0; i < N; i++) {
  al += 0.32 * ((C[i - 19845] || 0) - al)
  ar += 0.32 * ((A[i - 13230] || 0) - ar)
  A[i] += 0.45 * al
  C[i] += 0.5 * ar
  let fade = min(1, i / 1800, (N - i) / (R * 2.35))
  out.writeInt16LE(29900 * fade * Math.tanh(1.38 * (L[i] + 0.67 * al)), 4 * i)
  out.writeInt16LE(29900 * fade * Math.tanh(1.38 * (D[i] + 0.67 * ar)), 4 * i + 2)
}
require('node:child_process').execFileSync(
  'ffmpeg',
  [
    '-loglevel',
    'error',
    '-f',
    's16le',
    '-ar',
    '44100',
    '-ac',
    '2',
    '-i',
    'pipe:0',
    '-b:a',
    '224k',
    '-metadata',
    'title=Neon Rift',
    '-y',
    'Neon Rift.mp3',
  ],
  { input: out },
)
