export function sitesEn(n: number) {
  return `${n} ${n === 1 ? "site" : "sites"}`;
}

export function sitesAr(n: number) {
  if (n === 1) return "موقع واحد";
  if (n === 2) return "موقعان";
  if (n >= 3 && n <= 10) return `${n} مواقع`;
  return `${n} موقعًا`;
}
