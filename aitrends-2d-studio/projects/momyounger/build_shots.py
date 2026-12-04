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
b("امك تضع الفطور امامك", dict(tpl="title", lines=["ماذا لو بدأت أمك تكبر بالعكس…", "وأنت تكبر؟"]), bars="scope", cap=False, sfx=[SFX("riser", 0, -12)])
b("وتبدو اصغر منك", st("home", [C("YOU", 0.4, "sit", "surprised", 1, chair=True, s=1.45), C("MOM", 0.6, "stand", "smile", -1, s=1.45)], so=dict(mood="day"), cam=PUSH))
b("ماذا لو بدات امك", bl("ماذا لو بدأت أمك تكبر بالعكس… وأنت تكبر؟", "archive", size=56), cap=False, sfx=[SFX("stinger", 0.1, -10)])
b("وفي اخر الحلقه ستعرف", st("home", [C("MOM", 0.5, "stand", "smile", 1, s=1.6)], so=dict(mood="day"), cam=IN, labels=[L("في آخر الحلقة: هل يمكن إرجاع العمر؟", y=0.2, box=True, at=0.2)]))
b("شعرها الابيض صار اسود", ins("agemeter", to=30))
b("قبل عام كانت في الخمسين", ins("agemeter", sub="قبل عام… واليوم", cam=IN))
b("وتركض معك علي كورنيش", st("seacafe", [C("MOM", 0.55, "walk", "laugh", 1, s=1.4), C("YOU", 0.38, "walk", "worried", 1, s=1.4)], so=dict(mood="day"), cam=DRIFT, labels=[L("كورنيش الإسكندرية", y=0.18, box=True)]))
b("هذا خيال لكن العلماء", bl("هذا خيال… لكن العلماء أرجعوا الزمن داخل الخلايا", "archive", coral=True, size=56), cap=False)
b("في عام الفين وسته نشر", sc("clinic", [C("YAMANAKA", 0.4, "explain", "smile", 1, s=1.5), C("TAKAHASHI", 0.62, "stand", "thinking", -1, s=1.5)], cam=PUSH, labels=[L("ياماناكا وتاكاهاشي — 2006", y=0.18, box=True)]), in_=DIP, music_cut="calm")
b("بدا الفريق باربعه وعشرين", ins("genes24"))
b("اربعه جينات فقط ادخلوها", ins("ipscell"))
b("خليه نسيت انها خليه جلد", ins("ipscell", label="قلب · عصب · عظم", cam=IN))
b("وسميت هذه الخلايا", da(value="الخلايا الجذعية المستحثة", label="iPS", size=90))
b("وبعد عام واحد فقط", da(value="2007", label="الشيء نفسه بخلايا جلد بشرية", size=200))
b("واليوم تستعمل هذه الخلايا", da(icon="brain", value="أمراض · أدوية", label="في مختبرات كثيرة", size=130))
b("وفي عام الفين واثني عشر نال", ins("news", head="نوبل الطب 2012", who="YAMANAKA"))
b("ففي عام الف وتسعمئه واثنين وستين", ins("frog"))
b("والغريب ان احد معلميه", sc("classroom", [C("GURDON", 0.5, "stand", "sad", 1, kid=True, s=1.2), C("TEACHER", 0.75, "explain", "angry", -1, s=1.45)], cam=PUSH, labels=[L("«فكرة سخيفة»", y=0.18, box=True)]))
b("ثم نال نوبل بعد نصف", fc("GURDON", "studio", "smile", side=0.3, rimSide=1))
b("اي ان ساعه الخليه", ins("epiclock"))
b("ففي عام الفين وثلاثه عشر نشر", ins("epiclock", cam=IN))
b("وقد يختلف هذا العمر", da(value="40 ≠ 40", label="عمر الجسم قد لا يساوي عمرك", size=170))
b("واذا اعجبتك القصه حتي الان", ins("likesub", label="أعجبتك القصة؟"), sfx=[SFX("pop", 0.3, -10)])
b("وهنا تبدا المشكله", bl("وهنا تبدأ المشكلة", "archive", coral=True), cap=False, music_cut="tension")
b("في اجتماع اولياء الامور", st("classroom", [C("TEACHER", 0.25, "talk", "smile", 1, s=1.4), C("MOM", 0.55, "laugh", "laugh", -1, s=1.35), C("YOU", 0.72, "stand", "worried", -1, s=1.35)], cam=PUSH, labels=[L("«أختك الكبرى؟»", y=0.18, box=True, at=0.8)]))
b("وفي البيت ينظر ابوك", st("home", [C("DAD", 0.4, "stand", "sad", 1, s=1.5), C("MOM", 0.62, "stand", "smile", -1, s=1.4)], cam=PUSH))
b("وانت تشعر ان امك تبتعد", fc("YOU", "home", "sad", side=0.0))
b("ثم تاتي المشكله الثانيه", st("bedroom", [C("YOU", 0.4, "holdFront", "smile", 1, s=1.4), C("MOM", 0.6, "sit", "thinking", -1, s=1.35)], so=dict(mood="night"), cam=PUSH, labels=[L("«متى كان هذا؟»", y=0.18, box=True, at=1.5)]))
b("جسدها يصغر والسنوات", ins("album", caps=["يوم وُلدت", "أول يوم دراسي", "حفل التخرج", "؟"], label="تخرج من ذاكرتها واحدة بعد الأخرى"))
b("ثم تاتي المشكله الثالثه", ins("agemeter", **{"from": 30, "to": 12, "sub": "مراهقة… ثم طفلة"}))
b("وفي شارع مزدحم قرب", st("city", [C("YOU", 0.45, "walk", "sad", 1, s=1.45), C("MOMKID", 0.58, "walk", "smile", 1, s=1.0)], so=dict(mood="day"), cam=PUSH, labels=[L("محطة الرمل", y=0.18, box=True)]))
b("اليد التي امسكتك", fc("YOU", "city", "sad", side=0.3, rimSide=1))
b("وفي الليل تقرا لها", st("bedroom", [C("YOU", 0.42, "sit", "smile", 1, s=1.35), C("MOMKID", 0.6, "sit", "smile", -1, s=0.95)], so=dict(mood="night"), cam=PUSH))
b("وحين يدخل ابوك الغرفه", st("bedroom", [C("DAD", 0.25, "stand", "sad", 1, s=1.4), C("YOU", 0.5, "stand", "worried", -1, s=1.35), C("MOMKID", 0.68, "stand", "scared", -1, s=0.95)], so=dict(mood="night"), cam=IN, labels=[L("«من هذا الرجل؟»", y=0.18, box=True, at=1.0)]))
b("وهذا ليس خيالا كله", bl("وهذا ليس خيالًا كله", "archive"), cap=False, in_=DIP, music_cut="sad")
b("ففي عام الف وتسعمئه وسته وصف", sc("clinic", [C("ALZHEIMER", 0.38, "explain", "thinking", 1, s=1.5), C("AUGUSTE", 0.62, "sit", "sad", -1, chair=True, s=1.4)], cam=PUSH, labels=[L("ألويس ألزهايمر — 1906", y=0.18, box=True)]))
b("ففي ثمانينيات القرن الماضي", sc("studio", [C("REISBERG", 0.5, "explain", "thinking", 1, s=1.6)], cam=PUSH, labels=[L("بري ريسبرغ", y=0.18, box=True)]))
b("فاول ما يضيع هو المهام", ins("retro"))
b("ثم الكلام ثم المشي", ins("retro", back=True))
b("وسمي ريسبرغ هذه الظاهره", da(value="الارتداد التطوري", label="تشابه تقريبي… لا تطابق", size=120))
b("وكثير من الابناء يصفون", st("home", [C("YOU", 0.42, "holdFront", "smile", 1, s=1.4), C("OLDMAN", 0.6, "sit", "neutral", -1, chair=True, s=1.4)], cam=PUSH, labels=[L("انقلبت الأدوار", y=0.18, box=True)]))
b("وبحسب منظمه الصحه العالميه", da(value="57 مليون", label="مصاب بالخرف في العالم (2021)", size=180, color="coral"))
b("وتظهر نحو عشره ملايين", da(value="≈ 10 ملايين", label="حالة جديدة كل عام", size=170))
b("اي ان ملايين الابناء", fc("YOU", "home", "sad", side=0.0))
b("والان الي المفاجاه", bl("المفاجأة: ماذا لو رجعنا أكثر من اللازم؟", "archive"), cap=False, in_=DIP, music_cut="calm")
b("في عام الفين وثلاثه عشر جرب", da(value="مدريد 2013", label="الجينات الأربعة داخل فئران حية", size=150))
b("وفعلا رجعت خلايا كثيره", ins("ipscell", label="رجعت الخلايا…"))
b("لكن بعد اسابيع ظهرت", ins("teratoma"), sfx=[SFX("impact", 0.8, -10)])
b("فالخليه رجعت الي الوراء", ins("teratoma", label="رجعت… حتى نسيت من هي", cam=IN))
b("بل وجد الباحثون في بعضها", da(value="أقوى… وأخطر", label="الرجوع داخل الجسم", size=150, color="coral"))
b("فالمشكله ليست ان نرجع", bl("المشكلة: أن نعرف متى نتوقف", "archive", coral=True), cap=False)
b("وهنا جاءت فكره اذكي", sc("clinic", [C("BELMONTE", 0.5, "explain", "smile", 1, s=1.6)], cam=PUSH, labels=[L("معهد سالك — 2016", y=0.18, box=True)]))
b("ارجعوا الخلايا قليلا فقط", ins("pulses"))
b("وبحسب المعهد عاشت", ins("pulses", cam=IN))
b("وفي عام الفين وعشرين استعمل", sc("studio", [C("SINCLAIR", 0.5, "explain", "smile", 1, s=1.6)], cam=PUSH, labels=[L("ديفيد سنكلير — هارفارد", y=0.18, box=True)]))
b("فاعادوا البصر الي فئران", ins("mouseeye"))
b("وحذر الباحثون انفسهم", da(value="تحتاج تكرارًا", label="قبل أي تجربة على البشر", size=150))
b("ويقترح سنكلير ان الشيخوخه", da(value="قرص مخدوش", label="المعلومات موجودة… لكنها لا تُقرأ (فكرة مقترحة)", size=140))
b("وفي البحر كائن يفعل", ins("jelly"))
b("لكنه كائن بلا دماغ", ins("jelly", label="بلا دماغ… بلا ذكريات", cam=IN))
b("اما الثمن غير المتوقع", bl("الثمن: الرجوع الكامل يمحو ما صنعته السنون", "archive", coral=True, size=56), cap=False, sfx=[SFX("impact", 0.2, -10)], music_cut="sad")
b("وامك ليست وجها شابا", ins("album", label="أمك = كل يوم عاشته معك"))
b("والان الي ما وعدتك به", bl("الجواب الموعود", "archive"), cap=False, in_=DIP, sfx=[SFX("stinger", 0.1, -10)], music_cut="hopeful")
b("هل يمكن ارجاع العمر فعلا", da(value="جزئيًا: خلايا وفئران ✓", label="البشر: لم يثبت بعد", size=110))
b("والثمن ان الرجوع اكثر", da(value="رجوع زائد = نسيان الهوية", label="", size=110, color="coral"))
b("فالعلم اليوم لا يحاول", da(value="إصلاح… لا إرجاع", label="دون أن ننسى", size=150))
b("وقد انطلقت في عام الفين واثنين وعشرين", da(value="3 مليارات $", label="ألتوس لابس 2022 — السباق في أوله", size=150))
b("وفي اخر قصتنا تجلس", st("seacafe", [C("YOU", 0.42, "sit", "smile", 1, s=1.4), C("MOMKID", 0.58, "sit", "smile", -1, s=0.95)], so=dict(mood="dusk"), cam=PUSH, labels=[L("كورنيش الإسكندرية", y=0.18, box=True)]))
b("وتفتح البوما صنعته لها", ins("album"))
b("وفي الصفحه الاخيره كتبت", ins("album", caps=["يوم وُلدت", "أول يوم دراسي", "حفل التخرج", "أنا ابنكِ"], label="«أنا ابنكِ… وهذا لن يتغير»", cam=IN))
b("فان نسيت يوما", fc("YOU", "seacafe", "smile", side=0.0))
b("واذا استمتعت بهذه القصه", ins("likesub", label="إعجاب + اشتراك + شاركها مع أمك"), sfx=[SFX("pop", 0.3, -10)])
b("وفي الحلقه القادمه", bl("ماذا لو كنت آخر طفل على وجه الأرض… والعالم كله يراقبك؟", "archive", str2="الحلقة القادمة", at2=0.8, size=52), cap=False, sfx=[SFX("riser", 0, -12)])
b("والان سؤال الحلقه", dict(tpl="endscreen", q="لو خُيّرت: تصغر أمك… حتى لو نسيت كل يوم شيئًا منك؟", cast=["MOM", "YOU", "YAMANAKA", "SINCLAIR", "DAD", "MOMKID"]), in_=FADE, cap=False)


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
story = {"title": "ماذا لو بدأت أمك تكبر بالعكس… وأنت تكبر؟", "duration": DUR, "shots": shots, "music": music, "sfx": []}
json.dump(story, open(f"{PROJ}/story/shots.json", "w"), ensure_ascii=False, indent=1)
d = [s["end"] - s["start"] for s in shots]; d.sort()
print(len(shots), "shots; median", round(d[len(d) // 2], 2), "min", round(d[0], 2), "max", round(d[-1], 2))
print("music:", [(m["mood"], round(m["start"]), round(m["end"])) for m in music])
