import type { Endpoint, Route } from "./route-fields";

export const propertyTypes = ["apartment", "house", "office"] as const;
export const liftSizes = ["unknown", "small", "standard", "large"] as const;
export const parkingOptions = ["unknown", "near", "far", "none"] as const;

export type Property = {
  type: typeof propertyTypes[number];
  floor: number;
  elevator: boolean;
  size: typeof liftSizes[number];
  parking: typeof parkingOptions[number];
};

export const inventory = {
  furniture: { sofa: 65, bed: 55, wardrobe: 85, table: 35, chair: 10, desk: 35, shelves: 40 },
  appliances: { fridge: 75, washer: 55, dryer: 45, dishwasher: 45, oven: 40 },
  large: { piano: 350, safe: 250, treadmill: 120, largeTv: 90 },
  fragile: { mirror: 35, artwork: 30, glass: 40, instrument: 55, antiques: 80 },
};

export type Quantities = Record<string, number>;

export function distanceKm({ from, to }: Route) {
  if (typeof from === "string" || typeof to === "string") return null;
  const radians = Math.PI / 180;
  const lat = (to.lat - from.lat) * radians;
  const lng = (to.lng - from.lng) * radians;
  const a = Math.sin(lat / 2) ** 2 +
    Math.cos(from.lat * radians) * Math.cos(to.lat * radians) * Math.sin(lng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(Math.min(1, a)));
}

export function hasFloorDetails(endpoint: Endpoint, property: Property) {
  return endpoint !== "to" || property.type !== "house";
}

function accessCost(endpoint: Endpoint, property: Property) {
  const typeFee = { apartment: 0, house: 80, office: 120 }[property.type];
  const parkingFee = { unknown: 0, near: 0, far: 80, none: 140 }[property.parking];
  if (!hasFloorDetails(endpoint, property)) return typeFee + parkingFee;
  const liftFee = { unknown: 0, small: 90, standard: 0, large: -30 }[property.size];
  const stairs = property.floor > 0 ? (property.elevator ? liftFee : 160) : 0;
  return typeFee + parkingFee + property.floor * 24 + stairs;
}

export function estimate(
  properties: Record<Endpoint, Property>, rooms: number, boxes: number, quantities: Quantities,
  serviceCount: number, km: number | null,
) {
  let base = 720 + rooms * 245 + boxes * 11 + serviceCount * 95 + (km ?? 0) * 4;
  base += accessCost("from", properties.from) + accessCost("to", properties.to);
  for (const group of Object.values(inventory)) {
    for (const [item, rate] of Object.entries(group)) {
      base += (quantities[item] ?? 0) * rate;
    }
  }
  return [0.91, 1, 1.13].map(factor => Math.round(base * factor / 10) * 10);
}
