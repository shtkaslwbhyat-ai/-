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
G = lambda sc, **kw: ins("power", sc=sc, **kw)
b("تضغط انبوب المعجون", dict(tpl="title", lines=["ماذا لو صارت قوتك بلا حدود…", "إلا حدًّا واحدًا؟"]), bars="scope", cap=False, sfx=[SFX("riser", 0, -12)])
b("فينفجر في وجهك", G("paste"), sfx=[SFX("impact", 0.1, -10)])
b("ماذا لو صارت قوتك", bl("ماذا لو صارت قوتك بلا حدود… إلا حدًّا واحدًا؟", "archive", size=52), cap=False)
b("وفي اخر الحلقه ستعرف", G("crack", label="في آخر الحلقة: ما هو هذا الحدّ؟"))
b("الذي لا تستطيع قوتك", G("brake"))
b("انت تسكن في الرياض", G("sky", label="الرياض"))
b("وهذا الصباح امسكت مقبض", G("handle"), sfx=[SFX("pop", 0.8, -10)])
b("هذا خيال", bl("هذا خيال… لكن طفلًا حقيقيًا وُلد بعضلات لا تشبه عضلات أحد", "archive", coral=True, size=46), cap=False)
b("ولد في المانيا ولاحظ", G("baby", label="ألمانيا"), in_=DIP, music_cut="calm")
b("وحين فحصوه بالاشعه", G("baby", cam=IN, label="عضلات بضعف الحجم تقريبًا"))
b("وفي عام الفين واربعه نشر", sc("studio", [C("SCHUELKE", 0.5, "explain", "smile", 1, s=1.6)], cam=PUSH, labels=[L("ماركوس شولكه وزملاؤه — 2004", y=0.18, box=True)]))
b("ففي جسم كل انسان ماده", da(value="الميوستاتين", label="مادة تكبح نمو العضلات", size=150))
b("وظيفتها ان تقول للعضلات", G("stop"))
b("اما هذا الطفل فجسمه", G("stop", off=True, cam=IN))
b("وامه نفسها كانت عداءه", da(value="أمه: عدّاءة سابقة", label="", size=130))
b("والامر نفسه معروف في سلاله", G("cow"))
b("وفي عام الفين وسبعه درس", G("whippet"))
b("فوجدوا ان الكلاب التي تحمل", G("whippet", cam=IN, label="نسخة واحدة: بين الأسرع"))
b("اما التي تحمل نسختين", da(value="«الويبت المتنمّر»", label="نسختان معطّلتان = عضلات ضخمة", size=110))
b("اما انت في قصتنا", G("handle", cam=IN))
b("في الايام الاولي يبدو", bl("في الأيام الأولى… يبدو الأمر رائعًا", "archive", size=54), cap=False, music_cut="hopeful")
b("تزور جدتك في الدرعيه", G("fridge", label="الدرعية — حي الطريف"))
b("فتحملها وحدك وتصعد", G("fridge", cam=IN))
b("وتضحك جدتك وتقول", fc("GRANDMA", "home", "joy", side=0.0))
b("وفي المساء تذهب مع اصحابك", G("car", label="بوليفارد سيتي"))
b("فتنحني وترفع طرف السياره", G("car", lift=True), sfx=[SFX("whoosh", 0.4, -10)])
b("ويصرخ اصحابك ويصورونك", G("car", lift=True, cam=IN))
b("وفي طريق العوده في شارع", G("ambulance", label="شارع العليا"))
b("فتنزل وتدفع السياره", G("ambulance", cam=IN), sfx=[SFX("whoosh", 0.4, -10)])
b("وفي اليوم التالي تصعد", G("sky", label="جسر السماء — برج المملكة"))
b("فتري الرياض كلها تحتك", G("sky", cam=PULL))
b("واذا اعجبتك القصه حتي الان", ins("likesub", label="أعجبتك القصة؟"), sfx=[SFX("pop", 0.3, -10)])
b("وهنا تبدا المشكله", bl("وهنا تبدأ المشكلة", "archive", coral=True), cap=False, music_cut="tension")
b("تمسك كوب الشاي", G("cup"), sfx=[SFX("impact", 0.7, -12)])
b("وتكتب رساله علي هاتفك", G("phone"))
b("وفي مترو الرياض تتمسك", G("metro", label="مترو الرياض"))
b("فتعود الي البيت مشيا", G("gloves"))
b("وفي المدرسه ينكسر القلم", G("pencil"))
b("ويطلب منك اصحابك مسابقه", G("arm"))
b("ثم تاتي المشكله الاصعب", bl("ثم تأتي المشكلة الأصعب", "archive", coral=True), cap=False, music_cut="sad")
b("يمد جدك يده ليصافحك", G("grandpa", label="بعد صلاة الجمعة"))
b("وتجري اختك الصغيره نحوك", G("sister"))
b("وتبكي اختك لانها", fc("SISTER", "home", "cry", side=0.0))
b("وتبدا تلبس قفازين", G("gloves", label="قفازان في كل مكان"))
b("وفي الليل تستلقي علي سريرك", G("floor"))
b("وهنا يخبرك مدرب الرياضه", G("coach"), music_cut="calm")
b("لكن الدماغ لا يسمح", G("brake"))
b("وفي عام الف وتسعمئه وواحد وستين", G("dyn", label="إيكاي وشتاينهاوس — 1961"))
b("فوجدا ان اشياء مفاجئه", G("dyn", bang=True), sfx=[SFX("impact", 0.6, -8)])
b("كان في الدماغ مكبحا", G("brake", open=True))
b("وهذا يفسر شيئا يعرفه", G("gymbrain"))
b("ففي دراسه مشهوره عام", da(value="1979", label="موريتاني ودي فريس", size=220))
b("فاول ما يتدرب في الصاله", G("gymbrain", cam=IN))
b("وتروي الصحف قصصا", bl("وتروي الصحف قصصًا تشبه ذلك", "archive", size=54), cap=False, in_=DIP)
b("ففي عام الفين وسته في قريه", G("bear", label="إيفوجيفيك — شمال كندا 2006"))
b("فوقفت بين الدب وابنها", G("bear", fight=True, cam=IN), sfx=[SFX("impact", 0.4, -10)])
b("ونجا الاطفال", da(value="نجا الأطفال", label="ليديا أنغيو", size=150))
b("ولم تكن ليديا رياضيه", G("bear"))
b("فتسال المدرب ولماذا", G("coach", cam=IN))
b("في نهايه الاسبوع تخرج العائله", G("wadi", family=True, label="وادي حنيفة"), music_cut="hopeful", in_=DIP)
b("ويجلس اخوك الصغير خلف", G("wadi", cam=IN))
b("ثم تسمع صوتا خفيفا", bl("ثم تسمع صوتًا خفيفًا…", "archive", size=54), cap=False, music_cut="tension")
b("السياره تتحرك الي الخلف", G("wadi", roll=True), sfx=[SFX("whoosh", 0.3, -10)])
b("فتجري وتضع يديك", G("wadi", push=True, cam=dict(z0=1.1, z1=1.16, shake=6)))
b("وتتوقف السياره", G("wadi", push=True))
b("لكنك تسمع صوتا اخر", G("crack"), sfx=[SFX("impact", 0.4, -6)])
b("وتشعر بالم لم تشعر", fc("YOU", "city", "scared", side=0.0))
b("فالسياره لم تكسر عظامك", G("crack", cam=IN))
b("وهذا ليس خيالا كله", bl("وهذا ليس خيالًا كله", "archive", size=56), cap=False, in_=DIP, music_cut="calm")
b("فالاطباء يعرفون حالات", G("xray"))
b("وفي هذه الحالات قد ينخلع", G("xray", out=True))
b("تكسرها عضلاته وحدها", da(value="بلا ضربة واحدة", label="العضلات وحدها", size=150, color="coral"))
b("بل ان بعض الاطباء يذكرون", G("xray", out=True, cam=IN, label="خلع الكتفين معًا إلى الخلف"))
b("وهذا هو الثمن الذي لم يخبرك", bl("الثمن: عضلاتك أقوى مما تحتمل عظامك", "archive", coral=True, size=50), cap=False, sfx=[SFX("impact", 0.2, -10)])
b("ولذلك وضع جسمك في الاوتار", G("golgi"))
b("ويسميها العلماء اعضاء غولجي", G("golgi", cam=IN, label="أعضاء غولجي الوترية"))
b("والعلماء ما زالوا يدرسون", G("brake"))
b("المكبح لم يكن ضعفا فيك", bl("المكبح لم يكن ضعفًا فيك… كان حارسًا يحميك من نفسك", "archive", size=46), cap=False)
b("في المستشفي يعيد الاطباء", G("cast", doc=True), music_cut="hopeful")
b("ثم تقول جمله لا تنساها", G("cast", doc=True, cam=IN))
b("ويجلس اخوك الصغير بجانب", G("cast", name=True, happy=True))
b("فتفهم ان القوه لا تكفي", bl("القوة وحدها لا تكفي… تحتاج أن تعرف كيف تخففها", "archive", size=48), cap=False)
b("تمسك بيضه في يدك", G("egg", label="ساعة كاملة… دون أن تكسرها"))
b("وتجري اختك نحوك من جديد", G("sister", hug=True))
b("فتضحك وتقول حضنك", fc("SISTER", "home", "joy", side=0.0))
b("وفي اخر قصتنا تزور العائله", G("newborn", label="المستشفى — طفل خالتك"), in_=DIP)
b("ويصير المكان كله صامتا", G("newborn", cam=IN))
b("اقوي انسان في الرياض", bl("أقوى إنسان في الرياض… يحمل أخفّ شيء في العالم", "archive", size=48), cap=False)
b("ويفتح الطفل عينيه", G("finger"))
b("وبعد الصلاه يمد جدك", G("grandpa", gentle=True))
b("فيضحك ويقول الان صرت", fc("JADD", "home", "joy", side=0.0))
b("والان تعرف الجواب الذي وعدناك", bl("الجواب الموعود", "archive"), cap=False, in_=DIP, sfx=[SFX("stinger", 0.1, -10)])
b("الحد الوحيد الذي لا تستطيع", G("crack", label="الحدّ الوحيد: جسمك أنت"))
b("فعظامك واوتارك لها حد", G("golgi"))
b("واذا استمتعت بهذه القصه", ins("likesub", label="إعجاب + اشتراك + شاركها مع صديق يظن نفسه الأقوى"), sfx=[SFX("pop", 0.3, -10)])
b("وفي الحلقه القادمه", bl("قصة جديدة… أغرب مما تتخيل", "archive", str2="الحلقة القادمة", at2=0.8, size=54), cap=False, sfx=[SFX("riser", 0, -12)])
b("والان سؤال الحلقه", dict(tpl="endscreen", q="لو خُيّرت: هل تريد قوة بلا حدود… وأنت تعرف أن أول ما قد تكسره هو أنت؟", cast=["YOU", "SCHUELKE", "IKAI", "LYDIA", "JADD", "SISTER"]), in_=FADE, cap=False)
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
story = {"title": "ماذا لو صارت قوتك بلا حدود… إلا حدًّا واحدًا؟", "duration": DUR, "shots": shots, "music": music, "sfx": []}
json.dump(story, open(f"{PROJ}/story/shots.json", "w"), ensure_ascii=False, indent=1)
d = [s["end"] - s["start"] for s in shots]; d.sort()
print(len(shots), "shots; median", round(d[len(d) // 2], 2), "min", round(d[0], 2), "max", round(d[-1], 2))
print("music:", [(m["mood"], round(m["start"]), round(m["end"])) for m in music])
