/* Everything on the dock page. Add, remove or edit a line and the page redraws itself. */
const SHELF = {
  /* Paste the link of a public Spotify playlist between the quotes, and clicking the headphones plays it. */
  spotify: 'https://open.spotify.com/playlist/6ef70kXFo1AruiS14scW6E',

  /* One drink on each line, ending in its score out of 10. To update it, paste the new list over this one.
     Each cup is drawn from the words in the name, using the looks further down. */
  drinks: `
mocha cookie crumble frappuccino blended beverage 8/10
caramel ribbon crunch frappuccino blended beverage 9/10
iced cherry chai latte 8/10
lavender creme frappuccino blended beverage 5/10
sour gummy spring special 7/10
matcha creme frappuccino blended beverage 6/10
iced matcha latte 6/10
iced dubai chocolate matcha 7/10
iced mango cream matcha 7.3/10
iced lavender cream oat milk matcha 7.5/10
iced banana bread matcha 9.5/10
tropical butterfly lemonade energy refresher 8.3/10
strawberry acai lemonade refresher 7.1/10
iced chai latte 8.1/10
mango dragonfruit lemonade energy refresher 8.3/10
iced london fog latte 6.3/10
summer-berry lemonade refresher 7.4/10
summer skies drink 8.2/10
raspberry syrup with cold brew 7.6/10
pumpkin spice chai latte 8.7/10
peppermint iced mocha 8.8/10
caramel brulee latte 7.9/10
chestnut praline 7.2/10
eggnog 6/10
ube + coconut 7.7/10
pistachio cream cold brew 7.6/10
iced pecan crunch oat latte 8.7/10
pumpkin spice espresso latte 8/10
unicorn frappuccino 3/10
tropical butterfly refresher 6.5/10
blue coconut lemonade 6/10
tiramisu chai latte 8/10
iced gingerbread chai latte 9/10
`,

  /* cover: the colour of the book, ink: the colour of its lettering. stars can be halves. */
  books: [
    {title: 'the idiot',            by: 'elif batuman',     stars: 5,   cover: '#d49aa4', ink: '#4a2230'},
    {title: "giovanni's room",      by: 'james baldwin',    stars: 5,   cover: '#eceae4', ink: '#17818f'},
    {title: 'swimming in the dark', by: 'tomasz jedrowski', stars: 5,   cover: '#1f7480', ink: '#ff9a6b'},
    {title: 'the fall',             by: 'albert camus',     stars: 4.5, cover: '#24232b', ink: '#e8e4dc'},
    {title: 'either/or',            by: 'elif batuman',     stars: 4,   cover: '#e3bf45', ink: '#3a3115'},
    {title: 'girl, interrupted',    by: 'susanna kaysen',   stars: 4,   cover: '#3230a0', ink: '#e4e2fb'},
  ],
};

/* How a drink looks, from the words in its name. The first line that matches wins, so the particular ones come first.
   fill: colours from the bottom of the cup to the top. top: foam or whip. bits: a colour for pieces. sleeve: for hot cups. */
const LOOKS = [
  [/mocha cookie/,          {fill: ['#5b3a2a', '#9b745a', '#c9a888'], bits: '#2c1712', top: 'whip'}],
  [/caramel ribbon/,        {fill: ['#b9772f', '#e2b678', '#f1d9ad'], bits: '#9a5518', top: 'whip'}],
  [/cherry chai/,           {fill: ['#b9824f', '#d6a878', '#f3a9b8'], top: 'foam'}],
  [/lavender creme/,        {fill: ['#b9a2e6', '#d3c3f2', '#e9e0fb'], top: 'whip'}],
  [/sour gummy/,            {fill: ['#ff6fa0', '#ffb347', '#a8e05a'], bits: '#e8436f'}],
  [/matcha.*frapp/,         {fill: ['#86ad5a', '#a9c97c', '#c6dc9f'], top: 'whip'}],
  [/dubai/,                 {fill: ['#4a2a1c', '#a7c270', '#7fa650'], bits: '#c79a4a'}],
  [/mango cream/,           {fill: ['#ffb63d', '#f3efe0', '#7fa650']}],
  [/lavender.*matcha/,      {fill: ['#a9c97c', '#7fa650', '#c9b5ef'], top: 'foam'}],
  [/banana bread/,          {fill: ['#f0d27a', '#b9d08a', '#7fa650'], bits: '#8a5a34', top: 'foam'}],
  [/butterfly.*lemonade/,   {fill: ['#ffd84f', '#e27fd0', '#7a55d8'], bits: '#ff8fb8'}],
  [/butterfly/,             {fill: ['#ff9fc4', '#b06fe0', '#5b4fd0'], bits: '#ffd0e4'}],
  [/strawberry/,            {fill: ['#ffc05a', '#f0708a', '#e0445f'], bits: '#8f1d3c'}],
  [/dragonfruit/,           {fill: ['#ffc04a', '#f0609f', '#d64fa3'], bits: '#5a1546'}],
  [/london fog/,            {fill: ['#b79a83', '#d8c6b4', '#efe6dc']}],
  [/summer-berry/,          {fill: ['#6a7be8', '#8f6fe0', '#e05f9f'], bits: '#3f55c8'}],
  [/summer skies/,          {fill: ['#ffd9ec', '#b9c6ff', '#6fa8f5'], bits: '#f79cc8'}],
  [/raspberry/,             {fill: ['#c22f57', '#5a2430', '#2e1814']}],
  [/peppermint/,            {fill: ['#3d2018', '#7a4a38', '#c99c88'], bits: '#e8405a', top: 'whip', sleeve: '#fb5a4c'}],
  [/pistachio/,             {fill: ['#2e1814', '#5a3626', '#c5d69a'], top: 'foam'}],
  [/pecan/,                 {fill: ['#efe0c6', '#c99a68', '#8a5a34'], bits: '#5a3418', top: 'foam'}],
  [/ube/,                   {fill: ['#f6f0ff', '#b48ae6', '#7c4fc4'], cup: 'iced'}],
  [/unicorn/,               {fill: ['#6fc8f5', '#f29ad6', '#f7b9e4'], bits: '#5aa8ff', top: 'whip'}],
  [/blue coconut/,          {fill: ['#f4f7c8', '#7fdcf0', '#3fa8ea'], cup: 'iced'}],
  [/gingerbread/,           {fill: ['#8f4f24', '#c98f56', '#ecd0a6'], bits: '#6a3414', top: 'foam'}],
  [/pumpkin.*chai/,         {fill: ['#c98f56'], sleeve: '#f08a3c', top: 'whip'}],
  [/pumpkin/,               {fill: ['#c98f56'], sleeve: '#d9692a'}],
  [/brulee/,                {fill: ['#c98f56'], sleeve: '#e8b04a', top: 'whip'}],
  [/chestnut/,              {fill: ['#c98f56'], sleeve: '#a8683f', top: 'whip', cup: 'hot'}],
  [/eggnog/,                {fill: ['#c98f56'], sleeve: '#f0dc8a', cup: 'hot'}],
  [/tiramisu/,              {fill: ['#c98f56'], sleeve: '#c9a27a'}],
  /* anything new */
  [/matcha/,                {fill: ['#f3efe0', '#b9d08a', '#7fa650']}],
  [/chai/,                  {fill: ['#a8683a', '#cf9a66', '#ecd0a6']}],
  [/cold brew/,             {fill: ['#2e1814', '#5a3626', '#8a5a3c']}],
  [/refresher|lemonade/,    {fill: ['#ffd36a', '#ff9f7a', '#f0708a'], bits: '#c2355f'}],
  [/./,                     {fill: ['#f6ead6', '#d9b48a', '#8a5a34']}],
];
