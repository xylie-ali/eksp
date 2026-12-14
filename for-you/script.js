// if commented out with '>>' i dont understand it / incomplete snippet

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
const STARTYPE = ".•+×*";
// opening animation (timeline in seconds)
const T_ENV = 0.2;
const T_HEART = 2.2;
const ENV_TRANSITION = 1.7; // transition length
const T_GLOW = 0.15; // how long it glows for
// after click animation (timeline in seconds)
const FLAP = 0.3;
const TRANSITION = 1.9;
const SHOW_WORDS = 4.3;
// envelope (timeline in seconds)
const PAPER = [0.95, 0.9, 0.84];
const PAPER2 = [0.749, 0.643, 0.643];
const PGLOW = [0.89, 0.631, 0.647];
const RGLOW = [0.871, 0.294, 0.373];
const PINK = [0.812, 0.537, 0.671];

let clr;
let outClr;

// grid flattening
const CC = COLS * ROWS; // cell count
let chars = new Array(CC); // 1D flattened grid
let reds = new Float32Array(CC);
let greens = new Float32Array(CC);
let blues = new Float32Array(CC);

// envelope dimensions
const TIP = 0.58; // depth of the flap
const EC = COLS >> 1; // envelope center column
const EW = 80;
const EH = 20;

// transition stuff
let birth = new Float32Array(CC); // not fully clear on this yet, i think its start time?
// >> meltOff

// randomized things
let noise = new Float32Array(CC); // to calm down later noise
let stars = []; // star randomized locations

// things to do on startup
function layout() {
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      let i = r * COLS + c;
      noise[i] = Math.random(); // regulated random character per cell
      let tpc = (getXY(c, EC, COLS) + 1) / 2; // time per column normalized
      birth[i] = T_ENV + ENV_TRANSITION * tpc + 0.1 * noise[i]; // when the cell starts existing (in seconds)
    }
  }
  for (let i = 0; i < CC / 25; i++) {
    let star = {};
    star.index = Math.floor(Math.random() * CC);
    star.phase = Math.random() * 6.28;
    star.char = STARTYPE[Math.floor(Math.random() * 5)];
    stars.push(star);
  }
}

// function to put a character in a specific spot in the grid
function put(row, col, char, r, g, b) {
  // stop errors
  if (
    row < 0 ||
    col < 0 ||
    r < 0 ||
    g < 0 ||
    b < 0 ||
    col >= COLS ||
    row >= ROWS
  )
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
  drawStars(t);
  drawEnvelope(t);
  drawHeart(t);
}

function drawStars(t) {
  for (let istar = 0; istar < stars.length; istar++) {
    let b = 0.12 + 0.12 * Math.sin(2 * t + stars[istar].phase);
    put(
      Math.floor(stars[istar].index / COLS),
      stars[istar].index % COLS,
      stars[istar].char,
      b,
      b,
      b,
    );
  }
}

function drawEnvelope(t) {
  // draw function edited for envelope
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      // nested for: go through canvas per cell
      let i = r * COLS + c; // index
      let age = t - birth[i];
      if (age <= 0) continue;
      let b = 0.7 + 0.3 * noise[i]; // brightness computation at each cell, removed smoothstep- use it on meltOff
      let x = getXY(c, COLS / 2, EW); // x, y normalized values (if between -1 and 1, its in the shape)
      let y = getXY(r, ROWS / 2, EH);
      if (age < 0.15) {
        // brighter color when it shows up
        clr = PGLOW;
        outClr = PINK;
      } else if (age >= 0.3) {
        clr = PAPER;
        outClr = PAPER2;
      }
      if (Math.abs(x) <= 1 && Math.abs(y) <= 1 && t > birth[i]) {
        // if in shape || uses the equation of the shape-ish (x,y bounds)
        if (Math.abs(x) >= 0.95 || Math.abs(y) >= 0.95)
          put(r, c, "/", outClr[0], outClr[1], outClr[2]); //
        else if (
          Math.abs(y * 2 + 0.9 + Math.abs(x)) + Math.abs(x) >= 0.9 &&
          Math.abs(y * 2 + 0.9 + Math.abs(x)) + Math.abs(x) <= 1
        )
          put(r, c, "/", outClr[0], outClr[1], outClr[2]);
        else put(r, c, charFor(b, i), clr[0], clr[1], clr[2]);
      }
    }
  }
}

function drawHeart(t) {
  // draw function for heart
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      // nested for: go through canvas per cell
      let i = r * COLS + c; // index
      let age = t - birth[i];
      if (age <= 0) continue;
      let b = 0.7 + 0.3 * noise[i]; // brightness computation at each cell
      let x = getXY(c, COLS / 2, 20); // x, y normalized values (if between -1 and 1, its in the shape)
      let y = -getXY(r, ROWS / 2, 8);
      if (age < T_GLOW) clr = RGLOW;
      else if (age >= T_GLOW) clr = PINK;
      if ((x ** 2 + y ** 2 - 1) ** 3 - x ** 2 * y ** 3 <= 0 && t > birth[i]) {
        // if in shape || uses the equation of the shape-ish (x,y bounds)
        if (
          (1.2 * x ** 2 + 1.7 * y ** 2 - 1) ** 3 - 1.2 * x ** 2 * 1.7 * y ** 3 >
          0
        ) {
          put(r, c, "♥", clr[0], clr[1], clr[2]);
        } else put(r, c, charFor(b, i), clr[0], clr[1], clr[2]);
      }
    }
  }
}

// function draw {  || FOR COPY PASTING ||
//   // currently heart, to do
//   // barebones draw function, make one per shape (envelope, envelope flap, heart, etc.)
//   for (let r = 0; r < ROWS; r++) {
//     for (let c = 0; c < COLS; c++) {
//       // nested for: go through canvas per cell
//       let i = r * COLS + c; // index
//       let b = 0.5 + 0.5; //* Math.sin(c * 0.2 - t * 2); // brightness computation at each cell
//       let x = getXY(c, COLS / 2, 30); // x, y normalized values (if between -1 and 1, its in the shape)
//       let y = -getXY(r, ROWS / 2, 15);
//       if ((x ** 2 + y ** 2 - 1) ** 3 - x ** 2 * y ** 3 < 0) {
//         // if in shape || uses the equation of the shape-ish (x,y bounds)
//         put(r, c, charFor(b, i), b, b * 0.4, b);
//       }
//     }
//   }
// }

// display the animation
function frame(now) {
  const t = now / 1000; // set t
  ctx.fillStyle = "#000000"; // set fill color
  ctx.fillRect(0, 0, innerWidth, innerHeight); // change bg color, clear canvas
  chars.fill(undefined); // empty grid
  let clickAt = null;
  const c0 = clickAt === null ? -1 : t - clickAt;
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
  let char = LEVELS[grp][Math.floor(noise[i] * LEVELS[grp].length)];
  return char;
}

// get the x and y base values to check if in shape
function getXY(coord, center, len) {
  let d = coord - center;
  let halflen = len / 2;
  let a = d / halflen;
  return a;
}

// smoothstep (ease in each animation to avoid it looking mechanical)
// 0 at a, 1 at b (a and b are in seconds)
function sm(a, b, t) {
  //normalizing
  let x = (t - a) / (b - a); // progress
  x = Math.max(0, Math.min(1, x)); // clamp to be from 0-1
  // bend acceleration to smoothen
  x = x * x * (3 - 2 * x);
  return x;
}

// >> TO DO, but can skip -> not important
function hash(a, b) {}

layout();
requestAnimationFrame(frame);
