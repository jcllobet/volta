"""Draws, grades and cuts the whole film from cut.json. Frames that exist are kept, so a run that was stopped goes on where it was.
python3 tools/film/arrivals/film.py [--spp 64: for shots without their own] [--size 1920x1080] [--out work/arrivals/film] [--only bank,flight] [--cut 1: only sound and cut, from graded frames]"""
import json
import os
import subprocess
import sys
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
BLENDER = os.environ.get('BLENDER', '/Applications/Blender.app/Contents/MacOS/Blender')
PYTHON = ['uv', 'run', '-q', '--no-project', '--with', 'OpenEXR,numpy,scipy,pillow,numba', 'python']


def run(*cmd, quiet=True):
    """Runs a command in the root of the repository; on failure shows the end of what it said."""
    p = subprocess.run([str(c) for c in cmd], cwd=ROOT, capture_output=quiet, text=True)
    if p.returncode:
        sys.exit(f"{' '.join(str(c) for c in cmd[:9])} ended with {p.returncode}:\n{((p.stdout or '') + (p.stderr or ''))[-2500:]}")
    return p.stdout


def draw(shot, folder, size, spp):
    first, last = shot['from'], shot['from'] + shot['frames'] - 1
    if all((folder / f'{f:04d}.exr').exists() for f in range(first, last + 1)):
        return
    run(BLENDER, '-b', '-Y', '--factory-startup', '--python-exit-code', 1, '-P', HERE / f"{shot['scene']}.py", '--', shot['name'], folder, f'{first}-{last}', '--size', size, '--spp', spp)


def main():
    a = sys.argv[1:]
    opt = dict(zip([q[2:] for q in a[::2]], a[1::2]))
    cut = json.loads((HERE / 'cut.json').read_text())
    out, size, spp = ROOT / opt.get('out', 'work/arrivals/film'), opt.get('size', 'x'.join(map(str, cut['size']))), int(opt.get('spp', 64))
    only = opt['only'].split(',') if 'only' in opt else [s['name'] for s in cut['shots']]
    for shot in cut['shots']:
        name, t = shot['name'], time.time()
        if name not in only or 'cut' in opt:
            continue
        draw(shot, out / name, size, shot.get('spp', spp))
        run(*PYTHON, HERE / 'grade.py', out / name, out / f'{name}-png', name)
        print(name, f'{time.time() - t:.0f} s', flush=True)
    if len(only) < len(cut['shots']):
        return
    run(*PYTHON, HERE / 'sound.py', out, out / 'sound.wav')
    parts, chain = [], ''
    for i, shot in enumerate(cut['shots']):
        parts += ['-framerate', cut['fps'], '-start_number', shot['from'], '-t', shot['frames'] / cut['fps'], '-i', out / f"{shot['name']}-png" / '%04d.png']
        chain += f'[{i}:v]'
    n, total = len(cut['shots']), sum(s['frames'] for s in cut['shots']) / cut['fps']
    look = f'{chain}concat=n={n}:v=1,fade=in:0:8,fade=out:st={total - .7:.3f}:d=0.7,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[v]'
    tags = ['-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709']
    run('ffmpeg', '-v', 'error', '-y', *parts, '-i', out / 'sound.wav', '-filter_complex', look, '-map', '[v]', '-map', f'{n}:a', '-c:v', 'libx264', '-preset', 'slow', '-crf', 15, *tags, '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', out / 'arrivals.mp4')
    print(out / 'arrivals.mp4', f'{total:.2f} s')


if __name__ == '__main__':
    main()
