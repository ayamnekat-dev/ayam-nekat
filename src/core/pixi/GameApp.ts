import { Application, Container, Text } from "pixi.js";
import { Chicken } from "./Chicken";
import { ObstacleSystem } from "./Obstacle";
import { Road } from "./Road";
import { buildMultipliers, type RiskLevel } from "@/lib/gameConfig";

export type EngineState = {
  multipliers: number[];
  currentStep: number;
  crashed: boolean;
  playing: boolean;
  risk: RiskLevel;
};

export class GameApp {
  readonly app = new Application();
  private root = new Container();
  readonly road = new Road();
  readonly chicken = new Chicken();
  readonly obstacles = new ObstacleSystem();
  private logo?: Text;
  private help?: Text;
  private container: HTMLElement | null = null;
  private observer: ResizeObserver | null = null;
  private inited = false;
  private aborted = false;

  async mount(container: HTMLElement, risk: RiskLevel = "easy") {
    if (this.inited) return;
    this.aborted = false;
    this.container = container;

    const size = this.measure();
    await this.app.init({
      width: size.width,
      height: size.height,
      background: 0x13112a,
      antialias: true,
      resolution: Math.min(window.devicePixelRatio || 1, 2),
      autoDensity: true,
    });

    if (this.aborted) {
      this.app.destroy(true, { children: true });
      return;
    }

    this.app.canvas.style.width = "100%";
    this.app.canvas.style.height = "100%";
    this.app.canvas.style.display = "block";
    container.appendChild(this.app.canvas);

    this.app.stage.addChild(this.root);
    this.root.addChild(this.road.view, this.road.labels, this.obstacles.view, this.chicken.view);

    this.logo = new Text({
      text: "AYAM NEKAT",
      style: {
        fill: 0xffe566,
        fontFamily: "Impact, system-ui",
        fontSize: 28,
        fontWeight: "900",
      },
    });
    this.logo.anchor.set(0.5, 0);
    this.root.addChild(this.logo);

    this.help = new Text({
      text: "?",
      style: { fill: 0xfacc15, fontSize: 22, fontWeight: "900" },
    });
    this.help.anchor.set(1, 0);
    this.root.addChild(this.help);

    this.road.setMultipliers(buildMultipliers(risk));
    this.inited = true;
    this.layout();
    this.chicken.reset(this.road.laneCenterX(0), this.screenHeight * 0.62);

    this.app.ticker.add((ticker) => {
      this.obstacles.tick(ticker.deltaMS);
      this.chicken.tick(ticker.deltaMS);
    });

    this.observer = new ResizeObserver(() => this.layout());
    this.observer.observe(container);
  }

  sync(state: EngineState) {
    if (!this.inited || this.aborted) return;
    this.road.setMultipliers(state.multipliers);
    this.layout();
    this.road.setProgress(state.currentStep, state.crashed);
    this.obstacles.setPlaying(state.playing);
    this.chicken.setCrashed(state.crashed);
    const x = this.road.laneCenterX(state.currentStep);
    this.chicken.groundY = this.screenHeight * 0.62;
    if (state.currentStep === 0) {
      this.chicken.reset(x, this.chicken.groundY);
      if (!state.playing) this.obstacles.reset();
    } else {
      this.chicken.moveTo(x);
    }
    if (state.crashed) this.obstacles.triggerCrash(state.currentStep);
  }

  destroy() {
    this.aborted = true;
    this.observer?.disconnect();
    this.observer = null;
    this.container = null;
    if (this.inited) {
      this.app.destroy(true, { children: true });
    }
    this.inited = false;
  }

  private get screenWidth() {
    return this.app.screen?.width || this.measure().width;
  }

  private get screenHeight() {
    return this.app.screen?.height || this.measure().height;
  }

  private measure() {
    const rect = this.container?.getBoundingClientRect();
    return {
      width: Math.max(320, Math.floor(rect?.width || 960)),
      height: Math.max(220, Math.floor(rect?.height || 360)),
    };
  }

  private layout = () => {
    if (!this.inited || this.aborted) return;
    const size = this.measure();
    this.app.renderer.resize(size.width, size.height);
    const w = this.screenWidth;
    const h = this.screenHeight;
    this.road.resize(w, h);
    this.obstacles.configure(
      this.road.lanes,
      this.road.startWidth,
      this.road.laneWidth,
      h,
    );
    if (this.logo) {
      this.logo.x = w / 2;
      this.logo.y = 10;
      this.logo.style.fontSize = Math.max(18, Math.min(32, w / 22));
    }
    if (this.help) {
      this.help.x = w - 16;
      this.help.y = 12;
    }
  };
}
