// التمارين والجداول. غيّر الكلام والترتيب من هني.
import { MOVES as AR } from '../content.js'
import { MOVES as EN } from '../en.js'

export const GROUPS = {
  chest: ['الصدر', 'Chest'], back: ['الظهر', 'Back'], shoulders: ['الأكتاف', 'Shoulders'], biceps: ['الباي', 'Biceps'], triceps: ['التراي', 'Triceps'],
  quads: ['الفخذ الأمامي', 'Quads'], hams: ['الخلفي والمؤخرة', 'Hamstrings and glutes'], calves: ['السمانة', 'Calves'], core: ['البطن', 'Abs'], cardio: ['لياقة', 'Cardio'],
}
export const TOOLS = {
  db: ['دمبل', 'Dumbbells'], bench: ['كرسي أو بنش', 'Bench or chair'], kb: ['كيتل بل', 'Kettlebell'], band: ['مطاط مقاومة', 'Resistance band'], trx: ['حبال تعليق', 'Suspension straps'], pullbar: ['بار عقلة', 'Pull-up bar'],
}

// الزيادة على تمارين البرنامج الأول: [المجموعة، الأدوات، الاسم، الشرح، Name, How]
const MORE = {
  'floor-press': ['chest', 'db', 'بنش دمبل على الأرض', 'انسدح على الأرض وادفع الدمبل، ووقّف ثانية لما يلمس كوعك الأرض.', 'Dumbbell floor press', 'Lie on the floor and press. Pause for a second when your elbows touch the floor.'],
  'dumbbell-chest-fly': ['chest', 'db bench', 'فراشة دمبل', 'افتح إيدينك بقوس واسع وثنية كوع خفيفة، وسكّر بصدرك.', 'Dumbbell fly', 'Open your arms in a wide arc with a slight bend, then close with your chest.'],
  'wide-push-up': ['chest', 'bw', 'بوش أب واسع', 'إيدينك أوسع من كتفك، وانزل بصدرك بهدوء.', 'Wide push-up', 'Hands wider than your shoulders. Lower your chest slowly.'],
  'incline-push-up': ['chest', 'bw', 'بوش أب مرتفع', 'إيدينك على شي مرتفع وثابت. أسهل من البوش أب العادي.', 'Incline push-up', 'Hands on something high and steady. Easier than a normal push-up.'],
  'decline-push-up': ['chest', 'bw', 'بوش أب ريولك فوق', 'ريولك على شي مرتفع، وبطنك مشدود لا ينزل.', 'Decline push-up', 'Feet on something high, and keep your abs tight so your hips do not drop.'],
  'bodyweight-knee-push-ups': ['chest', 'bw', 'بوش أب على الركب', 'ركبك على الأرض، وجسمك خط واحد من الراس للركبة.', 'Knee push-up', 'Knees on the floor and one straight line from head to knees.'],
  'kettlebell-floor-press': ['chest', 'kb', 'بنش كيتل بل على الأرض', 'رسغك مستقيم، وادفع لين إيدك تنمد.', 'Kettlebell floor press', 'Keep your wrists straight and press until your arms are straight.'],
  'suspension-chest-press': ['chest', 'trx', 'دفع صدر بالحبال', 'كل ما ميّلت جسمك أكثر صار أصعب. بطنك مشدود.', 'Suspension chest press', 'The more you lean, the harder it gets. Keep your abs tight.'],
  'standing-dumbbell-overhead-press': ['shoulders', 'db', 'دفع كتف دمبل واقف', 'شد بطنك ومؤخرتك، وادفع بدون ما تميل ورا.', 'Standing dumbbell press', 'Tighten your abs and glutes, and press without leaning back.'],
  'two-arm-kettlebell-military-press': ['shoulders', 'kb', 'دفع كتف كيتل بل', 'الكيتل بل على ساعدك، وادفع سيده فوق.', 'Kettlebell overhead press', 'Rest the bells on your forearms and press straight up.'],
  'band-overhead-press': ['shoulders', 'band', 'دفع كتف بالمطاط', 'ثبّت المطاط تحت ريولك، وادفع فوق راسك.', 'Band overhead press', 'Stand on the band and press overhead.'],
  'pike-push-up': ['shoulders', 'bw', 'بوش أب كتف', 'ارفع وركك فوق، ونزّل راسك صوب الأرض.', 'Pike push-up', 'Lift your hips high and lower your head towards the floor.'],
  'band-lateral-raise': ['shoulders', 'band', 'رفرفة جانبي بالمطاط', 'ارفع لين مستوى الكتف، ونزّل أهدى.', 'Band lateral raise', 'Raise to shoulder height and lower even slower.'],
  'prone-y-t-raises': ['shoulders', 'db gym', 'رفع Y و T منبطح', 'انبطح على بنش مايل وارفع إيدينك على شكل Y وبعدها T، وضم لوحين كتفك.', 'Prone Y-T raise', 'Lie face down on an incline bench and raise your arms in a Y, then a T, squeezing your shoulder blades.'],
  'band-high-face-pull': ['shoulders', 'band', 'فيس بول بالمطاط', 'اسحب المطاط صوب ويهك وكوعك فوق.', 'Band face pull', 'Pull the band towards your face with high elbows.'],
  'suspension-face-pull': ['shoulders', 'trx', 'فيس بول بالحبال', 'اسحب جسمك لين إيدينك جنب ويهك.', 'Suspension face pull', 'Pull your body up until your hands are beside your face.'],
  'suspension-y-raise': ['shoulders', 'trx', 'رفع Y بالحبال', 'افتح إيدينك فوق على شكل Y، وجسمك خط واحد.', 'Suspension Y raise', 'Open your arms overhead in a Y with your body in one line.'],
  'diamond-push-ups': ['triceps', 'bw', 'بوش أب ماسة', 'قرّب إيدينك تحت صدرك، وكوعك قريب من جسمك.', 'Diamond push-up', 'Hands together under your chest and elbows close to your body.'],
  'band-tricep-kickbacks': ['triceps', 'band', 'كيك باك بالمطاط', 'ثبّت العضد ومد إيدك ورا للآخر.', 'Band kickback', 'Keep your upper arms still and straighten your arms behind you.'],
  'suspension-standing-triceps-extension': ['triceps', 'trx', 'تراي بالحبال', 'اثنِ كوعك بس، وجسمك خط واحد.', 'Suspension triceps extension', 'Bend only at the elbows and keep your body in one line.'],
  'seated-dumbbell-curl': ['biceps', 'db bench', 'باي دمبل جالس', 'كوعك ثابت بجنب جسمك، وارفع بدون مرجحة.', 'Seated dumbbell curl', 'Elbows still at your sides. Curl without swinging.'],
  'kettlebell-curl': ['biceps', 'kb', 'باي كيتل بل', 'ارفع بهدوء ونزّل للآخر.', 'Kettlebell curl', 'Curl slowly and lower all the way.'],
  'band-curl': ['biceps', 'band', 'باي بالمطاط', 'المطاط تحت ريولك، واعصر فوق ثانية.', 'Band curl', 'Stand on the band and squeeze for a second at the top.'],
  'suspension-biceps-curl': ['biceps', 'trx', 'باي بالحبال', 'كوعك مرفوع وثابت، واسحب جسمك بإيدك بس.', 'Suspension biceps curl', 'Keep your elbows high and still, and pull with your arms only.'],
  'chin-ups': ['back', 'pullbar', 'عقلة مسكة عكسية', 'كفوفك صوبك، واسحب صدرك للبار.', 'Chin-up', 'Palms facing you. Pull your chest to the bar.'],
  'wide-grip-pull-up': ['back', 'pullbar', 'عقلة واسعة', 'مسكة أوسع من الكتف، وانزل للآخر.', 'Wide-grip pull-up', 'Grip wider than your shoulders and lower all the way.'],
  'band-seated-pulldown': ['back', 'band', 'سحب علوي بالمطاط', 'ثبّت المطاط فوقك، واسحب كوعك صوب جنبك.', 'Band pulldown', 'Fix the band above you and pull your elbows to your sides.'],
  'dumbbell-row-bilateral': ['back', 'db', 'سحب دمبل منحني', 'ميّل جذعك وظهرك مستقيم، واسحب صوب وركك.', 'Bent-over dumbbell row', 'Lean forward with a flat back and pull towards your hips.'],
  'kettlebell-single-arm-row': ['back', 'kb', 'سحب كيتل بل إيد وحدة', 'اسحب صوب وركك بدون ما يلف ظهرك.', 'Single-arm kettlebell row', 'Pull to your hip without twisting your back.'],
  'band-row': ['back', 'band', 'سحب بالمطاط', 'اسحب صوب بطنك وضم لوحين كتفك ثانية.', 'Band row', 'Pull to your stomach and squeeze your shoulder blades for a second.'],
  'suspension-row': ['back', 'trx', 'سحب بالحبال', 'جسمك خط واحد، واسحب صدرك صوب إيدينك.', 'Suspension row', 'Body in one line. Pull your chest to your hands.'],
  'towel-doorframe-row': ['back', 'bw', 'سحب بالفوطة على الباب', 'لف الفوطة على مقابض باب ثابت، وتأكد إنه متين قبل ما تبدأ.', 'Towel door row', 'Loop a towel around solid door handles. Check that the door is strong first.'],
  'supermans': ['back', 'bw', 'سوبرمان', 'ارفع صدرك وريولك مع بعض، ووقّف ثانية.', 'Superman', 'Lift your chest and legs together and hold for a second.'],
  'bodyweight-squat': ['quads', 'bw', 'سكوات بوزن الجسم', 'كعبك على الأرض، وركبك باتجاه أصابعك.', 'Bodyweight squat', 'Heels down and knees in line with your toes.'],
  'kettlebell-goblet-squat': ['quads', 'kb', 'قوبلت سكوات كيتل بل', 'امسك الكيتل بل عند صدرك، وانزل وصدرك مرفوع.', 'Kettlebell goblet squat', 'Hold the bell at your chest and go down with your chest up.'],
  'band-squat': ['quads', 'band', 'سكوات بالمطاط', 'المطاط تحت ريولك وعلى كتفك، وانزل بهدوء.', 'Band squat', 'Band under your feet and over your shoulders. Go down slowly.'],
  'suspension-squat': ['quads', 'trx', 'سكوات بالحبال', 'استخدم الحبال للتوازن بس، والشغل على ريولك.', 'Suspension squat', 'Use the straps only for balance and let your legs work.'],
  'dumbbell-reverse-lunge': ['quads', 'db', 'لانجز ورا بالدمبل', 'خطوة ورا وانزل سيده. العدات لكل ريل.', 'Dumbbell reverse lunge', 'Step back and go straight down. Reps are for each leg.'],
  'bodyweight-reverse-lunge': ['quads', 'bw', 'لانجز ورا', 'خطوة ورا وجذعك مستقيم. العدات لكل ريل.', 'Reverse lunge', 'Step back with an upright torso. Reps are for each leg.'],
  'bulgarian-split-squat': ['quads', 'bench', 'بلغاري بوزن الجسم', 'ريلك الورانية على الكرسي. العدات لكل ريل.', 'Bodyweight Bulgarian split squat', 'Back foot on the bench. Reps are for each leg.'],
  'wall-sit': ['quads', 'bw', 'جلوس على الطوفة', 'ظهرك لازق في الطوفة وركبتك زاوية قايمة، واثبت.', 'Wall sit', 'Back flat on the wall, knees at 90 degrees, and hold.'],
  'dumbbell-sumo-squat': ['quads', 'db', 'سومو سكوات', 'ريولك واسعة وأصابعك لي برع، وانزل سيده.', 'Dumbbell sumo squat', 'Wide stance with your toes out. Go straight down.'],
  'kettlebell-romanian-deadlift': ['hams', 'kb', 'ديدلفت روماني كيتل بل', 'رجّع وركك ورا، وظهرك مستقيم.', 'Kettlebell Romanian deadlift', 'Push your hips back with a flat back.'],
  'band-romanian-deadlift': ['hams', 'band', 'ديدلفت روماني بالمطاط', 'رجّع وركك ورا لين تحس الخلفي يتمدد.', 'Band Romanian deadlift', 'Push your hips back until your hamstrings stretch.'],
  'kettlebell-swing': ['hams', 'kb', 'سوينق كيتل بل', 'القوة من وركك مب من إيدينك.', 'Kettlebell swing', 'The power comes from your hips, not your arms.'],
  'single-leg-dumbbell-romanian-deadlift': ['hams', 'db', 'ديدلفت ريل وحدة', 'وركك مستوي وظهرك مستقيم. العدات لكل ريل.', 'Single-leg Romanian deadlift', 'Hips level and back flat. Reps are for each leg.'],
  'glute-bridge': ['hams', 'bw', 'جسر المؤخرة', 'ادفع بكعبك واعصر المؤخرة فوق ثانية.', 'Glute bridge', 'Push through your heels and squeeze your glutes at the top.'],
  'single-leg-glute-bridge': ['hams', 'bw', 'جسر ريل وحدة', 'وركك مستوي ما يميل. العدات لكل ريل.', 'Single-leg glute bridge', 'Keep your hips level. Reps are for each leg.'],
  'band-glute-bridge': ['hams', 'band', 'جسر المؤخرة بالمطاط', 'المطاط فوق الركبة، وادفع ركبك لي برع.', 'Band glute bridge', 'Band above your knees. Push your knees out.'],
  'suspension-hamstring-curl': ['hams', 'trx', 'رفس خلفي بالحبال', 'وركك مرفوع طول الحركة، واسحب كعبك.', 'Suspension leg curl', 'Keep your hips up the whole time and pull your heels in.'],
  'towel-slide-leg-curl': ['hams', 'bw', 'رفس خلفي بالفوطة', 'كعبك على فوطة وأرض ملسة، واسحب بهدوء.', 'Towel leg curl', 'Heels on a towel on a smooth floor. Pull in slowly.'],
  'bodyweight-donkey-calf-raise': ['calves', 'bw', 'سمانة منحني', 'اسند إيدينك وارفع كعبك للآخر.', 'Donkey calf raise', 'Lean on your hands and raise your heels all the way.'],
  'dumbbell-single-leg-calf-raise': ['calves', 'db', 'سمانة ريل وحدة بالدمبل', 'انزل بكعبك للآخر وارفع بهدوء. العدات لكل ريل.', 'Single-leg dumbbell calf raise', 'Drop your heel all the way, then rise slowly. Reps are for each leg.'],
  'kettlebell-calf-raise': ['calves', 'kb', 'سمانة كيتل بل', 'وقّف ثانية فوق.', 'Kettlebell calf raise', 'Pause for a second at the top.'],
  'dead-bug': ['core', 'bw', 'ديد بق', 'أسفل ظهرك لازق في الأرض، وحرّك الإيد والريل العكس.', 'Dead bug', 'Keep your lower back on the floor and move the opposite arm and leg.'],
  'elbow-side-plank': ['core', 'bw', 'بلانك جانبي', 'وركك مرفوع وجسمك خط واحد. الوقت لكل جنب.', 'Side plank', 'Hips up and body in one line. Time is for each side.'],
  'lying-straight-leg-raise': ['core', 'bw', 'رفع الريول منسدح', 'نزّل ريولك بهدوء بدون ما يرتفع ظهرك.', 'Lying leg raise', 'Lower your legs slowly without lifting your back.'],
  'v-up': ['core', 'bw', 'في أب', 'ارفع إيدينك وريولك مع بعض.', 'V-up', 'Lift your arms and legs together.'],
  'bird-dog': ['core', 'bw', 'بيرد دوق', 'مد الإيد والريل العكس، ووركك ثابت.', 'Bird dog', 'Reach the opposite arm and leg and keep your hips still.'],
  'hanging-knee-raises': ['core', 'pullbar', 'رفع الركب تعليق', 'ارفع ركبك صوب صدرك بدون مرجحة.', 'Hanging knee raise', 'Bring your knees to your chest without swinging.'],
  'suspension-knee-tuck': ['core', 'trx', 'سحب الركب بالحبال', 'كتفك فوق إيدينك، واسحب ركبك لصدرك.', 'Suspension knee tuck', 'Shoulders over your hands. Pull your knees to your chest.'],
  'burpee': ['cardio', 'bw', 'بيربي', 'انزل، مد ريولك، ارجع ونط. خلك على سرعة تقدر تكملها.', 'Burpee', 'Down, kick back, return and jump. Keep a pace you can hold.'],
  'jumping-jack': ['cardio', 'bw', 'جمبنق جاك', 'نط بخفة على أطراف أصابعك.', 'Jumping jack', 'Jump lightly on the balls of your feet.'],
  'high-knees-running': ['cardio', 'bw', 'جري مكانك بركب مرفوعة', 'ارفع ركبك لين مستوى وركك.', 'High knees', 'Bring your knees up to hip level.'],
  'jump-squats': ['cardio', 'bw', 'سكوات مع نط', 'انزل على الأرض بهدوء وركبك مثنية.', 'Jump squat', 'Land softly with bent knees.'],
}

const GYM = new Set('dumbbell-incline-bench-press dumbbell-seated-overhead-press dumbbell-seated-overhead-tricep-extension dumbbell-incline-curl chest-supported-dumbbell-row back-extension parallel-bar-dips landmine-t-bar-rows'.split(' '))
const BENCH = new Set('dumbbell-bench-press dumbbell-concentration-curl dumbbell-single-arm-row dumbbell-bulgarian-split-squat'.split(' '))
/** الأدوات المطلوبة لتمارين البرنامج الأول، من اسمها. */
function needs(id) {
  if (id === 'pull-ups' || id === 'hanging-leg-raise') return 'pullbar'
  if (id === 'bench-dips') return 'bench'
  const kind = /^(barbell|ez)/.test(id) ? 'bar' : /^dumbbell|^arnold|^chest-supported/.test(id) ? 'db' : /cable|pulldown/.test(id) ? 'cable' : id === 'landmine-t-bar-rows' ? 'bar'
    : ['push-up', 'single-leg-standing-calf-raise', 'crunches', 'reverse-crunch', 'bicycle-crunches', 'front-plank-on-elbows', 'mountain-climber'].includes(id) ? 'bw' : 'machine'
  return kind + (GYM.has(id) ? ' gym' : BENCH.has(id) ? ' bench' : '')
}
const TIMED = new Set('front-plank-on-elbows elbow-side-plank wall-sit mountain-climber jumping-jack high-knees-running'.split(' '))

/** id → { group, need, name: [عربي، English], how: [عربي، English], timed } . الترتيب نفس ترتيب الصور. */
export const MOVES = {
  ...Object.fromEntries(Object.keys(AR).map((id) => [id, { group: id === 'mountain-climber' ? 'cardio' : AR[id][1], need: needs(id).split(' '), name: [AR[id][0], EN[id][0]], how: [AR[id][4], EN[id][1]], timed: TIMED.has(id) }])),
  ...Object.fromEntries(Object.entries(MORE).map(([id, [group, need, ar, how, en, enHow]]) => [id, { group, need: need.split(' '), name: [ar, en], how: [how, enHow], timed: TIMED.has(id) }])),
}

// لكل حركة: البدايل مرتبة من الأفضل. المولّد ياخذ أول واحد يناسب أدوات الشخص.
const list = (s) => s.split(' ')
export const SLOTS = {
  chest1: list('barbell-bench-press dumbbell-bench-press machine-chest-press smith-machine-bench-press floor-press kettlebell-floor-press suspension-chest-press push-up wide-push-up decline-push-up incline-push-up bodyweight-knee-push-ups'),
  chest2: list('dumbbell-incline-bench-press barbell-incline-bench-press machine-chest-press dumbbell-chest-fly decline-push-up wide-push-up push-up incline-push-up'),
  chest3: list('machine-pec-fly cable-pec-fly parallel-bar-dips dumbbell-chest-fly wide-push-up incline-push-up'),
  press: list('dumbbell-seated-overhead-press barbell-overhead-press selectorized-overhead-press-machine arnold-press standing-dumbbell-overhead-press two-arm-kettlebell-military-press band-overhead-press pike-push-up'),
  side: list('dumbbell-lateral-raise cable-low-single-arm-lateral-raise machine-lateral-raise band-lateral-raise suspension-y-raise'),
  rear: list('cable-rope-face-pulls reverse-pec-deck dumbbell-rear-delt-fly band-high-face-pull suspension-face-pull prone-y-t-raises'),
  trap: list('dumbbell-shrug barbell-shrug'),
  pull: list('lat-pulldown pull-ups narrow-pulldown machine-assisted-pull-up chin-ups wide-grip-pull-up band-seated-pulldown supermans'),
  row: list('barbell-bent-over-row machine-seated-cable-row landmine-t-bar-rows chest-supported-dumbbell-row dumbbell-single-arm-row dumbbell-row-bilateral kettlebell-single-arm-row band-row suspension-row towel-doorframe-row'),
  lat: list('cable-rope-pullover straight-arm-lat-pulldown'),
  squat: list('barbell-squat machine-hack-squat machine-leg-press smith-machine-squat dumbbell-goblet-squat kettlebell-goblet-squat dumbbell-sumo-squat band-squat suspension-squat bodyweight-squat'),
  lunge: list('dumbbell-bulgarian-split-squat dumbbell-walking-lunges dumbbell-reverse-lunge bulgarian-split-squat bodyweight-reverse-lunge'),
  hinge: list('barbell-romanian-deadlift dumbbell-stiff-leg-deadlift single-leg-dumbbell-romanian-deadlift kettlebell-romanian-deadlift kettlebell-swing band-romanian-deadlift single-leg-glute-bridge'),
  quad: list('machine-leg-extension wall-sit'),
  ham: list('seated-leg-curl lying-leg-curl suspension-hamstring-curl towel-slide-leg-curl'),
  glute: list('barbell-hip-thrust glute-kickback-machine band-glute-bridge glute-bridge single-leg-glute-bridge'),
  calf: list('standing-calf-raise-machine machine-seated-calf-raise dumbbell-single-leg-calf-raise kettlebell-calf-raise single-leg-standing-calf-raise bodyweight-donkey-calf-raise'),
  biceps: list('ez-bar-curl dumbbell-incline-curl dumbbell-hammer-curl cable-bar-curl barbell-curl machine-preacher-curl seated-dumbbell-curl dumbbell-concentration-curl kettlebell-curl band-curl suspension-biceps-curl chin-ups'),
  triceps: list('cable-rope-pushdown cable-rope-overhead-tricep-extension ez-bar-skullcrusher cable-bar-pushdown dumbbell-seated-overhead-tricep-extension dumbbell-tricep-kickback band-tricep-kickbacks suspension-standing-triceps-extension diamond-push-ups bench-dips'),
  core: list('kneeling-cable-crunch hanging-leg-raise front-plank-on-elbows hanging-knee-raises suspension-knee-tuck dead-bug elbow-side-plank bicycle-crunches lying-straight-leg-raise reverse-crunch bird-dog v-up'),
  cardio: list('mountain-climber jumping-jack high-knees-running burpee jump-squats'),
}
export const BIG = new Set(['chest1', 'chest2', 'press', 'pull', 'row', 'squat', 'lunge', 'hinge', 'glute'])
// صعبة على البادي
export const HARD = new Set(list('barbell-overhead-press barbell-bent-over-row landmine-t-bar-rows pull-ups chin-ups wide-grip-pull-up hanging-leg-raise parallel-bar-dips ez-bar-skullcrusher dumbbell-bulgarian-split-squat bulgarian-split-squat single-leg-dumbbell-romanian-deadlift kettlebell-swing barbell-deadlift v-up decline-push-up diamond-push-ups burpee jump-squats suspension-knee-tuck pike-push-up'))

export const TYPES = {
  full: ['جسم كامل', 'Full body', 'squat chest1 row hinge press core'],
  upper: ['أبر', 'Upper', 'chest1 row press pull biceps triceps side'],
  lower: ['لور', 'Lower', 'squat hinge lunge ham calf core'],
  push: ['بوش', 'Push', 'chest1 press chest2 chest3 side triceps'],
  pull: ['بول', 'Pull', 'pull row rear row biceps biceps'],
  legs: ['ليق', 'Legs', 'squat hinge quad ham glute calf'],
  chest: ['صدر', 'Chest', 'chest1 chest2 chest3 chest1 core'],
  back: ['ظهر', 'Back', 'pull row lat row pull'],
  shoulders: ['أكتاف', 'Shoulders', 'press side rear press side trap'],
  arms: ['باي وتراي', 'Arms', 'biceps triceps biceps triceps biceps triceps'],
}
export const SPLITS = {
  full: { name: ['جسم كامل', 'Full body'], note: ['كل عضلاتك في كل تمرين', 'Every muscle in every workout'], days: ['full'], min: 2 },
  ul: { name: ['أبر ولور', 'Upper lower'], note: ['يوم للجزء العلوي ويوم للريول', 'One day upper body, one day legs'], days: ['upper', 'lower'], min: 2 },
  ppl: { name: ['بوش بول ليق', 'Push pull legs'], note: ['صدر وكتف وتراي، ظهر وباي، ريول', 'Chest, shoulders, triceps; back, biceps; legs'], days: ['push', 'pull', 'legs'], min: 3 },
  bro: { name: ['كل يوم عضلة', 'One muscle a day'], note: ['صدر، ظهر، ليق، أكتاف، باي وتراي', 'Chest, back, legs, shoulders, arms'], days: ['chest', 'back', 'legs', 'shoulders', 'arms'], min: 5 },
}
export const BEST = { 2: 'full', 3: 'full', 4: 'ul', 5: 'bro', 6: 'ppl' }

export const MISTAKES = {
  'Arms go too low': 'الإيد تنزل وايد', 'Arms stop too early': 'الإيد توقف بدري', 'Back leaves the wall': 'الظهر يبتعد عن الطوفة', 'Chest caves in': 'الصدر طايح داخل',
  'Chest rolls forward': 'الصدر يلف جدام', 'Chest stays far from the door': 'الصدر بعيد عن الباب', 'Feet stay too far out': 'الريول بعيدة وايد', 'Hands stop too high': 'الإيد توقف فوق',
  'Hanging on the straps': 'التعلق بالحبال', 'Hips drop': 'الورك نازل', 'Knees stay too low': 'الركب ما ترتفع', 'Landing on stiff legs': 'النزول بريول متصلبة', 'Sitting too high': 'الجلسة مرتفعة وايد',
}
