// DIFFERENCE DISTRICT — content tables.
// 40 districts x 40 seeded boards = 1,600 boards. 24 tricks, 16 modes,
// 96 achievements, 6 backdrop biomes and 6 skies (weather / time of day).
// Every number on the title screen is counted from these tables at runtime.

export const BOARDS_PER_DISTRICT = 40;

const D = (name, tag, sky, ground, ink, props, glyphs, sign) =>
  ({ name, tag, sky, ground, ink, props, glyphs, sign });

export const DISTRICTS = [
  D("Neon Harbor", "boats, buoys and wet neon", ["#0b2a4a", "#14608a"], "#0e3d3a", "#eaf6ff",
    ["boat", "buoy", "lamp", "crate", "gull", "wave", "anchor", "barrel"], "⚓✦●▲◆", "HARBOR"),
  D("Paper Kyoto", "lanterns over a quiet lane", ["#f7d9c4", "#f2a7a0"], "#7a4a3a", "#3a2430",
    ["lantern", "torii", "tree", "cat", "umbrella", "sign", "flower", "stone"], "✿☾✦●", "LANE 9"),
  D("Cactus Junction", "a desert stop that never closes", ["#ffd98a", "#ff9e6e"], "#b5653a", "#40260f",
    ["cactus", "sign", "barrel", "rock", "sun", "wagon", "skull", "bird"], "☀✦▲●", "ROUTE 66"),
  D("Clockwork Arcade", "gears, prizes and brass bells", ["#2b1d4e", "#5a2d82"], "#241640", "#ffe9b8",
    ["gear", "bell", "ticket", "balloon", "star", "key", "lamp", "prize"], "★⚙✦●", "ARCADE"),
  D("Mushroom Hollow", "glowcaps and sleepy frogs", ["#123524", "#2c6e4f"], "#173d28", "#e6ffd9",
    ["mushroom", "frog", "tree", "firefly", "stone", "flower", "snail", "log"], "✿✦●☾", "HOLLOW"),
  D("Rooftop Cats", "chimneys, antennas and nine lives", ["#f4b183", "#c96f8e"], "#5b3a52", "#fff3e0",
    ["cat", "chimney", "antenna", "moon", "bird", "plant", "sign", "window"], "☾★✦●", "ROOFS"),
  D("Polar Post Office", "letters that arrive by penguin", ["#bfe3f2", "#7fb6d9"], "#eef7fb", "#173a52",
    ["penguin", "letter", "igloo", "flag", "lamp", "sled", "star", "crate"], "✉★✦●", "POST"),
  D("Bakery Row", "croissants at dawn, always", ["#ffe8c9", "#f7b267"], "#8a5a3b", "#402a18",
    ["bread", "cup", "sign", "flower", "bicycle", "lamp", "cake", "window"], "✿●✦▲", "BAKERY"),
  D("Deep Reef", "a reef that rearranges itself", ["#063a5e", "#0e7c86"], "#0a4d5c", "#dffcff",
    ["fish", "coral", "shell", "bubble", "star", "turtle", "weed", "pearl"], "✦●☾◆", "REEF"),
  D("Circus Backlot", "tents, hoops and runaway balloons", ["#3d2c6e", "#b23a6e"], "#33224f", "#fff0d6",
    ["tent", "balloon", "hoop", "star", "flag", "drum", "lamp", "ticket"], "★✦●▲", "CIRCUS"),
  D("Alpine Cable Cars", "red cabins over white silence", ["#cfe8f7", "#8fc1e3"], "#e8f2f8", "#1d3a52",
    ["cabin", "pine", "peak", "flag", "lamp", "skier", "sign", "cloud"], "▲✦●☾", "ALPINE"),
  D("Night Market", "steam, lanterns and bargaining", ["#2a1a3e", "#7a2d5e"], "#3a2140", "#ffe6c9",
    ["lantern", "stall", "bowl", "sign", "umbrella", "fruit", "lamp", "cat"], "✿✦●★", "MARKET"),
  D("Robot Repair Bay", "spare arms and honest sparks", ["#1c2b3a", "#33566e"], "#22303c", "#d9f2ff",
    ["robot", "gear", "wrench", "battery", "lamp", "crate", "sign", "bolt"], "⚙⚡✦●", "REPAIR"),
  D("Vineyard Steps", "terraces the sun climbs daily", ["#f9e2ae", "#e8a87c"], "#6e7f3a", "#3a3418",
    ["vine", "barrel", "sun", "house", "bird", "sign", "flower", "stone"], "☀✿✦●", "VINES"),
  D("Library of Stairs", "every staircase leads to a shelf", ["#3a2c4e", "#6e4a7a"], "#2e2440", "#f2e6ff",
    ["book", "lamp", "stair", "key", "owl", "candle", "sign", "globe"], "✦☾●◆", "STACKS"),
  D("Sahara Caravan", "bells you hear before you see", ["#ffe3a3", "#f0a868"], "#c98a4b", "#4a2f14",
    ["camel", "tent", "sun", "palm", "jar", "flag", "star", "rock"], "☀✦▲●", "CARAVAN"),
  D("Rainy Tram Stop", "puddles holding the whole street", ["#5e7a8a", "#93b2c2"], "#46586a", "#eef6fa",
    ["tram", "umbrella", "lamp", "sign", "puddle", "cat", "window", "bird"], "☂✦●☾", "TRAM 4"),
  D("Firefly Orchard", "apples and slow green stars", ["#1d3a2a", "#3a6e4a"], "#24402e", "#eaffd9",
    ["tree", "apple", "firefly", "ladder", "basket", "moon", "flower", "bird"], "✿✦☾●", "ORCHARD"),
  D("Spaceport Diner", "coffee at zero gravity", ["#141c3e", "#3a2d6e"], "#1e2547", "#e6ecff",
    ["rocket", "planet", "cup", "star", "sign", "robot", "window", "moon"], "★☾✦●", "DINER"),
  D("Bamboo Tea Garden", "steam curling through green shade", ["#d9ecc9", "#93c47d"], "#4a6e3f", "#24381e",
    ["bamboo", "cup", "stone", "lantern", "frog", "flower", "bridge", "bird"], "✿✦●☾", "TEA"),
  D("Pirate Laundromat", "sails washed, treasure folded", ["#8ad0d9", "#3a8ab0"], "#2c6e7a", "#f2feff",
    ["sail", "barrel", "anchor", "gull", "sign", "chest", "rope", "flag"], "⚓✦●▲", "WASH"),
  D("Autumn Bookshop", "leaves between the pages", ["#f7d3a3", "#d98a5e"], "#7a4a2e", "#40260f",
    ["book", "leaf", "lamp", "cat", "sign", "bicycle", "window", "cup"], "✿✦●◆", "BOOKS"),
  D("Crystal Cavern", "the cave hums in violet", ["#24143e", "#4a2d7a"], "#2c1c4a", "#f0e6ff",
    ["crystal", "bat", "lamp", "stone", "mushroom", "star", "pool", "sign"], "◆✦☾●", "CAVERN"),
  D("Harvest Fair", "prize pumpkins and ferris light", ["#f9c784", "#e07a5f"], "#7a5a2e", "#3d2c10",
    ["pumpkin", "wheel", "tent", "flag", "apple", "sign", "lamp", "bird"], "★✿✦●", "FAIR"),
  D("Subway Mural Wall", "a tunnel that paints back", ["#2e3440", "#4c566a"], "#232830", "#eceff4",
    ["train", "sign", "star", "lamp", "cat", "window", "arrow", "ticket"], "➜✦●★", "LINE 2"),
  D("Honey Apiary", "golden hours, busy wings", ["#fff0b8", "#f7c948"], "#8a6d2e", "#40340d",
    ["hive", "bee", "flower", "jar", "tree", "sun", "sign", "basket"], "✿☀✦●", "HONEY"),
  D("Lantern Ferry Dock", "the last ferry carries paper moons", ["#123a5e", "#2a7a9e"], "#14424a", "#eafcff",
    ["boat", "lantern", "buoy", "gull", "crate", "wave", "anchor", "barrel", "flag", "moon"], "⚓☾✦●", "FERRY"),
  D("Windmill Meadows", "four sails turning over clover", ["#bfe8f7", "#7ec8a9"], "#5a8a4a", "#1e3a24",
    ["windmill", "tree", "flower", "bee", "sun", "house", "bird", "basket", "cloud", "sign"], "✿☀✦●", "MEADOW"),
  D("Volcano Observatory", "watching the mountain breathe", ["#3a1a2e", "#a03a3a"], "#4a2a24", "#ffe6d9",
    ["peak", "telescope", "star", "crystal", "rock", "lamp", "flag", "moon", "book", "sign"], "▲★✦●", "VOLCANO"),
  D("Sandcastle Shore", "towers the tide negotiates with", ["#aee3f5", "#f7d9a0"], "#e8c98a", "#3a2c14",
    ["shell", "crab", "umbrella", "wave", "sun", "flag", "boat", "star", "pearl", "jar"], "☀✦●◆", "SHORE"),
  D("Greenhouse Arcade", "glass roofs, jungle rules", ["#d9f2c9", "#6eb87a"], "#3a6e3f", "#17301c",
    ["plant", "flower", "butterfly", "bee", "tree", "lamp", "jar", "frog", "sign", "sun"], "✿☀✦●", "GLASSHOUSE"),
  D("Ice Rink Carnival", "skates, cocoa and string lights", ["#cfe0f7", "#8ab0e3"], "#eaf2fb", "#1d2c52",
    ["skier", "snowman", "flag", "lamp", "pine", "star", "tent", "cup", "bell", "moon"], "★☾✦●", "RINK"),
  D("Canyon Train Yard", "red rock, iron timetable", ["#f7c98a", "#d9764a"], "#9e5638", "#3d1e0f",
    ["train", "cactus", "sign", "barrel", "sun", "rock", "flag", "crate", "bird", "wheel"], "☀▲✦●", "CANYON"),
  D("Floating Garden Isles", "bridges between small green skies", ["#b8e0f7", "#7ab8e3"], "#4a8a5e", "#173a2c",
    ["cloud", "tree", "flower", "balloon", "bird", "bridge", "lantern", "star", "waterfall", "house"], "✿★✦☾", "ISLES"),
  D("Clocktower Square", "every hour strikes twice here", ["#f2d9b8", "#c98a6e"], "#6e4a3a", "#33200f",
    ["tower", "bell", "gear", "lamp", "sign", "cat", "bicycle", "window", "flag", "moon"], "⚙☾✦●", "SQUARE"),
  D("Coral Lighthouse", "a striped keeper of shallow water", ["#8ad9e8", "#2a8ab0"], "#1e6e7a", "#f2feff",
    ["lighthouse", "wave", "fish", "shell", "gull", "boat", "star", "coral", "lamp", "flag"], "⚓★✦●", "LIGHTHOUSE"),
  D("Autumn Maze Gardens", "hedges that rearrange at dusk", ["#f7d3a3", "#b85e3a"], "#5e6e2e", "#2e240f",
    ["tree", "leaf", "hedge", "sign", "pumpkin", "lantern", "cat", "stone", "flower", "owl"], "✿☾✦●", "MAZE"),
  D("Neon Noodle Alley", "steam, slurp, repeat", ["#24143e", "#8a2d6e"], "#2c1c3a", "#ffe6f2",
    ["sign", "bowl", "lantern", "cat", "umbrella", "bicycle", "lamp", "steam", "window", "star"], "★✿✦●", "NOODLES"),
  D("Aurora Observatory", "green curtains over the snowfield", ["#0e2a3e", "#1e6e5e"], "#e8f4f8", "#eafff2",
    ["telescope", "star", "moon", "pine", "igloo", "lamp", "flag", "crystal", "owl", "cabin"], "★☾✦◆", "AURORA"),
  D("Final District: Mirror City", "every window disagrees politely", ["#1a1a2e", "#533483"], "#16162a", "#f5f0ff",
    ["tower", "window", "moon", "star", "sign", "lamp", "cat", "bridge", "crystal", "owl"], "☾★✦◆", "MIRROR"),
];

// Six backdrop biomes: the place behind the props changes with the district,
// so a harbor board never looks like a desert board wearing a new sign.
// Assigned in district order; the atlas strip colours districts by biome.
export const BIOMES = [
  { id: "city", name: "City rooftops", color: "#ff70a6" },
  { id: "harbor", name: "Harbor water", color: "#70d6ff" },
  { id: "forest", name: "Forest clearing", color: "#06d6a0" },
  { id: "desert", name: "Desert dunes", color: "#ffb703" },
  { id: "snow", name: "Snowfield", color: "#caf0f8" },
  { id: "cavern", name: "Cavern & space", color: "#c77dff" },
];
const BIOME_OF = [
  "harbor", "city", "desert", "city", "forest", "city", "snow", "city",
  "harbor", "city", "snow", "city", "city", "forest", "city", "desert",
  "city", "forest", "cavern", "forest", "harbor", "city", "cavern", "forest",
  "cavern", "forest", "harbor", "forest", "desert", "harbor", "forest", "snow",
  "desert", "forest", "city", "harbor", "forest", "city", "snow", "city",
];
DISTRICTS.forEach((d, i) => { d.biome = BIOME_OF[i % BIOME_OF.length]; });

// Six skies: every board is played under one, painted identically on both
// pictures (rain and snow are seeded, never a hidden difference).
export const CONDITIONS = [
  { id: "dawn", name: "Dawn", icon: "◐" },
  { id: "noon", name: "Noon", icon: "☀" },
  { id: "dusk", name: "Dusk", icon: "◑" },
  { id: "starlight", name: "Starlight", icon: "★" },
  { id: "rain", name: "Rain", icon: "☂" },
  { id: "snowfall", name: "Snowfall", icon: "❄" },
];

export const PALETTES = [
  ["#e63946", "#f1fa8c", "#2a9d8f", "#f4a261", "#90e0ef", "#e9c46a"],
  ["#ff70a6", "#ffd670", "#70d6ff", "#e9ff70", "#ff9770", "#c77dff"],
  ["#06d6a0", "#ffd166", "#ef476f", "#118ab2", "#f8f9fa", "#9b5de5"],
  ["#f15bb5", "#fee440", "#00bbf9", "#00f5d4", "#9b5de5", "#ff8fa3"],
  ["#e76f51", "#2a9d8f", "#e9c46a", "#264653", "#f4a261", "#a8dadc"],
  ["#ffbe0b", "#fb5607", "#ff006e", "#8338ec", "#3a86ff", "#06d6a0"],
];

export const TRICKS = [
  { id: "recolor", name: "Recolor", hint: "same shape, wrong coat" },
  { id: "vanish", name: "Vanish", hint: "something left the scene" },
  { id: "arrive", name: "Arrive", hint: "something new moved in" },
  { id: "resize", name: "Resize", hint: "grew or shrank overnight" },
  { id: "nudge", name: "Nudge", hint: "shifted a few steps sideways" },
  { id: "flip", name: "Flip", hint: "mirrored left to right" },
  { id: "tilt", name: "Tilt", hint: "leaning where it stood straight" },
  { id: "relabel", name: "Relabel", hint: "the glyph on it changed" },
  { id: "twin", name: "Twin", hint: "one became two" },
  { id: "shadow", name: "Shadow", hint: "its shadow came or went" },
  { id: "stripes", name: "Stripes", hint: "stripes appeared or vanished" },
  { id: "ghost", name: "Ghost", hint: "turned half transparent" },
  { id: "swap", name: "Swap", hint: "two neighbours traded colors" },
  { id: "glow", name: "Glow", hint: "started shining on its own" },
  { id: "outline", name: "Outline", hint: "lost or gained its ink edge" },
  { id: "hop", name: "Hop", hint: "jumped up or sank down" },
  { id: "spin", name: "Spin", hint: "turned upside down" },
  { id: "crown", name: "Crown", hint: "gained or lost a little crown star" },
  { id: "ribbon", name: "Ribbon", hint: "a bow appeared or slipped away" },
  { id: "polka", name: "Polka", hint: "spots bloomed or faded" },
  { id: "orbit", name: "Orbit", hint: "a ring started circling it" },
  { id: "squish", name: "Squish", hint: "flattened like a stepped-on cake" },
  { id: "sparkle", name: "Sparkle", hint: "it began to glitter" },
  { id: "halftone", name: "Halftone", hint: "half of it changed shade" },
];

export const MODES = [
  { id: "tour", name: "District Tour", icon: "◆", diffs: 7, seconds: 0, hints: 3, lives: 0, blurb: "the classic walk, no clock" },
  { id: "blitz", name: "90-Second Blitz", icon: "»", diffs: 8, seconds: 90, hints: 1, lives: 0, blurb: "beat the bell" },
  { id: "zen", name: "Zen Garden", icon: "✿", diffs: 5, seconds: 0, hints: 9, lives: 0, blurb: "slow eyes, soft light" },
  { id: "survival", name: "Three Strikes", icon: "♥", diffs: 9, seconds: 0, hints: 0, lives: 3, blurb: "three wrong taps end it" },
  { id: "endless", name: "Endless Street", icon: "∞", diffs: 7, seconds: 0, hints: 2, lives: 0, blurb: "board after board, harder" },
  { id: "daily", name: "Daily Board", icon: "☀", diffs: 8, seconds: 180, hints: 2, lives: 0, blurb: "one seed for everyone today" },
  { id: "versus", name: "Pass & Play Duel", icon: "VS", diffs: 10, seconds: 0, hints: 0, lives: 0, blurb: "two players alternate finds" },
  { id: "chain", name: "Challenge Chain", icon: "➜", diffs: 6, seconds: 120, hints: 1, lives: 0, blurb: "clear boards to extend time" },
  { id: "micro", name: "Micro Differences", icon: "◎", diffs: 10, seconds: 0, hints: 2, lives: 0, blurb: "tiny changes, dense scenes" },
  { id: "giant", name: "Giant Props", icon: "▲", diffs: 6, seconds: 0, hints: 2, lives: 0, blurb: "few props, huge and sneaky" },
  { id: "nohint", name: "No-Hint Honor", icon: "★", diffs: 8, seconds: 240, hints: 0, lives: 0, blurb: "pure eyes, double stars" },
  { id: "marathon", name: "40-District Marathon", icon: "♞", diffs: 7, seconds: 0, hints: 2, lives: 0, blurb: "one board in every district" },
  { id: "expert", name: "Expert Fifteen", icon: "♛", diffs: 15, seconds: 300, hints: 1, lives: 0, blurb: "fifteen differences, five minutes" },
  { id: "junior", name: "Junior Hunt", icon: "☺", diffs: 4, seconds: 0, hints: 5, lives: 0, blurb: "giant props, gentle count" },
  { id: "storm", name: "Storm Watch", icon: "☂", diffs: 9, seconds: 150, hints: 1, lives: 0, blurb: "every board in rain or snow" },
  { id: "atlas", name: "Grand Atlas", icon: "✦", diffs: 8, seconds: 0, hints: 2, lives: 0, blurb: "walk all 40 districts in order" },
];

// 16 families x 6 tiers = 96 achievements, all checked against the save file.
const FAMILIES = [
  ["found", "Difference Hunter", "find {n} differences in total", [10, 50, 150, 400, 1000, 2500]],
  ["boards", "Board Walker", "clear {n} boards", [1, 5, 15, 40, 100, 250]],
  ["perfect", "Clean Hands", "clear {n} boards with no wrong tap", [1, 3, 10, 25, 60, 150]],
  ["fast", "Bell Beater", "clear {n} timed boards", [1, 3, 10, 25, 60, 120]],
  ["streak", "Hot Streak", "reach a find streak of {n}", [3, 5, 7, 9, 12, 15]],
  ["districts", "District Native", "clear boards in {n} different districts", [1, 5, 12, 22, 32, 40]],
  ["stars", "Star Collector", "earn {n} stars", [3, 15, 45, 120, 300, 750]],
  ["hints", "Hint Economist", "clear {n} boards without a hint", [1, 5, 15, 40, 100, 200]],
  ["versus", "Duelist", "finish {n} pass-and-play duels", [1, 3, 8, 20, 50, 100]],
  ["daily", "Daily Regular", "clear {n} daily boards", [1, 3, 7, 14, 30, 60]],
  ["score", "Score Baron", "reach {n} lifetime score", [1000, 5000, 15000, 40000, 100000, 250000]],
  ["tricks", "Trick Scholar", "spot {n} different trick types", [3, 7, 12, 17, 21, 24]],
  ["modes", "Mode Explorer", "clear boards in {n} different modes", [1, 3, 6, 10, 13, 16]],
  ["weather", "Weather Watcher", "clear boards under {n} different skies", [1, 2, 3, 4, 5, 6]],
  ["grand", "Grand Hunt", "clear {n} boards with 12+ differences", [1, 3, 8, 20, 50, 100]],
  ["atlas", "Atlas Walker", "clear {n} marathon or atlas boards", [1, 5, 15, 40, 80, 160]],
];
const TIER_NAMES = ["I", "II", "III", "IV", "V", "VI"];

export const ACHIEVEMENTS = FAMILIES.flatMap(([stat, title, text, tiers]) =>
  tiers.map((n, i) => ({
    id: `${stat}-${i + 1}`, stat, need: n,
    name: `${title} ${TIER_NAMES[i]}`,
    text: text.replace("{n}", n.toLocaleString("en-US")),
  })));

export const TOTAL_BOARDS = DISTRICTS.length * BOARDS_PER_DISTRICT;
export const TITLE = `DIFFERENCE DISTRICT — ${DISTRICTS.length} districts · ${TOTAL_BOARDS.toLocaleString("en-US")} boards · ${TRICKS.length} tricks · ${MODES.length} modes · ${ACHIEVEMENTS.length} achievements`;
