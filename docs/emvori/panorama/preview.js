const {images, occluder, stops} = window.EMVORI;
const frames = stops.flatMap(stop => stop.frames);
const stage = document.querySelector("#stage");
const world = document.querySelector("#world");
const near = document.querySelector("#near");
const narration = document.querySelector("#narration");
const seek = document.querySelector("#seek");
const back = document.querySelector("#back");
const next = document.querySelector("#next");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
let index = 0;
let position = frames[0].x;
let animation = 0;
let stripWidth = 0;
let drag = null;

const strips = images.map(src => {
  const img = new Image();
  img.src = src;
  img.alt = "";
  img.draggable = false;
  world.append(img);
  return img;
});
const occluders = images.slice(1).map(() => {
  const img = new Image();
  img.src = occluder;
  img.alt = "";
  img.className = "cover";
  near.append(img);
  return img;
});

function draw() {
  const viewport = stage.clientWidth;
  const maxOffset = stripWidth * strips.length - viewport;
  const offset = Math.max(0, Math.min(maxOffset, position * stripWidth - viewport / 2));
  world.style.transform = "translate3d(" + -offset + "px,0,0)";
  near.style.transform = "translate3d(" + -offset + "px,0,0)";
  occluders.forEach((img, i) => {
    const seam = (i + 1) * stripWidth;
    const distance = seam - offset - viewport / 2;
    const travel = Math.max(-35, Math.min(35, distance * .10));
    img.style.left = (seam + (reducedMotion.matches ? 0 : travel)) + "px";
  });
}

function resize() {
  stripWidth = Math.max(stage.clientHeight * 3, stage.clientWidth * 2.2);
  for (const img of strips) img.style.width = stripWidth + "px";
  stage.style.setProperty("--cover-width", Math.max(110, stage.clientHeight * .35) + "px");
  draw();
}

function go(target, snap = false) {
  cancelAnimationFrame(animation);
  index = Math.max(0, Math.min(frames.length - 1, target));
  seek.value = index;
  back.disabled = index === 0;
  next.disabled = index === frames.length - 1;
  narration.textContent = frames[index].text;

  const start = position;
  const end = frames[index].x;
  if (snap || reducedMotion.matches || Math.abs(end - start) < .001) {
    position = end;
    draw();
    return;
  }
  const time = performance.now();
  const duration = Math.min(1600, 480 + Math.abs(end - start) * 840);
  function step(now) {
    const t = Math.min(1, (now - time) / duration);
    const eased = t * t * (3 - 2 * t);
    position = start + (end - start) * eased;
    draw();
    if (t < 1) animation = requestAnimationFrame(step);
  }
  animation = requestAnimationFrame(step);
}

seek.max = frames.length - 1;
seek.addEventListener("input", () => go(Number(seek.value), true));
back.addEventListener("click", () => go(index - 1));
next.addEventListener("click", () => go(index + 1));

stage.addEventListener("pointerdown", event => {
  if (!event.isPrimary || event.button !== 0) return;
  cancelAnimationFrame(animation);
  drag = {id:event.pointerId, x:event.clientX, position};
  stage.setPointerCapture(event.pointerId);
});
stage.addEventListener("pointermove", event => {
  if (drag?.id !== event.pointerId) return;
  position = Math.max(frames[0].x, Math.min(frames.at(-1).x, drag.position + (drag.x - event.clientX) / stripWidth));
  draw();
});
function finishDrag(event) {
  if (drag?.id !== event.pointerId) return;
  const oldDrag = drag;
  drag = null;
  const delta = oldDrag.x - event.clientX;
  if (event.type === "pointercancel" || Math.abs(delta) < 22) {
    go(index);
    return;
  }
  const direction = Math.sign(delta);
  let nearest = Math.max(0, Math.min(frames.length - 1, index + direction));
  for (let i = nearest + direction; i >= 0 && i < frames.length; i += direction) {
    if (Math.abs(frames[i].x - position) < Math.abs(frames[nearest].x - position)) nearest = i;
  }
  go(nearest);
}
stage.addEventListener("pointerup", finishDrag);
stage.addEventListener("pointercancel", finishDrag);
new ResizeObserver(resize).observe(stage);
resize();
go(0, true);
