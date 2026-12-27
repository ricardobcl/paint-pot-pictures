"""Records the phrases listed by phrases.mjs into files of voice/, for say() in index.html.

  node tools/voices/phrases.mjs                    list every phrase (tools/out/phrases.json)
  <english python> tools/voices/make.py en         record what's new in English, and add it to index.html's list
  <portuguese python> tools/voices/make.py pt      the same in Portuguese
  … --again "a phrase"                             record that one again (--again all: every one, in new files)
  … --jobs 4                                       that many at once (English takes a second or more a phrase)

Each recording waits in tools/out/clips.noindex/ until all are there, so a run that's stopped goes on where it was.
(Spotlight leaves a folder with that ending alone; otherwise it opens every recording, which slows the Mac.)

New recordings go in a new file, so what's on her iPad already isn't fetched again. Needs a Mac (afconvert). Nothing
is played. The voices, both Apache-2.0, chosen by ear by the owner on 2026-12-27:

  English: Kokoro-82M, voice af_heart.  uv venv --python 3.12 en && uv pip install --python en/bin/python "kokoro==0.9.4"
    "torch==2.8.0" soundfile https://github.com/explosion/spacy-models/releases/download/en_core_web_sm-3.8.0/en_core_web_sm-3.8.0-py3-none-any.whl
  Portuguese: tiny-voca PT-PT 2.1.1, voice F07.  git clone https://github.com/joseruimemory/tiny-voca-pt-pt, then
    uv venv --python 3.12 pt && uv pip install --python pt/bin/python ./tiny-voca-pt-pt ./tiny-voca-pt-pt/pronuncia-pt-0.4
    huggingface-hub, and pt/bin/hf download joserui/tiny-voca-pt-pt tiny-voca-pt-pt-2.1.1.pt --local-dir <folder>.
    Set TINY_VOCA to that file.
"""
import concurrent.futures, glob, hashlib, json, os, re, struct, subprocess, sys

import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
RATE, LOUD, PEAK, BITS = 24000, 0.13, 0.95, 40000
FILE = 4_000_000   # a file of recordings is about this big at most: each is kept as it comes

# How Kokoro says the letters' names, which phrases.mjs writes as {A}.
LETTERS = dict(A="ˈA", B="bˈi", C="sˈi", D="dˈi", E="ˈi", F="ˈɛf", G="ʤˈi", H="ˈAʧ", I="ˈI", J="ʤˈA", K="kˈA", L="ˈɛl", M="ˈɛm", N="ˈɛn", O="ˈO",
               P="pˈi", Q="kjˈu", R="ˈɑɹ", S="ˈɛs", T="tˈi", U="jˈu", V="vˈi", W="dˈʌbᵊljˌu", X="ˈɛks", Y="wˈI", Z="zˈi")


def finished(s):
    """A lone word gets a full stop, so it's said as a whole and not as if more were coming."""
    if s[0].islower() and not s.startswith(("and ", "e ")): s = s[0].upper() + s[1:]
    return s if s[-1] in ".!?…," else s + "."


def english():
    from kokoro import KPipeline
    pipe = KPipeline(lang_code="a", repo_id="hexgrad/Kokoro-82M")

    def say(text):
        text = re.sub(r"\{(\w)\}", lambda m: f"[{m[1]}](/{LETTERS[m[1]]}/)", finished(text))
        out = list(pipe(text, voice="af_heart", speed=0.95))
        return np.concatenate([np.asarray(r.audio) for r in out]), " ".join(r.phonemes for r in out)
    return say


def portuguese():
    os.environ["TINY_VOCA_FRONTEND"] = "pt"
    from tiny_voca.infer import load_model, speak_text
    import pronuncia_pt
    model = load_model(os.environ["TINY_VOCA"])   # it checks its rules are the ones it was made with, so mend them after
    for row in open(os.path.join(ROOT, "tools", "voices", "pt-sounds.txt"), encoding="utf-8"):
        if ": " in row and not row.startswith("#"):
            word, sounds = row.strip().split(": ")
            pronuncia_pt.EXCECOES[word] = sounds
            pronuncia_pt.ABERTAS.discard(word)

    def say(text):
        wave, spoken = speak_text(model, finished(text).replace("o pelo todo", "o pêlo todo"), "F07")
        return wave.numpy(), " ".join("".join(p.symbols[1:-1]).replace("<sp>", " ") for p in spoken)
    return say


def tidy(a):
    """No silence at either end, soft edges, and every phrase as loud as the others."""
    n = RATE // 100
    level = np.sqrt(np.convolve(a.astype(np.float64) ** 2, np.ones(n) / n, "same"))
    on = np.where(level > level.max() * 0.02)[0]
    a = a[max(0, on[0] - RATE // 50):on[-1] + RATE // 11].astype(np.float64)
    k = RATE // 200
    a[:k] *= np.linspace(0, 1, k)
    a[-4 * k:] *= np.linspace(1, 0, 4 * k)
    voiced = a[np.abs(a) > np.abs(a).max() * 0.05]
    return a * min(LOUD / np.sqrt(np.mean(voiced ** 2)), PEAK / np.abs(a).max())


def record(lang, todo, spelt, folder):
    """Records every phrase of todo that isn't in the folder yet. Beside each goes how it was pronounced."""
    import soundfile as sf
    say = {"en": english, "pt": portuguese}[lang]()

    def keep(base, wave, text, spoken):   # afconvert is slow to start but does little work, so a few run at once
        sf.write(base + ".wav", wave, RATE, subtype="PCM_16")
        subprocess.run(["afconvert", "-f", "adts", "-d", "aac", "-b", str(BITS), "-q", "127", base + ".wav", base + ".aac"], check=True)
        os.remove(base + ".wav")
        json.dump(dict(text=text, spoken=spoken, seconds=round(len(wave) / RATE, 2)), open(base + ".json", "w"), ensure_ascii=False)

    left = [(k, text) for k, text in todo if not os.path.exists(os.path.join(folder, name_of(k) + ".json"))]
    with concurrent.futures.ThreadPoolExecutor(3) as pool:
        jobs = []
        for i, (k, text) in enumerate(left):
            wave, spoken = say(spelt.get(k, text))
            jobs.append(pool.submit(keep, os.path.join(folder, name_of(k)), tidy(wave), text, spoken))
            if i % 100 == 99:
                for job in jobs: job.result()
                jobs = []
                print(f"  {i + 1} of {len(left)}", flush=True)
        for job in jobs: job.result()


def name_of(k): return hashlib.sha256(k.encode()).hexdigest()[:16]


def odd(clip):
    """Far too long or too short for what it says, or a word the voice couldn't read: worth a listen."""
    sounds = len(re.sub(r"[\s.,!?;:…ˈˌ|ː]", "", clip["spoken"]))
    pace = (clip["seconds"] - 0.12) / max(1, sounds)
    return "❓" in clip["spoken"] or not 0.035 < pace < (0.19 if sounds > 5 else 0.32)


def option(name, default=None):
    return sys.argv[sys.argv.index(name) + 1] if name in sys.argv else default


def main():
    lang, again = sys.argv[1], option("--again")
    listed = json.load(open(os.path.join(ROOT, "tools", "out", "phrases.json")))
    phrases, spelt = listed[lang], listed["spelt"][lang]
    page_path, folder = os.path.join(ROOT, "index.html"), os.path.join(ROOT, "tools", "out", "clips.noindex", lang)
    os.makedirs(folder, exist_ok=True)
    files = [] if again == "all" else voices(open(page_path).read())[lang]
    had = set()
    for v in files:
        data = open(os.path.join(ROOT, "voice", f"{lang}-{v}.bin"), "rb").read()
        had |= set(json.loads(data[4:4 + struct.unpack(">I", data[:4])[0]]))
    todo = [(k, text) for k, text in phrases.items() if k not in had or again == text or again == k]
    part = option("--part")
    if part:
        i, n = map(int, part.split("/"))
        return record(lang, todo[i::n], spelt, folder)
    print(f"{lang}: {len(phrases)} phrases, {len(todo)} to record", flush=True)
    if again:
        for k, _ in todo:
            for f in glob.glob(os.path.join(folder, name_of(k) + ".*")): os.remove(f)
    jobs = int(option("--jobs", 1)) if todo else 0
    rest = ["--again", again] if again else []
    runs = [subprocess.Popen([sys.executable, os.path.abspath(__file__), lang, "--part", f"{i}/{jobs}", *rest]) for i in range(jobs)]
    if any([run.wait() for run in runs]): sys.exit("a recorder stopped: run this again to go on")
    strange, group, size = [], [], 0
    os.makedirs(os.path.join(ROOT, "voice"), exist_ok=True)
    for n, (k, _) in enumerate(todo):
        base = os.path.join(folder, name_of(k))
        data, clip = open(base + ".aac", "rb").read(), json.load(open(base + ".json"))
        if odd(clip): strange.append(f'{clip["text"]} | {clip["spoken"]} | {clip["seconds"]} s')
        group.append((k, data))
        size += len(data)
        if size > FILE or n == len(todo) - 1:
            files.append(pack(lang, group))
            group, size = [], 0
    page = open(page_path).read()   # read again: the other language may have been recorded meanwhile
    listed = {**voices(page), lang: files}
    open(page_path, "w").write(re.sub(r"/\*VOICE\*/.*?/\*ENDVOICE\*/", lambda m: "/*VOICE*/" + json.dumps(listed, separators=(",", ":")) + "/*ENDVOICE*/", page, count=1))
    for f in glob.glob(os.path.join(ROOT, "voice", f"{lang}-*.bin")):
        if not any(f.endswith(f"-{v}.bin") for v in files): os.remove(f)
    print(f"{lang}: {len(files)} files, {sum(os.path.getsize(f) for f in glob.glob(os.path.join(ROOT, 'voice', lang + '-*.bin'))) / 1e6:.1f} MB")
    for o in strange: print("listen to:", o)


def pack(lang, group):
    at, where = 0, {}
    for k, data in group:
        where[k] = [at, len(data)]
        at += len(data)
    head = json.dumps(where, ensure_ascii=False, separators=(",", ":")).encode()
    data = struct.pack(">I", len(head)) + head + b"".join(d for _, d in group)
    version = hashlib.sha256(data).hexdigest()[:8]
    open(os.path.join(ROOT, "voice", f"{lang}-{version}.bin"), "wb").write(data)
    return version


def voices(page): return json.loads(re.search(r"/\*VOICE\*/(.*?)/\*ENDVOICE\*/", page)[1])


if __name__ == "__main__":
    main()
