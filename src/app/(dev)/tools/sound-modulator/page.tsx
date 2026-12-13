import type { Metadata } from "next";
import { SoundModulator } from "./SoundModulator";

export const metadata: Metadata = {
  title: "Levi Terry's Developer Portfolio | Sound Modulator",
  description: "A sound modulator that allows you to process audio files.",
};

export default function SoundModulatorPage() {
  return <SoundModulator />;
}
