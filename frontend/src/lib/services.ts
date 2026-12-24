export type Category = { categoryId: number; categoryName: string };
export type Service = {
  serviceId: number; serviceName: string; price: string; unit: string; duration: number; category: Category | null;
};

export const durationText = (hours: number) =>
  hours % 24 === 0 ? `${hours / 24} day(s)` : `${hours} hour(s)`;

export function groupServices(services: Service[]) {
  const groups: Record<string, Service[]> = {};
  for (const s of services) (groups[s.category?.categoryName ?? "Other"] ??= []).push(s);
  return Object.entries(groups);
}