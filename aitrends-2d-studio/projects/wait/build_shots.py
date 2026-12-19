"""Build story/shots.json for the no-postponing video (ep38) from a storyboard of anchor phrases -> templates."""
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
K = lambda sc, **kw: ins("wt", sc=sc, **kw)
FZ = lambda **kw: ins("frz", sc="answer", **({"who": "YOU", "ex": "thinking"} | kw))
AR = lambda s, coral=False, size=54: bl(s, "archive", coral=coral, size=size)
DAY = lambda big, small=None: FZ(big=big, small=small or "", who="YOU", ex="determined")
GOLDC = "#ffd23a"; CORC = "#ff8a7a"
# ---- cold open: marshmallow plate with Lana (same scene as thumbnail A) ----
b("ثلاث دقائق فقط", K("plate", m="tempt", tm="3:00", lbl="ثلاث دقائق فقط…", ly=0.34), sfx=[SFX("tick", 0, -10)])
b("وانت لا تستطيع", K("plate", m="tempt", tm="2:59", hot=True, yex="nervous"), sfx=[SFX("heartbeat", 0, -12)])
b("ماذا لو لم تستطع", dict(tpl="title", lines=["ماذا لو لم تستطع أن تؤجل أي شيء…", "ولو دقيقة؟"]), cap=False, sfx=[SFX("shimmer", 0.2, -10)])
b("وفي اخر الحلقة", K("plate", m="tempt", tm="2:58", lbl="لماذا كانت ثلاث دقائق… أصعب امتحان في حياتك؟", ly=0.36, ls=40))
b("وفي هذه القصة", FZ(big="وفي القصة شيء حقيقي فعلًا…", small="في آخر الفيديو"))
b("لكن العلم يقول", AR("80–95% من طلاب الجامعات… يؤجلون"), cap=False)
b("ونحو نصفهم", AR("ونحو نصفهم… دائمًا", size=60), cap=False)
b("وانت كنت ملكهم", K("bed", mode="alarm", lbl="وأنت… كنت ملكهم 👑", ly=0.16), music_cut="calm")
# ---- morning ----
b("عمان جبل اللويبدة", K("bed", mode="alarm", clock="7:00", lbl="عمّان — جبل اللويبدة", ly=0.16), in_=DIP)
b("عندك بحث في", K("desk", clock="", yex="sleepy", pose="sad", lbl="بحث متأخر أسبوعين", ly=0.16, lc=CORC))
b("ودين لصديقك زيد", K("zaid", zex="crossArms", zpose="crossArms", yex="nervous", pose="stand", name="زيد — 20 دينارًا منذ 3 أشهر"))
b("وغرفة لم ترتب", K("drawer", lbl="غرفة لم تُرتَّب منذ الشتاء", ly=0.16))
b("وفي درج مكتبك", K("drawer", open=True, lbl="هدية لعيد ميلاد أمك", ly=0.16, lc=GOLDC), sfx=[SFX("shimmer", 0.3, -12)])
b("يرن المنبه", K("bed", mode="alarm", clock="7:00"), sfx=[SFX("ding", 0.1, -8)])
b("لكن يدك لا تضغط", K("bed", mode="hand"), sfx=[SFX("hit", 0.6, -12)])
b("جسمك يقوم وحده", K("desk", yex="surprised"), in_=WHIP, music_cut="hopeful")
b("تقول لنفسك ساكمل", K("desk", yex="confused", say="سأكمل بعد الفطور!", sx=0.3))
b("كل فكرة لاحقا", FZ(big="«لاحقًا» ← «الآن»", small="", ex="surprised"), sfx=[SFX("whoosh", 0, -12)])
b("في التاسعة البحث", K("desk", clock="9:00", done=True, yex="joy", pose="cheer"), sfx=[SFX("ding", 0.2, -10)])
b("في العاشرة الغرفة", K("tidy", lbl="10:00", ly=0.12, lc=GOLDC), sfx=[SFX("shimmer", 0.2, -12)])
b("في الحادية عشرة", K("zaid", money=True, lbl="11:00", ly=0.12, lc=GOLDC))
b("يحدق فيك زيد", K("zaid", money=True, zex="shocked", say="من أنت؟ وأين صاحبي؟", sx=0.66))
b("وامك حين ترى", K("tidy", mom=True, yex="happy"))
b("اسبوع واحد", K("campus", sign="الجامعة الأردنية", lbl="أسبوع واحد… وصرت حديث الكلية", ly=0.2), in_=DIP)
b("تحضر كل محاضرة", K("campus", yex="joy", pose="cheer"))
b("وتركض في شارع", K("run", sign="شارع الرينبو"))
b("واختك الصغيرة لانا", K("lana", cape=True, lbl="لانا — 6 سنوات", ly=0.16, lc=GOLDC))
# ---- why we postpone ----
b("لكن لماذا", FZ(big="لكن لماذا نؤجّل أصلًا؟", ex="thinking"), music_cut="calm")
b("الغريب ان العلماء", AR("ليس كسلًا فقط… بل هروب من شعور"), cap=False)
b("مهمة مملة", K("scale", a="راحة الآن", b="ثمن لاحقًا", tilt=-0.25))
b("وفي دراسة تابعت", AR("السويد: أكثر من 3,000 طالب — 9 أشهر"), cap=False)
b("ارتبط التاجيل بعد", FZ(big="قلق أكثر · نوم أسوأ · وحدة أكبر", small="ارتباط… لا سببية", who=None))
b("فانت الان شفيت", K("lana", cape=True, yex="joy", pose="cheer"))
b("او هكذا ظننت", FZ(big="أو هكذا ظننت…", ex="worried"), sfx=[SFX("stinger", 0.1, -10)], music_cut="tension")
# ---- day 8 ----
b("اليوم الثامن", DAY("اليوم الثامن"), in_=DIP, sfx=[SFX("whoosh", 0, -12)])
b("تركب سيارة ابيك", K("light", col="green", yex="smile", sign="شارع الملكة رانيا"))
b("تتحول الاشارة", K("light", col="red", sign="شارع الملكة رانيا"), sfx=[SFX("hit", 0.2, -12)])
b("وجسمك لا يحتمل", K("light", col="red", yex="shocked", pose="handsOnHead"))
b("يدك تفتح الباب", K("light", col="red", walk=True, horn=True), sfx=[SFX("impact", 0.3, -14)])
b("في الكافتيريا", K("tea", sign="الكافتيريا", yex="smile", say="شاي لو سمحت!", sx=0.3))
b("فتشربه قبل ان", K("tea", pale=True, yex="confused", lbl="ماء ساخن… بلون باهت", ly=0.16))
b("وفي الليل المشكلة", K("bed", mode="night", night=True), in_=FADE)
b("تغسل صحنا", K("chores", clock="2:40"))
b("والبالغ يحتاج", K("sleep", n=3))
b("لكن هذه كانت", FZ(big="…كانت الدرجة الأولى فقط", ex="worried"), sfx=[SFX("stinger", 0.1, -10)])
# ---- week 3: money ----
b("الاسبوع الثالث", DAY("الأسبوع الثالث"), in_=DIP, sfx=[SFX("whoosh", 0, -12)])
b("ينزل راتبك", K("money", bal=300), sfx=[SFX("ding", 0.2, -10)])
b("كنت تريد ان", K("money", bal=300, goal="🎯 حاسوب جديد"))
b("لكن الادخار", FZ(big="لكن الادخار… تأجيل أيضًا", ex="shocked"))
b("في ساعة واحدة", K("money", bal=300, to=0, items=["حذاء", "سماعة", "عشاء في جبل عمّان"]), sfx=[SFX("counter", 0.2, -12)])
b("وهذا له اسم", AR("«خصم المستقبل»", size=72), cap=False)
b("عقل الانسان يفضل", K("scale", a="صغيرة الآن", b="أكبر بعد قليل", tilt=-0.3))
b("والجزء الذي يكبح", K("brain"))
b("وانت صار فراملك", K("brain", cut=True), sfx=[SFX("hit", 0.2, -12)])
# ---- Zaid ----
b("ثم ياتي ما هو", FZ(big="ثم يأتي ما هو أسوأ من المال…", ex="worried"), music_cut="tension")
b("يرسل لك زيد", K("chat", lines=["زيد:", "يا «بطل» 😂"]), sfx=[SFX("ding", 0.2, -10)])
b("فتشعر بالغضب", K("face", yex="angry"))
b("في الايام العادية", K("face", yex="thinking", pose="crossArms", lbl="كنت ستنتظر ساعة… حتى تهدأ", ly=0.16))
b("لكن الساعة تاجيل", FZ(big="لكن الساعة… تأجيل", ex="angry"))
b("فتخرج من اصابعك", K("chat", lines=["أنت:", "▇▇▇▇ ▇▇▇", "▇▇▇▇▇ ▇▇"], typing=True), sfx=[SFX("tick", 0, -12)])
b("ترى علامتي القراءة", K("chat", lines=["أنت:", "▇▇▇▇ ▇▇▇", "▇▇▇▇▇ ▇▇"], ticks="blue"), sfx=[SFX("pop", 0.3, -10)])
b("ثم لا شيء", K("face", yex="worried", pose="phone", lbl="لا ذلك اليوم… ولا الذي بعده", ly=0.16))
b("وهنا تفهم شيئا", K("roof", yex="thinking"))
b("بعض التاجيل ليس", AR("بعض التأجيل… هو المسافة بين الغضب والكلمة", size=48), cap=False)
b("واذا كنت تعيش", ins("likesub", label="…لأن ما سيحدث لأمك سيغيّر كل شيء"), cap=False)
# ---- month 2: Dead Sea ----
b("الشهر الثاني", DAY("الشهر الثاني"), in_=DIP, music_cut="hopeful", sfx=[SFX("whoosh", 0, -12)])
b("العائلة كلها تنتظر", K("calendar"))
b("لانا ترسم البحر", K("calendar", lbl="لانا ترسم البحر كل ليلة", ly=0.12))
b("لكنك يوم الثلاثاء", FZ(big="لكنك يوم الثلاثاء… لا تحتمل", ex="nervous"), music_cut="sad")
b("تاخذ الباص وحدك", K("bus", sign="إلى البحر الميت"))
b("وتطفو على الماء", K("deadsea", empty=True))
b("والغريب انك لا", K("deadsea", yex="sad", lbl="والغريب… أنك لا تفرح", ly=0.2))
b("الماء كما تخيلته", K("deadsea", yex="thinking"))
b("ويقول العلم ان", AR("هولندا: أكثر من 1,500 شخص"), cap=False)
b("كان المسافرون اسعد", K("study"))
b("اما بعد العودة", K("study", bars=[["قبل الرحلة", 0.85, "#ffd23a"], ["بعد العودة", 0.55, "#9aa0a8"]], head="بعد العودة… اختفى الفرق تقريبًا"))
b("نصف متعة الاشياء", AR("نصف متعة الأشياء… في انتظارها", size=60), cap=False)
b("وانت لم تعد", K("roof", yex="sad"))
b("تعود في المساء", K("lanadoor", lex="sad"), in_=FADE)
b("تقول رحت بدوني", K("lanadoor", lex="cry", say="رحت بدوني؟", sx=0.6, hot=True))
b("ولا تجد جوابا", K("lanadoor", lex="sad", yex="sad", pose="sad"))
# ---- mom's gift ----
b("لكن الثمن الحقيقي", FZ(big="الثمن الحقيقي… في الدرج", ex="scared"), music_cut="tension", sfx=[SFX("stinger", 0.1, -10)])
b("قبل عيد ميلاد", K("drawer", night=True, you=True, yex="worried", lbl="قبل عيد ميلاد أمك بيومين", ly=0.16))
b("وتعرف ما سيحدث", K("drawer", night=True, you=True, open=True, yex="scared", pose="handsOnHead"))
b("رجلاك تمشيان الى", K("kitchen", m="walk"))
b("في يوم عادي", K("kitchen", m="stand", lbl="يوم عادي… بين الصحون ورائحة البصل", ly=0.16))
b("العقد الذي جمعت", K("kitchen", m="open", mex="surprised"))
b("تبتسم لك لكنك", K("kitchen", m="smile", lbl="ما سرقته منها: المفاجأة", ly=0.16, lc=CORC))
b("وفي يوم العيد", FZ(big="يوم العيد… لا يبقى شيء يُفتح", ex="sad"))
b("تلك الليلة تجلس", K("roof", yex="sad"), music_cut="sad", in_=FADE)
b("كنت اظن ان", K("roof", yex="thinking", say="الانتظار… نصف السعادة", sx=0.4))
# ---- Lana's marshmallow game ----
b("وفي الصباح تاتي", K("lana", lpose="explain", lex="happy", lbl="خبر غريب من الروضة", ly=0.16), music_cut="calm", in_=DIP)
b("المعلمة ستجري لهم", K("plate", m="tempt", yex="thinking", lex="happy"))
b("وهذه لعبة حقيقية", FZ(big="وهذه لعبة حقيقية فعلًا!", ex="surprised"), sfx=[SFX("impact", 0.1, -12)])
b("في اواخر الستينات", K("lab", year=True, name="والتر ميشيل — ستانفورد", lbl="أواخر الستينات", ly=0.14))
b("وفي متابعة صغيرة", K("lab", year=True, two=True, kex="happy", lbl="متابعة صغيرة: درجات أعلى؟", ly=0.14))
b("لكن القصة لم", FZ(big="لكن القصة لم تنتهِ هناك…", ex="thinking"))
b("في عام الفين وثمانية", AR("2018: نحو 900 طفل… الأثر نصف ما قيل"), cap=False)
b("وكان اغلبه يعود", AR("وأغلبه: ظروف العائلة وقدرات الطفل المبكرة", size=48), cap=False)
b("والمفاجاة الاكبر", K("lab", crayons=True, res=True, name="جامعة روتشستر — 2012", lbl="المفاجأة الأكبر", ly=0.14, lc=GOLDC), sfx=[SFX("riser", 0, -12)])
b("قبل الاختبار وعد", K("lab", crayons=True, res=True, kex="happy"))
b("فوفوا بالوعد لنصفهم", K("lab", crayons=True, broken=True, res=True, kex="sad"))
b("الاطفال الذين راوا", K("trust"))
b("الصبر لم يكن", AR("الصبر لم يكن قوة إرادة فقط… كان ثقة", size=52), cap=False)
b("ولانا تنظر اليك", K("plate", m="tempt", lpose="sit", lex="worried", say="هل ستأتي القطعة الثانية فعلًا؟", sx=0.7, sy=0.36))
b("وانت الرجل الذي", K("plate", m="tempt", yex="sad", pose="sad"))
b("ثم تخطر لك", FZ(big="ثم تخطر لك فكرة…", ex="surprised"), music_cut="hopeful", sfx=[SFX("ding", 0.1, -10)])
b("انت لا تستطيع ان", AR("لا تستطيع أن تؤجّل… لكنك تستطيع أن تَعِد", size=50), cap=False)
b("تقول لها سنتدرب", K("plate", m="tempt", yex="determined", pose="explain", say="أعدك: قطعتان… لكِ ولي", sx=0.3, sy=0.36))
b("تضع قطعة مارشميلو", K("plate", m="tempt", tm="3:00"), sfx=[SFX("tick", 0, -10)])
b("الدقيقة الاولى", K("plate", m="tempt", tm="2:30", hot=True, yex="nervous", lbl="الدقيقة الأولى", ly=0.34), sfx=[SFX("heartbeat", 0, -10)])
b("لكن ميشيل لاحظ", K("lab", year=True, kpose="crossArms", kex="sleepy", res=False, lbl="غطّوا عيونهم… وغنّوا… ولعبوا", ly=0.14))
b("فتغني مع لانا", K("plate", m="sing", tm="1:40"))
b("وتغمضان اعينكما", K("plate", m="sing", tm="1:20", eyes=True))
b("الدقيقة الثانية", K("plate", m="sing", tm="1:00", lbl="الدقيقة الثانية", ly=0.34, lex="joy"))
b("الدقيقة الثالثة", K("plate", m="tempt", tm="0:00", ring=True, lbl="الدقيقة الثالثة", ly=0.34), sfx=[SFX("ding", 0.1, -6)])
b("والقطعتان ما زالتا", K("plate", m="win", tm="0:00"), sfx=[SFX("cheer", 0.2, -12)], music_cut="hopeful")
b("تفتح عينيك ولا", K("plate", m="win", yex="awe", lbl="أول انتظار تنجح فيه منذ شهرين", ly=0.34))
b("وتفي بوعدك", K("plate", m="win", two=True, lbl="قطعتان للانا… وقطعتان لك", ly=0.34, lc=GOLDC), sfx=[SFX("shimmer", 0.2, -10)])
b("وفي اليوم التالي", K("lana", lpose="cheer", lex="joy", say="انتظرت كل الوقت!", sx=0.62))
b("وتلك الليلة تكتب", K("chat", lines=["إلى زيد:", "▇▇▇▇▇▇ ▇▇▇▇"], typing=True), in_=FADE, music_cut="calm")
b("تكتبها ثم تغمض", K("face", yex="sleepy", pose="phone", lbl="♪ دقيقة كاملة…", ly=0.16))
b("ثم تمسحها", K("chat", lines=["إلى زيد:", "▇▇▇▇▇▇ ▇▇▇▇"], erase=True))
b("وتكتب كلمتين", K("chat", lines=["إلى زيد:", "سامحني يا صاحبي"], ticks="blue"), sfx=[SFX("pop", 0.3, -10)])
# ---- reveal ----
b("والان تعرف لماذا", K("plate", m="win", two=True), music_cut="hopeful")
b("لانها لم تكن", AR("لم تكن امتحانًا للصبر… بل للوعد", size=58), cap=False, sfx=[SFX("impact", 0.1, -12)])
b("الانتظار ليس كسلا", AR("الانتظار ثقة… بأن ما تنتظره سيأتي", size=54), cap=False)
# ---- what's real ----
b("والان ما الحقيقي", FZ(big="ما الحقيقي في هذه القصة؟", ex="thinking"), in_=DIP, music_cut="calm")
b("القدرة التي تمنعك", AR("القدرة: خيال — وكل ما حولها حقيقي", size=52), cap=False)
b("اغلب طلاب الجامعات", K("scale", a="راحة الآن", b="ثمن لاحقًا", tilt=-0.25, lbl="80–95% من الطلاب يؤجلون", ly=0.16))
b("واختبار المارشميلو", K("lab", year=True, lbl="ميشيل + إعادة 2018", ly=0.14))
b("وتجربة روتشستر", K("trust"))
b("والمسافرون في الدراسة", K("study"))
b("بعبارة اخرى", AR("التأجيل الدائم يسرق حياتك… والعجلة الدائمة تسرق فرحها", size=44), cap=False)
b("واذا استمتعت بهذه", ins("likesub", label="لا تنسَ الجرس 🔔"), cap=False)
b("وفي الحلقة القادمة", FZ(big="الحلقة القادمة…", small="أغرب مما تتخيل", ex="smirk"))
b("هل انت من عمان", K("roof", yex="smile", say="ما الشيء الذي تتمنى لو انتظرت قبله؟", sx=0.5, sy=0.2))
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
story = {"title": "ماذا لو لم تستطع أن تؤجل أي شيء… ولو دقيقة؟", "duration": DUR, "shots": shots, "music": music, "sfx": []}
json.dump(story, open(f"{PROJ}/story/shots.json", "w"), ensure_ascii=False, indent=1)
d = [s["end"] - s["start"] for s in shots]; d.sort()
print(len(shots), "shots; median", round(d[len(d) // 2], 2), "min", round(d[0], 2), "max", round(d[-1], 2))
print("music:", [(m["mood"], round(m["start"]), round(m["end"])) for m in music])
