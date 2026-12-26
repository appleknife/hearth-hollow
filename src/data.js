// ---------- Hearth & Hollow · game data ----------
const DAY_TITLES = ['First Light', 'A Gentle Bustle', 'Clover & Candlelight', "The Baker's Hint", 'Rain on the Roof', 'A Basket of Luck', 'Market Day', 'Twilight Lanterns'];
const START_COINS = 24;
const WARMTH_GOAL = 16;
const SAVE_KEY = 'hearth-hollow-save-v1';

const TAGS = {
  warm:      { label: 'Warm',      bg: '#f6d8bb', fg: '#86431d' },
  comfort:   { label: 'Comfort',   bg: '#f5e2b3', fg: '#75551b' },
  sweet:     { label: 'Sweet',     bg: '#f8d4de', fg: '#8a3652' },
  practical: { label: 'Practical', bg: '#d6e5d6', fg: '#365d40' },
  travels:   { label: 'Travels',   bg: '#cee6ed', fg: '#225d6c' },
  luck:      { label: 'Luck',      bg: '#dcebc2', fg: '#42672b' },
  brave:     { label: 'Brave',     bg: '#f4d1c7', fg: '#873b2c' },
  wonder:    { label: 'Wonder',    bg: '#e2d8f4', fg: '#574287' },
  spark:     { label: 'Spark',     bg: '#f6e8ac', fg: '#7b5d13' },
  soothing:  { label: 'Soothing',  bg: '#d3e8e2', fg: '#2b625a' }
};
const TAG_ORDER = ['warm', 'comfort', 'sweet', 'practical', 'travels', 'luck', 'brave', 'wonder', 'spark', 'soothing'];
const FEATURED_PAIRS = [
  ['warm', 'comfort'], ['sweet', 'wonder'], ['practical', 'luck'], ['travels', 'spark'], ['brave', 'soothing'],
  ['comfort', 'wonder'], ['warm', 'sweet'], ['travels', 'luck'], ['spark', 'comfort'], ['soothing', 'warm']
];

const CATEGORIES = {
  comforts:    { name: 'Tea & Comforts',     offer: null,          spot: [130, 158], accent: '#d99a56' },
  trinkets:    { name: 'Trinkets & Charms',   offer: null,          spot: [164, 160], accent: '#a486cf' },
  potions:     { name: 'Potions & Tonics',    offer: 'apothecary',  spot: [466, 158], accent: '#8e8ce0' },
  books:       { name: 'Books & Maps',        offer: 'storyteller', spot: [556, 158], accent: '#5eaa8a' },
  tools:       { name: 'Tools & Kit',         offer: 'wandering',   spot: [482, 164], accent: '#83a6b8' },
  gifts:       { name: 'Gifts & Toys',        offer: 'toymaker',    spot: [566, 164], accent: '#e783a1' }
};

const ITEM_ORDER = [
  'spiced_tea', 'honey_cake', 'warm_buns', 'travel_rations',
  'lucky_button', 'stitched_charm', 'rain_whistle', 'paper_dragon',
  'dreamleaf_tea', 'glow_tonic', 'courage_cordial', 'storm_sip',
  'local_legends', 'star_chart', 'blank_journal', 'recipe_scroll',
  'whetstone', 'runed_whetstone', 'small_shield', 'adventurers_lantern',
  'puzzle_box', 'music_box', 'knitted_scarf', 'moon_globe'
];
const START_ITEMS = ITEM_ORDER.slice(0, 8);

const ITEMS = {
  spiced_tea:          { name: 'Spiced Tea',          cat: 'comforts', cost: 4, price: 8,  tags: ['warm', 'comfort'],       flavor: 'Cinnamon, clove, and a quiet moment.' },
  honey_cake:          { name: 'Honey Cake',          cat: 'comforts', cost: 5, price: 10, tags: ['sweet', 'comfort'],      flavor: 'Three layers of golden honey. Still warm.' },
  warm_buns:           { name: 'Warm Buns',           cat: 'comforts', cost: 3, price: 7,  tags: ['warm', 'practical'],     flavor: 'Soft as a pillow, twice as nice.' },
  travel_rations:      { name: 'Travel Rations',      cat: 'comforts', cost: 4, price: 9,  tags: ['travels', 'practical'],  flavor: 'Packed with rosemary and good intentions.' },
  lucky_button:        { name: 'Lucky Button',        cat: 'trinkets', cost: 3, price: 7,  tags: ['luck', 'brave'],         flavor: 'It fell off a very fortunate coat.' },
  stitched_charm:      { name: 'Stitched Charm',      cat: 'trinkets', cost: 4, price: 9,  tags: ['comfort', 'luck'],       flavor: 'A tiny embroidered star to keep close.' },
  rain_whistle:        { name: 'Rain Whistle',        cat: 'trinkets', cost: 5, price: 10, tags: ['wonder', 'travels'],     flavor: 'Calls a drizzle. The plants adore it.' },
  puzzle_box:          { name: 'Puzzle Box',          cat: 'gifts',    cost: 5, price: 11, tags: ['wonder', 'spark'],       flavor: 'Six sides. No directions. One happy hour.' },
  dreamleaf_tea:       { name: 'Dreamleaf Tea',       cat: 'potions',  cost: 5, price: 11, tags: ['soothing', 'comfort'],   flavor: 'Tastes like chamomile and slow clouds.' },
  glow_tonic:          { name: 'Glow Tonic',          cat: 'potions',  cost: 6, price: 12, tags: ['spark', 'wonder'],       flavor: 'A fizzy sip of captured fireflies.' },
  courage_cordial:     { name: 'Courage Cordial',     cat: 'potions',  cost: 7, price: 14, tags: ['brave', 'spark'],        flavor: 'Tiny bubbles that stand you a little taller.' },
  storm_sip:           { name: 'Storm Sip',           cat: 'potions',  cost: 7, price: 15, tags: ['spark', 'travels'],      flavor: 'Bottled thunder. Best with a slice of cake.' },
  local_legends:       { name: 'Local Legends',       cat: 'books',    cost: 6, price: 12, tags: ['wonder', 'comfort'],     flavor: 'The dragons here are pensioners who keep bees.' },
  star_chart:          { name: 'Star Chart',          cat: 'books',    cost: 7, price: 15, tags: ['wonder', 'travels'],     flavor: 'Someone mapped the sky and circled your name.' },
  blank_journal:       { name: 'Blank Journal',       cat: 'books',    cost: 5, price: 11, tags: ['spark', 'practical'],    flavor: 'Waiting for ridiculous ideas and sensible sketches.' },
  recipe_scroll:       { name: 'Recipe Scroll',       cat: 'books',    cost: 6, price: 13, tags: ['sweet', 'comfort'],      flavor: "Grandmother's secret, with the ink still warm." },
  whetstone:           { name: 'Whetstone',           cat: 'tools',    cost: 4, price: 9,  tags: ['practical', 'brave'],    flavor: 'For swords, kitchen knives, and very old grudges.' },
  runed_whetstone:     { name: 'Runed Whetstone',     cat: 'tools',    cost: 7, price: 14, tags: ['luck', 'brave'],         flavor: "The runes say: 'You've got this.'" },
  small_shield:        { name: 'Small Shield',        cat: 'tools',    cost: 8, price: 16, tags: ['brave', 'comfort'],      flavor: 'Dents are just stories that tried to bite you.' },
  adventurers_lantern: { name: "Adventurer's Lantern", cat: 'tools',   cost: 7, price: 15, tags: ['travels', 'practical', 'warm'], flavor: 'A warm light for whatever the path is doing.' },
  paper_dragon:        { name: 'Paper Dragon',        cat: 'trinkets', cost: 4, price: 9,  tags: ['wonder', 'spark'],       flavor: 'All it needs is a warm hand to fly.' },
  music_box:           { name: 'Music Box',           cat: 'gifts',    cost: 8, price: 16, tags: ['sweet', 'soothing'],     flavor: 'Plays a lullaby nobody remembers writing.' },
  knitted_scarf:       { name: 'Knitted Scarf',       cat: 'gifts',    cost: 6, price: 13, tags: ['warm', 'comfort'],       flavor: "Knitted by someone who hoped you'd stay cozy." },
  moon_globe:          { name: 'Moon Globe',          cat: 'gifts',    cost: 8, price: 17, tags: ['wonder', 'soothing'],    flavor: 'Shake it. It snows tiny wishes.' }
};

const UPGRADES = [
  { id: 'apothecary', group: 'offerings', name: 'Apothecary Shelf', cost: 26, icon: 'dreamleaf_tea', adds: 'potions',
    blurb: 'A little cabinet of bottled possibilities.', effect: 'Unlocks 4 potions & tonics in Goods.', visible: 'Rose and violet bottles appear on the wall.' },
  { id: 'storyteller', group: 'offerings', name: "Storyteller's Nook", cost: 34, icon: 'local_legends', adds: 'books',
    blurb: 'Maps, myths, and somewhere to write them down.', effect: 'Unlocks 4 books & maps in Goods.', visible: 'A book nook appears beside the window.' },
  { id: 'wandering', group: 'offerings', name: 'Wandering Rack', cost: 40, icon: 'whetstone', adds: 'tools',
    blurb: 'For adventurers, night watches, and squeaky swords.', effect: 'Unlocks 4 tools & kit in Goods.', visible: 'A neat tool rack appears on the wall.' },
  { id: 'toymaker', group: 'offerings', name: "Toymaker's Trunk", cost: 32, icon: 'paper_dragon', adds: 'gifts',
    blurb: 'Paper dragons, tiny melodies, and things that hug.', effect: 'Unlocks 4 gifts & toys in Goods.', visible: 'A toy cubby appears on the wall.' },

  { id: 'lantern', group: 'nest', name: 'Dusk Lantern', cost: 22, icon: 'lamp',
    blurb: 'A honey-coloured light to welcome the evening.', effect: "Every regular's visit earns +1 coin.", visible: 'A hanging lantern bathes the shop in amber.' },
  { id: 'rug', group: 'nest', name: 'Wildflower Rug', cost: 24, icon: 'rug_flower',
    blurb: 'Something soft for feet that have walked a long road.', effect: 'Every browsing sale earns +1 coin.', visible: 'A wildflower rug blooms across the floor.' },
  { id: 'tea', group: 'nest', name: 'Tea Corner', cost: 28, icon: 'spiced_tea',
    blurb: 'A kettle that always seems to know who needs it.', effect: 'Each Plus One earns +1 extra Warmth.', visible: 'A tea cart and little curls of steam appear.' },
  { id: 'cat', group: 'nest', name: 'Mochi the Cat', cost: 30, icon: 'cat',
    blurb: 'Mochi was merely inspecting the rug. He has now moved in.', effect: 'Plus One sales earn +1 coin. Click Mochi for a purr.', visible: 'A small cream-and-ginger cat curls up in the shop.' },

  { id: 'prism', group: 'counter', name: 'Rose Window Prism', cost: 36, icon: 'prism',
    blurb: 'A crystal that turns one ordinary sunbeam into several.', effect: 'Every wish customer served adds +1 coin.', visible: 'The window blooms in stained glass and colour.' },
  { id: 'self_refill', group: 'counter', name: 'Self-Refilling Shelves', cost: 26, icon: 'broom',
    blurb: 'A very tidy enchantment. The shelves quietly top themselves up.', effect: 'Goods you sell automatically reorder from the market, up to 2 in stock.', visible: 'Tiny teal runes twinkle along your cabinetry.' },
  { id: 'wren', group: 'counter', name: 'Wren, Counter Hand', cost: 48, icon: 'apron',
    blurb: 'A cheerful helper with quick hands and a flowered apron.', effect: 'Wren rings up browsing guests automatically. Their sales earn +1 coin.', visible: 'Wren bustles behind the counter beside you.' },
  { id: 'ribbon', group: 'counter', name: 'Ribbon & Wax Seal', cost: 28, icon: 'gift',
    blurb: 'A little ceremony for gifts that matter.', effect: 'Plus One sales earn +2 coins.', visible: 'A wrapping tray with ribbon and wax appears on the counter.' }
];
const UPGRADE_MAP = Object.fromEntries(UPGRADES.map(u => [u.id, u]));
const GROUPS = { offerings: { label: 'New Wares', note: 'Four fresh shelves for the shop.' }, nest: { label: 'Nest', note: 'Small comforts that make the room yours.' }, counter: { label: 'Counter & Craft', note: 'Kind magic for you and your visitors.' } };

const CURIOS = [
  { id: 'echo',      name: 'A Bottled Echo',           flavor: "Uncork it and it quietly repeats your favourite ‘good morning’." },
  { id: 'compass',   name: 'The Three-Legged Compass', flavor: "Still points north. Walks in circles about east." },
  { id: 'button',    name: 'A Button That Hums',       flavor: "Only sea shanties. Nobody knows why." },
  { id: 'teaspoon',  name: 'A Teaspoon of Starlight',  flavor: "Stir into tea for especially bright thoughts." },
  { id: 'sock',      name: 'The Left Sock of Invisibility', flavor: "Works perfectly. The other sock remains the issue." },
  { id: 'cloud',     name: 'A Pocket-Sized Raincloud', flavor: "Very apologetic. Only drizzles on request." },
  { id: 'map',       name: 'A Map of Tomorrow',        flavor: "Mostly tea stains and one mysterious ‘maybe’." },
  { id: 'key',       name: 'A Key to No Particular Door', flavor: "Fits every lock you have yet to find." },
  { id: 'moth',      name: "A Moth's Business Card",   flavor: "Glow upon request. Excellent references." },
  { id: 'quiet',     name: 'A Small Box of Quiet',     flavor: "Open only when the day gets too loud." }
];
// Small original pixel emblems for the curio collection.
const CURIO_ART = ['echo', 'compass', 'button', 'teaspoon', 'sock', 'cloud', 'map', 'key', 'moth', 'quiet'];

const REGULAR_ORDER = ['tavi', 'bramble', 'marigold', 'pim'];
const REGULARS = {
  tavi: {
    name: 'Tavi', role: 'Apprentice Mage', arch: 'apprentice', look: 'tavi',
    beats: [
      { want: 'stitched_charm', soft: 'luck', line: 'Exams tomorrow. I thought a little luck might help?',
        title: 'A Stitch of Courage',
        story: ["Tavi held the little star charm as if it weighed more than thread and cotton.", "‘First exam ever,’ she whispered. ‘I’ll try not to turn the examiner into a frog.’"] },
      { want: 'paper_dragon', soft: 'wonder', line: 'My master says I should think sideways. Do you have something… unexpected?',
        title: 'A Dragon on the Desk',
        story: ["She came back grinning, her satchel full of failed quizzes folded into paper birds.", "‘The dragon helped,’ she said. ‘I passed by thinking sideways.’"] },
      { want: 'star_chart', soft: 'wonder', line: 'I passed! I’d like to give myself something for finally looking up.',
        title: 'The Stars, Circled',
        story: ["Tavi found her own name circled in ink on the star chart and went very pink.", "‘I used to be afraid of the dark,’ she said. ‘Now I know it’s full of things waiting to be found.’"] }
    ]
  },
  bramble: {
    name: 'Bramble', role: 'Captain of the Night Watch', arch: 'knight', look: 'bramble',
    beats: [
      { want: 'warm_buns', soft: 'warm', line: 'Night watch tonight. Got something warm to keep a fellow going?',
        title: 'The Warm Watch',
        story: ["Bramble bought the warm buns and frowned very seriously at them.", "‘For the new recruits,’ he said, trying not to smile. ‘They get frightened of the dark. The buns help.’"] },
      { want: 'whetstone', soft: 'brave', line: 'My sword has developed a nervous squeak. Something to make it feel brave?',
        title: 'A Very Brave Sword',
        story: ["Bramble tested the whetstone, then patted his scabbard. ‘There. All better,’ he told it.", "He left whistling. The squeak, he reported, had been replaced by a quiet purr."] },
      { want: 'music_box', soft: 'sweet', line: 'The lantern festival is nearly here. Do you have something that sings?',
        title: 'A Song for the Watch',
        story: ["He bought the little singing box for the lonely tower. ‘The rookies sleep better with a lullaby.’", "At dusk, a tune drifted from the watchtower. Bramble had turned it up very loud and told everyone it was for morale."] }
    ]
  },
  marigold: {
    name: 'Marigold', role: 'Hedge Witch', arch: 'hedge', look: 'marigold',
    beats: [
      { want: 'spiced_tea', soft: 'warm', line: 'My knees are predicting snow, dear. Something to warm my old bones?',
        title: 'A Cup of Weather',
        story: ["Marigold folded both hands round the cup and sighed like a kettle coming off the boil.", "‘Tastes like a front porch in October,’ she said. ‘You’ve a knack for choosing, dear. I’m a good judge of these things.’"] },
      { want: 'glow_tonic', soft: 'spark', line: 'The fireflies in my garden have quite lost their spark. Anything bright, dear?',
        title: 'The Garden Wakes',
        story: ["She uncorked the tonic in the vegetable patch. A thousand tiny lights blinked awake.", "‘There you are, you lazy dears,’ said Marigold. The tomatoes grew three inches by morning."] },
      { want: 'recipe_scroll', soft: 'sweet', line: 'My granddaughter opens a bakery tomorrow. I’ve forgotten how to write my secret recipe.',
        title: 'Flour, Ink, and Love',
        story: ["You helped her copy the old family apple cake, including the instruction ‘add love until the dough forgives you.’", "At dusk she left a still-warm loaf on the counter. The note read: ‘For the shop that kneads people back together.’"] }
    ]
  },
  pim: {
    name: 'Pim', role: 'Wandering Courier', arch: 'courier', look: 'pim',
    beats: [
      { want: 'paper_dragon', soft: 'wonder', line: 'I collect things with no obvious purpose. This looks perfectly nonsensical!',
        title: 'The Right Kind of Nonsense',
        story: ["Pim held the little paper dragon up to the lamplight and declared it ‘once again, useless.’", "‘Best kind of useless,’ they agreed, tucking it beside a spoon that predicts rain."] },
      { want: 'adventurers_lantern', soft: 'travels', line: 'I’m off to map the foggy road. My old lantern got eaten by the mist.',
        title: 'A Light for the Lost',
        story: ["Pim hung the lantern over the north road. A fog rolled up, stopped, and curled contentedly round the glow.", "‘It wasn’t lost,’ Pim wrote in their log. ‘It just wanted somewhere to belong.’ You knew the feeling."] },
      { want: 'moon_globe', soft: 'wonder', line: 'I’m charting places nobody has named yet. May I have a little sky to carry home?',
        title: 'Here, on the Map',
        story: ["Pim shook the moon globe, then unfolded a map and pointed to a tiny hugging bend in the road.", "‘Hearth & Hollow,’ they read aloud, ink still fresh. ‘A place worth finding. I’ll mark it with a star.’"] }
    ]
  }
};

const ARCHETYPES = {
  apprentice: { label: 'Tower Apprentice', favorite: ['wonder', 'sweet', 'spark'],
    names: ['Milo', 'Juniper', 'Pip', 'Elowen', 'Sage', 'Linny'], palettes: [
      { skin: '#f0c7a2', hair: '#684b7c', main: '#2f7184', dark: '#235262', accent: '#f1c85e', hat: '#285c6d' },
      { skin: '#b97c59', hair: '#3b2b37', main: '#8b5b9e', dark: '#684278', accent: '#f3d88a', hat: '#73508e' },
      { skin: '#f3cdaa', hair: '#b25e48', main: '#b45364', dark: '#873b49', accent: '#f4dba0', hat: '#96404f' },
      { skin: '#8f5d43', hair: '#222936', main: '#3d7a5a', dark: '#2c5e44', accent: '#ffd478', hat: '#2f664a' }
    ] },
  knight: { label: 'Road Knight', favorite: ['brave', 'practical', 'warm'],
    names: ['Dame Ostrid', 'Sir Hollis', 'Dame Hattie', 'Sir Pell', 'Dame Rowan', 'Sir Fenwick'], palettes: [
      { skin: '#edd0aa', hair: '#b06b37', main: '#a1acb7', dark: '#536274', accent: '#b85348', hat: '#dfe5e6' },
      { skin: '#bc8662', hair: '#4a3024', main: '#8c99a5', dark: '#42515e', accent: '#3b7d9e', hat: '#cfd9da' },
      { skin: '#e9b89b', hair: '#d8c7a5', main: '#bcc4c8', dark: '#5a6670', accent: '#8160a7', hat: '#e8ece8' },
      { skin: '#7e5139', hair: '#252b32', main: '#8898a2', dark: '#3e515b', accent: '#c49a45', hat: '#d8e0dd' }
    ] },
  hedge: { label: 'Hedge Witch', favorite: ['soothing', 'wonder', 'comfort'],
    names: ['Auntie Thistle', 'Hazel', 'Odilla', 'Moss', 'Sorrel', 'Quill'], palettes: [
      { skin: '#e6b28f', hair: '#b8b3a9', main: '#5e7892', dark: '#425a71', accent: '#ecc76c', hat: '#7b4b73' },
      { skin: '#a96e50', hair: '#433129', main: '#7d9a67', dark: '#526a42', accent: '#f0d99b', hat: '#347a78' },
      { skin: '#f0c5a2', hair: '#d38a4a', main: '#c4785e', dark: '#8a4b39', accent: '#f3e0b0', hat: '#8254a4' },
      { skin: '#855b46', hair: '#363044', main: '#b583a1', dark: '#865a73', accent: '#ffe19a', hat: '#b06a3e' }
    ] },
  grandparent: { label: 'Grandparent', favorite: ['comfort', 'warm', 'sweet'],
    names: ['Nana Plum', 'Grandpa Oakes', 'Auntie Prim', 'Old Birch', 'Granny Fennel', 'Uncle Sorrel'], palettes: [
      { skin: '#edc19d', hair: '#e2ded6', main: '#c98670', dark: '#965947', accent: '#f5e4c4', hat: '#a86051' },
      { skin: '#e8b892', hair: '#c7c4c1', main: '#c6a44e', dark: '#917531', accent: '#fcf0d2', hat: '#a8883a' },
      { skin: '#ac7757', hair: '#eee9df', main: '#7e9b84', dark: '#566f5c', accent: '#f5e4c4', hat: '#647f69' },
      { skin: '#f1c8a8', hair: '#c2b5ac', main: '#7686aa', dark: '#525f7e', accent: '#f5e4c4', hat: '#5f6c8d' }
    ] },
  collector: { label: 'Collector', favorite: ['wonder', 'luck', 'soothing'],
    names: ['Mister Marrow', 'Lady Vellum', 'Mx. Tassel', 'Baron Button', 'Miss Gilt', 'Doctor Dabble'], palettes: [
      { skin: '#f0cdb0', hair: '#46353c', main: '#264d58', dark: '#18353d', accent: '#e7b85f', hat: '#264d58' },
      { skin: '#d09e78', hair: '#b79b76', main: '#6c394c', dark: '#4b2736', accent: '#efcc76', hat: '#6c394c' },
      { skin: '#8e6247', hair: '#242b32', main: '#4d467b', dark: '#342f58', accent: '#eac66e', hat: '#4d467b' },
      { skin: '#e6bda5', hair: '#a24f44', main: '#417057', dark: '#2e513e', accent: '#f3cf68', hat: '#417057' }
    ] },
  courier: { label: 'Courier', favorite: ['travels', 'practical', 'spark'],
    names: ['Lark', 'Tobin', 'Sparrow', 'Nib', 'Fenn', 'Wick'], palettes: [
      { skin: '#dca886', hair: '#4b3326', main: '#c9953d', dark: '#745925', accent: '#357c83', hat: '#3b858a' },
      { skin: '#f0c8a2', hair: '#b85f35', main: '#c66d45', dark: '#8a4428', accent: '#4a8c73', hat: '#a75238' },
      { skin: '#a36b4f', hair: '#292936', main: '#7c9665', dark: '#506743', accent: '#d88653', hat: '#58764a' },
      { skin: '#e8bca4', hair: '#d1ae6d', main: '#bf6d87', dark: '#89475b', accent: '#e9c754', hat: '#a95169' }
    ] }
};
const REG_LOOKS = {
  tavi:     { skin: '#f0c7a2', hair: '#6d54a0', main: '#574b93', dark: '#393269', accent: '#f4cf72', hat: '#453b7c' },
  bramble:  { skin: '#dba67d', hair: '#934f2b', main: '#8290a0', dark: '#4a5867', accent: '#c78747', hat: '#657589' },
  marigold: { skin: '#e4b18e', hair: '#e1ddd2', main: '#728d62', dark: '#4c6146', accent: '#b58dce', hat: '#6b8362' },
  pim:      { skin: '#d49b78', hair: '#5a3b2f', main: '#d29a45', dark: '#6d5225', accent: '#36838a', hat: '#33767b' }
};

// Thirty-five tiny human reasons to visit. `want` is shown clearly in the request card;
// `soft` is the visible soft spot that makes a second, matching gift land doubly well.
const WISH_CARDS = [
  // Apprentice
  { arch: 'apprentice', want: 'honey_cake', soft: 'comfort', line: 'I studied all night. Could I have something sweet to make the world feel smaller?' },
  { arch: 'apprentice', want: 'lucky_button', soft: 'luck', line: 'Practical magic exam today. I’d like a little pocket-sized courage?' },
  { arch: 'apprentice', want: 'puzzle_box', soft: 'wonder', line: 'My master says I should look at things sideways. Do you have a riddle I can hold?' },
  { arch: 'apprentice', want: 'blank_journal', soft: 'spark', line: 'I keep getting ideas at midnight. Somewhere to catch them, maybe?' },
  { arch: 'apprentice', want: 'local_legends', soft: 'wonder', line: 'I must write about our town. Are there any stories that don’t feel like homework?' },

  // Knight
  { arch: 'knight', want: 'warm_buns', soft: 'warm', line: 'The dawn patrol runs on good bread. Got anything warm and quick?' },
  { arch: 'knight', want: 'travel_rations', soft: 'travels', line: 'Heading out on the dawn patrol. What keeps a knight going until lunch?' },
  { arch: 'knight', want: 'lucky_button', soft: 'luck', line: 'Big tournament tomorrow. I’m told it’s bad form to bring a whole rabbit’s foot.' },
  { arch: 'knight', want: 'courage_cordial', soft: 'brave', line: 'The duke wants a speech from me. I’d rather face a dragon.' },
  { arch: 'knight', want: 'small_shield', soft: 'brave', line: 'This is for my squire. Something to make them feel ten feet tall?' },
  { arch: 'knight', want: 'runed_whetstone', soft: 'luck', line: 'A reliable edge and a lucky day. What do you recommend for a nervous sword?' },

  // Hedge Witch
  { arch: 'hedge', want: 'spiced_tea', soft: 'warm', line: 'The fog has made itself at home in my joints. Something to warm my old bones?' },
  { arch: 'hedge', want: 'dreamleaf_tea', soft: 'comfort', line: 'My sleep has gone wandering. Do you keep something to coax it back?' },
  { arch: 'hedge', want: 'glow_tonic', soft: 'spark', line: 'My window-box fireflies are feeling rather dim. Anything with a little fizz?' },
  { arch: 'hedge', want: 'rain_whistle', soft: 'wonder', line: 'My tomatoes are ever so dramatic. They’d adore a little weather of their own.' },
  { arch: 'hedge', want: 'storm_sip', soft: 'spark', line: 'There’s a thunderstorm due in my cauldron. I’d rather it came in a bottle.' },
  { arch: 'hedge', want: 'moon_globe', soft: 'wonder', line: 'I’m collecting a little night sky for my bedside. Something I can shake?' },

  // Grandparent
  { arch: 'grandparent', want: 'honey_cake', soft: 'comfort', line: 'My grandson is visiting. He’s taller every time. What tastes like a hug?' },
  { arch: 'grandparent', want: 'warm_buns', soft: 'warm', line: 'These old knees don’t bend like they used to. Something soft for the walk home?' },
  { arch: 'grandparent', want: 'stitched_charm', soft: 'luck', line: 'My granddaughter starts at the tower today. Something to remind her she’s loved?' },
  { arch: 'grandparent', want: 'knitted_scarf', soft: 'warm', line: 'The evenings are turning chilly. I want something that hugs back.' },
  { arch: 'grandparent', want: 'recipe_scroll', soft: 'sweet', line: 'I taught my granddaughter to bake. Now she wants to write it down properly.' },
  { arch: 'grandparent', want: 'music_box', soft: 'sweet', line: 'The little ones are restless at bedtime. Have you something that sings them to sleep?' },

  // Collector
  { arch: 'collector', want: 'puzzle_box', soft: 'wonder', line: 'Marvelously impractical. I collect things that make no sense at all.' },
  { arch: 'collector', want: 'local_legends', soft: 'wonder', line: 'Every town invents its monsters. I’m here to verify this town’s are properly delightful.' },
  { arch: 'collector', want: 'moon_globe', soft: 'wonder', line: 'I’m searching for a tiny world to keep on my desk. Something with weather inside?' },
  { arch: 'collector', want: 'star_chart', soft: 'travels', line: 'I’m tracing a comet that refuses to stay in one place. Something that might point the way?' },
  { arch: 'collector', want: 'glow_tonic', soft: 'spark', line: 'I’ve bottle-tested a great many fizzy things. This one glitters. Is it dangerous? I do hope so.' },

  // Courier
  { arch: 'courier', want: 'travel_rations', soft: 'travels', line: 'Long road ahead! Got something I can eat with one hand while I wave with the other?' },
  { arch: 'courier', want: 'rain_whistle', soft: 'travels', line: 'I deliver to the cloud district. They’re late again. Could I bring them something that makes its own weather?' },
  { arch: 'courier', want: 'adventurers_lantern', soft: 'travels', line: 'The north road is lovely in the dark, mostly because the dark is very close. May I have some light?' },
  { arch: 'courier', want: 'storm_sip', soft: 'travels', line: 'Three deliveries and one very tired pair of boots. What’s your fastest-tasting pick-me-up?' },
  { arch: 'courier', want: 'warm_buns', soft: 'warm', line: 'Missed breakfast. Also missed the turn-off. Also missed my hat. Something warm for the road?' },
  { arch: 'courier', want: 'knitted_scarf', soft: 'warm', line: 'Winter deliveries up the mountain. The wind has opinions. What keeps a body warm?' }
];

const REACTIONS = {
  apprentice: { base: 'Oh, thank you! I’ll treasure it.', plus: 'You noticed! Oh — I can’t stop smiling.' },
  knight:     { base: 'A capital choice. Much obliged!', plus: 'Ha! You read me like a map. A thousand thanks!' },
  hedge:      { base: 'Just the thing, dear. Thank you kindly.', plus: 'Clever thing! You’ve a witch’s eye for kindness.' },
  grandparent:{ base: 'Oh, how thoughtful. Thank you, dear.', plus: 'Oh, you sweet thing! Isn’t that just perfect.' },
  collector:  { base: 'A fine find! You’ve made my afternoon.', plus: 'Remarkable taste! Naturally, I’ll take both.' },
  courier:    { base: 'Perfect! You’re a lifesaver.', plus: 'Aha! You’ve got the gift. I’ll think of you on the road!' }
};
const BARGAIN_YES = ['Go on then — for luck!', 'You silver-tongued shopkeeper!', 'Ha! Worth it for the cheek.'];
const BARGAIN_NO = ['Oh, I’m watching my coppers. Even so — I’ll take it!', 'A valiant try! Happily, the fair price still suits me.', 'Ha! You drive a hard bargain. I’ll pay the honest price.'];
const THANKS_IDLE = ['Take your time — I’m in no hurry.', 'No rush at all. It’s lovely and warm in here.', 'What a cozy little shop. I’m happy to browse a moment.'];

const UPGRADE_ORDER = UPGRADES.map(u => u.id);
const DAY_WHISPERS = {
  warm: 'warm things', comfort: 'little comforts', sweet: 'sweet treats', practical: 'sensible things', travels: 'travel things', luck: 'a bit of luck', brave: 'brave hearts', wonder: 'something wondrous', spark: 'bright sparks', soothing: 'soothing things'
};

function dayTitle(n) {
  if (n === 1) return 'First Light';
  const i = (n - 2) % (DAY_TITLES.length - 1) + 1;
  return DAY_TITLES[i];
}
function featuredForDay(n) {
  return FEATURED_PAIRS[(n - 1) % FEATURED_PAIRS.length];
}
function itemHasTag(id, tag) { return ITEMS[id].tags.includes(tag); }
function isCategoryUnlocked(state, cat) {
  const offer = CATEGORIES[cat].offer;
  return !offer || !!state.upgrades[offer];
}
function isItemUnlocked(state, id) {
  return isCategoryUnlocked(state, ITEMS[id].cat);
}
function itemsInCategory(cat) { return ITEM_ORDER.filter(id => ITEMS[id].cat === cat); }
