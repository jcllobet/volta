"""How loud each spoken line of a shot is, sixty times a second, for the lips of who says it.

    uv run --with numpy tools/film/mouths.py

Lines and their times stand in tools/score2.cut.json ("lines" of a shot). A recording at work/film2/voices/<id>.wav or .mp3 is measured;
until there is one, the Mac's own voice reads the line as a stand-in, kept as <id>.stand-in.wav so that tools/score2.py plays what the lips follow. Writes public/data/film-voices.json: { id: { secs, loud: [0..1, ...], from } }.
"""
import json, os, subprocess, tempfile, wave
import numpy as np
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
VOICES = os.path.join(ROOT, 'work', 'film2', 'voices')
STAND_IN = {'Marta': 'Moira', 'Oriol': 'Daniel', 'Voice': 'Fred'}
RATE, STEP = 24000, 400  # 60 values a second


def samples(path):
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', path, '-ac', '1', '-ar', str(RATE), '-f', 'f32le', '-'], check=True, capture_output=True).stdout
    return np.frombuffer(raw, np.float32)


def trimmed(x):
    on = np.flatnonzero(np.abs(x) > .02 * np.abs(x).max())
    return x[on[0]:on[-1] + 1]


def spoken(line, folder):
    if 'clip' in line:  # one of the game's own voices
        return trimmed(samples(os.path.join(ROOT, 'public', 'data', 'voices', line['clip'] + '.mp3'))), 'recording'
    for end in ('.wav', '.mp3'):
        path = os.path.join(VOICES, line['id'] + end)
        if os.path.exists(path):
            return trimmed(samples(path)), 'recording'
    for words_a_minute in range(170, 340, 15):  # quicker until it fits its place in the cut
        path = os.path.join(folder, line['id'] + '.aiff')
        subprocess.run(['say', '-v', STAND_IN[line['who']], '-r', str(words_a_minute), '-o', path, line['words']], check=True)
        x = trimmed(samples(path))
        if len(x) / RATE <= line['most']:
            break
    os.makedirs(VOICES, exist_ok=True)
    with wave.open(os.path.join(VOICES, line['id'] + '.stand-in.wav'), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE)
        w.writeframes((x / np.abs(x).max() * 26000).astype('<i2').tobytes())
    return x, 'stand-in'


def loudness(x):
    n = int(np.ceil(len(x) / STEP))
    x = np.pad(x, (0, n * STEP - len(x)))
    rms = np.sqrt((x.reshape(n, STEP) ** 2).mean(1))
    return np.clip(rms / np.percentile(rms, 92), 0, 1)


cut = json.load(open(os.path.join(ROOT, 'tools', 'score2.cut.json')))
out = {}
with tempfile.TemporaryDirectory() as folder:
    for line in (l for s in cut['shots'] for l in s.get('lines', [])):
        x, source = spoken(line, folder)
        out[line['id']] = {'secs': round(len(x) / RATE, 3), 'loud': [round(float(v), 2) for v in loudness(x)], 'from': source}
        print(line['id'], line['who'], line['words'], '| %.2f s of %.2f, %s' % (len(x) / RATE, line['most'], source))
json.dump(out, open(os.path.join(ROOT, 'public', 'data', 'film-voices.json'), 'w'))
