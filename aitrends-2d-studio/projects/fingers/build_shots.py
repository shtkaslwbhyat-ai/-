"""Build story/shots.json for the seeing-fingers video from a storyboard of anchor phrases -> templates."""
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
G = lambda sc, **kw: ins("fng", sc=sc, **kw)
FZ = lambda **kw: ins("frz", sc="answer", **kw)
b("تنقطع الكهرباء", dict(tpl="title", lines=["ماذا لو رأيت بأصابعك…", "لا بعينيك؟"]), bars="scope", cap=False, sfx=[SFX("riser", 0, -12)])
b("فتلمس الجدار", G("wall", see=True, label="بيروت — انقطاع الكهرباء"), sfx=[SFX("shimmer", 0.4, -10)])
b("ماذا لو رايت باصابعك", G("wall", see=True, lit=True, ex="awe", cam=IN))
b("وفي اخر الحلقة ستعرف", G("brain", mode="both", lbl="في آخر الحلقة: من الذي يرى فيك حقًا؟"))
b("وفي هذه القصة شيء حقيقي", FZ(big="وفي القصة شيء حقيقي فعلًا…", small="في آخر الفيديو"))
b("لكن العلم يقول", G("brain", mode="eye", lbl="عيناك لا تريان وحدهما"))
b("في عام الف وتسعمئة وتسعة وستين", G("chair", doc=True, name="بول باخ إي ريتا — 1969"), in_=DIP, music_cut="calm")
b("في ظهر الكرسي", G("chair", cam=IN))
b("ما تراه الكاميرا", G("chair", cup=True))
b("وبعد تدريب", G("brain", mode="back", lbl="رأوا… بظهورهم"))
b("العين باب فقط", FZ(big="العين باب فقط…", small="والذي يرى هو الدماغ"))
b("واذا كنت تريد ان تعرف", ins("likesub", label="اضغط إعجاب واشترك"), sfx=[SFX("pop", 0.3, -10)])
b("في تلك الليلة", G("wall", see=True, lit=True), music_cut="hopeful")
b("فترى في راسك البيت", G("wall", see=True, lit=True, ex="awe", cam=IN))
b("والكهرباء تنقطع كثيرا", G("guide"))
b("تمسك يد امك", G("guide", label="تقود أمك إلى المطبخ"))
b("وفي الصباح تطلب", G("bear"))
b("تمد يدك", G("bear", got=True))
b("سلمى تصرخ", G("bear", got=True, say=True))
b("وتقرا كتاب المدرسة", G("read"))
b("وفي امتحان الرسم", G("rose"))
b("ثم ترسمها", G("rose", draw=True))
b("المعلم يرفع رسمتك", G("rose", board=True))
b("وفي رحلة المدرسة", G("grotto", m="dark", label="مغارة جعيتا"), sfx=[SFX("impact", 0.6, -10)])
b("الصف كله يصرخ", G("grotto", m="dark"))
b("تلمس الصخر البارد", G("grotto", m="dark", see=True))
b("تقول امسكوا", G("grotto", m="lead", say=True))
b("وتخرج بهم", G("grotto", m="out"))
b("وصديقك ادم يهمس", G("grotto", m="out", say=True))
b("وعلى شاطئ الرملة البيضاء", G("beach", m="look", label="شاطئ الرملة البيضاء"))
b("تدخل يدك في الرمل", G("beach", m="dig"))
b("امك تعانقك", G("beach", m="hug", say=True))
b("هذه اجمل قدرة", bl("أجمل قدرة في العالم…", "archive", size=56), cap=False)
b("وتذكر في اخر القصة", FZ(big="وتذكّر: في آخر القصة شيء حقيقي…", small="أغرب من كل هذا"))
b("لكن اصابعك لا تعرف", bl("لكن… أصابعك لا تعرف متى تتوقف", "archive", coral=True, size=52), cap=False, music_cut="tension")
b("وتبدا المشكلة الاولى", da(value="1", label="المشكلة الأولى: كل لمسة صورة", size=160), sfx=[SFX("impact", 0.2, -12)])
b("في شارع الحمرا", G("shake", label="شارع الحمرا"))
b("فترى في راسك كفه", G("shake", close=True))
b("تركب الباص", G("bus"))
b("تترك العمود", G("bus", drop=True), sfx=[SFX("whoosh", 0.2, -12)])
b("وفي المدرسة تلمس مقبض", G("class", desk=True, lbl="مقبض الباب… كل الأيدي"))
b("وتلمس دفتر صديقك", G("read"))
b("فينظر اليك بغضب", G("shake", label="لا تلمس أشيائي!"))
b("وفي البيت تمد يدك", G("hummus"))
b("كل شيء تلمسه", FZ(big="كل شيء تلمسه يصير صورة…", small="حتى لو لم ترد أن تراه"))
b("وفي الليل الغطاء", G("bed"))
b("عيناك مغمضتان لكن", G("bed", wide=True, cam=IN))
b("فلا تنام", G("bed", wide=True, lbl="فلا تنام"))
b("تلبس قفازين", G("gloves", lbl="القفازان… فيهدأ كل شيء"))
b("لكنك لا تستطيع", G("gloves"))
b("وهنا تبدا المشكلة الثانية", da(value="2", label="المشكلة الثانية: عيناك تضعفان", size=160), sfx=[SFX("impact", 0.2, -12)])
b("في الصف تنظر", G("class", blur=7))
b("الالوان تبهت", G("class", blur=10))
b("ثم تلمس الطاولة", G("class", blur=10, desk=True))
b("اصابعك ترى اكثر", FZ(big="أصابعك ترى أكثر…", small="وعيناك تريان أقل"))
b("وفي الملعب", G("ball"), sfx=[SFX("impact", 0.85, -10)])
b("وتنزل الدرج", G("stairs"))
b("وصرت تمشي", G("stairs", wall=True, lbl="كأنك في الظلام… والشمس فوقك"))
b("ولهذا اصل في العلم", bl("ولهذا أصل في العلم", "archive", size=56), cap=False, music_cut="calm")
b("في عام الفين وثمانية", G("blind", days=True, name="جامعة هارفارد — 2008"), in_=DIP)
b("وعلموهم طريقة برايل", G("blind", braille=True))
b("وهذه الحروف لها قصة", G("braille", lbl="حروف بارزة… تُقرأ بالأصابع"))
b("اخترعها فتى فرنسي", G("braille", boy=True, name="لويس برايل"))
b("وحين صار في الخامسة عشرة", G("braille", boy=True, lbl="ست نقاط فقط"))
b("وما زال المكفوفون", G("braille", lbl="ما زالت تُقرأ حتى اليوم"))
b("وبعد خمسة ايام فقط", G("cortex", mode="on"))
b("وحين عطل العلماء", G("cortex", mode="tms"))
b("وبعد يوم واحد", G("cortex", mode="back"))
b("الدماغ لا يترك", FZ(big="الدماغ لا يترك جزءًا بلا عمل…", small="بل يعطيه لمن يحتاجه"))
b("وانت اعطيته", G("wall", see=True, lit=True, ex="worried"))
b("وتذكر في اخر الحلقة", FZ(big="في آخر الحلقة:", small="من الذي يرى فيك حقًا؟"))
b("وما زال امامك", bl("وما زال أمامك أغرب جزء…", "archive", size=56), cap=False)
b("وتاتي المشكلة الثالثة", da(value="3", label="المشكلة الثالثة: بلا ألوان", size=160), music_cut="sad", sfx=[SFX("impact", 0.2, -12)])
b("يوم عيد ميلاد سلمى", G("bday", m="run"))
b("تنظر فلا ترى", G("bday", m="gray"))
b("تمد يدك وتلمس", G("bday", m="touch"))
b("لكن الاصابع لا ترى", FZ(big="الأصابع لا ترى الألوان"))
b("سلمى تسال", G("bday", m="ask"))
b("وانت لا تعرف لونه", G("bday", m="ask", lbl="ولا تعرف لونه…"))
b("وهنا ياتي الثمن", bl("وهنا يأتي الثمن…", "archive", coral=True, size=60), cap=False, sfx=[SFX("impact", 0.2, -12)])
b("تذهب مع امك", G("clinic", m="exam"))
b("تفحص عينيك طويلا", G("clinic", m="say"))
b("المشكلة ليست في عينيك", G("brain", mode="both", lbl="المشكلة… في الدماغ"))
b("في دماغك شاشة واحدة", G("screen", mode="two"))
b("كلما اعطيت الشاشة", G("screen", mode="finger"))
b("واذا بقيت هكذا", G("screen", mode="finger", lbl="ترى بأصابعك كل شيء… ولا ترى بعينيك شيئًا"))
b("تخرج من العيادة", G("clinic", m="out"))
b("وهذا ايضا له قصة", bl("وهذا أيضًا له قصة حقيقية", "archive", size=54), cap=False, in_=DIP, music_cut="calm")
b("امراة كفيفة", G("stroke", name="امرأة كفيفة منذ الولادة"))
b("ثم اصابتها جلطة", G("stroke", lost=True))
b("هي لا ترى اصلا", FZ(big="هي لا ترى أصلًا…", small="فماذا خسرت؟"))
b("خسرت القراءة", G("stroke", lost=True, lbl="خسرت القراءة بأصابعها"))
b("كتب عنها علماء", G("stroke", lost=True, name="دراسة أمريكية — 2000"))
b("اصابعها كانت تقرا", G("cortex", mode="on", lbl="تقرأ… بجزء الرؤية"))
b("تجلس على كورنيش بيروت", G("rail", m="touch", label="كورنيش بيروت — صخرة الروشة"), music_cut="sad")
b("ثم تفتح عينيك", G("rail", m="gray"))
b("يد ترى البحر", FZ(big="يدٌ ترى البحر كله…", small="وعينان لا تريان لون الشمس"))
b("عليك ان تختار", G("rail", m="choose", lbl="عليك أن تختار"))
b("تلبس القفازين", G("gloves"), music_cut="hopeful")
b("يوما بعد يوم", G("rail", m="color", lbl="تعود الألوان…"))
b("وتعود الى سلمى", G("bday", m="color"))
b("وتقول لها", G("bday", m="color", say=True))
b("لكنك تحتفظ", bl("لكنك تحتفظ بشيء واحد…", "archive", size=54), cap=False)
b("حين تنقطع الكهرباء", G("guide", label="قفاز واحد… لدقيقة"))
b("والان تعرف الجواب", bl("الجواب الموعود", "archive"), cap=False, in_=DIP, sfx=[SFX("stinger", 0.1, -10)])
b("الذي يرى فيك", G("brain", mode="both", lbl="الذي يرى فيك… دماغك"))
b("العينان بابان", FZ(big="العينان بابان فقط…", small="والدماغ يفتح الشاشة لمن يطرق"))
b("والان ما الحقيقي", bl("والآن… ما الحقيقي في هذه القصة؟", "archive", size=56, str2="الحقيقة", at2=0.6), cap=False, music_cut="calm", sfx=[SFX("riser", 0, -12)])
b("رجل امريكي اسمه", G("everest", name="إريك فاينماير"), in_=DIP)
b("وفي عام الفين وواحد", G("everest", top=True, lbl="2001: أول كفيف على قمة إفرست"))
b("وبعد ذلك جرب", G("brainport", lbl="جهاز BrainPort"))
b("كاميرا صغيرة", G("brainport", tongue=True))
b("ومع التدريب", G("brainport", ball=True))
b("لسانه صار بابا", G("brainport", climb=True, lbl="لسانه صار بابًا جديدًا"))
b("قصتك خيال", FZ(big="قصتك خيال…", small="لكن أن يرى الدماغ بغير العين… حقيقة"))
b("اذا اعجبتك القصة", ins("likesub", label="إعجاب • اشتراك • جرس • شارك"), sfx=[SFX("pop", 0.3, -10)])
b("وفي الحلقة القادمة", bl("قصة جديدة… أغرب مما تتخيل", "archive", str2="الحلقة القادمة", at2=0.8, size=54), cap=False, sfx=[SFX("riser", 0, -12)])
b("والان سؤالنا لك", G("rail", m="color", label="هل أنت من بيروت؟"))
b("اكتب لنا", FZ(big="من أي مدينة تشاهدنا؟", small="ولو رأيت بأصابعك يومًا… ماذا ستلمس أولًا؟"))
b("وشارك القصة", ins("likesub", label="شارك القصة مع صديق يلمس كل شيء"))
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
story = {"title": "ماذا لو رأيت بأصابعك… لا بعينيك؟", "duration": DUR, "shots": shots, "music": music, "sfx": []}
json.dump(story, open(f"{PROJ}/story/shots.json", "w"), ensure_ascii=False, indent=1)
d = [s["end"] - s["start"] for s in shots]; d.sort()
print(len(shots), "shots; median", round(d[len(d) // 2], 2), "min", round(d[0], 2), "max", round(d[-1], 2))
print("music:", [(m["mood"], round(m["start"]), round(m["end"])) for m in music])
