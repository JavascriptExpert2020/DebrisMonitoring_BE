"use strict";

const PALETTE = ["#1F5C8B", "#B4622B", "#2E7D5B", "#7A4FA3", "#A33B4E", "#4A6572"];

const hashSeed = (seed) => {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  return hash;
};

/** Mirrors src/lib/placeholderImage.ts so seeded photos render without network dependency. */
const placeholderPhotoUrl = (seed, label) => {
  const color = PALETTE[hashSeed(seed) % PALETTE.length];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300">
    <rect width="100%" height="100%" fill="${color}"/>
    <text x="50%" y="50%" font-family="sans-serif" font-size="22" fill="white"
      text-anchor="middle" dominant-baseline="middle">${label}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

module.exports = { placeholderPhotoUrl };
