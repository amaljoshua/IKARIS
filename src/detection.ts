export type Detection = { bbox: [number, number, number, number]; class: string; score: number; trackId?: number; displayNumber?: number };
export function filtered(items: Detection[], threshold: number, query: string) {
  return items.filter(d => d.score >= threshold && d.class.toLowerCase().includes(query.trim().toLowerCase()));
}
export function formatCsv(items: Detection[]) {
  return ['class,confidence,x,y,width,height', ...items.map(d => ['"' + d.class.replace(/"/g, '""') + '"', d.score, ...d.bbox].join(','))].join('\n');
}
