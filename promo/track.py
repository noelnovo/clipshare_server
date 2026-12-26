"""Makes public/track.wav: a soft beat plus the sounds of the video. Original audio, no samples."""
import array, math, random, wave

RATE, SECONDS = 44100, 765 / 30
N = int(RATE * SECONDS)
mix = [0.0] * N
random.seed(4)

def add(at, length, fn, gain):
    start = int(at * RATE)
    for i in range(int(length * RATE)):
        if 0 <= start + i < N: mix[start + i] += gain * fn(i / RATE)

def tone(freq, decay, attack=0.004, soft=0.0):
    return lambda t: math.sin(2 * math.pi * freq * t + soft * math.sin(4 * math.pi * freq * t)) * min(1, t / attack) * math.exp(-t / decay)

def kick(t): return math.sin(2 * math.pi * (48 * t + 5.5 * (1 - math.exp(-t * 32)))) * math.exp(-t * 9)
def hat(t): return random.uniform(-1, 1) * math.exp(-t * 95)
def whoosh(length):
    state = [0.0]
    def fn(t):
        k = math.sin(math.pi * t / length)
        state[0] += (0.03 + 0.22 * k) * (random.uniform(-1, 1) - state[0])
        return state[0] * k * k
    return fn

F = lambda frame: frame / 30
BEAT = 0.5  # 120 bpm
START = F(112)
chords = [(220.0, 261.63, 329.63), (174.61, 220.0, 261.63), (261.63, 329.63, 392.0), (196.0, 246.94, 293.66)]
beat, t = 0, START
while t < F(690):
    chord = chords[(beat // 4) % 4]
    add(t, 0.35, kick, 0.42)
    add(t + BEAT / 2, 0.06, hat, 0.07)
    add(t, 0.4, tone(chord[0] / 4 if chord[0] > 200 else chord[0] / 2, 0.22, soft=0.4), 0.24)
    for k in range(2): add(t + k * BEAT / 2 + 0.002, 0.5, tone(chord[(beat * 2 + k) % 3] * 2, 0.16, soft=0.25), 0.085)
    beat += 1; t += BEAT
for frame in (14, 32): add(F(frame), 0.25, tone(740, 0.05), 0.2)
for frame in (68, 116, 270, 364, 460, 558, 652): add(F(frame), 0.55, whoosh(0.55), 0.55)
add(F(78), 0.9, tone(329.63, 0.3), 0.2); add(F(82), 0.9, tone(493.88, 0.3), 0.2)
for frame in (180, 303): add(F(frame), 0.08, tone(180, 0.015), 0.5)
for frame in (202, 323, 421, 524):
    add(F(frame), 0.7, tone(659.25, 0.18), 0.17); add(F(frame) + 0.07, 0.7, tone(987.77, 0.22), 0.17)
add(F(624), 0.1, tone(140, 0.03), 0.5); add(F(626), 0.8, tone(880, 0.25), 0.18)
for i, note in enumerate((261.63, 329.63, 392.0, 523.25)): add(F(690) + i * 0.09, 2.2, tone(note, 0.8), 0.15)

peak = max(map(abs, mix)); fade = int(0.35 * RATE)
data = array.array("h", (int(30000 * math.tanh(1.3 * v / peak) / math.tanh(1.3) * min(1, (N - i) / fade)) for i, v in enumerate(mix)))
with wave.open("public/track.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE); w.writeframes(data.tobytes())
