// Links to the public archive (MAST), so everything drawn here can be traced to the file it came from.

const SEARCH_RESULTS = 'https://mast.stsci.edu/search/ui/#/roman_wfi/results';

/** Archive files are named <dataset>_<kind>.asdf. The dataset is what the archive lists. */
const datasetOf = fileName => fileName.replace(/_(coadd|uncal)\.asdf$/, '');

/** The archive's page for one dataset, or for every dataset that fits a pattern with * in it. */
const archivePage = dataset => `${SEARCH_RESULTS}?dataset_id=${encodeURIComponent(dataset)}&useStore=false`;

const linkToFile = fileName => ({ label: datasetOf(fileName), href: archivePage(datasetOf(fileName)) });

/** The part of the name that says which patch of sky it is, such as 052m38x64y61. */
const patchOf = fileName => datasetOf(fileName).split('_').at(-2);

/**
 * The files behind a picture of the sky, for the filters given. Some places were joined from several files. Each has
 * its own link, but after the first only the patch is written out, because the rest of the name is the same.
 */
export function skySources(field, filters = Object.keys(field.bands)) {
  return filters.flatMap(filter => {
    const { file, fileToTheNorth, otherFiles = [] } = field.bands[filter];
    const neighbours = otherFiles.map(name => ({ ...linkToFile(name), label: patchOf(name) }));
    return [linkToFile(file), ...(fileToTheNorth ? [linkToFile(fileToTheNorth)] : []), ...neighbours];
  });
}

export const detectorSources = deepField => [linkToFile(deepField.ramp.file)];

export const SCAN_SOURCES = [
  { label: 'all 1,728 pictures (programme 1400, pass 73, F129)', href: archivePage('r0140001073*_f129') },
];

/** One exposure is 18 pictures, one for each detector: r0140001073001001001_0001_wfi01_f129 and so on. */
export const exposurePage = detectorPictureName => archivePage(detectorPictureName.replace(/_wfi\d\d_/, '_*_'));
