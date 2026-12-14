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
G = lambda sc, **kw: ins("frz", sc=sc, **kw)
b("تطير", dict(tpl="title", lines=["ماذا لو تجمّد العالم كله", "… وبقيت وحدك تتحرك؟"]), bars="scope", cap=False, sfx=[SFX("riser", 0, -12)])
b("وتتوقف في الهواء", G("ball", fz=0.5, you=True), sfx=[SFX("impact", 0.5, -10)])
b("ماذا لو تجمد العالم", bl("ماذا لو تجمّد العالم كله… وبقيت وحدك تتحرك؟", "archive", size=48), cap=False)
b("وفي آخر الحلقة ستعرف", G("hand", label="في آخر الحلقة: ما الشيء الوحيد الذي لا يتجمّد؟"))
b("ولماذا هو الثمن", G("mirror", long=True, close=True, label="ولماذا هو الثمن؟"))
b("انت تقف قرب المدرج", G("ball", hold=0.5, frozen=True, you=True, ex="awe", label="عمّان — المدرج الروماني"))
b("الحمام معلق فوق راسك", G("ball", hold=0.5, frozen=True, you=True, ex="awe", cam=IN))
b("هذا خيال", bl("هذا خيال… لكن رجلًا حقيقيًا عاش شهرين خارج زمن العالم", "archive", coral=True, size=44), cap=False)
b("اسمه ميشيل سيفر", G("cave", who="SIFFRE", name="ميشيل سيفر — فرنسي"), in_=DIP, music_cut="calm")
b("في صيف عام", G("cave", who="SIFFRE", year="1962", depth=True))
b("لا ساعة ولا شمس", G("cave", who="SIFFRE", no=True))
b("كان ينام حين يتعب", G("cave", who="SIFFRE", phone=True, cam=IN))
b("وما حدث لعقله", G("cave", who="SIFFRE", pose="think", ex="thinking", cam=IN), sfx=[SFX("impact", 0.3, -12)])
b("واذا كنت تريد ان تعرف", ins("likesub", label="اضغط إعجاب واشترك"), sfx=[SFX("pop", 0.3, -10)])
b("اما انت فتمشي", G("crowd"), music_cut="hopeful")
b("وشاب يضحك", G("crowd", focus="laugh"))
b("تلمس الكرة في الهواء", G("balltouch"))
b("تعيدها الى قدم الطفل", G("balltouch", back=True))
b("ويبدا المطر", G("rain", label="وسط البلد — مطر لا يسقط"))
b("تمشي بينها", G("rain", touch=True))
b("ثم تنتبه الى شيء مخيف", G("slope", m="danger"), music_cut="tension", sfx=[SFX("impact", 0.2, -12)])
b("لو عاد الزمن الان", da(value="ثانية واحدة", label="وتصدمه السيارة", size=120))
b("فتحمله بهدوء", G("slope", m="carry"))
b("وحين تعيد الزمن", G("slope", m="pass"))
b("وتكتشف القاعدة", G("hand", rule=True))
b("تفتحها فيعود", G("hand", open=True, rule=True))
b("وبعد يومين امتحان", G("study", ex="worried", label="امتحان الرياضيات — بعد يومين"), music_cut="hopeful")
b("فتطبق يدك", G("hand"))
b("وتذاكر وتنام", G("study"))
b("وتنام وتذاكر", G("study", sleep=True))
b("اسبوع كامل من المذاكرة", G("study", cmp=True))
b("وتحصل على اعلى درجة", G("exam"), sfx=[SFX("pop", 0.4, -10)])
b("وادم يسالك", G("exam", adam=True))
b("وفي الطريق الى البيت", G("knafeh", m="none", label="وسط البلد — طابور الكنافة"))
b("الطابور طويل", G("knafeh", m="front"))
b("ثم تتراجع", G("knafeh", m="back"))
b("وفي المساء تصعد", G("citadel", walk=True, label="جبل القلعة"))
b("تمر بين اعمدة", G("citadel", walk=True, cam=IN, label="معبد هرقل"))
b("المدينة كلها تحتك", G("citadel"))
b("وفي اليوم التالي تمشي", G("rainbow", label="شارع الرينبو"))
b("تدخل المقاهي", G("rainbow", read=True))
b("والعلماء يقولون", G("physics"), in_=DIP, music_cut="calm")
b("فلو توقف حقا", G("physics", brain=True))
b("لكن قصتنا تسال", bl("ماذا يحدث لإنسان… يعيش خارج زمن الناس؟", "archive", size=50), cap=False)
b("وتبدا المشكلة الاولى", da(value="1", label="المشكلة الأولى: الصمت", size=160), music_cut="sad")
b("لا سيارات ولا اذان", G("blur"))
b("تتكلم مع صديقك ادم", G("silence"))
b("تضحك من نكتة", G("silence", m="laugh"))
b("تهز كتفه", G("silence", m="push"))
b("وحتى صوتك يبدو", G("blur", walk=True))
b("فتطبق يدك اطول", G("hand"))
b("ساعة ثم يوما", G("longer"))
b("لان المذاكرة لا تنتهي", G("citadel", tod="night"))
b("وهنا تبدا المشكلة الثانية", da(value="2", label="المشكلة الثانية: كم مرّ من الوقت؟", size=160), sfx=[SFX("impact", 0.2, -12)])
b("نعود الى ميشيل سيفر", G("cave", who="SIFFRE", year="1962"), in_=DIP)
b("بقي تحت الارض", G("cave", who="SIFFRE", phone=True))
b("وحين اخبره فريقه", G("cave", who="SIFFRE", ex="shocked", pose="handsOnHead"))
b("كان يظن ان امامه", G("cave", who="SIFFRE", ex="thinking", pose="think", cam=IN))
b("لقد ضاع من حسابه", G("guess", title="سيفر — 1962", real=63, thought=38))
b("وفي عام الف وتسعمئة وتسعة وثمانين", G("cave", who="FOLLINI", year="1989", name="ستيفانيا فوليني"), in_=DIP)
b("بقيت نحو مئة وثلاثين", G("guess", title="فوليني — 1989", real=130, thought=60))
b("وكان العلماء يريدون", G("cave", who="FOLLINI", pose="think", ex="thinking", label="من أجل رحلات الفضاء الطويلة"))
b("وفي اسبانيا نزلت", G("cave", who="FLAMINI", name="بياتريث فلاميني", year="غرناطة"), in_=DIP)
b("دخلته في نوفمبر", da(value="500 يوم", label="نوفمبر 2021 ← أبريل 2023", size=130))
b("قالت انها توقفت", G("cave", who="FLAMINI", pose="think", ex="thinking", label="توقفت عن العدّ في اليوم 65"))
b("وحين جاؤوا لاخراجها", G("guess", title="فلاميني — 500 يوم", real=500, thought=160))
b("بلا ناس وبلا شمس", G("cave", who="FLAMINI", ex="sad", pose="sit", cam=IN))
b("وانت الان تعيش هكذا", G("blur"), music_cut="sad")
b("بل اسوا", G("cave", who="SIFFRE", rope=True))
b("الشمس في السماء", G("phone"))
b("تنام وتستيقظ", G("phone", cycle=True))
b("فكم يوما عشت", G("phone", q=True))
b("تبدا برسم خط", G("tally"))
b("خط ثم خط", G("tally", fast=True))
b("ثم تنسى", G("tally", forget=True))
b("ثم تاتي المشكلة الثالثة", da(value="3", label="المشكلة الثالثة: جسمك يضيع", size=160), sfx=[SFX("impact", 0.2, -12)])
b("في عام الف وتسعمئة واثنين وسبعين", G("cave", who="SIFFRE", year="1972 — تكساس"), in_=DIP)
b("وبقي مئتين وخمسة", da(value="205", label="أيام في الظلام", size=170))
b("في البداية كان يومه", G("cycle"))
b("وتقلبت دورات نومه", G("cycle", range=True))
b("وخرج من الكهف", G("cave", who="SIFFRE", sad=True, ex="sad", pose="sad"))
b("ومن تجاربه", G("bodyclock"), in_=DIP)
b("انها تحتاج الى ضوء", G("bodyclock", sync=True))
b("وانت ايضا لم تعد", G("study", sleep=True, ex="worried"))
b("تاكل حين تتذكر", G("blur", walk=True))
b("وتمشي في شوارع", G("crowd", cam=IN))
b("وفي لحظة تحاول", G("blur", mom=True), music_cut="sad")
b("ثم تدخل بيتكم", G("home", you=True, ex="neutral", label="البيت — جبل عمّان"), music_cut="calm")
b("اليوم عيد ميلاد", G("home"))
b("الشمعة على الكعكة", G("home", cam=IN))
b("وسلمى تنفخ", G("home", cam=PULL))
b("وامك تصفق", G("home", you=True))
b("تمر بالمراة", G("mirror"), music_cut="tension")
b("من هذا", G("mirror", long=True, q=True), sfx=[SFX("impact", 0.2, -10)])
b("شعرك طال", G("mirror", long=True, close=True, list=True))
b("وهنا تفهم", G("hand"), music_cut="sad")
b("انت لم توقف الزمن", bl("أنت لم توقف الزمن… أنت خرجت منه وحدك", "archive", coral=True, size=48), cap=False)
b("العالم كله تجمد", G("answer", big="العالم كله تجمّد… إلا شيئًا واحدًا"))
b("انت", G("answer", big="أنت.", who="YOULONG", ex="sad"))
b("قلبك ظل ينبض", G("mirror", long=True, close=True, cam=IN))
b("اختك كبرت ثانية", G("age"))
b("وكل مرة تطبق فيها", G("gap"))
b("لا احد يتذكر", G("gap", txt="لم يعشه أحد غيرك"))
b("حتى امتحان الرياضيات", G("exam", adam=True))
b("كانك سافرت سنة", da(value="سنة", label="سفر… إلى بيت لم يشعر بغيابك", size=150))
b("وتتذكر ميشيل سيفر", G("cave", who="SIFFRE", rope=True), in_=DIP)
b("فتقف امام الكعكة", G("home", you=True, ex="sad"), music_cut="hopeful")
b("وتفتح يدك", G("hand", open=True), sfx=[SFX("riser", 0, -14)])
b("فتنطفئ الشمعة", G("home", go=True, yay=True), sfx=[SFX("pop", 0.2, -10)])
b("ثم تنظر امك اليك", G("home", go=True, you=True, say="كأنك لم ترنا منذ زمن!"))
b("وتمد يدها", G("home", go=True, you=True, say="ومتى طال شعرك هكذا؟"))
b("فتضمها", G("home", go=True, you=True, hug=True, ex="joy"))
b("وفي الليل تسمع", G("window"), music_cut="calm")
b("وتقرر لن تطبق", G("window", decide=True))
b("والان تعرف الجواب", G("answer", big="ما الشيء الوحيد الذي لا يتجمّد؟"))
b("الشيء الوحيد الذي لا يتجمد", G("answer", big="عمرك أنت", small="الشيء الوحيد الذي لا يتجمّد"), sfx=[SFX("impact", 0.3, -10)])
b("وهذا هو الثمن", G("age"))
b("فالوقت ليس دقائق", bl("الوقت ليس دقائق فقط… الوقت هو الناس الذين يعيشونه معك", "archive", size=44), cap=False)
b("واذا استمتعت بهذه القصة", ins("likesub", label="إعجاب • اشتراك • جرس • شارك"), sfx=[SFX("pop", 0.3, -10)])
b("وفي الحلقة القادمة", bl("قصة جديدة… أغرب مما تتخيل", "archive", str2="الحلقة القادمة", at2=0.8, size=54), cap=False, sfx=[SFX("riser", 0, -12)])
b("والان سؤال الحلقة", G("answer", big="لو خُيّرت… هل توقف العالم؟", small="وأنت تعرف أنك ستكبر وحدك — أخبرنا في التعليقات"))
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
story = {"title": "ماذا لو تجمّد العالم كله… وبقيت وحدك تتحرك؟", "duration": DUR, "shots": shots, "music": music, "sfx": []}
json.dump(story, open(f"{PROJ}/story/shots.json", "w"), ensure_ascii=False, indent=1)
d = [s["end"] - s["start"] for s in shots]; d.sort()
print(len(shots), "shots; median", round(d[len(d) // 2], 2), "min", round(d[0], 2), "max", round(d[-1], 2))
print("music:", [(m["mood"], round(m["start"]), round(m["end"])) for m in music])
