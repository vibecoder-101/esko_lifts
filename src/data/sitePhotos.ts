/**
 * Photos attached to content that is stored in the database but has no photo
 * field of its own there. Drop a file into public/images and add a line here.
 */

/** Extra gallery photos, keyed by lift id. Shown after the lift's own gallery. */
export const EXTRA_GALLERY_PHOTOS: Partial<Record<string, string[]>> = {
  passenger: ['/images/passenger-lift-lobby.jpg'],
};

/** Cabin finish photos, keyed by finish name. Others show their colour swatch. */
export const CABIN_FINISH_PHOTOS: Partial<Record<string, string>> = {
  'Matte Black & Glass': '/images/cabin-matte-black.jpg',
};
