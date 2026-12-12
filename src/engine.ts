export interface Step {
  type: string;
  seconds: number;
  exercise?: string;
  video?: string;
  reps?: number;
  cue?: string;
  substeps?: {
    seconds: number;
    cue: string;
    turn?: string;
    exercise?: string;
  }[];
}
export function copyStep(step: Step): Step {
  return { ...step, substeps: step.substeps?.map((part) => ({ ...part })) };
}
export class Clock {
  steps: Step[];
  index = 0;
  offset = 0;
  running = false;
  private last = 0;
  private now: () => number;
  constructor(
    steps: Step[],
    now: () => number = () => performance.now() / 1000,
  ) {
    this.steps = steps.map(copyStep);
    this.now = now;
  }
  get current() {
    return this.steps[this.index];
  }
  get done() {
    return this.index >= this.steps.length;
  }
  get total() {
    return this.steps.reduce((n, s) => n + s.seconds, 0);
  }
  get elapsed() {
    return (
      this.steps.slice(0, this.index).reduce((n, s) => n + s.seconds, 0) +
      this.offset
    );
  }
  get remaining() {
    return this.total - this.elapsed;
  }
  get substep() {
    let time = this.offset;
    for (const part of this.current?.substeps ?? []) {
      time -= part.seconds;
      if (time < 0) return part;
    }
    const parts = this.current?.substeps;
    return parts?.[parts.length - 1];
  }
  get cue() {
    return this.substep?.cue ?? this.current?.cue;
  }
  get activeExercise() {
    return this.substep?.exercise ?? this.current?.exercise;
  }
  start() {
    if (!this.done && !this.running) {
      this.last = this.now();
      this.running = true;
    }
  }
  pause() {
    this.tick();
    this.running = false;
  }
  seek(index: number) {
    this.index = Math.max(0, Math.min(index, this.steps.length));
    this.offset = 0;
    this.last = this.now();
    if (this.done) this.running = false;
  }
  next() {
    this.seek(this.index + 1);
  }
  previous() {
    this.seek(this.index - 1);
  }
  restartStep() {
    this.seek(this.index);
  }
  restart() {
    this.seek(0);
    this.running = false;
  }
  extend(seconds = 15) {
    if (this.current && this.current.type !== "video")
      this.current.seconds += seconds;
  }
  mediaTime(seconds: number) {
    if (this.current?.type === "video" && this.running)
      this.offset = Math.max(0, Math.min(seconds, this.current.seconds));
  }
  tick() {
    if (!this.running || this.done) return;
    const now = this.now(),
      delta = Math.max(0, now - this.last);
    this.last = now;
    if (this.current.type === "video") return;
    this.offset += delta;
    while (!this.done && this.offset >= this.current.seconds) {
      this.offset -= this.current.seconds;
      this.index++;
      if (this.done) {
        this.running = false;
        this.offset = 0;
        break;
      }
      if (this.current.type === "video") {
        this.offset = 0;
        break;
      }
    }
  }
}
