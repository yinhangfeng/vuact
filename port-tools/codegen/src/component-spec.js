function getR2VExports(entry) {
  return (entry.exports ?? []).filter((item) => item.handling === 'r2v');
}

function hasOwnKeys(value) {
  return value && typeof value === 'object' && Object.keys(value).length > 0;
}

function hasOptions(options) {
  return (
    hasOwnKeys(options?.slotsTransformConfig) ||
    hasOwnKeys(options?.vuePropsTransformConfig)
  );
}

function getComponentName(item) {
  return item.as ?? (item.name === 'default' ? 'DefaultComponent' : item.name);
}

function getConfigSource({ inferredOptions, manualOptions, review }) {
  const hasInferred = hasOptions(inferredOptions);
  const hasManual = hasOptions(manualOptions);
  if (review?.length) {
    return hasInferred || hasManual ? 'mixed' : 'manual-review';
  }
  if (hasInferred && hasManual) {
    return 'mixed';
  }
  if (hasManual) {
    return 'manual';
  }
  if (hasInferred) {
    return 'inferred';
  }
  return 'none';
}

function normalizeHintOptions(hint = {}) {
  return {
    ...(hasOwnKeys(hint.slotsTransformConfig)
      ? { slotsTransformConfig: hint.slotsTransformConfig }
      : {}),
    ...(hasOwnKeys(hint.vuePropsTransformConfig)
      ? { vuePropsTransformConfig: hint.vuePropsTransformConfig }
      : {}),
  };
}

export function createComponentSpecs({ sourcePackage, manifest }) {
  const specs = [];
  for (const entry of manifest.entries) {
    for (const item of getR2VExports(entry)) {
      const componentName = getComponentName(item);
      specs.push({
        componentName,
        exportName: item.name,
        isDefault: item.name === 'default',
        source: {
          packageName: sourcePackage,
          sourcePath: entry.sourcePath,
          exportName: item.name,
        },
        configSource: 'none',
      });
    }
  }
  return specs;
}

export function mergeComponentSpecs({
  componentSpecs,
  inferredHints = {},
  manualHints = {},
}) {
  return componentSpecs.map((spec) => {
    const inferredHint = inferredHints[spec.componentName] ?? {};
    const manualHint = manualHints[spec.componentName] ?? {};
    const inferredOptions = normalizeHintOptions(inferredHint);
    const manualOptions = normalizeHintOptions(manualHint);
    const options = {
      slotsTransformConfig: {
        ...(inferredOptions.slotsTransformConfig ?? {}),
        ...(manualOptions.slotsTransformConfig ?? {}),
      },
      vuePropsTransformConfig: {
        ...(inferredOptions.vuePropsTransformConfig ?? {}),
        ...(manualOptions.vuePropsTransformConfig ?? {}),
      },
    };
    if (!hasOwnKeys(options.slotsTransformConfig)) {
      delete options.slotsTransformConfig;
    }
    if (!hasOwnKeys(options.vuePropsTransformConfig)) {
      delete options.vuePropsTransformConfig;
    }

    const review = [
      ...(inferredHint.meta?.review ?? []),
      ...(manualHint.meta?.review ?? []),
    ];
    const inferred = inferredHint.meta?.inferred ?? [];
    const configSource = getConfigSource({
      inferredOptions,
      manualOptions,
      review,
    });

    return {
      ...spec,
      ...(hasOptions(options) ? { options } : {}),
      ...(manualHint.smoke ? { smoke: manualHint.smoke } : {}),
      configSource,
      ...(inferred.length ? { inferred } : {}),
      ...(review.length ? { review } : {}),
    };
  });
}
