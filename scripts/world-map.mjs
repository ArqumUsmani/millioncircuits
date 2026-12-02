#!/usr/bin/env node
// Builds the dotted world map for About → "Where we ship from", once, at dev time:
//   · public/world-dots.svg: the land as dots (a static image, cached, no JS)
//   · data/world-routes.json: the origin (USA) and destinations in the map's own
//     coordinates, so the animated flight paths line up with the dots exactly.
//
//   npm run map
//
// Destinations are illustrative of "worldwide", not a list of offices or lanes.
import fs from "node:fs";
import DottedMap from "dotted-map";

const map = new DottedMap({
  height: 64,
  grid: "diagonal",
  // Without Antarctica and the far north: the shipping world.
  region: { lat: { min: -56, max: 76 }, lng: { min: -170, max: 190 } },
});

const ORIGIN = { lat: 38.5, lng: -90 }; // the USA (no city implied)
const DESTINATIONS = [
  { lat: 51.5, lng: -0.1 }, // UK
  { lat: 50.1, lng: 8.7 }, // Germany
  { lat: 25.2, lng: 55.3 }, // UAE
  { lat: 1.35, lng: 103.8 }, // Singapore
  { lat: 35.7, lng: 139.7 }, // Japan
  { lat: -33.9, lng: 151.2 }, // Australia
  { lat: -23.5, lng: -46.6 }, // Brazil
  { lat: -26.2, lng: 28.0 }, // South Africa
  { lat: 19.4, lng: -99.1 }, // Mexico
  { lat: 19.1, lng: 72.9 }, // India
];

// The library writes one <circle> per dot (~200 KB). One path of zero-length round-capped
// segments draws the same dots at a fifth of the size.
const viewBox = map.getSVG({}).match(/viewBox="([^"]+)"/)[1].split(/\s+/).map(Number);
const d = map
  .getPoints()
  .map((p) => `M${+p.x.toFixed(2)} ${+p.y.toFixed(2)}h0`)
  .join("");
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${viewBox[2]} ${viewBox[3]}" width="${viewBox[2] * 10}" height="${viewBox[3] * 10}"><path d="${d}" fill="none" stroke="#b7c5d5" stroke-width="0.5" stroke-linecap="round"/></svg>\n`;
const pin = (p) => {
  const { x, y } = map.getPin(p);
  return { x: +x.toFixed(2), y: +y.toFixed(2) };
};

fs.writeFileSync("public/world-dots.svg", svg);
fs.writeFileSync(
  "data/world-routes.json",
  JSON.stringify({ width: viewBox[2], height: viewBox[3], origin: pin(ORIGIN), destinations: DESTINATIONS.map(pin) }, null, 2) + "\n",
);
console.log(`world-dots.svg: ${(svg.length / 1024).toFixed(1)} KB, ${viewBox[2]}×${viewBox[3]}; ${DESTINATIONS.length} routes`);
