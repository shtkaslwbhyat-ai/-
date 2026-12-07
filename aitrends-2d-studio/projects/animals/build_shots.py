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
T = lambda **kw: ins("talk", **kw)
YOUP = lambda x=0.3, ex="smile", s=1.35, f=1, pose="stand": ["YOU", x, ex, s, f, pose]
b("قطه الجيران تقف علي سور", dict(tpl="title", lines=["ماذا لو صار كل حيوان حولك يكلّمك…", "وأنت وحدك تفهمه؟"]), bars="scope", cap=False, sfx=[SFX("riser", 0, -12)])
b("وتقول لك بصوت واضح", T(bg="roof", tod="morning", a="cat", ax=0.62, as_=1.1, ppl=[YOUP(0.3, "surprised")], say="تأخرت على فطوري!", sx=0.66, sy=0.36), sfx=[SFX("pop", 0.4, -10)])
b("ماذا لو صار كل حيوان", bl("ماذا لو صار كل حيوان حولك يكلّمك… وأنت وحدك تفهمه؟", "archive", size=52), cap=False, sfx=[SFX("stinger", 0.1, -10)])
b("وفي اخر الحلقه ستعرف", st("home", [C("YOU", 0.5, "stand", "thinking", 1, s=1.45)], cam=IN, labels=[L("في آخر الحلقة: أصعب صوت تسمعه؟", y=0.2, box=True, at=0.2)]))
b("هو صوتك انت", fc("YOU", "home", "surprised", side=0.0))
b("انت تسكن في المدينه القديمه", T(bg="square", tod="day", beasts=[], ppl=[YOUP(0.35, "smile", 1.3)], label="مراكش — قرب ساحة جامع الفنا"))
b("وهذا الصباح صار كل", ins("noise", bg="roof", tod="morning", words=["مياو!", "هاو!", "تويت!", "كوكو!", "هيي!", "زززز!"], rate=0.3, expr="smile"))
b("هذا خيال", bl("هذا خيال… لكن علماء حقيقيين يحاولون شيئًا يشبهه", "archive", coral=True, size=50), cap=False)
b("قرب جزيره دومينيكا", ins("whale2", label="دومينيكا — البحر الكاريبي"), in_=DIP, music_cut="calm")
b("وهذه الحيتان تتكلم بطقطقات", ins("whale2", cam=IN, label="حيتان العنبر: طقطقات متتابعة"), sfx=[SFX("tick", 0.2, -12)])
b("وفي عام الفين واربعه وعشرين", da(value="+8700 مقطع", label="مشروع سيتي — 2024", size=170))
b("فوجدوا انها تبني من اجزاء", ins("whale2", alpha=True, label="أجزاء صغيرة تتركب"))
b("لكنهم لا يعرفون حتي اليوم", da(value="المعنى؟", label="ما زال مجهولًا", size=200, color="coral"))
b("ويعرفون ايضا ان لكل مجموعه", ins("whale2", codes=["عائلة أ: • • • —", "عائلة ب: — • • •"], label="كأنها لهجات"))
b("اما انت في قصتنا", fc("YOU", "home", "smile", side=0.3, rimSide=1))
b("تنزل الي الزقاق", T(bg="alley", door="#2a6ab0", a="donkey", ax=0.62, as_=0.9, load=True, ppl=[YOUP(0.3, "smile", 1.3)], say="الحمل ثقيل اليوم…", sx=0.68, sy=0.25, sayAt=0.8), music_cut="hopeful")
b("وتمر بقط نائم علي باب", T(bg="alley", door="#8a3a2a", a="cat", ax=0.55, as_=0.9, ppl=[YOUP(0.25, "smile", 1.3)], say="لا تقترب… هذا مكاني", sx=0.58, sy=0.4, sayAt=0.9))
b("فتضحك وحدك في الزقاق", st("city", [C("YOU", 0.45, "laugh", "laugh", 1, s=1.45), C("ADAM", 0.75, "stand", "surprised", -1, s=1.35)], so=dict(mood="day"), cam=PUSH))
b("ثم تصعد الي اسوار قصر البديع", T(bg="badi", beasts=[["nest", 0.4, 1.0, 1, 0.3], ["stork", 0.6, 1.0, -1, 0.3]], ppl=[YOUP(0.25, "smile", 1.2)], label="قصر البديع — مراكش"))
b("فتسمع لقلقا يقول لصغاره", T(bg="badi", beasts=[["nest", 0.42, 1.3, 1, 0.42], ["stork", 0.6, 1.3, -1, 0.42]], say="ابقوا في العش… الريح قادمة من الأطلس", sx=0.5, sy=0.18, sayAt=0.6))
b("وبعد ساعه تهب الريح", T(bg="badi", wind=True, beasts=[["nest", 0.42, 1.3, 1, 0.42], ["stork", 0.6, 1.3, -1, 0.42]]), sfx=[SFX("whoosh", 0.2, -10)])
b("فتقف علي السور مذهولا", fc("YOU", "city", "surprised", side=0.0))
b("وفي المساء تجد كلبا صغيرا", T(bg="alley", tod="sunset", door="#8a3a2a", a="dog", ax=0.6, as_=0.7, ppl=[YOUP(0.3, "smile", 1.3)], label="باب أغناو — مساءً"))
b("بيتي فيه باب ازرق", T(bg="alley", tod="sunset", a="dog", ax=0.6, as_=0.7, ppl=[YOUP(0.3, "thinking", 1.3)], say="باب أزرق… وشجرة ليمون", sx=0.6, sy=0.4))
b("فتمشي معه في الازقه", T(bg="alley", tod="sunset", door="#2a6ab0", lemon=True, beasts=[["dog", 0.45, 0.7, 1]], walk=True, ppl=[YOUP(0.3, "smile", 1.3, 1, "stand")]))
b("وتصرخ بنت صغيره من الفرح", T(bg="alley", tod="sunset", door="#2a6ab0", lemon=True, beasts=[["dog", 0.55, 0.7, -1]], ppl=[["GIRL", 0.66, "laugh", 1.0, -1], YOUP(0.3, "smile", 1.3)]), sfx=[SFX("shimmer", 0.2, -10)])
b("وينتشر الخبر في الحي", st("city", [C("ADAM", 0.3, "talk", "surprised", 1, s=1.35), C("MOM", 0.5, "talk", "smile", -1, s=1.35), C("YOU", 0.72, "stand", "smile", -1, s=1.4)], so=dict(mood="day"), cam=DRIFT))
b("وبعد ايام ياتيك فلاح", T(bg="farm", a="cow", ax=0.65, as_=1.0, ppl=[["FARMER", 0.28, "worried", 1.3, 1]], label="وادي أوريكا — ساعة من مراكش"))
b("فتذهب معه وتقف امام البقره", T(bg="farm", a="cow", ax=0.62, as_=1.0, ppl=[YOUP(0.32, "thinking", 1.3)], say="في حافري الخلفي شوكة", sx=0.66, sy=0.3, sayAt=1.2))
b("فيرفع الفلاح الحافر", T(bg="farm", a="cow", ax=0.62, as_=1.0, ppl=[["FARMER", 0.42, "surprised", 1.3, 1], YOUP(0.2, "smile", 1.3)], label="الشوكة!"), sfx=[SFX("pop", 0.6, -10)])
b("وتعود الي المدينه وفي يدك", fc("YOU", "city", "smile", side=0.3, rimSide=1))
b("والغريب ان بعض الحيوانات", bl("حيوانات حقيقية تصف ما تراه بدقة", "archive", size=54), cap=False, in_=DIP, music_cut="calm")
b("ففي ولايه اريزونا الامريكيه", sc("studio", [C("SLOBO", 0.5, "explain", "smile", 1, s=1.6)], cam=PUSH, labels=[L("كون سلوبودتشيكوف — أريزونا", y=0.18, box=True)]))
b("وهي قوارض صغيره تعيش في جحور", T(bg="prairie", beasts=[["prairiedog", 0.4, 1.2, 1], ["prairiedog", 0.6, 1.0, -1]], label="كلاب البراري"))
b("وفي تجربه نشرت عام الفين وتسعه", ins("shirts2"))
b("فاختلف نداء الانذار", ins("shirts2", cam=IN))
b("كانها لا تقول انسان قادم", da(value="تصف اللون", label="لا مجرد «إنسان قادم»", size=170))
b("وفي كينيا وجد باحثون", T(bg="savanna", beasts=[["elephant", 0.35, 0.9, 1], ["elephant", 0.7, 0.7, -1]], label="كينيا"))
b("حللوا اربعمئه وتسعه وستين", da(value="469 نداء", label="فيلة برية — كينيا", size=190))
b("فوجدوا ان الفيله تنادي", T(bg="savanna", beasts=[["elephant", 0.3, 0.8, 1], ["elephant", 0.72, 0.7, -1]], say="يا فلانة!", sx=0.3, sy=0.25, sayAt=0.5))
b("وحين اسمعوا الفيل النداء", T(bg="savanna", beasts=[["elephant", 0.5, 1.0, -1]], say="أنا؟", sx=0.55, sy=0.25, sayAt=0.8, cam=IN))
b("ونشرت الدراسه عام", da(value="2024", label="نداءات تشبه الأسماء", size=220))
b("وفي العام نفسه وجد فريق", T(bg="forest", beasts=[["marmoset", 0.3, 1.0, 1, 0.55], ["marmoset", 0.72, 1.0, -1, 0.58]], label="قرود المرموسيت"))
b("فهي تطلق نداء طويلا خاصا", T(bg="forest", beasts=[["marmoset", 0.3, 1.0, 1, 0.55], ["marmoset", 0.72, 1.0, -1, 0.58]], say="ردّ أنت فقط", sx=0.72, sy=0.2, sayAt=0.8))
b("واذا اعجبتك القصه حتي الان", ins("likesub", label="أعجبتك القصة؟"), sfx=[SFX("pop", 0.3, -10)])
b("وهنا تبدا المشكله", bl("وهنا تبدأ المشكلة", "archive", coral=True), cap=False, music_cut="tension")
b("فالحيوانات لا تسكت ابدا", ins("noise", bg="roof", tod="day"))
b("وفي الليل تتشاجر قطط الحي", T(bg="alley", tod="night", beasts=[["cat", 0.4, 0.9, 1], ["cat", 0.62, 0.9, -1, None]], say="ابتعد عن سطحي!", sx=0.5, sy=0.3, coral=True))
b("وحين تغمض عينيك اخيرا", st("bedroom", [C("YOU", 0.5, "sit", "surprised", 1, s=1.4, chair=True)], so=dict(mood="night"), cam=PUSH))
b("تسمع بعوضه قرب اذنك", T(bg="cave", beasts=[["mosquito", 0.5, 2.5, -1, 0.45]], say="وجدته!", sx=0.55, sy=0.25, sayAt=0.4, coral=True), sfx=[SFX("whoosh", 0.3, -14)])
b("فتقوم وتشعل الضوء", st("bedroom", [C("YOU", 0.5, "sit", "sad", 1, s=1.4, chair=True)], cam=DRIFT))
b("وبعد اسبوع صرت تمشي", T(bg="souk", ppl=[YOUP(0.5, "thinking", 1.4)], label="قطن في أذنيك"))
b("وتكتشف شيئا لم تتوقعه", bl("أغلب هذا الكلام ليس حكمة… بل شجار", "archive", coral=True, size=52), cap=False)
b("وهذا ما وجده العلماء فعلا", sc("studio", [C("YOVEL", 0.5, "explain", "smile", 1, s=1.6)], cam=PUSH, labels=[L("يوسي يوفيل وفريقه — 2016", y=0.18, box=True)]), in_=DIP)
b("خفافيش الفاكهه المصريه", T(bg="cave", beasts=[["bat", 0.3, 1.5, 1, 0.2], ["bat", 0.5, 1.5, -1, 0.2], ["bat", 0.7, 1.5, 1, 0.2]], label="خفافيش الفاكهة المصرية"))
b("وحللوا نحو خمسه عشر الف", da(value="~15,000 نداء", label="برنامج للتعرف على الكلام", size=170))
b("فوجدوا ان كلها تقريبا", T(bg="cave", beasts=[["bat", 0.35, 1.8, 1, 0.2], ["bat", 0.62, 1.8, -1, 0.2]], say="هذا مكاني!", sx=0.5, sy=0.72, coral=True))
b("خلاف علي الطعام", ar(hero=False, n=40, cards=["الطعام", "مكان النوم", "موضع التعلق", "رفض التزاوج"], cardsX=[0.15, 0.38, 0.62, 0.85], gap=0.6))
b("وعرف البرنامج موضوع الشجار", da(value="~60%", label="عرف موضوع الشجار", size=220))
b("بل عرف ايضا اي خفاش", T(bg="cave", beasts=[["bat", 0.35, 1.8, 1, 0.2], ["bat", 0.62, 1.8, -1, 0.2]], say="…وأنت بالذات!", sx=0.5, sy=0.72, coral=True, cam=IN))
b("ثم ياتي ما هو اصعب", bl("ثم يأتي ما هو أصعب", "archive", coral=True), cap=False, music_cut="sad")
b("تمر بساحه جامع الفنا عند الظهر", T(bg="square", tod="noon", a="horse", ax=0.62, as_=0.9, ppl=[["CARTMAN", 0.85, "neutral", 1.3, -1], YOUP(0.3, "smile", 1.3)], label="جامع الفنا — الظهر"))
b("انا عطشان منذ الصباح", T(bg="square", tod="noon", a="horse", ax=0.55, as_=1.1, say="أنا عطشان منذ الصباح", sx=0.6, sy=0.22, cam=IN))
b("وفي السوق تسمع الدجاج", T(bg="souk", cages=True, beasts=[], ppl=[YOUP(0.82, "surprised", 1.35, -1)], say="خائف… خائف", sx=0.36, sy=0.3, coral=True))
b("فتعود الي البيت ولا تستطيع", st("home", [C("YOU", 0.5, "sit", "sad", 1, s=1.4, chair=True)], cam=PUSH, labels=[L("الغداء… كما هو", y=0.2, box=True)]))
b("وتسالك امك لماذا", st("home", [C("MOM", 0.35, "talk", "worried", 1, s=1.4), C("YOU", 0.6, "sit", "sad", -1, s=1.4, chair=True)], cam=DRIFT))
b("وفي الايام التاليه تتجنب السوق", T(bg="alley", ppl=[YOUP(0.4, "thinking", 1.3, -1)], beasts=[], label="أزقة أطول… بعيدًا عن الأقفاص"))
b("وهذا ايضا ليس خيالا كله", bl("وهذا أيضًا… ليس خيالًا كله", "archive", size=54), cap=False, in_=DIP)
b("ففي عام الفين واثنين وعشرين", sc("clinic", [C("BRIEFER", 0.5, "explain", "smile", 1, s=1.6)], cam=PUSH, labels=[L("إلودي بريفر — جامعة كوبنهاغن 2022", y=0.18, box=True)]))
b("سبعه الاف واربعمئه واربعه عشر", da(value="7,414 نداء", label="411 خنزيرًا", size=180))
b("سجلت في مواقف كثيره", ar(hero=False, n=40, cards=["الولادة", "اللعب", "العزل", "الذبح"], cardsX=[0.15, 0.38, 0.62, 0.85], gap=0.6))
b("ثم دربوا برنامجا يسمع", ins("meter", v=0.6))
b("فاصاب في نحو اثنين وتسعين", ins("meter", v=-0.7, big="~92%"))
b("يعني ان شيئا من شعور الحيوان", da(value="الشعور… في الصوت", label="", size=150))
b("وتحاول ان تخبر الناس", T(bg="square", tod="noon", a="horse", ax=0.5, as_=0.9, ppl=[YOUP(0.25, "talk", 1.3), ["CARTMAN", 0.8, "laugh", 1.3, -1, "laugh"]], say="ومن أخبرك؟ الحصان؟", sx=0.75, sy=0.25, sayAt=1.0))
b("وتقول لصديقك ان قطته", st("home", [C("ADAM", 0.4, "stand", "worried", 1, s=1.4), C("YOU", 0.62, "talk", "smile", -1, s=1.4)], cam=PUSH))
b("وينصحك اخوك بزياره طبيب", st("clinic", [C("YOU", 0.45, "sit", "sad", 1, s=1.4, chair=True)], cam=DRIFT))
b("ويصورك شاب في الساحه", T(bg="square", a="donkey", ax=0.6, as_=0.8, ppl=[YOUP(0.4, "talk", 1.3), ["ADAM", 0.85, "laugh", 1.25, -1]], label="📱 فيديو…"))
b("وفي التعليقات يسميك", da(value="«صديق الحمير»", label="آلاف التعليقات", size=150, color="coral"))
b("وتبدا انت نفسك تسال", fc("YOU", "home", "thinking", side=0.0))
b("ام انني اسمع ما اريد", bl("هل أسمعهم… أم أسمع ما أريد أن أسمعه؟", "archive", coral=True, size=50), cap=False, music_cut="tension")
b("وهنا تتذكر قصه حقيقيه", ins("hans", n=4), in_=DIP)
b("كان صاحبه يساله مساله حساب", ins("hans", n=4, cam=IN))
b("وصدقه الاف الناس", ar(hero=False, n=40, cards=["حصان يحسب!", "يقرأ؟", "يتهجّى؟"], cardsX=[0.2, 0.5, 0.8], gap=0.8))
b("ثم جاء عالم النفس اوسكار", sc("studio", [C("PFUNGST", 0.5, "explain", "thinking", 1, s=1.6)], cam=PUSH, labels=[L("أوسكار بفونغست — 1907", y=0.18, box=True)]))
b("فوجد ان الحصان يخطئ", da(value="السائل لا يعرف؟", label="الحصان يخطئ", size=150, color="coral"), sfx=[SFX("impact", 0.3, -10)])
b("كان يقرا حركات صغيره جدا", ins("hans", n=4, cue=True))
b("كان الناس يسمعون في الحصان", bl("كان الناس يسمعون في الحصان… جوابهم هم", "archive", size=52), cap=False)
b("ومنذ ذلك اليوم صار العلماء", da(value="أثر هانز الذكي", label="السائل لا يعرف الجواب", size=140))
b("فتجرب نفسك", st("home", [C("ADAM", 0.35, "stand", "smile", 1, s=1.4), C("YOU", 0.62, "stand", "thinking", -1, s=1.4)], cam=PUSH, labels=[L("قطعة لحم مخبأة… أين؟", y=0.2, box=True)]))
b("ثم تسال كلبه اين اللحم", T(bg="alley", door="#5a3a2a", a="dog", ax=0.6, as_=0.8, ppl=[YOUP(0.3, "thinking", 1.3)], say="جوع… رائحة… هناك", sx=0.62, sy=0.35))
b("ويجري الكلب الي المطبخ", da(value="المطبخ ✗", label="واللحم في غرفة النوم", size=170, color="coral"))
b("وتتذكر انك رايت نشره الطقس", ins("phone", label="الطقس: رياح قوية بعد الظهر"))
b("فهل انذر اللقلق صغاره", T(bg="badi", beasts=[["nest", 0.42, 1.3, 1, 0.42], ["stork", 0.6, 1.3, -1, 0.42]], say="…؟", sx=0.6, sy=0.2))
b("وهل قال الحمار ان حمله", T(bg="alley", a="donkey", ax=0.55, as_=0.9, load=True, say="…؟", sx=0.6, sy=0.25))
b("وهذا هو الثمن الذي لم تتوقعه", bl("الثمن: لا تعرف أبدًا… أيها كلامهم، وأيها كلامك", "archive", coral=True, size=48), cap=False, sfx=[SFX("impact", 0.2, -10)], music_cut="sad")
b("صرت تسمع اصواتا لا تسكت", ins("noise", bg="roof", tod="sunset", expr="thinking", words=["كلامهم؟", "كلامي؟", "كلامهم؟", "كلامي؟", "كلامهم؟", "كلامي؟"], rate=0.35))
b("ومع ذلك هناك اصوات", T(bg="square", tod="noon", a="horse", ax=0.5, as_=1.1, cam=IN))
b("وفي اخر قصتنا تحمل دلو", T(bg="square", tod="day", a="horse", ax=0.6, as_=0.9, ppl=[YOUP(0.38, "smile", 1.3)], label="دلو ماء"), music_cut="hopeful")
b("فيشرب طويلا", T(bg="square", tod="day", a="horse", ax=0.55, as_=1.1, cam=IN))
b("وينظر صاحب العربه الي الدلو", T(bg="square", tod="day", a="horse", ax=0.5, as_=0.9, ppl=[YOUP(0.25, "smile", 1.3), ["CARTMAN", 0.82, "neutral", 1.3, -1]]))
b("ثم تصعد الي السطح عند الغروب", T(bg="roof", tod="sunset", a="cat", ax=0.6, as_=1.0, ppl=[YOUP(0.42, "smile", 1.3, 1, "sit")], label="صومعة الكتبية — الغروب"))
b("وتجلس القطه بجانبك", T(bg="roof", tod="sunset", a="cat", ax=0.56, as_=1.2, ppl=[YOUP(0.4, "smile", 1.45, 1, "sit")], cam=IN))
b("فتسمع خرخرتها الهادئه", fc("YOU", "home", "smile", side=0.3, rimSide=1))
b("والان تعرف الجواب الذي وعدناك", bl("الجواب الموعود", "archive"), cap=False, in_=DIP, sfx=[SFX("stinger", 0.1, -10)])
b("اصعب صوت تسمعه هو صوتك", da(value="صوتك أنت", label="نسمع في الحيوانات ما نتوقعه", size=190))
b("والعلم لا يترجم كلامها بعد", ar(hero=False, n=40, cards=["لا ترجمة… بعد", "لكن: الخوف", "والراحة"], cardsX=[0.2, 0.5, 0.8], gap=0.8))
b("واذا استمتعت بهذه القصه", ins("likesub", label="إعجاب + اشتراك + شاركها مع محب للحيوانات"), sfx=[SFX("pop", 0.3, -10)])
b("وفي الحلقه القادمه", bl("قصة جديدة… أغرب مما تتخيل", "archive", str2="الحلقة القادمة", at2=0.8, size=54), cap=False, sfx=[SFX("riser", 0, -12)])
b("والان سؤال الحلقه", dict(tpl="endscreen", q="لو خُيّرت: تفهم كل ما تقوله الحيوانات… حتى ما لا تحب سماعه؟", cast=["YOU", "MOM", "ADAM", "SLOBO", "BRIEFER", "PFUNGST"]), in_=FADE, cap=False)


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
story = {"title": "ماذا لو صار كل حيوان حولك يكلّمك… وأنت وحدك تفهمه؟", "duration": DUR, "shots": shots, "music": music, "sfx": []}
json.dump(story, open(f"{PROJ}/story/shots.json", "w"), ensure_ascii=False, indent=1)
d = [s["end"] - s["start"] for s in shots]; d.sort()
print(len(shots), "shots; median", round(d[len(d) // 2], 2), "min", round(d[0], 2), "max", round(d[-1], 2))
print("music:", [(m["mood"], round(m["start"]), round(m["end"])) for m in music])
