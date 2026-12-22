"""Build story/shots.json for the last-human video (ep40) from a storyboard of anchor phrases -> templates."""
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
KY = lambda sc, **kw: ins("ky", sc=sc, **kw)
FZ = lambda **kw: ins("frz", sc="answer", **({"who": "YOU", "ex": "thinking"} | kw))
AR = lambda s, coral=False, size=54: bl(s, "archive", coral=coral, size=size)
DD = lambda sc, **kw: ins("dd", sc=sc, **kw)
GOLDC = "#ffd23a"; CORC = "#ff8a7a"; BLUEC = "#9fd0ff"
G = "JADDSALIM"
P6 = [G, "ABU", "UMM", "HAMAD", "YOU", "REEM"]; P5 = P6[1:]; P4 = ["ABU", "UMM", "YOU", "REEM"]; P3 = ["UMM", "YOU", "REEM"]; P2 = ["YOU", "REEM"]
S5 = [None, "ABU", "UMM", "HAMAD", "YOU", "REEM"]; S4 = [None, "ABU", "UMM", None, "YOU", "REEM"]
# ---- cold open (= thumbnail A): grandpa's empty chair ----
b("كرسي جدك", KY("table", seats=S5, hi=0, yex="shocked", n=5, lbl="كرسي جدك… فارغ!", ly=0.12, lc=GOLDC, ls=64), sfx=[SFX("hit", 0, -10)])
b("وامك تسالك", KY("table", seats=S5, hi=0, yex="scared", n=5, say="أيّ جد؟", sx=0.42, sy=0.3, ex={"UMM": "confused"}))
b("ماذا لو اختفى", dict(tpl="title", lines=["ماذا لو اختفى شخص من عائلتك…", "مع كل كذبة تقولها؟"]), cap=False, sfx=[SFX("shimmer", 0.2, -10)])
b("وفي اخر الحلقة", KY("photo", present=P5, n=5, yex="thinking", pose="think", lbl="لماذا اختفى جدك أولًا؟", ly=0.12, lc=GOLDC))
b("وفي هذه القصة", FZ(big="وفي القصة شيء حقيقي فعلًا…", small="في آخر الفيديو"))
b("والعلماء عدوا", AR("والعلماء عدّوا كذباتنا بالفعل…", size=56), cap=False)
b("والرقم اكبر", AR("والرقم أكبر مما تظن", coral=True, size=60), cap=False)
# ---- act 1: Friday breakfast in Muttrah ----
b("مسقط مطرح", KY("corniche", tod="day", y=False, yx=-1, lbl="مسقط — مطرح", ly=0.12, lc=GOLDC), sfx=[SFX("whoosh", 0, -14)], music_cut="calm")
b("البحر هادئ", KY("corniche", tod="day", yx=0.3, yex="smile", rex="joy"))
b("ورائحة خبز", KY("table", seats=P6, yex="smile", ex={G: "smile", "UMM": "smile", "REEM": "joy"}, lbl="خبز الرخال… وقهوة الجمعة", ly=0.12))
b("كل جمعة ياتي", KY("majlis", jadd=True, yex="joy", pose="sit", lbl="جدك سالم", ly=0.12, lc=GOLDC))
b("لكن كرسيه", KY("table", seats=S5, hi=0, yex="surprised", n=5), music_cut="tension")
b("تسال امك", KY("table", seats=S5, hi=0, yex="worried", n=5, say="أيّ جد يا حبيبي؟", sx=0.42, sy=0.3, ex={"UMM": "confused"}))
b("تضحك", KY("table", seats=S5, hi=0, yex="joy", n=5, ex={"UMM": "neutral"}))
b("ثم ترى وجهها", KY("table", seats=S5, hi=0, yex="shocked", n=5, ex={"UMM": "worried"}, lbl="إنها لا تمزح", ly=0.12, lc=CORC))
b("وعلى الجدار", KY("photo", present=P5, n=5, yex="shocked", lbl="كانوا ستة… والآن خمسة", ly=0.12, lc=GOLDC))
b("ثم يسالك ابوك", KY("table", seats=S5, yex="nervous", n=5, say="نمت مبكرًا البارحة؟", sx=0.3, sy=0.3))
b("وانت سهرت", KY("call", yex="joy", lbl="…حتى الفجر", ly=0.12, lc=BLUEC))
b("فتقول نعم", KY("table", seats=S5, yex="smirk", n=5, say="نعم", sx=0.72, sy=0.3))
b("وفي اللحظة نفسها", KY("table", seats=S4, spin=3, yex="shocked", n=4, lbl="!", ly=0.12, lc=CORC, ls=90), sfx=[SFX("impact", 0, -8)])
b("فنجانه ما زال", KY("table", seats=S4, spin=3, yex="scared", n=4))
b("ولا احد في البيت", KY("table", seats=S4, hi=3, yex="scared", n=4, lbl="لا أحد يتذكره… غيرك", ly=0.12, lc=CORC))
b("تنظر الى الصورة", KY("photo", present=P4, fade="HAMAD", n=4, yex="shocked"))
b("تصرخ اين حمد", KY("table", seats=S4, hi=3, yex="scared", n=4, say="أين حمد؟", sx=0.72, sy=0.3, hot=True))
b("فيسالك ابوك بهدوء", KY("table", seats=S4, hi=3, yex="shocked", n=4, say="مَن حمد؟", sx=0.28, sy=0.3, ex={"ABU": "confused"}))
b("وتفهم القاعدة", FZ(big="كل كذبة تقولها…", small="تمحو شخصًا من عائلتك", ex="scared"))
b("وهنا يبدا الرعب", FZ(big="فكم مرة تكذب في اليوم؟", small="", ex="worried"))
b("في سنة الف وتسعمئة", AR("بيلا ديباولو — 1996", size=58), cap=False, music_cut="calm")
b("من مشاركين", AR("سجّل المشاركون كل كذبة… أسبوعًا كاملًا", size=48), cap=False)
b("فكان طلاب", DD("fact", base=0.7, head="كم كذبة في اليوم؟", bars=[["طلاب الجامعة", 0.8, "#ff8a7a"], ["غيرهم", 0.4, "#9ab0d0"]], vals=["≈ 2", "≈ 1"]))
b("كذبة او اثنتان", KY("photo", present=P4, n=4, yex="worried", lbl="…وعائلتك أربعة فقط", ly=0.12, lc=CORC))
b("واذا اعجبتك", ins("likesub", label="فالعداد بدأ ينزل…"), cap=False)
b("وما زال السؤال", KY("table", seats=S4, hi=0, yex="thinking", n=4, lbl="لماذا اختفى جدك أولًا؟", ly=0.12, lc=GOLDC))
# ---- act 2: white lies everywhere ----
b("تقرر الا تتكلم", KY("sofa", tod="day", yex="determined", pose="crossArms", rex="neutral", n=4), music_cut="tension")
b("تغلق باب", KY("kitchen", lit=True, y=True, yx=0.3, yex="determined", pose="holdFront", lbl="لا كذب اليوم… ولا كلمة!", ly=0.12, lc=GOLDC))
b("لكن هاتفك يهتز", KY("chat", msgs=[["them", "حلوة؟", 0.4]], n=4))
b("وهي ليست حلوة", KY("chat", msgs=[["them", "حلوة؟", 0]], n=4, lbl="…ليست حلوة أبدًا", ly=0.12, lc=CORC))
b("تكتب نعم", KY("chat", msgs=[["them", "حلوة؟", 0], ["me", "نعم", 0.2]], strike=1, n=4))
b("وتكتب بدلا", KY("chat", msgs=[["them", "حلوة؟", 0], ["me", "نعم", 0], ["me", "جريئة!", 0.5]], strike=1, n=4))
b("تنظر الى الصورة على", KY("photo", present=P4, n=4, yex="happy", pose="relaxed", lbl="ما زالوا أربعة", ly=0.12, lc=GOLDC))
b("لكن امك تطبخ", KY("lunch", dad=True, yex="joy", n=4, lbl="مقبوس باللحم", ly=0.12, lc=GOLDC))
b("تاخذ اول لقمة", KY("lunch", dad=True, salt=True, yex="shocked", n=4, lbl="ملح!", ly=0.12, lc=CORC))
b("وامك تنظر اليك", KY("lunch", dad=True, salt=True, yex="nervous", n=4, say="حلو؟", sx=0.76, sy=0.3, mpose="holdFront"))
b("وقبل ان تفكر", KY("lunch", dad=True, yex="smile", n=4, say="لذيذ جدًا!", sx=0.26, sy=0.34, hot=True))
b("وتسقط ملعقة", KY("lunch", dad="gone", yex="shocked", n=3), sfx=[SFX("impact", 0, -8)])
b("لم تكن تريد", KY("lunch", dad="gone", yex="cry", pose="sad", n=3, lbl="كذبة بيضاء… فقط", ly=0.12))
b("وهذا ما وجدته", AR("أكثر كذباتنا صغيرة: للمجاملة… أو هربًا من الإحراج", size=44), cap=False, music_cut="calm")
b("وكان الطلاب يكذبون", DD("fact", base=0.7, head="الكذب في أحاديث طلاب الجامعة", bars=[["أحاديث فيها كذب", 0.33, "#ff8a7a"], ["بلا كذب", 0.67, "#9ab0d0"]], vals=["≈ 1/3", ""]))
b("ثلاثة في الصورة", KY("photo", present=P3, fade="ABU", n=3, yex="cry", pose="sad"))
b("وامك لا تسال", KY("table", seats=[None, None, "UMM", None, "YOU", "REEM"], yex="sad", n=3, lbl="ثلاثة صحون فقط", ly=0.12, lc=CORC))
b("فمن سيختفي بعده", KY("photo", present=P3, n=3, yex="scared", pose="handsOnHead", lbl="فمن التالي؟", ly=0.12, lc=CORC))
b("في العصر تاخذ", KY("corniche", tod="dusk", yex="worried", n=3, lbl="كورنيش مطرح", ly=0.12, lc=GOLDC), music_cut="hopeful")
b("السفن في الميناء", KY("corniche", tod="dusk", yx=0.3, yex="sad", rex="joy", n=3))
b("وتقول لك ريم", KY("corniche", tod="dusk", dates=True, yex="surprised", rex="smirk", n=3, say="أنا ما أكلت شيئًا!", sx=0.52, sy=0.36))
b("حتى ريم", KY("corniche", tod="dusk", dates=True, yex="smile", rex="smirk", n=3, lbl="حتى ريم… تكذب", ly=0.12, lc=GOLDC))
b("والعلماء يقولون", KY("peek", adult=True, at=1.2, lbl="تجربة كانغ لي", ly=0.12, lc=GOLDC))
b("كان اكثر اطفال", KY("peek", adult=True, at=0.4, lbl="نظروا خلسة… ثم أنكروا", ly=0.12, lc=CORC))
b("فالكذب يظهر", AR("الكذب يظهر مع نمو العقل…", size=56), cap=False)
b("حين يفهم الطفل", AR("حين يفهم الطفل أن غيره لا يعرف ما في رأسه", size=44), cap=False)
b("لكن كذبة ريم", KY("corniche", tod="dusk", yex="thinking", rex="smile", n=3, lbl="القاعدة عليك وحدك", ly=0.12))
b("وتذكر جدك", KY("photo", present=P3, n=3, yex="thinking", pose="think", lbl="فمن محا جدك؟", ly=0.12, lc=GOLDC))
# ---- act 3: the souk lie ----
b("في سوق مطرح", KY("souk", ak=False, yex="worried", n=3, lbl="سوق الظلام", ly=0.12, lc=GOLDC), music_cut="tension")
b("يوقفك جاركم", KY("souk", yex="nervous", aex="smile", apose="wave", n=3))
b("رائحة اللبان", KY("souk", yex="nervous", aex="smile", n=3, lbl="لبان… وبخور… وحلوى عمانية", ly=0.12, lc=GOLDC))
b("اين ابوك", KY("souk", yex="scared", aex="thinking", n=3, say="أين أبوك؟", sx=0.64, sy=0.3))
b("لا تستطيع ان تقول", KY("souk", yex="worried", aex="thinking", n=3, lbl="«اختفى بسببي»؟", ly=0.12, lc=CORC))
b("فتقول بسرعة", KY("souk", yex="smirk", aex="smile", n=3, say="مسافر… إلى صلالة", sx=0.36, sy=0.32, hot=True))
b("والغريب", KY("souk", yex="thinking", aex="smile", n=3, lbl="…خرجت سهلة هذه المرة", ly=0.12, lc=CORC))
b("وحين تعود", KY("kitchen", yex="shocked", n=2), sfx=[SFX("impact", 0, -8)])
b("وقدر امك", KY("kitchen", yex="cry", pose="sad", n=2, lbl="القدر… باردة", ly=0.12, lc=BLUEC))
b("لا احد في الصورة", KY("photo", present=P2, fade="UMM", n=2, yex="cry", pose="sad"), music_cut="sad")
b("تجلس في الصالة", KY("sofa", yex="sad", rpose="sit", rex="sleepy", n=2))
b("ثلاث كذبات", FZ(big="ثلاث كذبات في يوم واحد…", small="وأنت قررت ألا تكذب أبدًا", ex="sad"))
b("وان لم تكن مشتركا", ins("likesub", label="فأمامك أخطر لحظة في القصة…"), cap=False)
# ---- the science of the slippery slope ----
b("لماذا صارت الكذبة", FZ(big="لماذا صارت الكذبة أسهل؟", small="", ex="thinking"), music_cut="calm")
b("في سنة الفين وست", KY("jar", lbl="لندن — 2016", ly=0.12, lc=GOLDC))
b("ويخبروا شريكا", KY("jar", lbl="كلما كذبوا… ربحوا أكثر", ly=0.12, lc=GOLDC))
b("وراقبوا ادمغة", KY("brain", lvl=1, lbl="الرنين المغناطيسي", ly=0.12, lc=BLUEC))
b("في اول كذبة", KY("brain", lvl=1, lbl="جرس إنذار", ly=0.12, lc=CORC))
b("ومع تكرار", KY("brain", bars=True, lbl="الجرس يخفت… والكذبة تكبر", ly=0.12, lc=GOLDC))
b("كذبة صغيرة اليوم", AR("كذبة صغيرة اليوم… تسهّل كذبة أكبر غدًا", coral=True, size=48), cap=False)
b("وما زال امامك", KY("photo", present=P2, n=2, yex="worried", lbl="سرّ جدك… والشيء الحقيقي", ly=0.12, lc=GOLDC))
# ---- climax: the truth ----
b("في الليل تجلس", KY("sofa", yex="cry", rex="worried", rpose="sit", n=2), music_cut="sad")
b("وتسالك بصوت", KY("sofa", yex="cry", rex="worried", n=2, say="لماذا تبكي؟ هل أنت بخير؟", sx=0.6, sy=0.3))
b("وعبارة انا بخير", KY("sofa", yex="nervous", rex="worried", n=2, lbl="«أنا بخير»…", ly=0.12, lc=GOLDC))
b("كلمتان صغيرتان", KY("sofa", yex="sad", rex="sleepy", n=2))
b("كذبة واحدة وتختفي", KY("photo", present=P2, n=2, yex="scared", lbl="…وتختفي ريم", ly=0.12, lc=CORC))
b("تسكت طويلا", KY("sofa", yex="sad", rex="worried", n=2))
b("ثم تقول الحقيقة", KY("sofa", yex="cry", rex="surprised", n=2, say="لستُ بخير يا ريم", sx=0.4, sy=0.3))
b("وابو خالد", KY("sofa", yex="determined", rex="surprised", n=2, say="أبي ليس مسافرًا", sx=0.4, sy=0.3))
b("وفجاة يضيء", KY("kitchen", lit=True, mom=True, mex="surprised", yex="awe", n=3), sfx=[SFX("shimmer", 0, -10)], music_cut="hopeful")
b("وصوت امك", KY("kitchen", lit=True, mom=True, mex="confused", yex="joy", n=3, say="من أطفأ النار تحت القدر؟", sx=0.7, sy=0.3))
b("تركض اليها", KY("kitchen", lit=True, mom=True, mex="surprised", mpose="reach", yex="cry", pose="reach", yx=0.62, n=3))
b("وتفهم انت القاعدة", FZ(big="كل كذبة تعترف بها…", small="تعيد مَن محته", ex="joy"))
b("فتقول لامك", KY("lunch", dad="gone", yex="nervous", n=3, say="المقبوس كان مالحًا جدًا", sx=0.3, sy=0.32))
b("فيفتح الباب", KY("sofa", tod="day", dad=True, yex="joy", rex="joy", n=4, say="كنت أعرف!", sx=0.86, sy=0.26), sfx=[SFX("pop", 0.2, -10)])
b("شربت لترين", KY("sofa", tod="day", dad=True, yex="joy", rex="joy", n=4, lbl="لتران من الماء!", ly=0.12, lc=BLUEC))
b("ثم تنظر الى ابيك", KY("sofa", tod="day", dad=True, yex="nervous", rex="smile", n=4, say="ولم أنم مبكرًا…", sx=0.4, sy=0.3))
b("ويظهر حمد", KY("sofa", tod="day", dad=True, hamad=True, yex="joy", rex="joy", n=5), sfx=[SFX("shimmer", 0, -10)])
b("وريم تقفز", KY("sofa", tod="day", dad=True, hamad=True, yex="joy", rex="joy", rpose="cheer", n=5))
b("خمسة في الصورة", KY("photo", present=P5, back="HAMAD", n=5, yex="thinking", pose="think"))
b("فاي كذبة محته", FZ(big="فأي كذبة محت جدك؟", small="أنت لم تره اليوم أصلًا", ex="thinking"), music_cut="tension")
b("ثم تتذكر", KY("call", gp=True, yex="smile", lbl="مكالمة البارحة", ly=0.12, lc=BLUEC))
b("اتصل بك جدك", KY("call", gp=True, yex="smile", gex="smile", say="تعال اشرب معي القهوة", sx=0.74, sy=0.5))
b("وكنت تلعب", KY("call", gp=True, yex="smirk", gex="sad", say="أنا مشغول يا جدي… أذاكر", sx=0.36, sy=0.3))
b("هذه هي الكذبة", FZ(big="هذه هي الكذبة الأولى", small="قلتها قبل منتصف الليل…", ex="shocked"), sfx=[SFX("impact", 0, -8)])
# ---- the run to grandpa's house ----
b("تركض في حارة", KY("lane", tod="night", yex="determined", n=5, lbl="حارة مطرح القديمة", ly=0.12, lc=GOLDC))
b("تمر بالبيوت", KY("lane", tod="night", yex="cry", yx=0.6, n=5))
b("بيت جدك مفتوح", KY("majlis", yex="cry", pose="stand", n=5, lbl="المجلس… فارغ", ly=0.12, lc=BLUEC), music_cut="sad")
b("تجلس على الارض", KY("majlis", yex="cry", n=5))
b("لم اكن مشغولا", KY("majlis", yex="cry", n=5, say="لم أكن مشغولًا… كنت ألعب", sx=0.4, sy=0.3))
b("وكنت اظن", KY("majlis", yex="cry", n=5, lbl="…وكنت أظن أن عندي وقتًا كثيرًا", ly=0.12))
b("وتسمع خلفك", KY("majlis", jadd=True, yex="surprised", n=5), sfx=[SFX("pop", 0.2, -10)], music_cut="hopeful")
b("جدك يقف", KY("majlis", jadd=True, yex="cry", jex="smile", n=5))
b("يبتسم ويقول", KY("majlis", jadd=True, yex="joy", jex="smile", n=5, say="كنت أعرف يا ولدي… لكنك قلتها", sx=0.6, sy=0.24))
b("وفي بيتكم", KY("photo", present=P6, back=G, n=6, y=False, lbl="ستة… من جديد", ly=0.12, lc=GOLDC), sfx=[SFX("shimmer", 0, -10)])
b("وتشرب معه", KY("majlis", jadd=True, yex="joy", jex="joy", n=6, lbl="أطول قهوة في حياتك", ly=0.12, lc=GOLDC))
b("تحكي له كل", KY("majlis", jadd=True, yex="smile", pose="sit", jex="surprised", n=6))
b("فيضحك جدك", KY("majlis", jadd=True, yex="joy", jex="joy", n=6))
b("الكذبة الصغيرة مثل", KY("majlis", jadd=True, yex="smile", jex="smile", n=6, say="مثل حبة رمل في الحذاء", sx=0.62, sy=0.24))
b("ويحكي لك القصة", KY("cherry", kpose="holdFront", kex="nervous", lbl="القصة التي كان يحكيها لك", ly=0.12, lc=GOLDC), music_cut="calm")
b("عن الطفل جورج", KY("cherry", cut=True, kpose="holdFront", kex="nervous", lbl="جورج واشنطن… وشجرة الكرز", ly=0.12))
b("ثم قال لابيه", KY("cherry", cut=True, dad=True, kpose="explain", kex="sad", say="لا أستطيع أن أكذب", sx=0.4, sy=0.28))
# ---- what's real ----
b("والان ما الحقيقي", FZ(big="ما الحقيقي في هذه القصة؟", small="", ex="thinking"), sfx=[SFX("shimmer", 0, -10)])
b("قصة شجرة الكرز", KY("cherry", dad=True, kpose="explain", kex="smile", lbl="من أشهر دروس الصدق في أمريكا", ly=0.12, lc=GOLDC))
b("تحكى للاطفال", AR("تُحكى للأطفال منذ أكثر من 200 سنة", size=54), cap=False)
b("لكنها لم تظهر", KY("book", lbl="أول ظهور: 1806", ly=0.12, lc=GOLDC))
b("في الطبعة الخامسة", KY("book", lbl="الطبعة الخامسة — بعد موت واشنطن", ly=0.12))
b("ونسبها ويمز", KY("book", lbl="«سيدة عجوز»… بلا اسم", ly=0.12, lc=CORC))
b("ولا يوجد اي دليل", KY("book", stamp="لا دليل", lbl="", ly=0.12))
b("ويعدها موقع", AR("ماونت فيرنون: «أسطورة»", coral=True, size=60), cap=False)
b("اي ان واحدة", FZ(big="أشهر قصص الصدق…", small="قد تكون هي نفسها كذبة", ex="surprised"))
b("وهناك حقيقة", AR("دراسة على 1000 أمريكي — 2010", size=54), cap=False)
b("قال نحو ستين", DD("fact", base=0.7, head="في اليوم السابق…", bars=[["لم يكذبوا أبدًا", 0.6, "#9af09a"], ["كذبوا", 0.4, "#ff8a7a"]], vals=["≈ 60%", ""]))
b("بينما قال نحو خمسة", DD("fact", base=0.7, head="من قال نصف كل الكذبات؟", bars=[["5% من الناس", 0.5, "#ff8a7a"], ["الباقون", 0.5, "#9ab0d0"]], vals=["≈ النصف", "≈ النصف"]))
b("اي ان الصدق", AR("الصدق ليس مستحيلًا…", size=58), cap=False)
b("فالكذبة الصغيرة لا", KY("table", seats=P6, yex="joy", ex={G: "joy", "UMM": "smile", "REEM": "joy", "HAMAD": "smile", "ABU": "smile"}, n=6), music_cut="hopeful")
b("لكنها تبعدك", KY("photo", present=P6, n=6, yex="smile", pose="relaxed", lbl="…تبعدك عنهم قليلًا كل مرة", ly=0.12, lc=GOLDC))
b("اذا وصلت الى هنا", ins("likesub", label="حتى لا تفوتك قصة"), cap=False)
b("وفي الحلقة القادمة", FZ(big="قصة جديدة… أغرب مما تتخيل", small="الحلقة القادمة", ex="smile"))
b("والان سؤالي", FZ(big="هل أنت من مسقط؟", small="وكم كذبة قلت اليوم؟", ex="smile"))
b("اكتب لنا", KY("majlis", jadd=True, yex="joy", jex="joy", lbl="وشاركها مع شخص لا تريد أن تفقده ❤️", ly=0.12, lc=GOLDC))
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
                p2["cam"] = (SOFT if p2.get("kind") in ("ky", "dd") else VAR)[(k - 1) % 2]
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
story = {"title": "ماذا لو اختفى شخص من عائلتك… مع كل كذبة تقولها؟", "duration": DUR, "shots": shots, "music": music, "sfx": []}
json.dump(story, open(f"{PROJ}/story/shots.json", "w"), ensure_ascii=False, indent=1)
d = [s["end"] - s["start"] for s in shots]; d.sort()
print(len(shots), "shots; median", round(d[len(d) // 2], 2), "min", round(d[0], 2), "max", round(d[-1], 2))
print("music:", [(m["mood"], round(m["start"]), round(m["end"])) for m in music])

