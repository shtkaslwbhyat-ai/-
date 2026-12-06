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
b("صديقك ساكت", dict(tpl="title", lines=["ماذا لو قدرت تسمع أكبر سر…", "عند كل شخص… دون أن يتكلم؟"]), bars="scope", cap=False, sfx=[SFX("riser", 0, -12)])
b("لكنك تسمع اكبر سر", ins("secretbar", ppl=[["ADAM", True]], expr="smile"), sfx=[SFX("shimmer", 0.3, -10)])
b("ماذا لو قدرت تسمع اكبر", bl("ماذا لو قدرت تسمع أكبر سر عند كل شخص… دون أن يتكلم؟", "archive", size=54), cap=False, sfx=[SFX("stinger", 0.1, -10)])
b("وفي اخر الحلقه ستعرف", st("seacafe", [C("YOU", 0.5, "sit", "thinking", 1, s=1.5)], so=dict(mood="day"), cam=IN, labels=[L("في آخر الحلقة: هل تصنع الأسرار الثقة… أم تقتلها؟", y=0.2, box=True, at=0.2)]))
b("انت في مقهي بجبل عمان", ins("secretbar", ppl=[["MOM", True], ["ADAM", True], ["DAD", True], ["SALMA", True], ["OLDMAN", True]], label="مقهى في جبل عمّان"))
b("تعرف من يكذب", fc("YOU", "seacafe", "surprised", side=0.0))
b("هذا خيال لكن العلماء", bl("هذا خيال… لكن العلماء عدّوا أسرارنا فعلًا", "archive", coral=True, size=56), cap=False)
b("في عام الفين وسبعه عشر نشر", sc("studio", [C("SLEPIAN", 0.5, "explain", "smile", 1, s=1.6)], cam=PUSH, labels=[L("مايكل سليبيان — كولومبيا 2017", y=0.18, box=True)]), in_=DIP, music_cut="calm")
b("سال المشاركين عن ثمان", da(value="38 فئة", label="كذبة · مشاعر مخفية · مال · عادة نخجل منها", size=170))
b("واختار ان يسال عن الفئات", da(value="قائمة تذكير", label="لأننا ننسى أسرارنا القديمة", size=140))
b("فوجد ان الانسان يحمل", ins("secret13"))
b("وخمسه منها لم يحكها", ins("secret13", cam=IN))
b("وتقول التقارير ان سبعه", da(value="97%", label="يحملون سرًا واحدًا على الأقل", size=220, color="coral"))
b("اي ان كل من تعرفه", ins("secretbar", ppl=[["MOM", True], ["DAD", True], ["ADAM", True]]))
b("وليست كل الاسرار شرا", ar(hero=True, heroC="YOU", pose="think", expr="thinking", n=40, cards=["لنحمي غيرنا", "لنحمي أنفسنا", "فرح لم يحن وقته"], cardsX=[0.2, 0.5, 0.8], gap=0.8))
b("واذا اعجبتك القصه حتي الان", ins("likesub", label="أعجبتك القصة؟"), sfx=[SFX("pop", 0.3, -10)])
b("وهنا تبدا المشكله", bl("وهنا تبدأ المشكلة", "archive", coral=True), cap=False, music_cut="tension")
b("تنظر الي صديقك مره اخري", ins("secretbar", ppl=[["ADAM", True]], expr="smile", cam=IN))
b("السر يخصك انت", fc("YOU", "seacafe", "surprised", side=0.3, rimSide=1), sfx=[SFX("impact", 0.2, -10)])
b("قبل سنتين اخذ مكانك", st("studio", [C("ADAM", 0.5, "stand", "smile", 1, s=1.6)], cam=PUSH, labels=[L("فرصة العمل التي حلمت بها", y=0.18, box=True)]))
b("تبتسم له وانت لا تعرف", st("seacafe", [C("YOU", 0.4, "sit", "worried", 1, s=1.45), C("ADAM", 0.6, "sit", "smile", -1, s=1.45)], so=dict(mood="day"), cam=PUSH))
b("ويسالك ما بك", st("seacafe", [C("YOU", 0.4, "sit", "sad", 1, s=1.45), C("ADAM", 0.6, "talk", "worried", -1, s=1.45)], so=dict(mood="day"), cam=DRIFT, labels=[L("«ما بك؟»", y=0.18, box=True, at=0.3)]))
b("ثم تاتي المشكله الثانيه", ins("secretbar", ppl=[["DAD", True]], expr="smile", label="30 عامًا…"))
b("تجلس علي العشاء", st("home", [C("DAD", 0.3, "sit", "laugh", 1, chair=True, s=1.35), C("YOU", 0.5, "sit", "sad", -1, chair=True, s=1.35), C("MOM", 0.7, "sit", "worried", -1, chair=True, s=1.35)], cam=PUSH))
b("وتلمح امك تنظر اليك", fc("YOU", "home", "surprised", side=0.0))
b("ومنها يصلك همس اخر", ins("secretbar", ppl=[["MOM", True]], expr="smile"))
b("فتخفض عينيك الي صحنك", st("home", [C("DAD", 0.3, "sit", "laugh", 1, chair=True, s=1.35), C("YOU", 0.5, "sit", "sad", -1, chair=True, s=1.35), C("MOM", 0.7, "sit", "worried", -1, chair=True, s=1.35)], cam=IN))
b("ثم تاتي المشكله الثالثه", ins("secretbar", ppl=[["MOM", True], ["ADAM", True], ["OLDMAN", True], ["YOUKID", True]], label="في الحافلة"))
b("ام تخفي مرضها", st("city", [C("MOM", 0.5, "stand", "sad", 1, s=1.5)], so=dict(mood="day"), cam=PUSH, labels=[L("تخفي مرضها", y=0.2, box=True)]))
b("شاب يخفي دينا", st("city", [C("ADAM", 0.5, "stand", "worried", 1, s=1.5)], so=dict(mood="day"), cam=DRIFT, labels=[L("يخفي دينًا", y=0.2, box=True)]))
b("رجل عجوز يخفي", st("city", [C("OLDMAN", 0.5, "sit", "sad", 1, s=1.5)], so=dict(mood="day"), cam=PUSH, labels=[L("يخفي أنه وحيد", y=0.2, box=True)]))
b("وطفل صغير بحقيبته", st("classroom", [C("YOUKID", 0.5, "stand", "sad", 1, s=1.2)], cam=PUSH, labels=[L("يخفي أنهم يسخرون منه", y=0.2, box=True)]))
b("وانت تحمل كل هذا", fc("YOU", "city", "surprised", side=0.3, rimSide=1))
b("وهذا الثقل له اسم", bl("وهذا الثقل له اسم عند العلماء", "archive"), cap=False, in_=DIP, music_cut="calm")
b("فقد اكتشف سليبيان ان الناس", sc("studio", [C("SLEPIAN", 0.5, "explain", "thinking", 1, s=1.6)], cam=PUSH))
b("فالسر يعود الي الذهن وحده", ar(hero=True, heroC="YOU", pose="stand", expr="sad", n=40, cards=["وأنت تمشي", "وأنت تأكل", "قبل النوم"], cardsX=[0.2, 0.5, 0.8], gap=0.8))
b("ووجد ان هذا التفكير", da(value="التفكير وحدك", label="هو الأكثر ارتباطًا بتراجع الراحة… لا الإخفاء", size=140, color="coral"))
b("ويقول ان الحديث عن السر", da(value="شخص واحد تثق به", label="قد يخفف الثقل", size=140))
b("وهذا يتفق مع ابحاث اقدم", sc("clinic", [C("PENNEBAKER", 0.5, "explain", "smile", 1, s=1.6)], cam=PUSH, labels=[L("جيمس بينيبيكر", y=0.18, box=True)]))
b("طلب عالم النفس الامريكي", ins("journal"))
b("فزار هؤلاء مراكز الصحه", da(value="زيارات أقل", label="لمراكز الصحة بعد الكتابة", size=170))
b("وفي عام الفين واربعه بدا", sc("city", [C("WARREN", 0.5, "stand", "smile", 1, s=1.6)], so=dict(mood="day"), cam=PUSH, labels=[L("فرانك وورن — بوست سيكريت", y=0.18, box=True)]))
b("طلب من الناس ان يرسلوا", ins("postcards"))
b("وبحسب التقارير وصله", ins("postcards", cam=IN))
b("وبدا وورن مشروعه", st("city", [C("WARREN", 0.4, "holdFront", "smile", 1, s=1.4), C("PLAIN", 0.62, "walk", "neutral", -1, s=1.3)], so=dict(mood="day"), cam=DRIFT))
b("وصار للمشروع موقع", da(value="كل يوم أحد", label="بطاقات جديدة", size=170))
b("ويروي ان كثيرين كتبوا", fc("WARREN", "city", "smile", side=0.0))
b("والان الي المفاجاه", bl("المفاجأة: حين عرف الناس أسرار من حولهم فعلًا", "archive", size=54), cap=False, in_=DIP, music_cut="tension")
b("في المانيا الشرقيه كانت", sc("city", [C("STASI", 0.5, "stand", "neutral", 1, s=1.6)], so=dict(mood="night"), cam=PUSH, labels=[L("الشتازي — ألمانيا الشرقية", y=0.18, box=True)]))
b("وبحسب الارشيف الالماني", da(value="189,000", label="مخبر غير رسمي (1988)", size=190, color="coral"))
b("جيران وزملاء عمل", ins("secretbar", ppl=[["PLAIN", True], ["ADAM", True], ["OLDMAN", True]], label="جيران · زملاء · أصدقاء"))
b("الي جانب نحو واحد وتسعين", da(value="+ 91,000", label="موظف رسمي", size=180))
b("وتركت الشتازي وراءها", ins("shelves"))
b("وحين سقط النظام حاول", ins("shredded"))
b("وبعد سقوط جدار برلين", da(value="يناير 1992", label="فُتحت الملفات للناس", size=170))
b("وتولي الارشيف اول الامر", sc("studio", [C("GAUCK", 0.5, "explain", "smile", 1, s=1.6)], cam=PUSH, labels=[L("يواخيم غاوك", y=0.18, box=True)]))
b("وبحسب الارشيف اطلع", da(value="1.7 مليون+", label="اطّلعوا على ملفاتهم", size=170))
b("بينما لم يطلب ملايين", fc("OLDMAN", "home", "surprised", side=0.0))
b("ومن بينهم امراه اسمها", sc("studio", [C("LENGSFELD", 0.5, "stand", "neutral", 1, s=1.6)], cam=PUSH, labels=[L("فيرا لينغسفيلد", y=0.18, box=True)]))
b("كانت ناشطه معارضه", da(value="معارضة… ثم برلمانية", label="اعتُقلت وسُجنت", size=140))
b("وحين تكشفت الملفات", ins("stasifile", label="ملفها"), sfx=[SFX("impact", 1.0, -8)])
b("هو زوجها", st("home", [C("LENGSFELD", 0.35, "sit", "smile", 1, chair=True, s=1.4), C("KNUD", 0.6, "sit", "smile", -1, chair=True, s=1.4)], cam=PUSH, labels=[L("زوجها", x=0.6, y=0.22, box=True)]))
b("وكان اسمه السري في الملفات", ins("stasifile", cam=IN))
b("الرجل الذي يجلس معها", fc("LENGSFELD", "home", "surprised", side=0.3, rimSide=1))
b("فانفصلا في عام", da(value="1992", label="انفصلا… وسامحته بعد سنوات (بعض المصادر)", size=200))
b("ولم تكن وحدها", ins("secretbar", ppl=[["PLAIN", True], ["MOM", True], ["DAD", True], ["ADAM", True]], label="آلاف الملفات… آلاف الصدمات"))
b("ووجد كثيرون نسخا", da(value="رسائل فُتحت", label="قبل أن تصل", size=170))
b("اما المفاجاه الثانيه", bl("المفاجأة الثانية: درس في العلم نفسه", "archive"), cap=False)
b("ففي عام الفين واثني عشر نشرت", ins("hills"))
b("لكن فرقا اخري حاولت", ins("hills", fail=True), sfx=[SFX("impact", 1.0, -10)])
b("فحتي في العلم الفكره", da(value="دليل يتكرر", label="الفكرة الجميلة لا تكفي", size=150))
b("اما الثمن غير المتوقع", bl("الثمن: أن تفقد اختيارهم أن يخبروك", "archive", coral=True), cap=False, sfx=[SFX("impact", 0.2, -10)], music_cut="sad")
b("ان تعرف كل شيء عن الناس", fc("YOU", "city", "surprised", side=0.0))
b("ان يختاروا هم ان يخبروك", da(value="أن يختاروا هم", label="أن يخبروك", size=170, color="coral"))
b("فالصديق الذي تعرف كل", ins("stasifile", who="ADAM", stamp="صديقك = ملف مفتوح", label="ليس صديقًا يفاجئك"))
b("والان الي ما وعدتك به", bl("الجواب الموعود", "archive"), cap=False, in_=DIP, sfx=[SFX("stinger", 0.1, -10)], music_cut="hopeful")
b("هل معرفه كل الاسرار تصنع", da(value="الثقة ≠ أن تعرف كل شيء", label="", size=120))
b("الجواب الثقه لا تعني", st("home", [C("MOM", 0.35, "stand", "smile", 1, s=1.45), C("YOU", 0.55, "stand", "smile", -1, s=1.45), C("DAD", 0.72, "stand", "smile", -1, s=1.45)], cam=PUSH))
b("والسر الذي يحكي لك باختيار", da(value="سر يُحكى = هدية", label="سر يُسرق = جرح", size=140))
b("ودراسات سليبيان نفسها", fc("YOU", "home", "smile", side=0.0))
b("بل ان يجد كل انسان", st("seacafe", [C("YOU", 0.42, "sit", "smile", 1, s=1.45), C("ADAM", 0.6, "talk", "smile", -1, s=1.45)], so=dict(mood="day"), cam=PUSH, labels=[L("شخص واحد… دون خوف", y=0.2, box=True)]))
b("وربما هذا ما يجعل الحياه", da(value="غرفة صغيرة", label="لا ندخلها إلا إذا دعونا", size=170))
b("وفي اخر قصتنا تسد", st("city", [C("YOU", 0.42, "sit", "smile", 1, s=1.4), C("ADAM", 0.6, "sit", "neutral", -1, s=1.4)], so=dict(mood="dusk"), cam=PUSH, labels=[L("درج جبل عمّان", y=0.18, box=True)]))
b("فيصمت قليلا ثم يقول", st("city", [C("YOU", 0.42, "sit", "smile", 1, s=1.4), C("ADAM", 0.6, "talk", "sad", -1, s=1.4)], so=dict(mood="dusk"), cam=IN, labels=[L("«عندي شيء أريد أن أقوله لك…»", y=0.18, box=True, at=0.6)]))
b("وتعرف ما سيقوله قبل", fc("YOU", "city", "smile", side=0.3, rimSide=1))
b("لكنك تتركه يحكي", st("city", [C("YOU", 0.42, "sit", "smile", 1, s=1.4), C("ADAM", 0.6, "talk", "smile", -1, s=1.4)], so=dict(mood="dusk"), cam=DRIFT))
b("بل انه اختار ان يحكيه", da(value="اختار أن يحكيه لك", label="", size=130))
b("واذا استمتعت بهذه القصه", ins("likesub", label="إعجاب + اشتراك + شاركها مع صديق تثق به"), sfx=[SFX("pop", 0.3, -10)])
b("وفي الحلقه القادمه", bl("ماذا لو انولدت من جديد في جسد حفيدك… بكل ذكرياتك؟", "archive", str2="الحلقة القادمة", at2=0.8, size=52), cap=False, sfx=[SFX("riser", 0, -12)])
b("والان سؤال الحلقه", dict(tpl="endscreen", q="لو خُيّرت: تسمع أكبر سر عند كل من تحب… حتى لو تغيّرت نظرتك إليهم؟", cast=["YOU", "ADAM", "DAD", "MOM", "SLEPIAN", "LENGSFELD"]), in_=FADE, cap=False)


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
story = {"title": "ماذا لو قدرت تسمع أكبر سر عند كل شخص… دون أن يتكلم؟", "duration": DUR, "shots": shots, "music": music, "sfx": []}
json.dump(story, open(f"{PROJ}/story/shots.json", "w"), ensure_ascii=False, indent=1)
d = [s["end"] - s["start"] for s in shots]; d.sort()
print(len(shots), "shots; median", round(d[len(d) // 2], 2), "min", round(d[0], 2), "max", round(d[-1], 2))
print("music:", [(m["mood"], round(m["start"]), round(m["end"])) for m in music])
