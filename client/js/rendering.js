import {} from "./sim.js";

const canvas = document.getElementById("Canvas");
const ctx = canvas.getContext("2d");
ctx.imageSmoothing = false;

function resizeCanvas(resolution = 1) {
  const maxWidth = window.innerWidth;
  const maxHeight = window.innerHeight;
  canvas.width = maxWidth * resolution;
  canvas.height = maxHeight * resolution;
}

const backgroundCanvas = new OffscreenCanvas(1, 1);
const backgroundCtx = backgroundCanvas.getContext("2d");
backgroundCanvas.imageSmoothing = false;

function renderRigid() {}

function renderLoop() {
  requestAnimationFrame(renderLoop);
}
renderLoop();

export { ctx, backgroundCtx, renderRigid };
