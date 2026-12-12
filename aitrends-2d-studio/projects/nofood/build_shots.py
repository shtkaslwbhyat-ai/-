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
G = lambda sc, **kw: ins("food", sc=sc, **kw)
b("ينطلق", dict(tpl="title", lines=["ماذا لو لم تعد تحتاج إلى الأكل", "أبدًا… إلا شيئًا واحدًا؟"]), bars="scope", cap=False, sfx=[SFX("riser", 0, -12)])
b("مدفع الإفطار", G("cannon"), sfx=[SFX("impact", 0.3, -10)])
b("وأنت لم تأكل منذ", G("cannon", cam=IN, ex="neutral"))
b("ماذا لو لم تعد تحتاج", bl("ماذا لو لم تعد تحتاج إلى الأكل أبدًا… إلا شيئًا واحدًا؟", "archive", size=48), cap=False)
b("وفي آخر الحلقة ستعرف", G("salts", label="في آخر الحلقة: ما هذا الشيء؟"))
b("ولماذا قد تكون أول لقمة", G("kahk", ex="worried", label="لماذا قد تكون أول لقمة… الأخطر؟"))
b("أنت تسكن في القاهرة", G("hussein", tod="dusk", label="القاهرة — الحسين"))
b("وعائلتك كلها تمد", G("iftar", ex="neutral"))
b("هذا خيال", bl("هذا خيال… لكن رجلًا حقيقيًا عاش بلا طعام", "archive", coral=True, size=46), cap=False)
b("ثلاثمئة واثنين وثمانين", da(value="382 يومًا", label="بلا طعام", size=150), in_=DIP, music_cut="calm")
b("اسمه أنغس باربييري", G("barb", label="أنغس باربييري — اسكتلندا"))
b("في عام ألف وتسعمئة وخمسة وستين", G("barb", cam=IN))
b("وكان وزنه أكثر من", G("scale", v0=150, v1=207, days="1965"))
b("وقرر مع أطبائه", G("barb", doc=True))
b("كانت الخطة أياما قليلة", G("clock"))
b("فاستمر أكثر من سنة", da(value="أكثر من سنة", label="بلا طعام", size=130))
b("يشرب الماء والشاي", G("drinks"))
b("وكان الأطباء يفحصون", G("blood"))
b("وحين انتهى كان وزنه", G("scale", v0=207, v1=82, days="بعد 382 يومًا"))
b("ونشر أطباؤه قصته", G("barb", thin=True, doc=True, label="مجلة طبية — 1973"))
b("وما زالت موسوعة غينيس", da(value="الرقم القياسي", label="أطول مدة بلا طعام", size=110))
b("لكن تذكر هذا التفصيل", G("drinks", label="تذكّر هذا التفصيل"))
b("باربييري لم يكن يشرب الماء فقط", G("pills", label="لم يكن الماء فقط…"))
b("وإذا كنت تريد أن تعرف ماذا", ins("likesub", label="اضغط إعجاب واشترك"), sfx=[SFX("pop", 0.3, -10)])
b("أما أنت فجسمك", G("hussein", tod="night", ex="smile"), music_cut="hopeful")
b("لا تخسر وزنا", G("hussein", tod="night", pose="cheer", ex="joy"))
b("وفي البداية يبدو الأمر", bl("وفي البداية… يبدو الأمر رائعًا", "archive", size=54), cap=False)
b("لا فطور ولا غداء", da(value="لا فطور • لا غداء • لا عشاء", label="", size=80))
b("كل يوم يزيد في يدك", G("clock"))
b("تذاكر الليل كله", G("night"))
b("وتنجح في امتحان الفيزياء", G("exam"), sfx=[SFX("pop", 0.4, -10)])
b("وتتجول في خان الخليلي", G("khan", tod="dusk", label="خان الخليلي"))
b("من العصر إلى منتصف", G("khan", tod="night", cam=IN))
b("وفي يوم الجمعة تعبر", G("tower", tod="day", friends=True, label="الزمالك"))
b("أصحابك ينزلون ليأكلوا", G("tower", tod="dusk", friends=True))
b("تنظر إلى المدينة كلها", G("tower", tod="dusk", cam=IN))
b("لا جوع يقاطعك", G("tower", tod="night", cam=PULL))
b("ومصروفك كله يبقى", G("give"))
b("فتشتري به وجبات", G("give", cam=IN))
b("وتقول لنفسك هذه أجمل", bl("«هذه أجمل قدرة في العالم»", "archive", size=56), cap=False)
b("لكن المشكلة الأولى", G("iftar", ex="neutral"), music_cut="tension", sfx=[SFX("impact", 0.2, -12)])
b("في رمضان الإفطار هو", G("iftar", tag="رمضان"))
b("أمك تقضي العصر كله", G("iftar", momPose="holdFront", cam=IN))
b("وأبوك ينتظر المدفع", G("cannon", ex="neutral"))
b("وأنت تجلس معهم وطبقك", G("iftar", ex="sad", cam=IN, label="طبقك فارغ"))
b("في اليوم الأول تضحك", G("iftar", momEx="joy", tag="اليوم 1"))
b("في اليوم الخامس تسألك", G("iftar", momPose="explain", momEx="sad", tag="اليوم 5"))
b("وفي اليوم العاشر", G("iftar", noplate=True, momEx="sad", ex="sad", tag="اليوم 10"), sfx=[SFX("impact", 0.6, -12)])
b("وفي السحور تسألك سلمى", G("suhoor"))
b("وحين تدعوكم جدتك", G("grandma"))
b("وتنظر إليك وأنت لا تلمسها", G("grandma", sad=True, cam=IN))
b("ثم يدعوك أصحابك", G("koshary"))
b("وتجلس أمامهم تشرب", G("koshary", cam=IN))
b("وهم يضحكون ويتبادلون", G("koshary"))
b("وأنت تشعر كأنك تنظر", G("koshary", glass=True))
b("فينظر إليك صديقك آدم", G("koshary", adam=True, cam=IN), sfx=[SFX("impact", 0.4, -12)])
b("وبعد أسبوعين يتوقفون", G("tower", tod="night"))
b("والأغرب أن أحدا لا يصدق", bl("والأغرب… لا أحد يصدق أنك لست جائعًا", "archive", coral=True, size=46), cap=False)
b("فالعلم يعرف جيدا", G("keys"), in_=DIP, music_cut="calm")
b("في عام ألف وتسعمئة وأربعة وأربعين", G("keys", label="أنسل كيز — جامعة مينيسوتا"))
b("تطوع فيها ستة وثلاثون", G("keys", cam=IN))
b("وكان الهدف أن يعرف", G("keys"))
b("فماذا حدث لهؤلاء", bl("فماذا حدث لهؤلاء الرجال؟", "archive", size=56), cap=False)
b("صار الطعام يملأ", G("dream"))
b("يحلمون به ويتكلمون", G("dream", cam=IN))
b("وبدأ كثير منهم يجمع", G("books"))
b("مع أن أكثرهم لم يكن", G("books", cam=IN))
b("أما أنت فلا تفكر", G("hussein", tod="night", ex="neutral"))
b("وهذا بالضبط ما يخيف", G("iftar", momEx="worried", momPose="facepalm", cam=IN))
b("ثم تبدأ أشياء صغيرة", G("tingle"), music_cut="tension")
b("أصابعك تنمل", G("tingle", cam=IN))
b("وفي المدرسة تشعر بتعب", G("exam"))
b("فتقول لنفسك لا بد", G("night"))
b("وفي ليلة وأنت تصعد درج", G("stairs", label="حديقة الأزهر"))
b("ساقاك تتشنجان", G("stairs", cramp=True), sfx=[SFX("impact", 0.2, -10)])
b("وقلبك يدق دقة", G("stairs", cramp=True, heart=True, cam=IN))
b("يأخذك أبوك إلى مستشفى", G("er", label="مستشفى القصر العيني"))
b("وفي غرفة الطوارئ يلصقون", G("er", cam=IN))
b("وعلى الشاشة ترى خط", G("er", skip=True, cam=IN), sfx=[SFX("impact", 0.6, -12)])
b("وأبوك يمسك يدك", G("er", skip=True))
b("ويفحص الطبيب دمك", G("blood"))
b("ويقول جسمك لا يحتاج", G("pills"), music_cut="calm")
b("لكن الطعام لم يكن طاقة", bl("لكن الطعام… لم يكن طاقة فقط", "archive", size=54), cap=False)
b("فيه أملاح صغيرة جدا", G("salts"))
b("البوتاسيوم والصوديوم", G("salts", cam=IN, label="بوتاسيوم • صوديوم"))
b("وعليها تقوم الكهرباء", G("salts", zap=True))
b("والآن تذكر التفصيل", G("drinks", label="تذكّر التفصيل…"))
b("كان أطباؤه يعطونه", G("pills", label="فيتامينات • خميرة • بوتاسيوم • صوديوم"))
b("ولم يكن كل من صام", G("blood", k=True))
b("ففي أواخر الستينيات", G("lancet"), sfx=[SFX("impact", 0.4, -12)])
b("وفي إحداها وجد الأطباء", G("lancet", fiber=True, cam=IN))
b("وفي عام ألف وتسعمئة وسبعين", da(value="18 مريضًا • 60 يومًا", label="أكبر خطر: اضطراب الأملاح", size=90))
b("ويخبرك الطبيب بشيء", G("pills"))
b("في تجربة صغيرة عام", G("gut", label="1995 — 8 متطوعين"))
b("فرقت بطانة أمعائهم", G("gut", thin=True))
b("فالأمعاء التي لا يمر", G("gut", thin=True, cam=IN))
b("ويكتب لك الطبيب أقراص", G("pills", cam=IN))
b("ويقول سنفحص دمك", G("blood"))
b("وتخرج من المستشفى", G("hussein", tod="night", ex="thinking"))
b("قدرتك لم تحررك", bl("قدرتك لم تحررك من الطعام كله… بل من جزء منه فقط", "archive", size=44), cap=False)
b("ويمر الشهر ويأتي صباح", G("eidprayer", label="صباح العيد"), music_cut="hopeful")
b("تخرج مع أبيك", G("eidprayer", cam=IN))
b("وحين ترجعون يكون", G("kahk"))
b("رائحة الكعك تملأ", G("kahk", cam=IN, label="كعك العيد"))
b("وأمك تضع الصواني", G("kahk", run=True))
b("وتنظر إليهم وتقول", G("kahk", pose="cheer", ex="joy"))
b("فتبكي أمك من الفرح", G("kahk", cry=True, cam=IN))
b("وسلمى تقفز وتصفق", G("kahk", run=True))
b("لكن أباك يتصل", G("kahk", dad=True, ex="neutral"), music_cut="tension", sfx=[SFX("impact", 0.3, -12)])
b("ويأتي الجواب الذي", bl("انتظروا… لا تعطوه طبقًا كاملًا", "archive", coral=True, size=52), cap=False)
b("فأول لقمة بعد غياب", G("kahk", dad=True, ex="worried", cam=IN))
b("وهذا ليس خيالا", G("pow"), in_=DIP, music_cut="calm")
b("في عام ألف وتسعمئة وواحد وخمسين", G("pow", cam=IN))
b("وحين بدأ الأسرى", G("pow", fifth=True), sfx=[SFX("impact", 0.6, -12)])
b("لم يموتوا من الجوع", G("pow", fifth=True, cam=IN))
b("ويسمي الأطباء ذلك", da(value="متلازمة إعادة التغذية", label="", size=100))
b("فحين يعود الطعام فجأة", G("cells"))
b("فيبقى القلب", G("cells", cam=IN))
b("وكلما طال الغياب", G("blood", k=True))
b("ولهذا يعيد الأطباء", G("slow", step=0.4))
b("وهكذا تبدأ رحلتك", G("slow", step=0.4), music_cut="hopeful")
b("في اليوم الأول ثلاث", G("slow", items=[["1", "3 تمرات + شوربة"]]))
b("والطبيب يفحص دمك", G("blood"))
b("وفي اليوم الثالث", G("slow", items=[["1", "3 تمرات + شوربة"], ["3", "أرز قليل"]], step=0))
b("وفي اليوم الخامس", G("slow", step=0))
b("وكل صباح يقول لك", G("pills"))
b("وفي آخر أيام العيد", G("grandmaeid", pose="stand"))
b("وتمد يدك إلى قطعة", G("grandmaeid", cam=IN))
b("وسلمى تصرخ أخيرا", G("grandmaeid"), sfx=[SFX("pop", 0.2, -10)])
b("وأبوك يضحك وأمك", G("grandmaeid", cam=PULL))
b("وجدتك تمسح دمعة", G("grandma"))
b("وتشعر أن المائدة", G("grandmaeid", pose="stand"))
b("كانت المكان الذي تجتمع", G("grandmaeid", pose="stand", cam=PULL))
b("والآن تعرف الجواب", bl("والآن تعرف الجواب", "archive", size=54), cap=False)
b("الشيء الواحد الذي", G("salts", zap=True, label="الأملاح… التي يقوم عليها نبض قلبك"))
b("وأول لقمة كانت خطيرة", G("cells"))
b("وإذا استمتعت بهذه القصة", ins("likesub", label="لا تنس الإعجاب والاشتراك"), sfx=[SFX("pop", 0.3, -10)])
b("وفي الحلقة القادمة", bl("قصة جديدة… أغرب مما تتخيل", "archive", str2="الحلقة القادمة", at2=0.8, size=54), cap=False, sfx=[SFX("riser", 0, -12)])
b("والآن سؤال الحلقة", G("kahk", ex="thinking", label="لو خُيّرت… هل تريد؟"))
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
story = {"title": "ماذا لو لم تعد تحتاج إلى الأكل أبدًا… إلا شيئًا واحدًا؟", "duration": DUR, "shots": shots, "music": music, "sfx": []}
json.dump(story, open(f"{PROJ}/story/shots.json", "w"), ensure_ascii=False, indent=1)
d = [s["end"] - s["start"] for s in shots]; d.sort()
print(len(shots), "shots; median", round(d[len(d) // 2], 2), "min", round(d[0], 2), "max", round(d[-1], 2))
print("music:", [(m["mood"], round(m["start"]), round(m["end"])) for m in music])
