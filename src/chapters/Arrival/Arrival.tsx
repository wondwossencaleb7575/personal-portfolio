import { ChapterWrapper } from "@/components/layout/ChapterWrapper";
import { SceneSlot } from "@/components/three/SceneSlot";
import { ArrivalContent } from "./ArrivalContent";
import { HeroTimeline } from "./HeroTimeline";

/**
 * 01 — The Arrival: the cinematic 3D hero.
 *
 *   HeroTimeline     client boundary; pins and runs ArrivalAnimations
 *   ├─ SceneSlot     lazy WebGL scene (the eagle in flight) or its static fallback
 *   └─ ArrivalContent server-rendered words for the five stages
 *
 * Self-contained: the chapter's layout (arrival.css), choreography
 * (ArrivalAnimations.ts) and copy all live in this folder; the 3D world lives
 * in components/three and lib/three, connected only through `heroState`.
 */
export function Arrival() {
  return (
    <ChapterWrapper id="arrival" layout="pinned">
      <HeroTimeline className="arrival">
        <div data-hero="scene" className="arrival__scene">
          <div className="arrival__scene-sticky">
            <SceneSlot />
          </div>
        </div>
        <ArrivalContent />
      </HeroTimeline>
    </ChapterWrapper>
  );
}
