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
b("ابنك يحملك بين ذراعيه", dict(tpl="title", lines=["ماذا لو انولدت من جديد في جسد حفيدك…", "بكل ذكرياتك؟"]), bars="scope", cap=False, sfx=[SFX("riser", 0, -12)])
b("ماذا لو انولدت من جديد", ins("reborn"), sfx=[SFX("shimmer", 0.3, -10)])
b("بكل ذكرياتك وفي اخر", bl("ماذا لو انولدت من جديد في جسد حفيدك… بكل ذكرياتك؟", "archive", size=52), cap=False, sfx=[SFX("stinger", 0.1, -10)])
b("هل ذكرياتك ملك لك", st("home", [C("YOUKID", 0.5, "stand", "thinking", 1, s=0.9)], cam=IN, labels=[L("في آخر الحلقة: هل ذكرياتك ملك لك؟", y=0.2, box=True, at=0.2)]))
b("بالامس كنت جدا", ins("sidibou", ppl=[["GRANDPA", 0.3, "smile", 1.3]], label="سيدي بوسعيد — تونس"))
b("تنام في بيتك بسيدي", st("bedroom", [C("GRANDPA", 0.5, "stand", "smile", 1, s=1.4)], cam=PUSH, labels=[L("78 عامًا", y=0.2, box=True)]))
b("واليوم تتذكر كل شيء", fc("YOUKID", "home", "surprised", side=0.0))
b("وانت لا تستطيع ان ترفع", st("home", [C("DAD", 0.45, "holdFront", "laugh", 1, s=1.45), C("YOUKID", 0.58, "stand", "surprised", -1, s=1.0)], cam=PUSH))
b("هذا خيال", bl("هذا خيال… لكن أطفالًا حقيقيين قالوا كلامًا يشبهه", "archive", coral=True, size=52), cap=False)
b("في عام الف وتسعمئه وسبعه وخمسين", sc("studio", [C("STEVENSON", 0.5, "explain", "smile", 1, s=1.6)], cam=PUSH, labels=[L("إيان ستيفنسون — جامعة فرجينيا 1957", y=0.18, box=True)]), in_=DIP, music_cut="calm")
b("وبعد سنوات بدا يجمع", ar(hero=True, heroC="STEVENSON", pose="explain", expr="thinking", n=40, cards=["الهند", "لبنان", "سريلانكا", "أمريكا"], cardsX=[0.15, 0.38, 0.62, 0.85], gap=0.6))
b("ونشر عن هذه الحالات", da(value="4 مجلدات", label="بدأت عام 1975", size=180))
b("ولاحظ الباحثون في قسمه", ins("agebar"))
b("ثم تخفت هذه الذكريات", ins("agebar", cam=IN))
b("لكن المنتقدين يقولون", da(value="ليست دليلًا", label="قصص تناقلتها العائلات سنين", size=150, color="coral"))
b("فكثير منها جمع", ar(hero=False, n=40, cards=["تناقلتها العائلات", "سنين قبل التوثيق", "بيئات تؤمن بالتقمص"], cardsX=[0.2, 0.5, 0.8], gap=0.8))
b("ولم يثبت العلم حتي اليوم", da(value="لا إثبات علمي", label="حتى اليوم", size=160, color="coral"))
b("والغريب ان اغلبنا لا يتذكر", st("bedroom", [C("YOUKID", 0.5, "stand", "smile", 1, s=1.0)], cam=PUSH, labels=[L("السنوات الثلاث الأولى؟", y=0.2, box=True)]))
b("ويسمي العلماء هذا", da(value="فقدان ذاكرة الطفولة", label="", size=120))
b("لكنك في قصتنا تتذكر", fc("YOUKID", "home", "smile", side=0.3, rimSide=1))
b("وفي الثالثه من عمرك تشد", ins("keydig"))
b("فيجد مفتاح الصندوق", ins("keydig", cam=IN), sfx=[SFX("shimmer", 0.4, -10)])
b("وتعرف اسماء جيران", ins("album", caps=["الجار حمّادي", "الحاجّة زينب", "الحلاق علي", "بائع الياسمين"], label="جيران رحلوا قبل أن تولد"))
b("وتكمل لجدتك اغنيه", st("home", [C("GRANNY", 0.4, "sit", "smile", 1, chair=True, s=1.4), C("YOUKID", 0.6, "stand", "smile", -1, s=1.0)], cam=PUSH, labels=[L("♪ أغنية العرس ♪", y=0.2, box=True, at=0.4)]))
b("فتصمت وتنظر اليك طويلا", fc("GRANNY", "home", "surprised", side=0.0))
b("وصارت العائله كلها", st("home", [C("DAD", 0.25, "stand", "surprised", 1, s=1.35), C("MOM", 0.4, "stand", "smile", 1, s=1.35), C("YOUKID", 0.55, "stand", "smile", -1, s=1.0), C("GRANNY", 0.72, "stand", "smile", -1, s=1.35)], cam=DRIFT))
b("وحين يختلف اعمامك", st("city", [C("DAD", 0.3, "talk", "worried", 1, s=1.4), C("ADAM", 0.55, "talk", "worried", -1, s=1.4), C("YOUKID", 0.75, "stand", "smile", -1, s=1.0)], so=dict(mood="day"), cam=PUSH, labels=[L("أرض قرب قرطاج", y=0.2, box=True)]))
b("فيذهبون", st("city", [C("DAD", 0.4, "walk", "surprised", 1, s=1.4), C("YOUKID", 0.55, "walk", "smile", 1, s=1.0)], so=dict(mood="day"), cam=DRIFT, labels=[L("جذع الشجرة… في المكان نفسه", y=0.2, box=True, at=0.8)]))
b("واذا اعجبتك القصه حتي الان", ins("likesub", label="أعجبتك القصة؟"), sfx=[SFX("pop", 0.3, -10)])
b("وهنا تبدا المشكله", bl("وهنا تبدأ المشكلة", "archive", coral=True), cap=False, music_cut="tension")
b("ابنك صار اباك", st("home", [C("DAD", 0.4, "talk", "worried", 1, s=1.5), C("YOUKID", 0.6, "stand", "sad", -1, s=1.0)], cam=PUSH, labels=[L("ابنك… صار أباك", y=0.2, box=True)]))
b("ويعاقبك حين تكسر", fc("YOUKID", "home", "surprised", side=0.0))
b("وانت تتذكر يوم علمته", ins("sidibou", ppl=[["GRANDPA", 0.55, "smile", 1.3], ["YOUKID", 0.7, "smile", 1.0]], label="كورنيش المرسى — قبل 40 عامًا"))
b("تريد ان تنصحه في عمله", st("home", [C("DAD", 0.4, "laugh", "laugh", 1, s=1.5), C("YOUKID", 0.6, "explain", "thinking", -1, s=1.0)], cam=DRIFT, labels=[L("«أنت طفل في الخامسة»", y=0.2, box=True, at=0.8)]))
b("وحين يزوركم صديقك العجوز", st("home", [C("OLDMAN", 0.35, "stand", "smile", 1, s=1.45), C("YOUKID", 0.6, "walk", "smile", -1, s=1.0)], cam=PUSH, labels=[L("50 عامًا من الشطرنج", y=0.2, box=True)]))
b("فيضحك الجميع من هذا", st("home", [C("OLDMAN", 0.3, "laugh", "laugh", 1, s=1.4), C("DAD", 0.5, "laugh", "laugh", 1, s=1.4), C("YOUKID", 0.68, "stand", "sad", -1, s=1.0)], cam=DRIFT))
b("ولا احد يفهم لماذا تبكي", fc("YOUKID", "home", "surprised", side=0.3, rimSide=1))
b("ثم تاتي المشكله الثانيه", bl("ثم تأتي المشكلة الثانية", "archive"), cap=False)
b("زوجتك صارت جدتك", st("home", [C("GRANNY", 0.42, "stand", "smile", 1, s=1.45), C("YOUKID", 0.58, "stand", "thinking", -1, s=1.0)], cam=PUSH, labels=[L("زوجتك… صارت جدتك", y=0.2, box=True)]))
b("وانت تريد ان تقول لها", fc("YOUKID", "home", "thinking", side=0.0))
b("وفي يوم تتجرا فتناديها", st("home", [C("GRANNY", 0.42, "stand", "surprised", 1, s=1.45), C("YOUKID", 0.58, "talk", "smile", -1, s=1.0)], cam=IN, labels=[L("اسم الدلع…", y=0.2, box=True, at=0.6)]))
b("فتشحب وتسالك بصوت", fc("GRANNY", "home", "surprised", side=0.3, rimSide=1), sfx=[SFX("impact", 0.2, -10)])
b("فتسكت لانك لا تريد", st("home", [C("GRANNY", 0.4, "stand", "surprised", 1, s=1.45), C("YOUKID", 0.6, "stand", "sad", -1, s=1.0)], cam=DRIFT, labels=[L("«من علّمك هذا؟»", y=0.2, box=True)]))
b("وفي ليله تبكي امام", st("bedroom", [C("GRANNY", 0.45, "sit", "sad", 1, chair=True, s=1.4)], so=dict(mood="night"), cam=PUSH, labels=[L("صورتك القديمة", y=0.2, box=True)]))
b("وانت تجلس بجانبها", st("bedroom", [C("GRANNY", 0.42, "sit", "sad", 1, chair=True, s=1.4), C("YOUKID", 0.6, "sit", "sad", -1, chair=True, s=1.0)], so=dict(mood="night"), cam=IN))
b("ثم تاتي المشكله الثالثه", bl("ثم تأتي المشكلة الثالثة… وهي أخطرها", "archive", coral=True), cap=False)
b("في السابعه تدخل المدرسه", st("classroom", [C("YOUKID", 0.5, "stand", "thinking", 1, s=1.0)], cam=PUSH, labels=[L("7 سنوات", y=0.2, box=True)]))
b("والعائله تحكي عن جدك", st("home", [C("DAD", 0.3, "sit", "smile", 1, chair=True, s=1.35), C("YOUKID", 0.5, "sit", "thinking", -1, chair=True, s=1.0), C("GRANNY", 0.7, "sit", "smile", -1, chair=True, s=1.35)], cam=DRIFT, labels=[L("«جدك كان…»", y=0.2, box=True)]))
b("لا تعود تعرف ايها", ar(hero=True, heroC="YOUKID", pose="think", expr="thinking", n=40, cards=["ذكرياتي؟", "حكاياتهم؟", "ذكرياتي؟", "حكاياتهم؟"], cardsX=[0.15, 0.38, 0.62, 0.85], gap=0.6))
b("فتبدا تكتب ما تتذكره", ins("notebook", head="ذكرياتي"))
b("فتجد فيه قصه كتبتها", fc("YOUKID", "bedroom", "surprised", side=0.0), sfx=[SFX("impact", 0.3, -10)])
b("وهذا ما درسته عالمه النفس", sc("clinic", [C("LOFTUS", 0.5, "explain", "smile", 1, s=1.6)], cam=PUSH, labels=[L("إليزابيث لوفتس", y=0.18, box=True)]), in_=DIP, music_cut="calm")
b("في عام الف وتسعمئه وخمسه وتسعين", da(value="1995", label="لوفتس وبيكرل", size=200))
b("اعطت المشاركين قصصا", ins("fourstories"))
b("فقال نحو ربعهم", ins("fourstories", cam=IN))
b("لكن الدراسه كانت صغيره", da(value="24 مشاركًا فقط", label="", size=150, color="coral"))
b("وفي عام الفين وثلاثه وعشرين", ins("bars2", bars=[["1995 (24)", 25, "#ffd27a"], ["2023 أيرلندا (123)", 35, "#ff8a6a"]], label="ذكرى زائفة"))
b("وما زال العلماء يختلفون", da(value="ذكرى كاملة؟", label="أم مجرد تخمين؟", size=150))
b("ففي عام الفين وخمسه عشر", sc("studio", [C("SHAW", 0.5, "explain", "smile", 1, s=1.6)], cam=PUSH, labels=[L("جوليا شو وستيفن بورتر — 2015", y=0.18, box=True)]))
b("دراسه قالت ان سبعين", ins("bars2", bars=[["2015", 70, "#ff6a6a"]], label="«تذكّروا» جريمة لم يرتكبوها"))
b("لكن فريقا اخر اعاد", ins("bars2", bars=[["2015", 70, "#ff6a6a"], ["إعادة التحليل 2018", 30, "#ffd27a"]], label="معايير أشد"))
b("وحتي هذا الرقم", da(value="30%", label="ليس صغيرًا", size=220, color="coral"))
b("وقبل ذلك بعقود", sc("studio", [C("BERNSTEIN", 0.38, "explain", "neutral", 1, s=1.55), C("VIRGINIA", 0.6, "sit", "neutral", -1, chair=True, s=1.5)], cam=PUSH, labels=[L("التنويم المغناطيسي — 1952", y=0.18, box=True)]), in_=DIP)
b("فتكلمت عن حياه سابقه", da(value="برايدي ميرفي", label="أيرلندا — القرن التاسع عشر", size=150))
b("وصارت القصه كتابا", fc("VIRGINIA", "studio", "smile", side=0.0))
b("لكن صحفيين بحثوا", ins("chicago"))
b("ويري كثير من الباحثين", ins("chicago", cam=IN, label="ذكريات طفولة منسية؟"))
b("ويسمون هذا الذاكره", da(value="الذاكرة الخفية", label="وبعضهم يرى النقد مبالغًا فيه", size=150))
b("والان الي المفاجاه", bl("المفاجأة: ماذا لو كانت ذاكرتك كاملة؟", "archive", size=54), cap=False, in_=DIP, music_cut="tension")
b("ربما تقول المشكله", fc("YOUKID", "classroom", "thinking", side=0.0))
b("في عام الفين وسته وصف", sc("clinic", [C("MCGAUGH", 0.38, "explain", "smile", 1, s=1.55), C("PRICE", 0.62, "stand", "smile", -1, s=1.55)], cam=PUSH, labels=[L("جامعة كاليفورنيا إرفاين — 2006", y=0.18, box=True)]))
b("تعطيها تاريخا من حياتها", ins("diary"))
b("وكانت قد راسلت", st("bedroom", [C("PRICE", 0.5, "sit", "sad", 1, chair=True, s=1.5)], cam=PUSH, labels=[L("طلبًا للمساعدة — 2000", y=0.2, box=True)]))
b("وكانت تكتب مذكرات", ins("diary", cam=IN))
b("ووصفت ذاكرتها", ar(hero=True, heroC="PRICE", pose="stand", expr="sad", n=40, cards=["لا تتوقف", "لا تتحكم بها", "متعبة جدًا"], cardsX=[0.2, 0.5, 0.8], gap=0.8))
b("وسميت حالتها", da(value="الذاكرة الذاتية الفائقة", label="", size=110))
b("لكن في عام الفين وثلاثه عشر", sc("clinic", [C("LOFTUS", 0.5, "explain", "thinking", 1, s=1.6)], cam=PUSH, labels=[L("2013 — 20 صاحب ذاكرة فائقة", y=0.18, box=True)]))
b("فوجدوا انهم يقعون", da(value="ذكريات زائفة", label="مثل غيرهم تقريبًا… بل أكثر في إحدى التجارب", size=140, color="coral"), sfx=[SFX("impact", 0.3, -10)])
b("حتي اقوي ذاكره عرفها", bl("حتى أقوى ذاكرة… يمكن أن تُكتب من جديد", "archive", coral=True, size=54), cap=False)
b("وهناك سبب لذلك", sc("studio", [C("NADER", 0.5, "explain", "smile", 1, s=1.6)], cam=PUSH, labels=[L("كريم نادر — جامعة نيويورك 2000", y=0.18, box=True)]))
b("وحين ذكروها بالصوت", ins("amygdala", cap="اللوزة"))
b("فضعف الخوف القديم", da(value="خوف أضعف", label="بعد التذكير + المادة", size=170))
b("اما الفئران التي لم", da(value="خوف كما هو", label="دون تذكير", size=170))
b("فالذكري حين نستدعيها", ins("clay"))
b("وكل مره تتذكر فيها", ins("clay", cam=IN))
b("اما الثمن غير المتوقع", bl("الثمن: كلما تذكرت حياتك القديمة… أعدت كتابتها", "archive", coral=True, size=50), cap=False, sfx=[SFX("impact", 0.2, -10)], music_cut="sad")
b("اعدت كتابتها قليلا", ins("clay", steps=["حياتك القديمة", "تتذكرها… فتلين", "تعود… مختلفة قليلًا"], label="كل تذكّر = إعادة كتابة"))
b("وكلما حكت عائلتك", ins("reborn", a="جدك الحقيقي", b="جدك في حكاياتهم"))
b("والان الي ما وعدتك به", bl("الجواب الموعود", "archive"), cap=False, in_=DIP, sfx=[SFX("stinger", 0.1, -10)], music_cut="hopeful")
b("هل ذكرياتك ملك لك", da(value="ليس تمامًا", label="", size=200))
b("فالذاكره ليست تسجيلا", ar(hero=False, n=40, cards=["ما حدث", "ما سمعناه", "ما نتمناه"], cardsX=[0.2, 0.5, 0.8], gap=0.8))
b("ولهذا يقول العلماء ان ثقتك", da(value="الثقة ≠ الصحة", label="", size=170))
b("لكن هذا ليس خبرا", fc("YOUKID", "home", "smile", side=0.0))
b("فالذاكره التي تتغير", ar(hero=True, heroC="YOUKID", pose="stand", expr="smile", n=40, cards=["نتعلم", "نُشفى", "نبدأ من جديد"], cardsX=[0.2, 0.5, 0.8], gap=0.8))
b("وفي عام الفين وثمانيه عشر جرب", sc("clinic", [C("BRUNET", 0.5, "explain", "smile", 1, s=1.6)], cam=PUSH, labels=[L("آلان برونيه — كندا 2018", y=0.18, box=True)]))
b("فكانوا يتذكرون الصدمه", da(value="60 مريضًا", label="تحسّن أكبر من الدواء الوهمي", size=170))
b("لكن تجارب اخري لم تجد", da(value="قيد البحث", label="تجارب أخرى لم تكرر النتيجة", size=160, color="coral"))
b("وفي اخر قصتنا تجلس", ins("sidibou", ppl=[["GRANNY", 0.32, "smile", 1.2], ["YOUKID", 0.44, "smile", 1.0]], sit=True, label="درج سيدي بوسعيد"))
b("لا تقول لها من انت", fc("YOUKID", "home", "smile", side=0.3, rimSide=1))
b("تغني لها الاغنيه القديمه", ins("sidibou", ppl=[["GRANNY", 0.32, "smile", 1.2], ["YOUKID", 0.44, "smile", 1.0]], sit=True, label="♪ … ♪", cam=IN))
b("فتبتسم وتكملها معك", fc("GRANNY", "home", "smile", side=0.0))
b("وتقرر ان تعيش هذه", ins("sidibou", ppl=[["YOUKID", 0.5, "smile", 1.0]], night=True))
b("حتي لو لم تعد متاكدا", da(value="حكاية جميلة", label="حتى لو لم تحدث كما تتذكرها", size=170))
b("واذا استمتعت بهذه القصه", ins("likesub", label="إعجاب + اشتراك + شاركها مع جدك أو جدتك"), sfx=[SFX("pop", 0.3, -10)])
b("وفي الحلقه القادمه", bl("ماذا لو فهمت كل ما تقوله الحيوانات؟", "archive", str2="الحلقة القادمة", at2=0.8, size=54), cap=False, sfx=[SFX("riser", 0, -12)])
b("والان سؤال الحلقه", dict(tpl="endscreen", q="لو خُيّرت: تولد من جديد بكل ذكرياتك… حتى لو صار أحبتك لا يعرفونك؟", cast=["YOUKID", "GRANNY", "DAD", "STEVENSON", "LOFTUS", "PRICE"]), in_=FADE, cap=False)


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
story = {"title": "ماذا لو انولدت من جديد في جسد حفيدك… بكل ذكرياتك؟", "duration": DUR, "shots": shots, "music": music, "sfx": []}
json.dump(story, open(f"{PROJ}/story/shots.json", "w"), ensure_ascii=False, indent=1)
d = [s["end"] - s["start"] for s in shots]; d.sort()
print(len(shots), "shots; median", round(d[len(d) // 2], 2), "min", round(d[0], 2), "max", round(d[-1], 2))
print("music:", [(m["mood"], round(m["start"]), round(m["end"])) for m in music])
