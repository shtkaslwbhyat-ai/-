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
G = lambda sc, **kw: ins("glass", sc=sc, **kw)
b("تقف امام مرآه الحمام", dict(tpl="title", lines=["ماذا لو صار جسمك شفافًا كالزجاج…", "ولا أحد يراك؟"]), bars="scope", cap=False, sfx=[SFX("riser", 0, -12)])
b("فتري فرشاه اسنان تطفو", G("mirror"), sfx=[SFX("whoosh", 0.3, -12)])
b("ولا تري نفسك", G("mirror", q=True, cam=IN), sfx=[SFX("stinger", 0.1, -10)])
b("ماذا لو صار جسمك شفافا", bl("ماذا لو صار جسمك شفافًا كالزجاج… ولا أحد يراك؟", "archive", size=52), cap=False)
b("وفي اخر الحلقه ستعرف", G("darkwhite", labels=[L("في آخر الحلقة: ما الذي لا يختفي أبدًا؟", y=0.2, box=True, at=0.2)]))
b("الذي لا يمكن ان يختفي", G("shopwin", cam=IN))
b("انت تسكن في حي الكرامه", G("mall", label="دبي — حي الكرامة"))
b("وهذا الصباح صار جلدك", G("hands"))
b("هذا خيال", bl("هذا خيال… لكن في الطبيعة حيوانًا يفعل شيئًا يشبهه", "archive", coral=True, size=48), cap=False)
b("في غابات امريكا الوسطي", G("frog", label="غابات أمريكا الوسطى والجنوبية"), in_=DIP, music_cut="calm")
b("بطنه شفاف حتي انك", G("frog", s=1.6, cam=IN, label="ضفدع الزجاج: ترى قلبه ينبض"))
b("وفي عام الفين واثنين وعشرين", da(value="Science 2022", label="سرّ ضفدع الزجاج", size=150))
b("حين ينام هذا الضفدع", G("frog", hide="anim", pct=True, label="يخبّئ دمه في كبده"))
b("فيصير اشف مرتين", da(value="×2–3", label="أشفّ وهو نائم", size=220))
b("وحين يستيقظ ويتحرك", G("frog", hide=0, cam=IN, label="يستيقظ… فيعود الدم"))
b("والعلماء لا يعرفون حتي اليوم", da(value="لماذا لا يتجلط؟", label="سؤال بلا جواب", size=130, color="coral"))
b("اما انت في قصتنا", G("darkwhite"))
b("تخرج من البيت وتركب المترو", G("door", label="مترو دبي"), music_cut="hopeful")
b("الاف الناس حولك", G("mall", label="دبي مول"))
b("تقف امام الحوض الكبير", G("mall", cam=IN))
b("ثم تصعد الي الطابق", G("burj"))
b("الابراج وشارع الشيخ", G("burj", cam=IN, label="شارع الشيخ زايد… والبحر"))
b("ويلتقط السياح الصور", G("burj", cam=PULL, label="كأنك جزء من الزجاج"))
b("وفي المساء تركب العبره", G("abra", tod="sunset", label="العبرة — خور دبي"))
b("وتضع اجرتك في يد الملاح", G("abra", tod="sunset", coin=True, cam=IN), sfx=[SFX("shimmer", 0.5, -10)])
b("وتضحك انت ايضا", G("abra", tod="dusk", coin=False))
b("وفي الليل تجلس علي سور", G("hands", label="أضواء ديرة… من خلال يديك"))
b("وتشعر بشيء لم تشعر به", G("gface", bg="creek", tod="dusk", expr="happy"))
b("لا احد ينظر الي ثيابك", bl("لا أحد ينظر… ولا أحد يحكم عليك", "archive", size=54), cap=False)
b("فتغني بصوت عال في سوق", G("dance", label="سوق الذهب — ديرة"), sfx=[SFX("pop", 0.3, -12)])
b("وهذا الشعور درسه العلماء", sc("studio", [C("GUTERSTAM", 0.5, "explain", "smile", 1, s=1.6)], cam=PUSH, labels=[L("أرفيد غوترستام — كارولينسكا 2015", y=0.18, box=True)]), in_=DIP, music_cut="calm")
b("يلبس المشارك نظاره عرض", G("vr", label="وهم الجسد الخفي"))
b("فيشعر كثير منهم ان الفراغ", G("vr", cam=IN, label="الفراغ… هو جسمي"))
b("وجرب هذا الوهم علي مئه", da(value="125", label="مشاركًا", size=240))
b("ثم وقف بعضهم امام جمهور", G("audience", label="جمهور بوجوه جادة"))
b("فكان نبض قلوبهم وتوترهم", G("audience", cam=IN, label="نبض أقل… وتوتر أقل"))
b("ليس فرقا كبيرا كما قال", da(value="فرق صغير", label="لكنه ليس صدفة", size=170))
b("واذا اعجبتك القصه حتي الان", ins("likesub", label="أعجبتك القصة؟"), sfx=[SFX("pop", 0.3, -10)])
b("وهنا تبدا المشكله", bl("وهنا تبدأ المشكلة", "archive", coral=True), cap=False, music_cut="tension")
b("في اليوم الثاني يصطدم", G("bump", label="محطة المترو"))
b("يلتفتون بغضب", G("bump", cam=IN))
b("ويغلق باب القطار علي كتفك", G("door"), sfx=[SFX("impact", 0.8, -10)])
b("وفي المصعد يدخل رجل", G("elevator", label="المصعد"))
b("وتجلس في المقهي", G("cafe"))
b("وعند ممر المشاه", G("bike", label="الإشارة خضراء لك"))
b("فتندفع نحوك دراجه توصيل", G("bike", cam=IN), sfx=[SFX("whoosh", 0.6, -8)])
b("فتقفز الي الرصيف", G("gface", bg="street", expr="scared", cam=dict(z0=1.05, z1=1.1, shake=5)))
b("وتفهم ان اعين الناس", bl("أعين الناس لم تكن تحكم عليك فقط… كانت تحميك", "archive", size=48), cap=False)
b("كل سائق يراك", G("bike", red=True, label="من يراك… يتوقف لك"))
b("ثم تاتي مشكله اصعب الاغراء", bl("ثم تأتي مشكلة أصعب: الإغراء", "archive", coral=True), cap=False, music_cut="sad")
b("تمر بدكان ذهب في ديره", G("goldshop", label="دكان ذهب — ديرة"))
b("وتعرف ان لا احد في العالم", G("goldshop", cam=IN))
b("وهذا السؤال قديم جدا", sc("studio", [C("PLATO", 0.5, "explain", "thinking", 1, s=1.6)], cam=PUSH, labels=[L("أفلاطون — كتاب الجمهورية", y=0.18, box=True)]), in_=DIP)
b("وجد الراعي خاتما ذهبيا", G("ring"))
b("فاستعمله لياخذ ما ليس له", G("ring", cam=IN, label="حتى استولى على العرش"))
b("وسال افلاطون علي لسان", bl("هل يبقى أحد عادلًا… حين لا يراه أحد؟", "archive", size=52), cap=False)
b("فتبتعد عن الدكان", G("goldshop", cam=PULL))
b("والغريب ان العلماء يحاولون", da(value="عباءة إخفاء؟", label="العلم يحاول", size=150))
b("في عام الفين وسته صنع", sc("studio", [C("PENDRY", 0.5, "explain", "smile", 1, s=1.6)], cam=PUSH, labels=[L("جامعة ديوك + جون بندري — 2006", y=0.18, box=True)]))
b("حلقات من النحاس قطرها", G("cloak"))
b("لكنها كانت تخفيها", G("cloak", hidden=True, cam=IN, label="عن الميكروويف فقط… لا عن العين"))
b("وفي عام الفين واربعه عشر", G("lenses"))
b("وكل اخفاء يصنعه العلم", da(value="لون واحد", label="نوع واحد من الأشعة", size=170))
b("فما يختفي عن عينك", G("thermal"))
b("وجسمك انت دافئ", G("thermal", cam=IN, label="شبح متوهج يمشي في الشارع"))
b("وفي اليوم الثالث تاتي", bl("اليوم الثالث: الوحدة", "archive", coral=True), cap=False, music_cut="sad")
b("تجلس علي مائده الغداء", G("table", label="الغداء في بيت أهلك"))
b("ويتكلم اخوتك عنك", G("table", cam=IN))
b("وتنادي امك فتلتفت", fc("MOM", "home", "worried", side=0.0))
b("ويلتقط اخوك صوره للعائله", G("photo"))
b("وتفهم ان الناس لا يحبونك", bl("يحبونك حين تلتقي أعينهم بعينيك", "archive", size=52), cap=False)
b("وفي الليل تحاول ان تخبر", st("home", [C("MOM", 0.4, "holdFront", "neutral", 1, s=1.45)], so=dict(mood="night"), cam=PUSH))
b("فتصرخ ويسقط الكوب", st("home", [C("MOM", 0.4, "handsOnHead", "scared", 1, s=1.45)], so=dict(mood="night"), cam=dict(z0=1.1, z1=1.14, shake=6)), sfx=[SFX("impact", 0.2, -10)])
b("فتكتب اسمك باصبعك", G("steam"))
b("وتقرا امك الاسم", G("momtouch"))
b("لكنها في الصباح تمر", G("table", plate=True, cam=PULL, label="الصباح… لا تعرف أين تقف"))
b("ثم يحدث شيء اخطر", bl("ثم يحدث شيء أخطر", "archive", coral=True), cap=False, music_cut="tension", sfx=[SFX("impact", 0.2, -10)])
b("في صباح اليوم الرابع", G("blur", k0=0.0, white=0.2))
b("وفي الظهر تصير الشمس", G("blur", k0=0.5, white=0.5))
b("وفي المساء لا تري يدك", G("darkwhite"))
b("وهذا ليس خيالا كله", bl("وهذا ليس خيالًا… بل فيزياء", "archive", size=54), cap=False, in_=DIP)
b("فالعين لا تري لان الضوء", G("retina", mode="clear"))
b("العين تري لان الضوء يتوقف", G("retina", mode="normal"))
b("في اخر العين طبقه", G("retina", mode="normal", cam=IN))
b("فاذا صارت الشبكيه شفافه", G("retina", mode="clear", cam=IN))
b("وقد انتبه الي هذا", sc("studio", [C("PERELMAN", 0.5, "explain", "thinking", 1, s=1.6)], cam=PUSH, labels=[L("ياكوف بيرلمان — كاتب علوم روسي", y=0.18, box=True)]))
b("فقد كتب الروائي الانجليزي", G("book"))
b("فكتب بيرلمان ان رجلا", G("book", blind=True, cam=IN))
b("والاغرب ان ويلز نفسه", G("cat"))
b("وهذا هو الثمن الذي لم يخبرك", bl("الثمن: لكي ترى العالم… لا بد أن يبقى منك شيء يراه العالم", "archive", coral=True, size=44), cap=False, sfx=[SFX("impact", 0.2, -10)])
b("فتجلس في ظلامك الابيض", G("darkwhite", cam=PUSH))
b("ثم تتمني امنيه صغيره", G("gface", bg="karama", expr="thinking"))
b("وفي الصباح تري من جديد", G("eyes"), music_cut="hopeful")
b("فهم يرون عينين تطفوان", G("eyes", cam=IN))
b("وتقف امام واجهه دكان", G("shopwin"))
b("فتتمني الامنيه الاخيره", bl("أن تعود… كلك", "archive", size=60), cap=False)
b("وفي اخر قصتنا تمشي مع امك", G("fahidi", label="حي الفهيدي — الغروب"), in_=DIP)
b("ويصطدم بك ولد صغير", G("fahidi", kid=True))
b("وتبتسم له", fc("YOU", "city", "smile", side=0.3, rimSide=1))
b("وتضع امك يدها في يدك", G("fahidi", hands=True, cam=IN))
b("فلا تجيب", fc("YOU", "city", "happy", side=0.0))
b("والان تعرف الجواب الذي وعدناك", bl("الجواب الموعود", "archive"), cap=False, in_=DIP, sfx=[SFX("stinger", 0.1, -10)])
b("الشيء الوحيد الذي لا يمكن", G("shopwin", label="عيناك"))
b("لان الرؤيه امتصاص للضوء", G("retina", mode="normal", label="الرؤية = امتصاص الضوء"))
b("فمن يري لا بد ان يري", da(value="من يَرى… يُرى", label="", size=170))
b("واذا استمتعت بهذه القصه", ins("likesub", label="إعجاب + اشتراك + شاركها مع صديق تمنّى أن يختفي"), sfx=[SFX("pop", 0.3, -10)])
b("وفي الحلقه القادمه", bl("قصة جديدة… أغرب مما تتخيل", "archive", str2="الحلقة القادمة", at2=0.8, size=54), cap=False, sfx=[SFX("riser", 0, -12)])
b("والان سؤال الحلقه", dict(tpl="endscreen", q="لو خُيّرت: تختفي عن كل العيون يومًا… وقد لا ترى شيئًا؟", cast=["YOU", "MOM", "ADAM", "GUTERSTAM", "PLATO", "PERELMAN"]), in_=FADE, cap=False)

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
story = {"title": "ماذا لو صار جسمك شفافًا كالزجاج… ولا أحد يراك؟", "duration": DUR, "shots": shots, "music": music, "sfx": []}
json.dump(story, open(f"{PROJ}/story/shots.json", "w"), ensure_ascii=False, indent=1)
d = [s["end"] - s["start"] for s in shots]; d.sort()
print(len(shots), "shots; median", round(d[len(d) // 2], 2), "min", round(d[0], 2), "max", round(d[-1], 2))
print("music:", [(m["mood"], round(m["start"]), round(m["end"])) for m in music])
