/** Registry of movement patterns used by the exercise library. */

import { type PoseSpec } from "../rig";
import { S, both, demo, feet, standing, type Demo } from "../kit";
import * as upper from "./upper";
import * as lower from "./lower";
import * as core from "./core";
import * as flow from "./flow";

export type { Demo, Frame, View } from "../kit";

/** Anatomical standing pose for the muscle explorer. */
export function anatomyPose(): PoseSpec {
  return {
    root: standing(),
    hands: both((s) => ({ at: [S(s) * 0.33, -0.39, 0.02], pole: [S(s) * 0.3, 0, -1], palm: [-S(s) * 0.15, 0, 1], space: "chest" as const })),
    feet: feet({ stance: 0.13, toe: 0.12 }),
  };
}

export function stand(): Demo {
  return demo(() => ({ pose: anatomyPose(), props: [], u: 0 }), { view: "front", period: 4 });
}

export const PATTERNS = {
  stand,
  benchPress: upper.benchPress,
  fly: upper.fly,
  machinePress: upper.machinePress,
  pushUp: upper.pushUp,
  pecDeck: upper.pecDeck,
  pullover: upper.pullover,
  pullUp: upper.pullUp,
  pulldown: upper.pulldown,
  straightArmPulldown: upper.straightArmPulldown,
  row: upper.row,
  seatedRow: upper.seatedRow,
  oneArmRow: upper.oneArmRow,
  overheadPress: upper.overheadPress,
  raise: upper.raise,
  uprightRow: upper.uprightRow,
  facePull: upper.facePull,
  curl: upper.curl,
  pushdown: upper.pushdown,
  overheadExt: upper.overheadExt,
  skullCrusher: upper.skullCrusher,
  benchDip: upper.benchDip,
  kickback: upper.kickback,
  machineTriExt: upper.machineTriExt,
  squat: lower.squat,
  thruster: lower.thruster,
  hackSquat: lower.hackSquat,
  sissySquat: lower.sissySquat,
  hinge: lower.hinge,
  kbSwing: lower.kbSwing,
  hyper: lower.hyper,
  legExtension: lower.legExtension,
  legCurl: lower.legCurl,
  legPress: lower.legPress,
  lunge: lower.lunge,
  stepUp: lower.stepUp,
  nordic: lower.nordic,
  ballCurl: lower.ballCurl,
  hipThrust: lower.hipThrust,
  cableLeg: lower.cableLeg,
  calfRaise: lower.calfRaise,
  carry: lower.carry,
  crunch: core.crunch,
  hangingLegRaise: core.hangingLegRaise,
  cableCrunch: core.cableCrunch,
  abWheel: core.abWheel,
  plank: core.plank,
  deadBug: core.deadBug,
  russianTwist: core.russianTwist,
  birdDog: core.birdDog,
  pallof: core.pallof,
  woodchop: core.woodchop,
  burpee: core.burpee,
  cleanPress: core.cleanPress,
  manMaker: core.manMaker,
  battleRopes: core.battleRopes,
  wristCurl: core.wristCurl,
  hold: core.hold,
  wristRoller: core.wristRoller,
  shrug: core.shrug,
  yoga: flow.yoga,
  run: flow.run,
} as const;

export type PatternId = keyof typeof PATTERNS;

export function makeDemo(id: PatternId, params?: Record<string, unknown>): Demo {
  return (PATTERNS[id] as (p?: unknown) => Demo)(params ?? {});
}
