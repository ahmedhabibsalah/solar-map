export function metersPerPixel(latitude: number, zoom: number) {
  return (
    (40075016.686 * Math.cos((latitude * Math.PI) / 180)) / (512 * 2 ** zoom)
  );
}
