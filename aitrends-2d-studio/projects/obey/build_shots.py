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
J = lambda sc, **kw: ins("oby", sc=sc, **kw)
FZ = lambda **kw: ins("frz", sc="answer", **kw)
b("مديرك الذي صرخ", J("tea", lbl="مديرك الذي صرخ أمس…", ly=0.12), bars="scope", sfx=[SFX("riser", 0, -12)])
b("يجلس الان ويصب", J("tea", lbl="…يصبّ لك الشاي!", ly=0.12, lc="#ffd23a"), sfx=[SFX("impact", 0.2, -12)])
b("ماذا لو صار كل", dict(tpl="title", lines=["ماذا لو صار كل من يسمع صوتك…", "يطيعك فورًا؟"]), cap=False, sfx=[SFX("shimmer", 0.2, -10)])
b("وفي اخر الحلقة ستعرف", J("first", lbl="في آخر الحلقة: لماذا كان صوت واحد يقول «لا»… أقوى من قدرتك كلها؟", ly=0.1, ls=40))
b("وفي هذه القصة شيء", FZ(big="وفي القصة شيء حقيقي فعلًا…", small="في آخر الفيديو"))
b("لكن العلم يقول", bl("الناس يطيعون أصلًا… أكثر مما تتخيل", "archive", size=54), cap=False)
b("في عام الف وتسعمئة وستة وستين", J("nurse", name="مستشفيان أمريكيان — 1966"), in_=DIP, music_cut="calm")
b("قال انه طبيب", J("nurse", go=True))
b("لم تر الممرضات", J("nurse"))
b("ومع ذلك جهزت", J("nurse", go=True, n=True), sfx=[SFX("stinger", 0.3, -10)])
b("اوقفهن الباحثون", J("nurse", go=True, lbl="أُوقفن قبل الوصول إلى المريض", ly=0.14))
b("صوت على الهاتف", FZ(big="صوتٌ على الهاتف…", small="كان يكفي"))
b("اما انت فصوتك", bl("أما أنت… فصوتك لا يحتاج إلى هاتف", "archive", coral=True, size=54), cap=False)
b("تبدا القصة صباح", J("police", lbl="جدة — صباح الأحد", ly=0.14), in_=DIP, music_cut="hopeful")
b("زحمة على طريق المدينة", J("police"))
b("يوقفك شرطي المرور", J("police", say="دعني أمرّ"))
b("فيبتعد فورا", J("police", go=True), sfx=[SFX("whoosh", 0.5, -12)])
b("تضحك صدفة", J("police", go=True, lbl="صدفة… لا أكثر؟"))
b("في الشركة ينتظرك", J("majed", pose="stand", yex="worried", ex="angry", lbl="الأستاذ ماجد — المدير"))
b("الرجل نفسه الذي مزق", J("majed", ex="angry", say="هذا تقرير؟!"))
b("وقال لك يومها", J("majed", ex="angry", say="أنت لن تصير شيئًا… أبدًا", yex="sad", pose="sad"))
b("يرفع صوته", J("tea", yell=True), sfx=[SFX("impact", 0.2, -14)])
b("فتقول له وانت متعب", J("tea", yell=True, say="متأخر مرة أخرى؟!"))
b("فيجلس", J("tea", sit=True, pour=False, you="point", yex="surprised"), sfx=[SFX("pop", 0.1, -10)])
b("يسكت المكتب كله", J("tea", sit=True, pour=False, you="stand", yex="surprised"))
b("تقول بصوت اخفض", J("tea", sit=True, pour=False, you="point", yex="smirk", say="صُبّ لي شايًا"))
b("فيقوم ماجد", J("tea"), sfx=[SFX("shimmer", 0.3, -10)])
b("تنظر الى زملائك", J("tea", lbl="لا أحد يتنفّس…", ly=0.14))
b("الان فهمت", FZ(big="ليست صدفة…", small="كل من يسمع صوتك يطيعك"))
b("في الظهر تقول للمحاسب", J("raise"), sfx=[SFX("stinger", 0.4, -10)])
b("وفي العصر تدخل اجتماع", J("board", say="أنا المدير الجديد"))
b("فيصفقون ويعطونك", J("board", clap=True), sfx=[SFX("pop", 0.2, -10)])
b("وفي المساء تدخل مطعما", J("feast", lbl="شارع التحلية", ly=0.14))
b("فيخرج الطهاة كلهم", J("feast"))
b("لكن المفاجاة الاكبر", J("clap", lbl="كورنيش جدة — نافورة الملك فهد", ly=0.14), music_cut="hopeful")
b("تشير الى نافورة", J("clap", point=True, say="صفّقوا لها!"))
b("فيصفق الكورنيش كله", J("clap"), sfx=[SFX("pop", 0.2, -10)])
b("تضحك حتى تدمع", J("clap"))
b("وفي طريقك الى السيارة", J("sorry"))
b("فتقول له اعتذر", J("sorry", say="اعتذر منه"))
b("فيعتذر الرجل", J("sorry", done=True))
b("يوم واحد وصرت", bl("يومٌ واحد… وصرتَ أقوى رجل في جدة", "city", size=56), cap=False)
b("والغريب ان العلم يعرف", bl("والغريب أن العلم يعرف قوة تشبه قوتك", "archive", size=52), cap=False, music_cut="calm")
b("في عام الف وتسعمئة واربعة وسبعين", J("uniform", name="بيكمان — نيويورك 1974"), in_=DIP)
b("وطلب من المارة", J("uniform", say="التقط هذا الكيس"))
b("فاطاعه الناس اكثر", J("uniform", guard=True, say="قف على الجهة الأخرى"))
b("زي واحد جعل", FZ(big="زيٌّ واحد…", small="جعل الغرباء يطيعون"))
b("وانت لا تحتاج الى زي", J("call", yex="smirk", lbl="يكفي صوتك", ly=0.14))
b("وتذكر في اخر الحلقة", FZ(big="وتذكّر: صوتٌ واحد يقول «لا»…", small="أقوى من هذا كله — في آخر الحلقة"))
b("في البيت امك تجهز", J("home"), in_=FADE)
b("تقول ليوسف نم", J("home", say="نَم مبكرًا"))
b("فيطفئ الهاتف", J("home", sleep=True, lbl="الثامنة مساءً… لأول مرة", ly=0.14))
b("تسالك امك مبتسمة", J("home", sleep=True, ask=True))
b("فتبتسم انت", J("home", sleep=True, yex="smirk"))
b("في تلك الليلة تجرب", J("call", yex="thinking"), music_cut="tension")
b("تتصل بماجد", J("call", say="لا تطِعني"))
b("يسكت طويلا", J("call", yex="nervous", reply="…"))
b("ثم يقول بصوت حائر", J("call", yex="confused", reply="حاضر… لن أطيعك"))
b("حتى رفضه صار طاعة", FZ(big="حتى رفضُه…", small="صار طاعة"))
b("تضحك لكن ضحكتك", J("call", yex="worried"))
b("بعد اسبوع صرت تدير", J("plan", lbl="صفقة حاويات — ميناء جدة الإسلامي", ly=0.07), in_=DIP, music_cut="hopeful")
b("تجمع الفريق", J("plan"))
b("ثم تقول مبتسما", J("plan", lbl="«أريد أن أسمع أنها ممتازة»", ly=0.07))
b("فيقولون جميعا", J("plan", yes=True), sfx=[SFX("pop", 0.2, -10)])
b("حتى ماجد الذي", J("plan", yes=True, lbl="حتى ماجد!", ly=0.07))
b("لكن شيئا صغيرا يزعجك", bl("لا أحد يعترض… أبدًا", "archive", coral=True, size=56), cap=False)
b("وهذا ايضا له اصل", J("asch"), in_=DIP, music_cut="calm")
b("في الخمسينيات عرض", J("lines", name="سولومون آش — الخمسينيات"))
b("وسالهم ايها يساوي", J("lines"))
b("الجواب واضح جدا", J("lines", right=True))
b("لكن الجالسين حول", J("asch", give=True))
b("فوافقهم نحو ثلاثة", J("asch", pct=True), sfx=[SFX("stinger", 0.3, -10)])
b("حين يقول الجميع نعم", FZ(big="حين يقول الجميع «نعم»…", small="تختفي الحقيقة"))
b("وفي غرفتك الجميع", J("plan", yes=True, err=True))
b("بعد ثلاثة ايام يرن", J("portnight", phone=True), in_=FLASH, music_cut="tension", sfx=[SFX("impact", 0.1, -12)])
b("السفن وصلت", J("portnight", x=True))
b("في خطتك خطا", J("plan", err=True), sfx=[SFX("impact", 0.3, -12)])
b("وماجد راه من اليوم", J("plan", err=True, lbl="ماجد رآه من اليوم الأول", ly=0.07))
b("تساله غاضبا", J("majed", night=True, ex="sad", ysay="لماذا لم تقل شيئًا؟!", pose="point", yex="angry"))
b("فيقول بهدوء", J("majed", night=True, ex="neutral", say="أنت أردتَ أن تسمع «ممتازة»… فأسمعناك"))
b("خسرت الشركة مليون", J("portnight", loss=True), sfx=[SFX("impact", 0.2, -12)])
b("وفي الصباح يجتمع", J("board", say="من المذنب؟"))
b("كل العيون تنظر", J("board", lbl="لا أحد يجرؤ أن يقول اسمك…", ly=0.12))
b("فيقول المدير العام", J("board", say="ماجد… أنت كنت تعرف"))
b("ويطرد ماجد", J("majed", out=True, ex="sad", yex="worried"), sfx=[SFX("impact", 0.3, -14)])
b("كان هذا ما تمنيته", J("majed", out=True, ex="sad", yex="sad", pose="sad"))
b("فلماذا لا تشعر", bl("فلماذا لا تشعر بالفرح؟", "archive", size=58), cap=False)
b("وهذه كانت المشكلة", da(value="1", label="وهذه كانت المشكلة الأولى فقط", size=160), sfx=[SFX("impact", 0.2, -12)])
b("فقبل ان يخرج ماجد", J("majed", ex="confused", ysay="أرجِعوه"))
b("يوم الخميس تخرج", J("balad", lbl="البلد — جدة التاريخية", ly=0.12), in_=DIP, music_cut="hopeful")
b("بيوت من الحجر", J("balad"))
b("فهد صديقك منذ", J("balad", lbl="فهد — صديقك منذ الابتدائية", ly=0.12))
b("يحكي لك بعينين", J("balad", dream=True))
b("ادخر له خمس", J("balad", dream=True))
b("اختار الاسم", J("balad", dream=True, lbl="القهوة العربية بالهيل", ly=0.12))
b("يقول لك انت اول", J("balad", dream=True, lbl="«أنت أول من أخبره»", ly=0.12))
b("فتقول له وانت تنظر", J("balad", phone=True, yex="neutral", say="انسَ المقهى… المقاهي كثيرة"))
b("في الصباح يرسل", J("msg", lines=["فهد:", "ألغيت المشروع."]), music_cut="sad", sfx=[SFX("pop", 0.2, -10)])
b("كلمة عابرة منك", FZ(big="كلمةٌ عابرة…", small="مسحت حلم خمس سنوات"))
b("ثم يخطر لك سؤال", J("balad", night=True, sad=True, yex="worried"))
b("انت قلت لفهد", J("msg", lines=["أنت:", "تعال معي"]))
b("فهل جاء لانه", J("balad", night=True, sad=True, yex="confused", lbl="يريد… أم لا يستطيع أن يرفض؟", ly=0.12))
b("وامك التي تطبخ", J("home", yex="worried", lbl="تحب ذلك؟ أم أنك أمرتها؟", ly=0.12))
b("منذ صار صوتك امرا", bl("لم تعد تعرف من يحبك حقًا", "archive", coral=True, size=56), cap=False)
b("وفي عشاء العائلة", J("dinner", say="كرة القدم لعبة مملة"))
b("فيهز عمك راسه", J("dinner", nod=True, lbl="عمك… مشجع الأهلي منذ عمره!", ly=0.1))
b("يوافقك الجميع", J("dinner", nod=True))
b("فتشعر انك تتكلم", J("mirror", lbl="…مع مرآة كبيرة", ly=0.14))
b("وتذكر صوت واحد", FZ(big="وتذكّر: صوتٌ واحد يقول «لا»…", small="سيغير كل شيء في آخر القصة"))
b("في تلك الليلة تبحث", J("call", yex="thinking", lbl="هل يطيع الناس… أي أمر؟", ly=0.14), music_cut="tension")
b("فتجد اشهر تجربة", J("milgram", lvl=1, name="ستانلي ميلغرام — جامعة ييل 1961"), in_=DIP)
b("عالم اسمه ستانلي", J("milgram"))
b("ومع كل خطا صدمة", J("milgram"))
b("الرجل يصرخ خلف", J("milgram", lvl=7, scream=True), sfx=[SFX("impact", 0.3, -14)])
b("والباحث بمعطفه", J("milgram", lvl=7, say="تابِع من فضلك", vex="scared"))
b("لم يعرف المتطوعون", J("milgram", lvl=8, lbl="الصدمات كانت تمثيلًا", ly=0.1))
b("ومع ذلك وصل ستة", J("milgram", lvl=10, pct=True), sfx=[SFX("stinger", 0.3, -10)])
b("خمسة وستون في المئة", FZ(big="65٪", small="وصلوا إلى أقوى صدمة"))
b("وتقول لنفسك", J("call", yex="thinking", lbl="هذا قديم… الناس تغيّروا؟", ly=0.14))
b("في عام الفين وتسعة", J("burger", name="جيري برغر — 2009"), in_=DIP)
b("بعد خمسين سنة", FZ(big="بعد خمسين سنة…", small="لم يتغير شيء"))
b("لا سحر", bl("مجرد رجل واثق… يقول «تابع»", "archive", size=56), cap=False)
b("تغلق الهاتف", J("call", yex="scared", lbl="صوتك أخطر من هذا بكثير…", ly=0.14))
b("واذا اعجبتك القصة", ins("likesub", label="اضغط إعجاب واشترك… فالجزء الأخطر لم يبدأ بعد"), sfx=[SFX("pop", 0.3, -10)])
b("في البيت صار كل", J("home", obey=True, yex="worried"), in_=FADE, music_cut="sad")
b("صار يقف بجانب", J("home", obey=True, yex="worried", lbl="ينتظر أن تقول له ماذا يفعل", ly=0.14))
b("وفي ليلة بعد يوم", J("broken", phone=True), sfx=[SFX("impact", 0.4, -12)])
b("فتصرخ في وجهه", J("broken", yell="اخرج… ولا ترني وجهك!"), music_cut="tension", sfx=[SFX("impact", 0.1, -10)])
b("فيخرج", J("broken", leave=True))
b("من الغرفة ثم", J("search", bg="balad", hr="23:00"))
b("عمره تسع سنوات", FZ(big="عمره تسع سنوات…", small="والساعة الحادية عشرة ليلًا"))
b("تركض انت وامك", J("search", bg="corniche", hr="23:20"))
b("تصرخ بكل قوتك", J("search", call=True, hr="23:40"))
b("لكنه بعيد", bl("لكنه بعيد… لا يسمع صوتك", "archive", coral=True, size=56), cap=False)
b("وامرك الاخير", FZ(big="«لا ترني وجهك»", small="أمرك الأخير ما زال في رأسه"))
b("ثلاث ساعات من البحث", J("search", bg="balad", hr="01:30"))
b("تسال حارس عمارة", J("liar"))
b("وتركض نحو البحر", J("search", bg="corniche", hr="02:10"))
b("الحارس لم يره", FZ(big="الحارس لم يره أبدًا…", small="قال ما أمرته أن يقوله"))
b("امك تبكي", J("search", bg="corniche", hr="02:30", lbl="لا تجرؤ أن تقول لها «اهدئي»", ly=0.12))
b("ثم فجاة يرن الهاتف", J("msg", lines=["جدتك:", "يوسف عندي"]), sfx=[SFX("pop", 0.2, -10)])
b("تدخل فتجده نائما", J("gma", hands=True, lbl="بيت جدتك — قرب باب مكة", ly=0.12), in_=FADE, music_cut="calm")
b("نام وهو يخفي", J("gma", hands=True, lbl="يخفي وجهه… لأنك قلت له", ly=0.12))
b("جدتك تنظر اليك", J("gma", you="stand", yex="sad"))
b("فتقول لها بتعب", J("gma", you="sad", say="لا تلوميني"))
b("فتقول بل سالومك", J("gma", you="stand", yex="shocked", gex="angry", say="بل سألومك… وكثيرًا", hot=True), sfx=[SFX("impact", 0.2, -12)])
b("تتجمد", FZ(big="لأول مرة منذ شهر…", small="أحد يقول لك «لا»"))
b("ثم ترى السبب", J("gma", aid=True, you="stand", yex="surprised"))
b("جدتك لا تسمع", J("gma", aid=True, lbl="تقرأ شفتيك فقط", ly=0.12))
b("ولذلك هي الوحيدة", bl("الوحيدة في جدة… التي ما زالت حرة", "archive", size=54), cap=False)
b("تقول لك كنت تشتكي", J("gma", you="sad", say="كنت تشتكي من مدير يصرخ…"))
b("والان صرت انت هو", J("gma", you="sad", yex="cry", say="والآن… صرتَ أنت هو", hot=True), sfx=[SFX("impact", 0.3, -14)])
b("ثم تمسح على راس", J("gma", gex="smile", say="جدّك كان أقوى رجل في الحي"))
b("وتعرف لماذا", J("gma", gex="smile", say="كان يسأل الجميع رأيهم"))
b("من لا يسمع الا", FZ(big="من لا يسمع إلا صدى صوته…", small="يضيع"))
b("تجلس بجانبها", J("gma", you="sit", yex="thinking", lbl="حتى الفجر", ly=0.12), music_cut="hopeful")
b("القوة ليست ان", bl("القوة: أن يبقى حولك من يقدر أن يقول «لا»", "archive", size=48), cap=False)
b("في الصباح تتخذ", J("note", paper="لن آمر أحدًا بعد اليوم"), in_=DIP)
b("تكتب بدل ان تتكلم", J("note", paper="أكتب… وأسأل"))
b("تكتب ليوسف على ورقة", J("note", paper="أنا آسف… افعل ما تريده أنت"))
b("ثم يرميك بالوسادة", J("note"), sfx=[SFX("pop", 0.3, -10)])
b("لاول مرة منذ شهر", J("note", lbl="لأول مرة منذ شهر", ly=0.14))
b("وتكتب لفهد", J("msg", lines=["أنت:", "افتح المقهى… وأنا أول زبون"]))
b("وترسل استقالتك", J("majed", ex="surprised", pose="holdFront", yex="smile"))
b("يسالك ماجد مذهولا", J("majed", ex="confused", say="لماذا؟", yex="smile"))
b("فتكتب له لانني", J("note", paper="أحتاج مديرًا يقول لي: أخطأت"))
b("وفي المساء تطبخ", J("kabsa"))
b("فتاكل وتشعر", J("kabsa", lbl="أطيب وجبة منذ شهر", ly=0.1))
b("وبعد شهرين تجلس", J("cafe", lbl="مقهى فهد — حي الشاطئ", ly=0.1))
b("وتكتب له على منديل", J("cafe", napkin="القهوة حلوة أكثر من اللازم"))
b("فيضحك ويقول", J("cafe", no=True), sfx=[SFX("pop", 0.2, -10)])
b("وتبتسم لان لا", J("cafe", yex="joy", lbl="«لا»… أجمل كلمة تسمعها", ly=0.1))
b("والان تعرف الجواب", J("first"), music_cut="calm")
b("ومن دونه تتبعك", bl("ومن دونه… تتبعك المدينة كلها إلى الخطأ", "archive", size=50), cap=False)
b("والان ما الحقيقي", FZ(big="ما الحقيقي في هذه القصة؟", small=""), in_=DIP)
b("اتذكر تجربة ميلغرام", J("milgram", lvl=10, pct=True))
b("لكن ميلغرام جرب", J("peers", name="ميلغرام — التجربة 17 (1974)"))
b("شخصان فقط", J("peers"))
b("فهبطت الطاعة", J("peers"), sfx=[SFX("stinger", 0.6, -10)])
b("وفي تجربة الخطوط", J("lines", right=True, lbl="شخص واحد يقول الحقيقة… فيكاد الخطأ يختفي", ly=0.12, ls=40))
b("الطاعة قوة حقيقية", J("first", lbl="أقوى شيء في الغرفة: أول شخص يقول «لا»", ly=0.1, ls=42))
b("فكن انت ذلك", bl("فكن أنت ذلك الشخص", "archive", size=62), cap=False)
b("واذا استمتعت بهذه القصة", ins("likesub", label="إعجاب + اشتراك + 🔔"), sfx=[SFX("pop", 0.3, -10)])
b("وفي الحلقة القادمة", bl("الحلقة القادمة: قصة جديدة… أغرب مما تتخيل", "archive", size=48), cap=False)
b("هل انت من جدة", J("clap", lbl="هل أنت من جدة؟ اكتب مدينتك في التعليقات", ly=0.12, ls=42))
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
story = {"title": "ماذا لو حفظت كل ما تسمعه… وأنت نائم؟", "duration": DUR, "shots": shots, "music": music, "sfx": []}
json.dump(story, open(f"{PROJ}/story/shots.json", "w"), ensure_ascii=False, indent=1)
d = [s["end"] - s["start"] for s in shots]; d.sort()
print(len(shots), "shots; median", round(d[len(d) // 2], 2), "min", round(d[0], 2), "max", round(d[-1], 2))
print("music:", [(m["mood"], round(m["start"]), round(m["end"])) for m in music])
