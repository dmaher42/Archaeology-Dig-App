import { ROME_SECTION_BACKGROUND_PACKS } from './rome/romeBackgroundAssets.js';

export const DESERT_BACKGROUND_ATLAS_BASE_PATH = 'assets/expedition/backgrounds/desert-entry/';
export const DESERT_BACKGROUND_ATLAS_JSON = `${DESERT_BACKGROUND_ATLAS_BASE_PATH}desert-entry-parallax-pack.json`;
export const DESERT_ENTRY_V3_CANDIDATE_BACKGROUND_ATLAS_BASE_PATH = 'assets/expedition/backgrounds/desert-entry/_review-parallax-layers-2026-06-29/';
export const DESERT_ENTRY_V3_CANDIDATE_BACKGROUND_ATLAS_JSON = `${DESERT_ENTRY_V3_CANDIDATE_BACKGROUND_ATLAS_BASE_PATH}desert-entry-v3-production-parallax-pack.json`;
export const DESERT_ENTRY_V3_CANDIDATE_URL_PARAM = 'desertEntryBg';
export const CATACOMBS_BACKGROUND_ATLAS_BASE_PATH = 'assets/expedition/backgrounds/catacombs/';
export const CATACOMBS_BACKGROUND_ATLAS_JSON = `${CATACOMBS_BACKGROUND_ATLAS_BASE_PATH}catacombs-parallax-pack.json`;
export const RUINED_TEMPLE_BACKGROUND_ATLAS_BASE_PATH = 'assets/expedition/backgrounds/ruined-temple/';
export const RUINED_TEMPLE_BACKGROUND_ATLAS_JSON = `${RUINED_TEMPLE_BACKGROUND_ATLAS_BASE_PATH}ruined-temple-parallax-pack.json`;
export const ESCAPE_BACKGROUND_ATLAS_BASE_PATH = 'assets/expedition/backgrounds/escape-sequence/';
export const ESCAPE_BACKGROUND_ATLAS_JSON = `${ESCAPE_BACKGROUND_ATLAS_BASE_PATH}escape-sequence-parallax-pack.json`;
export const DIG_SITE_BACKGROUND_ATLAS_BASE_PATH = 'assets/expedition/backgrounds/dig-site-entrance/';
export const DIG_SITE_BACKGROUND_ATLAS_JSON = `${DIG_SITE_BACKGROUND_ATLAS_BASE_PATH}base-camp-parallax-pack.json`;
export const CHINA_RIVER_VALLEY_BACKGROUND_ATLAS_BASE_PATH = 'assets/expedition/backgrounds/china-river-valley/';
export const CHINA_RIVER_VALLEY_BACKGROUND_ATLAS_JSON = `${CHINA_RIVER_VALLEY_BACKGROUND_ATLAS_BASE_PATH}china-river-valley-parallax-pack.json`;

export const EXPECTED_DESERT_BACKGROUND_KEYS = [
  'skyLight',
  'farPyramids',
  'distantCliffs',
  'midNecropolisRuins',
  'groundBacking',
  'groundTransition',
  'groundLane',
  'foregroundRubble',
  'foregroundDepth',
];

export const EXPECTED_DESERT_ENTRY_REFRESH_BACKGROUND_KEYS = [
  ...EXPECTED_DESERT_BACKGROUND_KEYS,
  'dustHaze',
  'templeFoundationTransition',
  'desertSphinx',
];

export const DESERT_BACKGROUND_DEPTH_MODE = 'desert-entry-necropolis-layered-playable-route-v1';
export const JOURNEY_BACKGROUND_DEPTH_MODE = 'journey-section-parallax-v2';

export const EXPECTED_CHINA_RIVER_VALLEY_BACKGROUND_KEYS = [
  'skyLayer',
  'farMountains',
  'riverValley',
  'watchtowerRidge',
  'foregroundMist',
];

export const CHINA_RIVER_VALLEY_BACKGROUND_PACK = {
  id: 'china-river-valley',
  basePath: CHINA_RIVER_VALLEY_BACKGROUND_ATLAS_BASE_PATH,
  atlasPath: CHINA_RIVER_VALLEY_BACKGROUND_ATLAS_JSON,
  expectedKeys: EXPECTED_CHINA_RIVER_VALLEY_BACKGROUND_KEYS,
};

export const isDesertEntryV3CandidateEnabled = () => {
  if (!import.meta.env?.DEV || typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  return params.get(DESERT_ENTRY_V3_CANDIDATE_URL_PARAM) === 'v3';
};

export const getDesertEntryBackgroundPack = () => {
  if (!isDesertEntryV3CandidateEnabled()) {
    return {
      basePath: DESERT_BACKGROUND_ATLAS_BASE_PATH,
      atlasPath: DESERT_BACKGROUND_ATLAS_JSON,
      expectedKeys: EXPECTED_DESERT_ENTRY_REFRESH_BACKGROUND_KEYS,
    };
  }

  return {
    basePath: DESERT_ENTRY_V3_CANDIDATE_BACKGROUND_ATLAS_BASE_PATH,
    atlasPath: DESERT_ENTRY_V3_CANDIDATE_BACKGROUND_ATLAS_JSON,
    expectedKeys: EXPECTED_DESERT_BACKGROUND_KEYS,
    devCandidate: true,
  };
};

export const SECTION_BACKGROUND_PACKS = {
  'desert-entry': getDesertEntryBackgroundPack(),
  'ruined-temple': {
    basePath: RUINED_TEMPLE_BACKGROUND_ATLAS_BASE_PATH,
    atlasPath: RUINED_TEMPLE_BACKGROUND_ATLAS_JSON,
    expectedKeys: [
      'templeSky',
      'farTempleWalls',
      'distantTempleRuins',
      'midgroundTempleDoors',
      'foregroundTempleDust',
    ],
  },
  catacombs: {
    basePath: CATACOMBS_BACKGROUND_ATLAS_BASE_PATH,
    atlasPath: CATACOMBS_BACKGROUND_ATLAS_JSON,
    expectedKeys: [
      'undergroundAtmosphere',
      'farTunnelWalls',
      'distantCatacombs',
      'midgroundGlyphWalls',
      'foregroundMist',
    ],
  },
  'escape-sequence': {
    basePath: ESCAPE_BACKGROUND_ATLAS_BASE_PATH,
    atlasPath: ESCAPE_BACKGROUND_ATLAS_JSON,
    expectedKeys: [
      'dangerAtmosphere',
      'farCollapsingWalls',
      'distantRuinsDebris',
      'midgroundEscapeRuins',
      'foregroundDust',
    ],
  },
  'dig-site-entrance': {
    basePath: DIG_SITE_BACKGROUND_ATLAS_BASE_PATH,
    atlasPath: DIG_SITE_BACKGROUND_ATLAS_JSON,
    expectedKeys: [
      'skyLayer',
      'farBackground',
      'midBackground',
      'nearBaseCamp',
      'foregroundLayer',
    ],
  },
  'china-river-valley': CHINA_RIVER_VALLEY_BACKGROUND_PACK,
  ...ROME_SECTION_BACKGROUND_PACKS,
};

export const FUTURE_JOURNEY_BACKGROUND_PACKS = {
  'china-river-valley': CHINA_RIVER_VALLEY_BACKGROUND_PACK,
  ...ROME_SECTION_BACKGROUND_PACKS,
};

export const EGYPT_JOURNEY_BACKGROUND_SECTION_IDS = [
  'desert-entry',
  'ruined-temple',
  'catacombs',
  'escape-sequence',
  'dig-site-entrance',
];

export const createDesertBackgroundAssetState = () => ({
  packs: {},
  loaded: false,
  ready: false,
  failed: false,
  error: null,
  atlasPath: DESERT_BACKGROUND_ATLAS_JSON,
  atlasPaths: Object.fromEntries(
    Object.entries(SECTION_BACKGROUND_PACKS).map(([sectionId, pack]) => [sectionId, pack.atlasPath]),
  ),
});

const getRequestedBackgroundPacks = (sectionIds = null) => {
  if (!Array.isArray(sectionIds) || sectionIds.length === 0) {
    return Object.entries(SECTION_BACKGROUND_PACKS);
  }
  const requested = new Set(sectionIds.filter(Boolean));
  return Object.entries(SECTION_BACKGROUND_PACKS).filter(([sectionId]) => requested.has(sectionId));
};

export const getMissingDesertBackgroundAssets = (assets) => {
  const packEntries = assets?.packs && Object.keys(assets.packs).length > 0
    ? Object.entries(SECTION_BACKGROUND_PACKS).filter(([sectionId]) => assets.packs?.[sectionId])
    : Object.entries(SECTION_BACKGROUND_PACKS);
  return packEntries.flatMap(([sectionId, packConfig]) => {
    const pack = assets?.packs?.[sectionId];
    const regions = pack?.atlas?.regions || {};
    return packConfig.expectedKeys
      .filter(key => !regions[key])
      .map(key => `${sectionId}:${key}`);
  });
};

export const getSectionBackgroundAssets = (assets, sectionId) => {
  const pack = assets?.packs?.[sectionId];
  if (!pack?.loaded || pack.failed) return null;
  return pack;
};

export const getMissingSectionBackgroundAssets = (assets, sectionId) => {
  const packConfig = SECTION_BACKGROUND_PACKS[sectionId];
  if (!packConfig) return [];
  const pack = assets?.packs?.[sectionId];
  const regions = pack?.atlas?.regions || {};
  return packConfig.expectedKeys.filter(key => !regions[key]);
};

export const loadDesertBackgroundAssetPack = ({ baseUrl = '/', onUpdate, sectionIds = null }) => {
  let cancelled = false;
  const packEntriesToLoad = getRequestedBackgroundPacks(sectionIds);

  const loadSinglePack = ([sectionId, packConfig]) => {
    const atlasPath = `${baseUrl}${packConfig.atlasPath}`;
    return fetch(atlasPath)
      .then((response) => {
        if (!response.ok) throw new Error(`${sectionId} background atlas request failed: ${response.status}`);
        return response.json();
      })
      .then((atlas) => new Promise((resolve) => {
        const optionalMaskEntries = Object.entries(atlas?.optionalMasks || {})
          .map(([maskKey, mask]) => [maskKey, mask?.image])
          .filter(([, imageName]) => Boolean(imageName));
        const imageNames = Array.from(new Set([
          atlas.image,
          ...Object.values(atlas?.regions || {}).map(region => region?.image).filter(Boolean),
          ...optionalMaskEntries.map(([, imageName]) => imageName),
        ].filter(Boolean)));
        const loadImage = (imageName) => new Promise((imageResolve) => {
          const image = new Image();
          image.onload = () => imageResolve([imageName, { image, failed: false }]);
          image.onerror = () => imageResolve([imageName, { image: null, failed: true }]);
          image.src = `${baseUrl}${packConfig.basePath}${imageName}`;
        });
        Promise.all(imageNames.map(loadImage)).then((imageEntries) => {
          const images = Object.fromEntries(imageEntries.map(([imageName, result]) => [imageName, result.image]));
          const optionalMaskImageNames = new Set(optionalMaskEntries.map(([, imageName]) => imageName));
          const failedImages = imageEntries
            .filter(([imageName, result]) => result.failed && !optionalMaskImageNames.has(imageName))
            .map(([imageName]) => imageName);
          const failedMaskImages = imageEntries
            .filter(([imageName, result]) => result.failed && optionalMaskImageNames.has(imageName))
            .map(([imageName]) => imageName);
          const maskImages = Object.fromEntries(optionalMaskEntries.map(([maskKey, imageName]) => [maskKey, images[imageName] || null]));
          if (failedMaskImages.length > 0) {
            console.warn(`[Journey background] Optional mask image missing for ${sectionId}: ${failedMaskImages.join(', ')}. Rendering with polygon fallback or normal scene.`);
          }
          resolve([
            sectionId,
            {
              image: images[atlas.image] || null,
              images,
              maskImages,
              atlas,
              loaded: failedImages.length === 0,
              ready: failedImages.length === 0 && packConfig.expectedKeys.every(key => atlas?.regions?.[key]),
              failed: failedImages.length > 0,
              error: failedImages.length
                ? `${sectionId} background image failed to load: ${failedImages.join(', ')}.`
                : null,
              atlasPath: packConfig.atlasPath,
            },
          ]);
        });
      }))
      .catch((error) => [
        sectionId,
        {
          image: null,
          atlas: null,
          loaded: false,
          ready: false,
          failed: true,
          error: error?.message || `${sectionId} background assets failed to load.`,
          atlasPath: packConfig.atlasPath,
        },
      ]);
  };

  Promise.all(packEntriesToLoad.map(loadSinglePack)).then((packEntries) => {
    if (cancelled) return;
    const packs = Object.fromEntries(packEntries);
    const loadedPacks = Object.values(packs);
    onUpdate?.({
      ...createDesertBackgroundAssetState(),
      packs,
      loaded: loadedPacks.some(pack => pack.loaded),
      ready: loadedPacks.length > 0 && loadedPacks.every(pack => pack.ready && !pack.failed),
      failed: loadedPacks.some(pack => pack.failed),
      error: loadedPacks.filter(pack => pack.error).map(pack => pack.error).join(' | ') || null,
    });
  });

  return () => {
    cancelled = true;
  };
};

const getRegion = (assets, key) => assets?.atlas?.regions?.[key] || null;

export const createLayerGradeCanvas = (width, height) => {
  if (!width || !height) return null;
  if (typeof document !== 'undefined') {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    return canvas;
  }
  if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(width, height);
  return null;
};

export const hasLayerToneGrade = (grade = {}) => {
  const safeGrade = grade || {};
  return (
    (safeGrade.shadowLift ?? 0) > 0.001
    || (safeGrade.highlightClamp ?? 1) < 0.999
    || (safeGrade.dustHaze ?? 0) > 0.001
  );
};

export const applyLayerToneGrade = (ctx, width, height, grade = {}) => {
  const safeGrade = grade || {};
  const shadowLift = Math.max(0, Math.min(0.35, safeGrade.shadowLift ?? 0));
  const highlightClamp = Math.max(0.6, Math.min(1, safeGrade.highlightClamp ?? 1));
  const dustHaze = Math.max(0, Math.min(0.25, safeGrade.dustHaze ?? 0));

  if (shadowLift > 0.001) {
    ctx.save();
    ctx.globalCompositeOperation = 'source-atop';
    ctx.fillStyle = `rgba(178, 150, 103, ${shadowLift})`;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  if (highlightClamp < 0.999) {
    ctx.save();
    ctx.globalCompositeOperation = 'source-atop';
    ctx.fillStyle = `rgba(118, 92, 58, ${(1 - highlightClamp) * 0.42})`;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  if (dustHaze > 0.001) {
    ctx.save();
    ctx.globalCompositeOperation = 'source-atop';
    ctx.fillStyle = `rgba(219, 196, 151, ${dustHaze})`;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }
};

// Smooth drawing: the desert layers each carry a colour filter (sepia/saturate/contrast)
// and sometimes a tone grade. Re-running those on full-screen layers every frame is costly,
// so each layer is "baked" once into a cached copy with the same filter and grade applied,
// and later frames just draw that copy. Both steps are per-pixel colour changes, so the
// result matches the old per-frame path. Turn it off with ?smoothDraw=off in the address,
// or localStorage.setItem('ashaSmoothDrawing', 'off'), to compare against the old path.
const DESERT_LAYER_BAKE_LIMIT_PER_IMAGE = 4;
const bakedDesertLayerCache = new WeakMap();
let desertSmoothDrawingEnabled = null;

export const isDesertSmoothDrawingEnabled = () => {
  if (desertSmoothDrawingEnabled !== null) return desertSmoothDrawingEnabled;
  let enabled = true;
  try {
    if (typeof window !== 'undefined') {
      const param = new URLSearchParams(window.location?.search || '').get('smoothDraw');
      const stored = window.localStorage?.getItem?.('ashaSmoothDrawing');
      if (param === 'off' || param === '0' || (param === null && stored === 'off')) enabled = false;
    }
  } catch {
    enabled = true;
  }
  desertSmoothDrawingEnabled = enabled;
  return enabled;
};

// Playtest switches for comparing frame rates on real machines, for example ?houses=off.
// They only hide a layer while that word is in the address; normal play is unchanged.
export const isDesertPlaytestLayerHidden = (name) => {
  if (typeof window === 'undefined' || !name) return false;
  try {
    const value = new URLSearchParams(window.location?.search || '').get(name);
    return value === 'off' || value === '0';
  } catch {
    return false;
  }
};

const isBakeableImage = (image) => {
  if (!image || typeof image !== 'object') return false;
  if (typeof HTMLImageElement !== 'undefined' && image instanceof HTMLImageElement) {
    return image.complete && image.naturalWidth > 0;
  }
  return Number(image.width) > 0 && Number(image.height) > 0;
};

const getDesertLayerBakeKey = (region, filter, grade) => {
  const safeGrade = grade || {};
  return [
    region.x, region.y, region.w, region.h,
    filter || 'none',
    safeGrade.shadowLift ?? 0,
    safeGrade.highlightClamp ?? 1,
    safeGrade.dustHaze ?? 0,
  ].join('|');
};

const getBakedDesertLayer = (image, region, filter, grade) => {
  const graded = hasLayerToneGrade(grade);
  if ((!filter || filter === 'none') && !graded) return null;
  if (!region || !isDesertSmoothDrawingEnabled() || !isBakeableImage(image)) return null;
  let entries = bakedDesertLayerCache.get(image);
  if (!entries) {
    entries = new Map();
    bakedDesertLayerCache.set(image, entries);
  }
  const key = getDesertLayerBakeKey(region, filter, grade);
  const cached = entries.get(key);
  if (cached) return cached;

  const width = Math.max(1, Math.round(region.w));
  const height = Math.max(1, Math.round(region.h));
  const canvas = createLayerGradeCanvas(width, height);
  const bakeCtx = canvas?.getContext?.('2d');
  if (!bakeCtx) return null;
  if (filter && filter !== 'none') bakeCtx.filter = filter;
  bakeCtx.drawImage(image, region.x, region.y, region.w, region.h, 0, 0, width, height);
  bakeCtx.filter = 'none';
  if (graded) applyLayerToneGrade(bakeCtx, width, height, grade);

  const baked = { image: canvas, region: { x: 0, y: 0, w: width, h: height } };
  // The layer tuning panel can change filter values live; keep only a few recent bakes per image.
  while (entries.size >= DESERT_LAYER_BAKE_LIMIT_PER_IMAGE) {
    entries.delete(entries.keys().next().value);
  }
  entries.set(key, baked);
  return baked;
};

// Returns what to draw for a layer: the baked copy with no filter or grade left to apply,
// or the original image with its filter and grade when smooth drawing is off or unavailable.
export const resolveDesertLayerSource = (image, region, filter, grade) => {
  const baked = getBakedDesertLayer(image, region, filter, grade);
  if (baked) return { image: baked.image, region: baked.region, filter: null, grade: null, baked: true };
  return { image, region, filter, grade, baked: false };
};

export const drawDesertBackgroundLayer = (ctx, assets, key, dest, options = {}) => {
  if (!assets?.loaded) return false;
  const sourceRegion = getRegion(assets, key);
  if (!sourceRegion) return false;
  const sourceImage = sourceRegion.image ? assets.images?.[sourceRegion.image] : assets.image;
  if (!sourceImage) return false;

  const {
    canvasWidth,
    cameraX = 0,
    parallax = 0,
    alpha = 1,
    filter: requestedFilter = null,
    compositeOperation = null,
    grade: requestedGrade = null,
  } = options;
  const { y, height } = dest;
  const { image, region: drawRegion, filter, grade } = resolveDesertLayerSource(
    sourceImage, sourceRegion, requestedFilter, requestedGrade,
  );
  if (!canvasWidth || height <= 0) return false;

  const sourceRatio = drawRegion.w / drawRegion.h;
  const drawHeight = height;
  const drawWidth = Math.max(canvasWidth + 2, drawHeight * sourceRatio);
  const scroll = ((cameraX * parallax) % drawWidth + drawWidth) % drawWidth;
  let x = -scroll;

  const layerCanvas = hasLayerToneGrade(grade) ? createLayerGradeCanvas(canvasWidth, ctx.canvas?.height || 720) : null;
  const targetCtx = layerCanvas?.getContext?.('2d') || ctx;

  targetCtx.save();
  targetCtx.globalAlpha = alpha;
  if (filter) targetCtx.filter = filter;
  if (!layerCanvas && compositeOperation) targetCtx.globalCompositeOperation = compositeOperation;
  while (x > 0) x -= drawWidth - 1;
  for (; x < canvasWidth; x += drawWidth - 1) {
    targetCtx.drawImage(image, drawRegion.x, drawRegion.y, drawRegion.w, drawRegion.h, x, y, drawWidth + 1, drawHeight);
  }
  targetCtx.restore();

  if (layerCanvas) {
    applyLayerToneGrade(targetCtx, layerCanvas.width, layerCanvas.height, grade);
    ctx.save();
    if (compositeOperation) ctx.globalCompositeOperation = compositeOperation;
    ctx.drawImage(layerCanvas, 0, 0);
    ctx.restore();
  }
  return true;
};
