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
G = lambda sc, **kw: ins("lang", sc=sc, **kw)
b("تركب", dict(tpl="title", lines=["ماذا لو فهمت كل لغات العالم", "… من أول جملة؟"]), bars="scope", cap=False, sfx=[SFX("riser", 0, -12)])
b("وفجأة تفهم كل كلمة", G("metro", flip=0.6), sfx=[SFX("impact", 0.6, -10)])
b("ماذا لو فهمت كل لغات", bl("ماذا لو فهمت كل لغات العالم… من أول جملة؟", "archive", size=48), cap=False)
b("وفي آخر الحلقة ستعرف", G("switch", label="في آخر الحلقة: ما الشيء الوحيد الذي لن تستطيعه؟"))
b("ولماذا قد يصير أصغر", G("anil", m="call", flip=0.2, label="لماذا يصير أصغر همس… أثقل شيء؟"))
b("أنت طالب في دبي", G("metro", quiet=True, ex="smile", label="دبي — المترو"))
b("حولك في العربة", G("metro"))
b("وأنت تفهمهم جميعا", G("metro", flip=0.2, cam=IN))
b("هذا خيال", bl("هذا خيال… لكن رجلًا حقيقيًا قال إنه يتكلم نحو ستين لغة", "archive", coral=True, size=44), cap=False)
b("اسمه زياد فاضح", G("fazah", label="زياد فاضح — لبناني وُلد في ليبيريا"), in_=DIP, music_cut="calm")
b("وذكرته موسوعة غينيس", G("guinness"))
b("بأنه الرجل الذي يتكلم", G("fazah", n="≈ 60"))
b("وكان الناس يتخيلونه", G("fazah", pose="cheer", ex="joy"))
b("لكن قصة زياد لم تنته", G("fazah", pose="think", ex="thinking", cam=IN), sfx=[SFX("impact", 0.3, -12)])
b("وإذا كنت تريد أن تعرف", ins("likesub", label="اضغط إعجاب واشترك"), sfx=[SFX("pop", 0.3, -10)])
b("أما أنت فالمترو يقف", G("lostgran", label="محطة دبي مول"), music_cut="hopeful")
b("وترى جدة صينية تبكي", G("lostgran", cam=IN))
b("وأنت تسمعها بوضوح", G("lostgran", you=True, flip=0.3))
b("فتجلس بجانبها", G("lostgran", you=True, sit=True, flip=0.01, cam=IN))
b("وتنظر إليك كأنها وجدت", G("lostgran", you=True, sit=True))
b("وبعد عشرين دقيقة", G("lostgran", you=True, son=True), sfx=[SFX("pop", 1.3, -10)])
b("وفي المساء تذهب إلى سوق", G("gold", label="سوق الذهب — ديرة"))
b("سائحة روسية تريد سوارا", G("gold", cam=IN))
b("وتخرج السائحة سعيدة", G("gold", tea=True, happy=True), sfx=[SFX("pop", 0.3, -10)])
b("ثم تساعد عاملا من نيبال", G("contract"))
b("وفي الجامعة امتحان", G("exam"))
b("وتحصل على الدرجة الكاملة", G("exam", score=True), sfx=[SFX("pop", 0.4, -10)])
b("وفي طريق العودة تشاهد", G("film"))
b("وتفكر كم سنة", G("years"))
b("وأنت أخذته في ليلة", G("years", night=True))
b("لكن لماذا يبدو هذا", bl("لكن… لماذا يبدو هذا سهلًا إلى هذا الحد؟", "archive", size=52), cap=False)
b("في عام ألفين وأربعة وعشرين", G("mit", mode="intro"), in_=DIP, music_cut="calm")
b("بعضهم يتكلم أكثر من عشر", G("mit", mode="intro", ten=True))
b("ووجدوا شيئا غريبا", G("mit", mode="native"))
b("كأن لغتك الأم", G("mit", mode="native", cam=IN))
b("وحين سمعوا لغة لا يعرفونها", G("mit", mode="near"))
b("تفهمها دون أن تحاول", da(value="بلا جهد", label="هكذا تفهم لغتك الأم", size=130))
b("والآن كل لغة في العالم", bl("والآن… كل لغة في العالم صارت لغتك الأم", "archive", coral=True, size=48), cap=False)
b("وهنا تبدأ المشكلة", G("switch"), music_cut="tension", sfx=[SFX("impact", 0.2, -12)])
b("فالفهم الذي لا يحتاج", G("switch", cam=IN))
b("في عام ألف وتسعمئة وخمسة وثلاثين", G("stroop", stroop=True), in_=DIP)
b("كتب أسماء ألوان بحبر", G("stroop"))
b("وطلب من الناس أن يقولوا", G("stroop", cam=IN))
b("فتأخروا وأخطؤوا", da(value="أبطأ • أخطاء أكثر", label="القراءة تحدث رغمًا عنك", size=100))
b("لأن الدماغ يقرأ الكلمة", G("stroop", cam=PULL))
b("وكذلك السمع", G("noise"))
b("وفي دبي يعيش ناس", G("dubai"))
b("تركب العبرة لتعبر", G("abra", n=0, ex="smile", label="العبرة — خور دبي"))
b("وزوجان خلفك يتشاجران", G("abra", n=1))
b("ورجل أمامك يخبر صديقه", G("abra", n=3, cam=IN))
b("وامرأة تهمس في الهاتف", G("abra", n=4))
b("قبل أسبوع كان كل هذا", G("noise"))
b("واليوم كل صوت قصة", G("abra", n=4, tod="dusk", ex="worried", cam=IN))
b("وكل قصة تدخل رأسك", G("abra", n=4, tod="dusk", pose="handsOnHead", ex="worried"))
b("تريد أن تصرخ توقفوا", G("abra", n=4, tod="dusk", pose="handsOnHead", ex="shocked", cam=IN), sfx=[SFX("impact", 0.3, -12)])
b("وحتى في غرفتك لا ترتاح", G("pillow"))
b("والتلفاز في الشقة", G("pillow"))
b("تضع الوسادة على أذنيك", G("pillow", pillow=True))
b("وفي الليل تذهب إلى مكتبة", G("library", ex="neutral", label="مكتبة الجامعة"))
b("وعلى الطاولة المجاورة", G("library"))
b("تقرأ السطر نفسه", G("library", reread=True))
b("ولا يدخل رأسك", G("library", reread=True, cam=IN))
b("فتغلق الكتاب وتخرج", G("library", leave=True, ex="sad"))
b("وهذا ليس خيالا", bl("وهذا… ليس خيالًا", "archive", coral=True, size=60), cap=False)
b("في عام ألف وتسعمئة وثمانية وثمانين", G("study88"), in_=DIP, music_cut="calm")
b("طلبوا من طلاب أن يقرؤوا", G("study88", cam=IN))
b("فكان الكلام المفهوم", G("study88", cam=PULL))
b("لأن الكلام الذي لا تفهمه", G("noise"))
b("أما الذي تفهمه", G("library", reread=True))
b("وأنت الآن لم يعد حولك", bl("وأنت الآن… لم يعد حولك كلام لا تفهمه", "archive", size=48), cap=False)
b("ثم يحدث شيء أسوأ", G("mallname"), music_cut="tension", sfx=[SFX("impact", 0.6, -10)])
b("في دبي مول وسط آلاف", G("mallname", cam=IN))
b("عام ألف وتسعمئة وثلاثة وخمسين", G("ears", label="كولن شيري — تأثير حفلة الكوكتيل"), in_=DIP, music_cut="calm")
b("وبعده بست سنوات", G("ears", year="1959", dich=True))
b("لكن حين ظهر اسم الشخص", G("ears", year="1959", dich=True, name=True))
b("وحين أعاد باحثان", G("ears", year="1995", dich=True, name=True, cam=IN))
b("الدماغ يراقب اسمك", G("mallname"))
b("وأنت الآن تلتقط اسمك", G("mallname", cam=IN), music_cut="tension")
b("زملاؤك الكوريون يضحكون", G("campus"))
b("وبائع السوق يقول", G("seller"))
b("كلام كان سيمر", G("seller", cam=IN))
b("والآن لا شيء يمر", bl("والآن… لا شيء يمرّ", "archive", coral=True, size=60), cap=False)
b("وفي ليلة تنزل إلى باب", G("anil", m="sit", you=True, youEx="neutral"), music_cut="sad")
b("أنيل سائق التوصيل", G("anil", m="sit", label="أنيل — سائق توصيل"))
b("يكلم أمه في الهند", G("anil", m="call", flip=9))
b("أنا بخير يا أمي", G("anil", m="call", flip=0.2, cam=IN))
b("ثم يغلق الهاتف", G("anil", m="cry"))
b("وأنت وحدك تعرف", G("anil", m="cry", you=True, cam=IN))
b("سر ليس لك", bl("سرٌّ ليس لك… ولا تستطيع أن تنساه", "archive", size=52), cap=False)
b("وتصعد إلى غرفتك", G("pillow"))
b("لكن ألم يفعلها أحد", G("fazah", pose="think", ex="thinking"), music_cut="tension")
b("نعود إلى زياد فاضح", G("fazah", label="زياد فاضح"))
b("عام ألف وتسعمئة وسبعة وتسعين", G("tv"), in_=DIP)
b("وجاء البرنامج بناس", G("tv", q=True))
b("سألوه أسئلة بسيطة", G("tv", q=True, cam=IN))
b("ولم يستطع أن يجيب", G("tv", fail=True), sfx=[SFX("impact", 0.3, -10)])
b("وقال زياد بعدها", G("fazah", pose="explain", ex="worried"))
b("لكن اللحظة بقيت", G("tv", fail=True, cam=PULL))
b("والدرس ليس هل صدق", bl("الدرس: إتقان عشرات اللغات أصعب بكثير مما نتخيل", "archive", size=44), cap=False)
b("وهناك رجل آخر", G("krebs"), in_=DIP, music_cut="calm")
b("يقال إنه أتقن ثمانيا", G("krebs", n=True))
b("وبعد موته حفظ دماغه", G("krebs", brain=True))
b("وبعد عقود وجد العلماء", G("krebs", brain=True, cam=IN))
b("ولم يعرفوا هل ولد", G("krebs", brain=True, q=True))
b("لكن كريبس تعلم لغاته", G("krebs", books=True))
b("وكان يختار متى يستمع", G("krebs", pose="think"))
b("أما أنت فأخذتها كلها", G("metro", flip=0.1, ex="worried"))
b("بلا تدريب وبلا زر", G("switch"), sfx=[SFX("impact", 0.6, -10)])
b("وهذا هو الثمن الحقيقي", bl("الثمن: أن يصير العالم كله مفهومًا… في كل لحظة", "archive", coral=True, size=46), cap=False)
b("الناس يظنون أن أصعب", G("noise"))
b("لكن ربما كان الأصعب", G("switch", cam=IN))
b("في نهاية الأسبوع تهرب", G("desert", car=True, label="صحراء القدرة"), music_cut="calm")
b("تطفئ السيارة وتمشي", G("desert", walk=True))
b("فقط ريح تمر", G("desert", cam=IN))
b("ولأول مرة منذ أسبوع", G("desert", ex="smile", cam=PULL))
b("تسمع طائرا بعيدا", G("desert", bird=True, ex="joy"))
b("تستلقي وتنظر", G("desert", lie=True))
b("وتفكر في أنيل", G("desert", pose="think", ex="thinking"))
b("فتعود تلك الليلة", G("anil", m="sit", you=True, youEx="smile"), music_cut="hopeful")
b("وتقول له بلغته", G("anil", m="sit", you=True, youPose="explain", youEx="smile", bubble="«أمك محظوظة بك»"))
b("فينظر إليك طويلا", G("anil", m="smile", you=True, youEx="smile", cam=IN))
b("ويقول منذ سنتين", G("anil", m="smile", you=True, youEx="smile", bubble="«منذ سنتين لم يكلمني أحد بلغتي»", bx=0.3))
b("وتجلسان معا", G("anil", m="photo", you=True, youEx="smile"))
b("ويخبرك أنها مريضة", G("anil", m="photo", you=True, youEx="sad", cam=IN))
b("والآن تعرف الجواب", bl("والآن تعرف الجواب الذي وعدناك به", "archive", size=52), cap=False)
b("الشيء الوحيد الذي لن تستطيعه", G("answer"))
b("لن يبقى حولك ضجيج", G("answer", big="لا ضجيج بريء بعد اليوم"))
b("وأصغر همس صار", G("answer", big="كل همسة… سرٌّ تحمله"))
b("لكن هذا الثقل نفسه", G("anil", m="smile", you=True, youPose="sit", youEx="joy"))
b("وإذا استمتعت بهذه القصة", ins("likesub", label="لا تنس الإعجاب والاشتراك"), sfx=[SFX("pop", 0.3, -10)])
b("وفي الحلقة القادمة", bl("قصة جديدة… أغرب مما تتخيل", "archive", str2="الحلقة القادمة", at2=0.8, size=54), cap=False, sfx=[SFX("riser", 0, -12)])
b("والآن سؤال الحلقة", G("answer", big="لو خُيّرت… هل تريد أن تفهم كل اللغات؟", small="أخبرنا في التعليقات"))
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
story = {"title": "ماذا لو فهمت كل لغات العالم… من أول جملة؟", "duration": DUR, "shots": shots, "music": music, "sfx": []}
json.dump(story, open(f"{PROJ}/story/shots.json", "w"), ensure_ascii=False, indent=1)
d = [s["end"] - s["start"] for s in shots]; d.sort()
print(len(shots), "shots; median", round(d[len(d) // 2], 2), "min", round(d[0], 2), "max", round(d[-1], 2))
print("music:", [(m["mood"], round(m["start"]), round(m["end"])) for m in music])
