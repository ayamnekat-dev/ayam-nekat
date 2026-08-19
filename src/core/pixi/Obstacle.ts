import { Container, Graphics } from "pixi.js";

type Car = {
  g: Graphics;
  lane: number;
  y: number;
  speed: number;
  color: number;
  dir: 1 | -1;
};

export class ObstacleSystem {
  readonly view = new Container();
  private cars: Car[] = [];
  private lanes = 15;
  private startWidth = 110;
  private laneWidth = 40;
  private height = 360;
  private playing = false;
  private crashLane: number | null = null;

  configure(lanes: number, startWidth: number, laneWidth: number, height: number) {
    this.lanes = lanes;
    this.startWidth = startWidth;
    this.laneWidth = laneWidth;
    this.height = height;
    if (this.cars.length === 0) this.spawnAll();
  }

  setPlaying(playing: boolean) {
    this.playing = playing;
  }

  triggerCrash(lane: number) {
    this.crashLane = lane;
  }

  reset() {
    this.crashLane = null;
    this.playing = false;
    for (const c of this.cars) c.g.destroy();
    this.cars = [];
    this.spawnAll();
  }

  tick(deltaMs: number) {
    const t = deltaMs / 16.6;
    for (const car of this.cars) {
      const boost = this.crashLane === car.lane ? 2.4 : this.playing ? 1.15 : 0.55;
      car.y += car.speed * car.dir * t * boost;
      if (car.y > this.height + 50) car.y = -60;
      if (car.y < -60) car.y = this.height + 50;
      car.g.y = car.y;
      car.g.x = this.startWidth + (car.lane - 1) * this.laneWidth + this.laneWidth / 2;
    }
  }

  private spawnAll() {
    const colors = [0x38bdf8, 0xf472b6, 0x22c55e, 0xfacc15, 0xfb7185, 0xa78bfa];
    for (let lane = 1; lane <= this.lanes; lane++) {
      const count = lane % 4 === 0 ? 2 : 1;
      for (let i = 0; i < count; i++) {
        const g = new Graphics();
        const color = colors[(lane + i) % colors.length];
        g.roundRect(-10, -18, 20, 36, 4).fill(color);
        g.roundRect(-8, -14, 6, 8, 1).fill(0x0f172a);
        g.roundRect(2, -14, 6, 8, 1).fill(0x0f172a);
        g.roundRect(-8, 8, 16, 4, 1).fill(0x111827);
        this.view.addChild(g);
        this.cars.push({
          g,
          lane,
          y: ((lane * 73 + i * 140) % (this.height + 80)) - 40,
          speed: 1.4 + (lane % 5) * 0.35,
          color,
          dir: lane % 2 === 0 ? 1 : -1,
        });
      }
    }
  }
}
