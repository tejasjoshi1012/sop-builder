/**
 * Developer helper: renders the example SOPs to PDF without a browser.
 *   npm run sample-pdf            -> sample-output/*.pdf
 */
import path from "node:path";
import fs from "node:fs";
import { renderToFile } from "@react-pdf/renderer";
import { SopDocument } from "../src/pdf/SopDocument";
import { registerFonts } from "../src/pdf/fonts";
import { examples } from "../src/lib/examples";
import type { Sop } from "../src/lib/schema";

const out = path.resolve("sample-output");
fs.mkdirSync(out, { recursive: true });
registerFonts(path.resolve("public/fonts"));

/** Small Hindi / Gujarati / mixed-script SOPs used to prove font handling. */
function translated(base: Sop, lang: "hi" | "gu"): Sop {
  const s = structuredClone(base);
  const T = {
    hi: {
      title: "खरीद बिल की प्रक्रिया — Purchase Invoice",
      org: "शर्मा ट्रेडर्स प्रा. लि.",
      purpose: "यह सुनिश्चित करना कि हर सप्लायर बिल की जाँच, एंट्री और भुगतान सही और समय पर हो। राशि ₹5,000 से ऊपर के बिल।",
      step: ["बिल प्राप्त करें और रजिस्टर में दर्ज करें", "क्या यह बिल पहले से रजिस्टर में है?", "टैली प्राइम में बिल की एंट्री करें"],
      sub: "ईमेल खोलें और बिल का PDF सेव करें (Tally Prime में Voucher → Purchase)",
    },
    gu: {
      title: "ખરીદી બિલની પ્રક્રિયા — Purchase Invoice",
      org: "શર્મા ટ્રેડર્સ પ્રા. લિ.",
      purpose: "દરેક સપ્લાયર બિલની તપાસ, નોંધ અને ચુકવણી સાચી અને સમયસર થાય તે સુનિશ્ચિત કરવું. ₹5,000 થી ઉપરના બિલ.",
      step: ["બિલ મેળવો અને રજિસ્ટરમાં નોંધો", "શું આ બિલ પહેલેથી રજિસ્ટરમાં છે?", "ટેલી પ્રાઇમમાં બિલની એન્ટ્રી કરો"],
      sub: "ઇમેઇલ ખોલો અને બિલની PDF સેવ કરો (Tally Prime માં Voucher → Purchase)",
    },
  }[lang];
  s.meta.language = lang;
  s.meta.title = T.title;
  s.meta.orgName = T.org;
  s.purpose = T.purpose;
  s.steps = s.steps.slice(0, 3).map((st, i) => ({
    ...st,
    title: T.step[i],
    subSteps: st.subSteps.map((x, j) => (j === 0 ? { ...x, text: T.sub } : x)),
  }));
  return s;
}

async function main() {
  const [invoice, onboarding, complaint] = examples.map((e) => e.make());
  const jobs: [string, Sop][] = [
    ["invoice-en", invoice],
    ["invoice-en-condensed-quick", { ...invoice, meta: { ...invoice.meta, detail: "condensed", quickSheet: true } }],
    ["onboarding-en", onboarding],
    ["complaint-en", complaint],
    ["invoice-hi", translated(invoice, "hi")],
    ["invoice-gu", translated(invoice, "gu")],
  ];
  for (const [name, sop] of jobs) {
    const file = path.join(out, `${name}.pdf`);
    await renderToFile(<SopDocument sop={sop} />, file);
    console.log("wrote", file);
  }
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
