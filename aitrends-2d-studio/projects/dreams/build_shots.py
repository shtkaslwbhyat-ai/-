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
G = lambda sc, **kw: ins("drm", sc=sc, **kw)
FZ = lambda **kw: ins("frz", sc="answer", **kw)
P1 = [["مرضى الخدار", 83, "c"], ["الأصحاء", 15, "b"]]
b("تطير", dict(tpl="title", lines=["ماذا لو تذكّرت كل حلم…", "كأنه حدث فعلًا؟"]), bars="scope", cap=False, sfx=[SFX("riser", 0, -12)])
b("فوق مراكش ليلا", G("fly"))
b("ثم تستيقظ", G("fly", fall=True), sfx=[SFX("impact", 0.6, -10)])
b("ماذا لو تذكرت", G("wake", sit=True, cloud="koutoubia"))
b("وفي اخر الحلقة ستعرف", G("clean", label="في آخر الحلقة: لماذا ينسى دماغك أحلامك عمدًا؟"))
b("وماذا يحدث لو توقف", G("clean", stop=True))
b("وفي هذه القصة شيء حقيقي", G("eye", lbl="وفي القصة شيء حقيقي فعلًا… في آخر الفيديو"))
b("انت في سريرك", G("wake", sit=True, ex="awe", cloud="square", label="مراكش"))
b("دخان الشواء", G("halqa", label="ساحة جامع الفنا"))
b("هذا خيال", bl("هذا خيال… لكن العلم يقول: أنت تحلم كل ليلة… ثم تنسى", "archive", coral=True, size=44), cap=False)
b("في عام الف وتسعمئة وثلاثة", G("aser", year="1953", name="يوجين أسيرنسكي وابنه أرموند"), in_=DIP, music_cut="calm")
b("فراى عينيه", G("eye", old=True))
b("وحين ايقظوا النائمين", G("aser", fast=True, point=True, ex="awe"))
b("سموها", G("eye", old=True, lbl="نوم حركة العين السريعة — REM"))
b("واذا كنت تريد ان تعرف", ins("likesub", label="اضغط إعجاب واشترك"), sfx=[SFX("pop", 0.3, -10)])
b("في الصباح الاول", G("tell"), music_cut="hopeful")
b("المئذنة والريح", G("fly"))
b("كنت تطير حول", G("fly", label="مئذنة الكتبية"))
b("وهي في الحقيقة", G("height"))
b("وتتذكر حتى عدد", G("tell"))
b("سلمى تفتح فمها", G("tell", wow=True))
b("وفي المدرسة يتجمع", G("circle", say="احكِ لنا حلم البارحة!"))
b("تصير مثل الحكواتية", G("halqa"))
b("وهذه الساحة نفسها", G("halqa", unesco=True))
b("وانت صرت حكواتيا", G("circle"))
b("وفي اليوم التالي", G("wake", day=True, sit=True, ex="awe", cloud="square"))
b("في الليلة الواحدة", G("night"))
b("والعلماء يقدرون", G("night", share=True))
b("والناس ينسون", G("fade"))
b("ترسم خريطة", G("map"))
b("وفي ليلة", G("wake", sleep=True))
b("جدك الذي رحل", G("grandpa", ex="smile", yex="awe"), music_cut="sad")
b("يجلس معك في حديقة", G("grandpa", laugh=True, label="حديقة ماجوريل"))
b("وحين تستيقظ", G("cry"))
b("اجمل قدرة في العالم", bl("أجمل قدرة في العالم…", "archive", size=56), cap=False, music_cut="hopeful")
b("وتذكر في اخر القصة", G("eye", lbl="وتذكّر: في آخر القصة شيء حقيقي…"))
b("لكن لماذا ينسى", bl("لماذا ينسى الناس أحلامهم أصلًا؟", "archive", size=52), cap=False, music_cut="calm")
b("في عام الفين وتسعة عشر", G("mice"), in_=DIP)
b("وجدوا خلايا", G("mice", cam=IN))
b("وحين نشطوها", G("mice", mode="on"))
b("وحين اوقفوها", G("mice", mode="off"))
b("يبدو ان الدماغ", G("clean"))
b("اما دماغك انت", G("clean", stop=True))
b("وتبدا المشكلة الاولى", da(value="1", label="المشكلة الأولى: حلم أم واقع؟", size=160), music_cut="tension", sfx=[SFX("impact", 0.2, -12)])
b("تقابل صديقك ادم", G("adam", label="ساحة جامع الفنا"))
b("ادم ينظر اليك", G("adam", m="what"))
b("وتفهم انه اقرضك", G("adam", m="laugh"))
b("ثم تدخل البيت", G("salma"))
b("سلمى تبكي", G("salma", m="cry"))
b("وهاتفك في جيبك", G("salma", m="pocket"))
b("وفي المساء تعتذر", G("mom"))
b("امك تستغرب", G("mom", q=True))
b("وهذا يحدث لاناس", G("narco"), in_=DIP, music_cut="calm")
b("سالت الباحثة", G("narco", name="إيرين وامزلي وزملاؤها — 2014"))
b("ثلاثة وثمانون في المئة", G("bars", title="خلطوا حلمًا بواقع", rows=P1))
b("وبعض هذه الذكريات", G("bars", title="خلطوا حلمًا بواقع", rows=P1, foot="بعضها بقي أيامًا… وأسابيع"))
b("وهنا تبدا المشكلة الثانية", da(value="2", label="المشكلة الثانية: الذاكرة ليست تسجيلًا", size=160), music_cut="tension", sfx=[SFX("impact", 0.2, -12)])
b("تظن انك تستطيع", G("twin"))
b("بعضها فطور عادي", G("twin", cam=IN))
b("والذاكرة نفسها", G("puzzle", txt="الذاكرة ليست تسجيلًا"))
b("في عام الف وتسعمئة وخمسة", G("loftus", label="إليزابيث لوفتس — 1995"), in_=DIP)
b("ثلاث قصص حقيقية", G("loftus"))
b("ونحو ربعهم", G("loftus", quarter=True))
b("الدماغ لا يحفظ", G("puzzle"))
b("وانت تعطيه", G("jar", n=5))
b("وما زال امامك", bl("وما زال أمامك أغرب جزء…", "archive", size=56), cap=False)
b("وتاتي المشكلة الثالثة", da(value="3", label="المشكلة الثالثة: دماغ يمتلئ", size=160), sfx=[SFX("impact", 0.2, -12)])
b("في الشهر الاول", G("jar"))
b("اعراس لم تحضرها", G("jar", list=True))
b("وفي الفصل", G("class"))
b("وتستيقظ كل صباح", G("tired"))
b("تخاف من النوم", G("tired", night=True))
b("وهذا ايضا له قصة", G("price", name="جيل برايس — جامعة كاليفورنيا"), in_=DIP, music_cut="calm")
b("تذكر ايام حياتها", G("price"))
b("ومع ذلك وصفت", G("price", sad=True))
b("وهي تتذكر اياما", G("two"))
b("وهنا ياتي الثمن", bl("وهنا يأتي الثمن…", "archive", coral=True, size=60), cap=False, music_cut="sad", sfx=[SFX("impact", 0.2, -12)])
b("تجلس ليلا", G("wake", sit=True, ex="sad"))
b("في اخر يوم له", G("hospital", say=True, label="المستشفى"))
b("لكنك رايته بعد ذلك", G("hospital", copies=True, dream=0.5))
b("فهل قالها حقا", G("hospital", q="هل قالها حقًا؟"))
b("ام قالها في حلم", G("hospital", q="أم في حلم؟", dream=0.8))
b("تسال امك", G("photos", mom=True))
b("تبحث في الصور", G("photos"))
b("تغمض عينيك", G("blend"))
b("اغلى ذكرى عندك", bl("أغلى ذكرى عندك… لم تعد تعرف إن كانت لك", "archive", size=46), cap=False)
b("وهذا هو الثمن", FZ(big="تتذكر كل شيء…", small="ولا تعرف أي شيء حدث فعلًا"), sfx=[SFX("impact", 0.3, -10)])
b("فتقرر ان تفعل", G("notebook", m="buy", label="سوق المدينة القديمة"), music_cut="hopeful")
b("وكل صباح تكتب", G("notebook", m="write"))
b("وما ليس في الدفتر", G("line", you=True))
b("تعتذر لسلمى", G("adam", m="ok"))
b("وتبقى جملة جدك", G("notebook", m="grandpa"))
b("والان تعرف الجواب", FZ(big="لماذا ينسى دماغك أحلامك؟"))
b("دماغك ينسى احلامك عمدا", G("line"))
b("ولو توقف عن النسيان", FZ(big="لو توقف عن النسيان…", small="لخسرت ثقتك بذكرياتك كلها"))
b("والان ما الحقيقي", bl("والآن… ما الحقيقي في هذه القصة؟", "archive", size=56, str2="الحقيقة", at2=0.6), cap=False, music_cut="calm", sfx=[SFX("riser", 0, -12)])
b("في عام الفين وواحد وعشرين", G("four"), in_=DIP)
b("تحدثوا مع اناس", G("talk", m="ask"))
b("وسالوا شابا", G("talk", m="ask", q=True, name="كريستوفر مازوريك"))
b("فحرك عينيه", G("talk", m="ans"), sfx=[SFX("pop", 1.2, -10)])
b("اجاب من داخل", G("eye", lbl="أجاب… من داخل الحلم"))
b("وحين استيقظ", G("half"))
b("حتى وهو يتذكر", FZ(big="حتى وهو يتذكر حلمه…", small="نسي نصفه"))
b("اذا اعجبتك القصة", ins("likesub", label="إعجاب • اشتراك • جرس • شارك"), sfx=[SFX("pop", 0.3, -10)])
b("وفي الحلقة القادمة", bl("قصة جديدة… أغرب مما تتخيل", "archive", str2="الحلقة القادمة", at2=0.8, size=54), cap=False, sfx=[SFX("riser",0,-12)])
b("والان سؤالنا لك", G("halqa", label="هل أنت من مراكش؟"))
b("اكتب لنا", FZ(big="من أي مدينة تشاهدنا؟", small="وما آخر حلم تتذكره؟ — اكتب في التعليقات"))
b("وشارك القصة", ins("likesub", label="شارك القصة مع صديق"))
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
story = {"title": "ماذا لو تذكّرت كل حلم… كأنه حدث فعلًا؟", "duration": DUR, "shots": shots, "music": music, "sfx": []}
json.dump(story, open(f"{PROJ}/story/shots.json", "w"), ensure_ascii=False, indent=1)
d = [s["end"] - s["start"] for s in shots]; d.sort()
print(len(shots), "shots; median", round(d[len(d) // 2], 2), "min", round(d[0], 2), "max", round(d[-1], 2))
print("music:", [(m["mood"], round(m["start"]), round(m["end"])) for m in music])
