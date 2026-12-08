import "server-only";

import { lookup } from "node:dns/promises";
import { get } from "node:https";
import { BlockList } from "node:net";
import { parseDocument, DomUtils } from "htmlparser2";
import { getDocumentProxy } from "unpdf";
import type { SourceDocument } from "./market-demand";

const nonPublic = new BlockList();
for (const [address, prefix] of [
  ["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8],
  ["169.254.0.0", 16], ["172.16.0.0", 12], ["192.0.0.0", 24], ["192.0.2.0", 24],
  ["192.168.0.0", 16], ["198.18.0.0", 15], ["198.51.100.0", 24], ["203.0.113.0", 24],
  ["224.0.0.0", 4], ["240.0.0.0", 4],
] as const) nonPublic.addSubnet(address, prefix);

const maxBytes = 12 * 1024 * 1024;

type HtmlDocument = ReturnType<typeof parseDocument>;

function htmlText(node: HtmlDocument | HtmlDocument["children"][number]): string {
  if (node.type === "text") return node.data;
  return "children" in node ? node.children.map(htmlText).join(" ") : "";
}

async function download(url: URL, signal: AbortSignal, redirects = 0): Promise<{ bytes: Buffer; type: string }> {
  if (url.protocol !== "https:" || url.port || url.username || url.password) throw new Error("Unsupported source URL.");
  const { address } = await lookup(url.hostname, { family: 4 });
  if (nonPublic.check(address)) throw new Error("Non-public source address.");

  return new Promise((resolve, reject) => {
    const request = get({
      // Connect to the checked address while retaining the source hostname for TLS and HTTP.
      hostname: address,
      servername: url.hostname,
      path: url.pathname + url.search,
      headers: { Host: url.host, Accept: "text/html, text/plain, application/pdf" },
      signal,
    }, (response) => {
      const status = response.statusCode ?? 0;
      const location = response.headers.location;
      if ([301, 302, 303, 307, 308].includes(status) && redirects < 2 && location) {
        response.destroy();
        try {
          resolve(download(new URL(location, url), signal, redirects + 1));
        } catch (error) {
          reject(error);
        }
        return;
      }
      if (status !== 200 || Number(response.headers["content-length"]) > maxBytes) {
        response.destroy();
        reject(new Error("Source is unavailable or too large."));
        return;
      }
      const chunks: Buffer[] = [];
      let size = 0;
      response.on("data", (chunk: Buffer) => {
        size += chunk.length;
        if (size > maxBytes) response.destroy(new Error("Source is too large."));
        else chunks.push(chunk);
      });
      response.on("error", reject);
      response.on("end", () => resolve({ bytes: Buffer.concat(chunks), type: response.headers["content-type"] ?? "" }));
    });
    request.on("error", reject);
  });
}

async function pdfDocument(bytes: Buffer, url: URL): Promise<SourceDocument> {
  const pdf = await getDocumentProxy(new Uint8Array(bytes), { isEvalSupported: false });
  try {
    async function readPage(pageNumber: number) {
      const page = await pdf.getPage(pageNumber);
      const { items } = await page.getTextContent();
      const text = items.map((item) => "str" in item ? item.str : "").join(" ");
      page.cleanup();
      return text;
    }
    const page = Number(new URLSearchParams(url.hash.slice(1)).get("page"));
    const nearby = page > 0 && page <= pdf.numPages ? [page, page + 1, page - 1].filter((number) => number > 0 && number <= pdf.numPages) : [];
    const pages = [...new Set([...nearby, ...Array.from({ length: Math.min(pdf.numPages, 50) }, (_, index) => index + 1)])];
    const sections = [];
    for (const number of pages) sections.push({ text: await readPage(number), page: number });
    return { context: await readPage(1), sections };
  } finally {
    await pdf.destroy();
  }
}

export async function readMarketSource(source: string, signal: AbortSignal): Promise<SourceDocument | null> {
  try {
    const url = new URL(source);
    const { bytes, type } = await download(url, AbortSignal.any([signal, AbortSignal.timeout(8_000)]));
    if (bytes.subarray(0, 5).toString() === "%PDF-") return await pdfDocument(bytes, url);
    if (type.startsWith("text/plain")) return { context: "", sections: [{ text: bytes.toString("utf8").slice(0, 500_000) }] };
    if (!type.startsWith("text/html")) return null;
    const dom = parseDocument(bytes.toString("utf8"));
    for (const element of DomUtils.getElementsByTagName((name) => ["script", "style", "noscript", "nav", "footer", "template"].includes(name), dom)) {
      DomUtils.removeElement(element);
    }
    const title = DomUtils.getElementsByTagName("title", dom, true, 1)[0];
    const main = DomUtils.getElementsByTagName("main", dom, true, 1)[0] ?? dom;
    return { context: title ? htmlText(title) : "", sections: [{ text: htmlText(main).slice(0, 500_000) }] };
  } catch {
    return null;
  }
}
