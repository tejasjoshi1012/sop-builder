import { SopBuilder } from "@/components/SopBuilder";

/** Same builder without the page chrome — for use inside an <iframe> on your website. */
export default function Embed() {
  return <SopBuilder embedded />;
}
