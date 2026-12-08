import { Faker, en } from "@faker-js/faker";

export function hash(str: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

export function seeded(key: string): Faker {
  const f = new Faker({ locale: [en] });
  f.seed(hash(key));
  return f;
}
