"""long.py → assemble les 10 épisodes en 2 parties longues (videos/hk_lore_long_1.mp4, _2.mp4).
Chaque épisode intermédiaire perd sa phrase « Partie suivante » et son numéro x/10 (accroche re-rendue)."""
import json, math, os, subprocess, sys, urllib.parse
E = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); V = os.path.join(E, '..', 'videos')
T = os.path.join(os.environ.get('TMPDIR', '/tmp'), 'hklong'); os.makedirs(T, exist_ok=True)
SRC = {1: 'hk_lore_01_ouverture', 2: 'hk_lore_02_avant_hallownest', 3: 'hk_lore_03_age_dor', 4: 'hk_lore_04_infection', 5: 'hk_lore_05_receptacles',
       6: 'hk_lore_06_reveurs', 7: 'hk_lore_07_chute', 8: 'hk_lore_08_retour', 9: 'hk_lore_09_fins', 10: 'hk_lore_10_dieux_caches'}
HOOKP = {6: 2}                      # phrase où l'accroche disparaît (1 par défaut)
PARTS = {1: [1, 2, 3, 4, 5], 2: [6, 7, 8, 9, 10]}
run = lambda a: subprocess.run(a, check=True)
def chapter(n, last, label):
    out = f'{T}/c{n}.mp4'; src = f'{V}/{SRC[n]}.mp4'
    ins = ['-i', src]; vf = '[0:v]null[v]'; af = '[0:a]anull[a]'
    if n > 1:
        ph = json.load(open(f'{E}/films/hk_ep{n}_timing.json'))['phrases']
        hf = math.ceil((ph[HOOKP.get(n, 1)]['start'] + 0.3) * 30); h = hf / 30
        cut = None if last else round((ph[-1]['start'] - 0.05) * 30) / 30
        run(['python3', f'{E}/capture.py', f'films/hk.html?ep={n}&small=' + urllib.parse.quote(label), f'{T}/h{n}.mp4', '0', str(h), '30', '1080', '1920'])
        ins += ['-i', f'{T}/h{n}.mp4']; e = f':end={cut}' if cut else ''
        vf = f'[0:v]trim=start={h}{e},setpts=PTS-STARTPTS[r];[1:v][r]concat=n=2:v=1[v]'
        af = f'[0:a]atrim=0:{cut},afade=t=out:st={cut - 0.25}:d=0.25[a]' if cut else af
    run(['ffmpeg', '-y', '-loglevel', 'error', *ins, '-filter_complex', vf + ';' + af, '-map', '[v]', '-map', '[a]', '-r', '30',
         '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '14', '-pix_fmt', 'yuv420p', '-c:a', 'pcm_s16le', '-ar', '48000', out.replace('.mp4', '.mov')])
    return out.replace('.mp4', '.mov')
for k in ([int(sys.argv[1])] if len(sys.argv) > 1 else [1, 2]):
    eps = PARTS[k]; cs = [chapter(n, n == eps[-1], 'HOLLOW KNIGHT · LE LORE · 2/2' if n == 6 else 'HOLLOW KNIGHT · LE LORE') for n in eps]
    ins = sum([['-i', c] for c in cs], []); f = ''.join(f'[{i}:v][{i}:a]' for i in range(len(cs))) + f'concat=n={len(cs)}:v=1:a=1[v][a]'
    out = f'{V}/hk_lore_long_{k}.mp4'
    for ps in (1, 2):
        run(['ffmpeg', '-y', '-loglevel', 'error', *ins, '-filter_complex', f, '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-preset', 'medium', '-b:v', '2300k',
             '-pass', str(ps), '-passlogfile', f'{T}/pl{k}', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k', '-ar', '48000', '-movflags', '+faststart'] + (['-f', 'mp4', '/dev/null'] if ps == 1 else [out]))
    print(k, subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration,size', '-of', 'csv=p=0', out], capture_output=True, text=True).stdout.strip(), flush=True)
