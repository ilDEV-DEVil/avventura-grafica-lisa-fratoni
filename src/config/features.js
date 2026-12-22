import gameConfig from './story.json';

const PACKAGE_FEATURES = {
  1: { chapterSelection: true, mobileView: true, videos: false },
  2: { chapterSelection: false, mobileView: false, videos: false },
  3: { chapterSelection: true, mobileView: true, videos: true },
};

const currentPackage = gameConfig.package || 1;

export const features = PACKAGE_FEATURES[currentPackage] || PACKAGE_FEATURES[1];
