// Roman's camera filters. Each one lets through a different range of light.

/** The deep field's filters, shortest wavelength first. */
export const DEEP_FIELD_FILTERS = ['f106', 'f129', 'f146', 'f213'];

/** Lets through light from 0.93 to 2 microns, far more than the others, so its picture is the cleanest. */
export const WIDE_FILTER = 'f146';

export const FILTERS = {
  f062: { name: 'F062', microns: 0.62, colour: '#4f7dff' },
  f106: { name: 'F106', microns: 1.06, colour: '#4f7dff' },
  f129: { name: 'F129', microns: 1.29, colour: '#46cf62' },
  f146: { name: 'F146', microns: 1.46, colour: '#cfc9dc' },
  f158: { name: 'F158', microns: 1.58, colour: '#46cf62' },
  f184: { name: 'F184', microns: 1.84, colour: '#ff5a44' },
  f213: { name: 'F213', microns: 2.13, colour: '#ff5a44' },
};
