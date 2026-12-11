// === CLICKABLE WORDS ===

const WORDS = [
  { label: "flip a coin", url: "coinflip.html" },
  { label: "a message <3", url: "ily.html" },
  { label: "for ur scratch", url: "latex.html" },
];
// only one im sure will be final is coinflip
// smth to do can be sudoku maybe..? :3
// latex for his math scratch work..?

// === CONSTANTS (i need to understand this) ===

// canvas setup
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
canvas.width = innerWidth;
canvas.height = innerHeight;
ctx.font = '14px "Courier New", monospace';
ctx.textBaseline = "top";
ctx.fillStyle = "#ffffff";

//grid setup
const CW = ctx.measureText("M").width; // cell width
const CH = 17; // cell height
const COLS = Math.floor(innerWidth / CW); // no. of columns in screen
const ROWS = Math.floor(innerHeight / CH); // no. of rows in screen

// ascii characters in order of lightest to most dense
const LEVELS = [".,:'`", ";-~=+<>", "()[]{}|/\\", "aeonuvxzcsr", "$&8%#@B0QS"];
// opening animation (timeline in seconds)
const T_ENV = 0.2;
const T_HEART = 2.2;
// after click animation (timeline in seconds)
const FLAP = 0.3;
const TRANSITION = 1.9;
const SHOW_WORDS = 4.3;
// envelope (timeline in seconds)
const PAPER = [0.95, 0.9, 0.84];
const PINK = [1, 0.4, 0.78];
const RED = [0.66, 0.4, 1];

const TIP = 0.58; // i dont get it yet

// grid flattening
const CC = COLS * ROWS; // cell count
let chars = new Array(CC); // 1D flattened grid
let reds = new Float32Array(CC);
let greens = new Float32Array(CC);
let blues = new Float32Array(CC);

// function to put a character in a specific spot in the grid
function put(row, col, char, r, g, b) {
  // stop errors
  if (row < 0 || col < 0 || r < 0 || g < 0 || b < 0 || col > COLS || row > ROWS)
    return;

  // round so that row and column numbers are always integers
  row = Math.round(row);
  col = Math.round(col);

  let i = row * COLS + col; // index
  chars[i] = char; // put char in flat grid
  reds[i] = r; // rgb red value for char
  greens[i] = g; // rgb green value for char
  blues[i] = b; // rgb blue value for char
}

// brightness convert to rgb numbers (0-255)
function tone(v) {
  return Math.round(255 * (1 - Math.exp(-1.3 * v)));
}

// sets the brightness at each cell
function draw(t) {
  // currently heart
  // barebones draw function, make one per shape (envelope, envelope flap, heart, etc.)
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      // nested for: go through canvas per cell
      let i = r * COLS + c; // index
      let b = 0.5 + 0.5; //* Math.sin(c * 0.2 - t * 2); // brightness computation at each cell
      let x = getXY(c, COLS / 2, 30); // x, y normalized values (if between -1 and 1, its in the shape)
      let y = -getXY(r, ROWS / 2, 15);
      if ((x ** 2 + y ** 2 - 1) ** 3 - x ** 2 * y ** 3 < 0) {
        // if in shape || uses the equation of the shape-ish (x,y bounds)
        put(r, c, charFor(b, i), b, b * 0.4, b);
      }
    }
  }
}

// display the animation
function frame(now) {
  const t = now / 1000; // set t
  ctx.fillStyle = "#000000"; // set fill color
  ctx.fillRect(0, 0, innerWidth, innerHeight); // change bg color, clear canvas
  chars.fill(undefined); // empty grid
  draw(t); // set brightness at each frame
  // paint the grid onto the canvas
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      // nested for: go through canvas per cell
      const i = r * COLS + c; // index
      if (!chars[i]) continue; // so it doesnt print 'undefined' on the canvas
      ctx.fillStyle = `rgb(${tone(reds[i])},${tone(greens[i])},${tone(blues[i])})`; // set char color
      ctx.fillText(chars[i], c * CW, r * CH); // draw cell content
    }
  }
  requestAnimationFrame(frame);
}

// choose character based on how bright it's supposed to be
function charFor(brightness, i) {
  // brightness restrictions
  let b = Math.max(0, Math.min(1, brightness)); // 0-4 since there are 5 light level divisions
  let grp = Math.floor(Math.max(0, Math.min(4, b * 5))); // pick grp
  let char = LEVELS[grp][i % LEVELS[grp].length];
  return char;
}

// get the x and y base values to check if in shape
function getXY(coord, center, len) {
  let d = coord - center;
  let halflen = len / 2; // try 25 height, 50 width for envelope
  let a = d / halflen;
  return a;
}

requestAnimationFrame(frame);
