import { Container, Graphics } from "pixi.js";

export class Chicken {
  readonly view = new Container();
  private body = new Graphics();
  private hop = 0;
  private crashed = false;
  targetX = 80;
  groundY = 220;

  constructor() {
    this.view.addChild(this.body);
    this.drawIdle();
  }

  setCrashed(value: boolean) {
    this.crashed = value;
    this.drawIdle();
  }

  reset(x: number, y: number) {
    this.crashed = false;
    this.targetX = x;
    this.groundY = y;
    this.view.x = x;
    this.view.y = y;
    this.hop = 0;
    this.drawIdle();
  }

  moveTo(x: number) {
    this.targetX = x;
    this.hop = 1;
  }

  tick(deltaMs: number) {
    const t = Math.min(1, deltaMs / 16.6);
    this.view.x += (this.targetX - this.view.x) * Math.min(1, 0.18 * t * 3);
    if (this.hop > 0) {
      this.hop = Math.max(0, this.hop - 0.06 * t);
      this.view.y = this.groundY - Math.sin(this.hop * Math.PI) * 28;
    } else {
      this.view.y += (this.groundY - this.view.y) * 0.2;
    }
  }

  private drawIdle() {
    this.body.clear();
    if (this.crashed) {
      this.body.circle(0, 0, 16).fill(0x6b7280);
      this.body.circle(-6, -4, 3).fill(0x111827);
      this.body.circle(6, -4, 3).fill(0x111827);
      this.body.poly([10, 2, 22, 8, 10, 10]).fill(0x9ca3af);
      return;
    }
    this.body.ellipse(0, 6, 14, 12).fill(0xf5c542);
    this.body.circle(4, -8, 11).fill(0xffd56a);
    this.body.circle(8, -10, 2.4).fill(0x1f2937);
    this.body.poly([14, -8, 26, -4, 14, 0]).fill(0xf97316);
    this.body.rect(-4, 16, 4, 10).fill(0xf59e0b);
    this.body.rect(4, 16, 4, 10).fill(0xf59e0b);
    this.body.poly([2, -18, 8, -26, 12, -16]).fill(0xef4444);
  }
}
