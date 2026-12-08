import type { Sop } from "@/lib/schema";

/**
 * Browser-side PDF creation. @react-pdf/renderer is imported lazily so it is
 * only downloaded when the user reaches the preview stage.
 */
export async function generatePdfBlob(sop: Sop): Promise<Blob> {
  const [{ pdf }, { SopDocument }, { registerFonts }] = await Promise.all([
    import("@react-pdf/renderer"),
    import("./SopDocument"),
    import("./fonts"),
  ]);
  // resolved against the page URL so it also works when the app is hosted under a sub-path
  registerFonts(new URL("fonts", document.baseURI).href.replace(/\/$/, ""));
  return pdf(<SopDocument sop={sop} />).toBlob();
}
