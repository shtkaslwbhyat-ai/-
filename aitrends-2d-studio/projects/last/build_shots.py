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
LL = lambda sc, **kw: ins("ll", sc=sc, **kw)
FZ = lambda **kw: ins("frz", sc="answer", **({"who": "YOU", "ex": "thinking"} | kw))
AR = lambda s, coral=False, size=54: bl(s, "archive", coral=coral, size=size)
DD = lambda sc, **kw: ins("dd", sc=sc, **kw)
GOLDC = "#ffd23a"; CORC = "#ff8a7a"; BLUEC = "#9fd0ff"
# ---- cold open (= thumbnail A): empty Baghdad street ----
b("سيارات واقفة", LL("street", yex="shocked", pose="sad", lbl="لا أحد!", ly=0.18, lc=GOLDC, ls=72), sfx=[SFX("hit", 0, -10)])
b("ولا احد", LL("street", tod="dusk", yex="scared", yx=0.4, cars=1))
b("ماذا لو استيقظت", dict(tpl="title", lines=["ماذا لو استيقظت…", "فوجدت نفسك آخر إنسان على الأرض؟"]), cap=False, sfx=[SFX("shimmer", 0.2, -10)])
b("وفي اخر الحلقة", LL("note", lbl="من ترك هذه الرسالة؟", ly=0.12, lc=GOLDC))
b("وفي هذه القصة", FZ(big="وفي القصة شيء حقيقي فعلًا…", small="في آخر الفيديو"))
b("والعلماء فكروا", AR("والعلماء فكروا في هذا السؤال بجد", size=54), cap=False)
b("ماذا يحدث لمدينة", AR("ماذا يحدث لمدينة… إذا اختفى منها البشر فجأة؟", size=48), cap=False)
b("والجواب يبدا", LL("street", tod="dawn", y=False, cars=0), music_cut="calm")
# ---- day 1 ----
b("بغداد الكرادة", LL("street", tod="day", y=False, lbl="بغداد — الكرادة، 7:00 صباحًا", ly=0.16), in_=DIP)
b("تفتح عينيك", DD("sleep", swirl=False))
b("لا ابواق", FZ(big="لا أبواق… لا بائع غاز", small="ولا صوت أمك", ex="worried"))
b("تخرج الى الشارع", LL("street", yex="surprised", pose="walk", yx=0.42))
b("ومحرك احداها", LL("street", yex="shocked", yx=0.62, lbl="…ومحرك ما زال يعمل", ly=0.16), sfx=[SFX("whoosh", 0.1, -14)])
b("في المقهى", LL("tea", you=True, yex="surprised"))
b("باردتان", LL("tea", you=True, cold=True, yex="worried"))
b("وهاتف صاحبهما", LL("tea", you=True, yex="scared", lbl="يرنّ… ولا أحد يجيب", ly=0.16), sfx=[SFX("ding", 0.2, -10)])
b("تتصل بامك", LL("phone", ptxt="أمي… لا رد", bat="📞"))
b("بصديقك علي", LL("phone", ptxt="علي… لا رد", bat="📞"))
b("وحين تعود", LL("note", you=True, yex="surprised"), music_cut="tension")
b("مكتوب فيها", LL("note"), sfx=[SFX("stinger", 0.1, -10)])
b("والباقي ممزق", LL("note", lbl="…والباقي ممزق", ly=0.12, lc=CORC))
b("لست ماذا", FZ(big="لستَ… ماذا؟", small="من كتبها؟ ومتى؟", ex="shocked"))
b("في اليوم الاول", LL("street", yex="worried", pose="walk", lbl="اليوم الأول", ly=0.16, lc=GOLDC), in_=WHIP)
b("تدخل مستشفى", LL("inside", k="hospital", yex="worried", yx=0.82, f=-1))
b("تدخل مركز شرطة", LL("inside", k="police", yex="surprised", yx=0.82, f=-1))
b("حتى المطار", LL("inside", k="airport", yex="shocked", yx=0.16, lbl="طائرات… بلا راكب واحد", ly=0.16))
b("تقود اي سيارة", LL("road", tod="day", sign="بغداد"))
b("وتصرخ في الشوارع", LL("street", pose="cheer", yex="scared", say="هل يسمعني أحد؟!", sx=0.5, sy=0.24, hot=True), sfx=[SFX("impact", 0.2, -12)])
# ---- day 2: the city is yours ----
b("لكن في اليوم الثاني", FZ(big="اليوم الثاني…", small="يتغير شعورك", ex="smirk"), music_cut="hopeful")
b("المدينة كلها لك", LL("street", pose="cheer", yex="joy", lbl="المدينة كلها لك", ly=0.16, lc=GOLDC))
b("تمشي في شارع المتنبي", LL("books", pose="walk", yex="smile"))
b("لا بائع ولا ثمن", LL("books", pose="cheer", yex="joy", lbl="لا بائع… ولا ثمن", ly=0.88, lc=GOLDC))
b("تجلس على ضفة", LL("river"))
b("وفي الليل تقود", LL("road", tod="night", sign="طريق محمد القاسم السريع", lbl="بأقصى سرعة!", ly=0.16, lc=GOLDC), sfx=[SFX("whoosh", 0.1, -10)])
b("تدخل اكبر مركز", LL("inside", k="mall", pose="cheer", yex="smirk", yx=0.5))
b("فمن سيحاسبك", FZ(big="فمن سيحاسبك؟", ex="smirk"))
b("لا دوام", AR("لا دوام… ولا امتحان… ولا زحمة", size=56), cap=False)
# ---- complication 1: lights out ----
b("لكن في تلك الليلة", LL("night", lit=0.6, yex="neutral"), music_cut="tension")
b("الاضواء تنطفئ", LL("night", off=True, yex="scared"), sfx=[SFX("hit", 0.5, -12), SFX("hit", 1.4, -12)])
b("وهذا ما يتوقعه", AR("شبكة الكهرباء… تحتاج من يوازنها كل لحظة", size=50), cap=False)
b("وحين يغيب الناس", LL("night", dark=True, y=False, lbl="خلال ساعات إلى أيام قليلة", ly=0.3, lc=GOLDC))
b("لاول مرة", LL("night", dark=True, yex="awe", pose="stand", lbl="سماء بغداد… مليئة بالنجوم", ly=0.3), sfx=[SFX("shimmer", 0.2, -12)])
b("تصعد الى السطح", LL("night", dark=True, lantern=True, yex="sad", yx=0.3))
b("جميلة ومرعبة", FZ(big="جميلة… ومرعبة", ex="scared"))
b("وفي الصمت الكامل", LL("river", tod="night", place=False, pose="sit", yex="sad"))
b("في الصباح تفتح", LL("fridge", you=True), sfx=[SFX("stinger", 0.2, -12)])
b("فالثلاجة المغلقة", LL("fridge", big="الثلاجة: ~4 ساعات · المجمّدة: ~يومان"))
b("واذا اعجبتك", ins("likesub", label="فأمامك أغرب جزء…"), cap=False)
b("ثم ياتي اليوم الثالث", LL("street", tod="day", y=False, cars=1, lbl="اليوم الثالث", ly=0.16, lc=GOLDC), in_=DIP)
b("تفتح هاتفك", LL("phone", ptxt="لا توجد شبكة", bat="3%"), sfx=[SFX("ding", 0.1, -10)])
b("فابراج الهاتف", AR("بطاريات تصمد ساعات… ومولدات تكفي يومًا إلى ثلاثة أيام", size=44), cap=False)
b("ثم يصمت الهاتف", LL("phone", dead=True, lbl="…إلى الأبد", ly=0.12, lc=CORC))
b("اخر صلة لك", FZ(big="آخر صلة بالعالم…", small="انقطعت", ex="sad"), music_cut="sad")
b("لكن تذكر الرسالة", LL("note", lbl="ومن كتبها… لم يظهر بعد", ly=0.12, lc=GOLDC))
# ---- weeks: dogs, grass ----
b("تمر الاسابيع", LL("street", tod="dusk", grass=0.4, y=False, lbl="بعد أسابيع", ly=0.16), in_=FADE, music_cut="calm")
b("تملا بيتك", LL("radio", lantern=True, pose="stand", yex="neutral"))
b("وفي احدى الليالي تسمع نباحا", LL("night", dark=True, lantern=True, yex="scared", yx=0.3), music_cut="tension", sfx=[SFX("stinger", 0.1, -10)])
b("تنظر من النافذة", LL("street", tod="night", dark=True, dogs=5, y=False, cars=1, lbl="خمسة كلاب… تحت بيتك", ly=0.16, lc=CORC))
b("تطفئ الفانوس", LL("night", dark=True, yex="scared", pose="sad", yx=0.3))
b("كلاب كانت تنام", LL("street", tod="dusk", dogs=4, y=False, cars=1, grass=0.4))
b("وهذا حدث فعلا", AR("تشيرنوبيل اليوم: مئات الكلاب", size=56), cap=False)
b("احفاد حيوانات", AR("أحفاد حيوانات أليفة… تركها أصحابها سنة 1986", size=48), cap=False)
b("وبعد غياب البشر", DD("fact", base=0.7, head="الذئاب في منطقة تشيرنوبيل بعد غياب البشر", bars=[["المحميات المجاورة", 0.14, "#9ab0d0"], ["منطقة تشيرنوبيل", 0.98, "#ff8a7a"]], vals=["1×", "≈ 7×"]))
b("وفي بغداد ايضا", LL("street", tod="day", grass=1, y=False, cars=1, lbl="الأرض تستعيد مدينتها", ly=0.16, lc=GOLDC))
b("لكن اخطر ما", FZ(big="أخطر ما يتغير…", small="ليس المدينة. بل أنت", ex="scared"))
b("وان لم تكن مشتركا", ins("likesub", label="وصاحب الرسالة… ما زال مجهولًا"), cap=False)
# ---- month: talking, voices ----
b("بعد شهر", LL("talk", tod="day", yex="smile", lbl="بعد شهر", ly=0.16, lc=GOLDC), in_=DIP, music_cut="calm")
b("تقول لاستكان", LL("talk", tod="day", say="صباح الخير يا صديقي", sx=0.4, sy=0.24))
b("والكلام مع النفس", AR("الكلام مع النفس طبيعي… بل قد يساعدك على التركيز", size=46), cap=False)
b("لكن في احدى الليالي تسمع", LL("night", dark=True, yex="shocked", say="…يا ولدي", sx=0.7, sy=0.24), music_cut="tension", sfx=[SFX("heartbeat", 0, -10)])
b("تركض الى الشرفة", LL("night", dark=True, yex="scared", pose="walk", lbl="لا أحد", ly=0.3, lc=CORC))
b("فتبدا تكتب", LL("wall"))
b("حتى لا تنسى", LL("wall", yex="sad"))
b("وهذا ايضا معروف", AR("في العزلة الطويلة… يرى الناس ويسمعون ما ليس موجودًا", size=44), cap=False)
b("البحار جوشوا", LL("sea"))
b("لكن الوحدة", FZ(big="لكن الوحدة…", small="لا تتعب العقل فقط", ex="worried"))
b("حلل باحثون", DD("fact", base=0.7, head="148 دراسة · أكثر من 300 ألف إنسان", bars=[["علاقات ضعيفة", 0.55, "#ff8a7a"], ["علاقات قوية", 0.82, "#9af09a"]], vals=["", "فرصة بقاء أعلى ~50%"]))
b("ويقول تقرير", AR("تقرير الجراح العام الأمريكي — 2023", size=54), cap=False)
b("ان اثر الانقطاع", AR("الانقطاع عن الناس… كتدخين ما يصل إلى 15 سيجارة يوميًا", size=44, coral=True), cap=False)
b("انت لا تدخن", FZ(big="أنت لا تدخن…", small="لكن وحدتك تفعل", ex="sad"))
b("وما زال امامك", FZ(big="وما زال أمامك…", small="أخطر اكتشاف", ex="scared"), music_cut="tension")
b("وتذكر صاحب الرسالة", LL("note", lbl="صاحب الرسالة… ستعرفه قبل النهاية", ly=0.12, lc=GOLDC))
# ---- the dam ----
b("في شارع المتنبي تقع", LL("books", pose="stand", yex="worried", lbl="كتاب عن سدود العراق", ly=0.88, lc=GOLDC))
b("وتقرا شيئا", FZ(big="شيء يجمّد دمك", ex="shocked"), sfx=[SFX("stinger", 0.1, -8)])
b("سد الموصل على بعد", LL("map", lbl="نحو 400 كم شمالًا", ly=0.4, lc=GOLDC))
b("مبني فوق صخور", LL("dam"))
b("ولهذا يحقن", LL("dam", grout=True, lbl="حقن بلا توقف منذ الثمانينيات", ly=0.1, lc=GOLDC))
b("سنة الفين وست", AR("2006 — فيلق المهندسين الأمريكي: «أخطر سد في العالم»", size=44), cap=False)
b("واليوم لا احد", LL("dam", lbl="…ولا أحد يحقنه", ly=0.1, lc=CORC))
b("الفراغات تحته", LL("dam", crack=True, decay=1, lbl="ليس: هل ينهار؟ بل: متى؟", ly=0.1, lc=CORC), sfx=[SFX("impact", 1.0, -10)])
b("ووفق دراسة اوروبية", LL("map", flood=True, lbl="الموصل: أقل من ساعتين", ly=0.4, lc=CORC))
b("وتصل الى بغداد", LL("map", flood=True, you=True, lbl="بغداد: ~3.5 أيام · حتى 8 أمتار", ly=0.4, lc=CORC))
b("المدينة التي صارت", FZ(big="المدينة التي صارت لك…", small="لن تبقى لك", ex="sad"), music_cut="sad")
b("تدخل بيتك وتنظر", LL("family", you=True))
b("امك تبتسم", LL("family"))
b("تاخذ الصورة", LL("family", you=True, lbl="هل ستعود؟", ly=0.12))
# ---- radio ----
b("تلك الليلة توصل", LL("radio", lantern=True), music_cut="tension")
b("تشويش", LL("radio", lantern=True, yex="worried", lbl="تشويش… تشويش…", ly=0.16))
b("تمر ليلة", LL("radio", lantern=True, pose="sad", yex="sad", lbl="ليلة… ليلتان… أسبوع", ly=0.16))
b("وفي الليلة الثامنة", LL("radio", lantern=True, pose="stand", yex="shocked"), sfx=[SFX("stinger", 0.4, -8)])
b("ثم كلمة واحدة", LL("radio", lantern=True, yex="shocked", say="…الموصل", sx=0.6, sy=0.22), sfx=[SFX("heartbeat", 0, -10)])
b("تخرج الرسالة", LL("note", lbl="…والطرف الممزق", ly=0.12, lc=GOLDC))
b("وفي الفجر تملا", LL("road", tod="dawn", sign="الموصل 400 كم"), in_=DIP, music_cut="hopeful")
b("اربعمئة كيلومتر", LL("road", tod="day", sign="الموصل 300 كم"))
b("تمر بسامراء", LL("road", tod="day", sign="سامراء — تكريت"))
b("وكلما اقتربت", FZ(big="وماذا لو كان الصوت…", small="من خيالك أيضًا؟", ex="worried"), music_cut="tension")
# ---- Mosul: the answer ----
b("وحين تدخل الموصل", LL("street", tod="dusk", grass=0.6, yex="awe", pose="walk", yx=0.3, lbl="الموصل — مع الغروب", ly=0.16), in_=DIP)
b("اذا قرات هذا فانت لست وحدك", LL("note", full=True, tod="dusk"), sfx=[SFX("shimmer", 0.1, -8)], music_cut="hopeful")
b("تقف امام الورقة", LL("note", full=True, you=True, yex="shocked", tod="dusk"))
b("والان تعرف الجواب", FZ(big="والآن تعرف الجواب", ex="awe"))
b("من خلف الباب", LL("meet", tod="dusk", walk=True))
b("استيقظت مثلك", LL("meet", tod="dusk", yex="awe", nex="smile", npose="explain"))
b("فكتبت رسائل", LL("meet", tod="dusk", note=True, nex="smile", npose="explain", lbl="رسائل على أبواب الحي", ly=0.16))
b("ومن هناك صارت", LL("radio", lantern=True, y=False, lbl="تنادي كل ليلة…", ly=0.16))
b("والريح مزقت", LL("note", lbl="والريح… مزقت رسالتك", ly=0.12, lc=GOLDC))
b("لستما اخر", LL("meet", tod="dawn", yex="joy", nex="joy", pose="cheer", npose="cheer"))
b("بل اول اثنين", LL("meet", tod="dawn", yex="smile", nex="smile", lbl="أول اثنين… في عالم جديد", ly=0.16, lc=GOLDC))
# ---- what's real: Ishi ----
b("والان ما الحقيقي", FZ(big="ما الحقيقي في هذه القصة؟", ex="thinking"), in_=FLASH, music_cut="calm")
b("في التاسع والعشرين", LL("ishiOut", lbl="29 أغسطس 1911", ly=0.12, lc="#2a1a0a"))
b("كان اخر من", LL("ishi", lbl="آخر من عُرف من شعب الياهي", ly=0.2))
b("عاش وحده قرابة", LL("ishi", pose="sad", lbl="وحيدًا… قرابة 3 سنوات", ly=0.2))
b("ولم يقل اسمه", AR("لم يقل اسمه أبدًا… فسمّوه «إيشي»: أي «رجل»", size=48), cap=False)
b("لقد كان اخر", LL("ishi", lbl="آخر إنسان في عالمه", ly=0.2))
b("ومع ذلك خرج", LL("ishiOut", lbl="…إلى الناس", ly=0.12, lc="#2a1a0a"))
b("عاش بعدها", AR("عاش نحو 5 سنوات في متحف جامعة كاليفورنيا", size=48), cap=False)
b("وتوفي بالسل", LL("ishi", pose="sad", lbl="توفي بالسل — 25 مارس 1916", ly=0.2))
b("فالانسان يستطيع", FZ(big="بلا كهرباء… بلا هاتف… بلا مدينة", ex="thinking"))
b("لكنه لا يستطيع", FZ(big="لكن ليس طويلًا…", small="بلا أحد", ex="sad"))
b("اذا وصلت الى هنا", ins("likesub", label="حتى لا تفوتك قصة"), cap=False, music_cut="hopeful")
b("وفي الحلقة القادمة", FZ(big="قصة جديدة… أغرب مما تتخيل", small="الحلقة القادمة", ex="smirk"))
b("والان سؤالي", FZ(big="هل تخيلت ذلك حقًا؟", small="ومن أول شخص كنت ستبحث عنه؟", ex="thinking"))
b("اكتب جوابك", LL("meet", tod="dawn", yex="smile", nex="smile", lbl="وشاركها مع صديق ❤️", ly=0.16, lc=GOLDC))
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
story = {"title": "ماذا لو استيقظت… فوجدت نفسك آخر إنسان على الأرض؟", "duration": DUR, "shots": shots, "music": music, "sfx": []}
json.dump(story, open(f"{PROJ}/story/shots.json", "w"), ensure_ascii=False, indent=1)
d = [s["end"] - s["start"] for s in shots]; d.sort()
print(len(shots), "shots; median", round(d[len(d) // 2], 2), "min", round(d[0], 2), "max", round(d[-1], 2))
print("music:", [(m["mood"], round(m["start"]), round(m["end"])) for m in music])

