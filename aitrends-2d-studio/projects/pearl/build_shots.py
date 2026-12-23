"""Build story/shots.json for the pearl-grandpa video (ep42) from a storyboard of anchor phrases -> templates."""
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
PG = lambda sc, **kw: ins("pg", sc=sc, **kw)
FZ = lambda **kw: ins("frz", sc="answer", **({"who": "YOU", "ex": "thinking"} | kw))
AR = lambda s, coral=False, size=54: bl(s, "archive", coral=coral, size=size)
DD = lambda sc, **kw: ins("dd", sc=sc, **kw)
GOLDC = "#ffd23a"; CORC = "#ff8a7a"; BLUEC = "#9fd0ff"
R = "RASHID"
CREW = [["NAHHAM", 0.42, "cheer", "joy"], [R, 0.56, "stand", "neutral"], ["NOKHAD", 0.74, "point", "angry"]]
CREW2 = [["SAIB", 0.5, "ready", "determined"], [R, 0.64, "stand", "determined"], ["NOKHAD", 0.76, "stand", "neutral"]]
DAWN = dict(tod="dawn"); NIGHT = dict(tod="night")
# ---- cold open (= thumbnail A): diving ship, a young man wearing grandpa's ring ----
b("سفينة غوص", PG("dhow", crew=CREW, ropes=True, yex="shocked", yx=0.3, lbl="خاتم جدك… في يده!", ly=0.12, lc=GOLDC, ls=60), sfx=[SFX("hit", 0, -10)])
b("وشاب امامك", PG("ring", say="هذا خاتم جدي!", sx=0.5, sy=0.2))
b("ماذا لو عرفت", dict(tpl="title", lines=["ماذا لو عرفت مستقبل جدّ جدّك…", "ولم يصدقك؟"]), cap=False, sfx=[SFX("shimmer", 0.2, -10)])
b("وفي اخر الحلقة", PG("drawer", open=1, yex="thinking", pose="think", lbl="لماذا تُخبّأ هذه اللؤلؤة منذ 100 سنة؟", ly=0.12, lc=GOLDC, ls=44))
b("وفي هذه القصة", FZ(big="وفي القصة شيء حقيقي فعلًا…", small="في آخر الفيديو"))
b("وهو شيء عاشه", AR("شيء عاشه أجدادنا…", size=60), cap=False)
b("ولا نعرف عنه", AR("ولا نعرف عنه إلا القليل", coral=True, size=58), cap=False)
# ---- act 1: Muharraq today -> 1926 ----
b("المحرق البحرين", PG("souk", tod="dusk", y=False, lbl="المحرق — البحرين", ly=0.12, lc=GOLDC), sfx=[SFX("whoosh", 0, -14)], music_cut="calm")
b("بيت جدك القديم", PG("souk", tod="dusk", yx=0.3, yex="smile", lbl="بيت جدك القديم", ly=0.12))
b("جدك نائم", PG("drawer", open=0, tod="night", yex="neutral", pose="stand", lbl="أين الشاحن؟", ly=0.12, lc=BLUEC))
b("تجد مفتاحا", PG("drawer", open=1, tod="night", yex="surprised", pose="reach"))
b("وفيه رسالة", PG("letter", lines=["إلى…", "(اسمك)"], pearl=True, lbl="رسالة… ولؤلؤة", ly=0.12, lc=GOLDC))
b("على الرسالة", PG("letter", lines=["إلى…", "(اسمك)"], pearl=True, lbl="1926؟!", ly=0.12, lc=CORC, ls=70), sfx=[SFX("impact", 0, -10)])
b("تلمس اللؤلؤة", PG("drawer", open=1, tod="night", yex="shocked", pose="reach", lbl="…", ly=0.12), in_=FLASH, sfx=[SFX("whoosh", 0.2, -10)])
b("وحين تفتح", PG("dhow", tod="dawn", crew=[], ropes=False, yex="sleepy", pose="sit", yx=0.45), music_cut="tension")
b("انت على ظهر", PG("dhow", crew=CREW, ropes=True, yex="shocked", yx=0.3))
b("ورجل يغني", PG("dhow", crew=CREW, ropes=True, yex="surprised", yx=0.3, lbl="النهّام… يغني للبحارة", ly=0.12))
b("وفي جيبك", PG("phone", app="home", batt=100, b=100, lbl="لا توجد خدمة", ly=0.12, lc=CORC))
b("فمن هؤلاء", PG("dhow", crew=CREW, yex="scared", yx=0.3, lbl="وأي سنة هذه؟", ly=0.12, lc=GOLDC, b=100))
b("يصرخ فيك", PG("dhow", crew=[["NOKHAD", 0.62, "point", "angry"]], yex="scared", yx=0.36, say="من أين جئت يا ولد؟", sx=0.62, sy=0.22, hot=True, b=100))
b("فيتقدم شاب", PG("dhow", crew=[[R, 0.5, "stand", "smile"], ["NOKHAD", 0.72, "stand", "angry"]], yex="worried", yx=0.3, say="اتركوه…", sx=0.5, sy=0.22, b=100))
b("وتنظر الى يده", PG("ring", lbl="خاتم فضي… بحجر أزرق", ly=0.12, lc=BLUEC))
b("الخاتم نفسه", PG("ring", old=True, lbl="نفس خاتم جدك اليوم!", ly=0.12, lc=GOLDC), sfx=[SFX("hit", 0, -12)])
b("تساله عن اسمه", PG("dhow", crew=[[R, 0.55, "explain", "smile"]], yex="thinking", yx=0.35, say="راشد", sx=0.55, sy=0.24, b=100))
b("راشد هذا اسم", FZ(big="راشد…", small="جدّ جدّك!", ex="shocked"), sfx=[SFX("impact", 0, -10)])
b("وحين تساله", PG("dhow", crew=[[R, 0.55, "cheer", "joy"]], yex="confused", yx=0.35, say="موسم الغوص الكبير!", sx=0.55, sy=0.24, b=100))
b("انت في سنة", AR("1926 — قبل مئة سنة بالضبط", size=60), cap=False)
# ---- the dive ----
b("في الفجر", PG("dhow", tod="dawn", crew=CREW2, ropes=True, yex="neutral", yx=0.3, b=98), music_cut="calm")
b("يضع راشد مشبكا", PG("dhow", tod="dawn", crew=[[R, 0.6, "stand", "determined"]], yex="surprised", yx=0.3, lbl="الفطام · الحجر · الديين", ly=0.12, lc=GOLDC, b=98))
b("ثم يقفز", PG("dive", timer="0:00"), sfx=[SFX("whoosh", 0, -10)])
b("ويبقى رجل", PG("dhow", crew=[["SAIB", 0.6, "ready", "determined"]], ropes=True, yex="worried", yx=0.3, lbl="السيب… يمسك الحبل", ly=0.12, b=97))
b("تعد الثواني", PG("dive", timer="0:30", lbl="ثلاثون… ستون…", ly=0.12))
b("تسعون", PG("dive", timer="1:30"))
b("وفجاة يهز", PG("dhow", crew=[["SAIB", 0.6, "ready", "shocked"]], ropes=True, yex="shocked", yx=0.3, lbl="اسحبوه!", ly=0.12, lc=CORC, b=96), sfx=[SFX("pop", 0, -10)])
b("يخرج يلهث", PG("dhow", crew=[[R, 0.58, "sad", "sleepy"]], ropes=True, yex="awe", yx=0.3, b=95))
b("وهكذا طوال", PG("dive", timer="", lbl="عشرات الغوصات… كل يوم", ly=0.12, lc=GOLDC))
b("وبعد الظهر", PG("shells", pearl=False, rex="neutral", yex="neutral", b=90))
b("مئات المحارات", PG("shells", pearl=False, rex="sleepy", yex="neutral", lbl="أكثرها… فارغ", ly=0.12, b=90))
b("ثم يفتح راشد", PG("shells", rex="awe", yex="awe", b=89))
b("لؤلؤة", PG("shells", rex="joy", yex="joy", lbl="لؤلؤة!", ly=0.12, lc=GOLDC, ls=80, b=89), sfx=[SFX("shimmer", 0, -10)])
b("فيصمت الجميع", PG("dhow", crew=[["NAHHAM", 0.42, "cheer", "joy"], [R, 0.56, "cheer", "joy"], ["NOKHAD", 0.74, "cheer", "joy"]], yex="joy", yx=0.3, b=88), music_cut="hopeful")
b("وتذكر في اخر", FZ(big="وتذكّر: في آخر القصة شيء حقيقي…", small="أغرب مما تظن", ex="smile"))
# ---- the dream & the debt ----
b("في الليل يحكي", PG("night", rex="smile", yex="smile", b=86), music_cut="calm")
b("ساشتري سفينة", PG("night", rex="joy", yex="smile", say="سأشتري سفينة لي!", sx=0.56, sy=0.3, b=86))
b("تساله ومن اين", PG("night", rex="smile", yex="thinking", say="ومن أين المال؟", sx=0.4, sy=0.3, b=86))
b("فيقول الطواش", PG("night", rex="explain", yex="worried", say="الطوّاش يسلّفني", sx=0.56, sy=0.3, b=85))
b("والطواش هو", PG("tawwash", r=False, y=False, lbl="الطوّاش = تاجر اللؤلؤ", ly=0.12, lc=GOLDC))
b("لكنك تعرف", PG("night", rex="smile", yex="worried", lbl="لكنك تعرف شيئًا…", ly=0.12, lc=CORC, b=85), music_cut="tension")
b("فقبل اشهر", PG("map", pts=[["البحرين", 0.3, 0.55]], pearls=True, lbl="درس التاريخ…", ly=0.12))
b("تعرف ان هذا", PG("map", pts=[["البحرين", 0.3, 0.55]], pearls=True, lbl="هذا اللؤلؤ سيفقد قيمته", ly=0.12, lc=CORC))
b("وان سفينته", PG("tawwash", ledger="red", r=False, y=False, lbl="…ودين كبير", ly=0.12, lc=CORC))
b("فكيف تخبر", FZ(big="كيف تخبر شابًا…", small="أن حلمه سينهار؟", ex="worried"))
# ---- phone superpower ----
b("وهنا تكتشف", PG("phone", app="home", batt=84, b=84, lbl="قوة خارقة… في 1926", ly=0.12, lc=GOLDC), music_cut="calm")
b("تشعل الكشاف", PG("night", phone=True, rex="shocked", yex="smirk", b=82), sfx=[SFX("pop", 0, -10)])
b("فيصرخ احد", PG("phone", app="flash", batt=82, who="NAHHAM", wex="scared", wpose="handsOnHead", b=82))
b("تلتقط صورة", PG("phone", app="photo", people=["RASHID"], batt=78, who=R, wex="awe", b=78))
b("فيمد يده", PG("phone", app="photo", people=["RASHID"], batt=78, who=R, wex="awe", wpose="reach", b=78))
b("وحين يختلف", PG("dhow", crew=[["NOKHAD", 0.56, "explain", "angry"], ["SAIB", 0.72, "explain", "angry"]], yex="smirk", yx=0.3, b=75))
b("تحسبه لهم", PG("phone", app="calc", calc="7,350", batt=74, b=74))
b("فيسميك البحارة", PG("dhow", crew=CREW[:2] + [["NOKHAD", 0.74, "cheer", "joy"]], yex="joy", yx=0.3, lbl="«صاحب المصباح»", ly=0.12, lc=GOLDC, b=73))
b("لكن البطارية", PG("phone", app="home", batt=70, b=70, lbl="ولا يوجد أي شاحن…", ly=0.12, lc=CORC))
# ---- the tawwash ----
b("بعد ايام تعود", PG("shore", tod="day", crowd=[[R, 0.62, "walk", "smile"]], yex="neutral", b=66), music_cut="calm")
b("وياخذك راشد", PG("souk", tod="day", crowd=[[R, 0.56, "walk", "smile"]], yx=0.32, b=66))
b("سجاد احمر", PG("tawwash", r=False, y=False, tpose="sit", tex="neutral"))
b("ينظر الطواش", PG("tawwash", rex="joy", yex="worried", say="أعطيك مال السفينة…", sx=0.76, sy=0.3, b=64))
b("وتعمل لي", PG("tawwash", ledger="red", rex="smile", yex="scared", lbl="…وتعمل لي سنوات", ly=0.12, lc=CORC, b=64))
b("ويمد راشد", PG("tawwash", rpose="reach", rex="smile", yex="shocked", b=64), music_cut="tension")
b("فتمسك يده", PG("tawwash", rpose="stand", rex="confused", pose="reach", yx=0.28, yex="determined", say="لا تفعل!", sx=0.28, sy=0.3, hot=True, b=63), sfx=[SFX("hit", 0, -12)])
b("في الطريق", PG("souk", tod="dusk", who=R, wx=0.66, wpose="point", wex="angry", yx=0.32, yex="worried", say="لماذا؟!", sx=0.66, sy=0.24, b=60))
b("فتقول له الحقيقة", PG("souk", tod="dusk", who=R, wx=0.66, wex="shocked", yx=0.32, yex="determined", say="أنا حفيد حفيدك!", sx=0.32, sy=0.24, b=60))
b("ينظر اليك طويلا", PG("souk", tod="dusk", who=R, wx=0.66, wpose="cheer", wex="joy", yx=0.32, yex="sad", b=60))
b("وتكمل في اليابان", PG("japan", pearl=True, lbl="لؤلؤ… يُصنع صناعة", ly=0.12, lc=GOLDC))
b("لؤلؤه يباع", PG("map", pts=[["البحرين", 0.3, 0.55], ["اليابان", 0.82, 0.36]], pearls=True, lbl="وقريبًا… لؤلؤ البحر رخيص", ly=0.12, lc=CORC))
b("فيقول راشد لؤلؤ", PG("souk", tod="dusk", who=R, wx=0.66, wpose="explain", wex="smirk", yx=0.32, yex="sad", say="البحر لا ينتهي يا ولد!", sx=0.62, sy=0.24, b=58))
b("وهنا تفهم", FZ(big="أن تعرف المستقبل شيء…", small="وأن يصدقك أحد… شيء آخر", ex="sad"))
b("وتذكر سؤال", PG("drawer", open=1, tod="night", yex="thinking", pose="think", lbl="لماذا تُخبّأ اللؤلؤة؟ الجواب قريب", ly=0.12, lc=GOLDC, ls=44))
# ---- real: Mikimoto ----
b("والغريب ان", AR("والغريب: هذا الرجل الياباني حقيقي", size=54), cap=False, music_cut="calm")
b("اسمه كوكيتشي", PG("japan", mex="smile", lbl="كوكيتشي ميكيموتو", ly=0.12, lc=GOLDC))
b("وبعد سنوات", PG("japan", mex="sleepy", mpose="sit", lbl="سنوات من الفشل…", ly=0.12))
b("نجح سنة", AR("1893 — أول لؤلؤة مستزرعة (نصف كروية)", size=50), cap=False)
b("ثم تعلم", PG("japan", pearl=True, mex="joy", lbl="ثم… لؤلؤ كروي كامل", ly=0.12, lc=GOLDC))
b("وفي العشرينيات", PG("map", pts=[["البحرين", 0.3, 0.55], ["اليابان", 0.82, 0.36]], pearls=True, lbl="العشرينات: يملأ أسواق العالم", ly=0.12, lc=CORC))
b("وراشد لا يعرف", PG("dhow", crew=[[R, 0.56, "dive", "smile"]], yex="sad", yx=0.3, b=56))
b("واذا اعجبتك", ins("likesub", label="فأمامنا ما هو أغرب…"), cap=False)
# ---- battery & the storm ----
b("في الايام التالية", PG("phone", app="home", batt=52, b=52, who=R, wex="confused"), music_cut="calm")
b("تريه خريطة", PG("night", phone=True, rex="scared", yex="smile", say="سحر!", sx=0.56, sy=0.3, b=48))
b("تحكي له عن النفط", PG("oil", gush=True, lbl="نفط… من أرض البحرين؟", ly=0.12, lc=GOLDC))
b("فيضحك من جديد", PG("night", rex="joy", yex="sad", b=40))
b("والبطارية تنزل", PG("phone", app="home", batt=30, b=30, lbl="50… 40… 30", ly=0.12, lc=CORC))
b("ثم ياتي يوم", PG("dhow", tod="dusk", crew=CREW2, ropes=True, yex="worried", yx=0.3, b=28), music_cut="tension")
b("الماء عكر", PG("dhow", tod="dusk", crew=[["NOKHAD", 0.7, "point", "angry"], [R, 0.56, "stand", "worried"]], ropes=True, yex="scared", yx=0.3, say="غوصوا!", sx=0.7, sy=0.22, b=28))
b("يقفز راشد", PG("dive", danger=True, timer="0:00"), sfx=[SFX("whoosh", 0, -10)])
b("ستون تسعون", PG("dive", danger=True, timer="1:30"))
b("مئة وعشرون", PG("dive", danger=True, timer="2:00", lbl="!", ly=0.12, lc=CORC, ls=90))
b("والحبل لا", PG("dhow", tod="dusk", crew=[["SAIB", 0.6, "ready", "worried"]], ropes=True, yex="shocked", yx=0.3, lbl="الحبل لا يتحرك…", ly=0.12, lc=CORC, b=27))
b("فماذا يحدث", PG("dive", danger=True, timer="2:10", lbl="ماذا يحدث تحت الماء؟", ly=0.12, lc=CORC))
b("تصرخ بالرجل", PG("dhow", tod="dusk", crew=[["SAIB", 0.6, "ready", "shocked"]], ropes=True, yex="scared", pose="point", yx=0.3, say="اسحبه الآن!", sx=0.3, sy=0.22, hot=True, b=27), sfx=[SFX("hit", 0, -12)])
b("فيسحبونه", PG("dhow", tod="dusk", crew=[[R, 0.56, "lie", "sleepy"]], yex="shocked", yx=0.3, b=26))
b("تضغط على صدره", PG("dhow", tod="dusk", crew=[[R, 0.56, "lie", "sleepy"]], yex="determined", pose="crouch", yx=0.44, lbl="مرة… مرتين… ثلاثًا", ly=0.12, b=26))
b("ثم يسعل", PG("dhow", tod="dusk", crew=[[R, 0.56, "sit", "sleepy"]], yex="joy", pose="crouch", yx=0.44, b=26), music_cut="hopeful")
b("وما زال امامك", FZ(big="وما زال أمامك…", small="أغرب جزء", ex="worried"))
b("وفي تلك الليلة", PG("night", rex="sad", yex="neutral", b=25), music_cut="sad")
b("اذا كنت حقا", PG("night", rex="worried", yex="sad", say="ماذا يحدث لمن يموت وعليه دين؟", sx=0.5, sy=0.3, b=25))
b("وتعرف الجواب", FZ(big="الجواب…", small="أقسى مما تتخيل", ex="sad"))
b("في زمن الغوص", PG("tawwash", y=False, rex="worried", lbl="السلفة قبل الموسم", ly=0.12, lc=GOLDC))
b("وكثيرا ما ينتهي", PG("tawwash", ledger="red", y=False, rex="sad", lbl="…والدين أكبر", ly=0.12, lc=CORC))
b("وقبل سنوات قليلة", AR("قبل سنوات قليلة: دين الميت… على أبنائه أحيانًا", size=46), cap=False)
b("كم كان ذلك", DD("fact", base=0.7, head="كم كان ذلك شائعًا؟", bars=[["المؤرخون يختلفون", 0.5, "#ffd23a"], ["لا أرقام حاسمة", 0.5, "#9ab0d0"]], vals=["?", "?"]))
b("ثم جاءت اصلاحات", AR("إصلاحات 1923–1924: الدين من تركة الميت", size=48), cap=False)
b("لكن الدين بقي", PG("tawwash", ledger="red", rex="sad", y=False, lbl="موسمًا بعد موسم…", ly=0.12, lc=CORC))
b("فتقول له اذا", PG("night", rex="sad", yex="determined", say="سيضيع بيت أهلك!", sx=0.4, sy=0.3, b=24))
b("فينظر الى البحر", PG("night", rex="sad", yex="sad", b=24))
b("ارني احفادي", PG("night", rex="determined", yex="surprised", say="أرني أحفادي… وسأصدقك", sx=0.56, sy=0.3, b=24))
# ---- 1% ----
b("تخرج هاتفك", PG("phone", app="home", batt=1, b=1, lbl="1%", ly=0.12, lc=CORC, ls=80), sfx=[SFX("hit", 0, -12)])
b("تفتح صورة العائلة", PG("phone", app="photo", batt=1, b=1, who=R, wex="awe"))
b("جدك في الوسط", PG("phone", app="photo", batt=1, b=1, lbl="جدك… أبوك… ريم… وأنت", ly=0.12, lc=GOLDC))
b("وعلى يد جدك", PG("ring", old=True, lbl="الخاتم نفسه!", ly=0.12, lc=GOLDC))
b("ينظر راشد الى", PG("ring", lbl="…ثم إلى يده", ly=0.12, lc=BLUEC))
b("وتمتلئ عيناه", PG("night", phone=True, rex="cry", yex="sad", b=1))
b("ثم تنطفئ", PG("phone", app="dead", batt=0, b=0, lbl="…إلى الأبد", ly=0.12, lc=CORC), sfx=[SFX("impact", 0, -10)])
b("وفي الصباح يقف", PG("tawwash", rex="determined", yex="determined", say="لا.", sx=0.36, sy=0.3, hot=True), music_cut="hopeful")
b("يبيع لؤلؤ", PG("tawwash", rex="smile", yex="awe", lbl="إلا واحدة صغيرة…", ly=0.12, lc=GOLDC))
b("هذه سأحفظها", PG("shore", tod="dawn", crowd=[[R, 0.62, "holdFront", "smile"]], yex="cry", say="هذه سأحفظها لك", sx=0.62, sy=0.24))
b("وتغمض عينيك", PG("shore", tod="dawn", crowd=[[R, 0.62, "wave", "smile"]], yex="sad"), in_=FLASH, sfx=[SFX("whoosh", 0.2, -10)])
# ---- back home ----
b("تفتح عينيك في بيت", PG("drawer", open=1, tod="night", yex="surprised", pose="stand"), music_cut="calm")
b("وجدك واقف", PG("drawer", open=1, tod="night", jadd=True, jex="smile", yex="surprised"))
b("قرات الرسالة", PG("drawer", open=1, tod="night", jadd=True, jex="smile", yex="shocked", say="قرأتَ الرسالة؟", sx=0.82, sy=0.3))
b("تفتحها اخيرا", PG("letter", lines=[], pearl=True))
b("الى حفيد حفيدي", PG("letter", lines=["إلى حفيد حفيدي…", "صدّقتك.", "ولم أشترِ السفينة."], pearl=True))
b("وخبات لك", PG("letter", lines=["وخبّأت لك هذه اللؤلؤة…", "حتى تعود إليك."], pearl=True), music_cut="hopeful")
b("وهذا جواب", FZ(big="لم تكن لأحد منهم أصلًا…", small="كانت لك", ex="cry"))
# ---- what's real ----
b("فما الحقيقي", FZ(big="فما الحقيقي في هذه القصة؟", small="", ex="thinking"), music_cut="calm")
b("راشد والرسالة", AR("راشد والرسالة خيال… لكن عالمه حقيقي", size=52), cap=False)
b("الغوص على اللؤلؤ", PG("dhow", crew=CREW, ropes=True, y=False, lbl="قلب حياة البحرين… لقرون", ly=0.12, lc=GOLDC))
b("ونظام السلفة", PG("tawwash", ledger="red", y=False, rex="sleepy", lbl="السلفة والديون… حقيقية", ly=0.12, lc=CORC))
b("وميكيموتو حقيقي", AR("المستزرع + أزمة 1929", size=60), cap=False)
b("فبحسب التقديرات", DD("fact", base=0.7, head="غواصو البحرين (تقديرات)", bars=[["1929", 0.72, "#9fd0ff"], ["1936", 0.35, "#ff8a7a"]], vals=["≈ 20,000", "≈ 9,800"]))
b("والغريب ان البحرين", AR("1928: البحرين تمنع اللؤلؤ المستزرع", size=54), cap=False)
b("وما زال ممنوعا", PG("map", pts=[["البحرين", 0.5, 0.5]], pearls=True, lbl="ممنوع حتى اليوم… ويُفحص", ly=0.12, lc=GOLDC))
b("وفي اواخر مايو", AR("26 مايو 1932: ثورة الغواصين في المحرق", size=50), cap=False)
b("وبعد نحو اسبوع", PG("oil", gush=True, lbl="2 يونيو 1932 — جبل الدخان", ly=0.12, lc=GOLDC), sfx=[SFX("impact", 0, -12)])
b("كان زمنا يودع", FZ(big="زمن يودّع…", small="وزمن جديد يطرق الباب", ex="awe"))
b("واليوم في المحرق", PG("souk", tod="day", y=False, lbl="طريق اللؤلؤ — المحرق", ly=0.12, lc=GOLDC))
b("وقد ادرج", AR("تراث عالمي — يونسكو 2012", size=60), cap=False)
b("فاذا زرت المحرق", PG("souk", tod="dusk", yx=0.4, pose="walk", yex="smile", lbl="الطريق الذي مشى فيه راشد", ly=0.12))
b("اذا وصلت الى هنا", ins("likesub", label="حتى لا تفوتك قصة"), cap=False)
b("وفي الحلقة القادمة", FZ(big="قصة جديدة… أغرب مما تتخيل", small="الحلقة القادمة", ex="smile"))
b("والان سؤالي", FZ(big="هل تخيلت ذلك حقًا؟", small="ماذا ستقول لجدّ جدّك؟", ex="smile"))
b("اكتب جوابك", PG("drawer", open=1, jadd=True, jex="joy", yex="joy", lbl="شاركها مع جدك ❤️", ly=0.12, lc=GOLDC))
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
                p2["cam"] = (SOFT if p2.get("kind") in ("ky", "dd", "pg") else VAR)[(k - 1) % 2]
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
story = {"title": "ماذا لو عرفت مستقبل جدّ جدّك… ولم يصدقك؟", "duration": DUR, "shots": shots, "music": music, "sfx": []}
json.dump(story, open(f"{PROJ}/story/shots.json", "w"), ensure_ascii=False, indent=1)
d = [s["end"] - s["start"] for s in shots]; d.sort()
print(len(shots), "shots; median", round(d[len(d) // 2], 2), "min", round(d[0], 2), "max", round(d[-1], 2))
print("music:", [(m["mood"], round(m["start"]), round(m["end"])) for m in music])

