"""Build story/shots.json for the barmakid-vizier video (ep44) from a storyboard of anchor phrases -> templates."""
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
BG = lambda sc, **kw: ins("bg", sc=sc, **kw)
HR = "HARUN"; YH = "YAHYA"; FD = "FADL"; MS = "MASRUR"; C1 = "COURT1"; C2 = "COURT2"; GU = "ABGUARD"
YV = dict(y=True)
# ---- cold open (= thumbnail A): the caliph embraces you, you know ----
b("الخليفة يعانقك", BG("tigris", tod="day", crowd=[[HR, 0.6, "reach", "smile", -1]], y=True, yw="YOU", yx=0.42, yex="shocked", pose="handsOnHead", lbl="سيأمر بقتلي الليلة!", ly=0.12, lc=GOLDC, ls=58), sfx=[SFX("hit", 0, -10)])
b("ماذا لو صار", dict(tpl="title", lines=["ماذا لو صار هارون الرشيد صديقك…", "وأنت تعرف أنه سيقتلك؟"]), cap=False, sfx=[SFX("shimmer", 0.2, -10)])
b("وفي آخر الحلقة", BG("decree", head="سرّ الخليفة", text="ما لم يقله لأحد…", seal="سرّ", sealAt=1.2))
b("وفي هذه القصة", FZ(big="وفي القصة شيء حقيقي فعلًا…", small="في آخر الفيديو"))
b("هذا خيال لكن", BG("books", names=["الطبري"], lbl="خيال… لكن العناق حقيقي!", ly=0.14, lc=GOLDC))
# ---- story: Baghdad ----
b("بغداد نحو سنة", BG("round", n="بغداد — نحو 800م"), sfx=[SFX("whoosh", 0, -14)], music_cut="calm")
b("تفتح عينيك", BG("home", tod="day", crowd=[[C2, 0.7, "explain", "smile", -1]], y=True, yw="YOU", yx=0.38, yex="sleepy", pose="sit", say="يا جعفر… قم!", sx=0.7))
b("جعفر تنظر إلى", BG("home", tod="day", y=True, yw="YOU", yx=0.45, yex="shocked", pose="holdFront", lbl="خاتم ليس لي!", ly=0.14, lc=GOLDC))
b("لقد صرت جعفر", BG("majlis", y=True, yx=0.3, yex="surprised", hex="smile", lbl="جعفر بن يحيى البرمكي", ly=0.14, lc=GOLDC))
b("نديم الخليفة هارون", BG("majlis", y=True, yx=0.3, yex="smile", hex="joy", hpose="wave", lbl="أقرب أصدقاء الخليفة", ly=0.14))
b("وأبوك يحيى وزيره", BG("majlis", harun=False, crowd=[[YH, 0.62, "stand", "smile", -1, True]], y=True, yx=0.38, yex="smile", lbl="أبوك: يحيى", ly=0.14))
b("والرشيد يناديه", BG("majlis", crowd=[[YH, 0.74, "stand", "smile", -1, True]], hex="smile", say="يا أبتِ", sx=0.5, sy=0.3))
b("وأخوك الفضل", BG("majlis", harun=False, crowd=[[FD, 0.62, "wave", "joy", -1]], y=True, yx=0.38, yex="smile", lbl="أخوك: الفضل", ly=0.14))
b("تخرج من باب", BG("tigris", tod="day", y=True, yx=0.3, yex="awe", pose="point", lbl="دجلة… وجسور القوارب", ly=0.14, lc=GOLDC), sfx=[SFX("whoosh", 0, -16)])
b("وخلفك مدينة المنصور", BG("round", n="قطرها نحو 2 كم"))
b("وفي وسطها قصر", BG("round", n="القبة الخضراء", center=True))
b("وفي مجلسكم يدخل", BG("majlis", harun=False, throne=False, crowd=[[C1, 0.15, "stand", "neutral", 1], [C2, 0.85, "stand", "neutral", -1]], y=True, yx=0.5, yex="smile", pose="sit", lbl="لا يُحجب أحد", ly=0.14))
b("فلاح يشكو", BG("souk", y=True, yx=0.3, yex="smile", crowd=[[C1, 0.6, "explain", "worried", -1], [C2, 0.8, "point", "smile", -1]]))
b("وكلمة منك تكفي", BG("decree", head="بأمر الوزير", text="كلمتك… قانون", seal="الوزير", sealAt=0.6))
b("يبتسم شاعر عجوز", BG("majlis", harun=False, crowd=[[C1, 0.65, "explain", "smile", -1, True]], y=True, yx=0.36, yex="smile", pose="sit", say="أعطيتني أمس… وجئت أطلب من جديد!", sx=0.6, sy=0.26))
b("تضحك وتأمر له", BG("gold", rain=True, y=True, yex="joy", pose="cheer", lbl="ذهب!", ly=0.14, lc=GOLDC), sfx=[SFX("shimmer", 0.2, -12)])
b("وفي الدواوين يكتب", BG("paper", lbl="شيء جديد في الدواوين…", ly=0.14))
b("أتعرف ما هو", BG("paper", lbl="الورق!", ly=0.14, lc=GOLDC, ls=64))
b("ففي عهد الرشيد", BG("paper", crowd=[[FD, 0.62, "point", "smile", -1]], lbl="يُنسب إلى أخيك الفضل", ly=0.14))
b("وفي خزانة الحكمة", BG("hikma", lbl="خزانة الحكمة", ly=0.14))
b("وأسرتك تدفع", BG("hikma", crowd=[["SCHOLAR", 0.3, "holdFront", "smile", 1], ["SCHOLAR", 0.7, "think", "thinking", -1]], lbl="ينسخون ويترجمون… وأسرتك تدفع", ly=0.14))
b("والأغرب جد أبيك", FZ(big="والأغرب؟", small="جد أبيك… سادن معبد في بلخ", ex="surprised"), sfx=[SFX("impact", 0, -14)])
b("وأبوك اليوم يدير", BG("map", k0=0, k=1, kt=2.5, n="من خراسان إلى مصر"))
b("فحين صار الرشيد", BG("majlis", crowd=[[YH, 0.74, "stand", "smile", -1, True]], hpose="explain", hex="smile", lbl="كما يروي الطبري", ly=0.14))
b("قد قلدتك أمر", BG("decree", head="الرشيد ليحيى", text="أخرجته من عنقي إليك", seal="الخليفة", sealAt=1.5))
b("وهكذا صارت الدولة", BG("map", k0=1, k=1, n="أسرة واحدة… 17 سنة"))
b("والخليفة لا يبقى", BG("road", tod="day", city="الرقة", camels=True, lbl="الرقة على الفرات", ly=0.14))
b("لكنك تبقى أقرب", BG("tigris", tod="dusk", crowd=[[HR, 0.62, "talk", "joy", -1]], y=True, yx=0.42, yex="smile", pose="talk"), music_cut="tension")
b("وأنت تبتسم له", BG("tigris", tod="dusk", crowd=[[HR, 0.62, "talk", "joy", -1]], y=True, yx=0.42, yex="worried", pose="stand", lbl="تاريخ لا يفارقك…", ly=0.14))
b("شهر المحرم سنة", BG("date", h="محرم 187هـ", m="يناير 803م", sub="التاريخ الذي تعرفه"), sfx=[SFX("impact", 0, -10)])
b("فقد قرأت في", BG("books", names=["الطبري", "الجهشياري", "المسعودي", "ابن خلدون"], lbl="ما سيحدث لجعفر… أي لك", ly=0.14, lc=CORC))
b("فهل تستطيع أن", FZ(big="فهل تستطيع أن تغيّره؟", ex="worried"))
b("وتذكر في آخر", FZ(big="في آخر القصة شيء حقيقي…", small="أغرب مما تظن", ex="smile"))
# ---- envy ----
b("لكن النعمة الكبيرة", BG("whisper", eyes=2, lbl="النعمة تصنع أعداء", ly=0.14))
b("تبني لنفسك دارا", BG("home", tod="day", y=True, yx=0.4, yex="joy", pose="cheer", lbl="نحو 20 مليون درهم!", ly=0.14, lc=GOLDC))
b("فيحذرك أخو الخليفة", BG("home", tod="day", crowd=[[C2, 0.64, "explain", "worried", -1]], y=True, yx=0.38, yex="surprised", say="لا آمنه عليك غدًا…", sx=0.64))
b("صديق يقول لك", FZ(big="هذا البيت…", small="قد يقتلك", ex="worried"))
b("وفي القصر رجل", BG("whisper", eyes=3, lbl="حاجب الخليفة", ly=0.14, lc=CORC))
b("والأقسى أن من", BG("whisper", eyes=4, lbl="أخوالك أنت!", ly=0.14, lc=CORC, ls=60), sfx=[SFX("impact", 0, -12)])
b("ثم ترفع إلى", BG("decree", head="رقعة إلى الخليفة", text="مثلك… ما بينكما حد", sealAt=99))
b("ويوما يدخل أبوك", BG("majlis", crowd=[[YH, 0.76, "stand", "sad", -1, True], [GU, 0.12, "stand", "neutral", 1], [GU, 0.92, "stand", "neutral", -1]], hex="neutral", lbl="لم يقم له أحد", ly=0.14))
b("وترى وجه أبيك", fc(YH, "home", "sad"))
b("فتفهم كل كلمة", BG("whisper", eyes=4, y=True, yx=0.75, yex="scared", lbl="كل ابتسامة… فخ", ly=0.14))
b("وتذكر ما الذي", FZ(big="ما الذي لم يقله الرشيد لأحد؟", small="الجواب في آخر القصة"))
# ---- you change ----
b("لكن الخطر لا", FZ(big="لكن الخطر…", small="لا يأتي من الحساد وحدهم", ex="worried"), music_cut="calm")
b("في المجلس تبكي", BG("majlis", harun=False, crowd=[["MOMT", 0.66, "reach", "cry", -1]], y=True, yx=0.36, yex="neutral", pose="sit"))
b("وأنت تسمعها وعقلك", BG("majlis", harun=False, crowd=[["MOMT", 0.66, "reach", "cry", -1]], y=True, yx=0.36, yex="sleepy", pose="sit", lbl="عقلك في رسائل الخليفة", ly=0.14))
b("ثم تنتبه فجأة", fc("YOUVIZ", "home", "shocked"), sfx=[SFX("impact", 0, -14)])
b("متى صرت لا", FZ(big="متى صرت لا تشعر بالناس؟", ex="sad"))
b("وهذا ليس خيالا", BG("brain", k0=0.2, k=0.2, lbl="وهذا ليس خيالًا كله", ly=0.14, lc=GOLDC))
b("ففي دراسة صغيرة", BG("brain", k0=0.2, k=0.8, kt=3, n="دراسة كندية — 2014"))
b("خمسة وأربعون شخصا", BG("brain", k0=0.5, k=0.5, n="45 شخصًا فقط"))
b("ثم شاهدوا فيديو", BG("brain", k0=0.4, k=0.4, n="يد تضغط كرة"))
b("وقاس الباحثون استجابة", BG("brain", k0=0.4, k=0.6, n="تحفيز مغناطيسي"))
b("فوجدوا أن أدمغة", BG("brain", k0=0.3, k=1, kt=2.5, n="السلطة ↑ … المحاكاة ↓"))
b("دراسة واحدة وأثر", FZ(big="دراسة واحدة…", small="وبعض التجارب القريبة فشلت إعادتها", ex="thinking"))
b("لكنها تطرح سؤالا", FZ(big="دقائق تفعل هذا…", small="فماذا تفعل سنوات؟", ex="worried"))
b("وإذا أعجبتك القصة", ins("likesub", label="فأمامنا ما هو أغرب"), cap=False)
# ---- escape? the family ----
b("وهنا تتخذ قرارك", BG("road", tod="dusk", y=True, yx=0.4, yex="determined", pose="ready", lbl="ستهرب قبل المحرم!", ly=0.14, lc=GOLDC), music_cut="tension")
b("لكنك تتذكر ما", BG("books", names=["الطبري"], lbl="تلك الليلة…", ly=0.14))
b("لم يؤخذ جعفر", BG("prison", crowd=[[YH, 0.4, "sit", "sad", 1], [FD, 0.62, "stand", "sad", -1]], lbl="أحيط بأبيه وجميع ولده", ly=0.14))
b("ونودي في الناس", BG("night", lbl="«ألا أمان لمن آواهم»", ly=0.14, lc=CORC, ls=56), sfx=[SFX("impact", 0, -12)])
b("فلو هربت وحدك", BG("prison", crowd=[[YH, 0.4, "sit", "sad", 1], [FD, 0.62, "stand", "sad", -1]], lbl="أبوك وأخوك يدفعان الثمن", ly=0.14))
b("ومن يخفيك يصير", FZ(big="ومن يخفيك…", small="يصير مثلك", ex="scared"))
b("فتذهب إلى أبيك", BG("home", tod="night", crowd=[[YH, 0.64, "sit", "neutral", -1]], y=True, yx=0.36, yex="worried"))
b("وتقول له يا", BG("home", tod="night", crowd=[[YH, 0.64, "sit", "neutral", -1]], y=True, yx=0.36, yex="worried", pose="explain", say="يا أبي… لنترك المناصب الآن", sx=0.36))
b("فينظر إليك طويلا", fc(YH, "home", "sad"))
b("وكل ليلة تسأل", BG("night", y=True, yx=0.5, yex="thinking", pose="think", lbl="المال؟ القرب؟ أم شيء لا يعرفه أحد؟", ly=0.14))
b("وما زال أمامك", FZ(big="وما زال أمامك…", small="أغرب جزء", ex="surprised"))
# ---- hajj and the last day ----
b("ثم يأتي الحج", BG("road", tod="day", city="مكة", camels=True, lbl="الحج — 186هـ", ly=0.14), sfx=[SFX("whoosh", 0, -16)], music_cut="calm")
b("وعند الكعبة يتعلق", BG("books", names=["الطبري"], lbl="سمعه ابنه يدعو عند الكعبة", ly=0.14))
b("اللهم إن كنت", AR("«اللهم إن كنت تعاقبني فاجعل عقوبتي في الدنيا… ومالي وولدي»", size=48))
b("وولدي وحين يحكيه", fc("YOUVIZ", "home", "scared"))
b("هل يعرف أبوك", FZ(big="هل يعرف أبوك…", small="ما تعرفه أنت؟", ex="scared"))
b("وفي طريق العودة", BG("date", h="محرم 187هـ", m="يناير 803م", sub="الشهر الذي تخافه"), music_cut="tension")
b("ثم تركبون السفن", BG("road", tod="dusk", city="العمر — قرب الأنبار", lbl="على الفرات", ly=0.14))
b("وفي النهار يأخذك", BG("road", tod="day", camels=True, crowd=[[HR, 0.62, "point", "joy", -1]], y=True, yx=0.4, yex="smile", pose="ready", lbl="يوم صيد كامل", ly=0.14))
b("وعند الفراق يضمك", BG("tigris", tod="dusk", bridge=False, crowd=[[HR, 0.55, "reach", "smile", -1]], y=True, yx=0.45, yex="sad", lbl="كما يروي الطبري", ly=0.14))
b("لولا أني على", BG("tigris", tod="dusk", bridge=False, crowd=[[HR, 0.55, "reach", "joy", -1]], y=True, yx=0.45, yex="sad", say="لولا أني على الجلوس الليلة… لم أفارقك", sx=0.55, sy=0.26), music_cut="sad")
b("وأنت تعرف أن", fc("YOUVIZ", "home", "cry"))
b("تكاد تسأله لماذا", BG("tigris", tod="dusk", bridge=False, crowd=[[HR, 0.53, "reach", "smile", -1]], y=True, yx=0.47, yex="sad", pose="reach", lbl="لماذا؟", ly=0.14, lc=CORC))
b("ثم يأتي الليل", BG("night", lbl="والجواب يقترب…", ly=0.14), music_cut="tension")
b("في مجلسك طبيب", BG("majlis", harun=False, crowd=[[C1, 0.7, "sit", "neutral", -1], [C2, 0.18, "sit", "sad", 1]], y=True, yx=0.45, yex="sad", pose="sit"))
b("فلا تبعد فكل", AR("«فلا تبعد فكل فتى سيأتي… عليه الموت يطرق أو يغادي»", size=50))
b("وفجأة يدخل مسرور", BG("night", crowd=[[MS, 0.6, "point", "angry", -1, {"torch": True}], [GU, 0.78, "stand", "neutral", -1, {"torch": True}]], y=True, yx=0.3, yex="scared"), sfx=[SFX("impact", 0, -8)])
b("تطلب أن تدخل", BG("night", crowd=[[MS, 0.6, "stand", "neutral", -1, {"torch": True}]], y=True, yx=0.36, yex="sad", pose="explain", say="أما الدخول فلا سبيل إليه…", sx=0.6))
b("ولكن أوص بما", FZ(big="«أوصِ بما شئت»", ex="sad"))
b("وهنا يأتي قرارك", FZ(big="وهنا يأتي قرارك الأخير", ex="thinking"))
b("خلفك الفرات والظلام", BG("tigris", tod="night", bridge=False, y=True, yx=0.5, yex="worried", pose="ready", lbl="ربما تستطيع أن تهرب…", ly=0.14))
b("لكنك تتذكر أباك", BG("prison", crowd=[[YH, 0.4, "sit", "sad", 1], [FD, 0.62, "stand", "sad", -1]], lbl="«ألا أمان لمن آواهم»", ly=0.14, lc=CORC))
b("فتبقى", fc("YOUVIZ", "home", "determined"), music_cut="sad")
b("تعتق مماليكك كما", BG("home", tod="night", crowd=[[C1, 0.7, "cheer", "cry", -1], [C2, 0.85, "stand", "cry", -1]], y=True, yx=0.4, yex="sad", pose="explain", lbl="كما فعل جعفر حقًا", ly=0.14))
b("ثم تكتب رسالة", BG("quill", text="يا أبتِ… لم أهرب", drop=9, n="رسالة إلى أبيك"))
b("سامحني", BG("quill", text="سامحني", drop=9))
b("وتطوي الرسالة", BG("night", patrol=False, lbl="ولا يطلع عليك الصباح", ly=0.14, lc=CORC), sfx=[SFX("whoosh", 0, -18)])
# ---- the answer ----
b("والآن تعرف الجواب", FZ(big="والآن تعرف الجواب", ex="thinking"), music_cut="calm")
b("هارون الرشيد لم", BG("majlis", hex="neutral", lbl="لم يقل لأحد لماذا", ly=0.14, lc=GOLDC))
b("لا يوجد في", BG("books", names=["الطبري", "الجهشياري", "المسعودي", "ابن خلدون"], lbl="لا تصريح واحد منه بالسبب", ly=0.14))
b("حتى الطبري من", AR("«أما سبب غضبه عليه… فإنه مختلف فيه»", size=54))
b("قيل بسبب ثائر", BG("prison", bars=True, crowd=[[C2, 0.5, "stand", "neutral", 1]], lbl="ثائر علوي… أُطلق سرًّا", ly=0.14))
b("ورأى ابن خلدون", BG("map", k0=1, k=1, n="شركاء في السلطان"))
b("أما الحكاية الأشهر", BG("books", names=["ابن خلدون"], lbl="كذّب حكاية العباسة", ly=0.14))
b("لكن الأغرب هو", FZ(big="لكن الأغرب…", small="كيف كتم الرشيد خطته", ex="surprised"))
b("فقبل الضربة استدعى", BG("majlis", crowd=[[GU, 0.72, "stand", "neutral", -1]], hpose="explain", hex="angry", lbl="صاحب الشرطة في بغداد", ly=0.14))
b("قد بعثت إليك", AR("«لو علم به زرّ قميصي… رميت به في الفرات»", size=54))
b("سر لم يأمن", FZ(big="سرّ لم يأمن عليه زرّ قميصه", small="ولم يشرح سببه لأحد", ex="thinking"))
# ---- what's real ----
b("والآن ما الحقيقي", FZ(big="ما الحقيقي في هذه القصة؟", ex="smile"), sfx=[SFX("shimmer", 0.2, -12)], music_cut="sad")
b("جعفر بن يحيى", BG("date", h="أواخر يناير 803م", m="العمر — قرب الأنبار", sub="جعفر — 37 سنة"))
b("وحمل جسده إلى", BG("bridge", turban=True, torch=True, empty=True, lbl="جسور بغداد", ly=0.14))
b("وفي الليلة نفسها", BG("gold", rain=False, lbl="صودرت أموالهم في كل الولايات", ly=0.14))
b("وأبوه يحيى الذي", BG("prison", crowd=[[YH, 0.5, "sit", "sad", 1]], lbl="سجن الرقة", ly=0.14))
b("ومات أخو جعفر", BG("prison", crowd=[[FD, 0.5, "sit", "sad", 1]], lbl="الفضل — 808م", ly=0.14))
b("ومات الرشيد بعده", BG("majlis", harun=False, throne=True, lbl="ومات الرشيد بعده بأشهر", ly=0.14))
b("والأغرب يروى أن", AR("«كذلك يُقتل ابنه»", size=64))
b("وبعد عشر سنوات", BG("date", h="813م", m="قُتل الأمين", sub="ابن الرشيد"))
b("لكن القرب من", FZ(big="القرب من السلطان…", small="لم يكن خطرًا في زمن الرشيد وحده", ex="thinking"))
b("فبعد نحو مئة", BG("quill", text="بسم الله الرحمن الرحيم", drop=2.5, who="IBNMUQLA", n="ابن مقلة — بعد 130 سنة"))
b("فقال خدمت بها", AR("«خدمت بها الخلفاء، وكتبت بها القرآن دفعتين»", size=50))
b("ثم صار يشد", BG("quill", text="ويكتب…", drop=9, n="القلم مشدود على ساعده"))
b("أما الدراسة فحقيقية", BG("brain", k0=0.5, k=0.5, n="حقيقية… لكنها صغيرة"))
b("والمفارقة أن المصادر", BG("majlis", harun=False, throne=False, crowd=[[C1, 0.2, "stand", "smile", 1], [C2, 0.8, "stand", "smile", -1]], y=True, yx=0.5, yex="smile", pose="sit", lbl="الكرم… ومجلس لا يُحجب", ly=0.14), music_cut="hopeful")
b("فربما لم تغير", BG("majlis", hex="thinking", lbl="وغيّرت الخليفة أيضًا؟", ly=0.14, lc=GOLDC))
b("أما أنت وحوارك", FZ(big="أما أنت… فخيال", small="والحوار والرسالة والشاعر", ex="smile"))
b("إذا وصلت إلى هنا", ins("likesub", label="حتى لا تفوتك قصة"), cap=False)
b("وفي الحلقة القادمة", FZ(big="قصة جديدة… أغرب مما تتخيل", small="الحلقة القادمة", ex="smile"))
b("والآن سؤالي لك", FZ(big="هل تخيلت ذلك حقًا؟", small="لو عرفت نهايتك… هل تبقى قرب السلطان؟", ex="thinking"))
b("اكتب جوابك في", BG("tigris", tod="dusk", y=True, yx=0.5, yex="smile", pose="wave", lbl="شاركها مع صديق تثق به ❤️", ly=0.14, lc=GOLDC))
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
                p2["cam"] = (SOFT if p2.get("kind") in ("ky", "dd", "pg", "tw", "bg") else VAR)[(k - 1) % 2]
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
story = {"title": "ماذا لو صار هارون الرشيد صديقك… وأنت تعرف أنه سيقتلك؟", "duration": DUR, "shots": shots, "music": music, "sfx": []}
json.dump(story, open(f"{PROJ}/story/shots.json", "w"), ensure_ascii=False, indent=1)
d = [s["end"] - s["start"] for s in shots]; d.sort()
print(len(shots), "shots; median", round(d[len(d) // 2], 2), "min", round(d[0], 2), "max", round(d[-1], 2))
print("music:", [(m["mood"], round(m["start"]), round(m["end"])) for m in music])

