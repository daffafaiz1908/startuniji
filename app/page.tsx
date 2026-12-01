import { readFileSync } from "node:fs";
import path from "node:path";
import RegistrationFormController from "./components/RegistrationFormController";
import ImageSourceController from "./components/ImageSourceController";
import CarouselController from "./components/CarouselController";
import SmoothScrollController from "./components/SmoothScrollController";
import MapController from "./components/MapController";

function extractClonedBody(): string {
  const source = readFileSync(path.join(process.cwd(), "app", "cloned-page.html"), "utf8");
  const bodyStart = source.search(/<body\b[^>]*>/i);

  if (bodyStart === -1) {
    return source;
  }

  const openTagEnd = source.indexOf(">", bodyStart);
  const bodyEnd = source.toLowerCase().lastIndexOf("</body>");
  const inner = source.slice(openTagEnd + 1, bodyEnd === -1 ? source.length : bodyEnd);

  return inner
    .replace(/<script\b[\s\S]*?<\/script>/gi, "")
    .replace(/<noscript\b[\s\S]*?<\/noscript>/gi, "")
    .replace(/\sdata-px="[^"]*"/g, "")
    .replace(/\sdata-ub-ms-submit-id="[^"]*"/g, "")
    .replace(/\sdata-ub-[a-z0-9-]+="[^"]*"/gi, "");
}

function extractStyle(source: string, pageType: string): string {
  const pattern = new RegExp(`<style\\b(?=[^>]*data-page-type="${pageType}")[^>]*>([\\s\\S]*?)</style>`, "i");
  return source.match(pattern)?.[1] ?? "";
}

const clonedPageSource = readFileSync(path.join(process.cwd(), "app", "cloned-page.html"), "utf8");
function extractAdditionalStyles(source: string): string {
  const styles: string[] = [];
  const pattern = /<style\b([^>]*)>([\s\S]*?)<\/style>/gi;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(source)) !== null) {
    const attributes = match[1];
    const content = match[2];

    if (attributes.includes("data-page-type") || attributes.includes("title=\"page-styles\"")) continue;
    if (content.includes("animation:none!important") && content.includes("transition:none!important")) continue;

    styles.push(content);
  }

  return styles.join("\n");
}

const clonedPageStyles = `${extractStyle(clonedPageSource, "main_desktop")}${extractStyle(clonedPageSource, "main_mobile")}${extractAdditionalStyles(clonedPageSource)}`;
const clonedPage = `${extractClonedBody()}<style>${clonedPageStyles}</style>`;

export default function Home() {
  return (
    <main id="content" className="uniji-clone">
      <div dangerouslySetInnerHTML={{ __html: clonedPage }} />
      <RegistrationFormController />
      <ImageSourceController />
      <CarouselController />
      <SmoothScrollController />
      <MapController />
    </main>
  );
}
