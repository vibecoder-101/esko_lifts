/** Rated load per person used across the site (kg). */
export const KG_PER_PERSON = 68;

/** Passenger sizes ESKO offers: even numbers only, starting at 6 persons. */
export const PASSENGER_SIZES = [6, 8, 10, 16, 20, 26];

/** Commercial and goods lifts start at 5 persons and go up to 1 ton. */
const LOAD_SIZES = [5, 6, 8, 10];

export const loadFor = (persons: number) => persons * KG_PER_PERSON;
export const capacityLabel = (persons: number) => `${persons} Persons (${loadFor(persons)} Kg)`;

/** Whether a row of the standard dimension table is a size ESKO offers. */
export const isOfferedSize = (persons: number) => persons >= 6 && persons % 2 === 0;

/** Capacities to choose from in the enquiry form for a given lift. */
export function capacityOptions(liftId?: string): string[] {
  switch (liftId) {
    case 'commercial':
    case 'goods':
      return [...LOAD_SIZES.map(capacityLabel), '1 Ton (1000 Kg)'];
    case 'hospital':
      return [16, 20, 26].map(capacityLabel);
    case 'home':
      return [capacityLabel(6)];
    case 'residential':
      return [6, 8, 10].map(capacityLabel);
    default:
      return [6, 8, 10, 16].map(capacityLabel);
  }
}
