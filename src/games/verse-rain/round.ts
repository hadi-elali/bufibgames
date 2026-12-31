export const verseRainSpeeds = ['slow', 'normal', 'still'] as const;
export type VerseRainSpeed = typeof verseRainSpeeds[number];

export function isVerseRainSpeed(value: unknown): value is VerseRainSpeed {
  return verseRainSpeeds.some(speed => speed === value);
}

export function mixVerseIndices(count: number) {
  const indices = Array.from({ length: count }, (_, index) => index);
  for (let index = count - 1; index > 0; index--) {
    const swap = Math.floor(Math.random() * (index + 1));
    [indices[index], indices[swap]] = [indices[swap], indices[index]];
  }
  if (count > 1 && indices.every((value, index) => value === index)) {
    [indices[0], indices[1]] = [indices[1], indices[0]];
  }
  return indices;
}
