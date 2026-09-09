const EMPTY_EDIT = Object.freeze({});

// Placement inputs are read-only during one synchronous simulation/draw pass.
// Keep scene, route, collision and visibility checks outside this cache. A new
// pass discards every entry, so editor undo/redo and in-place changes between
// passes cannot leave stale placements. Calls outside run() are always fresh.
export const createJourneyPlacementCache = () => {
  let activeCache = null;

  const apply = (normalize, source, edit) => {
    // Match the existing editor callers' `edit || {}` fallback, including a
    // cleared or imported null entry, without allocating an empty object.
    const placementEdit = edit || EMPTY_EDIT;
    if (!activeCache || !source || typeof source !== 'object') {
      return normalize(source, placementEdit);
    }

    let sources = activeCache.get(normalize);
    if (!sources) {
      sources = new WeakMap();
      activeCache.set(normalize, sources);
    }
    const cached = sources.get(source);
    if (cached && cached.edit === placementEdit) return cached.value;

    // Always normalize a cache miss, including an absent edit: some placement
    // normalizers supply defaults or validate the original source itself.
    const value = normalize(source, placementEdit);
    sources.set(source, { edit: placementEdit, value });
    return value;
  };

  const run = (callback) => {
    if (activeCache) return callback();
    activeCache = new Map();
    try {
      return callback();
    } finally {
      activeCache = null;
    }
  };

  return { apply, run };
};
