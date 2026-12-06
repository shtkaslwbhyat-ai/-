"""Build story/shots.json for the memory video from a storyboard of anchor phrases -> templates."""
import json, re, sys
PROJ = sys.argv[1]
W = json.load(open(f"{PROJ}/timeline/words.json")); W = W.get("words", W)
import subprocess
VO = float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f"{PROJ}/input/voiceover.mp3"],capture_output=True,text=True).stdout); DUR = round(VO + 1.5, 3)

def norm(w):
    w = re.sub(r"[ً-ْٰـ]", "", w)
    w = re.sub(r"[آأإ]", "ا", w).replace("ة", "ه").replace("ى", "ي")
    return re.sub(r"[^\w']+", "", w.lower())
TOK = [norm(w["word"]) for w in W]
def find(phrase, frm=0):
    p = [norm(x) for x in phrase.split()]; p = [x for x in p if x]
    for i in range(frm, len(TOK) - len(p) + 1):
        if TOK[i:i + len(p)] == p: return i
    raise SystemExit(f"anchor not found after {frm}: {phrase}")

# ---- helpers ----
def C(c, x, pose="stand", expr="neutral", f=1, **kw): d = dict(c=c, x=x, pose=pose, expr=expr, f=f); d.update(kw); return d
def L(s, x=0.5, y=0.2, **kw): d = dict(s=s, x=x, y=y); d.update(kw); return d
def st(set_, chars, **kw): d = dict(tpl="stage", set=set_, chars=chars); d.update(kw); return d
def fc(who, set_, expr="neutral", **kw): d = dict(tpl="face", who=who, set=set_, expr=expr); d.update(kw); return d
def ins(kind, **kw): d = dict(tpl="insert", kind=kind); d.update(kw); return d
def da(**kw): d = dict(tpl="data"); d.update(kw); return d
def ar(**kw): d = dict(tpl="archive"); d.update(kw); return d
def bl(s, set_="home", **kw): d = dict(tpl="bigline", str=s, set=set_); d.update(kw); return d
CH = lambda **kw: dict(chair=True, pose="sit", **kw)
PUSH = dict(z0=1.0, z1=1.08, x0=0, x1=-40); PULL = dict(z0=1.12, z1=1.0, x0=-30, x1=20); DRIFT = dict(z0=1.04, z1=1.06, x0=40, x1=-60)
FLASH = {"type": "flash", "dur": 0.4}; DIP = {"type": "dip", "dur": 0.6}; FADE = {"type": "fade", "dur": 0.6}; WHIP = {"type": "whip", "dur": 0.35}; ZOOM = {"type": "zoom", "dur": 0.5}
POP = lambda at=0.3, g=-12: {"at": at, "name": "pop", "gain": g}
SFX = lambda name, at=0.0, g=-10: {"at": at, "name": name, "gain": g}

B = []
def b(anchor, params, **meta): B.append((anchor, params, meta))
REP = lambda: L("تمثيل", x=0.93, y=0.08, size=34, cream=True, at=0.1)
def sc(set_, chars, labels=None, **kw): return st(set_, chars, labels=[REP()] + (labels or []), **kw)

IN = dict(z0=1.12, z1=1.22, x0=0, x1=-20)
b("صباح الجمعه في الرياض", dict(tpl="title", lines=["ماذا لو صرت أسرع من البرق…", "ولا تقدر تتوقف؟"]), bars="scope", cap=False, sfx=[SFX("riser", 0, -12)])
b("تصب كوب شاي ساخن", st("home", [C("YOU", 0.5, "holdFront", "smile", 1, s=1.6)], so=dict(mood="day"), cam=PUSH, labels=[L("الرياض — صباح الجمعة", y=0.18, box=True)]))
b("تخطو خطوه واحده ومضه", ins("ksamap", label="خطوة واحدة…"), sfx=[SFX("whoosh", 0.4, -8), SFX("impact", 0.8, -12)])
b("وفجاه تشم رائحه البحر", st("seacafe", [C("YOU", 0.5, "holdFront", "surprised", 1, s=1.6)], so=dict(mood="day"), cam=IN, labels=[L("كورنيش جدة", y=0.18, box=True)]))
b("ماذا لو صرت اسرع من البرق", bl("ماذا لو صرت أسرع من البرق… ولا تقدر تتوقف؟", "archive", size=56), cap=False, sfx=[SFX("stinger", 0.1, -10)])
b("تحاول ان تقف فتنزلق", ins("dash", label="ما أقدر أوقف!"), sfx=[SFX("whoosh", 0.1, -10)])
b("الشرر يتطاير خلفك", ins("dash", cam=IN, expr="surprised"))
b("في البدايه يبدو الامر رائعا", ins("dash", fire=False, pose="stand", expr="laugh", label="لا زحمة… ولا انتظار"), music_cut="hopeful")
b("تزور جدتك في ابها", ins("ksamap", to="abha", label="الرياض ← أبها… قبل أن يبرد العشاء"))
b("هذا خيال لكن البرق", bl("هذا خيال… لكن البرق الحقيقي أعجب", "archive", coral=True), cap=False)
b("وفي اخر هذه الحلقه ستعرف", bl("في آخر الحلقة: ما الذي سيوقفك فعلًا؟", "archive", size=60), cap=False)
b("حين تري البرق فانت تري", ins("leader"), in_=DIP, music_cut="calm")
b("فقبلها ينزل من السحابه", ins("leader", cam=IN))
b("وبحسب موسوعه بريتانيكا", da(value="⅓ سرعة الضوء", label="≈ 100,000 كم في الثانية", size=150))
b("والمسافه بالطريق بين الرياض", ins("ksamap", label="≈ 950 كم بالطريق"))
b("فلو كنت اسرع من البرق", da(value="0.0095 ث", label="الرياض ← جدة… أسرع من رمشة عين", size=170, color="coral"))
b("وفي تلك اللحظه تصل حراره", da(value="30,000°", label="≈ 5 أضعاف سطح الشمس", size=170, color="coral"))
b("فيتمدد الهواء حولها", ins("thunder"))
b("ولان الضوء اسرع من الصوت", ins("thunder", cam=IN))
b("وبحسب قياسات الاقمار", da(value="40–50", label="برقًا في كل ثانية حول الأرض (ناسا)", size=180))
b("ومع ذلك هناك رجل", sc("city", [C("SULLIVAN", 0.5, "stand", "neutral", 1, s=1.6)], so=dict(mood="dusk"), cam=PUSH, labels=[L("روي سوليفان — حارس حديقة", y=0.18, box=True)]))
b("بين عام الف وتسعمئه واثنين واربعين", da(value="7 مرات", label="ضربه البرق بين 1942 و1977", size=200, color="coral"))
b("وهو امر نادر جدا", da(value="نادر جدًا", label="احتمال ضئيل في العام الواحد", size=160))
b("وتعتبره موسوعه غينيس", ins("news", head="أكثر إنسان ضربه البرق", who="SULLIVAN"))
b("روي لم يكن اسرع", fc("SULLIVAN", "city", "smile", side=0.0))
b("واذا اعجبتك القصه حتي الان", ins("likesub", label="أعجبتك القصة؟"), sfx=[SFX("pop", 0.3, -10)])
b("وهنا تبدا المشكله", bl("وهنا تبدأ المشكلة", "archive", coral=True), cap=False, music_cut="tension")
b("في اول مره تنطلق فيها", ins("sonic", label="وسط الرياض"), sfx=[SFX("impact", 1.0, -6)])
b("وتتكسر نوافذ المحلات", ins("sonic", cam=IN))
b("ويخرج الناس من بيوتهم", ins("tvnews", ticker="عاجل: صوت غامض فوق الرياض"))
b("والسبب انك تجاوزت سرعه الصوت", da(value="≈ 1250 كم/س", label="سرعة الصوت قرب الأرض", size=160))
b("واول من تجاوز سرعه الصوت", sc("studio", [C("YEAGER", 0.5, "stand", "smile", 1, s=1.6)], cam=PUSH, labels=[L("تشاك ييغر — 1947", y=0.18, box=True)]))
b("وهذا جرب فعلا علي مدينه", da(value="أوكلاهوما سيتي 1964", label="تجربة على مدينة كاملة", size=110))
b("فطارت الطائرات فوق مدينه", da(value="1253", label="انفجارًا صوتيًا في نحو 6 أشهر", size=200, color="coral"))
b("ووصلت الاف الشكاوي", ins("sonic", label="آلاف الشكاوى: زجاج مكسور وجدران متشققة"))
b("اما انت فتحدث انفجارا", st("city", [C("YOU", 0.5, "walk", "worried", 1, s=1.4)], so=dict(mood="day"), cam=PUSH, labels=[L("إلى البقالة… بووم", y=0.18, box=True)]))
b("وعلي الطريق السريع بين الرياض", ins("dash", fire=False, pose="stand", expr="worried", label="طريق الرياض – جدة"))
b("وتصل الي بيتك رساله", ins("news", head="ممنوع الركض داخل المدينة", who="YOU"))
b("ثم تاتي المشكله الثانيه", st("home", [C("YOU", 0.5, "stand", "surprised", 1, s=1.6)], cam=PUSH, labels=[L("كمّ محترق… ونعل ذائب", y=0.18, box=True)]))
b("فالهواء ليس فراغا", da(value="الهواء ليس فراغًا", label="ينضغط أمامك… ويسخن", size=140))
b("وهذا ما كان يواجهه مكوك", ins("shuttle"))
b("وهذا ايضا ما يجعل الشهب", da(value="الشهب", label="تتوهج لأن الهواء أمامها ينضغط ويسخن", size=180))
b("فان كنت اسرع منها بكثير", ins("dash", night=True, label="شهاب يمشي على الأرض"))
b("ثم تاتي المشكله الثالثه الجوع", st("home", [C("YOU", 0.5, "sit", "sad", 1, chair=True, s=1.5)], cam=PUSH))
b("وبحساب تقريبي يحرق الانسان", da(value="≈ 1 سعرة", label="لكل كغ في كل كم ركض", size=170))
b("فشاب وزنه سبعون", ins("food"))
b("فتعود الي البيت وتاكل", st("home", [C("YOU", 0.38, "sit", "laugh", 1, chair=True, s=1.4), C("MOM", 0.62, "stand", "surprised", -1, s=1.5)], cam=PUSH))
b("وتقول لك لو بقيت هكذا", fc("MOM", "home", "surprised", side=0.3, rimSide=1))
b("والان الي المفاجاه", bl("المفاجأة: الخطر في التوقف", "archive"), cap=False, in_=DIP, music_cut="calm")
b("وهناك رجل عرف هذا بجسده", sc("clinic", [C("STAPP", 0.5, "explain", "thinking", 1, s=1.6)], cam=PUSH, labels=[L("جون بول ستاب", y=0.18, box=True)]))
b("وكان كثيرون يظنون يومها", da(value="18 ضعفًا؟", label="الحد الذي ظنوه للجسم", size=180))
b("وبدلا من ان يجرب علي غيره", fc("STAPP", "clinic", "determined", side=0.3, rimSide=1))
b("في العاشر من ديسمبر", ins("sled"), sfx=[SFX("whoosh", 0.2, -8)])
b("ووصلت سرعته الي نحو", da(value="1017 كم/س", label="«أسرع رجل على الأرض»", size=170, color="coral"))
b("ثم ضربت الزلاجه حوضا", ins("sled", stop=True), sfx=[SFX("impact", 0.3, -6)])
b("وفي تلك اللحظه ضغط", ins("gbars"))
b("وللمقارنه طيارو الطائرات", ins("gbars", cam=IN))
b("فخرج بكدمات وبثور", da(value="كدمات + عمى مؤقت", label="ثمن ثانية ونصف", size=130, color="coral"))
b("لكنه عاش واثبت", fc("STAPP", "clinic", "smile", side=0.0))
b("وهنا المفاجاه الكبري", bl("من أخطر توقف… إلى حزام الأمان", "archive"), cap=False, sfx=[SFX("stinger", 0.1, -10)])
b("حزام الامان في السياره", st("city", [C("DAD", 0.45, "sit", "smile", 1, s=1.4), C("YOUKID", 0.6, "sit", "smile", 1, s=1.1)], so=dict(mood="day"), cam=PUSH, labels=[L("حزام الأمان", y=0.18, box=True)]))
b("وما زال مؤتمر علمي", ins("news", head="مؤتمر ستاب لحوادث السيارات", who="STAPP"))
b("اما الثمن غير المتوقع", bl("الثمن: تنطلق… ولا تتوقف بأمان", "archive", coral=True), cap=False, sfx=[SFX("impact", 0.2, -10)], music_cut="sad")
b("فلو توقفت فجاه بعد سرعه", da(value="ملايين المرات", label="أكبر من ضغط ستاب", size=150, color="coral"))
b("ولو توقفت ببطء", ins("dash", label="كيلومترات… وأنت تشتعل"))
b("والان الي ما وعدتك به", bl("الجواب الموعود", "archive"), cap=False, in_=DIP, sfx=[SFX("stinger", 0.1, -10)], music_cut="hopeful")
b("ما الشيء الذي سيوقفك فعلا", da(value="ما الذي يوقفك؟", label="", size=150))
b("الجواب ليست الجدران", ar(hero=True, heroC="YOU", pose="think", expr="thinking", n=40, cards=["هواء يحرقك", "توقف يضغطك"], cardsX=[0.3, 0.7], gap=1.0))
b("فالسرعه وحدها لا تؤذي", ins("orbit"))
b("الذي يؤذي هو التغير", da(value="التغيّر المفاجئ", label="هو الذي يؤذي… لا السرعة", size=140))
b("وفي اخر قصتنا تجلس", st("seacafe", [C("YOU", 0.35, "sit", "smile", 1, s=1.3), C("MOM", 0.5, "sit", "smile", -1, s=1.3), C("SALMA", 0.65, "sit", "smile", -1, s=1.1)], so=dict(mood="dusk"), cam=PUSH, labels=[L("كورنيش جدة", y=0.18, box=True)]))
b("وتقرر ان تمشي بسرعه البشر", fc("YOU", "seacafe", "smile", side=0.3, rimSide=1))
b("ثم تشتري كوب شاي جديد", st("seacafe", [C("YOU", 0.5, "holdFront", "smile", 1, s=1.6)], so=dict(mood="dusk"), cam=PULL))
b("وتكتشف ان اجمل لحظات", st("seacafe", [C("DAD", 0.25, "sit", "smile", 1, s=1.25), C("YOU", 0.42, "sit", "smile", 1, s=1.25), C("MOM", 0.58, "sit", "smile", -1, s=1.25), C("SALMA", 0.74, "sit", "smile", -1, s=1.05)], so=dict(mood="dusk"), cam=DRIFT))
b("واذا استمتعت بهذه القصه", ins("likesub", label="إعجاب + اشتراك + شاركها مع أسرع صديق عندك"), sfx=[SFX("pop", 0.3, -10)])
b("وفي الحلقه القادمه", bl("ماذا لو قدرت تسمع أكبر سر عند كل شخص… دون أن يتكلم؟", "archive", str2="الحلقة القادمة", at2=0.8, size=52), cap=False, sfx=[SFX("riser", 0, -12)])
b("والان سؤال الحلقه", dict(tpl="endscreen", q="لو خُيّرت: أسرع من البرق… حتى لو كان التوقف أخطر من السرعة؟", cast=["YOU", "STAPP", "SULLIVAN", "YEAGER", "MOM", "SALMA"]), in_=FADE, cap=False)


# ---- resolve anchors -> contiguous shots ----
shots = []; pos = 0; idxs = []
for anchor, params, meta in B:
    i = find(anchor, pos); idxs.append(i); pos = i + 1
starts = [0.0] + [max(0.0, W[i]["start"] - 0.15) for i in idxs[1:]]
for k in range(1, len(starts)):
    if starts[k] < starts[k - 1] + 0.6: starts[k] = starts[k - 1] + 0.6
for k, ((anchor, params, meta), i) in enumerate(zip(B, idxs)):
    s0 = round(starts[k], 3); s1 = round(starts[k + 1], 3) if k + 1 < len(B) else DUR
    j1 = idxs[k + 1] if k + 1 < len(B) else len(W)
    line = " ".join(re.sub(r"[ً-ْٰ]", "", w["word"]) for w in W[i:j1])
    p = json.loads(json.dumps(params))
    def rel(phrase, end=False):
        a = find(phrase, max(0, i - 3)); n = len([x for x in phrase.split() if norm(x)])
        return round((W[a + n - 1]["end"] if end else W[a]["start"]) - s0, 2)
    for ch in p.get("chars", []):
        if "tp" in ch: ch["talk"] = [rel(ch["tp"]), rel(ch["tp"], True)]; del ch["tp"]
    if "talkp" in p: p["talk"] = [rel(p["talkp"]), rel(p["talkp"], True)]; del p["talkp"]
    for Lb in p.get("labels", []):
        if "ap" in Lb: Lb["at"] = max(0.1, rel(Lb["ap"]) - 0.1); del Lb["ap"]
    for pin in p.get("pins", []):
        if len(pin) > 3 and isinstance(pin[3], str): pin[3] = max(0.1, rel(pin[3]) - 0.1)
    sh = {"id": f"s{k + 1:03d}", "start": s0, "end": s1, "line": line, "scene": f"{p['tpl']} {p.get('set', p.get('kind', ''))}",
          "set": p.get("set", ""), "bars": meta.get("bars"), "in": meta.get("in_", {"type": "cut"}), "sfx": meta.get("sfx", []), "params": p, "notes": ""}
    if "amb" in meta: sh["amb"] = meta["amb"]
    if meta.get("cap") is False: sh["captions"] = False
    shots.append(sh)
base_shots = list(shots)


# ---- auto-split long shots (> 6 s) at a word boundary for a livelier pace ----
VAR = [dict(z0=1.12, z1=1.2, x0=40, x1=-20), dict(z0=1.0, z1=1.06, x0=-60, x1=30)]
out = []
for sh in shots:
    d = sh["end"] - sh["start"]; tpl = sh["params"]["tpl"]
    if d > 3.6 and tpl in ("stage", "insert", "archive", "data"):
        n = 2 if d < 11 else 3; cuts = [sh["start"] + d * k / n for k in range(1, n)]
        cut_t = []
        for c in cuts:
            ws = [w["start"] - 0.12 for w in W if sh["start"] + 1.5 < w["start"] - 0.12 < sh["end"] - 1.5]
            cut_t.append(min(ws, key=lambda x: abs(x - c)) if ws else c)
        bounds = [sh["start"]] + sorted(set(round(x, 3) for x in cut_t)) + [sh["end"]]
        for k in range(len(bounds) - 1):
            p2 = json.loads(json.dumps(sh["params"]))
            if k > 0:
                p2["cam"] = VAR[(k - 1) % 2]
                for Lb in p2.get("labels", []): Lb["at"] = max(0.05, Lb.get("at", 0.3) - (bounds[k] - bounds[0]))
            s2 = dict(sh, start=bounds[k], end=bounds[k + 1], params=p2)
            if k > 0: s2["in"] = {"type": "cut"}; s2["sfx"] = []
            out.append(s2)
    else: out.append(sh)
for i, sh in enumerate(out): sh["id"] = f"s{i + 1:03d}"
shots = out

# music sections from music_cut markers
music = []; cur = ("playful", 0.35, 0.0)
cuts = {"sad": ("sad", 0.35), "hopeful": ("hopeful", 0.35), "tension": ("tension", 0.6), "calm": ("calm", 0.3)}
for (anchor, params, meta), sh in zip(B, base_shots):
    if sh["params"]["tpl"] == "title": music.append({"start": cur[2], "end": sh["start"], "mood": cur[0], "intensity": cur[1]}); cur = ("wonder", 0.4, sh["start"])
    if sh["id"] == "s032": pass
    if "music_cut" in meta:
        music.append({"start": cur[2], "end": sh["start"], "mood": cur[0], "intensity": cur[1]}); m, it = cuts[meta["music_cut"]]; cur = (m, it, sh["start"])
music.append({"start": cur[2], "end": DUR, "mood": cur[0], "intensity": cur[1]})
# montage after title back to playful
for k, m in enumerate(music):
    if m["mood"] == "wonder":
        t_end = m["end"]; m["end"] = round(m["start"] + 8, 3); music.insert(k + 1, {"start": m["end"], "end": t_end, "mood": "playful", "intensity": 0.45}); break
story = {"title": "ماذا لو صرت أسرع من البرق… ولا تقدر تتوقف؟", "duration": DUR, "shots": shots, "music": music, "sfx": []}
json.dump(story, open(f"{PROJ}/story/shots.json", "w"), ensure_ascii=False, indent=1)
d = [s["end"] - s["start"] for s in shots]; d.sort()
print(len(shots), "shots; median", round(d[len(d) // 2], 2), "min", round(d[0], 2), "max", round(d[-1], 2))
print("music:", [(m["mood"], round(m["start"]), round(m["end"])) for m in music])
