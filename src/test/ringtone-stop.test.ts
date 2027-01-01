import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/** Just enough of Web Audio to follow which sounds still have a way to the speaker. */
class FakeNode {
  outs = new Set<FakeNode>();
  connect(target: FakeNode) {
    this.outs.add(target);
  }
  disconnect() {
    this.outs.clear();
  }
}
class FakeGain extends FakeNode {
  gain = {
    value: 1,
    cancelScheduledValues: () => {},
    setValueAtTime: (v: number) => void (this.gain.value = v),
    linearRampToValueAtTime: (v: number) => void (this.gain.value = v),
    exponentialRampToValueAtTime: (v: number) => void (this.gain.value = v),
  };
}
class FakeOscillator extends FakeNode {
  type = "";
  frequency = { value: 0 };
  start() {}
  stop() {}
}
let oscillators: FakeOscillator[] = [];
const destination = new FakeNode();
class FakeAudioContext {
  state = "running";
  currentTime = 0;
  destination = destination;
  createGain = () => new FakeGain();
  createOscillator = () => {
    const osc = new FakeOscillator();
    oscillators.push(osc);
    return osc;
  };
}
const audible = (node: FakeNode): boolean =>
  node === destination ||
  (!(node instanceof FakeGain && node.gain.value === 0) && [...node.outs].some(audible));

beforeEach(() => {
  oscillators = [];
  vi.useFakeTimers();
  vi.resetModules();
  vi.stubGlobal("AudioContext", FakeAudioContext);
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

async function ringThenStop() {
  const ringtone = await import("@/lib/ringtone");
  ringtone.startRingtone();
  ringtone.stopRingtone();
  vi.advanceTimersByTime(2000);
  return ringtone;
}

describe("SPH-T02 ringtone stop", () => {
  it("condition 3: nothing already scheduled reaches the speaker after stopping", async () => {
    await ringThenStop();
    expect(oscillators.length).toBeGreaterThan(0);
    expect(oscillators.filter(audible)).toHaveLength(0);
  });

  it("condition 3: the next ring is heard", async () => {
    const ringtone = await ringThenStop();
    const before = oscillators.length;
    ringtone.startRingtone();
    const fresh = oscillators.slice(before);
    expect(fresh.length).toBeGreaterThan(0);
    expect(fresh.every(audible)).toBe(true);
    ringtone.stopRingtone();
  });
});
