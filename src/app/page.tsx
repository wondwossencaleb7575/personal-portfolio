import { Arrival } from "@/chapters/Arrival/Arrival";
import { Arsenal } from "@/chapters/Arsenal/Arsenal";
import { Beyond } from "@/chapters/Beyond/Beyond";
import { Connection } from "@/chapters/Connection/Connection";
import { Identity } from "@/chapters/Identity/Identity";
import { Journey } from "@/chapters/Journey/Journey";
import { Vision } from "@/chapters/Vision/Vision";
import { Work } from "@/chapters/Work/Work";

/** The story, in order. Each chapter owns its layout and motion approach. */
export default function Home() {
  return (
    <>
      <Arrival />
      <Identity />
      <Journey />
      <Work />
      <Arsenal />
      <Vision />
      <Beyond />
      <Connection />
    </>
  );
}
