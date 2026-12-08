/**
 * Saves a Blob as a file.
 * Inside a sandboxed host frame (where <a download> is blocked) it uses the host's
 * `downloads` capability when one is provided; everywhere else it uses a normal link.
 */
type ClaudeHost = { use?: (name: string) => Promise<unknown> };

export async function saveBlob(blob: Blob, filename: string): Promise<void> {
  const host = (globalThis as { claude?: ClaudeHost }).claude;
  if (host?.use) {
    try {
      const dl = (await host.use("downloads")) as { save: (a: { filename: string; data: Blob }) => Promise<unknown> } | null;
      if (dl) {
        await dl.save({ filename, data: blob });
        return;
      }
    } catch {
      /* fall through to the normal link */
    }
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
