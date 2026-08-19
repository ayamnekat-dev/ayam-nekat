import { Graphics, Text } from "pixi.js";

export class Road {
  readonly view = new Graphics();
  readonly labels = new Graphics();
  private texts: Text[] = [];
  private multipliers: number[] = [];
  private currentStep = 0;
  private crashed = false;
  width = 800;
  height = 360;
  startWidth = 0;
  laneWidth = 0;
  lanes = 15;

  setMultipliers(values: number[]) {
    this.multipliers = values;
    this.lanes = values.length;
    this.draw();
  }

  setProgress(step: number, crashed: boolean) {
    this.currentStep = step;
    this.crashed = crashed;
    this.draw();
  }

  resize(width: number, height: number) {
    this.width = width;
    this.height = height;
    this.draw();
  }

  laneCenterX(step: number) {
    if (step <= 0) return this.startWidth * 0.55;
    const i = Math.min(step, this.lanes) - 1;
    return this.startWidth + this.laneWidth * i + this.laneWidth / 2;
  }

  private draw() {
    const w = this.width;
    const h = this.height;
    this.startWidth = Math.max(110, w * 0.12);
    this.laneWidth = (w - this.startWidth) / Math.max(this.lanes, 1);

    this.view.clear();
    this.labels.clear();
    for (const t of this.texts) t.destroy();
    this.texts = [];

    this.view.rect(0, 0, w, h).fill(0x16133a);

    // sidewalk
    this.view.rect(0, 0, this.startWidth * 0.62, h).fill(0x3a3a4a);
    for (let y = 0; y < h; y += 18) {
      this.view.rect(0, y, this.startWidth * 0.62, 1).fill({ color: 0x2a2a36, alpha: 0.5 });
    }

    // BUS WAY
    const busX = this.startWidth * 0.62;
    const busW = this.startWidth * 0.38;
    this.view.rect(busX, 0, busW, h).fill(0xc81e1e);
    this.view.rect(busX + 4, 0, 3, h).fill(0xf2d45c);
    this.view.rect(busX + busW - 7, 0, 3, h).fill(0xf2d45c);

    const busLabel = new Text({
      text: "BUS WAY",
      style: {
        fill: 0xffffff,
        fontSize: Math.max(11, Math.min(16, busW * 0.28)),
        fontWeight: "800",
        fontFamily: "Arial Black, system-ui",
      },
    });
    busLabel.anchor.set(0.5);
    busLabel.rotation = -Math.PI / 2;
    busLabel.x = busX + busW / 2;
    busLabel.y = h / 2;
    this.view.addChild(busLabel);
    this.texts.push(busLabel);

    for (let i = 0; i < this.lanes; i++) {
      const x = this.startWidth + i * this.laneWidth;
      const reached = this.currentStep > i;
      const isCrashLane = this.crashed && this.currentStep === i + 1;

      this.view.rect(x, 0, this.laneWidth, h).fill(i % 2 === 0 ? 0x1c1844 : 0x19153d);
      if (reached && !isCrashLane) {
        this.view.rect(x, 0, this.laneWidth, h).fill({ color: 0x6d28d9, alpha: 0.18 });
      }
      if (isCrashLane) {
        this.view.rect(x, 0, this.laneWidth, h).fill({ color: 0xef4444, alpha: 0.22 });
      }

      const dashH = 14;
      const gap = 10;
      for (let y = 8; y < h; y += dashH + gap) {
        this.view.rect(x + this.laneWidth - 1.5, y, 2, dashH).fill({ color: 0xffffff, alpha: 0.12 });
      }

      const cx = x + this.laneWidth / 2;
      const cy = h * 0.52;
      const r = Math.min(28, this.laneWidth * 0.36);
      this.labels.circle(cx, cy, r).fill({ color: 0x0b0a18, alpha: 0.35 });
      this.labels.circle(cx, cy, r).stroke({ width: 1.5, color: 0xffffff, alpha: 0.18 });

      const value = this.multipliers[i] ?? 1;
      const label = Number.isInteger(value) ? `${value}x` : `${value}x`;
      const text = new Text({
        text: label,
        style: {
          fill: reached ? 0xffffff : 0x9ca3af,
          fontSize: Math.max(10, Math.min(14, this.laneWidth * 0.28)),
          fontWeight: "700",
          fontFamily: "system-ui",
        },
      });
      text.anchor.set(0.5);
      text.x = cx;
      text.y = cy;
      this.labels.addChild(text);
      this.texts.push(text);
    }
  }
}
