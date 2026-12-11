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
G = lambda sc, **kw: ins("thermo", sc=sc, **kw)
b("تمسك", dict(tpl="title", lines=["ماذا لو لم تعد تشعر", "بالحر ولا بالبرد أبدًا؟"]), bars="scope", cap=False, sfx=[SFX("riser", 0, -12)])
b("مقود السياره", G("wheel"))
b("ولا تشعر بشيء", G("wheel", cam=IN))
b("ماذا لو لم تعد تشعر", bl("ماذا لو لم تعد تشعر بالحر ولا بالبرد أبدًا؟", "archive", size=52), cap=False)
b("وفي اخر الحلقه ستعرف", G("bell", label="في آخر الحلقة: لماذا هو أهم جرس إنذار؟"))
b("اهم جرس انذار", G("bell", cam=IN))
b("انت تسكن في الكويت", G("towers", label="الكويت"))
b("وابوك لمس المقود نفسه", G("wheel", dad=True), sfx=[SFX("impact", 0.3, -12)])
b("هذا خيال", bl("هذا خيال… لكن عالمين حقيقيين فازا بنوبل بسببه", "archive", coral=True, size=46), cap=False)
b("لانهما وجدا المكان", G("doors"), in_=DIP, music_cut="calm")
b("في عام الفين وواحد وعشرين فاز", G("nobel", label="نوبل الطب — 2021"))
b("والقصه بدات بسؤال", da(value="لماذا يحرق الفلفل؟", label="وهو ليس ساخنًا", size=110))
b("استعمل جوليوس الماده", G("chili", label="الكابسيسين"))
b("فوجد في اعصاب الجلد", G("doors", cam=IN, label="باب صغير للحرارة"))
b("والفلفل يفتح الباب نفسه", G("chili", cam=IN))
b("ثم وجد العالمان", G("mint", label="باب آخر للبرد"))
b("ولهذا تشعر بالبروده", G("mint", cam=IN))
b("اما انت فهذه الابواب", G("doors", closed=True), sfx=[SFX("impact", 1.2, -12)])
b("واذا كنت تريد ان تعرف", ins("likesub", label="اضغط إعجاب واشترك"), sfx=[SFX("pop", 0.3, -10)])
b("في البدايه يبدو الامر", bl("في البداية… يبدو الأمر رائعًا", "archive", size=54), cap=False, music_cut="hopeful")
b("تذهب مع امك واختك", G("souq", label="سوق المباركية"))
b("الحراره فوق الخمسين", G("souq", cam=IN))
b("الناس يمشون تحت السقوف", G("shade"))
b("وانت تمشي في وسط الشمس", G("souq", cam=PULL))
b("وفي المطعم تطلب", G("chilieat"))
b("تاكله كله والنادل", G("chilieat", shock=True))
b("وحين تشرب الشاي", G("tea"))
b("وفي الليل تنام والمكيف", G("ac"))
b("وابوك يضحك ويقول", G("ac", dad=True))
b("وسلمي تنظر اليك وتقول", G("hero"))
b("لا صيف يتعبك", G("towers", ex="happy"))
b("وفي العصر يتصل صديقك", G("pitch", label="أبراج الكويت — شارع الخليج"))
b("اللاعبون يخرجون كل عشر", G("pitch", solo=True))
b("تلعب وحدك تقريبا", G("pitch", solo=True, goals=True), sfx=[SFX("whoosh", 0.4, -10)])
b("وادم يصرخ كيف", G("adam"))
b("لكن جسمك لم يتوقف", bl("لكن جسمك لم يتوقف عن العمل…", "archive", coral=True, size=52), cap=False, music_cut="tension")
b("لقد توقف فقط", da(value="توقف عن إخبارك", label="", size=130))
b("فحراره جسمك من الداخل", G("core", v0=0.3))
b("وحين تلعب في الشمس", G("core", v0=0.3, v1=0.5))
b("فيبدا جسمك بالتعرق", G("sweat"))
b("وانت لا تشرب", G("sweat", cam=IN))
b("بعد ساعه يبدا صداع", G("pitch", dizzy=True, solo=True))
b("فتقول لنفسك", G("pitch", dizzy=True, solo=True, cam=IN))
b("وحين ترجع الي البيت", G("mom"))
b("تضع يدها علي جبينك", G("mom", touch=True), sfx=[SFX("impact", 0.3, -14)])
b("وتدخلك تحت الماء البارد", G("shower"))
b("ويقول الطبيب في المساء", G("doctor"))
b("وضربه الشمس تبدا", G("stroke", label="ضربة الشمس"))
b("وهي حاله طارئه", G("core", v0=0.62, v1=0.68, cam=IN))
b("والكويت تعرف الحر", G("towers", ex="worried", label="الكويت"), music_cut="calm")
b("ففي الحادي والعشرين من يوليو", G("mitribah", label="المطربة — شمال الكويت"))
b("وبعد تحقيق طويل", G("wmo", label="المنظمة العالمية للأرصاد — 2019"))
b("وفي حر كهذا", G("shade"))
b("يحميهم ذلك الاحساس", G("shade", cam=IN))
b("فماذا يحدث لمن يولد", bl("فماذا يحدث لمن يولد بلا هذا الإحساس فعلًا؟", "archive", size=50), cap=False, music_cut="sad")
b("هناك مرض وراثي نادر", G("nerve"))
b("الطفل المصاب به لا تنمو", G("nerve", gone=True))
b("ولا يتعرق ايضا", G("crib"))
b("وفي مراجعه طبيه قديمه", da(value="1 من كل 5", label="31 مريضًا — مراجعة طبية قديمة", size=170))
b("ولهذا ينصح الاطباء", G("crib", cam=IN))
b("لان الطفل نفسه", G("bell", silent=True))
b("وانت لست مثلهم تماما", G("sweat"))
b("لكن الجرس الذي كان", G("bell", silent=True, cam=IN))
b("ويمر الصيف وانت تعيش", G("alarms"))
b("لكن المشكله لا تتوقف", bl("لكن المشكلة لا تتوقف عندك أنت", "archive", coral=True, size=52), cap=False, music_cut="tension")
b("في احدي الليالي تطلب", G("bathwater"))
b("وسلمي تضع قدمها", G("bathwater", jump=True), sfx=[SFX("impact", 0.3, -10)])
b("كان الماء يغلي تقريبا", G("bathwater", jump=True, cam=IN))
b("وفي يوم اخر يطلب منك", G("carwait"))
b("وحين يعود ابوك يجد", G("carwait", dad=True))
b("فيفتح الباب بسرعه", G("carwait", dad=True, cam=IN))
b("ثم ياتي الشتاء", bl("ثم يأتي الشتاء… ومعه رحلة", "archive", size=54), cap=False, music_cut="hopeful")
b("في يناير تسافر عائلتك", G("road"))
b("وفوقها جبال المزار", G("snow", chalet=False, label="المزار — كفردبيان ~2465 م"))
b("والثلج يغطي كل شيء", G("snow", family=True))
b("اما انت فتخرج بقميص", G("snow", people=True, ex="joy"))
b("تبني رجل ثلج", G("snow", men=3, pose="crouch"))
b("وتغرب الشمس", G("snow", tod="dusk", men=3, ex="smile"))
b("وانت تقول دقائق فقط", G("snow", tod="dusk", men=3, ex="smile", cam=IN))
b("وهنا يبدا شيء غريب", bl("وهنا يبدأ شيء غريب", "archive", coral=True), cap=False, music_cut="tension")
b("تحاول ان تغلق سحاب", G("zip"))
b("تحاول ان تمسك هاتفك", G("zip", phone=True))
b("تنظر الي اطراف اصابعك", G("zip", white=True))
b("والعلم يعرف هذه اللحظه", G("giesb"), music_cut="calm")
b("وصاغ قاعده بسيطه", G("rule", step=99, label="قاعدة 1-10-1"))
b("دقيقه واحده من الصدمه", G("rule", step=99))
b("ثم نحو عشر دقائق", G("rule", step=0.2))
b("وبعد نحو ساعه", G("rule", step=0.05))
b("ويقول غيسبرخت ان اكثر", G("giesb", cam=IN))
b("وانت لست في الماء", G("shiver"), music_cut="tension")
b("واسنانك تصطك", G("shiver", cam=IN))
b("جسمك يصرخ بكل", G("bell"))
b("وانت الوحيد الذي لا يسمعه", G("shiver", lips=True, ex="neutral"))
b("وهنا المفاجاه التي", bl("وهنا المفاجأة التي لم تتوقعها", "archive", coral=True, size=52), cap=False)
b("فانت لست الوحيد", G("undress"))
b("في عام الف وتسعمئه وخمسه وتسعين", da(value="69 حالة", label="باحثان ألمانيان — 1995", size=170))
b("فوجدا ان ربع هؤلاء", da(value="الربع تقريبًا", label="خلعوا ملابسهم قبل الموت", size=140))
b("في البرد القارس", G("undress", cam=IN), sfx=[SFX("impact", 0.2, -12)])
b("ويسمي العلماء ذلك", da(value="التعرّي المتناقض", label="", size=120))
b("واحد التفسيرات", G("undress"))
b("فيشعر الانسان الذي يتجمد", G("undress", cam=IN))
b("وكثير منهم وجدوا", G("hide"))
b("اي ان هذا الاحساس", G("bell", silent=True))
b("الفرق الوحيد", G("shiver", lips=True, cam=IN))
b("فجاه يفتح باب الشاليه", G("chaletdoor"), music_cut="hopeful")
b("تنظر الي وجهك وتصرخ", G("chaletdoor", shout=True), sfx=[SFX("impact", 0.3, -10)])
b("تسحبك الي الداخل", G("fire"))
b("وبعد ساعه تعود اصابعك", G("fire", cam=IN))
b("وتقول سلمي كنت اعرف", G("fire", smile=True))
b("في تلك الليله تتخذ قرارا", G("watch"), music_cut="calm")
b("وتتعلم ان تقرا جسمك", G("gauges"))
b("الوجه الاحمر والصداع", G("watch", alert=True))
b("وتعلم سلمي ايضا", G("fire", smile=True))
b("والان تعرف الجواب", bl("والآن تعرف الجواب", "archive", size=54), cap=False, music_cut="hopeful")
b("الاحساس بالحر والبرد ليس", G("bell"))
b("يدفعك الي الظل", G("shade"))
b("وحين يصمت هذا الجرس", G("bell", silent=True))
b("يختفي فقط التحذير", da(value="يختفي فقط… التحذير", label="", size=120))
b("واذا استمتعت بهذه القصه", ins("likesub", label="لا تنس الإعجاب والاشتراك"), sfx=[SFX("pop", 0.3, -10)])
b("وفي الحلقه القادمه", bl("قصة جديدة… أغرب مما تتخيل", "archive", str2="الحلقة القادمة", at2=0.8, size=54), cap=False, sfx=[SFX("riser", 0, -12)])
b("والان سؤال الحلقه", G("snow", tod="dusk", men=3, ex="thinking", label="لو خُيّرت… هل تريد؟"))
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
story = {"title": "ماذا لو لم تعد تشعر بالحر ولا بالبرد أبدًا؟", "duration": DUR, "shots": shots, "music": music, "sfx": []}
json.dump(story, open(f"{PROJ}/story/shots.json", "w"), ensure_ascii=False, indent=1)
d = [s["end"] - s["start"] for s in shots]; d.sort()
print(len(shots), "shots; median", round(d[len(d) // 2], 2), "min", round(d[0], 2), "max", round(d[-1], 2))
print("music:", [(m["mood"], round(m["start"]), round(m["end"])) for m in music])
