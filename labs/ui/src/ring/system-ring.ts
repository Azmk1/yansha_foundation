// The lab is a pure consumer: the System Ring's canonical implementation
// lives in @yansha-os/ui (packages/ui/src/navigation). This module exists so
// the lab's relative imports keep resolving while demonstrating consumption
// through the package's public surface.
export {
  clampToViewport,
  findItem,
  itemAngle,
  resolveNavigation,
  ringStep,
  shouldSummonRing,
  stepDegrees,
  type Placement,
  type RingPosition,
  type SystemRingItem,
} from "@yansha-os/ui";
