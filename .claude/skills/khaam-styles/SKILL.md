---
name: khaam-styles
description: «ستايلات خام» makes one short Arabic story film (9:16, under a minute or about 75 s) in up to three animation looks from one script and one voice take, drawn in code and rendered on the user's computer with HyperFrames: «كرتون مسطح» (a flat cartoon that cuts the thing open), «شخصيات 2D في عالم 3D» (drawn people lit inside a 3D place), «3D كامل» (a rich 3D place, one moving camera), plus a 16:9 film of the looks side by side. From an idea it writes nine lines every look can show, a board of stills, a narrator in the user's dialect (ElevenLabs with his own key, or his own recording) and each film with its cover, title and description. Use it for «ثبّت المهارة» with this zip, «سوّ لي فيديو: …», «أعطني عشر أفكار», «نفس القصة بستايل ثاني», «صوّر لي الثلاثة جنب بعض», or changes in words («أبطأ شوي», «غيّر الصوت»). Not for editing footage, a real person's likeness, films over 90 s, generated pictures or video, or posting.
---

# «ستايلات خام»

The user is an Arab creator, often new to code. Talk short, one step at a time, in plain Gulf Arabic, and keep the
messages below in their Gulf wording whatever dialect he picks for the film (they read across the Arab world). Only the
film's own words take its dialect: the title, every line (in P too), the captions, the cover words, the description,
the question. Every message he reads is Arabic. The messages marked **send** are sent
word for word: fill only the `{…}` parts, so the sentence reads right («بالسعودي», «قرابة ٥ دقايق», never «بلهجة
سعودي» or «٥ دقيقة»). Do the work yourself (files, commands, checks): he only types the short replies shown here or
clicks a choice. Never show him an English error, an English file name or a command.

Paths: the skill lives in `.claude/skills/khaam-styles/` inside the user's folder (`$S` below). Run every script from
the user's folder. His folder holds `مشاريع/` (one folder per film: its plan `الخطة.json`, its board `اللوحة.jpg`,
the narrator voices to hear), `جاهز/` (finished films) and the hidden work folder `.styles/`
(renders, timings, sounds and the story's own drawing code; never point him at it). In every folder name `{العنوان}` is
the title without «؟» and without harakat (the scripts use the same name).

## 0. Install («ثبّت المهارة»)
1. Find the zip: the file he dropped (its path is in the message), else `khaam-styles.zip` in the folder or in
   Downloads.
2. Unzip it so that `.claude/skills/khaam-styles/SKILL.md` exists in his folder (Windows: PowerShell
   `$ProgressPreference = 'SilentlyContinue'; Expand-Archive -Force "<zip>" ".claude\skills"`, the first part stops a
   red progress error that means nothing; Mac: `unzip -o "<zip>" -d .claude/skills`). The zip holds one folder,
   `khaam-styles/`.
3. If `node -v` fails, **send** I-NODE, wait for «نعم», install Node (`winget install OpenJS.NodeJS.LTS` / `brew install node`).
4. Run `node $S/scripts/install.mjs`. It prints JSON: versions, `missing`, the folders it made, the free disk.
5. If `missing` is not empty, **send** I-ASK, wait for «نعم», run `node $S/scripts/install.mjs --fix ffmpeg` and/or
   `--fix browser`, then the check again. When nothing is missing, **send** I-OK (with I-DISK under it when `disk.ok`
   is false).

I-NODE: «عشان أشتغل، أحتاج برنامج Node على جهازك، وهو مو موجود.
أنزّله لك الحين؟ اكتب: نعم»

I-ASK: «قبل نبدأ، ناقص عندك: {الناقص: ffmpeg (يركّب الصوت والفيديو) / متصفح الرسم (يرسم الفيديو)}.
أنزّله لك الحين؟ ياخذ دقايق، ومرة وحدة بس.
اكتب: نعم»

I-OK: «تم التثبيت ✅
جهازك جاهز:
• Node {نسخة Node}
• ffmpeg {نسخة ffmpeg}
• متصفح الرسم
سوّيت لك مجلدين:
• مشاريع: خطة كل فيديو ولوحته
• جاهز: الأفلام الجاهزة

ابدأ بوحدة من ثنتين:
• سوّ لي فيديو: [فكرتك أو سؤالك]
• أعطني عشر أفكار»

I-DISK: «ملاحظة: المساحة الفاضية في جهازك {كم} قيقا، والأفلام تحتاج وهي تنبني قرابة {كم} قيقا. فضّ شوي قبل نبني»

## 1. What he wants
**What is already decided comes first.** Keep everything his messages already say: the idea, a look, the dialect, the
length, «صوتي», «بدون موسيقى». Ask only what is still missing, and only what changes the film. A change to one line or
one picture never reopens the questions. A choice typed in words («الثلاثة، مصري، قصير») counts exactly like a click;
silence is not a choice.

- «أعطني عشر أفكار» → write ten by `reference/ideas.md` (its five tests, its spread, none of its «never offered»
  list) and **send** D-TEN.
- He picks a number, or types «سوّ لي فيديو: …» → ask the choices still open (below), then § 2.
- A story that touches religion, war or weapons, politics, a brand, or harm to people or animals: do not refuse and do
  not lecture. Keep his wish and move it quietly to a close story that keeps the same wonder (`reference/method.md`
  § respect), and give the new title in the plan.

**The choices, in one round.** In Claude Code use the AskUserQuestion tool: one call with only the questions still
open, in this order, Arabic exactly as here (`header` / `question` / options with their descriptions):
| header | question | options (label: description) |
|---|---|---|
| الستايل | أي ستايل تبي؟ | مسطح: كرتون يفتح الشي ويوريك كيف يشتغل، قطعة قطعة · شخصيات في عالم 3D: شخصيات مرسومة بوجوه وتعابير، واقفة في عالم 3D والضو يطيح عليها · 3D كامل: مكان كامل بحجره وخشبه وضوه، وكاميرا وحدة تمشي فيه · الثلاثة: نفس القصة ونفس الصوت بالثلاث ستايلات، وتقارن بينهم |
| اللهجة | بأي لهجة الكلام والراوي؟ | سعودي أو خليجي · مصري · شامي · فصحى (any other, like مغربي, comes typed through the tool's own «Other») |
| الطول | كم طول الفيديو؟ | أقل من دقيقة: تسع جمل، قرابة ٤٥ ثانية · أطول: اثنعش جملة، قرابة دقيقة وربع |
Where the tool is not there (or it fails), **send** D-ASK instead, with only the open questions. Never write that a
text list is clickable.

D-TEN: «عشر قصص تنفع بالثلاث ستايلات:

١. {العنوان: سؤال}
{سطر: مين، ووين، ووش يتحرك}
{سطر: مسطح: … · شخصيات: … · 3D: …}

٢. …
(إلى ١٠)

اختر رقم، أو اكتب فكرتك أنت»

D-ASK: «قبل الخطة، {ثلاث أسئلة / سؤالين / سؤال}:
الستايل:
١. مسطح
٢. شخصيات في عالم 3D
٣. 3D كامل
٤. الثلاثة
اللهجة: سعودي أو خليجي، مصري، شامي، مغربي، فصحى
الطول:
١. أقل من دقيقة
٢. أطول (قرابة دقيقة وربع)
اكتب اختيارك بكلامك، مثل: الثلاثة، سعودي، أقل من دقيقة»

## 2. The plan and the board (one message)
1. **Send** W-PLAN, then work. Read `reference/method.md` (the nine-line method: every line names a person, a part or
   a place; the writing rules; respect), `reference/looks.json` and `reference/beats.json` (pick by `use_when`, keep
   each beat's `must`; never pick a look by which sounds grandest), and `reference/looks.md` (what each look shows,
   beat by beat). `reference/plan-example.json` is the sample, «ليش البرجيل يبرّد البيت بدون كهرباء؟», as it was
   built.
2. **The sample's own story** (his idea is the barjeel cooling a house, in Gulf Arabic, short): copy
   `reference/plan-example.json` to `مشاريع/ليش البرجيل يبرد البيت بدون كهرباء/الخطة.json`, set `looks` to his choice
   and keep `"sample": true` (the kit's own drawing code for every look; nothing to write). Any other dialect or length
   is a new story that starts from it.
3. **A new story:** write `مشاريع/{العنوان}/الخطة.json` in the sample's shape: `title` (a question in his dialect),
   `dialect`, `looks` (ids: `flat`, `paper3d`, `world3d`), `length` (`short` / `long`), `narrator` (`{kind: "designed",
   desc}` or `{kind: "own"}`), `cast` (each person: `id`, an Arabic `name`, `look`), `place`, `mechanism` (three lines:
   the true story behind it, for you), `lines` (each: `n`, `beat`, `say` in his dialect with no harakat, `key` (the word
   the picture lands on), `show` with one short Arabic line per chosen look), `voice.harakat` (the words the voice
   could misread), `music` (true, false, or his file's path from the plan's folder), `cover` (`line`, two or three
   `words`), `description` (two short lines), `pinned` (the closing question), `sources` (two you can name, for one
   number at most; he never reads them). Never `"sample": true` for a new story. Dress every person in what all three
   looks draw (a thobe with a plain ghutra or a qahfiya), and set the story where the 3D world can stand for it (a
   house, a roof, a room, a lane or the shore of an old quarter), even when he picked one look: another look can come
   later («نفس القصة بستايل ثاني») and the films sit side by side, so the same person and the same place show in each.
4. **Its drawing code, per chosen look** (the main work of a new story): write it into
   `.styles/{العنوان}/code/<look>/` by that look's own guide: `kit/flat/README.md` (start from `kit/flat/template/`),
   `kit/paper3d/README.md`, `kit/world3d/README.md`. Each guide says what its look can draw today. The two 3D looks
   have one world, an old Gulf quarter by the sea: a story set elsewhere is told in that quarter or shown in the flat
   look; say which in the plan, never promise a place the world does not have.
5. `node $S/scripts/build.mjs time "مشاريع/{العنوان}/الخطة.json"` (no render): the words, the seconds and `credits`,
   the ElevenLabs numbers P names (`narrator`: the design and the take together, or the take alone when
   `narrator_saved`; `music`). Before the voice the seconds are **planned** (2.6 words a second and the pauses by
   rule): say «قرابة» and never a decimal.
6. `node $S/scripts/build.mjs board "مشاريع/{العنوان}/الخطة.json"`: one still a line in each chosen look and one sheet,
   `مشاريع/{العنوان}/اللوحة.jpg` (a row per look, line 1 on the right). Look at the sheet yourself, and at any still
   that looks wrong (`.styles/{العنوان}/board/<look>/<n>.png`): an empty or black frame, a dashed red placeholder,
   something cut by the frame, a caption over what the line shows, a person inside a wall, Arabic broken or left to
   right → fix the code or the plan and run the board again. `build.mjs stills "…الخطة.json" --look <id> --times
   3.2,17` gives full-size pictures of any moment.
7. **Send** P (one message), then open the sheet for him (PowerShell `Invoke-Item "مشاريع\{العنوان}\اللوحة.jpg"`, Mac
   `open "مشاريع/{العنوان}/اللوحة.jpg"`).
8. «موافق» → § 3. A change in words («خلّ السطر الأول أقصر», «خلّ الجد يبتسم») → change the plan or the code, run
   `time` and the board again, and **send** P again with only what changed under «الخطة بعد التعديل». «صوتي» or
   «بدون موسيقى» change only that line of P.

W-PLAN: «أكتب القصة وأرسم صورة لكل سطر {بالستايل اللي اخترته / بالثلاث ستايلات} ⏳ قرابة {المدة، مثل: ١٥ دقيقة}، وأرسل لك الخطة واللوحة مع بعض»

P: «الخطة: {العنوان}
اللهجة: {اللهجة} · الطول: قرابة {كم} ثانية (يتأكد بعد الصوت)
الستايل: {مسطح / شخصيات في عالم 3D / 3D كامل / الثلاثة}

١. {جملة الراوي كاملة}
   {مسطح: وش يطلع في هالسطر}
   {شخصيات: وش يطلع}
   {3D: وش يطلع}
٢. …
(كل السطور)

الشخصيات: {مين، بكلمتين لكل واحد}
المكان: {المكان بسطر}
اللوحة: فتحتها لك، صورة لكل سطر وأول سطر على اليمين{، صف لكل ستايل: مسطح فوق، بعده الشخصيات، وتحت 3D كامل}
الراوي: راوي أصممه لك {بالسعودي / بالمصري / بالشامي / بالمغربي / بالفصحى} في ElevenLabs، والتصميم والقراءة من رصيدك قرابة {كم} نقطة (أو اكتب: صوتي، وتسجّل النص بنفسك)
الموسيقى: خفيفة ورا الصوت، من رصيدك قرابة {كم} نقطة (أو اكتب: بدون موسيقى)

اكتب «موافق»، أو غيّر أي شي بكلامك، مثل: خلّ السطر الأول أقصر»
(The two numbers are `credits.narrator` and `credits.music` from `build.mjs time`. A narrator saved for an earlier
film (`narrator_saved`): «الراوي: راويك نفسه، والقراءة من رصيدك قرابة {كم} نقطة (أو اكتب: صوتي، وتسجّل النص بنفسك)».)

## 3. The voice (once, for every look)
One take drives every look: the words land on the same second in all three films. Effects are never asked about:
every moment that lands, turns or drops has its own sound, placed by the build outside the words (§ rules).
**Money:** ElevenLabs spends the user's own credits. Spend only with his key in the key file and his «موافق» on a P
that named the cost; one request per step; never send a request again by yourself; after a lost answer, § money.
- **The designed narrator (the default):**
  1. `node $S/scripts/voice.mjs key`. No key → it makes `مفتاح الصوت.txt` in his folder → **send** V-KEY and wait for
     «تم». Never ask for the key in the chat, never print it.
  2. A narrator saved for an earlier film is used again (skip to 4).
  3. Design: a preview text (150-300 characters in the film's dialect, from its neutral lines: the place, the thing,
     how it works; never a line about a child or an age, and if every line has one, write a neutral narration line)
     in `.styles/{العنوان}/preview.txt`, then `voice.mjs design --film "{العنوان}" --desc "{English: an adult
     {dialect} Arabic man in his thirties, a warm storyteller, quick, close microphone, natural pace, …}" --text-file
     ".styles/{العنوان}/preview.txt"`. The narrator is always an adult man, even when the story's hero is a child: no
     child cue in the description or the preview, never «young», «boy», «child», «kid» or «playful» (Voice Design
     refuses what reads as a child's voice). Three voices to hear land in `مشاريع/{العنوان}/أصوات الراوي/`; it names
     one (`suggest`: a male pitch, a pace near 2.5 words a second). `voice.mjs save --film "{العنوان}" --pick
     {suggest} --name "راوي ستايلات خام"`. He can change it later («غيّر الصوت», § 5): no extra stop now.
     Refused (`code: "blocked"`, ElevenLabs' safety check): nothing was made, and the ledger keeps the refusal.
     **Send** V-BLOCKED and wait. Only his own «نعم» allows ONE new design, the plain adult description above with a
     neutral preview. Never retry by yourself, and never send the refused request reworded to get it through.
     Refused again, or «صوتي» → V-OWN.
  4. The voice's text, one line per plan line, in order: each `say` with harakat only on the plan's `voice.harakat`
     words, at most one feeling tag in the film, never «…», never a word the plan does not have →
     `.styles/{العنوان}/tts.txt`. Then `voice.mjs say --film "{العنوان}" --text-file ".styles/{العنوان}/tts.txt"`
     (Eleven v4 with timings), `voice.mjs tighten --film "{العنوان}"` (pauses shortened inside silence only; the voice
     is never stretched), then **the voice's last steps**: `node $S/scripts/beats.mjs --film "{العنوان}" --text-file
     ".styles/{العنوان}/tts.txt"` (every word measured on the audio), `voice.mjs even --film "{العنوان}"` (lifts a word
     the voice left far under, often a sentence's falling end; it says when there is none) and, when it lifted any,
     `beats.mjs` again. Now the clock is **measured**.
- **His own voice («صوتي»):** **send** V-OWN; when the file is in the film's folder, `node $S/scripts/listen.mjs
  "مشاريع/{العنوان}/{الملف}" --film "{العنوان}"` (Whisper on his computer), then the voice's last steps. The first
  Whisper run downloads its model (about 1.5 GB) once: before it **send** V-MODEL and wait for «نعم».
- **Light music (the default), after the voice:** `build.mjs time` (now measured), then `voice.mjs music --film
  "{العنوان}" --seconds {الطول + 2} --prompt "{English: light, curious, a mood that fits the story, instruments and a
  tempo; never an artist, a song or lyrics; no heavy drums}"`. No key, or the answer says `plan: true` (Music needs a
  paid ElevenLabs plan) → **send** M-FILE: «تم» → `"music": "<the file, from the plan's folder>"`; «بدون» →
  `"music": false`.
Then straight to the build, no extra question.

V-KEY: «سوّيت لك ملف «مفتاح الصوت.txt» في مجلدك.
افتحه، والصق فيه مفتاح ElevenLabs، واحفظه، واكتب: تم
(لا تكتب المفتاح هنا في المحادثة)»

V-BLOCKED: «ElevenLabs رفض وصف الراوي ⚠️ فحص الأمان عندهم ما قبله، والأغلب لأن بطل القصة صغير.
الطلب المرفوض {ما انحسب عليك / انحسب عليك قرابة {كم} نقطة}. أقدر أصمم مرة ثانية بس، بوصف أبسط (صوت رجّال في الثلاثينات)، والتصميم قرابة {كم} نقطة من رصيدك.
اكتب: نعم (أو اكتب: صوتي، وتسجّل النص بنفسك)»

V-OWN: «سجّل نص الراوي اللي في الخطة بصوتك، بهدوء وبدون موسيقى، وحط الملف في مجلد «مشاريع/{العنوان}» (mp3 أو m4a أو wav)، واكتب: تم»

V-MODEL: «عشان أسمع تسجيلك وأوقّت كل كلمة على جهازك، أحتاج أنزّل Whisper مرة وحدة (قرابة 1.5 قيقا، ودقايق).
أنزّله الحين؟ اكتب: نعم»

M-FILE: «الموسيقى تحتاج اشتراك مدفوع في ElevenLabs، أو ملف عندك.
حط ملف موسيقى خفيفة في مجلد «مشاريع/{العنوان}» (مثل من مكتبة يوتيوب الصوتية، مجانية)، واكتب: تم
أو اكتب: بدون»

## 4. The build
1. **Send** B-START, then run `node $S/scripts/build.mjs film "مشاريع/{العنوان}/الخطة.json"` in the background (the
   plan's `looks`, or `--looks flat,paper3d`). Per look it stages the measured voice, makes the look's page with the
   story's code, renders 1080×1920 at 30 fps with HyperFrames on one worker (the free disk checked first), adds the
   sounds and the mix (light music 15 dB under the voice, −14 LUFS), checks them on the voice, and delivers to
   `جاهز/{العنوان}/`: «{العنوان} - {الستايل}.mp4», «الغلاف - {الستايل}.jpg» (the look's own picture at the cover
   line, no caption, with the cover words), `العنوان.txt`, `الوصف.txt`, `سؤال التعليقات.txt`, and `فحص/{الستايل}/`
   (a sheet of every second and the report). Say how long from § planned and measured.
2. A build that stops prints `ok: false` with an `error` and a `code`. Fix what is yours yourself (`film_code`: the
   story's code threw, read `detail`; `no_code`: write it; `plan_folder`: the plan must sit in `مشاريع/{العنوان}/`) and
   build again. `disk_full`, no internet, a missing key or a missing program needs him: **send** B-FAIL.
3. **Done means the real MP4.** Before you answer: open `فحص/{الستايل}/ورقة كل ثانية.jpg` and look at every frame
   (no blank or black frame, nothing still over 2.5 s, captions never over what the line shows, Arabic joined and right
   to left), and read `فحص/{الستايل}/تقرير.json` (`ok` true, `onsets_in_words` 0, `cues` 30 or more,
   `longest_without_cue_s` 8 or less, `lufs` about −14). Fix and build again if something is off. Never present a
   board, a still or a render in progress as the film; a check you could not run is named in the message.
4. **Send** B-DONE (one bullet per film built).

B-START: «بديت أبني {الفيلم / الفيلمين / الأفلام الثلاثة} ⏳ ياخذ قرابة {المدة، مثل: ١٢ دقيقة}، وأعلمك أول ما يخلص»

B-FAIL: «وقف البناء ⚠️ {السبب بسطر، مثل: المساحة في جهازك ما تكفي، الأفلام تحتاج قرابة {كم} قيقا فاضية وعندك {كم}}
{وش يسوي بسطر، مثل: فضّ مساحة (الملفات الكبيرة اللي ما تحتاجها، وسلة المحذوفات)} واكتب: كمّل»

B-DONE: «جاهز ✅ «{العنوان}»
• {الستايل}: جاهز/{العنوان}/{العنوان} - {الستايل}.mp4 ({الطول} ثانية، طولي)، وغلافه: الغلاف - {الستايل}.jpg
(سطر لكل فيلم انبنى)
• العنوان والوصف: العنوان.txt والوصف.txt
• سؤال تثبّته في التعليقات: سؤال التعليقات.txt
الراوي: {صوت {رقمه} / صوتك}{، من ثلاث صممتها لك (تسمعها في مشاريع/{العنوان}/أصوات الراوي)}
البناء خلص في {المدة}

وبعدها؟ اكتب وحدة:
• خلّه
• نفس القصة بستايل ثاني
• صوّر لي الثلاثة جنب بعض
• قصة ثانية
• غيّر الصوت
أو أي تعديل بكلامك، مثل: {مثال يناسب الفيلم، مثل: أبطأ شوي}»
(Leave out «صوّر لي الثلاثة جنب بعض» while only one look is built, and «نفس القصة بستايل ثاني» when all three are.
«صوت {رقمه}» is the voice you saved, the `--pick` of `voice.mjs save`: its file's name in `أصوات الراوي`.)

## 5. After the film: what he says next
Each keeps what is decided (the story, the voice, the dialect, the length) and asks nothing it does not need.
- **«خلّه»** → nothing is built. **Send** N-KEEP.
- **«نفس القصة بستايل ثاني»** → the same plan and the same voice. One look left → that one; two → AskUserQuestion
  (header «الستايل», the two left as options, plus «الاثنين»; without the tool, the same question as text, like D-ASK).
  Add it to the plan's `looks`, **send** W-LOOK, write its code (§ 2.4), run `build.mjs board "…الخطة.json" --looks
  <id>` (on the measured clock now; the sheet keeps a row for every look of the plan already drawn), check it, **send**
  S-BOARD and open the sheet. «ابنِه» → B-START, `build.mjs film "…الخطة.json" --looks <id>`, B-DONE. «وقّف» (or «يكفي
  الصورة») → stop there: **send** N-STOP. A change in words → fix, board again, S-BOARD again.
- **«صوّر لي الثلاثة جنب بعض»** → two or more looks built: `build.mjs side "…الخطة.json"` (about a minute; the first
  look on the right, each with its name under it, the one voice and its music) → **send** SIDE-DONE. Only one built →
  **send** N-NEEDTWO; «نعم» is «نفس القصة بستايل ثاني».
- **«قصة ثانية»** → the next idea of the last D-TEN list he did not take (else a new one by `ideas.md`), the same
  looks, dialect, length and narrator, no questions: § 2 from W-PLAN.
- **«غيّر الصوت»** → AskUserQuestion (header «الراوي»): the two designed voices not in use (free, already made:
  with «صوت ٣» saved, «صوت ١» and «صوت ٢»), «تصميم جديد» (description: «ثلاث أصوات جديدة، من رصيدك قرابة {كم} نقطة», `credits.design` + `credits.take`
  from `build.mjs time`, rounded up to ten), «صوتي». A new take costs: the
  option he clicks must name it («من رصيدك قرابة {كم} نقطة»), or ask once in words. Then `voice.mjs save` / design,
  `say`, `tighten`, the voice's last steps, and `build.mjs film` for every look built (the films re-time themselves to the new
  take), B-DONE with «الراوي تغيّر» above it.
- **«أبطأ شوي»** → no new take: `voice.mjs tighten --film "{العنوان}" --slower 1` (longer pauses between sentences,
  the voice itself untouched; a second time `--slower 2`), the voice's last steps again, `build.mjs film` for the looks built,
  B-DONE with «صار أبطأ: الوقفات بين الجمل أطول، والصوت نفسه ما تغيّر» above it. «أسرع» → `voice.mjs tighten` with
  no `--slower`, the same steps.
- **«خلّ الكاميرا أقرب»** → in the story's code: flat, every `SHOTS` zoom × 1.15 (keep what the line shows above the
  captions); characters, every shot's `fov` × 0.87; full 3D, the camera keys closer by its guide. Stills of three
  moments first (`build.mjs stills`), then the film. A sample film (`"sample": true`) has no code folder yet: copy that
  look's sample files into `.styles/{العنوان}/code/<look>/` first (flat: `kit/flat/sample/set.js`, `film.js`;
  characters: `kit/paper3d/story2.js`, `film2.js`; full 3D: `kit/world3d/film3.js`, `story3.js`) and change the copy;
  the build uses a look's own folder whenever it is there.
- **A changed line** after the voice («خلّ السطر الأول أقصر») → the plan, then a new take (it costs: say it in one
  line and wait for «نعم»), the voice's last steps, the films.
- **«غيّر الغلاف»** → the plan's `cover` (another `line`, `at` 0-1 inside it, other `words`), then `build.mjs cover
  "…الخطة.json"`.
- **«خلّ الصوت أخف»** → `"fxDb": -4` in the plan (again: −8); «الموسيقى أعلى» / «أوطى» → `"musicDb": 3` / `-3`;
  «شيل الموسيقى» → `"music": false`; then `build.mjs film`.

N-KEEP: «تمام ✅ الفيلم في جاهز/{العنوان}، وكل ملفاته جنبه»

W-LOOK: «أرسم القصة بستايل «{الستايل}» ⏳ قرابة {المدة}، وأرسل لك لوحته قبل ما أبني الفيلم{، وبتطلع في فريج خليجي قديم على البحر، لأن هالستايل ما عنده مكان غيره}»
(The last part only for a 3D look on a story set outside the Gulf.)

S-BOARD: «لوحة «{الستايل}»: صورة لكل سطر، بنفس الصوت ونفس الثواني. فتحتها لك.
اكتب «ابنِه» وأبني الفيلم (قرابة {المدة})، أو غيّر أي صورة بكلامك، أو اكتب: وقّف»

N-STOP: «وقفت هنا ✅ اللوحة في مشاريع/{العنوان}/اللوحة.jpg. ولما تبي الفيلم اكتب: ابنِه»

N-NEEDTWO: «عشان أصوّرهم جنب بعض، أحتاج ستايلين على الأقل. أبني لك «{ستايل ثاني يناسب القصة}» بنفس الصوت؟ اكتب: نعم»

SIDE-DONE: «جاهز ✅ جاهز/{العنوان}/{العنوان} - الثلاثة جنب بعض.mp4
عرضي (16:9)، {الستايلات بالترتيب من اليمين} على نفس الثانية، وتحت كل واحد اسمه
انشره واسأل متابعينك: أي ستايل فاز؟»

## Rules for every film
- **One story, one voice, one clock.** The words never need one look's picture to make sense; every look keys its
  moves to the measured words, never to fixed seconds, so a new take re-times every film by itself.
- **Every line names a person, a part or a place**, and the picture lands on its key word.
- **Frame 0 is alive** (the place already moving, the hook's thing on screen), never a title card or a fade from black.
- **Sounds:** each answers three questions, or is left out: what happened, what should the viewer notice, why does
  sound help. Never a sound starting inside a spoken word (a hit lands about 70 ms before its word, in the pause), no
  whoosh on every cut, no ticking under speech, never a noise bed. Light music sits 15 dB under the voice and never
  drops out.
- **On screen:** only the shared captions and short Arabic labels; no harakat, no punctuation except a question's «؟»;
  digits in Arabic (٤٩). Nothing a line shows sits under the captions.
- **Respect** (`method.md` § respect): no mosque or religious sign, no weapon, army or war, no flag or leader, no brand
  or logo, nothing that harms; men in a thobe and a plain ghutra without an igal, or plain clothes; women in an abaya
  and headscarf; never a real person's likeness. Never write «خذ» anywhere he or a viewer reads.
- **Honest:** one or two numbers at most, true, each with a source you can name in the plan's `sources`. Never invent
  views, results or what «works». What a look cannot draw is said in the plan, never promised.
- One heavy job at a time on his computer; renders use one worker.

## Tools
| Job | Tool | The decision that matters |
|---|---|---|
| Install check | `scripts/install.mjs` | installs nothing without his «نعم» (ffmpeg by winget or Homebrew, the render browser by HyperFrames) |
| The length | `build.mjs time` | before the voice the seconds are planned; after it, measured. Say «قرابة» until measured |
| The board | `build.mjs board` | the same page as the film, one frame a line on the planned or measured clock; you read it before he sees it |
| A story's drawing | `kit/<look>/README.md` → `.styles/{العنوان}/code/<look>/` | the kit's sample code is a model to copy, never shipped inside a new story |
| The narrator | `voice.mjs design / save / say` (ElevenLabs Voice Design, Eleven v4) | his credits: only with his key and his yes; a voice designed for him, never a library voice; never resend a request yourself |
| The pace | `voice.mjs tighten [--slower 1/2]` | shortens or keeps pauses inside silence only; the voice is never stretched or slowed |
| The clock | `beats.mjs` | every word timed on the audio itself; the API's word times run late after a pause and only name the words |
| His own voice | `listen.mjs` (Whisper, on his computer) | nothing leaves his computer; the model downloads once after his «نعم» |
| Music | `voice.mjs music` (ElevenLabs Music) | one request, a paid ElevenLabs plan; else his own file, or none |
| The films | `build.mjs film` (HyperFrames, one worker) | the free disk checked first; the 3D looks draw on the graphics card |
| Sounds and mix | `scripts/finish.mjs` (the build runs it) | every sound made in code, placed outside the words and checked on the voice; −14 LUFS |
| Side by side | `build.mjs side` | 16:9, the built looks on the same second, the first look on the right, one voice |
| A lost answer | `voice.mjs recover`, `voice.mjs credits` | look in his account's history before paying again |

## Money
- ElevenLabs is the only thing here that costs, and it costs **his** credits. The cost is named before he says yes
  (P, the «غيّر الصوت» options, a changed line after the voice): a take is about half a credit per character of
  `tts.txt`; designing three voices about one credit per character of the preview text, once per narrator; music
  about 15 a second (§ planned and measured). `build.mjs time` gives these as `credits` (the design and the take as
  one number, rounded up to ten): P names those. Writing a plan, a board or a film never authorises a request by
  itself.
- **After a lost answer** (the connection dropped, a timeout, the window closed) the request may have been made and
  billed. Before trying again: `voice.mjs recover` lists the latest takes in his account (reading it is free). The take
  is there (the same text) → `voice.mjs recover --get <id> --film "{العنوان}"`, then `listen.mjs` on that file (the
  history has no word times) and the voice's last steps. Not there → `voice.mjs credits` (did the counter move?); only then, and
  with one line to him, ask again. The ledger is `.styles/credits.json`.
- Nothing is installed, bought or posted as a hidden step. Posting is his.

## Planned and measured
Seconds of film are **planned** before the voice (`build.mjs time`: 2.6 words a second, pauses by rule) and
**measured** after it (`beats.mjs`, every word on the audio); every message before the voice says «قرابة». Render times
below were measured on the build PC (2026-12-02: a desktop with a strong graphics card, one render worker, other
renders running beside it); a laptop can take two to four times longer, and the 3D looks the most.
| What | Planned (for messages) | Measured | How |
|---|---|---|---|
| The sample's length | 45.6 s on the planned clock | 44.4 s after the voice | `build.mjs time`; `beats.mjs` on the take |
| Flat film, 44.4 s | about 3-4 min | render 115-146 s, the whole build 3.0 min (+ about 35 s for the cover) | `build.mjs film` log, PC clock |
| Characters film, 44.4 s | about 4-5 min | render 2 min 54 s (1,334 frames), sound and checks about 1 min | the look's render log |
| Full 3D film, 44.4 s | about 6-8 min | render 3 min 14 s (1,334 frames, 0.14 s a frame on the graphics card), sound and checks about 22 s | the look's render log, PC clock |
| A board of 9 stills a look | about 1 min a look | flat 16 s, characters 34 s, full 3D 35 s of render | `build.mjs board` from the installed zip, the planned clock, 2026-12-03 |
| A new story's drawing code | flat about 15 min, each 3D look about 15-20 min | not measured yet | |
| The voice's take, 636 characters | about 300 credits | 308 credits | its own item in the account's history, 2026-12-02 |
| Music, 47 s | about 700 credits | 712 credits | the account's counter before and after |
| Voice design (3 voices), a 198-character preview | about 200 credits | 198 credits, on the counter a minute or two late (no history item) | the account's counter and history, 2026-12-02 |
| Sound cues | 30 or more | flat 40, characters 34, none inside a word | `report.json` of the sample films |

## Tool facts (checked 2026-12-02; these change, the method above does not)
- **HyperFrames 0.8.225** (npm, fetched by `npx` when a film renders; not inside the zip): one worker streams frames
  into the encoder (about 2 MB a second of film on disk, plus 0.6 GB); two workers keep every frame on disk (about
  35 MB a second) and are rarely faster. Its capture can slip a few pixels and leave a magenta strip on top: the
  build finds it and crops it. Left to itself it probes for a graphics card once and falls back to software drawing
  when it finds none, far slower for the 3D looks (not measured), so the build forces the card (`--browser-gpu`) for
  the two looks that draw WebGL (ANGLE on Windows) and tries once more without it if the forced card cannot draw.
- **three.js r187** is inside the kit (MIT, `kit/world3d/LICENSE-three.txt`); everything in the 3D world is built in
  code, no downloaded models, textures or sky images.
- **ElevenLabs:** Voice Design makes three voices from an English description and a preview text (about one credit a
  preview character, reaching the account's counter a minute or two late, with no history item); Eleven v4
  (`eleven_v4`) reads the take with word timings; its word times run up to about 0.3 s late after a pause (measured
  on the sample take), so only the measured clock is used. Music needs a paid plan (a 401, 402 or 403 answer). A key
  sits in `مفتاح الصوت.txt` or `ELEVENLABS_API_KEY`, never in the chat.
- **Whisper** (HyperFrames' whisper.cpp): the medium model, about 1.5 GB, downloaded once.
- **Claude Code:** the AskUserQuestion tool takes up to four questions of two to four options each, and adds «Other»
  for a typed answer by itself.

*English footer: instructions for Claude for the free skill «ستايلات خام» 1.0: install check; what is already decided
first; ten story ideas; the look, dialect and length in one clickable round with a typed fallback; the plan (nine lines
that every look can show) and the board in one message; one voice for every look (a designed ElevenLabs narrator on
Eleven v4, or his own voice through Whisper) with money gates and a recovery path; the films in up to three looks with
covers, title, description and a pinned question; the five next lines and other changes in words; the rules, the
tools with the decision that matters, planned against measured numbers, and dated tool facts. The Arabic messages are
sent word for word.*
