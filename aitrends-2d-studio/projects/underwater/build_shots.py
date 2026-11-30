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
b("رحله العائله الي البحر", dict(tpl="title", lines=["ماذا لو قدرت تتنفس", "تحت الماء… مثل السمك؟"]), bars="scope", cap=False, sfx=[SFX("riser", 0, -12)])
b("تقفز من القارب", ins("sea", pose="dive", swim=True, gills=False, fish=8), sfx=[SFX("whoosh", 0.2, -10)])
b("ثم تشعر بشيء غريب", ins("gills"))
b("ثلاثه شقوق صغيره", ins("gills", label="خياشيم؟!", cam=IN), sfx=[SFX("shimmer", 0.3, -10)])
b("ماذا لو قدرت تتنفس تحت", bl("ماذا لو قدرت تتنفس تحت الماء… مثل السمك؟", "archive", size=56), cap=False, sfx=[SFX("stinger", 0.1, -10)])
b("تجلس علي رمل القاع", ins("sea", pose="sit", expr="smile", fish=18))
b("وفوقك اختك تصرخ", st("seacafe", [C("SALMA", 0.5, "handsOnHead", "scared", 1, s=1.4)], cam=PUSH, labels=[L("«لقد غرق!»", y=0.18, box=True, at=0.6)]))
b("في البدايه يبدو الامر رائعا", ins("sea", pose="dive", swim=True, fish=22), music_cut="hopeful")
b("ساعات كامله بين الشعاب", ins("sea", pose="sit", expr="laugh", fish=26, x=0.35))
b("هذا خيال لكن العلماء", bl("هذا خيال… لكن العلماء حاولوا فعلًا", "archive", coral=True), cap=False)
b("وفي اخر هذه الحلقه ستعرف", bl("في آخر الحلقة: ما الذي يمنعنا حقًا؟", "archive", size=60), cap=False)
b("في عام الف وتسعمئه وواحد وستين", sc("clinic", [C("KYLSTRA", 0.5, "explain", "thinking", 1, s=1.6)], cam=PUSH, labels=[L("يوهانس كيلسترا — لايدن 1961", y=0.18, box=True)]), in_=DIP, music_cut="calm")
b("وضع فئرانا في محلول", ins("mouseliquid", year="1961", label="محلول ملحي + أكسجين + ضغط عالٍ"))
b("والفكره بسيطه في ظاهرها", da(icon="lungs", value="ملايين الأكياس", label="الأكسجين يعبر جدرانها إلى الدم", size=130))
b("وهذه الجدران لا يهمها", da(value="هواء أو سائل؟", label="المهم أن يصل الأكسجين", size=150))
b("فتنفست الفئران السائل", ins("mouseliquid", year="1961", cam=IN))
b("وكتب كيلسترا لاحقا", da(value="CO₂", label="المشكلة: طرد ثاني أكسيد الكربون", size=220, color="coral"))
b("فكل نفس تخرجه", da(value="دم حمضي", label="إذا بقي الغاز في الدم", size=160, color="coral"))
b("ثم في عام الف وتسعمئه وسته وستين", sc("clinic", [C("CLARK", 0.38, "explain", "smile", 1, s=1.5), C("GOLLAN", 0.62, "explain", "thinking", -1, s=1.5)], cam=PUSH, labels=[L("كلارك وغولان — 1966", y=0.18, box=True)]))
b("بدلا من الماء المالح", ins("mouseliquid", year="1966", label="فلوروكربون: شفاف، ثقيل، غني بالأكسجين"))
b("فغمرا فيه فئرانا تحت", ins("mouseliquid", year="1966", label="ضغط عادي… والفئران حيّة", cam=IN))
b("وبعد ذلك بسنوات طويله", sc("studio", [C("CAMERON", 0.5, "explain", "smile", 1, s=1.6)], cam=PUSH, labels=[L("فيلم «الهاوية» — 1989", y=0.18, box=True)]))
b("وتقول التقارير ان المشهد", ins("mouseliquid", pink=True, year="1989", label="«تقول التقارير»: المشهد حقيقي"))
b("واذا اعجبتك القصه حتي الان", ins("likesub", label="أعجبتك القصة؟"), sfx=[SFX("pop", 0.3, -10)])
b("وهنا تبدا المشكله", bl("وهنا تبدأ المشكلة", "archive", coral=True), cap=False, music_cut="tension")
b("في الايام الاولي ياتي", st("seacafe", [C("YOU", 0.5, "stand", "smile", 1, s=1.4), C("REPORTER", 0.25, "stand", "surprised", 1, s=1.3), C("REPORTER", 0.75, "stand", "surprised", -1, s=1.3), C("DOC", 0.88, "stand", "thinking", -1, s=1.3)], cam=PUSH))
b("بعد ساعه في القاع", ins("sea", cold=True, pose="sit", expr="scared", fish=6))
b("فالماء يسحب حراره الجسم", ins("heatloss", label="البرد يسرق حرارتك"))
b("والسمك لا يبالي", ins("sea", cold=True, who="none", fish=20, label="أغلب السمك بارد الدم"))
b("واذا هبطت حراره جسمك", ins("heatloss", label="أقل من 35° = انخفاض الحرارة", cam=IN))
b("ولهذا تجد ان الثدييات", da(value="طبقات دهن", label="الحيتان والفقمات… ومع ذلك تصعد لتتنفس", size=150))
b("ثم تاتي المشكله الثانيه", ins("sea", pose="sit", expr="sad", fish=10))
b("والسبب ان الماء فقير", ins("o2jars"))
b("والسمك يعيش بهذا القليل", da(value="أقل بكثير", label="ما يحتاجه السمك من الأكسجين", size=150))
b("فالدم فيها يجري عكس", ins("counter"))
b("ومع ذلك لو كانت عندك", da(value="≈ 50 لترًا", label="من الماء كل دقيقة… وأنت جالس (تقدير)", size=150, color="coral"))
b("فاذا سبحت ولعبت", ins("sea", pose="dive", swim=True, expr="scared", fish=10))
b("ولهذا تجد في البحر", ins("ramshark"))
b("فان توقفت اختنقت", ins("ramshark", label="إن توقف… اختنق", cam=IN))
b("وانت الان مثلها", fc("YOU", "seacafe", "worried", side=0.0))
b("وفي الطبيعه كائنات حاولت", ins("axo2"))
b("لكنه يعيش في ماء بارد", ins("axo2", label="ماء بارد… وحياة بطيئة", cam=IN))
b("وهناك السمك الرئوي", ins("lungfish", label="السمك الرئوي يتنفس الهواء"))
b("وبعض انواعه في افريقيا", ins("lungfish"))
b("كائنات تعيش بين العالمين", da(value="بين العالمين", label="ثمنه: حياة بطيئة جدًا", size=150))
b("ثم تاتي المشكله الثالثه", bl("المشكلة الثالثة… وهي أخطرها", "archive", coral=True), cap=False)
b("تصعد الي الشاطئ لترتاح", st("seacafe", [C("YOU", 0.5, "kneel", "scared", 1, s=1.5)], cam=PUSH))
b("وهذا ما يحدث للسمكه", ins("gillair"))
b("اختك ترش الماء علي رقبتك", st("seacafe", [C("YOU", 0.42, "kneel", "scared", 1, s=1.4), C("SALMA", 0.6, "reach", "cry", -1, s=1.3)], cam=PUSH))
b("فتقضي ايامك عند حافه", st("seacafe", [C("YOU", 0.5, "sit", "sad", 1, s=1.4)], cam=PULL, labels=[L("نصفك في البحر… ونصفك على الرمل", y=0.18, box=True)]))
b("والان الي المفاجاه", bl("المفاجأة", "archive"), cap=False, in_=DIP, music_cut="calm")
b("هل نجح الانسان يوما", bl("هل تنفّس إنسان سائلًا يومًا؟", "archive", coral=True), cap=False)
b("فالاطفال الخدج الذين", ins("incubator", label="أطفال خُدّج"))
b("فقال العلماء ماذا لو", ins("incubator", label="«ماذا لو ملأنا الرئة بسائل؟»", cam=IN))
b("وفي عام الف وتسعمئه وتسعين", sc("clinic", [C("SHAFFER", 0.5, "explain", "smile", 1, s=1.6)], cam=PUSH, labels=[L("جامعة تمبل — 1990", y=0.18, box=True)]))
b("ثم في عام الف وتسعمئه وسته وتسعين", ins("incubator", label="1996 — ليكويفنت: 13 طفلًا"))
b("فتحسنت رئات عدد منهم", da(value="تحسّن عدد منهم", label="ونُشر في مجلة طبية كبرى", size=130))
b("لكن هذه الطريقه لم تصبح", da(value="ليس علاجًا معتمدًا", label="حتى اليوم", size=130, color="coral"))
b("وحتي في هذه التجارب", da(value="السائل ثقيل", label="الأجهزة كانت تحرّكه", size=160))
b("وهناك مفاجاه اخري", ins("triton", label="«خياشيم صناعية» — 2016"))
b("لكن العلماء والغواصين", da(value="مستحيلة بهذا الحجم", label="الماء لا يحمل أكسجينًا كافيًا لإنسان", size=110, color="coral"))
b("فغير اصحاب الجهاز كلامهم", ins("triton", cam=IN), sfx=[SFX("impact", 0.6, -10)])
b("اما الثمن غير المتوقع", bl("الثمن: لا تعيش في عالمين", "archive", coral=True), cap=False, sfx=[SFX("impact", 0.2, -10)], music_cut="sad")
b("فلكي يصير البحر بيتك", ar(hero=True, heroC="YOU", pose="stand", expr="sad", n=40, cards=["مائدة العائلة", "شارعك", "أصدقاؤك"], cardsX=[0.2, 0.5, 0.8], gap=0.8))
b("حتي اختك التي كانت", ins("sea", pose="sit", expr="sad", fish=8, label="من خلف الزجاج…"))
b("والان الي ما وعدتك به", bl("الجواب الموعود", "archive"), cap=False, in_=DIP, sfx=[SFX("stinger", 0.1, -10)], music_cut="hopeful")
b("هل يستطيع الانسان ان يتنفس", da(value="هل نتنفس الماء؟", label="", size=150))
b("الجواب السائل نفسه", da(value="السائل يحمل الأكسجين ✓", label="الفئران والتجارب أثبتت ذلك", size=110))
b("لكن ثلاثه اشياء تمنعنا", ar(hero=True, heroC="YOU", pose="think", expr="thinking", n=40, cards=["CO₂", "ثقل السائل", "ماء فقير بالأكسجين"], cardsX=[0.2, 0.5, 0.8], gap=0.8))
b("فالعقبه ليست في الخياشيم", da(value="لسنا أسماكًا", label="العقبة ليست في الخياشيم", size=170))
b("فاجسامنا الدافئه السريعه", st("city", [C("YOU", 0.5, "walk", "smile", 1, s=1.4)], so=dict(mood="day"), cam=DRIFT))
b("وربما يفيد التنفس السائل", da(value="تجربة لم تكتمل", label="ربما في الطب أو الغوص العميق يومًا", size=130))
b("وفي اخر قصتنا تجلس", st("seacafe", [C("YOU", 0.42, "sit", "smile", 1, s=1.4), C("SALMA", 0.6, "sit", "smile", -1, s=1.2)], so=dict(mood="dusk"), cam=PUSH))
b("تنظر الي البحر طويلا", st("seacafe", [C("YOU", 0.42, "sit", "smile", 1, s=1.4), C("SALMA", 0.6, "sit", "smile", -1, s=1.2)], so=dict(mood="dusk"), cam=IN, labels=[L("«سأزوره كل يوم… لكن بيتي هنا»", y=0.18, box=True, at=1.2)]))
b("وتعود مع عائلتك الي السياره", st("city", [C("DAD", 0.3, "walk", "smile", 1, s=1.4), C("MOM", 0.45, "walk", "smile", 1, s=1.4), C("YOU", 0.6, "walk", "smile", 1, s=1.3), C("SALMA", 0.72, "walk", "smile", 1, s=1.1)], so=dict(mood="dusk"), cam=DRIFT))
b("وتقرر ان تتعلم الغوص", fc("YOU", "seacafe", "smile", side=0.0))
b("واذا استمتعت بهذه القصه", ins("likesub", label="إعجاب + اشتراك + شاركها مع صديق يحب البحر"), sfx=[SFX("pop", 0.3, -10)])
b("وفي الحلقه القادمه", bl("ماذا لو صرت أسرع من البرق… ولا تقدر تتوقف؟", "archive", str2="الحلقة القادمة", at2=0.8, size=56), cap=False, sfx=[SFX("riser", 0, -12)])
b("والان سؤال الحلقه", dict(tpl="endscreen", q="لو خُيّرت: خياشيم… حتى لو صار الهواء خطرًا عليك؟", cast=["YOU", "SALMA", "KYLSTRA", "CLARK", "SHAFFER", "MOM"]), in_=FADE, cap=False)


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
story = {"title": "ماذا لو قدرت تتنفس تحت الماء… مثل السمك؟", "duration": DUR, "shots": shots, "music": music, "sfx": []}
json.dump(story, open(f"{PROJ}/story/shots.json", "w"), ensure_ascii=False, indent=1)
d = [s["end"] - s["start"] for s in shots]; d.sort()
print(len(shots), "shots; median", round(d[len(d) // 2], 2), "min", round(d[0], 2), "max", round(d[-1], 2))
print("music:", [(m["mood"], round(m["start"]), round(m["end"])) for m in music])
