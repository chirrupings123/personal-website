/* Everything about the projects and skills lives here. Edit this file to change the site's content. */
window.P = { store: { get(k, d) { try { const v = localStorage.getItem('pkm.' + k); return v == null ? d : JSON.parse(v); } catch { return d; } }, set(k, v) { try { localStorage.setItem('pkm.' + k, JSON.stringify(v)); } catch {} } } };

P.projects = [
  { id: 'spidershell', name: 'SpiderShell', kind: 'Unix shell, C++17',
    lead: 'A Unix shell written from scratch, because bash was right there and that felt too easy.',
    sum: 'It forks, execs and waits on raw POSIX calls, with no shell or line-editing libraries underneath.',
    feat: ['Chained pipelines and <, >, >> redirection', 'Background jobs, without the zombies', 'Persistent history with !! and !N', 'Tab completion and four Spider-Verse themes'],
    stack: ['C++17', 'POSIX', 'Make'], url: 'https://github.com/chirrupings123/SpiderShell', },
  { id: 'knights', name: 'Small Knights', kind: '2D action RPG, Unity',
    lead: 'Knights, dungeons, and a boss I playtested until I started sympathising with it.',
    sum: 'A 2D action RPG with melee combat, dungeons and boss fights. The colliders are suspicious but the vibes are immaculate.',
    feat: ['Melee combat and boss encounters', 'Dungeon exploration', 'Art made in Blender and Procreate'],
    stack: ['Unity', 'C#', 'Blender', 'Procreate'], },
  { id: 'spidersense', name: 'SpiderSense', kind: 'Hand tracking, Python',
    lead: 'Your hand is the mouse now. Regular cursors are for civilians.',
    sum: 'Tracks 21 points on your hand through a webcam. Point to move, pinch to click, thumbs-up to launch an app.',
    feat: ['Real-time tracking of 21 hand landmarks', 'Pinch to click, two fingers to scroll', 'Tracking zone that calibrates to your reach', 'A targeting HUD, for morale'],
    stack: ['Python', 'OpenCV', 'MediaPipe', 'PyAutoGUI'], url: 'https://github.com/chirrupings123/SpiderSense', },
  { id: 'spiderscript', name: 'SpiderScript', kind: 'Scripting language, C',
    lead: 'A scripting language in C. So far it knows one word, and the word is sling.',
    sum: 'An embeddable language built from the first character up. The lexer works. The parser and bytecode VM come next.',
    feat: ['Hand-written lexer with line tracking', 'Strings, comments and the sling keyword', 'Stops at the first thing it does not know', 'Next: recursive-descent parser, then a stack VM'],
    stack: ['C', 'Make'], url: 'https://github.com/chirrupings123/SpiderScript', },
  { id: 'pokerbot', name: 'Poker Bot', kind: 'Discord bot, Python', poker: true,
    lead: "No-limit Texas Hold'em inside Discord. Bluff responsibly.",
    sum: 'Full tables with side pots and all-ins. Chips live in PostgreSQL, so your losses survive a restart.',
    feat: ['Full hands, from pre-flop to showdown', 'Side pots, split pots and all-ins', 'Stats, leaderboards and a rebuy cooldown', 'Ships with Docker Compose'],
    stack: ['Python', 'Discord API', 'PostgreSQL', 'Docker'], url: 'https://github.com/chirrupings123/discord_poker_bot',
    note: 'The table on this page is a small two-player version with play chips.', },
  { id: 'felicity', name: 'Felicity', kind: 'Festival identity',
    lead: "Identity, posters and merch for IIIT Hyderabad's annual cultural fest.",
    sum: 'Designed under the kind of deadline pressure that rearranges your personality permanently.',
    feat: ['Visual identity', 'Event posters', 'Merch graphics'],
    stack: ['Procreate'],
    note: 'The artwork itself is shown on request.', },
];

/* [skill, ...ids of projects it shipped in] */
P.skills = {
  'Code': [['C', 'spiderscript'], ['C++', 'spidershell'], ['Python', 'spidersense', 'pokerbot'], ['JavaScript'], ['HTML and CSS'], ['Java']],
  'Games': [['Unity', 'knights'], ['C#', 'knights'], ['Unreal Engine'], ['Godot'], ['Game design', 'knights'], ['Level design', 'knights']],
  'Design': [['Procreate', 'felicity', 'knights'], ['Blender', 'knights'], ['Figma'], ['Illustrator'], ['Photoshop'], ['UI and UX']],
};

/* Where the contact form sends messages, like 'https://formspree.io/f/abcdwxyz'. Empty: it opens the visitor's mail app instead. */
P.formEndpoint = 'https://formspree.io/f/mbgypjlb';

P.ticker = ['open to work', 'my sleep schedule is undefined', 'press / and start typing', 'shipped, mostly', 'the colliders are suspicious', 'four aces are hidden on this site', 'stack overflow, both kinds', 'git, sometimes', 'up 20 years, 2 of which were productive', 'fix: remove console.log (added different console.log)'];
