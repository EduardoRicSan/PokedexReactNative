/**
 * `jest-expo`'s preset already ships a correct, SDK-tracked
 * `transformIgnorePatterns` for React Native/Expo's ESM packages --
 * duplicating it by hand here would silently drift out of date every
 * time Expo adds a new package to that list. We only add what's
 * actually specific to this project: which folders count for coverage.
 */
module.exports = {
  preset: 'jest-expo',
  collectCoverageFrom: ['src/domain/**/*.{ts,tsx}', 'src/data/**/*.{ts,tsx}', '!**/*.d.ts'],
};
