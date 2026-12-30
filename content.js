// كل الكلام والجداول هني. غيّر الأسماء والمجموعات والعدات من هالملف.

export const GROUPS = { chest: 'صدر', back: 'ظهر', shoulders: 'أكتاف', triceps: 'تراي', biceps: 'باي', quads: 'فخذ أمامي', hams: 'خلفي ومؤخرة', calves: 'سمانة', core: 'بطن' }

export const MUSCLES = {
  Glutes: 'المؤخرة', Core: 'البطن', Quads: 'الفخذ الأمامي', Hamstrings: 'الفخذ الخلفي', 'Front Delts': 'الكتف الأمامي',
  'Upper Back': 'أعلى الظهر', Triceps: 'التراي', Traps: 'الترابيس', Biceps: 'الباي', Calves: 'السمانة', Forearms: 'الساعد',
  'Lower Back': 'أسفل الظهر', Chest: 'الصدر', Lats: 'اللاتس', Adductors: 'الفخذ الداخلي', 'Rear Delts': 'الكتف الخلفي',
  'Side Delts': 'الكتف الجانبي', 'Hip Flexors': 'ثني الورك', Obliques: 'الخواصر', Abductors: 'جانب الورك', Tibialis: 'قصبة الساق', Neck: 'الرقبة',
}

// id: [الاسم, المجموعة, المجاميع, العدات, طريقة الأداء]
export const MOVES = {
  'barbell-bench-press': ['بنش بريس بار', 'chest', 4, '6-8', 'ثبّت ريولك على الأرض وضم لوحين كتفك. نزّل البار لين صدرك وادفع.'],
  'dumbbell-incline-bench-press': ['بنش مايل دمبل', 'chest', 3, '8-10', 'خل الكرسي مايل شوي، ونزّل الدمبل على مستوى أعلى الصدر.'],
  'barbell-incline-bench-press': ['بنش مايل بار', 'chest', 3, '8-10', 'نزّل البار على أعلى صدرك، وكوعك لا يفتح وايد.'],
  'dumbbell-bench-press': ['بنش مستوي دمبل', 'chest', 3, '8-10', 'نزّل الدمبل بهدوء لين تحس الصدر تمدد، وبعدين ادفع.'],
  'smith-machine-bench-press': ['بنش سميث', 'chest', 3, '8-10', 'رتّب الكرسي بحيث ينزل البار على نص صدرك.'],
  'machine-chest-press': ['جهاز دفع الصدر', 'chest', 3, '10-12', 'خل ظهرك لازق في الكرسي وادفع بدون ما تقفل كوعك بقوة.'],
  'machine-pec-fly': ['فراشة جهاز', 'chest', 3, '12-15', 'سكّر إيدينك جدام صدرك واعصر ثانية، وارجع بهدوء.'],
  'cable-pec-fly': ['فراشة كيبل', 'chest', 3, '12-15', 'ثنية الكوع ثابتة طول الحركة، والشغل كله من الصدر.'],
  'parallel-bar-dips': ['ديبس متوازي', 'chest', 3, '8-12', 'ميّل جسمك جدام شوي وانزل لين كوعك يصير زاوية قايمة.'],
  'push-up': ['بوش أب', 'chest', 3, '10-15', 'جسمك خط واحد من راسك لين كعبك، وبطنك مشدود.'],

  'barbell-overhead-press': ['دفع كتف بار واقف', 'shoulders', 4, '6-8', 'شد بطنك ومؤخرتك، وادفع البار فوق راسك على خط مستقيم.'],
  'dumbbell-seated-overhead-press': ['دفع كتف دمبل جالس', 'shoulders', 3, '8-10', 'ظهرك على الكرسي، ونزّل الدمبل لين مستوى إذنك.'],
  'arnold-press': ['آرنولد بريس', 'shoulders', 3, '8-10', 'ابدأ وكفوفك صوبك، ولفها وانت تدفع لي فوق.'],
  'selectorized-overhead-press-machine': ['جهاز دفع الكتف', 'shoulders', 3, '10-12', 'عدّل الكرسي بحيث المقابض على مستوى كتفك.'],
  'dumbbell-lateral-raise': ['رفرفة جانبي دمبل', 'shoulders', 4, '12-15', 'ارفع لين مستوى الكتف بس، وخفف الوزن إذا تمرجحت.'],
  'cable-low-single-arm-lateral-raise': ['رفرفة جانبي كيبل', 'shoulders', 3, '12-15', 'إيد وحدة كل مرة، وارفع بهدوء ونزّل أهدى.'],
  'machine-lateral-raise': ['جهاز رفرفة جانبي', 'shoulders', 3, '12-15', 'ادفع بكوعك مب بإيدك، ووقف عند مستوى الكتف.'],
  'dumbbell-front-raise': ['رفرفة أمامي دمبل', 'shoulders', 3, '12-15', 'ارفع لين مستوى عيونك بدون ما تميل ورا.'],
  'dumbbell-rear-delt-fly': ['رفرفة خلفي دمبل', 'shoulders', 3, '12-15', 'ميّل جذعك وظهرك مستقيم، وافتح إيدينك على الجنب.'],
  'reverse-pec-deck': ['فراشة عكسي جهاز', 'shoulders', 3, '12-15', 'صدرك على المسند، وافتح إيدينك لين مستوى الكتف.'],
  'cable-rope-face-pulls': ['فيس بول حبل', 'shoulders', 3, '12-15', 'اسحب الحبل صوب ويهك وخل كوعك فوق.'],
  'dumbbell-shrug': ['ترابيس دمبل', 'shoulders', 3, '10-12', 'ارفع كتفك صوب إذنك سيده، لا تلفه.'],
  'barbell-shrug': ['ترابيس بار', 'shoulders', 3, '10-12', 'ارفع كتفك وثبّت ثانية فوق، وإيدينك ممدودة.'],

  'cable-rope-pushdown': ['تراي حبل كيبل', 'triceps', 3, '10-12', 'كوعك لازق في جنبك، وافتح الحبل تحت واعصر.'],
  'cable-bar-pushdown': ['تراي بار كيبل', 'triceps', 3, '10-12', 'ادفع البار لي تحت لين إيدك تنمد، والكوع ثابت.'],
  'cable-rope-overhead-tricep-extension': ['تراي حبل فوق الراس', 'triceps', 3, '10-12', 'خل كوعك قريب من راسك، ومد إيدك بالكامل.'],
  'ez-bar-skullcrusher': ['سكل كرشر', 'triceps', 3, '8-12', 'نزّل البار صوب جبهتك بهدوء، والعضد ما يتحرك.'],
  'dumbbell-seated-overhead-tricep-extension': ['تراي دمبل فوق الراس', 'triceps', 3, '10-12', 'نزّل الدمبل ورا راسك، وكوعك لا يفتح.'],
  'barbell-close-grip-bench-press': ['بنش ضيق', 'triceps', 3, '6-10', 'مسكتك بعرض الكتف، وكوعك قريب من جسمك.'],
  'bench-dips': ['ديبس على الكرسي', 'triceps', 3, '10-15', 'ظهرك قريب من الكرسي، وكتفك بعيد عن إذنك.'],
  'dumbbell-tricep-kickback': ['كيك باك دمبل', 'triceps', 3, '12-15', 'ثبّت العضد بجنب جسمك ومد إيدك ورا.'],

  'barbell-curl': ['باي بار', 'biceps', 3, '8-10', 'كوعك بجنب جسمك، وارفع بدون ما تمرجح ظهرك.'],
  'ez-bar-curl': ['باي بار زقزاق', 'biceps', 3, '8-10', 'أريح للرسغ من البار المستقيم. نزّل بهدوء.'],
  'dumbbell-hammer-curl': ['هامر دمبل', 'biceps', 3, '10-12', 'كفوفك مقابل بعض طول الحركة، يشغّل الباي والساعد.'],
  'dumbbell-incline-curl': ['باي دمبل على كرسي مايل', 'biceps', 3, '10-12', 'خل إيدينك تنزل ورا جسمك عشان يتمدد الباي.'],
  'machine-preacher-curl': ['باي جهاز ارتكاز', 'biceps', 3, '10-12', 'عضدك كله على المسند، ونزّل للآخر بهدوء.'],
  'ez-bar-preacher-curl': ['باي ارتكاز بار', 'biceps', 3, '8-12', 'لا ترفع كوعك عن المسند، ولا ترمي الوزن تحت.'],
  'cable-bar-curl': ['باي كيبل', 'biceps', 3, '12-15', 'الكيبل يشد عليك طول الحركة، فاعصر فوق ثانية.'],
  'dumbbell-concentration-curl': ['باي تركيز', 'biceps', 3, '10-12', 'سند كوعك على فخذك، وارفع بتركيز كامل.'],

  'lat-pulldown': ['لات بول داون', 'back', 4, '8-10', 'اسحب البار لين أعلى صدرك، وابدأ السحب بكوعك.'],
  'narrow-pulldown': ['لات بول داون ضيق', 'back', 3, '10-12', 'مسكة ضيقة، ونزّل كوعك صوب جنبك.'],
  'pull-ups': ['عقلة', 'back', 4, '5-10', 'اسحب صدرك صوب البار، وانزل للآخر بهدوء.'],
  'machine-assisted-pull-up': ['عقلة بمساعدة الجهاز', 'back', 3, '8-12', 'كل ما زاد وزن الجهاز صارت أسهل. خففه مع الوقت.'],
  'barbell-bent-over-row': ['سحب بار منحني', 'back', 4, '6-8', 'ظهرك مستقيم وبطنك مشدود، واسحب صوب سرّتك.'],
  'machine-seated-cable-row': ['سحب أرضي كيبل', 'back', 3, '10-12', 'صدرك مرفوع، واسحب صوب بطنك وضم لوحين كتفك.'],
  'landmine-t-bar-rows': ['تي بار', 'back', 3, '8-10', 'ثبّت جذعك واسحب بكوعك، مب بظهرك.'],
  'chest-supported-dumbbell-row': ['سحب دمبل صدرك على المسند', 'back', 3, '10-12', 'المسند يريّح أسفل ظهرك، فركّز على السحب.'],
  'dumbbell-single-arm-row': ['سحب دمبل إيد وحدة', 'back', 3, '8-12', 'اسحب الدمبل صوب وركك، وظهرك ثابت ما يلف.'],
  'straight-arm-lat-pulldown': ['سحب كيبل بإيد ممدودة', 'back', 3, '12-15', 'إيدك شبه ممدودة، وانزل بالبار لين فخذك.'],
  'cable-rope-pullover': ['بول أوفر حبل', 'back', 3, '12-15', 'مد اللاتس فوق، واسحب الحبل بقوس لين فخذك.'],
  'barbell-deadlift': ['ديدلفت', 'back', 3, '5', 'البار لازق في ساقك وظهرك مستقيم. ادفع الأرض بريولك.'],
  'back-extension': ['تمديد أسفل الظهر', 'back', 3, '12-15', 'انزل بهدوء وارفع لين جسمك يصير خط مستقيم وبس.'],

  'barbell-squat': ['سكوات بار', 'quads', 4, '6-8', 'صدرك مرفوع وركبك باتجاه أصابعك، وانزل لين فخذك يوازي الأرض.'],
  'smith-machine-squat': ['سكوات سميث', 'quads', 3, '8-10', 'قدّم ريولك شوي، وانزل بهدوء وكعبك على الأرض.'],
  'dumbbell-goblet-squat': ['قوبلت سكوات', 'quads', 3, '10-12', 'امسك الدمبل عند صدرك. أحسن بداية لتعلم السكوات.'],
  'machine-hack-squat': ['هاك سكوات', 'quads', 3, '8-10', 'ظهرك لازق في المسند، وانزل على قد ما تقدر براحة.'],
  'machine-leg-press': ['ليق بريس', 'quads', 3, '10-12', 'لا تقفل ركبك فوق، ولا تخلي أسفل ظهرك يرتفع.'],
  'dumbbell-bulgarian-split-squat': ['بلغاري دمبل', 'quads', 3, '8-10', 'ريلك الورانية على الكرسي، وانزل سيده. العدات لكل ريل.'],
  'dumbbell-walking-lunges': ['لانجز مشي', 'quads', 3, '10-12', 'خطوة واسعة وجذعك مستقيم. العدات لكل ريل.'],
  'machine-leg-extension': ['جهاز رفس أمامي', 'quads', 3, '12-15', 'مد ركبتك للآخر واعصر ثانية، ونزّل بهدوء.'],

  'barbell-romanian-deadlift': ['ديدلفت روماني بار', 'hams', 3, '8-10', 'رجّع وركك ورا والبار قريب من ريولك، لين تحس الخلفي تمدد.'],
  'dumbbell-stiff-leg-deadlift': ['ديدلفت دمبل ريول ممدودة', 'hams', 3, '10-12', 'ثنية الركبة خفيفة وثابتة، وظهرك مستقيم.'],
  'seated-leg-curl': ['رفس خلفي جالس', 'hams', 3, '10-12', 'اسحب كعبك تحت الكرسي، وارجع ببطء.'],
  'lying-leg-curl': ['رفس خلفي منسدح', 'hams', 3, '10-12', 'وركك لازق في الكرسي طول الحركة.'],
  'barbell-hip-thrust': ['هيب ثرست بار', 'hams', 3, '8-10', 'ادفع بكعبك واعصر المؤخرة فوق ثانية.'],
  'glute-kickback-machine': ['جهاز كيك باك مؤخرة', 'hams', 3, '12-15', 'ادفع ورا بدون ما يتقوس ظهرك. العدات لكل ريل.'],
  'machine-hip-abduction': ['جهاز فتح الفخذ', 'hams', 3, '12-15', 'افتح بهدوء للآخر، ووقّف ثانية وارجع.'],
  'machine-hip-adduction': ['جهاز ضم الفخذ', 'hams', 3, '12-15', 'سكّر ريولك واعصر، ولا تخلي الوزن يرجعك.'],

  'standing-calf-raise-machine': ['سمانة واقف جهاز', 'calves', 4, '12-15', 'انزل بكعبك للآخر، وارفع على أطراف أصابعك.'],
  'machine-seated-calf-raise': ['سمانة جالس', 'calves', 4, '12-15', 'وقّف ثانية فوق وثانية تحت، لا تستعجل.'],
  'single-leg-standing-calf-raise': ['سمانة ريل وحدة', 'calves', 3, '12-15', 'امسك شي يثبتك. العدات لكل ريل.'],

  'hanging-leg-raise': ['رفع الريول تعليق', 'core', 3, '10-12', 'ارفع ببطنك مب بالمرجحة. إذا صعبة اثنِ ركبك.'],
  'kneeling-cable-crunch': ['كرنش كيبل', 'core', 3, '12-15', 'لف ظهرك ونزّل صدرك صوب حوضك، والورك ثابت.'],
  'crunches': ['كرنش', 'core', 3, '15-20', 'ارفع كتفك بس، ولا تسحب رقبتك بإيدينك.'],
  'reverse-crunch': ['كرنش عكسي', 'core', 3, '12-15', 'ارفع حوضك صوب صدرك، ونزّل بهدوء.'],
  'bicycle-crunches': ['كرنش دراجة', 'core', 3, '16-20', 'كتفك صوب الركبة العكس، وبهدوء.'],
  'front-plank-on-elbows': ['بلانك', 'core', 3, '30-60 ث', 'جسمك خط واحد، وبطنك ومؤخرتك مشدودة، وتنفس عادي.'],
  'dumbbell-russian-twist': ['لف روسي دمبل', 'core', 3, '16-20', 'لف بصدرك كله، مب بإيدينك بس.'],
  'mountain-climber': ['ماونتن كلايمر', 'core', 3, '30-40 ث', 'كتفك فوق إيدينك، وركبك صوب صدرك بسرعة ثابتة.'],
}

// أنواع الأيام، وتمارين كل يوم
export const DAYS = {
  rest: ['راحة', ''],
  push: ['بوش', 'barbell-bench-press dumbbell-incline-bench-press machine-pec-fly dumbbell-seated-overhead-press dumbbell-lateral-raise cable-rope-pushdown'],
  push2: ['بوش 2', 'barbell-overhead-press barbell-incline-bench-press machine-chest-press cable-low-single-arm-lateral-raise cable-rope-overhead-tricep-extension cable-bar-pushdown'],
  pull: ['بول', 'lat-pulldown barbell-bent-over-row machine-seated-cable-row cable-rope-face-pulls barbell-curl dumbbell-hammer-curl'],
  pull2: ['بول 2', 'pull-ups landmine-t-bar-rows dumbbell-single-arm-row reverse-pec-deck dumbbell-incline-curl cable-bar-curl'],
  legs: ['ليق', 'barbell-squat machine-leg-press barbell-romanian-deadlift machine-leg-extension seated-leg-curl standing-calf-raise-machine'],
  legs2: ['ليق 2', 'machine-hack-squat barbell-hip-thrust dumbbell-bulgarian-split-squat lying-leg-curl machine-seated-calf-raise hanging-leg-raise'],
  upper: ['أبر', 'barbell-bench-press barbell-bent-over-row dumbbell-seated-overhead-press lat-pulldown dumbbell-lateral-raise barbell-curl cable-rope-pushdown'],
  upper2: ['أبر 2', 'dumbbell-incline-bench-press pull-ups selectorized-overhead-press-machine machine-seated-cable-row reverse-pec-deck dumbbell-hammer-curl cable-rope-overhead-tricep-extension'],
  lower: ['لور', 'barbell-squat barbell-romanian-deadlift machine-leg-press lying-leg-curl standing-calf-raise-machine hanging-leg-raise'],
  lower2: ['لور 2', 'barbell-deadlift machine-hack-squat dumbbell-walking-lunges machine-leg-extension machine-seated-calf-raise front-plank-on-elbows'],
  chest: ['صدر', 'barbell-bench-press dumbbell-incline-bench-press machine-chest-press cable-pec-fly parallel-bar-dips'],
  back: ['ظهر', 'barbell-deadlift lat-pulldown landmine-t-bar-rows machine-seated-cable-row dumbbell-single-arm-row cable-rope-pullover'],
  shoulders: ['أكتاف', 'dumbbell-seated-overhead-press arnold-press dumbbell-lateral-raise cable-low-single-arm-lateral-raise dumbbell-rear-delt-fly dumbbell-shrug'],
  arms: ['باي وتراي', 'ez-bar-curl ez-bar-skullcrusher dumbbell-incline-curl cable-rope-overhead-tricep-extension dumbbell-hammer-curl cable-rope-pushdown'],
  full: ['جسم كامل', 'barbell-squat barbell-bench-press machine-seated-cable-row barbell-romanian-deadlift dumbbell-lateral-raise front-plank-on-elbows'],
  full2: ['جسم كامل 2', 'machine-leg-press lat-pulldown dumbbell-seated-overhead-press seated-leg-curl barbell-curl cable-rope-pushdown'],
  core: ['بطن', 'hanging-leg-raise kneeling-cable-crunch bicycle-crunches dumbbell-russian-twist front-plank-on-elbows'],
}

export const WEEKDAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت']

// كل جدول يبدأ من الأحد
export const PLANS = {
  ppl: ['بوش بول ليق', '6 أيام، كل عضلة مرتين', 'push pull legs push2 pull2 rest legs2'],
  ul: ['أبر ولور', '4 أيام، كل عضلة مرتين', 'upper lower rest upper2 lower2 rest rest'],
  five: ['خمس أيام', 'كل يوم عضلة', 'chest back legs shoulders arms rest rest'],
  mine: ['جدولي', 'رتّبه على كيفك', 'full rest full2 rest full rest rest'],
}

// النصيحة: حسب الخبرة والهدف وعدد الأيام
export const LEVELS = { new: 'توني بادي', mid: 'من 6 شهور لين سنتين', pro: 'أكثر من سنتين' }
export const GOALS = {
  size: ['أبني عضل', 'اختار وزن يخليك توقف وباقي لك عدة أو عدتين. وخل البروتين في كل وجباتك.'],
  strong: ['أزيد قوتي', 'عدات أقل ووزن أثقل في التمارين الكبيرة، وارتاح بينها دقيقتين إلى 3.'],
  lean: ['أنزّل دهون', 'تمرن حديد عشان تحافظ على عضلك، والنزول أساسه الأكل. زيد مشي 30 دقيقة أغلب الأيام.'],
}
// عدد الأيام: [الاسم, الأيام, السبب]
export const SPLITS = {
  1: ['جسم كامل', 'full', 'يوم واحد يكفي تحرّك فيه كل عضلة، وإذا قدرت خلهم يومين.'],
  2: ['جسم كامل', 'full full2', 'بيومين بس، الجسم الكامل يخليك تشغّل كل عضلة مرتين.'],
  3: ['بوش بول ليق', 'push pull legs', 'كل يوم له حركته، وما تتعب نفس العضلة يومين ورا بعض.'],
  4: ['أبر ولور', 'upper lower upper2 lower2', 'كل عضلة مرتين في الأسبوع، وعندك أيام راحة كافية.'],
  5: ['خمس أيام', 'chest back legs shoulders arms', 'كل عضلة تاخذ يومها كامل بتمارين أكثر.'],
  6: ['بوش بول ليق مرتين', 'push pull legs push2 pull2 legs2', 'كل عضلة مرتين بحجم عالي. يبي له نوم وأكل زين.'],
  7: ['بوش بول ليق وبطن', 'push pull legs push2 pull2 legs2 core', 'ننصحك تشيل يوم وتخليه راحة، العضل يكبر وانت مرتاح.'],
}
export const NEW_SPLIT = ['جسم كامل 3 أيام', 'full full2 full', 'للبادي هذا أحسن شي: تعيد الحركات وايد وتتعلمها بسرعة.']
export const NEW_NOTE = 'وبما إنك بادي، 3 إلى 4 أيام تكفيك أول كم شهر.'
// بدايل أسهل للبادي
export const EASIER = {
  'barbell-squat': 'dumbbell-goblet-squat', 'barbell-deadlift': 'back-extension', 'pull-ups': 'machine-assisted-pull-up',
  'barbell-bent-over-row': 'chest-supported-dumbbell-row', 'barbell-romanian-deadlift': 'dumbbell-stiff-leg-deadlift',
  'barbell-overhead-press': 'selectorized-overhead-press-machine', 'parallel-bar-dips': 'push-up', 'barbell-bench-press': 'dumbbell-bench-press',
  'hanging-leg-raise': 'reverse-crunch', 'dumbbell-bulgarian-split-squat': 'smith-machine-squat', 'ez-bar-skullcrusher': 'dumbbell-seated-overhead-tricep-extension',
}

export const MISTAKES = {
  'Elbows flare out': 'الكوع فاتح وايد', 'Only half of the way down': 'نزول نص الطريق', 'Hips come off the bench': 'الورك يرتفع عن الكرسي',
  'Only half of the way': 'حركة ناقصة', 'Back leaves the pad': 'الظهر يبتعد عن المسند', 'Head drops forward': 'الراس طايح جدام',
  'Elbows bend into a press': 'ثني الكوع زيادة', 'Upper back slouches': 'أعلى الظهر محدّب', 'Rushing the reps': 'استعجال العدات',
  'Shoulders creep up to the ears': 'الكتف مرفوع صوب الإذن', 'Hips sag': 'الورك طايح', 'Hips are too high': 'الورك مرفوع وايد',
  'Lower back arches': 'تقوس أسفل الظهر', 'Arms stop short': 'الإيد ما تنمد للآخر', 'Weight drifts forward': 'الوزن يروح جدام',
  'Body swings to help': 'مرجحة الجسم', 'Arms go too high': 'رفع الإيد زيادة', 'Elbows bend too much': 'ثني الكوع وايد',
  'Elbows bend into a row': 'الحركة صارت سحب', 'Chest swings up': 'الصدر يرتفع مع الرفعة', 'Arms go too far back': 'الإيد ترجع ورا زيادة',
  'Elbows drop': 'الكوع طايح', 'Leaning back to pull': 'الميلان ورا مع السحب', 'Shoulders roll forward': 'الكتف يلف جدام',
  'Shoulders rise only a little': 'رفعة الكتف قصيرة', 'Head pushes forward': 'الراس يندفع جدام', 'Elbows drift forward': 'الكوع يتقدم',
  'Leaning on the weight': 'الاتكاء على الوزن', 'Arms do not straighten': 'الإيدين ما تنمد', 'Elbows spread apart': 'الكوعين يبتعدون',
  'Elbow drops': 'الكوع ينزل', 'Body jerks up': 'نتع الجسم', 'Arm does not straighten': 'الإيد ما تنمد', 'Wrists bend back': 'الرسغ مثني ورا',
  'Leaning far back': 'الميلان ورا وايد', 'Bar stops too high': 'البار ما ينزل كفاية', 'Chin stays below the bar': 'الذقن تحت البار',
  'Legs kick to help': 'الرفس بالريول', 'Chin reaches for the bar': 'مد الرقبة صوب البار', 'Back rounds': 'الظهر محدّب',
  'Elbows stop too early': 'السحبة ناقصة', 'Head is thrown back': 'الراس مرفوع ورا', 'Elbows bend, it becomes a pushdown': 'الكوع ينثني وتصير تراي',
  'Hips start too low': 'الورك نازل بالبداية', 'Leaning back at the top': 'الميلان ورا في النهاية', 'Going up too far': 'الرفع زيادة',
  'Knees cave in': 'الركب تدخل داخل', 'Chest falls forward': 'الصدر طايح جدام', 'Squat is too shallow': 'النزول قليل',
  'Heels come off the floor': 'الكعب يرتفع', 'Not deep enough': 'النزول قليل', 'Torso tips over the front leg': 'الجذع يميل جدام',
  'Back knee stays too high': 'الركبة الورانية ما تنزل', 'Knees do not straighten': 'الركبة ما تنمد', 'Squatting instead of hinging': 'سكوات بدل رجوع الورك',
  'Body leans forward to help': 'الجسم يميل جدام', 'Hips lift to help': 'الورك يرتفع', 'Hips stop too low': 'الورك ما يوصل فوق',
  'Hips roll open': 'الورك يلف', 'Leg stops halfway': 'الريل توقف بالنص', 'Legs open only halfway': 'الفتحة ناقصة', 'Legs close only halfway': 'الضمة ناقصة',
  'Heels rise only half of the way': 'رفعة الكعب ناقصة', 'Body rocks forward': 'الجسم يتمايل جدام', 'Legs lift only a little': 'رفعة الريول قليلة',
  'Body swings': 'الجسم يتمرجح', 'Hips sit back to pull': 'السحب بالورك', 'Back stays flat': 'الظهر ما يلف', 'Pulling on the neck': 'سحب الرقبة',
  'Lower back lifts off the floor': 'أسفل الظهر يرتفع عن الأرض', 'Chin is pulled to the chest': 'الذقن لازق في الصدر', 'Only the arms move': 'الإيدين بس تتحرك',
}
