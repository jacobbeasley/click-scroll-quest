/**
 * Click & Scroll Quest — 7 Hands-On Computer Basics Worlds (Ages 4-9)
 */

function makeQuips(name, extra) {
  return [
    ...extra,
    "I like hamburgers! Can you click the right button before I catch you?!",
    `Beep boop! ${name} scrambled your computer screen!`,
    "Hehehe! My mouse cursor is made of cheese!",
    "Wait up! Did you forget how to scroll down?!",
    "Hold still! I'm going to add extra ZZZs to your typing box!",
    "Quick! Use your awesome computer skills to escape!",
    "Bet you can't drag and drop faster than my waddling paws!"
  ];
}

function makeDefeatQuips(name) {
  return [
    `Aww man! You're a total computer wizard—way too fast for ${name}!`,
    "Hmph! My pop-ups didn't even slow you down!",
    "No fair! You clicked, scrolled, and typed like a pro!",
    `Whoa! ${name} needs a computer lesson from YOU!`
  ];
}

function shuffle(arr) {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const _bags = new Map();
const _lastKey = new Map();
function drawUnique(bagName, pool, keyFn = (x) => JSON.stringify(x)) {
  let bag = _bags.get(bagName);
  if (!bag || bag.length === 0) {
    bag = shuffle([...pool]);
    const prev = _lastKey.get(bagName);
    if (bag.length > 1 && keyFn(bag[bag.length - 1]) === prev) {
      [bag[0], bag[bag.length - 1]] = [bag[bag.length - 1], bag[0]];
    }
    _bags.set(bagName, bag);
  }
  const item = bag.pop();
  _lastKey.set(bagName, keyFn(item));
  return item;
}

const CLICK_TARGETS = [
  { label: "⭐ Gold Star", color: "#f59e0b" },
  { label: "🍔 Burger Button", color: "#10b981" },
  { label: "🚀 Rocket Launch", color: "#3b82f6" },
  { label: "🎈 Red Balloon", color: "#ef4444" },
  { label: "🍕 Pizza Party", color: "#f97316" },
  { label: "🌈 Rainbow Door", color: "#8b5cf6" },
  { label: "🐢 Turbo Turtle", color: "#14b8a6" },
  { label: "🎸 Music Note", color: "#ec4899" },
  { label: "🦋 Blue Butterfly", color: "#0ea5e9" },
  { label: "🍪 Cookie Jar", color: "#d97706" },
  { label: "👑 Royal Crown", color: "#eab308" },
  { label: "🦖 Dino Dash", color: "#22c55e" }
];

const DBLCLICK_FOLDERS = [
  "📁 Secret Map", "📁 Burger Recipe", "📁 Escape Key", "📁 Space Blueprint",
  "📁 Puppy Photos", "📁 Magic Spells", "📁 Treasure Clues", "📁 Cartoon Music",
  "📁 Dino Stickers", "📁 Superhero Plans"
];

const RIGHTCLICK_ITEMS = [
  { item: "🧰 Mystery Chest", silly: "🍌 Feed Banana", correct: "✨ Open Chest" },
  { item: "🎁 Surprise Gift", silly: "🧦 Hide Socks", correct: "🎀 Unwrap Gift" },
  { item: "📦 Magic Parcel", silly: "🐸 Tickle Frog", correct: "📬 Open Parcel" },
  { item: "🏺 Genie Lamp", silly: "🧀 Add Cheese", correct: "✨ Rub Lamp" },
  { item: "🎒 Hero Pack", silly: "🦆 Pet Duck", correct: "🔑 Unzip Pack" },
  { item: "📬 Secret Mailbox", silly: "🍕 Mail Pizza", correct: "✉️ Check Mail" }
];

const DRAG_PAIRS = [
  { item: "🔑", itemLabel: "Golden Key", zone: "🔒", zoneLabel: "Treasure Lock" },
  { item: "🍔", itemLabel: "Cheeseburger", zone: "🍽️", zoneLabel: "Dinner Plate" },
  { item: "🦴", itemLabel: "Puppy Bone", zone: "🐶", zoneLabel: "Happy Puppy" },
  { item: "✉️", itemLabel: "Secret Letter", zone: "📬", zoneLabel: "Mailbox" },
  { item: "📚", itemLabel: "Story Book", zone: "🎒", zoneLabel: "Backpack" },
  { item: "🌰", itemLabel: "Crunchy Acorn", zone: "🐿️", zoneLabel: "Squirrel" },
  { item: "🍕", itemLabel: "Pizza Slice", zone: "📦", zoneLabel: "Pizza Box" },
  { item: "🚀", itemLabel: "Mini Rocket", zone: "🌙", zoneLabel: "Glowing Moon" },
  { item: "🐟", itemLabel: "Fresh Fish", zone: "🐧", zoneLabel: "Penguin" },
  { item: "🌱", itemLabel: "Little Sprout", zone: "🪴", zoneLabel: "Flower Pot" },
  { item: "🎟️", itemLabel: "Gold Ticket", zone: "🚂", zoneLabel: "Express Train" },
  { item: "👑", itemLabel: "Shiny Crown", zone: "🏰", zoneLabel: "Royal Castle" }
];

const BACKSPACE_FIXES = [
  { broken: "burgerZZZ", clean: "burger" },
  { broken: "pizzaQQQ", clean: "pizza" },
  { broken: "happyXXX", clean: "happy" },
  { broken: "cat123", clean: "cat" },
  { broken: "dog999", clean: "dog" },
  { broken: "star###", clean: "star" },
  { broken: "rocket!!", clean: "rocket" },
  { broken: "cookie00", clean: "cookie" },
  { broken: "puppyVVV", clean: "puppy" },
  { broken: "appleKKK", clean: "apple" },
  { broken: "tiger888", clean: "tiger" },
  { broken: "cloudJJJ", clean: "cloud" },
  { broken: "music777", clean: "music" },
  { broken: "robotWWW", clean: "robot" },
  { broken: "magic555", clean: "magic" },
  { broken: "sunnyBBB", clean: "sunny" },
  { broken: "trainPPP", clean: "train" },
  { broken: "candyMMM", clean: "candy" }
];

const TYPE_PHRASES = [
  "red dog", "big cat", "go fast", "fun day", "hot sun", "blue sky",
  "run now", "top hat", "cold ice", "pink pig", "green frog", "gold star",
  "fast car", "tall tree", "soft bed", "sweet cake", "loud drum", "tiny bug",
  "cool kid", "jump high", "good job", "best pal", "warm soup", "wild lion"
];

const SCROLL_THEMES = [
  { title: "📜 Welcome to Scroll Mountain!", line1: "🐻 Fun fact: Bears really love hamburgers and honey!", link: "✨ CLICK THIS ESCAPE LINK →" },
  { title: "🌊 Deep Sea Scroll Trench!", line1: "🐙 Fun fact: Octopuses have THREE hearts!", link: "🐚 OPEN THE SUBMARINE HATCH →" },
  { title: "🚀 Rocket Launch Checklist!", line1: "🪐 Fun fact: Saturn's rings are made of sparkling ice!", link: "⭐ BLAST OFF TO SAFETY →" },
  { title: "🦕 Dinosaur Valley Log!", line1: "🦖 Fun fact: Some dinosaurs had colorful feathers!", link: "🌴 CROSS THE JUNGLE BRIDGE →" },
  { title: "🍕 Secret Pizza Menu!", line1: "🧀 Fun fact: Melting cheese stretches super far!", link: "🎉 GRAB THE GOLDEN SLICE →" },
  { title: "🏰 Castle Tower Stairs!", line1: "🐉 Fun fact: Friendly dragons love bedtime stories!", link: "🔑 UNLOCK THE CASTLE GATE →" }
];

const CHECKBOX_TASKS = [
  { label: "I am a Hero!", btn: "Continue ▶" },
  { label: "Pack my Backpack!", btn: "Ready to Go ▶" },
  { label: "Buckle Seatbelt!", btn: "Launch ▶" },
  { label: "Turn on Flashlight!", btn: "Enter Cave ▶" },
  { label: "Put on Running Shoes!", btn: "Dash Away ▶" },
  { label: "I love Adventures!", btn: "Unlock Door ▶" }
];

const DROPDOWN_SETS = [
  { placeholder: "-- Pick a Snack --", options: [{ v: "Apple", l: "🍎 Apple" }, { v: "Pizza", l: "🍕 Pizza" }, { v: "Ice Cream", l: "🍦 Ice Cream" }, { v: "Taco", l: "🌮 Taco" }] },
  { placeholder: "-- Pick a Pet --", options: [{ v: "Puppy", l: "🐶 Puppy" }, { v: "Kitten", l: "🐱 Kitten" }, { v: "Turtle", l: "🐢 Turtle" }, { v: "Bunny", l: "🐰 Bunny" }] },
  { placeholder: "-- Pick a Ride --", options: [{ v: "Rocket", l: "🚀 Rocket" }, { v: "Train", l: "🚂 Train" }, { v: "Bike", l: "🚲 Bike" }, { v: "Sailboat", l: "⛵ Sailboat" }] }
];

const POPUP_ADS = [
  { title: "🔔 Silly Pop-Up Ad", ad: "🍌 CLICK FOR 1000 BANANAS!" },
  { title: "📢 Wacky Alert!", ad: "🧦 FREE GIANT SQUEAKY SOCKS!" },
  { title: "🎪 Trick Window!", ad: "🦆 ADOPT 500 RUBBER DUCKS!" },
  { title: "⚡ Spam-O-Matic!", ad: "🧀 WIN A CHEESE HELICOPTER!" },
  { title: "🎈 Distraction Box!", ad: "🦖 TEACH A T-REX TO ROLLERSKATE!" },
  { title: "🚨 Goofy Pop-Up!", ad: "🍕 INFINITE PICKLE PIZZA!" }
];

export function generateComputerTask(levelId) {
  const effective =
    levelId === "combo"
      ? drawUnique("combo_kind", ["click", "dblclick", "dragdrop", "scroll", "textbox", "browser"], (x) => x)
      : levelId;

  if (effective === "click") {
    const target = drawUnique("click", CLICK_TARGETS, (x) => x.label);
    const others = shuffle(CLICK_TARGETS.filter((t) => t.label !== target.label)).slice(0, 3);
    const allButtons = shuffle([target, ...others]);
    return {
      kind: "click",
      prompt: `Click the "${target.label}" button!`,
      spoken: `Click the ${target.label.replace(/^[^a-zA-Z]+/, "")} button!`,
      target,
      allButtons
    };
  }

  if (effective === "dblclick") {
    const useRight = Math.random() < 0.38;
    if (useRight) {
      const rc = drawUnique("rightclick", RIGHTCLICK_ITEMS, (x) => x.item);
      const cleanItem = rc.item.replace(/^[^a-zA-Z]+/, "");
      const cleanCorrect = rc.correct.replace(/^[^a-zA-Z]+/, "");
      return {
        kind: "rightclick",
        prompt: `Right-click (or tap 'Menu') on the ${cleanItem}, then click '${cleanCorrect}'!`,
        spoken: `Right click on the ${cleanItem} and choose ${cleanCorrect}!`,
        rcItem: rc.item,
        rcSilly: rc.silly,
        rcCorrect: rc.correct
      };
    }
    const name = drawUnique("dblclick", DBLCLICK_FOLDERS, (x) => x);
    return {
      kind: "dblclick",
      prompt: `Double-click "${name}" quickly to open it!`,
      spoken: `Double click ${name.replace(/^[^a-zA-Z]+/, "")} twice quickly!`,
      folderName: name
    };
  }

  if (effective === "dragdrop") {
    const p = drawUnique("dragdrop", DRAG_PAIRS, (x) => x.itemLabel);
    return {
      kind: "dragdrop",
      prompt: `Drag the ${p.itemLabel} onto the ${p.zoneLabel}!`,
      spoken: `Drag the ${p.itemLabel} onto the ${p.zoneLabel}!`,
      ...p
    };
  }

  if (effective === "scroll") {
    const st = drawUnique("scroll", SCROLL_THEMES, (x) => x.title);
    return {
      kind: "scroll",
      prompt: "Scroll all the way down the page and click the glowing Escape Link!",
      spoken: "Scroll down the page and click the glowing Escape Link at the bottom!",
      scrollTitle: st.title,
      scrollFact: st.line1,
      scrollLink: st.link
    };
  }

  if (effective === "textbox") {
    const useBackspace = Math.random() < 0.5;
    if (useBackspace) {
      const f = drawUnique("backspace", BACKSPACE_FIXES, (x) => x.clean);
      return {
        kind: "backspace",
        prompt: `Use BACKSPACE to fix "${f.broken}" into "${f.clean}", then press Enter!`,
        spoken: `Use the Backspace key to erase the extra letters so it says ${f.clean}, then press Enter!`,
        initialValue: f.broken,
        expected: f.clean
      };
    }
    const target = drawUnique("type_space", TYPE_PHRASES, (x) => x);
    return {
      kind: "type_space",
      prompt: `Type "${target}" (use SPACE between words!) and press Enter!`,
      spoken: `Type ${target} with a space between the words, then press Enter!`,
      initialValue: "",
      expected: target
    };
  }

  // Browser UI: checkbox, dropdown, or close popup
  const sub = drawUnique("browser_sub", ["checkbox", "dropdown", "popup"], (x) => x);
  if (sub === "checkbox") {
    const cb = drawUnique("checkbox", CHECKBOX_TASKS, (x) => x.label);
    return {
      kind: "checkbox",
      prompt: `Check the "${cb.label}" checkbox, then click ${cb.btn.replace(" ▶", "")}!`,
      spoken: `Check the box that says ${cb.label}, then click ${cb.btn.replace(" ▶", "")}!`,
      checkLabel: cb.label,
      checkBtn: cb.btn
    };
  }
  if (sub === "dropdown") {
    const set = drawUnique("dropdown_set", DROPDOWN_SETS, (x) => x.placeholder);
    const pick = drawUnique("dropdown_" + set.placeholder, set.options, (x) => x.v);
    return {
      kind: "dropdown",
      prompt: `Open the dropdown menu and pick "${pick.v}"!`,
      spoken: `Open the menu and choose ${pick.v}!`,
      expected: pick.v,
      placeholder: set.placeholder,
      options: set.options
    };
  }
  const pop = drawUnique("popup", POPUP_ADS, (x) => x.title);
  return {
    kind: "popup",
    prompt: 'Close the silly pop-up using the "✕" button (don\'t click the trick ad)!',
    spoken: "Close the silly pop up by clicking the X button in the corner!",
    popupTitle: pop.title,
    popupAd: pop.ad
  };
}

export const LEVELS = [
  {
    id: "click", index: 0, number: 1, name: "Pointer Park", subtitle: "Point & click buttons!", badge: "Single-Click",
    focus: "Pointing & Single-Clicking Buttons", mazeW: 13, mazeH: 9, monsterCount: 3, questionsNeeded: 4, paceSec: 36,
    bgm: "./assets/music/nursery.mp3", tileset: "./assets/tiles/nursery_tiles.png",
    palette: { floorA: "#fff6e8", floorB: "#fbead4", wallFill: "#89b7e5", wallTop: "#b8d9f8", wallStroke: "#3e6494", accent: "#f59e0b", badgeBg: "#fef3c7" },
    monsters: [{ id: "teddy", name: "Clicky Teddy", sprite: "./assets/sprites/monsters/sleepy-teddy.png", quips: makeQuips("Clicky Teddy", ["Click the shiny button before I boop you!", "Left click! One tap! You got this!", "Mouse pointer ready? GO!"]), defeatQuips: makeDefeatQuips("Clicky Teddy") }],
    boss: { id: "milk", name: "Button Milk Boss", sprite: "./assets/sprites/monsters/giant-milk-bottle.png", quips: makeQuips("Button Milk Boss", ["SPLASH! Click all my buttons fast!", "Point your arrow right at the target!", "Pointer Park Boss incoming!"]), defeatQuips: makeDefeatQuips("Button Milk Boss") }
  },
  {
    id: "dblclick", index: 1, number: 2, name: "Double-Click Diner", subtitle: "Double-click & right-click!", badge: "2× & Right-Click",
    focus: "Double-Click Folders & Right-Click Menus", mazeW: 15, mazeH: 11, monsterCount: 3, questionsNeeded: 4, paceSec: 38,
    bgm: "./assets/music/elementary.mp3", tileset: "./assets/tiles/elementary_tiles.png",
    palette: { floorA: "#f4f6fb", floorB: "#e5ecf7", wallFill: "#4d78b8", wallTop: "#75a1de", wallStroke: "#243b63", accent: "#3b82f6", badgeBg: "#dbeafe" },
    monsters: [{ id: "owl", name: "Double-Tap Owl", sprite: "./assets/sprites/monsters/pop-quiz-owl.png", quips: makeQuips("Double-Tap Owl", ["Click-click! Two fast clicks open a folder!", "Try right-clicking to peek at the secret menu!", "HOO-HOO! Double-Click Diner is open!"]), defeatQuips: makeDefeatQuips("Double-Tap Owl") }],
    boss: { id: "mimic", name: "Folder Mimic", sprite: "./assets/sprites/monsters/backpack-mimic.png", quips: makeQuips("Folder Mimic", ["ZIP! Open my secret folders before I catch you!", "Two fast clicks—click-click!", "Double-Click Boss battle!"]), defeatQuips: makeDefeatQuips("Folder Mimic") }
  },
  {
    id: "dragdrop", index: 2, number: 3, name: "Drag-and-Drop Docks", subtitle: "Grab, drag & drop!", badge: "Drag & Drop",
    focus: "Clicking, Holding, Dragging & Dropping", mazeW: 17, mazeH: 13, monsterCount: 4, questionsNeeded: 4, paceSec: 40,
    bgm: "./assets/music/elementary.mp3", tileset: "./assets/tiles/highschool_tiles.png",
    palette: { floorA: "#f3f4f6", floorB: "#e5e7eb", wallFill: "#4f6d9a", wallTop: "#7393c2", wallStroke: "#25344d", accent: "#10b981", badgeBg: "#d1fae5" },
    monsters: [{ id: "goblin", name: "Cargo Goblin", sprite: "./assets/sprites/monsters/printer-goblin.png", quips: makeQuips("Cargo Goblin", ["Hold down and drag the burger onto the plate!", "Don't drop the golden key in the water!", "Drag and drop to zoom ahead!"]), defeatQuips: makeDefeatQuips("Cargo Goblin") }],
    boss: { id: "dragon", name: "Dockside Dragon", sprite: "./assets/sprites/monsters/chubby-dragon.png", quips: makeQuips("Dockside Dragon", ["ROAR! Drag every treasure to its spot!", "Hold, slide, and let go!", "Drag-and-Drop Boss race!"]), defeatQuips: makeDefeatQuips("Dockside Dragon") }
  },
  {
    id: "scroll", index: 3, number: 4, name: "Scroll Mountain", subtitle: "Scroll down to find links!", badge: "Scrolling",
    focus: "Scrolling Webpages & Clicking Links", mazeW: 19, mazeH: 13, monsterCount: 4, questionsNeeded: 4, paceSec: 40,
    bgm: "./assets/music/nursery.mp3", tileset: "./assets/tiles/college_tiles.png",
    palette: { floorA: "#faf5eb", floorB: "#efe4d1", wallFill: "#8b5a3c", wallTop: "#b57c58", wallStroke: "#4a2c1a", accent: "#eab308", badgeBg: "#fef3c7" },
    monsters: [{ id: "imp", name: "Scroll-Wheel Imp", sprite: "./assets/sprites/monsters/espresso-imp.png", quips: makeQuips("Scroll-Wheel Imp", ["Spin that scroll wheel or swipe down!", "I hid the Escape Link at the bottom of the page!", "Scroll fast before I catch up!"]), defeatQuips: makeDefeatQuips("Scroll-Wheel Imp") }],
    boss: { id: "owl2", name: "Mountain Scroll Owl", sprite: "./assets/sprites/monsters/pop-quiz-owl.png", quips: makeQuips("Mountain Scroll Owl", ["Way down at the bottom is your Escape Link!", "Keep scrolling—don't stop halfway!", "Scroll Mountain Boss!"]), defeatQuips: makeDefeatQuips("Mountain Scroll Owl") }
  },
  {
    id: "textbox", index: 4, number: 5, name: "Text-Box Town", subtitle: "Type, Space, Backspace & Enter!", badge: "Space & Backspace",
    focus: "Typing Short Phrases, Spacebar, Backspace & Enter", mazeW: 21, mazeH: 15, monsterCount: 4, questionsNeeded: 4, paceSec: 45,
    bgm: "./assets/music/elementary.mp3", tileset: "./assets/tiles/workplace_tiles.png",
    palette: { floorA: "#eef2f6", floorB: "#dfe7ef", wallFill: "#5c6f82", wallTop: "#8399ae", wallStroke: "#2c3844", accent: "#0ea5e9", badgeBg: "#e0f2fe" },
    monsters: [{ id: "goblin2", name: "Typo Goblin", sprite: "./assets/sprites/monsters/printer-goblin.png", quips: makeQuips("Typo Goblin", ["Hehehe! I typed extra ZZZs—use Backspace to fix it!", "Don't forget the big SPACE bar between words!", "Type it clean and press ENTER!"]), defeatQuips: makeDefeatQuips("Typo Goblin") }],
    boss: { id: "count", name: "Count Backspace", sprite: "./assets/sprites/monsters/count-snackula.png", quips: makeQuips("Count Backspace", ["I vant to mess up your spelling! Ah ah ah!", "Use Backspace, Space, and Enter to defeat me!", "Text-Box Town Boss battle!"]), defeatQuips: makeDefeatQuips("Count Backspace") }
  },
  {
    id: "browser", index: 5, number: 6, name: "Button & Link Blvd", subtitle: "Checkboxes, menus & pop-ups!", badge: "Browser UI",
    focus: "Checkboxes, Dropdowns & Closing Pop-Ups", mazeW: 21, mazeH: 15, monsterCount: 4, questionsNeeded: 4, paceSec: 42,
    bgm: "./assets/music/boss.mp3", tileset: "./assets/tiles/dungeon_tiles.png",
    palette: { floorA: "#e6e2ec", floorB: "#d6d0e0", wallFill: "#5e5478", wallTop: "#7f73a1", wallStroke: "#2e2740", accent: "#f97316", badgeBg: "#ffedd5" },
    monsters: [{ id: "mimic2", name: "Pop-Up Mimic", sprite: "./assets/sprites/monsters/backpack-mimic.png", quips: makeQuips("Pop-Up Mimic", ["Click the tiny X to close my silly pop-up!", "Never click sneaky banana ads!", "Checkboxes and dropdowns—oh my!"]), defeatQuips: makeDefeatQuips("Pop-Up Mimic") }],
    boss: { id: "dragon2", name: "Browser Dragon", sprite: "./assets/sprites/monsters/chubby-dragon.png", quips: makeQuips("Browser Dragon", ["Master every button, checkbox, and menu!", "Close those pop-ups like a pro!", "Browser Boss challenge!"]), defeatQuips: makeDefeatQuips("Browser Dragon") }
  },
  {
    id: "combo", index: 6, number: 7, name: "Computer Wizard Castle", subtitle: "All computer skills combo!", badge: "All Skills!",
    focus: "Complete Computer Literacy Finale", mazeW: 23, mazeH: 17, monsterCount: 5, questionsNeeded: 5, paceSec: 48,
    bgm: "./assets/music/boss.mp3", tileset: "./assets/tiles/vampire_tiles.png",
    palette: { floorA: "#f2e7ee", floorB: "#e5d5df", wallFill: "#742a4a", wallTop: "#9b3d66", wallStroke: "#3b1124", accent: "#a855f7", badgeBg: "#f3e8ff" },
    monsters: [{ id: "imp2", name: "Glitch Imp", sprite: "./assets/sprites/monsters/espresso-imp.png", quips: makeQuips("Glitch Imp", ["Click, scroll, drag, AND type—all in one race!", "Only a true Computer Wizard can escape!", "System overload! Here I come!"]), defeatQuips: makeDefeatQuips("Glitch Imp") }],
    boss: { id: "count2", name: "Grand Glitch Count", sprite: "./assets/sprites/monsters/count-snackula.png", quips: makeQuips("Grand Glitch Count", ["Final Boss! Show me EVERY computer skill you learned!", "Click, drag, scroll, and Backspace to victory!", "Ultimate Computer Wizard test!"]), defeatQuips: makeDefeatQuips("Grand Glitch Count") }
  }
];

export function getLevel(id) {
  return LEVELS.find((l) => l.id === id) || LEVELS[0];
}
