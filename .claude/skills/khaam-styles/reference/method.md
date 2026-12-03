# One story for three looks: the nine-line method («ستايلات خام»)

The whole skill rests on one rule: **every line names something a look can show: a person, a part or a place.** Then
the same words, the same voice and the same seconds work in all three looks, and only what the picture gives changes.

> Not this: «والهوا يتحرك بطريقة ذكية» (no look can draw "a clever way").
> This: «الريح تجي من البحر، تضرب في الفتحة اللي قدامها» (wind, sea, an opening: each look draws them its own way).

## What a story needs
A question about **something that moves** (air, water, blood, a part, people), with **people** in it and a **place** it
happens. The sample has all three: «ليش البرجيل يبرّد البيت بدون كهرباء؟» (a mechanism, a boy and his grandfather, an
old house by the sea). A story with only one of the three still works, but leans on one look (`looks.md`).

## The shape: nine lines, about five seconds each
| # | Beat | Its job | The sample's line |
|---|---|---|---|
| 1 | hook | a contradiction that becomes a question; the only number of the film, if any | قبل مية سنة، صيف الخليج قريب الخمسين، ولا فيه كهرباء. بس غرفة وحدة في هالبيت، باردة. |
| 2 | who | one person with a want, in the place | سالم عمره عشر سنين، هارب من الشمس، ويدخل الغرفة اللي تحت البرج. |
| 3 | felt | what the person feels, then the question in his head | وأول ما يقعد، يحس هوا بارد ينزل على راسه. من فوق؟ |
| 4 | the part | the thing named: its shape, where it is, its name | فوق السطح برج مربع، مفتوح من الأربع جهات. اسمه البرجيل. |
| 5 | step 1 | what drives it, from outside to inside | الريح تجي من البحر، تضرب في الفتحة اللي قدامها. وما لها طريق غير تحت. |
| 6 | step 2 | inside the part: how it is built | داخل البرج جدارين بالعرض، يقسمونه أربع ممرات. ممر ينزل فيه الهوا. |
| 7 | the loop | why it keeps working (the second half of the mechanism) | والممرات الثانية يطلع منها الحار، لأن الريح وهي تلف ورا البرج تسحبه معها. |
| 8 | the extra | the detail that makes it better (a trick, an improvement) | وبعضهم يعلق قماش مبلول في الفتحة، فالهوا يبرد أكثر وهو ينزل. |
| 9 | payoff + question | what it means, then a question to the viewer that he answers in the comments | يعني قبل المكيف بمية سنة، أجدادنا بنوا مكيف يشتغل بالريح. وانت، كنت بتنام فوق السطح، ولا تحت البرجيل؟ |

The same nine beats are in `beats.json` as data, each with `use_when` and what it must keep. A story that needs a
different shape (two people talking, a race against time) keeps the rule and the length, and changes the beats: say so
in the plan. Never force a beat that the story does not have.

## Writing the lines
- **Length:** 100-125 spoken words for the short film (under a minute, the default; the sample: 116 words, 44.4 s);
  9 lines. The longer film (only when asked): 12 lines, 165-195 words (about 65-75 s): the nine beats with a second
  step (after 6), a second extra (after 8) and a turn before the payoff. Count with `build.mjs time` (it prints the
  words and the planned seconds); never count in your head.
- **Every line passes the picture test:** underline its person, part or place. A line with none is rewritten.
- **One clock for the three looks:** nothing in the words may need one look's picture to make sense (no «شف السهم»,
  no «هنا»): the words describe the world, and each look shows it.
- **The dialect:** every line in the user's dialect, the same in the plan, the voice and the captions. The title is a
  question in that dialect («ليش…؟» Gulf, «ليه…؟» Egyptian, «ليش…؟» Levantine, «علاش…؟» Moroccan, «لماذا…؟» MSA).
- **For the voice:** short sentences (5-9 words) joined by «،» and «.»; never «…» (each costs a pause); «؟» only for a
  real question; harakat only in the voice's text, on a word the voice could misread (`voice.mjs` reads it), never in
  the plan's `say` or on screen.
- **The key word:** one word a line that the picture lands on (`key`); the captions mark it, and the board's still for
  that line is taken just after it.
- **Numbers:** at most one or two in the film, true, and shown by something (a thermometer, a counter): the hook's
  number is the best place. A number with no source you can name is left out.
- **The last line** ends on a question the viewer can answer in one word or a choice («…، ولا …؟»).

## What each look shows on a line (`show`)
Write it for each chosen look, in one short Arabic line, under the line in the plan. The look decides the picture, the
words do not change:
- **مسطح (flat):** the part cut open, arrows, a counter or a gauge, a card that turns the thing or shows it from above.
- **شخصيات في عالم 3D (paper3d):** a face and its reaction (sweats, wonders, smiles), in the lit place, a new shot about
  every second.
- **3D كامل (world3d):** where the camera is and where it travels, in one continuous move through the place.
`looks.md` has the table, beat by beat.

## Respect (every story)
Nothing religious (a mosque, a holy place or sign), military (weapons, war, armies) or political (a state, a flag, a
leader, a border). No brand or logo. People: a man in a thobe and a plain ghutra without an igal, or plain clothes; a
woman in an abaya and a headscarf; children in plain clothes; simple faces. Nothing that harms a person or an animal on
screen. A wish that touches one of these is kept and moved quietly to a close safe subject, and the plan says the new
title.

*English footer: the method of «ستايلات خام» for one story told in three looks: every line names a person, a part or a
place; nine beats of about five seconds (hook, who, felt, the part, two steps, the loop, the extra, payoff and
question) with the sample's lines; how to write the lines for one voice and three pictures; what each look shows on a
line; and the respect rules.*
