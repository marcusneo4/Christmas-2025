/* Default content for the Soon Family Christmas Lucky Draw 2026.
   The host can change both lists on the setup screen; edits are saved in this browser. */
window.XMAS = window.XMAS || {};

XMAS.DEFAULT_NAMES = [
  'Da Sao', 'Lynette', 'Tiem Phong', 'Yvette', 'Gabriel', 'Samuel', 'Susan', 'Emmanual',
  'Michelle', 'Sebastian', 'Sarah', 'Da Ee Ee', 'Uncle John', 'Sharon', 'Leslie', 'Jezzrie',
  'Calvin', 'Joyce', 'Shaniah', 'Nataniah', 'Adeliah', 'Emeliah', 'Amor', 'Mama Lily',
  'Mah Chye', 'Mah Kok', 'LY', 'Lian Tee', 'Steffi', 'Clement', 'Noah', 'Mark',
  'Paul', 'Lisa', 'Priscilla', 'Keegan', 'Kaka Lisa', 'Chris', 'Darren', 'Denise',
  'Vanessa', 'Bryle', 'Roger', 'May Soon', 'Martin', 'Marcus', 'Marissa', 'Kaka Emma',
  'Rinnah', 'Shanna', 'Yuan Zhang', 'Maggi Teo', "Sally (Clem's mum)", 'Jing Jie'
];
/* Change this whenever the names change: browsers that saved an older list then pick up the new one, once. */
XMAS.NAMES_VERSION = '2026-12-24';

/* Helpers ticked from the start on every device, kept as codes rather than names. */
XMAS.DEFAULT_HELPERS = [0x4694dc72, 0x8728eacf, 0x8a4c8760, 0xee14c65c, 0x82426183];
XMAS.HELPERS_VERSION = '2026-12-24';

/* Prizes in rank order: the first item is the 1st prize. The draw counts up from the last
   prize, so the 1st prize is always the finale. Each line is "Name | $price"; the price is optional. */
XMAS.DEFAULT_PRIZES = [
  'iPhone 18 Pro 256GB | $1,899',
  'Dyson vacuum cleaner | $939',
  'Cash | $888',
  'Dyson Airwrap | $807',
  'Apple Watch Series 12 (46mm) | $669',
  'Apple Watch Series 12 (42mm) | $599',
  'Cash | $500',
  'AirPods Pro 3 | $349',
  'Sony headphones | $329',
  'Cash | $300',
  'Starbucks / Coffee Bean card | $100',
  'Starbucks / Coffee Bean card | $100',
  'Starbucks / Coffee Bean card | $100',
  'Starbucks / Coffee Bean card | $100',
  'Starbucks / Coffee Bean card | $50',
  'Starbucks / Coffee Bean card | $50',
  'Starbucks / Coffee Bean card | $50',
  'Starbucks / Coffee Bean card | $50'
];
/* Change this whenever the list above changes: browsers that saved an older list then pick up the new one, once. */
XMAS.PRIZES_VERSION = '2026-12-24';

/* 150 made-up names for a rehearsal run (never saved, never mixed into the real list). */
XMAS.testNames = function (n = 150) {
  const first = ['Mei Ling', 'Wei Jie', 'Aunty Rose', 'Uncle Tan', 'Hui Min', 'Jun Hao', 'Grace', 'Daniel', 'Siew Lan', 'Kok Wah',
    'Priya', 'Arjun', 'Nurul', 'Hafiz', 'Chloe', 'Ethan', 'Isabelle', 'Lucas', 'Pei Shan', 'Zhi Hao', 'Ah Ma', 'Ah Gong',
    'Rachel', 'Bryan', 'Joanne', 'Kelvin', 'Valerie', 'Jasper', 'Felicia', 'Desmond'];
  const last = ['T.', 'L.', 'W.', 'C.', 'N.', 'K.', 'S.', 'H.', 'Y.', 'G.'];
  const out = [];
  for (let i = 0; out.length < n; i++) out.push(`${first[i % first.length]} ${last[Math.floor(i / first.length) % last.length]}`);
  return out;
};
