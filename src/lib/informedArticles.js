// "Be Better Informed" — SNZ's library of safety, technique, warm-up and
// training articles. Content lives here (text) and in /public/articles
// (images and the one slide deck), so it ships with the app and needs no
// database. To add an article: add an entry below and drop its image in
// /public/articles.
//
// Body blocks:
//   { p }            paragraph (supports **bold**)
//   { h }            section heading
//   { sub }          sub-heading
//   { ul: [] }       bullet list
//   { ol: [] }       numbered list
//   { good: [] }     ✓ list (green)
//   { bad: [] }      ✗ list (red)
//   { rows: [[k,v]] } two-column table (e.g. a weekly plan)
//   { cards: [{ title, text }] }  grid of short cards
//   { warn }         highlighted safety callout
//   { image, alt }   full-width image from /public
//   { closing }      italic closing line

export const CATEGORIES = [
  { key: 'Safety', blurb: 'Diving within your limits, and the habits that keep you and your buddy safe.' },
  { key: 'Technique', blurb: 'Duck dives, streamlining, shot placement and how to hunt common species.' },
  { key: 'Warm ups', blurb: 'Stretching and mobility routines for before you dive.' },
  { key: 'Training', blurb: 'Pool and line work that makes you a better spearo.' },
  { key: 'Recovery', blurb: 'Rest between dives and between sessions.' },
  { key: 'Nutrition', blurb: 'What to eat and drink around a dive day.' },
  { key: 'Science', blurb: 'How your body responds to breath-hold diving.' },
]

export const ARTICLES = [
  {
    slug: 'fish-targeting-tactics',
    title: 'Upper North Island fish targeting tactics: the basics',
    subtitle: 'Kingfish, snapper and weedline species',
    category: 'Technique',
    summary: 'Six safety rules before any species, shot placement, dispatch, and how to hunt kingfish, snapper and the common weedline species.',
    image: null,
    published: '2026-10-19',
    download: { href: '/articles/fish-targeting-tactics-slides.pdf', label: 'Download the illustrated slide deck (PDF)' },
    body: [
      { h: 'Six rules before any species' },
      { cards: [
        { title: 'One up, one down', text: 'Your buddy watches the whole dive, including the shot and the fight.' },
        { title: 'Turn time is fixed', text: 'No fish is worth a longer breath-hold. Not there by turn time? Leave.' },
        { title: 'Gun safety', text: 'Load and unload in the water. Never point it at anyone. Tip down near a buddy.' },
        { title: 'Brain or spine', text: 'Stop the fish instantly. A gut shot fights, tears off and draws sharks.' },
        { title: 'Dispatch fast', text: 'Iki straight away, then bleed. Float boat or stringer, never on your belt.' },
        { title: 'Size and ID first', text: "Not sure it's legal? Don't shoot. Check the NZ Fishing Rules app." },
      ] },
      { h: 'Shot placement' },
      { p: 'Aim points are approximate.' },
      { cards: [
        { title: 'Brain', text: 'Just behind and above the eye. Instant stop, best for smaller fish and head-on angles.' },
        { title: 'Spine', text: 'Above the lateral line, just behind the head. Stones big fish like kingfish.' },
        { title: 'Avoid the gut', text: 'The fish fights, tears off, suffers, and the blood draws sharks.' },
      ] },
      { h: 'Dispatch and handling' },
      { ol: [
        '**Iki.** Spike the brain straight away, just behind and above the eye. The fish goes still and the flesh stays better.',
        '**Bleed.** Cut the gill arch and let it bleed. Keep the blood away from you and your buddy.',
        '**Float.** Put it in a float boat, or clip it to the float, not your belt. If a shark turns up, let the float go.',
      ] },
      { h: 'Kingfish: let them come to you' },
      { p: '**75 cm minimum length.** Most new divers overestimate size underwater. Pass on marginal fish.' },
      { cards: [
        { title: 'Gear', text: 'Longer gun, float line and float. Never wrap line round a hand. Let it go.' },
        { title: 'Attract', text: "Flasher, berley, or a quiet drop with minimal movement. Don't chase." },
        { title: 'Shot', text: 'Wait for side-on. Spine above the lateral line behind the head, or the head.' },
        { title: 'Depth', text: 'A fight at the bottom of a long dive is how blackouts happen. Kick backwards or twist with the line to avoid getting tangled.' },
      ] },
      { h: 'Snapper: where to find them' },
      { cards: [
        { title: 'Wash zones', text: 'Shallow white water over reef. Snapper feed on what the surge knocks loose.' },
        { title: 'Edges', text: 'Kelp edges and reef/sand boundaries. Fish patrol the line between cover and open ground.' },
        { title: 'Structure', text: 'Gutters, boulders and overhangs where fish hold out of the current.' },
        { title: 'Timing', text: 'Early morning, a rising tide, or slightly coloured water after a blow.' },
      ] },
      { p: 'Wary and easily spooked. Patience and stealth win.' },
      { h: 'Snapper: the approach' },
      { ol: [
        '**Enter quietly.** Slide in off the rocks. No splashing; fins stay under the surface.',
        '**Stay low, use cover.** Drop early and glide along behind kelp and rocks, moving with the surge. Stay out of sight if you can.',
        "**Side-on, eyes off.** Angle in side-on. Don't stare at the fish; use your peripheral vision.",
        '**Settle and wait.** Lie still on the bottom behind cover. Curiosity brings them in.',
        '**Small moves, then shoot.** Gun already pointed the right way. Track slowly, shoot when side-on.',
      ] },
      { p: 'Brain: just behind and above the eye. Spine: just behind the gill plate.' },
      { h: 'Ambush: use the rock' },
      { ol: [
        '**Burley beyond the rock.** Crack kina on the far side so fish feed out of your sight.',
        '**Wait unseen.** Settle on your side. Breathe up between drops; keep your turn time.',
        '**Sun at your back.** Go over the top or round the side, gun leading. Fish look up into the glare.',
        '**Shoot side-on.** Feeding fish are distracted. Pick one, shoot before it turns.',
      ] },
      { h: 'Burley: bring the fish to you' },
      { cards: [
        { title: 'Crushed kina: first choice', text: 'Crack a kina or two open on the bottom. Draws snapper fast and is less likely to bring sharks in than fish burley.' },
        { title: 'Burley pot or bag', text: 'Frozen block or pilchards in a mesh bag. Fish-based, so expect more shark interest.' },
        { title: 'Ground bait', text: 'Chopped pilchards, mussels or fish frames (drummer), dropped by hand in small handfuls.' },
        { title: 'Little and often', text: 'A steady trickle keeps fish working. One big dump works to bring in the big ones though.' },
      ] },
      { warn: "Fish burley draws sharks. Use kina first; fish oil carries further and brings sharks in. Keep the trail away from your buddy and the float. If a shark won't leave, get out. No burley and no take in marine reserves." },
      { h: 'Setting a burley trail' },
      { ol: [
        '**Up-current of the edge.** Set it so the trail drifts along the kelp edge you want to hunt.',
        '**Give it time.** Let it run 10 to 15 minutes before you start. Top it up little and often.',
        '**Wait beside the source.** Fish swim up the trail to the burley. Lie in cover off to the side, not in the trail, and let them come.',
      ] },
      { h: 'Weedline species' },
      { cards: [
        { title: 'Trevally', text: 'Mid-water schools on the weedline. Lie still, puff sand. Pick one fish, never the school.' },
        { title: 'Blue maomao', text: "Schools off the reef edge. Lie on the bottom, flush sand up, don't look them in the eye." },
        { title: 'Tarakihi', text: 'Sand edge below the kelp. Slow approach from above. Stocks are under pressure: take one or two, or none.' },
        { title: 'Butterfish', text: 'Shallow kelp. Move slowly through it with a short gun. A high-success first hunt.' },
        { title: 'Porae', text: 'Reef edges and boulders. Curious fish: stay low and still and let them close the gap.' },
      ] },
      { warn: "No fish is worth a longer breath-hold. Set your turn time on the surface. If the fish isn't there by then, leave it and come back up." },
    ],
  },
  {
    slug: 'depth-warm-up',
    title: 'Simple depth stretching routine',
    subtitle: 'A 20+ minute warm-up before spearing or depth work',
    category: 'Warm ups',
    summary: 'Simple 20+ minute stretches before spearing or depth work.',
    image: '/articles/depth-warm-up.jpg',
    published: '2026-10-07',
    body: [
      { p: 'Work through these 21 stretches before a spearfishing or depth session. Move slowly, breathe easily, and never push into pain.' },
      { image: '/articles/depth-warm-up.jpg', alt: 'Illustrated depth warm-up: 15 mobility stretches followed by 6 full-inhale mobility stretches' },
      { h: 'Depth warm-up' },
      { ol: [
        'Neck flexion', 'Neck side bend', 'Shoulder rolls', 'Cross-body shoulder', 'Triceps reach',
        'Chest opener', 'Standing side reach', 'Thoracic rotation', 'Cat–cow', 'Hip-flexor lunge',
        'Hamstring fold', 'Calf stretch', 'Ankle circles', 'Dry exhale hold', 'Full-inhale intercostal reach',
      ] },
      { h: 'Full-inhale mobility' },
      { p: 'Seated, on a full (comfortable, not maximal) inhale, holding each for 10–15 seconds:' },
      { ul: [
        'Inhale side bend, left', 'Inhale side bend, right', 'Inhale twist, left', 'Inhale twist, right',
        'Inhale forward fold', 'Inhale gentle back extension',
      ] },
      { warn: 'Full inhale: comfortable, not maximal, 10–15 seconds, no strain. Inhale holds: sit down, dry only, directly supervised, never in water. Blackout is possible. Keep clear of hard edges. Stop if dizzy, in pain, or you feel pressure.' },
    ],
  },
  {
    slug: 'line-and-pool-training',
    title: 'How freediving training improves your spearfishing',
    subtitle: 'Why line diving and pool training make you a better, and safer, spearfisher',
    category: 'Training',
    summary: 'Why and how line diving and pool work will transfer to better, safer spearfishing.',
    image: '/articles/line-and-pool-training.jpg',
    published: '2026-04-10',
    body: [
      { p: 'Spearfishing rewards efficiency, patience, and judgement far more than raw depth or lung size. Yet many spearos spend most of their time practising the hunt while neglecting the diver. Pool training and freediving line diving may look repetitive and unglamorous, but they build the physiological tolerance, movement efficiency, and situational awareness that underpin both performance and safety.' },
      { h: 'Pool training builds CO₂ tolerance' },
      { p: 'Pool training primarily develops carbon dioxide (CO₂) tolerance. Elevated CO₂ is what triggers diaphragm contractions and the urge to breathe, often leading to premature movement or rushed ascents. Through controlled statics and dynamics, divers learn to tolerate this discomfort without panic, maintaining parasympathetic dominance and conserving oxygen for when it matters most.' },
      { p: 'This improved CO₂ tolerance directly benefits spearfishing. A diver who can remain mentally and physically relaxed while CO₂ rises is better able to wait for fish to commit, reduce unnecessary movement, and extend effective bottom time: not by force, but by calm efficiency.' },
      { h: 'Line diving builds efficiency' },
      { p: 'Line diving then builds on this foundation by refining mechanical efficiency. Following a fixed vertical reference highlights poor body positioning, excessive finning, and tension. Over time, divers learn to streamline their movement and transition cleanly into freefall, allowing gravity to do the work.' },
      { p: 'Freefalling reduces muscular effort and heart rate during descent, preserving oxygen for the bottom phase. It also results in quieter, smoother descents, something fish respond to immediately. The diver arrives calmer, less intrusive, and more capable of holding position.' },
      { p: 'Both pool and line training improve buoyancy precision. Understanding exactly where neutral buoyancy occurs allows spearfishers to settle calmly onto the reef without fin sculling or drifting. Subtle control replaces exaggerated movement, helping the diver blend into the environment rather than disrupt it.' },
      { h: 'Hypoxic familiarity and safety' },
      { p: 'Equally important is hypoxic familiarity. Structured training exposes divers to low-oxygen sensations in a controlled, low-task environment. This develops awareness of early hypoxic signs and reinforces calm, controlled surfacing habits: critical skills when spearfishing adds excitement, current, depth, and task loading.' },
      { p: 'Safety is a central benefit of this type of training. Repetition teaches realistic personal limits: working depth, session fatigue, and recovery capacity. Divers who train learn when to abort dives early, adjust expectations, and finish sessions with reserve rather than exhaustion.' },
      { p: 'Pool and line environments are also where proper buddy awareness and rescue skills are developed. Learning how to recognise and manage hypoxic incidents, support the airway, and execute calm rescues replaces uncertainty with competence. That competence reduces fear, and reduced fear improves relaxation and oxygen efficiency.' },
      { p: 'Spearfishers who dive within their limits, with a close and attentive buddy, hunt with greater confidence. Calm control underwater commands respect, from both the environment and the fish within it.' },
      { p: 'Ultimately, spearfishing does not reward the biggest breath-hold or the deepest dive. It rewards the diver who wastes the least: least movement, least oxygen, least mental energy. Pool training builds tolerance and control, line diving builds efficiency and awareness, and safety-focused practice ensures longevity in the water.' },
      { closing: 'Train deliberately. Dive within your limits. Hunt relaxed.' },
    ],
  },
  {
    slug: 'duck-dive-and-streamlining',
    title: 'The infamous duck dive: why it matters and how to do it',
    subtitle: 'Duck dive and streamlining, the untapped skill that makes every dive better',
    category: 'Technique',
    summary: 'Duck diving is a core skill. This article explains why it matters and how to do it well, for depth diving and spearfishing.',
    image: '/articles/duck-dive.jpg',
    published: '2026-04-03',
    body: [
      { p: "Most divers reckon they've got a good duck dive, until they see a video of themselves slapping the surface like a startled shag and bicycle-kicking their way down to 5 metres." },
      { p: "Whether you're dropping to 30m on a line or sneaking down the weedline for a boarie, your duck dive and your streamlining **define the whole dive**. These two skills determine:" },
      { ul: ['how much oxygen you burn', 'how smooth your equalisation is', 'how fish react to you', 'how relaxed you feel at depth'] },
      { p: 'They\'re also surprisingly easy to fix once you know what "good" looks like.' },
      { h: 'Why the first 5 metres matter most' },
      { p: "The surface is the most expensive part of the dive. You're still buoyant, still full of air, and every mistake costs oxygen. Common errors:" },
      { bad: ['Kicking too early', 'Making a big splash', 'Bending at the waist', 'Holding your gun out wide'] },
      { p: 'A clean duck dive and strong streamline produce the opposite:' },
      { good: ['Faster descent', 'Calmer equalisation', 'Longer bottom time', 'Quieter approach to fish'] },
      { h: 'Part 1: the duck dive for depth diving' },
      { sub: '1. Set up calm' },
      { ul: ['Float relaxed with one or two easy recovery breaths', 'Take your last breath slowly, stretching the diaphragm, not inflating', 'Hands together, arms ready to extend'] },
      { sub: '2. The surface plant' },
      { p: 'Fold at the waist in a single controlled motion. Think of it as gently pushing the upper body down and letting gravity help. No splash. No drama. Just a clean pivot.' },
      { sub: '3. Arms like Superman' },
      { p: 'Immediately enter your streamline: arms straight, one hand over the other, head between biceps, chin tucked. This creates a perfect entry angle and sets up equalisation.' },
      { sub: '4. The biggest mistake: kicking too early' },
      { p: 'Your first kick only happens when **both fins are underwater and pointing downwards**. Wait, then give two strong kicks to accelerate past buoyancy.' },
      { sub: '5. Transition to the descent' },
      { ul: ['Switch to long, slow fin strokes', 'Relax the torso', 'Focus on equalisation rhythm', 'Stay long and in line with gravity'] },
      { h: 'Part 2: the duck dive for spearfishing' },
      { sub: '1. The quiet entry' },
      { p: 'You want to look like kelp sinking, not someone jumping off the wharf. Take the final breath quietly. Let yourself begin to sink before you move.' },
      { sub: '2. Gun position' },
      { p: 'Your gun is either tucked tightly along your body, or extended in front parallel with your lead arm. It is NOT:' },
      { bad: ['Sticking out sideways', 'Pointing upward', 'Waving around'] },
      { sub: '3. Angle of descent' },
      { p: "Descend diagonally into the reef or weedline. It's quieter, looks more natural, and gives better sightlines." },
      { sub: '4. The first two kicks' },
      { p: 'Two strong kicks, then immediately slow down. Slow, long, clean strokes shed bubbles quickly and keep you quiet around fish.' },
      { h: 'Part 3: streamlining' },
      { sub: 'Head and arms' },
      { ul: ['Head neutral or slightly tucked, eyes down', 'Depth divers: arms overhead, locked', 'Spearfishers: lead arm extended with gun, off-hand along body'] },
      { sub: 'Legs and fins' },
      { ul: ['Kick from the hips; knees barely bend', 'Fins stay directly behind the body', 'Equal force on upstroke and downstroke: no scissoring, no cycling'] },
      { sub: 'Buoyancy' },
      { p: 'Correct weighting is the secret. Depth divers: neutral at about 10m or deeper. NZ spearos: neutral at 7–10m. Too heavy and you lawn-dart. Too light means a slow descent and wasted energy.' },
      { h: 'Key drills' },
      { sub: '"No kick until you\'re under"' },
      { p: 'Film yourself. If you see a single kick before your fins are fully underwater, reset.' },
      { sub: 'The long body drill' },
      { p: 'Arms overhead, spine straight, chin tucked. Hold the streamline for 3 seconds before your first kick.' },
      { sub: 'Negative buoyancy surface glide' },
      { p: 'On exhale (supervised), practise sinking with zero kicks. Teaches excellent alignment and exposes buoyancy issues.' },
      { h: 'Top 5 duck dive mistakes' },
      { ol: ['Splashing the surface on entry', 'Kicking too early', 'Holding the gun out wide', 'Looking forward instead of down', 'Descending vertically toward shy fish'] },
      { closing: 'A good duck dive and a clean streamline are like a quiet engine and a slippery hull. Your whole dive changes. Film yourself this week. Fix one thing. Watch everything improve.' },
    ],
  },
  {
    slug: 'eat-to-dive',
    title: 'Eat to dive',
    subtitle: 'A practical guide to nutrition for freediving and spearfishing',
    category: 'Nutrition',
    summary: 'What to eat before spearfishing, competing or training, and how to refuel afterwards.',
    image: '/articles/eat-to-dive.jpg',
    published: '2026-04-03',
    body: [
      { p: "When you drop into the blue on a single breath, your body becomes a high-efficiency engine: calm, streamlined, and relying entirely on the fuel you've given it. The right food helps you dive longer, recover faster, and think clearer." },
      { h: 'What to eat daily: keep it simple' },
      { p: 'Research consistently recommends a whole-food or Mediterranean-style diet for freedivers:' },
      { ul: ['Plenty of vegetables and fruit', 'Whole grains and legumes', 'Nuts and seeds', 'Lean proteins: fish, eggs, chicken, tofu', 'Healthy fats: olive oil, avocado'] },
      { p: 'Avoid heavy, greasy, ultra-processed foods. They cause inflammation and slow digestion. Think **real food your body recognises**.' },
      { h: 'Before the dive: fuel, not full' },
      { p: 'Digestion slows underwater, and a full stomach feels awful when equalising or freefalling.' },
      { sub: '2–3 hours before' },
      { p: 'Eat a balanced, easily digested meal:' },
      { ul: ['Oats with banana and almonds', 'Rice with eggs or light fish', 'Smoothie bowl with fruit and seeds'] },
      { sub: '1 hour before' },
      { p: 'If you need a top-up, keep it small: a banana, a few dates, or a small smoothie. Avoid heavy protein, fried foods, or anything that leaves you feeling bloated.' },
      { h: 'During the dive day: hydration first' },
      { ul: ['Drink water consistently throughout the day', 'Add electrolytes in warm conditions or long sessions', 'Skip sugary drinks and energy drinks'] },
      { h: 'After the dive: restore and repair' },
      { p: 'Your body has been through hypoxia, cold, and repeated effort. Combine:' },
      { ul: ['**Carbs** for energy replenishment: rice, pasta, kumara, fruit', '**Protein** for muscle repair: fish, eggs, chicken, legumes', '**Healthy fats** for inflammation control: nuts, avocado, oily fish'] },
      { h: 'Why it matters' },
      { good: ['Better oxygen utilisation', 'Stable blood sugar, so easier relaxation', 'Reduced stomach discomfort', 'Improved mental clarity', 'Faster recovery between dives'] },
      { h: 'Quick reference' },
      { sub: 'Eat' },
      { good: ['Fruit, oats, eggs, light fish, rice, pasta, kumara', 'Nuts, seeds, avocado, plenty of water', 'Light snack before diving, proper meal after'] },
      { sub: 'Avoid' },
      { bad: ['Big greasy meals before diving', 'Heavy proteins or fatty meats close to dive time', 'Energy drinks or excessive coffee', 'Anything that leaves you feeling bloated'] },
      { closing: 'If your body is running clean and steady, your mind stays calm, and calm is half the game in breath-hold diving.' },
    ],
  },
  {
    slug: 'recovery-between-dives',
    title: 'Recovery between dives',
    subtitle: "Why you're not a dolphin, and why that matters",
    category: 'Recovery',
    summary: 'Tips and techniques to avoid over-training, recover faster and get the most out of each session.',
    image: '/articles/recovery-between-dives.jpg',
    published: '2026-04-03',
    body: [
      { p: 'You know that feeling when you finish a dive, pop up, and think "I\'m sweet, let\'s go again"? Your body disagrees. Quietly. Politely. But firmly.' },
      { p: "Recovery between dives isn't a luxury. It's the difference between diving well and diving poorly." },
      { h: 'Why recovery is the secret sauce' },
      { sub: '1. Your blood chemistry needs a reset' },
      { p: 'Every dive bumps up CO₂ and chips away at O₂. Skip recovery and:' },
      { bad: ['Contractions arrive early', 'Technique deteriorates', 'Fatigue and poor decisions increase', 'Blackout risk quietly rises'] },
      { sub: '2. Your cardiovascular system needs to normalise' },
      { p: 'The mammalian dive reflex is powerful: your heart slows, blood shifts, vessels constrict. Repeat it without rest and your body starts saying no. Recovery time allows your cardiovascular system to return to baseline.' },
      { sub: '3. Muscles, diaphragm and sinuses need time' },
      { p: 'Repeated diving stiffens the diaphragm, tightens intercostals, and irritates sinuses. Push too hard and you invite barotrauma, equalisation issues, and fatigue.' },
      { h: 'How much recovery do you need?' },
      { sub: 'Line diving and depth training' },
      { ul: ['2–3 heavy depth sessions per week maximum', '48 hours rest before the next big session', 'Never put two deep days back-to-back', 'Pool technique days: fine the following day'] },
      { sub: 'Spearfishing' },
      { ul: ['Big days (2+ hours, 10–20m): 1–2 per week, minimum 1 full rest day after', '48 hours after serious offshore missions', 'Light reef missions (5–12m): 2–3 per week is fine'] },
      { p: 'If mixing spearing and depth training: **don\'t spearfish hard within 48 hours before a depth day**. Your equalisation will remind you.' },
      { h: 'A balanced week' },
      { rows: [
        ['Monday', 'Light pool technique or CO₂ work'],
        ['Tuesday', 'Mobility and breathwork'],
        ['Wednesday', 'Depth session'],
        ['Thursday', 'Recovery'],
        ['Friday', 'Optional easy pool or apnea walk'],
        ['Saturday', 'Spearfishing mission'],
        ['Sunday', 'Rest, eat, tell fish stories'],
      ] },
      { closing: "Recovery isn't weakness, it's strategy. It makes you dive better, dive safer, and stay in the sport longer. Listen to the early warnings." },
    ],
  },
  {
    slug: 'lung-stretches',
    title: 'Lung stretches for safer depth diving',
    subtitle: 'The simple routine most divers overlook',
    category: 'Safety',
    summary: 'How to stretch to prevent barotrauma injuries, increase depth and make equalisation easier.',
    image: '/articles/lung-stretches.jpg',
    published: '2026-04-03',
    body: [
      { p: 'Even experienced divers consistently overlook **lung stretching**. Not building bodybuilder lungs, just soft, flexible, pressure-tolerant lungs that make every dive safer, calmer, and more enjoyable. It takes only 5–7 minutes.' },
      { h: 'Why lung flexibility matters' },
      { sub: '1. Your lungs get compressed at depth' },
      { p: 'At 20 metres, lung volume can reduce to one-third of its surface size. If your intercostals, diaphragm, and ribcage are stiff:' },
      { bad: ['You feel tightness early', 'Equalisation becomes harder', 'Dives feel uncomfortable', 'Unnecessary tension burns oxygen'] },
      { sub: '2. Equalisation improves' },
      { p: 'A stiff ribcage means hitting your air lock sooner. A loose ribcage means equalisation stays smooth deeper: more time hunting, less time swallowing ocean.' },
      { sub: '3. Longer bottom time' },
      { p: "Flexible lungs reduce the pressure sensation at depth, reducing the urge to breathe and producing longer, smoother bottom time. In Māori, your hā is not just your oxygen store, it's your calm." },
      { sub: 'Benefits for spearfishing' },
      { good: ['Safer drops when chasing fish deeper', 'More relaxed ascents', 'Less chest tightness across multiple dives', 'Smoother equalisation past 10–18m', 'Longer, calmer bottom time'] },
      { h: '5 practical stretches you can do anywhere' },
      { p: 'All stretches align with AIDA, Molchanov, and SSI best practice. Ease in gradually; these should never be painful.' },
      { sub: '1. Intercostal side stretch' },
      { p: '**Best for:** ribcage flexibility and equalisation' },
      { ul: ['Raise right arm overhead, lean gently left', 'Inhale deeply into the ribs on the open side', 'Hold 3 seconds, exhale, repeat other side'] },
      { sub: '2. Diaphragm vacuum (Uddiyana Bandha)' },
      { p: '**Best for:** diaphragm mobility and pressure tolerance. Stable ground only.' },
      { ul: ['Exhale fully, close your throat (glottis)', 'Expand your ribcage without inhaling', 'Hold 3–5 seconds, release'] },
      { sub: '3. Thoracic extension stretch' },
      { p: '**Best for:** sternum and front-rib mobility' },
      { ul: ['Sit tall, hands behind your head', 'Inhale while lifting your chest upward, hold 2–3 seconds, exhale'] },
      { sub: '4. Negative breath walks or floats' },
      { p: '**Best for:** relaxing under pressure. **Always supervised in water.**' },
      { ul: ['Exhale to passive empty, then hold while walking slowly (dry) or floating face-down (wet)', 'Only 5–10 seconds to start'] },
      { sub: '5. Spinal twists' },
      { p: '**Best for:** back-rib mobility and equalisation air movement' },
      { ul: ['Sit cross-legged, twist gently left and right', 'Focus on breathing into your back ribs'] },
      { h: 'When to do these' },
      { rows: [
        ['Daily (2–5 min)', 'Side bends, diaphragm stretch, thoracic extension'],
        ['On the boat', 'Intercostal side stretches, light thoracic extension'],
        ['Before deep sessions', 'Full routine plus 1–2 shallow-water negatives'],
      ] },
      { closing: 'Lung stretching is practical, proven, safety-boosting training. More flexibility means safer dives, smoother equalisation, more relaxed hunting, and longer bottom time.' },
    ],
  },
  {
    slug: 'mammalian-dive-response',
    title: 'The mammalian dive response',
    subtitle: 'Your built-in superpower, and how to train it',
    category: 'Science',
    summary: 'What the mammalian dive response is, how to bring it on faster and how to make it stronger.',
    image: '/articles/mammalian-dive-response.jpg',
    published: '2026-04-03',
    body: [
      { p: "If you've ever dropped down a weedline and felt your heart slow down just as everything else speeds up, congratulations: you've just met your **mammalian dive response (MDR)**. Humans, dolphins, seals: we all share this ancient reflex. For freedivers and spearos it's essentially free performance." },
      { h: 'What the MDR actually is' },
      { sub: '1. Bradycardia: your heart slows' },
      { p: "Heart rate drops, sometimes 20–40% in a well-trained diver. The body conserves oxygen by slowing everything that doesn't need to run at full speed." },
      { sub: '2. Peripheral vasoconstriction: blood moves to vital organs' },
      { p: 'Blood flow to arms and legs is reduced. More is shunted to the brain, heart, and organs. This conserves oxygen and keeps essential systems running.' },
      { sub: '3. Blood shift: the deep water mechanism' },
      { p: "At deeper depths, plasma moves into the lungs to protect them from collapsing under pressure. Your body adapts because it's designed to." },
      { h: 'Why spearos should care' },
      { good: ['Relax faster after a surface swim or duck dive', 'Reduce oxygen burn: longer, safer bottom time', 'Stay calmer under pressure: flow state over fight-or-flight', 'Recover quicker between dives'] },
      { h: 'How to train your dive response' },
      { sub: '1. Master surface relaxation' },
      { p: 'Your MDR hates stress. Before each dive: float on your back, breathe slowly and diaphragmatically, use long exhales to activate the parasympathetic nervous system, and minimise movement.' },
      { sub: '2. CO₂ tolerance training' },
      { p: 'CO₂ is the true trigger for the dive reflex. Training tolerance helps you reach bradycardia faster:' },
      { ul: ['CO₂ tables and walking statics', 'Long, slow fin swims at 50–60% effort', '25m relaxed dynamics with gentle recovery'] },
      { sub: '3. Gradual cold water exposure' },
      { p: 'Cold water on the face instantly activates the reflex:' },
      { ul: ['Splash cold water on the face before entry', 'Gradual face immersion before warm-up dives'] },
      { p: 'Avoid sudden full-body cold shocks; they spike heart rate and trigger fight-or-flight.' },
      { sub: '4. Build a consistent pre-dive ritual' },
      { p: 'The MDR strengthens when your brain knows what\'s coming. Face in the water for 5–10 seconds, two or three slow breaths, gentle sink phase, no rushing. Ritual becomes pattern. Pattern becomes reflex.' },
      { sub: '5. Train at low intensity' },
      { p: 'High-intensity kicking delays the dive response. Work on neutral weighting, gentle finning, and taking your time on the bottom. Good diving looks relaxed.' },
      { sub: '6. Build your aerobic base' },
      { p: 'A lower resting heart rate and better recovery help your MDR activate faster. Running, walking, gym work all help. Just make sure you also practise relaxation, not only intensity.' },
      { sub: '7. Train your mind' },
      { p: 'Performance diving is half psychology. Box breathing, meditation, and an intentional slow-down before each dive all strengthen your MDR.' },
      { h: 'MDR myths, cleared up' },
      { sub: 'Myth: "You can\'t improve the dive reflex"' },
      { p: 'Incorrect. Consistent exposure and training improve both its strength and onset speed.' },
      { sub: 'Myth: "More stress = stronger response"' },
      { p: 'The opposite is true. Stress delays bradycardia and burns oxygen.' },
      { sub: 'Myth: "I need to dive deep to train my MDR"' },
      { p: "You don't need 30m. You need calmness, repetition, and CO₂ tolerance." },
      { h: 'What a trained MDR feels like' },
      { good: ['You relax almost immediately after the duck dive', 'Your heart rate drops quickly', 'You feel efficient rather than tense', 'Time on the bottom feels slower and smoother', 'You recover faster at the surface', 'You stay calmer when things get challenging'] },
      { closing: 'For spearos, a trained MDR is the difference between feeling rushed and feeling in control. Do the work, share your experiences with your dive buddies, and enjoy becoming a more efficient diver.' },
    ],
  },
]

export function articleBySlug(slug) {
  return ARTICLES.find(a => a.slug === slug) || null
}

// Categories that have at least one article, in display order, each with its
// articles newest first.
export function groupByCategory(articles = ARTICLES) {
  return CATEGORIES
    .map(c => ({
      ...c,
      articles: articles
        .filter(a => a.category === c.key)
        .sort((a, b) => (b.published || '').localeCompare(a.published || '')),
    }))
    .filter(c => c.articles.length > 0)
}

// Case-insensitive search over title, subtitle and summary.
export function searchArticles(query, articles = ARTICLES) {
  const q = (query || '').trim().toLowerCase()
  if (!q) return articles
  return articles.filter(a =>
    [a.title, a.subtitle, a.summary, a.category].some(s => (s || '').toLowerCase().includes(q)))
}

// Split "**bold** text" into [{ text, bold }] segments for rendering.
export function parseInline(text) {
  const out = []
  const re = /\*\*(.+?)\*\*/g
  let last = 0
  let m
  while ((m = re.exec(text || '')) !== null) {
    if (m.index > last) out.push({ text: text.slice(last, m.index), bold: false })
    out.push({ text: m[1], bold: true })
    last = re.lastIndex
  }
  if (last < (text || '').length) out.push({ text: text.slice(last), bold: false })
  return out
}
