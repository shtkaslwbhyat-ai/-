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
PRESS = lambda xs=(0.62, 0.74, 0.86): [C("REPORTER", x, "stand", "surprised", -1, s=1.25) for x in xs]
b("تستيقظ صباحا علي اضواء", dict(tpl="title", lines=["ماذا لو كنت آخر طفل", "على وجه الأرض؟"]), bars="scope", cap=False, sfx=[SFX("riser", 0, -12)])
b("تزيح الستاره فتري", ins("flashwin", label="مئات الكاميرات"), sfx=[SFX("shimmer", 0.4, -10)])
b("وفي التلفاز يقول المذيع", ins("tvnews"))
b("ماذا لو كنت اخر طفل", bl("ماذا لو كنت آخر طفل على وجه الأرض… والعالم كله يراقبك؟", "archive", size=54), cap=False, sfx=[SFX("stinger", 0.1, -10)])
b("منذ سنوات لم يولد", da(value="0", label="مولود جديد منذ سنوات", size=220, color="coral"))
b("وانت الاصغر بين كل البشر", fc("YOUKID", "home", "surprised", side=0.0))
b("فصار كل شيء يدور حولك", st("city", [C("YOUKID", 0.5, "stand", "surprised", 1, s=1.4)] + PRESS((0.25, 0.7, 0.82)), so=dict(mood="day"), cam=PULL))
b("في البدايه يبدو الامر رائعا", st("home", [C("YOUKID", 0.45, "laugh", "laugh", 1, s=1.4)], cam=PUSH, labels=[L("🎁 🎁 🎁", y=0.22, box=True)]), music_cut="hopeful")
b("ويقف القطار امام بيتك", ins("station", label="قطار لأجلك وحدك"))
b("وتفتح لك مدرسه كامله", st("classroom", [C("YOUKID", 0.5, "sit", "smile", 1, chair=True, s=1.3), C("TEACHER", 0.2, "explain", "smile", 1, s=1.4), C("MAYA", 0.82, "stand", "smile", -1, s=1.4)], cam=PUSH, labels=[L("تلميذ واحد", x=0.5, y=0.2, box=True)]))
b("هذا خيال لكن اجزاء", bl("هذا خيال… لكن أجزاء منه تحدث الآن", "archive", coral=True), cap=False)
b("وفي اخر هذه الحلقه ستعرف", bl("في آخر الحلقة: حب… أم سجن؟", "archive", size=62), cap=False)
b("في شهر مارس من عام الفين واربعه وعشرين", da(value="مارس 2024", label="كوريا الجنوبية", size=170), in_=DIP, music_cut="calm")
b("دخلت طفله صغيره الي مدرسه", sc("classroom", [C("KRKID", 0.5, "walk", "smile", 1, s=1.25)], cam=PUSH, labels=[L("غونوي — قرب دايغو", y=0.18, box=True)]))
b("كان ذلك حفل دخول", sc("classroom", [C("KRKID", 0.5, "stand", "smile", 1, s=1.25), C("TEACHER", 0.25, "stand", "smile", 1, s=1.4), C("MAYA", 0.78, "stand", "smile", -1, s=1.4)], cam=DRIFT, labels=[L("حفل الصف الأول", y=0.18, box=True)]))
b("لكن الحفل كان لها وحدها", da(value="1", label="تلميذة جديدة فقط", size=240))
b("وذكرت التقارير يومها", da(value="عشرات المدارس", label="حفل دخول بتلميذ واحد", size=130))
b("وفي عام الفين وخمسه وعشرين اقامت", sc("classroom", [C("YOUKID", 0.5, "stand", "neutral", 1, s=1.2), C("MOM", 0.3, "stand", "smile", 1, s=1.4), C("DAD", 0.7, "stand", "smile", -1, s=1.4)], cam=PUSH, labels=[L("غوانغجو 2025 — مدرسة عمرها 118 عامًا", y=0.18, box=True)]))
b("بل ان بعض المدارس الصغيره", sc("classroom", [C("GRANNY", 0.35, "sit", "smile", 1, chair=True, s=1.35), C("GRANNY", 0.6, "sit", "smile", 1, chair=True, s=1.35, look=-1)], cam=PUSH, labels=[L("جدّات في الصف الأول", y=0.18, box=True)]))
b("وفي اليابان انتشرت في العالم", ins("station", label="محطة كيو شيراتاكي — هوكايدو"))
b("قيل ان شركه القطارات", ins("station", label="«مفتوحة لطالبة واحدة؟»", cam=IN))
b("وفعلا اغلقت المحطه", da(value="مارس 2016", label="أُغلقت المحطة بعد تخرجها", size=150))
b("لكن تقارير اخري قالت", da(value="قصة بُسّطت", label="الإغلاق كان مقررًا أصلًا", size=140, color="coral"))
b("فحتي القصه الجميله", ins("tvnews", ticker="العالم يراقب… والقصة تتغير"))
b("واذا اعجبتك القصه حتي الان", ins("likesub", label="أعجبتك القصة؟"), sfx=[SFX("pop", 0.3, -10)])
b("وهنا تبدا المشكله", bl("وهنا تبدأ المشكلة", "archive", coral=True), cap=False, music_cut="tension")
b("تدخل مدرستك الكبيره", st("classroom", [C("YOUKID", 0.5, "walk", "neutral", 1, s=1.3)], cam=PULL))
b("مقاعد كثيره وكلها فارغه", fc("YOUKID", "classroom", "sad", side=0.0))
b("تخرج الي الفسحه ومعك", st("city", [C("YOUKID", 0.5, "stand", "sad", 1, s=1.3, prop="ball")], so=dict(mood="day"), cam=PUSH))
b("الكبار يصفقون لك", st("city", [C("YOUKID", 0.45, "stand", "sad", 1, s=1.3)] + PRESS((0.65, 0.77, 0.89)) + [C("MINISTER", 0.2, "laugh", "laugh", 1, s=1.5)], so=dict(mood="day"), cam=DRIFT))
b("وفي عيد ميلادك تمتلئ", ins("cake", label="عيد ميلاد… كل الضيوف كبار"))
b("تطفئ الشموع وحدك", ins("flashwin", label="ألف هاتف يصوّر"))
b("وفي الليل تسال امك", st("bedroom", [C("YOUKID", 0.42, "sit", "sad", 1, s=1.3), C("MOM", 0.6, "stand", "worried", -1, s=1.5)], so=dict(mood="night"), cam=PUSH, labels=[L("«لماذا ينظر إليّ الجميع؟»", y=0.18, box=True, at=0.6)]))
b("والارقام الحقيقيه تقترب", bl("والأرقام الحقيقية تقترب من الخيال", "archive"), cap=False, in_=DIP, music_cut="calm")
b("فمعدل الخصوبه يعني", da(value="معدل الخصوبة", label="أطفال لكل امرأة في المتوسط", size=140))
b("ولكي يبقي عدد السكان", da(value="≈ 2", label="لكي يبقى عدد السكان ثابتًا", size=200))
b("اما في كوريا الجنوبيه فقد هبط", ins("fertbars"))
b("ثم ارتفع قليلا", da(value="0.72 ← 0.75", label="أول ارتفاع منذ 9 سنوات", size=150))
b("وفي العام الدراسي الفين", ins("schoolgrid"))
b("وفي اليابان ولد عام", da(value="686,061", label="مولودًا في اليابان 2024 — الأقل منذ 1899", size=150, color="coral"))
b("ونقص عدد سكان اليابان", da(value="18 عامًا", label="والسكان يتناقصون", size=170))
b("وكان الخبراء يتوقعون", da(value="15 عامًا أبكر", label="مما توقع الخبراء", size=150, color="coral"))
b("وقبل هذه الارقام بسنوات", sc("studio", [C("PDJAMES", 0.5, "explain", "thinking", 1, s=1.6)], cam=PUSH, labels=[L("بي دي جيمس — 1992", y=0.18, box=True)]))
b("عالم توقف فيه البشر", ins("news", head="أطفال البشر — رواية وفيلم", who="PDJAMES"))
b("لكنها قصه خياليه", bl("خيال… أما ما سيأتي فحقيقي", "archive", coral=True), cap=False)
b("وفي قصتنا تزداد الامور غرابه", ins("dolls", you=1, board="فصلك", label="دمى بحجم الأطفال"), music_cut="tension")
b("وهذا ايضا حدث فعلا", bl("وهذا أيضًا حدث فعلًا", "archive"), cap=False)
b("في قريه ناغورو", sc("city", [C("AYANO", 0.5, "walk", "neutral", 1, s=1.5)], so=dict(mood="dusk"), cam=DRIFT, labels=[L("ناغورو — شيكوكو، اليابان", y=0.18, box=True)]))
b("بعد ان انهي اخر تلميذين", da(value="2012", label="آخر تلميذين… ثم أُغلقت المدرسة", size=200))
b("وكانت امراه من اهل القريه", sc("home", [C("AYANO", 0.5, "explain", "smile", 1, s=1.6)], cam=PUSH, labels=[L("تسوكيمي أيانو", y=0.18, box=True)]))
b("صنعت اول دميه علي صوره", sc("city", [C("AYANO", 0.35, "stand", "smile", 1, s=1.4), C("GRANDPA", 0.6, "stand", "neutral", -1, s=1.4)], so=dict(mood="day"), cam=PUSH, labels=[L("دمية على صورة أبيها", x=0.6, y=0.2, box=True)]))
b("ثم امتلات القريه بالدمي", da(value="دمى > سكان", label="بضعة وعشرون بالغًا فقط", size=150))
b("وفي فصل المدرسه المغلقه", ins("dolls", board="ناغورو"))
b("ومنها دميتان صنعهما", ins("dolls", board="آخر تلميذين", n=2, cam=IN))
b("بل تقيم القريه كل عام", st("city", [C("AYANO", 0.3, "walk", "smile", 1, s=1.3), C("PLAIN", 0.55, "stand", "neutral", -1, s=1.2), C("PLAIN", 0.75, "stand", "neutral", -1, s=1.2)], so=dict(mood="day"), cam=DRIFT, labels=[L("يوم رياضي… للناس والدمى", y=0.18, box=True)]))
b("فتجلس انت في فصلك", ins("dolls", you=1, board="فصلك", expr="sad"))
b("والكاميرات تصورك وانت تكلم", ins("tvnews", ticker="الطفل الأخير يكلّم دمية"))
b("وتبدا تشتاق الي اشياء", fc("YOUKID", "classroom", "sad", side=0.3, rimSide=1))
b("والان الي المفاجاه", bl("المفاجأة", "archive"), cap=False, in_=DIP, music_cut="calm")
b("هل يمكن ان يصبح طفل حقيقي", bl("هل يصبح طفل حقيقي… معرضًا؟", "archive", coral=True), cap=False)
b("في الثامن والعشرين من مايو", da(value="28 مايو 1934", label="أونتاريو — كندا", size=150))
b("خمس اخوات في ولاده واحده", ins("quintland", label="توائم ديون الخماسية"))
b("فصرن اشهر اطفال في العالم", ins("news", head="أشهر أطفال في العالم", who="SALMA"))
b("صورهن في الصحف", da(value="الكساد الكبير", label="والناس تبحث عن خبر سعيد", size=150))
b("وفي عام الف وتسعمئه وخمسه وثلاثين", da(value="1935", label="قانون الوصاية: أطفال الدولة", size=200, color="coral"))
b("فاخذن من والديهن", sc("home", [C("MOM", 0.3, "stand", "sad", 1, s=1.5), C("DAD", 0.45, "stand", "sad", 1, s=1.5), C("DOC", 0.72, "stand", "neutral", -1, s=1.5)], cam=PUSH))
b("ثم حدث شيء لا يصدق", ins("quintland"), sfx=[SFX("impact", 0.2, -10)])
b("وسمي الناس المكان", ins("quintland", label="كوينتلاند", cam=IN))
b("وبحسب مجله سميثسونيان", da(value="≈ 3,000,000", label="متفرج (1934 – 1943)", size=150, color="coral"))
b("وتقول بعض التقديرات", da(value="مئات الملايين $", label="للمقاطعة — بعض التقديرات", size=130))
b("وبقين تحت وصايه الحكومه", da(value="حتى 1943", label="تحت وصاية الحكومة", size=160))
b("وبعد عقود طويله في عام", da(value="1998", label="أونتاريو تدفع تعويضًا بالملايين", size=200, color="coral"))
b("وهنا المفاجاه الكبري", bl("يراك الجميع… ولا يعرفك أحد", "archive"), cap=False, sfx=[SFX("stinger", 0.1, -10)])
b("اما الثمن غير المتوقع", bl("الثمن: طفولة بلا سرّ واحد", "archive", coral=True), cap=False, music_cut="sad")
b("انه ان تخسر طفولتك", ar(hero=True, heroC="YOUKID", pose="stand", expr="sad", n=40, cards=["لعب أمام المتفرجين", "بكاء أمام كاميرا", "بلا سرّ"], cardsX=[0.2, 0.5, 0.8], gap=0.8))
b("وان يصير كل خطا", ins("tvnews", ticker="عاجل: الطفل الأخير أوقع كوبًا!"))
b("والان الي ما وعدتك به", bl("الجواب الموعود", "archive"), cap=False, in_=DIP, sfx=[SFX("stinger", 0.1, -10)], music_cut="hopeful")
b("هل ان يراقبك العالم كله", da(value="حب… أم سجن؟", label="", size=160))
b("الجواب الاهتمام ليس حبا", da(value="الحب ← أن يعرفك أحد", label="الاهتمام ← أن ينظر إليك الجميع", size=100))
b("والطفل يحتاج صديقا واحدا", da(value="1 > 1,000,000", label="صديق واحد… أكثر من مليون يصفقون", size=150))
b("وحكايه التوائم الخمس", ins("quintland", label="بيت عادي… وباب يُغلق"))
b("وفي اخر قصتنا تغلق انت", ins("flashwin", label="أطفئوا الكاميرات يومًا واحدًا"))
b("ثم تخرج الي الحديقه", st("city", [C("YOUKID", 0.4, "stand", "smile", 1, s=1.3, prop="ball"), C("OLDNEIGH", 0.6, "stand", "smile", -1, s=1.5)], so=dict(mood="day"), cam=PUSH, labels=[L("«العب معي»", y=0.18, box=True, at=1.2)]))
b("فيضحك ويركض خلفها", st("city", [C("YOUKID", 0.38, "laugh", "laugh", 1, s=1.3), C("OLDNEIGH", 0.62, "walk", "laugh", -1, s=1.5)], so=dict(mood="day"), cam=DRIFT))
b("وينظر الناس من خلف", fc("YOUKID", "city", "laugh", side=0.0))
b("واذا استمتعت بهذه القصه", ins("likesub", label="إعجاب + اشتراك + شاركها مع صديق طفولتك"), sfx=[SFX("pop", 0.3, -10)])
b("وفي الحلقه القادمه", bl("ماذا لو قدرت تتنفس تحت الماء… مثل السمك؟", "archive", str2="الحلقة القادمة", at2=0.8, size=56), cap=False, sfx=[SFX("riser", 0, -12)])
b("والان سؤال الحلقه", dict(tpl="endscreen", q="لو خُيّرت: مركز العالم كله… حتى لو كنت وحدك؟", cast=["YOUKID", "KRKID", "AYANO", "OLDNEIGH", "MOM", "REPORTER"]), in_=FADE, cap=False)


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
story = {"title": "ماذا لو كنت آخر طفل على وجه الأرض؟", "duration": DUR, "shots": shots, "music": music, "sfx": []}
json.dump(story, open(f"{PROJ}/story/shots.json", "w"), ensure_ascii=False, indent=1)
d = [s["end"] - s["start"] for s in shots]; d.sort()
print(len(shots), "shots; median", round(d[len(d) // 2], 2), "min", round(d[0], 2), "max", round(d[-1], 2))
print("music:", [(m["mood"], round(m["start"]), round(m["end"])) for m in music])
