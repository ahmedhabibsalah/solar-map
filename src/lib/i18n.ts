function arabicCount(
  n: number,
  [one, two, few, many]: [string, string, string, string],
) {
  if (n === 1) return one;
  if (n === 2) return two;
  if (n >= 3 && n <= 10) return `${n} ${few}`;
  return `${n} ${many}`;
}

export const sitesEn = (n: number) => `${n} ${n === 1 ? "site" : "sites"}`;
export const sitesAr = (n: number) =>
  arabicCount(n, ["موقع واحد", "موقعان", "مواقع", "موقعًا"]);

export const areasEn = (n: number) => `${n} ${n === 1 ? "area" : "areas"}`;
export const areasAr = (n: number) =>
  arabicCount(n, ["منطقة واحدة", "منطقتان", "مناطق", "منطقة"]);

export const arraysEn = (n: number) => `${n} ${n === 1 ? "array" : "arrays"}`;
export const arraysAr = (n: number) =>
  arabicCount(n, ["مصفوفة واحدة", "مصفوفتان", "مصفوفات", "مصفوفة"]);

export const panelsEn = (n: number) => `${n} ${n === 1 ? "panel" : "panels"}`;
