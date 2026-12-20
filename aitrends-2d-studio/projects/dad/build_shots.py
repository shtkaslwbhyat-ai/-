"""Build story/shots.json for the dad-classmate video (ep39) from a storyboard of anchor phrases -> templates."""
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
IN = dict(z0=1.12, z1=1.22, x0=0, x1=-20)
K = lambda sc, **kw: ins("dd", sc=sc, **kw)
FZ = lambda **kw: ins("frz", sc="answer", **({"who": "YOU", "ex": "thinking"} | kw))
AR = lambda s, coral=False, size=54: bl(s, "archive", coral=coral, size=size)
GOLDC = "#ffd23a"; CORC = "#ff8a7a"
# ---- cold open: 1989, torn drawing, crying kid (= thumbnail A) ----
b("ورقة ممزقة", K("flat", gp=False, pieces=True, mpose="sad", mex="cry", yex="shocked", lbl="هذا أبي!", ly=0.2, lc=GOLDC, ls=64), sfx=[SFX("hit", 0, -10)])
b("وهذا الطفل", K("card", torn=1.0, lbl="…هو أبوك", ly=0.16, lc=CORC), sfx=[SFX("heartbeat", 0, -12)])
b("ماذا لو عدت", dict(tpl="title", lines=["ماذا لو عدت طفلًا…", "وصار أبوك زميلك في الفصل؟"]), cap=False, sfx=[SFX("shimmer", 0.2, -10)])
b("وفي اخر الحلقة", K("card", torn=0, tape=True, old=True, glow=True, lbl="لماذا كانت هذه الورقة… أغلى ما يملكه أبوك؟", ly=0.14, ls=42))
b("وفي هذه القصة", FZ(big="وفي القصة شيء حقيقي فعلًا…", small="في آخر الفيديو"))
b("لكن العلم يقول", AR("أغلبنا لا يتذكر شيئًا… قبل سن 3–4"), cap=False)
b("ولا نعرف عن", AR("ولا نعرف عن طفولة آبائنا… إلا ما يحكونه", size=50), cap=False)
b("وابوك لا يحكي", K("fight", dex="neutral", yex="sad", pose="stand"), music_cut="calm")
# ---- 2026 ----
b("القاهرة شبرا", K("fight", lbl="القاهرة — شبرا، ديسمبر 2026", ly=0.16), in_=DIP)
b("عمرك اثنان", K("fight", cert=True, yex="joy", pose="holdFront", lbl="22 عامًا — مهندس", ly=0.16))
b("تدخل البيت", K("fight", cert=True, yex="smile"))
b("ينظر اليها ثانيتين", K("fight", cert=True, dpose="sit", dex="neutral", say="جيد. المهم أن تجد عملًا", sx=0.34, sy=0.3))
b("جيد فقط", FZ(big="جيد؟ فقط؟", ex="sad"), sfx=[SFX("hit", 0.1, -12)])
b("ترفع صوتك", K("fight", yex="angry", pose="point", say="لم تقل لي يومًا: أنا فخور بك!", sx=0.7, sy=0.24, hot=True), sfx=[SFX("impact", 0.2, -10)])
b("يسكت ابوك", K("fight", tv=False, dex="sad", yex="sad"))
b("ويدخل غرفته", K("door", close=True, yex="sad"), sfx=[SFX("hit", 0.9, -8)])
b("في منتصف الليل", K("photo", you=True, lbl="منتصف الليل", ly=0.12), music_cut="tension")
b("صورة فصل مدرسي", K("photo", back=True))
b("وفي الصف الاول", K("photo", ring=True, lbl="…بعينَي أبيك", ly=0.14, lc=GOLDC), sfx=[SFX("shimmer", 0.2, -12)])
b("تنام والصورة", K("sleep", swirl=True))
b("وتستيقظ على صوت", K("sleep", swirl=True), sfx=[SFX("ding", 0.3, -6)])
b("سبورة خضراء", K("class", m=False, yex="shocked", lbl="أكثر من خمسين طفلًا", ly=0.44), in_=FLASH, music_cut="hopeful")
b("تنظر الى يديك", K("hands", shock=True), sfx=[SFX("stinger", 0, -10)])
b("وعلى السبورة", K("class", m=False, board=["السبت 4 نوفمبر 1989"], yex="shocked", teacher=True))
b("ينادي الاستاذ", K("class", teacher=True, tpose="point", say="محمود… أين واجبك؟", sx=0.2, sy=0.48))
b("فيقف الطفل", K("class", mpose="stand", mex="nervous", yex="surprised"))
b("نحيل وشعره", K("class", mpose="stand", mex="nervous", yex="awe", lbl="شامة صغيرة… تعرفها جيدًا", ly=0.44))
b("انه ابوك", FZ(big="إنه أبوك.", small="في العاشرة من عمره", ex="shocked"), sfx=[SFX("impact", 0.1, -8)])
b("ويهمس لك", K("class", mpose="sit", mex="worried", say="أعرني كراستك… بسرعة!", sx=0.6, sy=0.48))
b("تمد يدك بالكراسة", K("class", mpose="sit", mex="nervous", yex="smile"))
b("لكن الاستاذ اسرع", K("class", teacher=True, ruler=True, tpose="point", tex="angry", mex="scared", yex="scared"), sfx=[SFX("whoosh", 0.2, -10)])
b("من نقل من", K("class", teacher=True, ruler=True, tex="angry", say="من نقل من مَن؟", sx=0.2, sy=0.48, hot=True))
b("ينظر اليك محمود", K("class", teacher=True, ruler=True, mex="scared", yex="determined", pose="stand", say="أنا يا أستاذ!", sx=0.5, sy=0.48))
b("ضربتان على كفك", K("class", teacher=True, ruler=True, hit=True, tex="angry", yex="cry", pose="stand"), sfx=[SFX("hit", 0.3, -6), SFX("hit", 0.9, -6)])
b("وحين تجلس", K("class", mex="awe", say="لماذا فعلت ذلك؟", sx=0.62, sy=0.48))
b("وتبتسم رغم", K("class", mex="awe", yex="smile"))
b("في الفسحة", K("ful", lbl="عربة الفول — أمام باب المدرسة", ly=0.14), in_=WHIP, music_cut="hopeful")
b("يشتري سندويتشا", K("ful", bread=True, mex="joy"))
b("تنظر اليه ولا", K("ful", mex="joy", mpose="cheer", yex="awe", lbl="أبوك… يضحك!", ly=0.14, lc=GOLDC))
b("ويخرج من حقيبته", K("sketch"))
b("رسوم مدهشة", K("sketch", items=["goal", "face", "car"], lbl="رسوم… مدهشة", ly=0.12, lc=GOLDC), sfx=[SFX("shimmer", 0.2, -12)])
b("ويقول لك حين", K("ful", mpose="explain", mex="smile", say="سأصير رسامًا… لا تخبر أبي", sx=0.42, sy=0.3))
b("ابوك كان يريد", FZ(big="أبوك… رسّام؟", ex="surprised"))
b("في حياتك كلها", AR("لم تره يمسك قلمًا… إلا ليوقّع فواتير الكهرباء", size=46), cap=False)
b("وفي الايام التالية", K("class", m=False, board=["12 × 12 = 144"], yex="smirk", pose="cheer", teacher=True, tpose="explain", tex="awe"))
b("تعرف جواب كل", K("class", board=["لوحة الشرف: …أنت"], yex="joy"))
b("وتعرف ان الهاتف", FZ(big="📱 في جيب كل إنسان", small="…وأبراج مكان الحارة", ex="smirk"))
b("لكن اغرب ما", K("class", mex="smile", yex="thinking"))
b("تعرف اين سيعمل", K("class", mex="happy", yex="sad", lbl="أين سيعمل… ومن سيتزوج… وكيف سيشيب", ly=0.44, ls=40))
b("وهو لا يعرف عنك", K("class", mex="joy", yex="sad"))
b("فلماذا كبر", FZ(big="فلماذا صار الطفل الضاحك…", small="ذلك الرجل الصامت؟", ex="thinking"), music_cut="calm")
b("في اخر النهار", K("roof", lbl="سطح عمارة في شبرا", ly=0.14), in_=DIP)
b("ينظر الى اسطح", K("roof", mpose="sit", mex="smile", say="وأنت… ماذا ستصير؟", sx=0.6, sy=0.3))
b("تقول مهندسا", K("roof", say="مهندسًا", sx=0.34, sy=0.3))
b("فيضحك ابوك", K("roof", mex="joy", say="أبوك سيفرح إذن!", sx=0.6, sy=0.3))
b("ثم يسكت قليلا", K("roof", mex="sad", yex="worried"), music_cut="sad")
b("هل يقول لك", K("roof", mex="sad", yex="shocked", say="هل يقول لك أبوك… إنه فخور بك؟", sx=0.55, sy=0.28), sfx=[SFX("heartbeat", 0, -12)])
b("ولا تعرف بماذا", K("roof", mex="sad", yex="sad", pose="sad"))
b("بعد اسبوع", K("flat", gp=False, mex="joy", yex="smile", lbl="بيت محمود — شارع شبرا", ly=0.14), in_=DIP, music_cut="calm")
b("شقة صغيرة", K("flat", gp=False, mex="smile", yex="awe", lbl="تلفاز خشبي… ورائحة ملوخية", ly=0.14))
b("وفي الصالة", K("flat", gex="neutral", gpose="stand", mex="nervous", yex="awe", lbl="…جدك", ly=0.14, lc=GOLDC), sfx=[SFX("stinger", 0.1, -12)])
b("لم تره في حياتك", K("flat", gex="neutral", gpose="stand", yex="awe"))
b("يصافحك بيد", K("flat", gpose="point", gex="angry", mex="scared", say="لا أريد أن أرى قلم رصاص يرسم!", sx=0.7, sy=0.24, hot=True))
b("يعمل جدك", AR("سائق أتوبيس من الفجر إلى الليل… يحلم بابن «موظف محترم»", size=42), cap=False)
b("وحين يخرج", K("mattress"))
b("يقول وهو يبتسم", K("mattress", say="هنا لا يراها أحد", sx=0.7, sy=0.3))
b("وتفهم شيئا", FZ(big="لم يولد صامتًا…", small="بل تعلّم الصمت", ex="sad"))
b("وفي المطبخ", K("kitchen", gmpose="stand", gmex="smile"))
b("لا تزعل من جدك", K("kitchen", notes=True, say="جدك أيضًا… كان يحب الغناء", sx=0.6, sy=0.2))
b("حتى سمعه", K("kitchen", gmex="sad", say="الغناء لا يُطعم خبزًا", sx=0.6, sy=0.2, hot=True))
b("ومن يومها", K("kitchen", gmex="sad", yex="sad", lbl="…ولم يغنِّ أبدًا", ly=0.16))
b("جد ابيك قالها", K("chain"), sfx=[SFX("riser", 0, -12)])
b("جملة واحدة", AR("جملة واحدة… تنتقل في العائلة مثل الميراث", size=50), cap=False)
b("ويقول العلم", AR("أسلوب التربية… يميل إلى الانتقال بين الأجيال", size=48), cap=False)
b("فاسلوب التربية", K("chain"))
b("لكن الدراسات", AR("لكنه ليس قدرًا… كثيرون يكسرون الدائرة", size=50), cap=False, music_cut="hopeful")
b("فهل تستطيع", FZ(big="هل تكسرها…", small="قبل أن تبدأ؟", ex="determined"))
b("تقرر ان تغير", FZ(big="خطوة صغيرة أولًا", ex="determined"))
b("في اليوم التالي", K("bully", lbl="ولد من الصف السادس", ly=0.14), in_=WHIP, music_cut="tension")
b("في القصة الاصلية", K("bully", yex="sad", pose="stand", lbl="في القصة الأصلية: لا أحد يدافع عنه", ly=0.14, ls=40))
b("لكنك الان هنا", K("bully", pose="stand", yex="determined"), sfx=[SFX("impact", 0, -10)])
b("تقف امام الولد", K("bully", pose="point", say="أعِدها… الآن.", sx=0.4, sy=0.3, hot=True))
b("فيعيدها", K("bully", back=True, mpose="stand", mex="awe", pose="crossArms"), sfx=[SFX("whoosh", 0.1, -12)])
b("ومحمود ينظر", K("bully", back=True, mpose="cheer", mex="joy", pose="cheer", yex="joy"))
b("لكن تلك الليلة", K("sleep"), in_=FADE, music_cut="tension")
b("تحاول ان تتذكر يوم", K("bike", lbl="حديقة الأزهر — أنت في السابعة", ly=0.14))
b("تتذكر الدراجة", K("bike"))
b("لكن وجه ابيك", K("bike", blank=True, at=0.3, lbl="…فارغ", ly=0.14, lc=CORC), sfx=[SFX("stinger", 0.2, -8)])
b("كل شيء تغيره", FZ(big="كل تغيير في الماضي…", small="يمحو ذكرى من ذكرياتك", ex="scared"))
b("والمخيف ان", AR("والمخيف: هذا ليس بعيدًا عن الحقيقة", size=52), cap=False)
b("فالعلماء وجدوا", K("fact", head="كم يتذكر الأطفال من ذكريات سن الثالثة؟", bars=[["في 5–7 سنوات", 0.62, "#9af09a"], ["في 8–9 سنوات", 0.38, "#ff8a7a"]], vals=["أكثر من 60%", "أقل من 40%"]))
b("والذاكرة ليست", AR("الذاكرة ليست صندوقًا… بل قصة نعيد كتابتها", size=50), cap=False)
b("فان غيرت", K("bike", blank=True, at=0.0, lbl="2026… بلا أب تتذكره", ly=0.14, lc=CORC))
b("لكنك عنيد", FZ(big="لكنك عنيد…", small="مثل أبيك تمامًا", ex="smirk"), music_cut="hopeful")
b("فتاخذ اجمل رسمة", K("contest", lbl="مسابقة الرسم — سرًّا", ly=0.14))
b("وبعد ايام", K("contest", win=True), sfx=[SFX("cheer", 0.4, -12)])
b("لم تر في حياتك", K("contest", win=True, lbl="لم ترَ وجهًا بهذه السعادة", ly=0.3))
b("لكنك في الليل", K("sleep"), in_=FADE, music_cut="tension")
b("فلا تسمع شيئا", K("bike", blank=True, at=0.0, nosound=True, lbl="صمت كامل", ly=0.14))
b("لقد ضاع صوته", FZ(big="لقد ضاع صوته.", ex="cry"), sfx=[SFX("hit", 0.1, -8)])
b("وتفهم القاعدة", AR("كلما كان التغيير أكبر… كانت الذكرى أغلى", size=50), cap=False)
b("وما زلت لا تعرف", K("card", torn=0.6, lbl="…وتلك الليلة تقترب", ly=0.16, lc=CORC))
b("واذا كنت تعيش", ins("likesub", label="ما سيحدث للرسمة سيغيّر كل شيء"), cap=False)
# ---- the match ----
b("الاسبوع الثاني", K("street", lbl="الأسبوع الثاني", ly=0.3), in_=DIP, music_cut="hopeful")
b("كل مصر لا", K("tv", score="مصر × الجزائر — الجمعة 17 نوفمبر", lbl="", ly=0.3))
b("من يفز يصعد", AR("الفائز… إلى كأس العالم في إيطاليا", size=52), cap=False)
b("ومصر لم تصعد", AR("مصر لم تصعد منذ 1934", size=60), cap=False)
b("في الفسحة يتجادل", K("class", m=True, mex="thinking", board=["تعادل؟ هزيمة؟ ترجيح؟"], yex="smirk"))
b("وانت تعرف الجواب", K("class", yex="smirk", pose="crossArms"))
b("فتقول بثقة", K("class", pose="point", yex="determined", say="1–0 لمصر… برأس حسام حسن", sx=0.42, sy=0.48))
b("يضحك الجميع", K("class", laugh=True, yex="nervous", lbl="«العرّاف» 😂", ly=0.3, lc=GOLDC), sfx=[SFX("pop", 0.2, -12)])
b("الا محمودا", K("class", mex="determined", say="أنا أصدّقك", sx=0.62, sy=0.48))
b("ويوم الجمعة", K("watch", lbl="الجمعة 17 نوفمبر 1989", ly=0.14), in_=DIP, music_cut="tension")
b("الجيران كلهم", K("watch"))
b("وفي الدقائق الاولى", K("tv"), sfx=[SFX("riser", 0, -10)])
b("كرة عالية", K("tv", goal=True), sfx=[SFX("whoosh", 0.4, -10)])
b("هدف", K("watch", party=True), sfx=[SFX("cheer", 0, -6), SFX("impact", 0, -8)], music_cut="hopeful")
b("تنفجر شبرا", K("street"))
b("وجدك الصارم", K("watch", party=True, lbl="جدك… يرقص!", ly=0.14, lc=GOLDC))
b("وتمر بقية", K("tv", score="مصر 1 – 0 الجزائر"), sfx=[SFX("ding", 0.5, -8)])
b("ومحمود يهمس", K("watch", party=True, say="كيف عرفت؟", sx=0.4, sy=0.4))
b("فتبتسم ولا", K("watch", party=True, yex="smirk"))
b("وهذا كله حقيقي", AR("17 نوفمبر 1989 — استاد القاهرة: مصر 1–0", size=50), cap=False)
b("وصعدت الى كاس", AR("أول تأهل منذ 56 سنة", size=64), cap=False)
b("تلك الليلة لا", K("window", mex="determined"), in_=FADE, music_cut="calm")
b("وفي الصباح يريك", K("card", glow=True, lbl="أجمل ما رأيت", ly=0.12, lc=GOLDC), sfx=[SFX("shimmer", 0.2, -10)])
b("يقول ساريها", K("window", morning=True, mex="joy", say="سأريها لأبي… ربما يحبها", sx=0.6, sy=0.3))
b("وهنا ينقبض", FZ(big="…وهنا ينقبض قلبك", ex="worried"), music_cut="sad", sfx=[SFX("heartbeat", 0, -10)])
b("لانك تتذكر", K("fight", kid=True, tod="day", dpose="point", dex="angry", yex="sad", lbl="أنت صغيرًا… وأبوك", ly=0.14))
b("توقف الرسم", AR("«توقّف. الرسم لا يُطعم خبزًا»", coral=True, size=60), cap=False, sfx=[SFX("impact", 0.1, -10)])
b("الجملة نفسها", FZ(big="الجملة نفسها.", small="بالكلمات نفسها", ex="shocked"))
b("في المساء يضع", K("flat", night=True, gpose="stand", gex="neutral", mpose="holdFront", mex="happy", yex="worried"))
b("وينظر جدك", K("flat", night=True, gpose="crossArms", gex="angry", mex="nervous", yex="scared"), music_cut="tension")
b("وترى يده", K("flat", night=True, gpose="reach", gex="angry", mex="scared", yex="scared"), sfx=[SFX("heartbeat", 0, -8)])
b("انت تعرف ما", FZ(big="تستطيع أن تمنعه…", ex="determined"))
b("تستطيع ان تقف", K("flat", night=True, gpose="reach", gex="angry", pose="reach", yex="determined"))
b("لكنك تعرف الثمن", FZ(big="…لكنك تعرف الثمن", ex="scared"))
b("تغيير بهذا الحجم", K("bike", blank=True, at=0.0, lbl="الدراجة… صوته… يده على رأسك", ly=0.14, ls=42))
b("وربما يصير", AR("وربما… لا تولد أنت أصلًا", size=60), cap=False)
b("فتبقى جالسا", K("flat", night=True, gpose="reach", gex="angry", pose="sit", yex="cry"))
b("ويمزق جدك", K("flat", night=True, tear=True, gpose="reach", gex="angry", mex="shocked", yex="cry"), sfx=[SFX("hit", 0.5, -6), SFX("hit", 0.9, -6)])
b("ويقول بهدوء", K("flat", night=True, pieces=True, gpose="crossArms", gex="angry", say="الرسم لا يُطعم خبزًا", sx=0.74, sy=0.24, hot=True))
b("لا يبكي محمود", K("flat", night=True, pieces=True, gpose="crossArms", mpose="stand", mex="sad", yex="sad"))
b("ينتظر حتى يخرج", K("flat", night=True, gp=False, pieces=True, mpose="sad", mex="cry", yex="sad"))
b("وهذه هي اللحظة", K("flat", gp=False, night=True, pieces=True, mpose="sad", mex="cry", yex="shocked", lbl="…اللحظة التي بدأت بها الحكاية", ly=0.16, lc=GOLDC), sfx=[SFX("stinger", 0.1, -10)])
b("لم تغير الماضي", FZ(big="لم تغيّر الماضي…", small="ولن تغيّره", ex="sad"))
b("لكنك لاحظت", AR("التغيير الكبير يمحو… والكلمة الصغيرة لا", size=50), cap=False, music_cut="hopeful")
b("فتجمع القطع", K("tape"))
b("وتخرج من درج", K("tape"))
b("وتلصقها قطعة", K("card", torn=0.8, anim="tape", tape=True, glow=True), sfx=[SFX("shimmer", 2.0, -10)])
b("ثم تعطيها", K("proud", mex="sad", yex="smile"))
b("محمود انا فخور", K("proud", pose="explain", say="أنا فخور بك… أنت رسام حقيقي", sx=0.44, sy=0.3), sfx=[SFX("shimmer", 0.1, -12)])
b("يمسح دموعه", K("proud", mpose="cheer", mex="joy", yex="joy", card=False))
b("وتلك الليلة تغمض", K("sleep", swirl=True), in_=FADE)
b("وتفتحهما", K("wake"), sfx=[SFX("ding", 0.1, -8)])
b("سنة الفين", FZ(big="2026", ex="surprised"))
b("يداك كبيرتان", K("photo", you=True, yex="awe"))
b("لكن هل ضاع ابوك", FZ(big="هل ضاع أبوك من ذاكرتك؟", ex="scared"), sfx=[SFX("heartbeat", 0, -10)])
b("تحاول ان تتذكر يوم الدراجة", K("bike", lbl="…وجهه واضح. يضحك.", ly=0.14, lc=GOLDC), sfx=[SFX("shimmer", 0.2, -12)])
b("لم يضع شيء", FZ(big="لم يضِع شيء.", ex="joy"))
b("تخرج الى الصالة", K("tea", dex="sad", lbl="شاي… لاثنين", ly=0.14), in_=DIP, music_cut="calm")
b("يقول دون ان", K("tea", dex="sad", say="كلامك أمس… كان صحيحًا", sx=0.7, sy=0.3))
b("ثم يخرج من محفظته", K("tea", dex="neutral", yex="awe"))
b("يفتحها بحرص", K("card", torn=0, tape=True, old=True, glow=True), sfx=[SFX("shimmer", 0.2, -10)])
b("وحسام حسن ما", K("card", torn=0, tape=True, old=True, lbl="…ما زال في الهواء", ly=0.14, lc=GOLDC))
b("يقول في الصف", K("tea", card=True, dex="smile", say="كان معي زميل غريب…", sx=0.7, sy=0.24))
b("وفي يوم سيئ", K("tea", card=True, dex="sad", yex="cry", say="قال لي إنه فخور بي", sx=0.7, sy=0.24))
b("ثم انتقل من", K("tea", card=True, dex="sad", yex="cry"))
b("لم اصر رساما", K("tea", card=True, dex="sad", lbl="37 عامًا في محفظته", ly=0.14, lc=GOLDC))
b("ثم يرفع عينيه", K("tea", card=True, dex="smile", yex="cry"), music_cut="hopeful")
b("ويقول بصوت", K("tea", card=True, dex="smile", yex="awe"))
b("وانا فخور بك", K("tea", card=True, dex="smile", dpose="reach", yex="cry", say="…وأنا فخور بك", sx=0.7, sy=0.24), sfx=[SFX("shimmer", 0.2, -8)])
b("ثم يفتح درج", K("tea", pencil=True, dex="joy", yex="joy"))
b("ويقول وهو يبتسم", K("tea", pencil=True, dex="joy", say="هل تظن أني ما زلت أعرف؟", sx=0.7, sy=0.24))
b("ولاول مرة تجلسان", K("dawn", lbl="أبٌ وابنه… حتى الفجر", ly=0.14, lc=GOLDC))
# ---- reveal ----
b("والان تعرف لماذا", K("card", torn=0, tape=True, old=True, glow=True), music_cut="hopeful")
b("لانها لم تكن", AR("لم تكن رسمة… بل الدليل أن أحدًا رآه", size=54), cap=False, sfx=[SFX("impact", 0.1, -12)])
b("والكلمة التي", AR("37 عامًا… ليتعلّم كيف يقولها لابنه", size=54), cap=False)
# ---- what's real ----
b("والان ما الحقيقي", FZ(big="ما الحقيقي في هذه القصة؟", ex="thinking"), in_=DIP, music_cut="calm")
b("العودة بالزمن", AR("العودة بالزمن: خيال — وكل ما حولها حقيقي", size=50), cap=False)
b("مباراة السابع", K("tv", score="17/11/1989 — مصر 1–0 الجزائر"))
b("ونسيان ذكريات", K("fact", head="كم يتذكرون من سن الثالثة؟ (باور ولاركينا)", bars=[["5–7 سنوات", 0.62, "#9af09a"], ["8–9 سنوات", 0.38, "#ff8a7a"]], vals=["أكثر من 60%", "أقل من 40%"]))
b("وانتقال اسلوب", K("chain"))
b("بل وجدت مراجعة", K("fact", head="مراجعة علمية 2025", bars=[["كرّروها", 0.32, "#ff8a7a"], ["كسروها", 0.45, "#9af09a"]], vals=["17%", "24%"]))
b("وما نعيشه بين", AR("ذكريات 10–30 سنة… الأقوى في العمر كله", size=50), cap=False)
b("واغرب ما في", K("fact", head="جامعة إيموري: 20 سؤالًا عن العائلة", bars=[["يعرف قليلًا", 0.35, "#9aa0a8"], ["يعرف كثيرًا", 0.7, "#ffd23a"]], vals=["ثقة أقل", "ثقة أكبر"]))
b("فوجدا ان الاطفال", K("tea", pencil=True, dex="joy", yex="joy", lbl="أين نشأ أبوك؟ كيف التقى أمك؟", ly=0.14, ls=42))
b("بعبارة اخرى", AR("لا تحتاج آلة زمن لتعرف أباك طفلًا… يكفي أن تسأله", size=44), cap=False)
b("واذا استمتعت بهذه", ins("likesub", label="وشاركها مع أبيك ❤️"), cap=False)
b("وفي الحلقة القادمة", FZ(big="الحلقة القادمة…", small="أغرب مما تتخيل", ex="smirk"))
b("هل انت من شبرا", K("roof", tod="dusk", say="ما القصة التي لا تعرفها عن أبيك؟", sx=0.5, sy=0.22))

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
story = {"title": "ماذا لو عدت طفلًا… وصار أبوك زميلك في الفصل؟", "duration": DUR, "shots": shots, "music": music, "sfx": []}
json.dump(story, open(f"{PROJ}/story/shots.json", "w"), ensure_ascii=False, indent=1)
d = [s["end"] - s["start"] for s in shots]; d.sort()
print(len(shots), "shots; median", round(d[len(d) // 2], 2), "min", round(d[0], 2), "max", round(d[-1], 2))
print("music:", [(m["mood"], round(m["start"]), round(m["end"])) for m in music])

