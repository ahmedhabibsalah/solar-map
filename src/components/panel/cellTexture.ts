import { CanvasTexture, SRGBColorSpace } from "three";

let cached: CanvasTexture | null = null;

export function getCellTexture(): CanvasTexture {
  if (cached) return cached;

  const W = 1030; // along the long side
  const H = 600; // across (panel aspect ≈ 1.70 : 0.992)
  const ALONG = 10;
  const ACROSS = 6;
  const PAD = 14;
  const GAP = 5;

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#c9d2e3";
  ctx.fillRect(0, 0, W, H);

  const cw = (W - PAD * 2 - GAP * (ALONG - 1)) / ALONG;
  const ch = (H - PAD * 2 - GAP * (ACROSS - 1)) / ACROSS;
  const cut = Math.min(cw, ch) * 0.12; // chamfered cell corners

  for (let a = 0; a < ALONG; a++) {
    for (let b = 0; b < ACROSS; b++) {
      const x = PAD + a * (cw + GAP);
      const y = PAD + b * (ch + GAP);

      const g = ctx.createLinearGradient(x, y, x + cw, y + ch);
      g.addColorStop(0, "#1b2a55");
      g.addColorStop(0.55, "#0f1a3a");
      g.addColorStop(1, "#16234a");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(x + cut, y);
      ctx.lineTo(x + cw - cut, y);
      ctx.lineTo(x + cw, y + cut);
      ctx.lineTo(x + cw, y + ch - cut);
      ctx.lineTo(x + cw - cut, y + ch);
      ctx.lineTo(x + cut, y + ch);
      ctx.lineTo(x, y + ch - cut);
      ctx.lineTo(x, y + cut);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = "rgba(205,215,235,0.55)";
      ctx.lineWidth = 1.6;
      for (let k = 1; k <= 3; k++) {
        const by = y + (ch * k) / 4;
        ctx.beginPath();
        ctx.moveTo(x + 2, by);
        ctx.lineTo(x + cw - 2, by);
        ctx.stroke();
      }
      ctx.strokeStyle = "rgba(160,175,210,0.12)";
      ctx.lineWidth = 0.6;
      for (let f = 1; f < 18; f++) {
        const fx = x + (cw * f) / 18;
        ctx.beginPath();
        ctx.moveTo(fx, y + 2);
        ctx.lineTo(fx, y + ch - 2);
        ctx.stroke();
      }
    }
  }

  const sheen = ctx.createLinearGradient(0, 0, W, H);
  sheen.addColorStop(0, "rgba(255,255,255,0.07)");
  sheen.addColorStop(0.4, "rgba(255,255,255,0)");
  sheen.addColorStop(0.62, "rgba(255,255,255,0.05)");
  sheen.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, W, H);

  cached = new CanvasTexture(canvas);
  cached.colorSpace = SRGBColorSpace;
  cached.anisotropy = 8;
  return cached;
}
