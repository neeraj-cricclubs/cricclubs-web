module.exports = function (source) {
  // Remove TypeScript and Flow type definitions
  return source.replace(/export type .*;/g, "").replace(/import type .*;/g, "");
};
