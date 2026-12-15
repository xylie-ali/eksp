// my 1am comments make no sense. they die now. (most of them-)
const MESSAGE =
  "hi love^^\n" +
  "ok no filter im writing exactly what im thinking cause thats more interesting :P\n" +
  "i really dont say this enough but im really really glad i have you.\n" +
  "theres something so amazing about being able to share random little things with you. all our random conversations (shutup i like watching u nerd out even tho i dont get what ur saying half the time THAT ISNT IMPORTANT), stupid braindead moments, the little life updates, and just normal everyday life feels a little more special because youre part of it. (omg im cringing while writing this icl im SO sorry SHUTUP I STARTED WRITING THIS AT EXACTLY 1:43 AM BTW.)\n" +
  "i wonder if you realized you could click it- anw yes um i really hope you know how much you mean to me, and i hope im able to make you feel as appreciated and loved as you make me feel.\n" +
  "i know this affected my sleep schedule a lot (omg my ac timer just went off i was supposed to be asleep hours ago-) and it took an unreasonable amount of time, but i wanted to give you something thats a little more personal to just us, and youll see what i mean by that when i actually get enough time to update the site-- (YES THIS KEEPS GOING but i wont let it ruin my sleep anm dont worry :3)  UM yes! i put a lot of love into this cause you mean so much to me\n" +
  "all the little things you do, all your mannerisms, the way you notice details and remember little things i mention, you make yourself so lovable without really trying to do anything. i know you dont really see it, but i hope one day you see yourself through my eyes. it really is a privilege to be able to love you like this xx\n" +
  "(ok yeah im cutting it here its so late at night and im waking up in a few MY BAD HAHAHHAHA)\n" +
  "merry christmas honey <3";
const CHARS_PER_SEC = 25;
// === CONSTANTS ===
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
const OPEN_LEN = 1.2; // flap opens over FLAP .. FLAP + OPEN_LEN
const DISS_START = FLAP + OPEN_LEN + 0.5; // dissolves envelope 0.5s after it opens
const LETTER_START = DISS_START + 1.0; // outline starts once the middle has cleared
const OUTLINE_LEN = 1.5;
const TEXT_START = LETTER_START + OUTLINE_LEN;
const LIFE = 1.1;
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
const EC = COLS >> 1; // envelope center column (horizontal center)
const ER = ROWS >> 1; // envelope center row (vertical center)
const EW = Math.min(80, COLS - 4);
const EH = EW / 4;

// letter dimensions
const W = Math.floor(EW) - 6;
const H = Math.floor(EH) - 4;
const boxLeft = EC - Math.floor(W / 2);
const boxRight = boxLeft + W - 1;
const boxTop = ER - Math.floor(H / 2);
const boxBottom = boxTop + H - 1;
const L = 2 * (W - 1) + 2 * (H - 1);

const textLeft = boxLeft + 2;
const textTop = boxTop + 2;
const textCols = W - 4;
const textRows = H - 4;

let lines = [];
let glyphs = [];
let scrollRow = 0;
let maxScroll = 0;
let typingDone = false;

// heart dimensions
const HW = EW * 0.28;
const HH = EH * 0.43;

// transition stuff
let birth = new Float32Array(CC);
let meltOff = new Float32Array(CC);
let vx = new Float32Array(CC);
let vy = new Float32Array(CC);

// randomized things
let noise = new Float32Array(CC); // to calm down later noise
let stars = []; // star randomized locations

// clock
let T0 = performance.now();
let clickAt = null;

// things to do on startup
function layout() {
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      let i = r * COLS + c;
      noise[i] = Math.random(); // regulated random character per cell
      let tpc = (getXY(c, EC, COLS) + 1) / 2; // time per column normalized
      birth[i] = T_ENV + ENV_TRANSITION * tpc + 0.1 * noise[i]; // when the cell starts existing (in seconds)
      let dx = c - EC;
      let dy = (r - ER) * (CH / CW);
      let maxDist = Math.hypot(EC, ER * (CH / CW));
      meltOff[i] = (Math.hypot(dx, dy) / maxDist) * 1.5 + 0.3 * noise[i];
      vx[i] =
        dx * 0.06 + (Math.random() + Math.random() + Math.random() - 1.5) * 3;
      vy[i] =
        (r - ER) * 0.05 -
        1.5 +
        (Math.random() + Math.random() + Math.random() - 1.5) * 3;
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

// animated put
function putMelt(r, c, i, ch, red, green, blue, c0) {
  let a = c0 - (DISS_START + meltOff[i]); // seconds since this cell began melting
  if (a < 0) {
    put(r, c, ch, red, green, blue);
    return; // still solid
  }
  if (a > LIFE) return;
  let f = (1 - a / LIFE) ** 1.5; // fade
  put(
    r + vy[i] * a * 2.2 + 5 * a * a,
    c + vx[i] * a * 2.2,
    ch,
    red * f,
    green * f,
    blue * f,
  );
}

// brightness convert to rgb numbers (0-255)
function tone(v) {
  return Math.round(255 * (1 - Math.exp(-1.3 * v)));
}

// sets the brightness at each cell
function draw(t, flapAnim, c0) {
  drawStars(t);
  drawEnvelope(t, c0);
  drawFlap(t, flapAnim, c0);
  drawHeart(t, c0);
  drawOutline(c0);
  drawText(t, c0);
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

function drawEnvelope(t, c0) {
  // draw function edited for envelope
  if (c0 > DISS_START + 1.8 + LIFE) return;
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      // nested for: go through canvas per cell
      let i = r * COLS + c; // index
      let age = t - birth[i];
      if (age <= 0) continue;
      let b = 0.7 + 0.3 * noise[i]; // brightness computation at each cell, removed smoothstep- use it on meltOff
      let x = getXY(c, EC, EW); // x, y normalized values (if between -1 and 1, its in the shape)
      let y = getXY(r, ER, EH);
      if (age < 0.15) {
        // brighter color when it shows up
        clr = PGLOW;
        outClr = PINK;
      } else {
        clr = PAPER;
        outClr = PAPER2;
      }
      if (Math.abs(x) <= 1 && Math.abs(y) <= 1 && t > birth[i]) {
        // if in shape || uses the equation of the shape-ish (x,y bounds)
        if (Math.abs(x) >= 0.95 || Math.abs(y) >= 0.95)
          putMelt(r, c, i, "/", outClr[0], outClr[1], outClr[2], c0);
        else putMelt(r, c, i, charFor(b, i), clr[0], clr[1], clr[2], c0);
      }
    }
  }
}

function drawFlap(t, progress, c0) {
  if (c0 > DISS_START + 1.8 + LIFE) return;
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      let i = r * COLS + c;
      let age = t - birth[i];
      if (age <= 0) continue;
      let x = getXY(c, EC, EW); // horizontal position normalized
      if (Math.abs(x) >= 1) continue;
      let hinge = ER - EH;
      let angle = progress * Math.PI;
      let originalY = getXY(r, hinge + EH / 2, EH);
      let direction = Math.cos(angle);
      let edge = direction * (1 - Math.abs(x));
      let lo = Math.min(0, edge);
      let hi = Math.max(0, edge);
      if (originalY < lo || originalY > hi) continue;
      let b = 0.7 + 0.3 * noise[i];
      let onHinge = Math.abs(originalY) * (EH / 2) < 0.7;
      let onEdge = Math.abs(originalY - edge) * (EH / 2) < 0.7;
      if (onHinge || onEdge) {
        putMelt(r, c, i, "/", PAPER2[0], PAPER2[1], PAPER2[2], c0);
      } else {
        putMelt(r, c, i, charFor(b, i), PAPER[0], PAPER[1], PAPER[2], c0);
      }
    }
  }
}

function drawHeart(t, c0) {
  // draw function for heart
  if (c0 > DISS_START + 1.8 + LIFE) return;
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      // nested for: go through canvas per cell
      let i = r * COLS + c; // index
      let age = t - birth[i];
      if (age <= 0) continue;
      let b = 0.7 + 0.3 * noise[i]; // brightness computation at each cell
      let x = getXY(c, EC, HW); // x, y normalized values (if between -1 and 1, its in the shape)
      let y = -getXY(r, ER, HH);
      if (age < T_GLOW) clr = RGLOW;
      else clr = PINK;
      if ((x ** 2 + y ** 2 - 1) ** 3 - x ** 2 * y ** 3 <= 0 && t > birth[i]) {
        // if in shape || uses the equation of the shape-ish (x,y bounds)
        if (
          (1.2 * x ** 2 + 1.48 * y ** 2 - 1) ** 3 -
            1.2 * x ** 2 * 1.48 * y ** 3 >
          0
        ) {
          putMelt(r, c, i, "♥", clr[0], clr[1], clr[2], c0);
        } else {
          putMelt(r, c, i, charFor(b, i), clr[0], clr[1], clr[2], c0);
        }
      }
    }
  }
}

// letter
function drawOutline(c0) {
  if (c0 < LETTER_START) return;
  const head = L * sm(LETTER_START, LETTER_START + OUTLINE_LEN, c0);
  const plot = (r, c, k) => {
    if (k >= head) return;
    const clr = head - k < 4 && head < L ? PGLOW : PINK;
    put(r, c, "/", clr[0], clr[1], clr[2]);
  };
  for (let c = boxLeft; c <= boxRight; c++) plot(boxTop, c, c - boxLeft);
  for (let r = boxTop; r <= boxBottom; r++)
    plot(r, boxRight, W - 1 + (r - boxTop));
  for (let c = boxRight; c >= boxLeft; c--)
    plot(boxBottom, c, W - 1 + (H - 1) + (boxRight - c));
  for (let r = boxBottom; r >= boxTop; r--)
    plot(r, boxLeft, 2 * (W - 1) + (H - 1) + (boxBottom - r));
}

// text
function drawText(t, c0) {
  if (c0 < TEXT_START) return;
  let n = Math.floor((c0 - TEXT_START) * CHARS_PER_SEC);
  n = Math.max(0, Math.min(n, glyphs.length));
  typingDone = n >= glyphs.length;
  if (!typingDone && n > 0)
    scrollRow = Math.max(0, glyphs[n - 1].row - (textRows - 1));
  const s = Math.round(scrollRow);
  for (let g = 0; g < n; g++) {
    const gl = glyphs[g];
    const rr = gl.row - s;
    if (rr < 0 || rr >= textRows) continue;
    put(textTop + rr, textLeft + gl.col, gl.ch, PAPER[0], PAPER[1], PAPER[2]);
  }
  // blinking cursor
  if (!typingDone && Math.floor(t * 3) % 2 == 0) {
    const row = n > 0 ? glyphs[n - 1].row - s : 0;
    const col = n > 0 ? glyphs[n - 1].col + 1 : 0;
    put(textTop + row, textLeft + col, "_", PINK[0], PINK[1], PINK[2]);
  }
  // scroll indicators
  if (typingDone) {
    if (s < maxScroll)
      put(boxBottom, boxRight, "v", PGLOW[0], PGLOW[1], PGLOW[2]);
    if (s > 0) put(boxTop, boxRight, "^", PGLOW[0], PGLOW[1], PGLOW[2]);
  }
}

// display the animation
function frame(now) {
  const t = (now - T0) / 1000; // set t
  ctx.fillStyle = "#000000"; // set fill color
  ctx.fillRect(0, 0, innerWidth, innerHeight); // change bg color, clear canvas
  chars.fill(undefined); // empty grid
  const c0 = clickAt === null ? -1 : t - clickAt;
  const flapAnim = sm(FLAP, FLAP + OPEN_LEN, c0);
  draw(t, flapAnim, c0); // set brightness at each frame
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

// wrap text for the paragraph content
function wrapText() {
  lines = [];
  for (const para of MESSAGE.split("\n")) {
    let line = "";
    for (let word of para.split(" ")) {
      while (word.length > textCols) {
        // break very long words
        if (line) {
          lines.push(line);
          line = "";
        } // flush first so order stays right
        lines.push(word.slice(0, textCols));
        word = word.slice(textCols);
      }
      if (line === "") line = word;
      else if (line.length + 1 + word.length <= textCols) line += " " + word;
      else {
        lines.push(line);
        line = word;
      }
    }
    lines.push(line);
  }
  glyphs = [];
  for (let l = 0; l < lines.length; l++)
    for (let k = 0; k < lines[l].length; k++)
      glyphs.push({ row: l, col: k, ch: lines[l][k] });
  maxScroll = Math.max(0, lines.length - textRows);
}

// click handler
canvas.addEventListener("click", (e) => {
  let tNow = (performance.now() - T0) / 1000;
  let rect = canvas.getBoundingClientRect();
  // convert mouse position into grid coordinates
  let c = Math.floor(
    ((e.clientX - rect.left) * (canvas.width / rect.width)) / CW,
  );
  let r = Math.floor(
    ((e.clientY - rect.top) * (canvas.height / rect.height)) / CH,
  );
  if (clickAt != null) return; // already opened
  if (tNow < T_HEART) return; // envelope isn't ready yet
  // check whether click is inside envelope body
  let x = getXY(c, EC, EW);
  let y = getXY(r, ER, EH);
  if (Math.abs(x) > 1 || Math.abs(y) > 1) return;
  clickAt = tNow;
});
// other events
canvas.style.touchAction = "none";
canvas.addEventListener("wheel", (e) => {
  if (!typingDone) return;
  scrollRow = Math.max(0, Math.min(maxScroll, scrollRow + Math.sign(e.deltaY)));
});
let dragY = null,
  dragStart = 0;
canvas.addEventListener("pointerdown", (e) => {
  dragY = e.clientY;
  dragStart = scrollRow;
});
canvas.addEventListener("pointermove", (e) => {
  if (dragY === null || !typingDone) return;
  scrollRow = Math.max(
    0,
    Math.min(maxScroll, dragStart - (e.clientY - dragY) / CH),
  );
});
canvas.addEventListener("pointerup", () => {
  dragY = null;
});

layout();
wrapText();
requestAnimationFrame(frame);
