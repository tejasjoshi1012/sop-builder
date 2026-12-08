import path from "node:path";
import { renderToFile } from "@react-pdf/renderer";
import { SopDocument } from "../src/pdf/SopDocument";
import { registerFonts } from "../src/pdf/fonts";
import { emptySop, newStep, uid } from "../src/lib/schema";

registerFonts(path.resolve("public/fonts"));
const out = path.resolve("sample-output");

async function main() {
  // 1. completely blank
  await renderToFile(<SopDocument sop={emptySop()} />, `${out}/blank.pdf`);
  // 2. 45 steps with 12 sub-steps each, long text
  const s = emptySop();
  s.meta.title = "Stress test of a very long procedure title that goes on and on to test wrapping on the cover";
  s.meta.orgName = "Org";
  s.roles = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"].map((n) => ({ id: uid(), name: "Role " + n, duty: "does things" }));
  for (let i = 0; i < 45; i++) {
    const st = newStep(i % 5 === 2 ? "decision" : "action");
    st.title = `Step number ${i + 1} with a reasonably long title that needs to wrap in the map node box`;
    st.roleId = s.roles[i % 10].id;
    st.subSteps = Array.from({ length: 12 }, (_, j) => ({ id: uid(), text: `Sub step ${j + 1} describing exactly what to click and what to verify, with enough words to wrap onto a second line in the PDF layout.`, note: j === 3 ? "Be careful here" : "", noteKind: "warning" as const }));
    st.output = "Output"; st.tools = "Tool"; st.duration = "5 min"; st.qualityCheck = "check"; st.ifWrong = "escalate"; st.yes = "go"; st.no = "stop";
    s.steps.push(st);
  }
  s.meta.quickSheet = true;
  const t0 = Date.now();
  await renderToFile(<SopDocument sop={s} />, `${out}/stress.pdf`);
  console.log("stress ms", Date.now() - t0);
}
main().catch((e) => { console.error(e); process.exit(1); });
