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
G = lambda sc, **kw: ins("giant", sc=sc, **kw)
b("تستيقظ فتجد قدميك", dict(tpl="title", lines=["ماذا لو ظللت تطول كل يوم…", "ولا تتوقف أبدًا؟"]), bars="scope", cap=False, sfx=[SFX("riser", 0, -12)])
b("فتجد قدميك خارج السرير", G("bed"), sfx=[SFX("whoosh", 0.3, -12)])
b("وتقوم فيصطدم راسك", G("door"), sfx=[SFX("impact", 0.6, -10)])
b("ماذا لو ظللت تطول", bl("ماذا لو ظللت تطول كل يوم… ولا تتوقف أبدًا؟", "archive", size=52), cap=False)
b("وفي اخر الحلقه ستعرف", G("blister", label="في آخر الحلقة: ما الشيء الصغير الذي يهزم عملاقًا؟"))
b("الذي يستطيع ان يهزم", G("giants", cam=IN))
b("انت تسكن في الدوحه", G("corniche", label="الدوحة"))
b("ومنذ اسبوع صرت تستيقظ", G("chart"))
b("هذا خيال", bl("هذا خيال… لكن رجلًا حقيقيًا عاش شيئًا يشبهه", "archive", coral=True, size=48), cap=False)
b("اسمه روبرت وادلو", sc("studio", [C("WADLOW", 0.5, "stand", "smile", 1, s=2.0)], cam=PUSH, labels=[L("روبرت وادلو — ألتون، أمريكا 1918", y=0.18, box=True)]), in_=DIP, music_cut="calm")
b("ولد طفلا عاديا", sc("studio", [C("WADLOW", 0.5, "stand", "smile", 1, s=1.0)], labels=[L("طفل عادي…", y=0.2)]))
b("ثم لم يتوقف عن الطول", sc("studio", [C("WADLOW", 0.5, "stand", "surprised", 1, s=2.3)], cam=PULL))
b("فالغده النخاميه في راسه", da(value="الغدة النخامية", label="بحجم حبة الحمص تقريبًا", size=130))
b("كانت تفرز هرمون النمو", da(value="هرمون النمو ↑↑", label="بكميات كبيرة جدًا", size=150, color="coral"))
b("ولم يكن في زمنه علاج", bl("ولم يكن في زمنه علاج يوقفها", "archive", size=54), cap=False)
b("وكان يحتاج الي احذيه", G("tailor", shoe=True, label="أحذية تُصنع له خصيصًا"))
b("فصار اطول انسان عرفه", da(value="2.72 م", label="أطول إنسان عرفه التاريخ", size=240))
b("اما انت في قصتنا", G("chart", cam=IN))
b("في الايام الاولي يبدو", bl("في الأيام الأولى… يبدو الأمر رائعًا", "archive", size=54), cap=False, music_cut="hopeful")
b("تمشي في سوق واقف", G("souq", label="سوق واقف — مساء الجمعة"))
b("لكنك تري فوق رؤوس", G("souq", cam=IN))
b("تري بائع البهارات", G("souq", spice=True, wave=True))
b("ويراك هو من بعيد", G("souq", friend=True, wave=True, cam=PULL))
b("ويقول لك لم اعد احتاج", fc("ADAM", "city", "joy", side=0.0))
b("وتمد يدك الي النخله", G("palm", label="تقطف التمر بلا سلّم"))
b("وتضع لامك الصحون", G("shelf"))
b("وفي نهايه الاسبوع يراك", G("court", coach=True, label="أسباير — الدوحة"))
b("فيفتح فمه دهشه", fc("COACH", "stadium", "shocked", side=0.0))
b("وفي اول مباراه تضع", G("court"), sfx=[SFX("whoosh", 0.4, -10)])
b("ويقف الجمهور كله", G("court", cheer=True, cam=IN), sfx=[SFX("stinger", 0.1, -10)])
b("ويطلب الاطفال في الكورنيش", G("corniche", kids=True, label="كورنيش الدوحة"))
b("وفي المساء تقف علي سور", G("corniche", tod="sunset"))
b("كانك تقف علي شرفه", G("corniche", tod="sunset", cam=IN))
b("وتشعر لاول مره", fc("YOU", "city", "joy", side=0.0))
b("والناس ينظرون ايضا", bl("وهناك عمالقة حقيقيون يعيشون بيننا اليوم", "archive", size=50), cap=False, in_=DIP, music_cut="calm")
b("ففي تركيا يعيش رجل", sc("studio", [C("KOSEN", 0.5, "wave", "smile", 1, s=2.1)], cam=PUSH, labels=[L("سلطان كوسن — تركيا", y=0.18, box=True)]))
b("وهو بحسب موسوعه غينيس", da(value="2.51 م", label="أطول رجل حي — غينيس", size=240))
b("وسبب طوله قريب من سبب", da(value="ورم في الغدة النخامية", label="هرمون نمو بلا توقف", size=110, color="coral"))
b("ويسافر كوسن الي بلدان", sc("studio", [C("KOSEN", 0.6, "wave", "joy", -1, s=2.1), C("TOURIST", 0.3, "phone", "joy", 1, s=1.1), C("LADY", 0.18, "cheer", "joy", 1, s=1.0)]))
b("واذا اعجبتك القصه حتي الان", ins("likesub", label="أعجبتك القصة؟"), sfx=[SFX("pop", 0.3, -10)])
b("وهنا تبدا المشكله", bl("وهنا تبدأ المشكلة", "archive", coral=True), cap=False, music_cut="tension")
b("فانت لا تتوقف", G("chart", label="لا تتوقف…"))
b("بعد شهر صرت اطول", G("door", bent=True, label="بعد شهر"))
b("ولم تعد تدخل سياره", G("metro", label="مترو الدوحة"))
b("ولا تجد في المحلات ثوبا", G("tailor", label="عند الخياط"))
b("ولا تجد حذاء علي مقاس", G("tailor", shoe=True, cam=IN, label="إسكافي السوق"))
b("وحين تريد ان تسافر", G("plane", label="مطار حمد الدولي"))
b("وتعرف انك لن تجلس", G("plane", cam=IN))
b("فتعود الي البيت وتشاهد", G("phone", label="عرس ابن عمك… على الهاتف"), music_cut="sad")
b("ويصنع لك ابوك سريرا", G("bed", two=True))
b("وتكتشف ان العالم كله", bl("العالم كله مصنوع على مقاس الآخرين… لا على مقاسك", "archive", size=46), cap=False)
b("وحتي النظرات تتغير", G("hide", label="وحتى النظرات تتغير"))
b("صار بعضهم يختبئ", G("hide", cam=IN))
b("واختك الصغيره لم تعد", G("sister"))
b("ثم يبدا الالم", bl("ثم يبدأ الألم", "archive", coral=True), cap=False, music_cut="tension", sfx=[SFX("impact", 0.2, -10)])
b("في التدريب تشعر بركبتيك", G("knee"))
b("وبعد ايام صرت تتعب", G("knee", stairs=True))
b("ويقول لك الطبيب كلاما", st("clinic", [C("TEACHER", 0.35, "explain", "worried", 1, s=1.3)], cam=PUSH, labels=[L("الطبيب", y=0.18, box=True)]))
b("المشكله في الرياضيات", bl("المشكلة… في الرياضيات", "archive", size=60), cap=False, sfx=[SFX("stinger", 0.1, -10)])
b("وهذه الرياضيات اكتشفها", sc("studio", [C("GALILEO", 0.5, "explain", "thinking", 1, s=1.6)], cam=PUSH, labels=[L("غاليليو غاليلي — إيطاليا", y=0.18, box=True)]), in_=DIP, music_cut="calm")
b("ففي كتاب نشره عام", da(value="1638", label="كتاب «علمان جديدان»", size=220))
b("بنسبه اكبر من حجمه", G("cube", mode="bone"))
b("والسبب بسيط", bl("والسبب بسيط", "archive", size=60), cap=False)
b("اذا صار طولك ضعف", G("cube", mode="weight"))
b("لانك تكبر في الطول", G("cube", mode="weight", cam=IN))
b("لكن قوه عظمك تاتي", G("cube", mode="bone"))
b("يعني ان كل سنتيمتر", bl("كل سنتيمتر تطوله… يحمّل عظامك أكثر مما تحتمل", "archive", coral=True, size=46), cap=False)
b("وبعد ثلاثمئه عام تقريبا", sc("studio", [C("HALDANE", 0.5, "explain", "smile", 1, s=1.6)], cam=PUSH, labels=[L("جون هالدين — بريطانيا 1926", y=0.18, box=True)]))
b("عن ان تكون بالحجم المناسب", da(value="«عن أن تكون بالحجم المناسب»", label="مقال شهير", size=80))
b("فتخيل عملاقين من قصه", G("giants"))
b("وحسب ان احدهما كان", G("giants", crack=True, cam=IN), sfx=[SFX("impact", 0.5, -10)])
b("وكتب هالدين ايضا انك", G("mine"))
b("ثم مشي", G("mine", cam=IN))
b("اما الجرذ فيقتل", bl("كلما كبر الجسم… صار السقوط أقسى", "archive", size=50), cap=False)
b("فالحجم الكبير ليس قوه", da(value="الحجم ≠ القوة", label="أحيانًا يكون هشاشة", size=170, color="coral"))
b("وهذا ما يعيشه سلطان", G("crutch", label="سلطان كوسن"))
b("فقد اصيب قبل سنوات", G("crutch", cam=IN, label="كسور في الفخذ والورك"))
b("فالعملاق الذي يراه الناس", G("crutch", cam=PULL))
b("وفي الشهر الثالث لم تعد", G("cane", label="الشهر الثالث"), music_cut="sad")
b("صرت تمشي ببطء وبعصا", G("cane", cam=IN))
b("ويتعب قلبك من اقصر", G("cane", bench=True))
b("وتشعر بشيء غريب", G("feet", mode="far"))
b("تدوس علي حجر في الطريق", G("feet", mode="stone"))
b("وتضع قدمك في ماء بارد", G("feet", mode="water"))
b("وتمشي علي رمل الشاطئ", G("feet", mode="sand"))
b("وتضحك في البدايه ثم تخاف", fc("YOU", "city", "scared", side=0.0))
b("وهذا ايضا عاشه روبرت", sc("studio", [C("WADLOW", 0.5, "stand", "neutral", 1, s=2.3)], cam=PUSH, labels=[L("روبرت وادلو: دعامات وعصا", y=0.18, box=True)]), in_=DIP)
b("وتقول المصادر انه كان", da(value="إحساس قليل جدًا", label="في القدمين والساقين", size=130))
b("ولذلك اصيبت قدماه بجروح", G("blister", hot=False, cam=IN))
b("ثم ياتي اليوم الذي لم", bl("ثم يأتي اليوم الذي لم تتوقعه", "archive", coral=True), cap=False, music_cut="tension")
b("تعود الي البيت بعد يوم", G("blister", brace=True))
b("فتري علي كاحلك فقاعه", G("blister", cam=IN))
b("صغيره جدا", G("blister", cam=dict(z0=1.3, z1=1.45, x0=0, x1=0)), sfx=[SFX("stinger", 0.1, -10)])
b("فتضع عليها لاصقا وتنام", G("blister", plaster=True))
b("وفي الصباح تستيقظ وجسمك", G("fever"), sfx=[SFX("impact", 0.2, -10)])
b("وهذا بالضبط ما حدث", sc("studio", [C("WADLOW", 0.5, "stand", "neutral", 1, s=2.3)], cam=PUSH), in_=DIP)
b("في صيف عام الف وتسعمئه واربعين", da(value="1940", label="ولاية ميشيغان", size=240))
b("فاحتكت دعامه ساقه", G("blister", brace=True, hot=True))
b("ولانه لا يشعر بقدميه", G("blister", hot=True, cam=IN))
b("ثم التهبت الفقاعه", G("fever", label="التهاب"))
b("وحاول الاطباء انقاذه", G("hospital", blood=True))
b("لكن روبرت وادلو مات", da(value="15 يوليو 1940", label="عمره 22 عامًا فقط", size=150), music_cut="sad")
b("اطول انسان في التاريخ", bl("أطول إنسان في التاريخ… هزمته فقاعة صغيرة", "archive", coral=True, size=48), cap=False)
b("وهذا هو الثمن الذي لم يخبرك", G("feet", mode="far", label="كلما طلت… ابتعدت عنك قدماك"))
b("لكن قصتك لا تنتهي هنا", bl("لكن قصتك لا تنتهي هنا", "archive", size=56), cap=False, music_cut="hopeful", in_=DIP)
b("ففي المستشفي يعالج", G("hospital", good=True))
b("ثم يخبرونك بقصه اخري", G("hospital", good=True, cam=IN, label="قصة أمل"))
b("فسلطان كوسن ذهب عام", G("uva", label="جامعة فرجينيا — 2010"))
b("هناك وجه الاطباء اشعه", G("uva", cam=IN))
b("وبعد نحو سنتين اعلن", da(value="توقف عن الطول", label="سلطان كوسن — 2012", size=140))
b("فتفكر طويلا", G("think"))
b("وتتذكر المباراه والجمهور", G("court", cheer=True, cam=DRIFT))
b("ثم تنظر الي الدعامتين", G("think", cam=IN))
b("وتقرر ان تتعالج", G("think", decide=True), sfx=[SFX("shimmer", 0.2, -10)])
b("وفي اخر قصتنا تمشي", G("corniche", mia=True, tod="sunset", walk=True, label="كورنيش الدوحة — متحف الفن الإسلامي"), in_=DIP)
b("لقد توقفت عن الطول", G("chart", stop=True, label="توقفتَ عن الطول"))
b("ما زلت اطول من كل", G("corniche", mia=True, tod="sunset", walk=True, cam=IN))
b("وتشد اختك الصغيره ثوبك", G("corniche", mia=True, tod="sunset", sister=True))
b("فتنحني اليها ببطء", G("corniche", mia=True, tod="sunset", sister=True, bend=True, cam=IN))
b("وفي المساء يتصل بك", fc("COACH", "stadium", "smile", side=0.0))
b("بل يريدك ان تدرب معه", st("stadium", [C("YOU", 0.6, "explain", "happy", -1, s=1.9), C("KID", 0.3, "cheer", "joy", 1, s=1.0), C("SALMA", 0.42, "cheer", "joy", 1, s=1.0)], cam=PUSH))
b("والان تعرف الجواب الذي وعدناك", bl("الجواب الموعود", "archive"), cap=False, in_=DIP, sfx=[SFX("stinger", 0.1, -10)])
b("الشيء الصغير جدا الذي", G("giants"))
b("جرح صغير في قدمه", G("blister", label="جرح صغير… لا يشعر به"))
b("فالجسم الكبير لا يحتاج", da(value="انتباه أكبر", label="لا قوة أكبر فقط", size=170))
b("واذا استمتعت بهذه القصه", ins("likesub", label="إعجاب + اشتراك + شاركها مع صديق تمنّى أن يكون أطول"), sfx=[SFX("pop", 0.3, -10)])
b("وفي الحلقه القادمه", bl("قصة جديدة… أغرب مما تتخيل", "archive", str2="الحلقة القادمة", at2=0.8, size=54), cap=False, sfx=[SFX("riser", 0, -12)])
b("والان سؤال الحلقه", dict(tpl="endscreen", q="لو خُيّرت: هل تريد أن تصير أطول إنسان في التاريخ… وأنت تعرف الثمن؟", cast=["YOU", "WADLOW", "KOSEN", "GALILEO", "HALDANE", "SISTER"]), in_=FADE, cap=False)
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
story = {"title": "ماذا لو ظللت تطول كل يوم… ولا تتوقف أبدًا؟", "duration": DUR, "shots": shots, "music": music, "sfx": []}
json.dump(story, open(f"{PROJ}/story/shots.json", "w"), ensure_ascii=False, indent=1)
d = [s["end"] - s["start"] for s in shots]; d.sort()
print(len(shots), "shots; median", round(d[len(d) // 2], 2), "min", round(d[0], 2), "max", round(d[-1], 2))
print("music:", [(m["mood"], round(m["start"]), round(m["end"])) for m in music])
