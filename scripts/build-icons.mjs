// Turns the brand SVG files into things the app can use, without changing any shape:
//   icons/icon-NAME-dark.svg  ->  src/data/icons.tsx   (used by AppIcon)
//   logo-dark.svg             ->  favicon, Apple icon and web app icons on #17191E
// Run with: npm run icons
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import sharp from "sharp";

const OUTLINE = "#F4F5F7";
const FEATURE = {
  "#7FB2F5": "water",
  "#F2C36B": "meals",
  "#B9A5F5": "mood",
  "#F59A83": "workout",
  "#74C7C2": "crew",
};

const inner = (svg) => svg.replace(/^[^]*?<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");
const jsx = (s) => s.replace(/stroke-(\w)/g, (_, c) => `stroke${c.toUpperCase()}`);

const entries = readdirSync("icons")
  .filter((file) => file.endsWith("-dark.svg"))
  .map((file) => {
    const name = file.slice("icon-".length, -"-dark.svg".length);
    const shapes = inner(readFileSync(`icons/${file}`, "utf8")).match(/<[^>]+\/>/g);
    // The road is the one shape with a transform. Everything else is the outline.
    const roads = shapes.filter((s) => s.includes("transform="));
    const outline = shapes.filter((s) => !s.includes("transform="));
    const hex = roads[0]?.match(/fill="(#\w+)"/)[1];
    if (roads.length !== 1 || !FEATURE[hex]) throw new Error(`Unexpected shapes in ${file}`);
    const line = (s) => `        ${jsx(s)}`;
    return `  ${name}: {
    feature: "${FEATURE[hex]}",
    outline: (
      <>
${outline.map((s) => line(s.replaceAll(OUTLINE, "currentColor"))).join("\n")}
      </>
    ),
    road: (
${line(roads[0].replace(hex, "currentColor")).slice(2)}
    ),
  },`;
  });

writeFileSync(
  "src/data/icons.tsx",
  `// Made by scripts/build-icons.mjs from the files in /icons. Do not edit by hand.
export const ICONS = {
${entries.join("\n")}
} as const;
`,
);

const logo = inner(readFileSync("logo-dark.svg", "utf8"));
const appIcon = (radius) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none"><rect width="100" height="100" rx="${radius}" fill="#17191E"/><g transform="translate(16 16) scale(.68)">${logo}</g></svg>`;

const png = (size, file) =>
  sharp(Buffer.from(appIcon(0)), { density: 600 }).resize(size, size).png().toFile(file);

writeFileSync("src/app/icon.svg", appIcon(22));
await Promise.all([
  png(180, "src/app/apple-icon.png"),
  png(192, "public/icon-192.png"),
  png(512, "public/icon-512.png"),
]);
console.log(`${entries.length} icons and 4 app icons written`);
