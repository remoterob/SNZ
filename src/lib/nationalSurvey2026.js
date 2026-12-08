// National Spearfishing Survey (NZ edition) — question definitions.
//
// Replicates the questionnaire in Appendix D of the AUF "National
// Spearfishing Survey 2026" (Randell & Smith, v1.0, 17 Nov 2026), which
// invites other countries to reuse the core questions and response
// categories so results can be compared. Question numbers, order, wording
// and option order follow the AUF original. Where a question was
// Australia-specific it has been adapted for NZ — those carry an `au` field
// holding the original wording, so the adaptation stays traceable.
//
// This file is the single source of truth: the survey page renders from it,
// the submit function validates against it, and the admin export uses it
// for column headings.
//
// Question types:
//   single  — pick one (options)
//   multi   — tick any (options); `max` caps the count; `exclusive` values
//             clear everything else when picked (e.g. "None")
//   matrix  — rate each row on `scale` (one pick per row)
//   checks  — per row, tick any of `columns` (Q45 Personally / Witnessed)
//   text    — free text
// An option with `other: true` reveals a free-text box; its text is stored
// under `${questionId}_other`.

export const SURVEY_SLUG = 'national-2026'
export const SURVEY_TITLE = 'National Spearfishing Survey 2026'

const opts = (...pairs) => pairs.map(([value, label, extra]) => ({ value, label, ...(extra || {}) }))
const OTHER = (label = 'Other') => ['other', label, { other: true }]

const AGREE = ['Disagree', 'Neutral', 'Agree']
const EFFECTIVE = ['Not effective', 'Neutral', 'Effective']
const PRIORITY = ['Low', 'Medium', 'High']

export const SECTIONS = [
  {
    id: 'about',
    title: 'About you',
    questions: [
      {
        id: 'q1', type: 'single', required: true,
        text: 'Which region of New Zealand do you primarily live in?',
        au: 'Which Australian State or Territory do you primarily live in? (NSW, QLD, VIC, SA, WA, TAS, NT, ACT)',
        options: opts(
          ['northland', 'Northland'],
          ['auckland', 'Auckland'],
          ['waikato', 'Waikato (incl. Coromandel)'],
          ['bay_of_plenty', 'Bay of Plenty'],
          ['gisborne', 'Gisborne / East Cape'],
          ['hawkes_bay', "Hawke's Bay"],
          ['taranaki', 'Taranaki'],
          ['manawatu_whanganui', 'Manawatū-Whanganui'],
          ['wellington', 'Wellington / Wairarapa'],
          ['nelson_tasman', 'Nelson / Tasman'],
          ['marlborough', 'Marlborough'],
          ['west_coast', 'West Coast'],
          ['canterbury', 'Canterbury'],
          ['otago', 'Otago'],
          ['southland', 'Southland / Fiordland'],
          ['chatham_islands', 'Chatham Islands'],
          ['overseas', 'I live overseas'],
        ),
      },
      {
        id: 'q2', type: 'single', required: true, text: 'Age',
        options: opts(['under_18', 'Under 18'], ['18_24', '18 - 24'], ['25_34', '25 - 34'], ['35_44', '35 - 44'],
          ['45_54', '45 - 54'], ['55_64', '55 - 64'], ['65_plus', '65+']),
      },
      {
        id: 'q3', type: 'single', required: true, text: 'Gender',
        options: opts(['female', 'Female'], ['male', 'Male'], ['non_binary', 'Non-binary'], ['prefer_not', 'Prefer not to say']),
      },
      {
        id: 'q4', type: 'single', required: true, text: 'How many years have you been spearfishing?',
        options: opts(['lt_1', 'Less than 1 year'], ['1_5', '1 - 5'], ['6_10', '6 - 10'], ['11_20', '11 - 20'],
          ['21_30', '21 - 30'], ['gt_30', 'More than 30']),
      },
      {
        id: 'q5', type: 'single', required: true, text: 'Which best describes your current membership? Are you:',
        au: 'a. AUF member b. Club member c. Both d. Neither',
        options: opts(['snz', 'SNZ member'], ['club', 'Club member'], ['both', 'Both'], ['neither', 'Neither']),
      },
    ],
  },
  {
    id: 'participation',
    title: 'Participation',
    questions: [
      {
        id: 'q6', type: 'multi', required: true, text: 'Which types of spearfishing do you participate in? (Tick all)',
        au: 'Freshwater option had no example in the AUF survey.',
        options: opts(['shore', 'Shore diving'], ['boat', 'Boat diving'], ['reef', 'Reef diving'], ['bluewater', 'Bluewater diving'],
          ['freshwater', 'Freshwater spearfishing (e.g. catfish or koi carp culls)'], ['competition', 'Competition'], OTHER()),
      },
      {
        id: 'q7', type: 'single', required: true, text: 'Approximately how many days do you spearfish each year?',
        options: opts(['lt_5', 'Less than 5'], ['5_10', '5 - 10'], ['10_20', '10 - 20'], ['21_40', '21 - 40'],
          ['41_80', '41 - 80'], ['gt_80', 'More than 80']),
      },
      {
        id: 'q8', type: 'multi', required: true, max: 3,
        text: 'Which broad groups of species do you primarily target? (Select up to three.)',
        au: 'a. Pelagic fish, such as Spanish mackerel, yellowtail kingfish, tuna and cobia b. Tropical reef fish, such as coral trout, emperors, cod and tuskfish c. Temperate reef fish, such as snapper, morwong, drummer and groper d. Estuary and inshore fish, such as flathead, bream and mulloway e. Freshwater fish f. Crustaceans, such as lobster and crayfish g. Molluscs, such as abalone and scallops h. Other',
        options: opts(
          ['pelagic', 'Pelagic fish, such as kingfish, kahawai, trevally, koheru and tuna'],
          ['subtropical_reef', 'Subtropical reef fish, such as those found around the Kermadecs or far north'],
          ['temperate_reef', 'Temperate reef fish, such as snapper, butterfish, blue moki and tarakihi'],
          ['estuary_inshore', 'Estuary and inshore fish, such as flounder, mullet and gurnard'],
          ['freshwater', 'Freshwater fish'],
          ['crustaceans', 'Crustaceans, such as crayfish (rock lobster)'],
          ['shellfish', 'Shellfish and kina, such as pāua, scallops and kina'],
          OTHER(),
        ),
      },
      {
        id: 'q9', type: 'single', required: true,
        text: 'When deciding whether to harvest a fish or other seafood while spearfishing, how important is sustainability?',
        options: opts(['not_important', 'Not important'], ['neutral', 'Neutral'], ['important', 'Important']),
      },
      {
        id: 'q10', type: 'single', required: true, text: 'Which statement best describes you?',
        options: opts(
          ['experience', "I don't mind whether I catch anything – I enjoy the experience."],
          ['bonus', 'Catching some seafood is a bonus.'],
          ['meal', 'I usually hope to bring home enough seafood for a meal.'],
          ['good_catch', 'I usually expect a good catch.'],
          ['disappointed', "I am often disappointed if I don't catch much."],
        ),
      },
      {
        id: 'q11', type: 'single', required: true, text: 'Have you competed in organised spearfishing competitions?',
        options: opts(['regularly', 'Regularly'], ['occasionally', 'Occasionally'], ['previously', 'Previously'], ['never', 'Never']),
      },
      {
        id: 'q12', type: 'single', required: true,
        text: 'Approximately how far do you travel from your home to the location where you launch your boat or enter the water for a typical day trip?',
        options: opts(['lt_10', 'Less than 10 km'], ['10_25', '10-25 km'], ['26_50', '26-50 km'], ['51_100', '51-100 km'],
          ['101_200', '101-200 km'], ['gt_200', 'More than 200 km']),
      },
      {
        id: 'q13', type: 'single', required: true,
        text: 'On a typical boat dive, how far do you travel by boat from the launch point to your dive site?',
        options: opts(['shore_only', 'Shore dive only'], ['lt_10', 'Less than 10 km'], ['10_25', '10-25 km'], ['26_50', '26-50 km'],
          ['51_100', '51-100 km'], ['gt_100', 'More than 100 km']),
      },
      {
        id: 'q14', type: 'single', required: true,
        text: 'Have you travelled to another region of New Zealand to spearfish during the past 12 months?',
        au: 'Have you travelled interstate to spearfish during the past 12 months?',
        options: opts(['yes', 'Yes'], ['no', 'No']),
      },
      {
        id: 'q15', type: 'single', required: true, text: 'Have you travelled overseas to spearfish during the past five years?',
        options: opts(['yes', 'Yes'], ['no', 'No']),
      },
      {
        id: 'q16', type: 'single', required: true, text: 'How many other people do you normally dive with?',
        options: opts(['none', 'None'], ['1', '1'], ['2_3', '2-3 others'], ['4_plus', '4 or more']),
      },
      {
        id: 'q17', type: 'single', required: true, text: 'Approximately how many people have you introduced to spearfishing?',
        options: opts(['none', 'None'], ['1_2', '1 - 2'], ['3_5', '3 - 5'], ['gt_5', 'More than 5']),
      },
      {
        id: 'q18', type: 'multi', required: true, exclusive: ['none'],
        text: 'Which members of your family also participate in spearfishing? (Select all that apply.)',
        options: opts(['partner', 'Partner / spouse'], ['children', 'Children'], ['parents', 'Parents'], ['siblings', 'Siblings'],
          ['other_family', 'Other family members'], ['none', 'None']),
      },
    ],
  },
  {
    id: 'economic',
    title: 'Economic contribution',
    intro: 'All amounts are in New Zealand dollars (NZD).',
    questions: [
      {
        id: 'q19', type: 'single', required: true,
        text: 'Capital investment — Approximately what is the current replacement value of your spearfishing equipment (excluding boats, vehicles and trailers)?',
        au: 'Same brackets, in AUD.',
        options: opts(['lt_1000', 'Less than $1,000'], ['1000_2499', '$1,000–$2,499'], ['2500_4999', '$2,500–$4,999'],
          ['5000_9999', '$5,000–$9,999'], ['10000_19999', '$10,000–$19,999'], ['20000_39999', '$20,000–$39,999'], ['40000_plus', '$40,000 or more']),
      },
      {
        id: 'q20', type: 'multi', required: true,
        text: 'Major assets — Which of the following do you own or regularly use for spearfishing? (Select all that apply.)',
        options: opts(['boat', 'Boat'], ['pwc', 'Personal watercraft (jet ski)'], ['trailer', 'Boat trailer'], ['4wd', '4WD or off-road vehicle'],
          ['trolling_motor', 'Electric trolling motor (e.g. Minn Kota)'], ['kayak', 'Kayak'], ['fishfinder_gps', 'Fish finder / GPS'],
          ['epirb_plb', 'EPIRB / PLB'], OTHER()),
      },
      {
        id: 'q21', type: 'single', required: true,
        text: 'What is the combined approx. current value of all boats / trailers / personal watercraft (jet skis) you own and use for spearfishing?',
        options: opts(['no_boat', 'I do not own a boat or personal watercraft'], ['lt_10000', 'Less than $10,000'], ['10000_24999', '$10,000–$24,999'],
          ['25000_49999', '$25,000–$49,999'], ['50000_99999', '$50,000–$99,999'], ['100000_199999', '$100,000–$199,999'],
          ['200000_399999', '$200,000–$399,999'], ['400000_plus', '$400,000 or more']),
      },
      {
        id: 'q22', type: 'single', required: true,
        text: 'Boat operating costs — Approximately how much do you spend each year operating your boat for spearfishing? (Include fuel, servicing, maintenance, insurance, and mooring / storage / marina fees.)',
        au: '…(Include fuel, servicing, maintenance, insurance, registration and storage / hardstand / marina fees.)',
        options: opts(['no_boat', 'I do not use a boat for spearfishing'], ['lt_500', 'Less than $500'], ['500_999', '$500-$999'],
          ['1000_2499', '$1,000-$2,499'], ['2500_4999', '$2,500-$4,999'], ['5000_9999', '$5,000-$9,999'],
          ['10000_19999', '$10,000-$19,999'], ['20000_plus', '$20,000 or more']),
      },
      {
        id: 'q23', type: 'single', required: false,
        text: 'Approximately what percentage of your boat(s) use is attributable to spearfishing?',
        options: opts(['lt_10', 'Less than 10%'], ['10_25', '10–25%'], ['26_50', '26–50%'], ['51_75', '51–75%'], ['76_90', '76–90%'], ['gt_90', 'More than 90%']),
      },
      {
        id: 'q24', type: 'single', required: true,
        text: 'Equipment purchases — Approximately how much have you spent on spearfishing equipment during the past 12 months?',
        options: opts(['lt_250', 'Less than $250'], ['250_499', '$250–$499'], ['500_999', '$500–$999'], ['1000_1999', '$1,000–$1,999'],
          ['2000_4999', '$2,000–$4,999'], ['5000_9999', '$5,000–$9,999'], ['10000_plus', '$10,000 or more']),
      },
      {
        id: 'q25', type: 'single', required: true,
        text: 'Typical day trip — Approximately how much do you personally spend on a typical spearfishing day trip? (Include your share of vehicle fuel, boat fuel, food and drinks. Exclude equipment purchases.)',
        options: opts(['lt_25', 'Less than $25'], ['25_49', '$25-$49'], ['50_99', '$50-$99'], ['100_199', '$100-$199'], ['200_299', '$200-$299'], ['300_plus', '$300 or more']),
      },
      {
        id: 'q26', type: 'single', required: true,
        text: 'Compared with your other recreational activities, how significant is your expenditure on spearfishing?',
        options: opts(
          ['by_far_largest', 'Spearfishing is by far my largest recreational expense'],
          ['largest', 'Spearfishing is my largest recreational expense'],
          ['one_of_several', 'Spearfishing is one of several major recreational expenses'],
          ['moderate', 'Spearfishing is a moderate recreational expense'],
          ['minor', 'Spearfishing is a minor recreational expense'],
          ['very_little', 'I have very little recreational expenditure'],
        ),
      },
      {
        id: 'q27', type: 'single', required: true,
        text: 'Which statement best describes how you purchase spearfishing equipment?',
        au: 'a. I prefer to support Australian retailers and Australian manufacturers whenever possible. b. I prefer to support Australian retailers but have no preference regarding where equipment is manufactured. …',
        options: opts(
          ['nz_retail_and_made', 'I prefer to support New Zealand retailers and New Zealand manufacturers whenever possible.'],
          ['nz_retail', 'I prefer to support New Zealand retailers but have no preference regarding where equipment is manufactured.'],
          ['no_preference', 'I have no particular preference.'],
          ['overseas', 'I mainly purchase from overseas retailers or manufacturers.'],
          OTHER(),
        ),
      },
    ],
  },
  {
    id: 'why',
    title: 'Why we spearfish',
    questions: [
      {
        id: 'q28', type: 'multi', required: true, text: 'Why do you spearfish? (Tick all)',
        options: opts(['seafood', 'Sustainable seafood'], ['recreation', 'Recreation and enjoyment'], ['mental', 'Mental wellbeing'],
          ['fitness', 'Physical fitness'], ['family', 'Spending time with family'], ['friends', 'Spending time with friends'],
          ['adventure', 'Adventure and exploration'], ['challenge', 'Challenge and personal achievement'], ['nature', 'Connecting with nature'], OTHER()),
      },
      {
        id: 'q29', type: 'matrix', required: true, text: 'Please indicate your level of agreement', scale: AGREE,
        rows: opts(
          ['physical_health', 'Spearfishing has improved my physical health'],
          ['mental_wellbeing', 'Spearfishing benefits my mental wellbeing'],
          ['stress', 'Spearfishing helps me manage stress'],
          ['nature', 'Spearfishing strengthens my connection with nature'],
          ['friendships', 'Spearfishing has helped me build lasting friendships'],
          ['family', 'Spearfishing has strengthened my family relationships'],
          ['conservation', 'Spearfishing gives me a greater appreciation of marine conservation'],
          ['lifestyle', 'Spearfishing encourages me to live a healthier lifestyle'],
          ['identity', 'Spearfishing is an important part of my identity'],
          ['give_up', 'I would find it difficult to give up spearfishing'],
        ),
      },
    ],
  },
  {
    id: 'sharks',
    title: 'Shark encounters and citizen science',
    questions: [
      {
        id: 'q30', type: 'single', required: true, text: 'Approximately how often do you see one or more sharks while spearfishing?',
        options: opts(['never', 'Never'], ['rarely', 'Rarely (less than 10% of dives)'], ['occasionally', 'Occasionally (10–25% of dives)'],
          ['sometimes', 'Sometimes (26–50% of dives)'], ['often', 'Often (51–75% of dives)'], ['very_often', 'Very often (76–90% of dives)'],
          ['almost_every', 'Almost every dive (more than 90% of dives)']),
      },
      {
        id: 'q31', type: 'single', required: true,
        text: 'Approximately what proportion of your spearfishing dives are negatively affected by shark interactions?',
        help: 'Examples include ending a dive early, changing location, losing or abandoning a fish, or otherwise altering your diving behaviour. Note that shark interactions such as first observation or usual species can also be very positive interactions.',
        options: opts(['never', 'Never (0%)'], ['rarely', 'Rarely (less than 10%)'], ['occasionally', 'Occasionally (10–25%)'],
          ['sometimes', 'Sometimes (26–50%)'], ['often', 'Often (51–75%)'], ['very_often', 'Very often (76–90%)'], ['almost_every', 'Almost every dive (more than 90%)']),
      },
      {
        id: 'q32', type: 'multi', required: true, exclusive: ['unknown'],
        text: 'Which shark species have you encountered during the past 12 months? (Tick all)',
        au: 'AUF list: Great White, Tiger, Bull, Bronze Whaler, Dusky Whaler, Grey Nurse, Grey Reef, Whitetip Reef, Blacktip Reef, Silvertip, Oceanic Whitetip, Tawny Nurse, Wobbegong, Hammerhead, Mako, Broadnose Sevengill, Port Jackson, Shovelnose Ray / Shark, Unknown / Not sure, Other',
        options: opts(
          ['great_white', 'Great White / mangō-taniwha (Carcharodon carcharias)'],
          ['mako', 'Shortfin Mako (Isurus oxyrinchus)'],
          ['bronze_whaler', 'Bronze Whaler (Carcharhinus brachyurus)'],
          ['blue', 'Blue Shark (Prionace glauca)'],
          ['sevengill', 'Broadnose Sevengill (Notorynchus cepedianus)'],
          ['hammerhead', 'Smooth Hammerhead (Sphyrna zygaena)'],
          ['thresher', 'Thresher Shark (Alopias vulpinus)'],
          ['school', 'School Shark / tope (Galeorhinus galeus)'],
          ['rig', 'Rig / spotted dogfish (Mustelus lenticulatus)'],
          ['spiny_dogfish', 'Spiny Dogfish (Squalus acanthias)'],
          ['carpet', 'Carpet Shark (Cephaloscyllium isabellum)'],
          ['galapagos', 'Galapagos Shark (Carcharhinus galapagensis)'],
          ['tiger', 'Tiger Shark (Galeocerdo cuvier)'],
          ['whale_shark', 'Whale Shark (Rhincodon typus)'],
          ['unknown', 'Unknown / Not sure'],
          OTHER(),
        ),
      },
      {
        id: 'q33', type: 'multi', required: true, exclusive: ['none'],
        text: 'During the past 12 months, which of the following shark interactions have you personally experienced while spearfishing? (Select all that apply.)',
        options: opts(['sighting', 'Shark sighting'], ['following', 'Shark following or circling you'],
          ['depredation', 'Shark depredation (taking or damaging a fish)'], ['contact_equipment', 'Shark making physical contact with your equipment'],
          ['bite_equipment', 'Shark biting your equipment'], ['contact_you', 'Shark making physical contact with you'], ['bite_you', 'Shark biting you'],
          ['none', 'Have not encountered a shark'], OTHER()),
      },
      {
        id: 'q34', type: 'single', required: true,
        text: 'How would you describe the behaviour of the shark during your most serious interaction in the past 12 months?',
        options: opts(['indifferent', 'Indifferent (showed little or no interest)'], ['curious', 'Curious (investigated but remained non-threatening)'],
          ['persistent', 'Persistent (repeatedly followed, circled or returned)'],
          ['aggressive', 'Aggressive (repeated close approaches, physical contact or biting behaviour)'],
          ['none', 'Have not encountered a shark'], ['unable', 'Unable to say'], OTHER()),
      },
      {
        id: 'q35', type: 'single', required: true,
        text: 'Approximately how many shark depredation events have you experienced during the past 12 months?',
        help: 'For this survey, a shark depredation event is where you observe, or reasonably believe, that a shark has removed, damaged or attempted to take a fish before you could recover it.',
        options: opts(['none', 'None'], ['1_2', '1-2'], ['3_5', '3-5'], ['6_10', '6-10'], ['gt_10', 'More than 10']),
      },
      {
        id: 'q36', type: 'single', required: true,
        text: 'If you have been spearfishing for more than 10 years, how have your shark interactions changed compared with when you first started?',
        options: opts(['much_less', 'Become much less frequent'], ['somewhat_less', 'Become somewhat less frequent'], ['same', 'Stayed about the same'],
          ['somewhat_more', 'Become somewhat more frequent'], ['much_more', 'Become much more frequent'], ['unsure', 'Unsure'],
          ['lt_10_years', 'I have been spearfishing for less than 10 years']),
      },
      {
        id: 'q37', type: 'matrix', required: false,
        text: 'Based on your experience, what works (best practice) to manage safe shark interactions while spearfishing?',
        help: 'Please rate each strategy based on your own experience.',
        scale: EFFECTIVE,
        rows: opts(
          ['buddy', 'Dive with a buddy (inc. back to back)'], ['shallower', 'Move to shallower water or closer to shore'],
          ['exit', 'Return to the boat or exit the water'], ['change_location', 'Change dive location'],
          ['structure', 'Stay close to reef or structure'], ['visual_contact', 'Maintain visual contact with the shark'],
          ['calm', 'Stay calm and avoid sudden movements'], ['noise', 'Strike or slap the water or make noise (shout)'],
          ['store_fish', 'Store fish in a boat float or boat'], ['eye_deterrent', 'Shark eye deterrent (on mask or suit)'],
          ['remove_fish', 'Remove fish from the water as quickly as possible'], ['avoid_large', 'Avoid spearing large fish'],
          ['avoid_known', 'Avoid areas with known shark activity'], ['avoid_poor_vis', 'Avoid diving in poor visibility'],
          ['avoid_dawn_dusk', 'Avoid diving at dawn or dusk'], ['deterrent_device', 'Carry a shark deterrent device'],
          ['vertical', 'Remain vertical in the water'], ['poke', 'Poking shark with the speargun tip'],
          ['kill', 'Kill shark (e.g. powerhead)'], ['other', 'Other'],
        ),
      },
      {
        id: 'q38', type: 'text', required: false,
        text: "If you answered 'other' to the above question or have specific comments on best practice please provide more detail",
      },
      {
        id: 'q39', type: 'multi', required: true, exclusive: ['none'],
        text: 'Which citizen science programs have you contributed shark observations to? (Select all that apply.)',
        au: 'a. Australian Shark Incident Database b. iNaturalist c. Qld Fishing 2.0 (Qld) d. Eye on the reef (Qld) e. Spot a shark (Grey nurse) f. Dorsal g. I have not contributed shark observations h. Other',
        options: opts(
          ['doc', 'Department of Conservation (sharks@doc.govt.nz, 0800 DOC HOT or the Protected Species Catch App)'],
          ['inaturalist', 'iNaturalist NZ'],
          ['shark_spy', 'Shark Spy (University of Otago)'],
          ['great_white_app', 'The Great White App / Sustainable Oceans Society'],
          ['none', 'I have not contributed shark observations'],
          OTHER(),
        ),
      },
    ],
  },
  {
    id: 'safety',
    title: 'Safety',
    questions: [
      {
        id: 'q40', type: 'multi', required: true, exclusive: ['none'],
        text: 'Have you completed any formal spearfishing, freediving or dive safety training? (Select all that apply.)',
        au: 'g. Boat licence … i. Marine Radio Operator\'s Certificate (VHF)',
        options: opts(['spearfishing_safety', 'Spearfishing safety course'], ['freediving', 'Freediving course'],
          ['scuba', 'SCUBA certification (e.g. PADI, SSI, NAUI, CMAS)'], ['first_aid', 'First aid certification'], ['cpr', 'CPR certification'],
          ['oxygen', 'Oxygen administration course'], ['boating', 'Boating course (e.g. Coastguard Day Skipper or Boatmaster)'],
          ['marine_safety', 'Marine safety course'], ['vhf', 'Maritime VHF Radio Operator Certificate'],
          ['none', 'None of the above'], OTHER()),
      },
      {
        id: 'q41', type: 'single', required: true, text: 'Do you normally use the buddy system while spearfishing?',
        help: 'The buddy system means diving one-up, one-down, with your buddy actively monitoring you while you are underwater.',
        options: opts(['always', 'Always'], ['most', 'Most of the time'], ['sometimes', 'Sometimes'], ['rarely', 'Rarely'], ['never', 'Never']),
      },
      {
        id: 'q42', type: 'multi', required: true, text: 'Which safety equipment do you normally carry? (Tick all)',
        options: opts(['flag_float', 'Dive flag / float'], ['knife', 'Knife'], ['quick_release', 'Quick-release weight belt'], ['plb_epirb', 'PLB / EPIRB'],
          ['vhf', 'VHF marine radio'], ['phone', 'Mobile phone in a waterproof case'], ['gps', 'GPS'],
          ['satellite', 'Satellite communication device (e.g. Garmin inReach)'], ['first_aid', 'First aid kit'],
          ['tourniquet', 'Tourniquet and bandages'], ['oxygen', 'Emergency oxygen'], ['shark_deterrent', 'Shark deterrent device'],
          ['dive_computer', 'Dive computer / watch'], ['surface_signal', 'Surface signalling device (safety sausage or signal mirror)'],
          ['whistle', 'Whistle or other audible signalling device'], OTHER()),
      },
      {
        id: 'q43', type: 'single', required: true, text: 'Which of the following best describes how you normally spearfish?',
        options: opts(['shore_reel', 'Shore diving with a reel gun (no float)'], ['shore_float', 'Shore diving with a floatline and float'],
          ['boat_reel', 'Boat diving with a reel gun (no float)'], ['boat_float', 'Boat diving with a floatline and float'], OTHER()),
      },
      {
        id: 'q44', type: 'single', required: true, text: 'How do you most commonly carry your catch while spearfishing?',
        options: opts(['towed_float', 'Attached to a diver-towed float'], ['boat_float', 'Stored within a boat float'],
          ['boat', 'Stored immediately in the boat'], ['diver', 'Carried by the diver (e.g. by hand or attached to a belt/stringer)'], OTHER()),
      },
      {
        id: 'q45', type: 'checks', required: false,
        text: 'For each of the following safety incidents, please indicate whether you have personally experienced it or witnessed it involving another spearfisher.',
        columns: opts(['personally', 'Personally'], ['witnessed', 'Witnessed']),
        rows: opts(['blackout', 'Shallow water blackout'], ['samba', 'Samba (loss of motor control)'], ['entanglement', 'Entanglement'],
          ['speargun', 'Speargun injury'], ['boat_strike', 'Boat strike or near miss'], ['lost_diver', 'Lost or separated diver'],
          ['shark', 'Serious shark incident'], ['marine_animal', 'Serious marine animal injury (other than shark)'],
          ['rock_hopping', 'Rock-hopping injury'], ['other_injury', 'Other serious injury requiring medical treatment']),
      },
      {
        id: 'q46', type: 'matrix', required: false,
        text: 'How effective do you believe each of the following measures would be in improving spearfishing safety?',
        scale: EFFECTIVE,
        rows: opts(['education', 'Education'], ['training', 'Training (freediving / spearfishing)'], ['buddy', 'Buddy awareness'],
          ['citizen_science', 'Citizen science'], ['active_deterrents', 'Active deterrents (electrical, magnetic etc.)'],
          ['drones', 'Drone surveillance'], ['guidelines', 'Behavioural guidelines'], ['research', 'Research'],
          ['emergency_response', 'Improved emergency response'], ['nets', 'Exclusion nets & barriers'],
          ['protective_clothing', 'Protective clothing (bite-proof wetsuits etc.)'],
          ['population_mgmt', 'Population management (smart drumlines & targeted fishing)'], ['other', 'Other']),
      },
    ],
  },
  {
    id: 'future',
    title: 'Future of spearfishing',
    questions: [
      {
        id: 'q47', type: 'multi', required: true, max: 3, text: 'What are the greatest challenges facing spearfishing? (Tick the top 3)',
        au: 'a. Marine Park Closures … (no rāhui / customary closures option)',
        options: opts(['closures', 'Marine reserve and protected area closures'], ['access', 'Loss of access to spearfishing areas'],
          ['perception', 'Negative public perception'], ['sharks', 'Shark interactions'], ['safety', 'Safety'],
          ['regulation', 'Excessive regulation'], ['environment', 'Environmental degradation'], ['understanding', 'Lack of public understanding'],
          ['club_membership', 'Declining club membership'], ['recruitment', 'Recruitment of new spearfishers'],
          ['rahui', 'Rāhui and customary closures'], OTHER()),
      },
      {
        id: 'q48', type: 'matrix', required: true, text: "Which of the following should be SNZ's highest priorities?",
        au: "Which of the following should be the AUF's highest priorities? (…b. Marine park access … g. State comps …)",
        scale: PRIORITY,
        rows: opts(['advocacy', 'Government advocacy'], ['access', 'Marine reserve and protected area access'], ['safety', 'Spearfishing safety'],
          ['education', 'Spearfishing education'], ['club_support', 'Local club support'], ['club_comps', 'Club competitions'],
          ['regional_comps', 'Regional comps'], ['national_comps', 'National comps'], ['international_comps', 'International comps'],
          ['records', 'Spearfishing records'], ['junior', 'Junior development'], ['research', 'Scientific research'],
          ['citizen_science', 'Citizen science'], ['conservation', 'Marine conservation'], ['public_education', 'Public education'],
          ['standards', 'Standards and best practice']),
      },
      {
        id: 'q49', type: 'single', required: true, text: 'Overall, are you optimistic about the future of spearfishing in New Zealand?',
        au: '…in Australia?',
        options: opts(['very_optimistic', 'Very optimistic'], ['optimistic', 'Optimistic'], ['neutral', 'Neutral'],
          ['pessimistic', 'Pessimistic'], ['very_pessimistic', 'Very pessimistic']),
      },
      {
        id: 'q50', type: 'single', required: true,
        text: 'Do you believe the opportunities to participate in spearfishing in New Zealand have changed during the past 10 years?',
        au: '…in Australia…',
        options: opts(['improved_significantly', 'Improved significantly'], ['improved_somewhat', 'Improved somewhat'], ['same', 'Stayed about the same'],
          ['declined_somewhat', 'Declined somewhat'], ['declined_significantly', 'Declined significantly'], ['unsure', 'Unsure']),
      },
      {
        id: 'q51', type: 'multi', required: true, max: 3, exclusive: ['nothing'],
        text: 'What do you think is the most important role of spearfishing clubs today? (Select up to three.)',
        options: opts(['buddies', 'Finding reliable dive buddies'], ['safety_skills', 'Improving safety and skills'],
          ['training', 'Training new spearfishers'], ['social', 'Social events and community'], ['comps', 'Club competitions'],
          ['trips', 'Access to organised trips'], ['mentoring', 'Mentoring and sharing knowledge'], ['representing', 'Representing spearfishers'],
          ['family', 'Family-friendly activities'], ['conservation', 'Conservation and environmental projects'],
          ['nothing', 'Nothing – clubs are no longer necessary'], OTHER()),
      },
      {
        id: 'q52', type: 'single', required: true,
        text: 'If you are not currently a member of a spearfishing club, what is the main reason?',
        options: opts(['no_club_nearby', 'No club nearby'], ['not_interested', 'Not interested'], ['time', 'Lack of time'],
          ['cost', 'Membership cost'], ['have_buddies', 'I already have people to dive with'], ['online', 'I learn everything I need online'],
          ['not_offered', "Clubs don't offer what I'm looking for"], ['member', 'I am a club member'], OTHER()),
      },
    ],
  },
  {
    id: 'connected',
    title: 'Stay connected and final comments',
    questions: [
      {
        id: 'q53', type: 'multi', required: false, text: 'Would you like to receive: (Tick all)',
        au: 'a. AUF updates …',
        options: opts(['snz_updates', 'SNZ updates'], ['results', 'Survey results'], ['safety', 'Safety information'],
          ['citizen_science', 'Opportunities to participate in future citizen science projects']),
      },
      {
        id: 'q54', type: 'contact', required: false,
        text: 'Want to win one of five free entries to the Catfish Cull? Enter your name and email address below (optional).',
        au: 'Want to win $1,000 worth of spearfishing gear? Enter your name and email address below (optional).',
      },
      {
        id: 'q55', type: 'text', required: false,
        text: 'Is there anything you would like governments, researchers or the wider New Zealand community to better understand about spearfishing?',
        au: '…the wider Australian community…',
      },
    ],
  },
]

export const QUESTIONS = SECTIONS.flatMap(s => s.questions)
export const QUESTION_BY_ID = Object.fromEntries(QUESTIONS.map(q => [q.id, q]))

const isBlank = (v) => v === undefined || v === null || (typeof v === 'string' && v.trim() === '')

// Validates one question's answer. Returns an error string or null.
// Shared by the page (per-section) and the submit function (whole survey).
export function validateQuestion(q, answers) {
  const v = answers[q.id]
  switch (q.type) {
    case 'single': {
      if (isBlank(v)) return q.required ? 'Required' : null
      if (!q.options.some(o => o.value === v)) return 'Invalid option'
      return null
    }
    case 'multi': {
      const arr = Array.isArray(v) ? v : []
      if (v !== undefined && v !== null && !Array.isArray(v)) return 'Invalid answer'
      if (arr.length === 0) return q.required ? 'Select at least one option' : null
      if (arr.some(x => !q.options.some(o => o.value === x))) return 'Invalid option'
      if (q.max && arr.length > q.max) return `Select up to ${q.max}`
      return null
    }
    case 'matrix': {
      const obj = v && typeof v === 'object' && !Array.isArray(v) ? v : {}
      for (const [row, val] of Object.entries(obj)) {
        if (!q.rows.some(r => r.value === row) || !q.scale.includes(val)) return 'Invalid answer'
      }
      if (q.required && q.rows.some(r => r.value !== 'other' && !obj[r.value])) return 'Please answer every row'
      return null
    }
    case 'checks': {
      const obj = v && typeof v === 'object' && !Array.isArray(v) ? v : {}
      for (const [row, cols] of Object.entries(obj)) {
        if (!q.rows.some(r => r.value === row) || !Array.isArray(cols)) return 'Invalid answer'
        if (cols.some(c => !q.columns.some(col => col.value === c))) return 'Invalid answer'
      }
      return null
    }
    case 'text':
      if (!isBlank(v) && typeof v !== 'string') return 'Invalid answer'
      if (typeof v === 'string' && v.length > 5000) return 'Please keep this under 5,000 characters'
      return q.required && isBlank(v) ? 'Required' : null
    case 'contact': {
      const email = answers.contact_email
      if (!isBlank(email) && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim())) return 'Please enter a valid email address'
      return null
    }
    default:
      return null
  }
}

// Strips anything that isn't a known answer key, so the stored jsonb only
// ever holds questions from this file (plus their `_other` text).
export function cleanAnswers(answers) {
  const out = {}
  for (const q of QUESTIONS) {
    if (q.type === 'contact') continue
    const v = answers[q.id]
    if (v === undefined || v === null || v === '' || (Array.isArray(v) && v.length === 0)) continue
    out[q.id] = typeof v === 'string' ? v.trim().slice(0, 5000) : v
    const hasOther = q.options?.some(o => o.other) &&
      (v === 'other' || (Array.isArray(v) && v.includes('other')))
    const otherText = answers[`${q.id}_other`]
    if (hasOther && typeof otherText === 'string' && otherText.trim()) out[`${q.id}_other`] = otherText.trim().slice(0, 500)
  }
  return out
}

export function validateAll(answers) {
  const errors = {}
  for (const q of QUESTIONS) {
    const e = validateQuestion(q, answers)
    if (e) errors[q.id] = e
  }
  return errors
}
