"""Build story/shots.json for the sleep-learning video from a storyboard of anchor phrases -> templates."""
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
K = lambda sc, **kw: ins("wtr", sc=sc, **kw)
Y = lambda big, p, small=None, **kw: ins("wtr", sc="year", big=big, yr=p, small=small, **kw)
FZ = lambda **kw: ins("frz", sc="answer", **({"who": "YOU", "ex": "thinking"} | kw))
AR = lambda s, coral=False, size=54: bl(s, "archive", coral=coral, size=size)
GOLDC = "#ffd23a"; CORC = "#ff8a7a"
# ---- cold open: roof, year 10 (same scene as thumbnail A) ----
b("بعد عشر سنوات ستقف", K("cup", others=True, chair=True, lbl="بعد 10 سنوات…", ly=0.12), sfx=[SFX("riser", 0, -12)])
b("وفي يدك كاس ماء", K("cup", others=True, chair=True, lbl="ماء عذب… صنعته من البحر!", ly=0.12, lc=GOLDC), sfx=[SFX("shimmer", 0.2, -10)])
b("ماذا لو توقفت محطات", dict(tpl="title", lines=["ماذا لو توقفت محطات التحلية في الخليج…", "لمدة 10 سنوات؟"]), cap=False, sfx=[SFX("shimmer", 0.2, -10)])
b("وستعرف ان السؤال", K("cup", others=True, chair=True, lbl="ليس: أين تجد الماء؟", ly=0.12))
b("بل مع من تشربه", FZ(big="بل: مع من تشربه؟", small=""), sfx=[SFX("impact", 0.1, -12)])
b("وفي اخر الحلقة ستعرف", K("salon", you=False, lbl="لماذا كانت تنكة صدئة… أغلى من كل ذهب الكويت؟", ly=0.1, ls=40))
b("وفي هذه القصة شيء", FZ(big="وفي القصة شيء حقيقي فعلًا…", small="في آخر الفيديو"))
b("لكن العلم يقول", AR("90% من ماء الشرب في الكويت… من البحر"), cap=False)
b("من البحر المالح نفسه", K("plant", plantName="محطة تحلية", lbl="من البحر المالح نفسه", ly=0.14), in_=DIP, music_cut="calm")
b("وفي قطر يكاد", K("plant", plantName="محطة تحلية", lbl="قطر: قرابة كل ماء الشرب", ly=0.14))
b("محطات ضخمة على الشاطئ", K("plant", plantName="محطة تحلية"))
b("وانت لم تفكر فيها", K("tap", st="flow", yex="neutral"))
# ---- day 1 ----
b("اليوم الاول", Y("اليوم الأول", 0.0, "أغسطس — الجابرية"), in_=DIP, music_cut="tension", sfx=[SFX("whoosh", 0, -12)])
b("الحرارة في الخارج", K("tap", st="flow", lbl="48° في الخارج", ly=0.14, lc=CORC))
b("تفتح الحنفية لتغسل", K("tap", st="cough", yex="surprised"), sfx=[SFX("hit", 0.6, -12)])
b("ثم تنزل قطرات بنية", K("tap", st="cough", yex="shocked", pose="handsOnHead"))
b("في الصالة جدك بو ناصر", K("salon", name="بو ناصر — 86 سنة"), in_=FADE)
b("لم ترها من قبل", K("salon", ysay="من أين جئت بهذه؟"))
b("فيبتسم ويمسح عليها", K("salon", say="ستعرفها حين تعطش"))
b("في الاخبار المذيعة", K("salon", tv=True, yex="worried"))
b("المد الاحمر طحالب", K("plant", red=True, plantName="محطة تحلية", lbl="المدّ الأحمر: طحالب دقيقة", ly=0.14))
b("تسد مداخل المحطات", K("plant", red=True, plantName="محطة تحلية", lbl="تسدّ الفلاتر… فتتوقف", ly=0.14))
b("وهذا حدث فعلا", FZ(big="2008: مدّ أحمر أوقف محطات", small="في عُمان والإمارات"))
b("واحداها بقيت مغلقة", FZ(big="55 يومًا", small="محطة واحدة بقيت مغلقة"), sfx=[SFX("impact", 0.2, -12)])
b("لكن مدكم انتم", AR("لكن مدّكم أنتم… لن ينتهي بعد 55 يومًا", coral=True), cap=False)
b("في المطبخ عندك ست", K("tap", L=30, lbl="6 قنانٍ = 30 لترًا", ly=0.14))
b("تقول لنفسك تكفي", K("tap", L=30, say="تكفي أسبوعًا!", yex="smile"))
b("وجدك ينظر اليك", K("salon", L=30, gex="worried", yex="smile"))
# ---- day 2 ----
b("اليوم الثاني", Y("اليوم الثاني", 0.0005, L=27), in_=DIP)
b("تذهب الى الجمعية", K("coop", L=27))
b("رجل يدفع عربة", K("coop", L=27, lbl="20 صندوقًا… لرجل واحد", ly=0.14))
b("الرجل صاحب العربة", K("coop", L=27, lbl="أبو مشعل — جاركم", ly=0.14, lc=CORC))
b("وفي المساء يكتب", K("msg", lines=["مجموعة الحي", "أبو مشعل:", "القنينة بـ 5 دنانير"]), sfx=[SFX("ding", 0.2, -10)])
# ---- day 3 ----
b("اليوم الثالث", Y("اليوم الثالث", 0.001, L=22), in_=DIP)
b("الحكومة تفتح خزانات", K("towers", L=22))
b("نعم البرجان الكبيران", K("towers", tank=True, L=22))
b("رقم كبير لكنه", K("towers", tank=True, L=22, lbl="لا يكفي يومًا واحدًا", lc=CORC))
b("تقف في طابور", K("towers", you=True, L=22, lbl="طابور 2 كم", ly=0.14))
b("وبعد ست ساعات", K("towers", you=True, L=22, Lto=32, lbl="+10 لترات", ly=0.14, lc=GOLDC), sfx=[SFX("counter", 0.1, -12)])
b("والسؤال الذي يبدا", FZ(big="كم يعيش الإنسان بلا ماء؟", small=""), sfx=[SFX("heartbeat", 0, -12)])
b("الجواب نحو ثلاثة", FZ(big="نحو 3 أيام", small="في العادة"))
b("لكن في صيف الخليج", AR("…وفي صيف الخليج: أقل بكثير", coral=True), cap=False)
b("في الحر يخسر جسمك", K("save", L=32, items=["عرق: أكثر من لتر في الساعة", "الحد الأدنى: 4 لترات يوميًا", "فقط لتبقى حيًّا"]))
b("تعود الى البيت فتجد", K("salon", L=32))
b("ياخذ قنينتك ويرفعها", K("salon", L=32, say="الماء ما يجي… الماء يُجلب"))
b("واسمع وصيتي الاولى", K("salon", L=32, say="الوصية 1: لا تشرب من البحر", hot=True), sfx=[SFX("stinger", 0.2, -10)])
b("تضحك من يشرب", K("salon", L=32, yex="smile", ysay="من يشرب من البحر؟"))
b("لكنك لا تعرف بعد", FZ(big="هذه الجملة… ستنقذ حياة", small="بعد خمس سنوات"))
# ---- week 2 ----
b("الاسبوع الثاني", Y("الأسبوع الثاني", 0.004, L=12), in_=DIP)
b("الماء لم يعد", K("salon", tv=True, gex="worried", yex="worried", L=12))
b("في الليل تسمع صوتا", K("ac", pose="stand", yex="surprised", L=12), sfx=[SFX("tick", 0.2, -12)])
b("تخرج فتجد انبوبا", K("ac", L=12))
b("ماء ماء صاف", K("ac", L=12, lbl="ماء… من الهواء!", ly=0.14, lc=GOLDC), sfx=[SFX("shimmer", 0.1, -10)])
b("المكيف يبرد الهواء", K("ac", L=12, lbl="البخار يتكثّف… مثل كأس باردة", ly=0.14))
b("وفي يوم رطب", K("ac", L=12, lbl="≈ 10 لترات يوميًا من مكيّف واحد", ly=0.14))
b("وهذا ليس خيالا", FZ(big="الإمارات: مساجد ومستشفيات", small="تجمع ماء مكيّفاتها"))
b("تضع تحت كل مكيف", K("ac", L=12))
b("في الصباح ثلاثون", K("ac", L=12, Lto=42, lbl="+30 لترًا!", ly=0.14, lc=GOLDC), sfx=[SFX("counter", 0.1, -12)])
b("تغليها وتصفيها", K("ac", L=42))
b("جدك يشرب اول كاس", K("ac", g=True, L=42, say="زين… أول ماء جلبته بنفسك"))
b("لكن المكيف يحتاج", AR("لكن المكيّف يحتاج كهرباء…", coral=True), cap=False)
b("في الليلة الاولى للانقطاع", K("dark", L=40), in_=DIP)
b("الكويت كلها سوداء", K("dark", L=40, lbl="الكويت… بلا ضوء", ly=0.14))
b("وفي الشارع صوت شاحنة", K("truck", night=True, run=True, L=40), sfx=[SFX("footstep", 0.2, -12)])
b("وجدك يجلس بجانبك", K("dark", L=40, say="هكذا كانت الكويت وأنا صغير"))
# ---- month 2 ----
b("الشهر الثاني", Y("الشهر الثاني", 0.016, L=50), in_=DIP)
b("الحكومة تعلن نظاما", K("truck", n=True, L=50))
b("خمسون لترا تبدو", K("save", L=50, items=["غسل اليدين: بضعة لترات", "السيفون: بضعة لترات كل مرة"]))
b("فتتعلم الحساب الجديد", K("save", L=50))
b("وابو مشعل رفع", K("msg", lines=["أبو مشعل:", "القنينة الآن", "بـ 20 دينارًا"]), sfx=[SFX("ding", 0.2, -10)])
b("وهذا ايضا حدث", FZ(big="كيب تاون 2018", small="50 لترًا للشخص يوميًا"))
b("اليوم الذي تجف", FZ(big="«اليوم صفر»", small="حين تجفّ الحنفيات كلها"))
b("وانتم تعيشون بعد", AR("وأنتم… تعيشون بعد اليوم صفر", coral=True), cap=False)
b("في البيت المجاور تسكن", K("neigh", name="سارة الصيدلانية وابنها بدر", L=50), in_=FADE, music_cut="calm")
b("بدر يجلس كل مساء", K("story", bex="happy", L=50))
b("في احدى الليالي", K("story", L=50))
b("في زماننا كان الغواصون", K("kawkab", name="غواصو البحرين"))
b("ويصعدون بها مليئة", K("kawkab"))
b("بدر يضحك ماء حلو", K("story", bsay="ماء حلو في البحر؟ مستحيل!", bex="happy"))
b("وجدك يقول في البحر", K("story", say="في البحر ماء حلو… إن عرفت أين"), sfx=[SFX("stinger", 0.2, -10)])
b("والغريب ان جدك", FZ(big="جدّك لم يكن يمزح…", small=""))
b("في البحرين كانت هناك عيون", K("kawkab", name="«الكواكب»: عيون في قاع البحر"))
b("لكن اغلبها مات", K("kawkab", lbl="ضخّ جائر + ردم = ماتت أغلبها", lc=CORC))
b("تريد ان تسال جدك", K("salon", night=True, gex="sleepy", yex="thinking", L=50))
# ---- month 4 ----
b("الشهر الرابع", Y("الشهر الرابع", 0.033, L=50), in_=DIP, music_cut="hopeful")
b("المكيف لا يعمل الا", K("still", L=50))
b("حوض اسود فيه ماء", K("still", L=50, lbl="حوض أسود + زجاج مائل", ly=0.14))
b("الشمس تبخر الماء", K("still", L=50, lbl="يصعد عذبًا… ويترك الملح", ly=0.14))
b("اسمه المقطر الشمسي", FZ(big="المقطّر الشمسي", small=""))
b("لكن الحقيقة قاسية", K("still", rate=True, L=50))
b("تبني عشرة امتار", K("still", L=50))
b("في اليوم الاول خمسة وعشرون", K("still", L=50, Lto=75, lbl="+25 لترًا", ly=0.14, lc=GOLDC), sfx=[SFX("counter", 0.1, -12)])
b("جدك يتذوق القطرات", K("still", L=75, say="قريب… لكنه ما زال قليلًا"))
b("تساله قريب من ماذا", K("still", L=75, gex="thinking", say="من شيء رأيته… في جدة"))
b("ثم يسكت ولا يكمل", FZ(big="ماذا رأى جدّك في جدة؟", small=""), sfx=[SFX("stinger", 0.2, -10)])
# ---- year 1 ----
b("السنة الاولى", Y("السنة الأولى", 0.1, L=40), in_=DIP, music_cut="tension")
b("الصيف يعود", K("still", L=40, gex="sad", yex="sad"))
b("ليس بسبب الحرارة فقط", K("still", L=40, lbl="بل بسبب الرطوبة…", ly=0.14))
b("العلماء يقولون ان للجسم", K("heat", L=40))
b("ومحطات رصد على شواطئ", K("heat", L=40, lbl="لُمس الحدّ فعلًا… لساعة أو ساعتين", ly=0.14))
b("وفي ليلة من تلك الليالي", K("sick", L=6), in_=DIP, sfx=[SFX("hit", 0.1, -12)])
b("بدر لا يستيقظ", K("sick", L=6))
b("سارة تقول جفاف", K("sick", L=6, say="جفاف! يحتاج ماءً الآن", hot=True))
b("وانت تعرف الرقم", K("sick", L=6, lbl="6 لترات… لك ولجدك", ly=0.14, lc=CORC))
b("لو كنت مكانك الان", FZ(big="هل تعطي بدرًا نصف مائك؟", small="اكتب جوابك قبل أن تكمل"), sfx=[SFX("heartbeat", 0, -12)])
b("تتردد", K("sick", g=True, yex="nervous", L=6))
b("فيقوم جدك من كرسيه", K("sick", g=True, give=True, L=6, Lto=0))
b("ثم يقول لك بهدوء", K("sick", g=True, L=0, sx=0.74, say="الوصية 2: لا تشرب وحدك", hot=True), sfx=[SFX("stinger", 0.2, -10)])
b("الذي يشرب وحده", K("sick", g=True, L=0, sx=0.74, say="الذي يشرب وحده… يموت وحده"))
b("بدر يفتح عينيه", K("sick", drink=True, g=True, L=0), music_cut="calm")
b("وانت وجدك تقضيان", K("salon", L=1, gex="smile"))
b("ومنذ تلك الليلة", K("neigh", you=True, lbl="بيتان… صارا بيتًا واحدًا", ly=0.14))
# ---- year 2 ----
b("السنة الثانية", Y("السنة الثانية", 0.2, L=40), in_=DIP, music_cut="hopeful")
b("ينتشر خبر في الاحياء", K("msg", lines=["خبر عاجل:", "ماء عذب تحت الأرض", "في الروضتين!"]), sfx=[SFX("ding", 0.2, -10)])
b("وهذا صحيح اكتشف", FZ(big="الروضتين ≈ 1960", small="الماء الجوفي العذب الوحيد في الكويت"))
b("لكن فيه سر", K("lens"), sfx=[SFX("stinger", 0.2, -12)])
b("الماء العذب هناك طبقة", K("lens", lbl="مثل زيت فوق الماء", ly=0.14))
b("تخرج قافلة من مئات", K("convoy"))
b("على طريق العبدلي", K("convoy", dead=True))
b("وكلما اقتربتم من الشمال", K("convoy", dead=True))
b("في الروضتين ترى ما", K("wells"), sfx=[SFX("cheer", 0.3, -14)])
b("ويضحكون ويسكبونه", K("wells"))
b("والمضخات تعمل ليلا", K("wells"))
b("وبعد ثلاثة اشهر يتغير", FZ(big="بعد 3 أشهر…", small="يتغيّر طعم الماء"), music_cut="tension")
b("في البداية يصير ثقيلا", K("wells", salty=True), sfx=[SFX("impact", 0.3, -12)])
b("حين تسحب الطبقة", K("lens", pump=True))
b("وهذا بالضبط ما قتل", K("kawkab", lbl="وهكذا ماتت عيون البحرين", lc=CORC))
b("تعود من الشمال بسيارة", K("salon", kid=True, yex="sad", gex="sad"))
b("وجدك يقول ماء الارض", K("salon", kid=True, say="ماء الأرض مثل مال اليتيم"))
b("وفي تلك السنة نفسها", FZ(big="وفي السنة نفسها…", small="شيء لم تتوقعه"))
b("تستيقظ في ليلة على صوت", K("thief", dim=True), in_=DIP, sfx=[SFX("footstep", 0.2, -12)])
b("تصعد بهدوء وفي يدك", K("thief", dim=True))
b("ترفع العصا", K("thief", seen=True), sfx=[SFX("impact", 0.3, -12)])
b("ولد في الثانية عشرة", K("thief", seen=True, lbl="مشعل… ابن أبي مشعل", ly=0.14))
b("ابوه يبيع الماء", K("thief", seen=True, lbl="أبوه يبيع الماء… وابنه عطشان", ly=0.14, lc=CORC))
b("يقول وهو يرتجف", K("thief", seen=True, say="أبي يقول: الماء للبيع… ليس لنا"))
b("تنزل العصا", K("thief", give=True, yex="smile", sx=0.3, say="تعال كل ليلة… من الباب"), music_cut="calm")
b("ومن نافذته في البيت", K("thief", give=True, yex="smile", lbl="وأبو مشعل يرى كل شيء…", ly=0.14))
# ---- year 3 ----
b("السنة الثالثة", Y("السنة الثالثة", 0.3, L=45), in_=DIP)
b("في ليلة بلا كهرباء", K("story", you=True))
b("يقول تظنون ان الكويت", K("story", you=True, say="تظنون أن الكويت كانت تشرب من الحنفية؟"))
b("قبل المحطات", K("boom"))
b("وهذا صحيح تماما", K("boom", name="سفن البوم — من شط العرب"))
b("منذ اوائل القرن العشرين", K("shatt"))
b("وعلى الشاطئ كان رجال", K("boom", kandari=True))
b("اسم هذه العصا", K("boom", kandari=True, lbl="«الكندر» ← «الكندري»", ly=0.14, lc=GOLDC))
b("جدك يرفع التنكة الصدئة", K("story", you=True, say="كنت أصغر كندري في الحي"))
b("وهذه هي تنكتي", K("story", bex="awe", say="وهذه… تنكتي"), sfx=[SFX("shimmer", 0.2, -10)])
b("كنت انتظر البوم", K("boom", kandari=True, lbl="إذا تأخّر البوم… عطش الفريج", ly=0.14))
b("وامي الله يرحمها", K("story", say="أمي كانت تنتظر التنكة… لا أنا"))
b("ثم يضحك جدك ضحكة", K("story", say="واليوم… كلنا ننتظر التنكة"))
b("ثم جاءت سنة", K("plant", plantName="محطة الشويخ — 1953", sepia=True))
b("وبدر يسال السؤال", K("story", bsay="لماذا لا نرسل السفن من جديد؟"))
b("وجدك لا يجيب", K("story", bex="thinking"))
b("واذا كنت تعيش القصة", ins("likesub", label="…لأن جواب جدك سيغيّر كل شيء"), cap=False)
# ---- year 4 ----
b("السنة الرابعة", Y("السنة الرابعة", 0.4, L=45), in_=DIP, music_cut="hopeful")
b("السؤال الذي ساله بدر", K("boom", now=True, crew=True, sign="ميناء الشويخ"))
b("في ميناء الشويخ بحارة", K("boom", now=True, crew=True, sign="ميناء الشويخ"))
b("يحتاجون رجالا اقوياء", K("boom", now=True, crew=True, you=True, sign="ميناء الشويخ"))
b("فهل تذهب", FZ(big="هل تذهب؟", small=""), sfx=[SFX("heartbeat", 0, -12)])
b("لانك تعبت من العد", K("save", items=["عدّ اللترات", "عدّ الأيام", "عدّ الراحلين"]))
b("ولان البوم يشبه", K("salon", night=True, yex="thinking"))
b("تعود الى البيت لتودع", K("salon", night=True, say="الطريق القديم مات يا ولدي", hot=True))
b("والمفاجاة المرة", FZ(big="والمفاجأة المُرّة…", small="جدّك على حق"), music_cut="tension")
b("في عام الفين وثمانية عشر صار", K("shatt", salt=True), sfx=[SFX("impact", 0.6, -12)])
b("النهر الذي سقى الكويت", AR("النهر الذي سقى الكويت… لم يعد يسقي أهله", coral=True, size=50), cap=False)
b("تبقى", K("boom", now=True, sail=True, you=True, yex="sad", sign="ميناء الشويخ"))
b("وبعد شهرين يعود", K("boom", now=True, lbl="بنصف رجاله… وبماء لا يُشرب", ly=0.14, lc=CORC))
b("تلك الليلة تجلس", K("salon", night=True, ysay="أنقذتني"), music_cut="calm")
b("فيقول لا انا فقط", K("salon", night=True, say="الطريق الذي ينفع… ما زلت أبحث عنه"))
# ---- year 5 ----
b("السنة الخامسة", Y("السنة الخامسة", 0.5, L=40), in_=DIP, music_cut="tension")
b("لكن عاصفة غبار", K("still", dust=True, L=40, Lto=20, gex="sad", yex="worried"), sfx=[SFX("wind", 0, -10)])
b("الغبار يحجب الشمس", K("still", dust=True, L=20))
b("وجدك صار ضعيفا", K("salon", gex="sleepy", L=20, lbl="يخفي نصف حصته… لبدر", ly=0.14))
b("وفي اليوم الرابع تبحث", FZ(big="فجأة…", small="بدر غير موجود!"), sfx=[SFX("hit", 0.2, -12)])
b("سارة تصرخ اخذ", K("neigh", nobadr=True, hot=True, say="ركض نحو البحر!"))
b("تركض انت في الشارع", K("beach", pose="walk", yex="scared"), in_=WHIP, sfx=[SFX("whoosh", 0, -12)])
b("بدر هناك عمره", K("beach", yex="scared", lbl="بدر — 15 سنة", ly=0.14))
b("تصرخ لا تشرب", K("beach", say="لا تشرب من البحر!"), sfx=[SFX("impact", 0.2, -10)])
b("الوصية الاولى بصوت", K("beach", lbl="الوصية الأولى… بصوت جدك", ly=0.14, lc=GOLDC))
b("بدر يتجمد ثم يبكي", K("beach", drop=True, pose="reach", yex="worried"))
b("لماذا يقتل ماء البحر", FZ(big="لماذا يقتل ماءُ البحر العطشان؟", small=""))
b("لان الخليج من املح", K("salt"))
b("وكليتاك لا تستطيعان", K("salt", lbl="الكلى تحتاج ماءً أكثر… لتطرد الملح", ly=0.88))
b("كل كاس من البحر", AR("كل كأس من البحر… تسرق من جسمك ماءً", coral=True), cap=False)
b("تحمل بدرا الى البيت", K("salon", gex="smile", say="الآن… صرت نوخذة"), music_cut="calm")
# ---- year 6 ----
b("السنة السادسة", Y("السنة السادسة", 0.6, L=40), in_=DIP, music_cut="sad")
b("جدك صار يصعد", K("still", gex="thinking", L=40))
b("وفي مساء هادئ يناديك", K("still", L=40, say="في البحر ماء حلو… إن عرفت أين"))
b("الان عرفت اين", K("still", L=40, say="الآن عرفتُ أين", hot=True), sfx=[SFX("stinger", 0.2, -10)])
b("ثم يضع التنكة في يديك", K("still", L=40, sx=0.3, say="الوصية 3: لا تحتفظ بالطريق لنفسك"))
b("وينام على كرسيه", K("still", night=True, gex="sleepy", yex="neutral", L=40))
b("وفي الصباح لا يستيقظ", AR("وفي الصباح… لا يستيقظ"), cap=False)
b("تحمله انت وبدر", K("door", n=0, lbl="وداعًا يا بو ناصر", ly=0.14))
b("وهنا تواجهك مشكلة", FZ(big="كيف تغسل جدّك…", small="ولا ماء إلا للشرب؟"))
b("تقف في الصالة عاجزا", K("tap", yex="sad", pose="sad"))
b("ثم يطرق الباب", K("door", n=1), sfx=[SFX("pop", 0.1, -10)])
b("جار يحمل كاسا", K("door", n=3))
b("واحدا واحدا ياتي", K("door", n=7))
b("واخر من ياتي ابو مشعل", K("door", n=7, hoarder=True))
b("الرجل الذي علم الحي", AR("الرجل الذي علّم الحيّ ألا يشرب وحده… لم يرحل وحده", size=46), cap=False)
b("وفي الليل وحدك", K("paper"), in_=DIP, music_cut="hopeful")
b("رسم بالقلم قدر", K("paper"))
b("وتحت الرسم كلمة", K("paper"), sfx=[SFX("shimmer", 0.2, -10)])
b("وسطر صغير رايتها", K("paper", note=True))
b("وهذه ايضا حقيقة", K("jeddah", name="جدة — 1907"))
b("سماها اهل جدة", K("jeddah", lbl="«كوندنسر» ← «الكنداسة»", ly=0.14, lc=GOLDC))
b("المقطر على سطحك ينتظر", K("still", g=False, L=40))
b("اما الكنداسة فتغليه", FZ(big="أما الكنداسة… فتغليه", small=""))
# ---- year 7 ----
b("السنة السابعة", Y("السنة السابعة", 0.7, L=40), in_=DIP)
b("لا فحم عندك", K("kandasa", st="cold", L=40, lbl="لا فحم… لكن عندك الشمس", ly=0.14))
b("تجمع انت وبدر المرايا", K("kandasa", st="cold", L=40))
b("وترتبانها على السطح", K("kandasa", st="on", L=40))
b("وفي النقطة قدر", K("kandasa", st="on", L=40))
b("ومن القدر انبوب", K("kandasa", st="on", L=40, lbl="أنبوب نحاس من مكيّف قديم", ly=0.14))
b("المحاولة الاولى تفشل", K("kandasa", st="cold", L=40, lbl="المحاولة 1 ✗", ly=0.14, lc=CORC), sfx=[SFX("hit", 0.2, -12)])
b("الثانية تفشل اسوا", K("kandasa", st="burst", L=40, lbl="المحاولة 2 ✗", ly=0.14, lc=CORC), sfx=[SFX("impact", 0.3, -10)])
b("سارة تلف يده", K("kandasa", st="cold", sara=True, L=40, sx=0.34, say="جدك ترك لك رسمًا… لا معجزة", hot=True))
b("فتجلس اسبوعا كاملا", K("paper"))
b("البخار لا يصير ماء", FZ(big="البخار لا يصير ماءً…", small="إلا إذا برد"))
b("في المحاولة الثالثة", K("kandasa", st="on", L=40, lbl="المحاولة 3: برميل تبريد", ly=0.14))
b("بعد عشر دقائق", K("kandasa", st="on", L=40))
b("وبعد نصف ساعة تسقط", K("kandasa", st="work", L=40, Lto=60), sfx=[SFX("shimmer", 0.2, -10)])
b("ثم اخرى ثم خيط", K("kandasa", st="work", L=60))
b("بدر يمد اصبعه", K("kandasa", st="work", L=60, say="حلو!", hot=True), sfx=[SFX("cheer", 0.3, -14)])
b("في المساء التنكة مليئة", K("cup", chair=True, yex="joy", L=60))
b("لكن المشكلة لم تنته", AR("لكن المشكلة… لم تنتهِ", coral=True), cap=False, music_cut="tension")
b("في الصباح يقف ابو مشعل", K("hoarder", L=60))
b("يقول بعني الالة", K("hoarder", L=60, say="بِعني الآلة… أعطيك ما تريد"))
b("وانت تعرف ما سيفعله", K("hoarder", L=60, lbl="سيبيع الماء للعطاش…", ly=0.14, lc=CORC))
b("تنظر الى التنكة", K("hoarder", L=60, lbl="«لا تحتفظ بالطريق لنفسك»", ly=0.14, lc=GOLDC))
b("فتقول لابي مشعل", K("hoarder", L=60, ysay="لن أبيعك… لكني سأعلّمك"))
b("يضحك ابو مشعل", K("hoarder", L=60, laugh=True))
# ---- year 8 ----
b("السنة الثامنة", Y("السنة الثامنة", 0.8, L=80), in_=DIP, music_cut="hopeful")
b("على كل سطح في الجابرية", K("roofs", L=80))
b("انت وبدر تمران", K("roofs", L=80, say="لفّوا الأنبوب… وبرّدوه"))
b("وابو مشعل صار اسرع", K("roofs", L=80, lbl="أبو مشعل: أسرع من يبني الكنداسات", ly=0.14))
b("والملح هو اخطر", FZ(big="والملح؟", small="أخطر ما في القصة"))
b("حتى المحطات الحقيقية", K("plant", plantName="محطة تحلية", lbl="الخليج يستقبل ≈ نصف أجاج التحلية في العالم", ly=0.14, ls=40))
b("لذلك تعلم الناس", K("roofs", L=80, lbl="الملح ← للطبخ وحفظ السمك", ly=0.14))
b("يسميها تنكة بو ناصر", K("roofs", L=80, sign="تنكة بو ناصر"))
b("ويصير اسم حيكم", K("roofs", L=80, sign="فريج الكنداسة"), sfx=[SFX("shimmer", 0.2, -10)])
b("ياتي اليكم اناس", K("roofs", L=80, sign="فريج الكنداسة", lbl="من السالمية والفحاحيل والجهراء", ly=0.24))
b("وبدر يقف امامهم", K("roofs", L=80, say="لا تشربوا وحدكم"))
# ---- year 9 ----
b("السنة التاسعة", Y("السنة التاسعة", 0.9, L=80), in_=DIP, music_cut="calm")
b("خبر صغير في الراديو", K("plant", red=True, plantName="محطة تحلية", lbl="الأحمر يبهت…", ly=0.14))
b("لا احد في الحي يصدق", AR("تسع سنوات علّمتهم ألا يصدّقوا الأخبار السعيدة", size=48), cap=False)
b("لكنك تنزل الى الشاطئ", K("blue"), sfx=[SFX("shimmer", 0.2, -10)])
b("ازرق لاول مرة", K("blue", lbl="أزرق… لأول مرة منذ 9 سنوات", ly=0.14, lc=GOLDC))
b("تقف على الرمل وحدك", K("blue", yex="sad"))
b("تسع سنوات خسرت", K("save", items=["خسرت جدّك", "خسرت الروضتين", "خسرت طريق الشط"]))
b("لكنك وجدت فيها", K("roofs", L=80))
b("وتسال نفسك لو عاد", FZ(big="لو عاد الماء غدًا…", small="هل نعود كلٌّ خلف بابه؟"))
# ---- year 10 ----
b("السنة العاشرة", Y("السنة العاشرة", 1.0, L=80), in_=DIP, music_cut="hopeful")
b("في صباح عادي", K("kandasa", st="on", badr=False, L=80))
b("صوت ياتي من المطبخ", K("tap", st="cough", yex="shocked"), sfx=[SFX("hit", 0.3, -12)])
b("ثم تجري", K("tap", st="flow", yex="joy", pose="cheer"), sfx=[SFX("shimmer", 0.1, -10)])
b("اول محطة عادت", FZ(big="أول محطة… عادت!", small=""), sfx=[SFX("cheer", 0.2, -12)])
b("سارة تصرخ من بيتها", K("final"))
b("تملا كاسا من الحنفية", K("final", lbl="بلا قدر… بلا مرايا… بلا طابور", ly=0.14))
b("لكنك لا تشربه", K("final", lbl="لكنك لا تشربه…", ly=0.14, lc=GOLDC))
b("تمشي به الى بدر", K("final", drink=True))
b("ثم تملا كاسا لسارة", K("final", drink=True, hoarder=True))
b("واخر الجميع تشرب", K("final", hoarder=True, lbl="وآخر الجميع… أنت", ly=0.14, lc=GOLDC))
b("وفي المساء تصعد", K("cup", others=True, chair=True), in_=FADE, music_cut="calm")
b("وتقف هنا حيث بدات", K("cup", others=True, chair=True, lbl="حيث بدأت القصة…", ly=0.14))
b("والان تعرف لماذا", FZ(big="لماذا كانت التنكة أغلى من الذهب؟", small=""))
b("لان الذهب لا يروي", AR("لأن الذهب لا يروي أحدًا"), cap=False)
b("اما التنكة فكان", K("cup", others=True, chair=True, lbl="الماء الذي تشربه وحدك ينتهي…", ly=0.14))
b("والطريق الذي تعلمه", K("cup", others=True, chair=True, lbl="…والطريق الذي تعلّمه لغيرك لا ينتهي", ly=0.14, lc=GOLDC))
# ---- what's real ----
b("والان ما الحقيقي", FZ(big="ما الحقيقي في هذه القصة؟", small=""), sfx=[SFX("stinger", 0.2, -10)])
b("المد الذي يبقى عشر", AR("مدٌّ عشر سنوات: خيال… وكل ما حوله حقيقي", size=48), cap=False)
b("نحو تسعين في المئة من ماء الشرب في الكويت ياتي فعلا", K("plant", plantName="محطة تحلية", lbl="✓ 90% من ماء الشرب: من البحر", ly=0.14, lc=GOLDC))
b("والمد الاحمر اوقف فعلا", K("plant", red=True, plantName="محطة تحلية", lbl="✓ المدّ الأحمر 2008", ly=0.14, lc=GOLDC))
b("وبرجا الكويت الكبيران", K("towers", tank=True, lbl="✓ برجا الكويت: خزانا ماء", ly=0.4, lc=GOLDC))
b("وقبل محطة الشويخ", K("boom", kandari=True, lbl="✓ البوم والكندري", ly=0.14, lc=GOLDC))
b("والكنداسة الة حقيقية", K("jeddah", lbl="✓ كنداسة جدة 1907", ly=0.14, lc=GOLDC))
b("بعبارة اخرى الخليج كله", K("plant", plantName="محطة تحلية", lbl="الخليج كله… يشرب من البحر", ly=0.14))
b("فحين تفتح الحنفية غدا", K("tap", st="flow", yex="thinking"))
b("واذا استمتعت بهذه", ins("likesub", label="لا تنسَ الإعجاب والاشتراك والجرس"), cap=False)
b("وفي الحلقة القادمة", FZ(big="الحلقة القادمة…", small="قصة أغرب مما تتخيل"))
b("هل انت من الكويت", K("cup", others=True, chair=True, lbl="مع من ستشرب أول كأس؟", ly=0.14, lc=GOLDC))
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
story = {"title": "ماذا لو توقفت محطات التحلية في الخليج… لمدة 10 سنوات؟", "duration": DUR, "shots": shots, "music": music, "sfx": []}
json.dump(story, open(f"{PROJ}/story/shots.json", "w"), ensure_ascii=False, indent=1)
d = [s["end"] - s["start"] for s in shots]; d.sort()
print(len(shots), "shots; median", round(d[len(d) // 2], 2), "min", round(d[0], 2), "max", round(d[-1], 2))
print("music:", [(m["mood"], round(m["start"]), round(m["end"])) for m in music])
