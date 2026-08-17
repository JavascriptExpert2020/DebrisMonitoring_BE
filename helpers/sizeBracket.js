"use strict";

/** Mirrors src/lib/constants.ts HTS_SIZE_BRACKETS + src/features/htsTickets/sizeBracket.ts. */
const HTS_SIZE_BRACKETS = [
  { label: '6"-12"', minInches: 6, maxInches: 12 },
  { label: '12"-24"', minInches: 12, maxInches: 24 },
  { label: '24"-36"', minInches: 24, maxInches: 36 },
  { label: '36"+', minInches: 36, maxInches: null },
];

const getSizeBracketLabel = (diameterInches) => {
  const bracket = HTS_SIZE_BRACKETS.find(
    (b) => diameterInches >= b.minInches && (b.maxInches === null || diameterInches < b.maxInches),
  );
  if (bracket) return bracket.label;
  return diameterInches < HTS_SIZE_BRACKETS[0].minInches
    ? HTS_SIZE_BRACKETS[0].label
    : HTS_SIZE_BRACKETS[HTS_SIZE_BRACKETS.length - 1].label;
};

module.exports = { HTS_SIZE_BRACKETS, getSizeBracketLabel };
