"""Build story/shots.json for the twin-future video (ep43) from a storyboard of anchor phrases -> templates."""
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
FZ = lambda **kw: ins("frz", sc="answer", **({"who": "YOU", "ex": "thinking"} | kw))
AR = lambda s, coral=False, size=54: bl(s, "archive", coral=coral, size=size)
GOLDC = "#ffd23a"; CORC = "#ff8a7a"; BLUEC = "#9fd0ff"
TW = lambda sc, **kw: ins("tw", sc=sc, **kw)
TO = "TWINOLD"; TWN = "TWIN"; MO = "MOMT"; GS = "GRANDSON"
OLDC = [TO, 0.66, "stand", "sad", -1, 1]
def CK(a, b_): return dict(ck=[a, b_])
# ---- cold open (= thumbnail A): you, 19, facing your twin, 58, with a cane ----
b("تعود بعد سنة", TW("city", crowd=[[TO, 0.64, "reach", "sad", -1, 1], [GS, 0.82, "stand", "surprised"]], yx=0.36, yex="shocked", pose="handsOnHead", lbl="توأمي… صار عجوزًا!", ly=0.12, lc=GOLDC, ls=60), sfx=[SFX("hit", 0, -10)])
b("ماذا لو غبت", dict(tpl="title", lines=["ماذا لو غبت عن توأمك سنة…", "ورجعت فوجدت له أحفادًا؟"]), cap=False, sfx=[SFX("shimmer", 0.2, -10)])
b("وفي آخر الحلقة", TW("home", crowd=[[GS, 0.66, "stand", "cry"]], yx=0.4, yex="surprised", lbl="لماذا يبكي حين يراك؟", ly=0.12, lc=GOLDC, ls=52))
b("وفي هذه القصة", FZ(big="وفي القصة شيء حقيقي فعلًا…", small="في آخر الفيديو"))
b("هذا خيال", TW("clocks", a="خيال…", b="لكنه حقيقي!", lbl="السفر إلى المستقبل", ly=0.08))
# ---- act 1: Dubai, the trip ----
b("دبي قبل سنة", TW("city", tod="day", y=False, lbl="دبي — قبل سنة واحدة", ly=0.12, lc=GOLDC), sfx=[SFX("whoosh", 0, -14)], music_cut="calm")
b("أنت وتوأمك حمد", TW("city", crowd=[[TWN, 0.6, "cheer", "joy", -1]], yx=0.42, yex="joy", pose="wave", lbl="أنت وتوأمك حمد — 18 سنة", ly=0.12))
b("وجه واحد", TW("home", photo=True, crowd=[[TWN, 0.62, "point", "smile", -1]], yx=0.42, yex="smile", lbl="وجه واحد… وضحكة واحدة", ly=0.12))
b("وفي مركز محمد", TW("airport", board="مركز محمد بن راشد للفضاء", crowd=[["ENGR", 0.7, "explain", "smile", -1]], yx=0.42, yex="surprised", lbl="رحلة تجريبية؟!", ly=0.12, lc=GOLDC))
b("سفينة خيالية", TW("space", warp=0.8, lbl="سفينة خيالية", ly=0.2))
b("سنة واحدة بساعتك", TW("clocks", a="سنة واحدة", b="؟", lbl="ثم تعود", ly=0.08))
b("يضحك حمد", TW("home", crowd=[[TWN, 0.64, "cheer", "joy", -1]], yx=0.4, yex="smile", say="سنة فقط؟ سأسبقك إلى الجامعة!", sx=0.6))
b("وفي بيتكم في", TW("myroom", yex="smile", pose="holdFront", lbl="البيت — الكرامة", ly=0.12, lc=GOLDC))
b("لا تلمسوا شيئا", TW("myroom", yex="joy", pose="point", say="لا تلمسوا شيئًا… سأعود بعد سنة", sx=0.5, sy=0.24))
b("وفي المطار", TW("airport", crowd=[[MO, 0.6, "reach", "sad", -1], [TWN, 0.78, "wave", "smile", -1]], yx=0.4, yex="smile", pose="wave"), sfx=[SFX("whoosh", 0, -16)])
b("سنة واحدة وعد", TW("airport", crowd=[[MO, 0.56, "reach", "cry", -1]], yx=0.4, yex="smile", say="سنة واحدة… وعد؟", sx=0.6))
b("فتقول وعد", TW("airport", crowd=[[MO, 0.56, "stand", "sad", -1]], yx=0.4, yex="determined", pose="explain", say="وعد.", sx=0.4))
b("لكن هذا الوعد", FZ(big="لكن هذا الوعد…", small="لن يكون كما تظن", ex="worried"), sfx=[SFX("impact", 0, -12)])
b("تنطلق السفينة", TW("space", warp=0.1, er=260, ex=0.22, lbl="الانطلاق", ly=0.2), sfx=[SFX("whoosh", 0, -10)], music_cut="tension")
b("الأولى اسمها", TW("cabin", warp=0.3, **CK("00:00", "00:00"), yex="awe", lbl="ساعتك… وساعة الأرض", ly=0.2))
b("ثم تبلغ السفينة", TW("space", warp=1.4, earth=False, lbl="99.97% من سرعة الضوء", ly=0.2, lc=GOLDC, ls=60))
b("كلما مر يوم", TW("clocks", a="يوم", b="40 يومًا"))
b("أنت لا تسافر", TW("cabin", warp=1, **CK("يوم 0", "يوم 0"), yex="awe", pose="pointUp", lbl="أنت تسافر إلى المستقبل!", ly=0.2, lc=GOLDC))
b("في يومك الأول", TW("cabin", warp=1, **CK("يوم 1", "يوم 40"), yex="smile", yx=0.62, msg=dict(who=TWN, cap="حمد", pose="shrug", ex="smile"), say="أين شاحني؟!", sx=0.25, sy=0.16))
b("تضحك ثم", TW("cabin", warp=1, **CK("يوم 1", "يوم 40"), yex="surprised", yx=0.62, msg=dict(who=TWN, cap="تاريخ الرسالة؟", ex="smile"), lbl="تاريخ الرسالة؟!", ly=0.2, lc=CORC))
b("عندك مر يوم", TW("clocks", a="عندك: يوم", b="عنده: شهر!"))
b("وبعد أسبوع بساعتك", TW("cabin", warp=1, **CK("أسبوع", "9 أشهر"), yex="surprised", yx=0.62, msg=dict(who=TWN, cap="فيديو من حمد", pose="wave", ex="joy")))
b("حمد أمام باب", TW("msg", who=TWN, mpose="cheer", mex="joy", cap="أمام باب الجامعة… بلحية خفيفة!", stamp="9 أشهر"))
b("قلت لك إني", TW("msg", who=TWN, mpose="point", mex="smirk", say="قلت لك إني سأسبقك!", sy=0.2))
b("وخلفه أمك", TW("msg", home=True, inmsg=[[TWN, 0.38, "wave", "smile"], [MO, 0.62, "holdFront", "sad"]], cap="عيد ميلادكما… وأنت غائب", capc=CORC))
b("ساعتك أسبوع", TW("clocks", a="أسبوع", b="9 أشهر"))
b("فكيف يمضي", FZ(big="كيف يمضي الزمن بسرعتين؟", ex="thinking"))
b("وتذكر في آخر", FZ(big="في آخر القصة شيء حقيقي…", small="أغرب مما تظن", ex="smile"))
# ---- real evidence 1: Einstein, Hafele–Keating, NIST, muons ----
b("سنة ألف وتسعمئة وخمس", AR("1905 — نظرية أينشتاين", size=60), cap=False, music_cut="calm")
b("يجد ساعته متأخرة", TW("clocks", a="من سافر وعاد", b="من بقي", lbl="ساعته متأخرة!", ly=0.08, lc=CORC))
b("كلام يبدو", AR("كلام يبدو مستحيلًا…", coral=True, size=58), cap=False)
b("في أكتوبر سنة", TW("plane", dir="east", n="1971 — هافيل وكيتنغ"), sfx=[SFX("whoosh", 0, -14)])
b("أربع ساعات ذرية", TW("plane", dir="east", n="4 ساعات ذرية… في طائرات ركاب"))
b("دارا بها حول", TW("plane", dir="west", n="شرقًا… ثم غربًا"))
b("والنتيجة الساعات", FZ(big="الساعات لم تعد متفقة!", ex="shocked"), sfx=[SFX("impact", 0, -12)])
b("شرقا خسرت", TW("plane", dir="east", n="−59 نانوثانية", nc=CORC))
b("وغربا كسبت", TW("plane", dir="west", n="+273 نانوثانية"))
b("فرق صغير جدا", AR("قريب مما توقعته النظرية", size=58), cap=False)
b("وهذا لا يحدث", FZ(big="وليس في الطائرات فقط…", ex="thinking"))
b("سنة ألفين وعشر", TW("clocks", k=1.0, a="تحت", b="أعلى بـ33 سم", lbl="2010 — ساعات ذرية", ly=0.08))
b("يعني أن الزمن", TW("city", tod="day", yx=0.5, yex="surprised", pose="pointUp", lbl="رأسك أسرع من قدميك!", ly=0.12, lc=GOLDC))
b("والآن تخترق جسدك", TW("space", warp=0.4, earth=True, er=300, ex=0.5, lbl="الميونات", ly=0.12, lc=GOLDC))
b("عمرها قصير", AR("عمرها قصير جدًا…", size=60), cap=False)
b("لكنها تصل بكثرة", TW("gamma", lbl="سرعتها تبطئ زمنها", ly=0.1))
# ---- act 2: messages change ----
b("ساعتك عشرة أيام", TW("clocks", a="10 أيام", b="أكثر من سنة"), music_cut="sad")
b("الزمن يتمدد فعلا", TW("cabin", warp=1, **CK("10 أيام", "سنة+"), yex="worried", lbl="لكن الرسائل بدأت تتغير…", ly=0.2))
b("بعد شهر ونصف", TW("msg", who=TWN, mpose="cheer", mex="joy", cap="حمد تخرّج!", stamp="5 سنوات"))
b("وبعد شهرين", TW("cabin", warp=1, **CK("شهران", "6 سنوات"), yex="worried", yx=0.62, msg=dict(who=TWN, cap="صوت رجل لا تعرفه", pose="stand", ex="smile")))
b("تزوجت اليوم", TW("msg", home=True, inmsg=[[TWN, 0.42, "wave", "joy"], ["TWINWIFE", 0.58, "stand", "smile"]], cap="«تزوجت اليوم»", capc=GOLDC))
b("لكنك في صورة العرس", TW("msg", home=True, inmsg=[["DAD", 0.25, "stand", "smile"], [TWN, 0.42, "cheer", "joy"], ["TWINWIFE", 0.56, "stand", "smile"], ["ADAM", 0.72, "stand", "smile"]], cap="لا تعرف نصف الوجوه…"))
b("وبعد أيام يرسل", TW("msg", home=True, inmsg=[[TWN, 0.44, "holdFront", "joy"], ["SALMA", 0.6, "stand", "smile"]], cap="«هذا ابني»", capc=GOLDC))
b("ساعتك ثلاثة أشهر", TW("clocks", a="3 أشهر", b="10 سنوات"), sfx=[SFX("impact", 0, -12)])
b("أخوك التوأم صار", FZ(big="أخوك صار أكبر منك… بعشر سنوات", ex="shocked"))
b("ثم تأتي رسالة", TW("cabin", warp=1, **CK("3 أشهر", "10 سنوات"), yex="smile", yx=0.62, msg=dict(who=MO, cap="رسالة من أمك", pose="wave", ex="smile")))
b("صوتها أبطأ", TW("msg", who=MO, mpose="sit", mex="sad", cap="تعب تحاول أن تخفيه…"))
b("لا تقلق علي", TW("msg", who=MO, mpose="wave", mex="smile", say="لا تقلق علي يا حبيبي", sy=0.2))
b("لكنها تعد أربعين", TW("clocks", a="يومك", b="40 يومًا لها"))
b("وبعد تلك الرسالة", TW("cabin", warp=1, **CK("4 أشهر", "13 سنة"), yex="sad", lbl="ثم توقفت رسائلها…", ly=0.2, lc=CORC))
b("تسأل حمدا عنها", TW("msg", home=True, inmsg=[[TWN, 0.44, "holdFront", "sad"], ["SALMA", 0.6, "stand", "smile"]], cap="صور ابنه… ولا يجيب"))
b("فماذا يخفي", FZ(big="ماذا يخفي عنك أخوك؟", ex="worried"))
b("وإذا أعجبتك", ins("likesub", label="فأمامنا ما هو أغرب"), cap=False)
b("وهنا تتخذ", TW("cabin", warp=1, **CK("5 أشهر", "16 سنة"), yex="determined", pose="point", say="يجب أن أعود الآن!", sx=0.5, sy=0.18, hot=True), music_cut="tension")
b("لكن قائد الرحلة", TW("cabin", warp=1, crowd=[["ASTRO", 0.74, "shrug", "sad", -1]], yx=0.4, yex="worried"))
b("نحن في أبعد", TW("cabin", warp=1, crowd=[["ASTRO", 0.74, "explain", "sad", -1]], yx=0.4, yex="sad", say="طريق العودة يحتاج الوقت نفسه", sx=0.62, sy=0.18))
b("فالسفر إلى المستقبل", TW("oneway", lbl="باب في اتجاه واحد", ly=0.2))
b("والعلم لا يعرف", TW("oneway", no=True, lbl="لا طريق إلى الماضي", ly=0.2, lc=CORC))
b("ولماذا أنت الأصغر", FZ(big="لماذا أنت الأصغر… لا حمد؟", ex="thinking"))
b("لأنك أنت من أسرع", TW("space", warp=1.2, earth=True, ex=0.15, lbl="أسرعت… واستدرت… وعدت", ly=0.2))
b("وحمد بقي", TW("city", tod="dusk", crowd=[[TWN, 0.5, "stand", "sad"]], y=False, lbl="وحمد بقي في مكانه", ly=0.12))
b("وتذكر لماذا يبكي", FZ(big="لماذا يبكي حفيد أخيك؟", small="الجواب يقترب", ex="thinking"))
b("وتتسارع الصور", TW("msg", who=TO, mpose="stand", mex="smile", cap="حمد… وقد شاب شعره", stamp="30 سنة"))
b("ثم ابنه مع", TW("msg", home=True, inmsg=[["DAD", 0.3, "stand", "smile"], [GS, 0.48, "cheer", "joy"], ["KID2", 0.6, "wave", "joy"], ["SALMA", 0.72, "stand", "smile"]], cap="أحفاد حمد!", capc=GOLDC))
b("وما زال أمامك", FZ(big="وما زال أمامك أغرب جزء…", ex="worried"))
# ---- act 3: landing, the price ----
b("ساعتك سنة واحدة", TW("clocks", a="سنة", b="40 سنة", lbl="العودة", ly=0.08), sfx=[SFX("impact", 0, -10)])
b("تهبط في دبي", TW("land", tod="dusk", y=True, crowd=[["ENGR", 0.82, "cheer", "joy", -1]]), sfx=[SFX("whoosh", 0, -12)])
b("وتحاول أن تقف", TW("land", tod="dusk", y=True, pose="kneel", yex="worried", crowd=[["ENGR", 0.82, "reach", "worried", -1]], lbl="ساقاك تخونانك", ly=0.12))
b("سنة في انعدام", TW("iss", astro=True, n="انعدام الوزن يُضعف العضلات"))
b("وهذا ليس خيالا", AR("وهذا ليس خيالًا", coral=True, size=62), cap=False)
b("فناسا درست", TW("iss", astro=True, n="ناسا: دراسة التوأمين"))
b("أرسلت سكوت", TW("iss", astro=True, n="سكوت كيلي — 340 يومًا"))
b("وأبقت توأمه", AR("ومارك بقي على الأرض للمقارنة", size=56), cap=False)
b("والغريب في الفضاء", TW("telo", l0=0.4, l1=1.0, n="في الفضاء: طالت!"))
b("لكن بعد عودته", TW("telo", l0=1.0, l1=0.25, n="بعد العودة: قصرت بسرعة", lbl=""))
b("وحمضه النووي", TW("telo", l0=0.5, l1=0.5, n="الحمض النووي لم يتغير في أساسه"))
b("وبعد ستة أشهر", AR("7% من الجينات المتغيرة… بقيت مختلفة", size=50), cap=False)
b("وبعد الهبوط صار", FZ(big="أبطأ في التفكير… لأشهر", ex="confused"))
b("لكن انتبه هذا", AR("أثر الفضاء… لا تمدد الزمن", coral=True, size=58), cap=False)
b("وما زال سكوت", AR("وما زالا توأمين متطابقين", size=58), cap=False)
b("وترفع رأسك", TW("land", tod="dusk", y=True, yex="shocked", crowd=[OLDC]), music_cut="sad")
b("رجل عجوز يتكئ", TW("city", tod="dusk", crowd=[[TO, 0.64, "stand", "sad", -1, 1]], yx=0.36, yex="shocked", lbl="وجهك أنت… بعد 40 سنة", ly=0.12, lc=GOLDC))
b("حمد في الثامنة", TW("city", tod="dusk", crowd=[[TO, 0.64, "stand", "smile", -1, 1]], yx=0.36, yex="sad", lbl="هو 58… وأنت 19", ly=0.12, lc=CORC, ls=60))
b("يضع يده المرتجفة", TW("city", tod="dusk", crowd=[[TO, 0.58, "reach", "cry", -1, 1]], yx=0.4, yex="sad", say="تأخرت يا أخي", sx=0.62))
b("ثم تسأله السؤال", TW("city", tod="dusk", crowd=[[TO, 0.62, "stand", "sad", -1, 1]], yx=0.38, yex="scared", say="وأمي؟", sx=0.38, hot=True))
b("فيسكت طويلا", TW("city", tod="dusk", crowd=[[TO, 0.62, "phone", "sad", -1, 1]], yx=0.38, yex="worried"))
b("رحلت قبل سنوات", TW("msg", who=MO, mpose="wave", mex="smile", cap="رحلت قبل سنوات…", capc=CORC))
b("تضغط على الرسالة", TW("msg", who=MO, mpose="sit", mex="smile", cap="صوتها الأخير"))
b("إن رجعت ولم", TW("msg", who=MO, mpose="sit", mex="smile", say="فلا تحزن يا حبيبي", sy=0.2))
b("أنت وفيت بوعدك", TW("msg", who=MO, mpose="holdFront", mex="smile", cap="«أنت وفيت بوعدك»", capc=GOLDC))
b("وأنا عشت ما بقي", FZ(big="عشتُ ما بقي من عمري… أنتظرك بحب", ex="cry"))
b("وتذكر في البيت", FZ(big="في البيت طفل ينتظرك…", small="وسيبكي حين يراك", ex="thinking"))
b("ويأخذك حمد", TW("city", tod="dusk", future=True, crowd=[[TO, 0.6, "walk", "smile", -1]], yx=0.4, pose="walk", yex="awe", lbl="الكرامة… بعد 40 سنة", ly=0.12, lc=GOLDC))
b("وتصعد إلى غرفتك", TW("myroom", yx=0.3, yex="surprised"))
b("فتجد الورقة نفسها", TW("myroom", yx=0.3, yex="cry", say="لا تلمسوا شيئًا… سأعود بعد سنة", sx=0.55, sy=0.24))
b("وفي الداخل كل", TW("myroom", yx=0.3, yex="sad", pose="holdFront", lbl="كل شيء كما تركته", ly=0.12))
b("وفجأة يركض", TW("home", crowd=[[GS, 0.7, "walk", "surprised", -1]], yx=0.36, yex="surprised"))
b("ويبكي", TW("home", crowd=[[GS, 0.58, "stand", "cry", -1]], yx=0.38, yex="awe"))
b("ثم يعانقك", TW("home", crowd=[[GS, 0.5, "reach", "joy", -1]], yx=0.4, yex="joy", pose="reach"))
b("والآن تعرف الجواب", FZ(big="والآن تعرف الجواب", ex="smile"), music_cut="hopeful")
b("حمد كان يحكي", TW("home", tod="night", crowd=[[TO, 0.4, "sit", "smile"], [GS, 0.6, "sit", "joy", -1]], y=False, lbl="كل ليلة… قبل النوم", ly=0.12, lc=GOLDC))
b("عن أخيه الذي", TW("home", tod="night", crowd=[[TO, 0.4, "explain", "smile"], [GS, 0.6, "sit", "awe", -1]], y=False, say="سافر إلى المستقبل… ووعد أن يعود", sx=0.4))
b("وكان يترك غرفتك", TW("myroom", y=False, crowd=[[TO, 0.36, "explain", "smile"], [GS, 0.56, "stand", "smile", -1]], say="سيعود… وستراه", sx=0.4))
b("الطفل لم يقابلك", TW("home", crowd=[[GS, 0.54, "stand", "smile", -1], [TO, 0.72, "stand", "joy", -1, 1]], yx=0.36, yex="cry", lbl="لم يقابلك قط… لكنه انتظرك عمره كله", ly=0.12, ls=40))
b("وفي تلك الليلة", TW("home", tod="night", crowd=[[TO, 0.62, "sit", "smile", -1]], yx=0.38, pose="sit", yex="smile", lbl="ساعتك… بجانب ساعة أخيك", ly=0.12))
b("لا رحلات بعد", TW("clocks", k=1.0, a="ساعتك", b="ساعة أخيك", lbl="ساعة واحدة… بعد اليوم", ly=0.08))
# ---- what is real ----
b("والآن ما الحقيقي", FZ(big="ما الحقيقي في هذه القصة؟", ex="thinking"), music_cut="calm")
b("حمد والسفينة", AR("حمد والسفينة والرسائل… خيال", size=56), cap=False)
b("فأسرع آلة", TW("space", warp=0.05, earth=True, ex=0.2, lbl="مسبار باركر: أقل من 0.1% من سرعة الضوء", ly=0.2, ls=40))
b("لكن تمدد الزمن", TW("plane", dir="east", n="تمدد الزمن… حقيقي!"))
b("بل إنه في جيبك", TW("gps", n="في جيبك الآن!"))
b("فساعات الأقمار", TW("gps", n="+38 ميكروثانية", sub="كل يوم"))
b("ولو لم يصححها", TW("gps", n="~10 كم خطأ في اليوم", sub="(تقدير شائع)"))
b("أما الحقيقة الأغرب", FZ(big="مسافرون حقيقيون إلى المستقبل!", ex="shocked"))
b("رائد الفضاء الروسي", TW("iss", astro=True, n="سيرغي كريكاليف — 803 أيام"))
b("وبسبب سرعته", AR("عاد إلى المستقبل بـ0.02 ثانية", size=58), cap=False)
b("ومن الإمارات قضى", TW("iss", astro=True, n="سلطان النيادي — 186 يومًا (2023)"))
b("وصار فيها أول", TW("iss", astro=True, n="أول عربي يسير في الفضاء"))
b("وهو أيضا سافر", TW("clocks", a="ساعته", b="ساعة الأرض", lbl="سافر إلى المستقبل… قليلًا", ly=0.08))
b("أجزاء صغيرة من", TW("oneway", lbl="الباب… موجود فعلًا", ly=0.2, lc=GOLDC))
b("إذا وصلت إلى هنا", ins("likesub", label="حتى لا تفوتك قصة"), cap=False)
b("وفي الحلقة القادمة", FZ(big="قصة جديدة… أغرب مما تتخيل", small="الحلقة القادمة", ex="smile"))
b("والآن سؤالي لك", FZ(big="هل أنت من دبي؟", small="من أول شخص تريد أن تراه؟", ex="smile"))
b("اكتب لنا في", TW("city", tod="dusk", crowd=[[TO, 0.62, "wave", "joy", -1, 1], [GS, 0.78, "cheer", "joy", -1]], yx=0.4, yex="joy", pose="wave", lbl="شاركها مع أخيك ❤️", ly=0.12, lc=GOLDC))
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
SOFT = [dict(z0=1.0, z1=1.03, x0=30, x1=-20), dict(z0=1.03, z1=1.0, x0=-30, x1=20)]
VAR = [dict(z0=1.12, z1=1.2, x0=40, x1=-20), dict(z0=1.0, z1=1.06, x0=-60, x1=30)]
out = []
for sh in shots:
    d = sh["end"] - sh["start"]; tpl = sh["params"]["tpl"]
    if d > 4.4 and tpl in ("stage", "insert", "archive", "data"):
        n = 2 if d < 11 else 3; cuts = [sh["start"] + d * k / n for k in range(1, n)]
        cut_t = []
        for c in cuts:
            ws = [w["start"] - 0.12 for w in W if sh["start"] + 1.5 < w["start"] - 0.12 < sh["end"] - 1.5]
            cut_t.append(min(ws, key=lambda x: abs(x - c)) if ws else c)
        bounds = [sh["start"]] + sorted(set(round(x, 3) for x in cut_t)) + [sh["end"]]
        for k in range(len(bounds) - 1):
            p2 = json.loads(json.dumps(sh["params"]))
            if k > 0:
                p2["cam"] = (SOFT if p2.get("kind") in ("ky", "dd", "pg", "tw") else VAR)[(k - 1) % 2]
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
story = {"title": "ماذا لو غبت عن توأمك سنة واحدة… ورجعت فوجدت له أحفادًا؟", "duration": DUR, "shots": shots, "music": music, "sfx": []}
json.dump(story, open(f"{PROJ}/story/shots.json", "w"), ensure_ascii=False, indent=1)
d = [s["end"] - s["start"] for s in shots]; d.sort()
print(len(shots), "shots; median", round(d[len(d) // 2], 2), "min", round(d[0], 2), "max", round(d[-1], 2))
print("music:", [(m["mood"], round(m["start"]), round(m["end"])) for m in music])

