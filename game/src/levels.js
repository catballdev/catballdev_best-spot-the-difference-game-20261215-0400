/**
 * Data-driven stage definitions and difference specifications for Twin Lanterns.
 * Each stage defines a parametric scene model; the altered right-hand panel is
 * produced purely by applying each difference's structured patch to a cloned model.
 */

export const SCENE_WIDTH = 600;
export const SCENE_HEIGHT = 540;

export const LEVELS = [
  {
    id: 'dusk-market',
    index: 0,
    title: 'Dusk Market',
    subtitle: 'Lantern-lit alley of tea stalls & hand-crafted wares',
    difficulty: 'EASY',
    diffClass: 'diff-easy',
    timeLimit: 120,
    seed: 104729,
    swatchGradient: 'linear-gradient(135deg, #3c3a67 0%, #c86446 55%, #f0b25c 100%)',
    baseScene: {
      moon: { x: 478, y: 74, radius: 26, phase: 'crescent', companionStar: false },
      lanterns: [
        { id: 'L0', x: 90, y: 170, color: '#df5a3f', glow: 'rgba(255,152,92,0.42)', size: 1.0, tassel: '#f3c15d' },
        { id: 'L1', x: 164, y: 186, color: '#e8963c', glow: 'rgba(255,196,95,0.40)', size: 0.94, tassel: '#d9553b' },
        { id: 'L2', x: 242, y: 178, color: '#df523a', glow: 'rgba(255,134,84,0.46)', size: 1.12, tassel: '#f6ca68' },
        { id: 'L3', x: 318, y: 192, color: '#e7a444', glow: 'rgba(255,204,104,0.40)', size: 0.96, tassel: '#c94c34' },
        { id: 'L4', x: 392, y: 182, color: '#de5b40', glow: 'rgba(255,146,88,0.42)', size: 1.04, tassel: '#f2c15d' },
        { id: 'L5', x: 464, y: 168, color: '#e69b42', glow: 'rgba(255,192,98,0.38)', size: 0.92, tassel: '#d9553b' },
      ],
      leftAwning: { primary: '#c94c38', secondary: '#f5e4c3' },
      rightSign: { x: 496, y: 248, motif: 'lanterns', frameColor: '#6d452c' },
      teapot: { x: 288, y: 408, color: '#3b9b91', flip: false, lidKnob: '#f2c567' },
      cat: { visible: true, x: 104, y: 454, furColor: '#df8c43' },
      fanRack: { x: 480, y: 444, count: 3, colors: ['#dc5940', '#3d998d', '#eab24b'] },
    },
    differences: [
      {
        id: 'dm-lantern-color',
        name: 'Jade Lantern Hue',
        category: 'recolor',
        x: 242,
        y: 178,
        radius: 38,
        hintText: 'Check the glow of the large lantern hanging near center-left.',
        patch: { target: 'lanterns', matchId: 'L2', set: { color: '#2ea89a', glow: 'rgba(92,232,215,0.48)', tassel: '#f8e08e' } },
      },
      {
        id: 'dm-moon-phase',
        name: 'Golden Full Moon',
        category: 'variant',
        x: 478,
        y: 74,
        radius: 38,
        hintText: 'Look up toward the dusk sky above the right rooftops.',
        patch: { target: 'moon', set: { phase: 'full', companionStar: true } },
      },
      {
        id: 'dm-awning-stripe',
        name: 'Indigo Tea Awning',
        category: 'recolor',
        x: 116,
        y: 254,
        radius: 40,
        hintText: 'Compare the striped canopy over the left tea stall.',
        patch: { target: 'leftAwning', set: { primary: '#395c8c' } },
      },
      {
        id: 'dm-cat-removed',
        name: 'Missing Alley Cat',
        category: 'remove',
        x: 104,
        y: 454,
        radius: 40,
        hintText: 'Inspect the wooden crate in the lower-left foreground.',
        patch: { target: 'cat', set: { visible: false } },
      },
      {
        id: 'dm-teapot-shift',
        name: 'Shifted Terracotta Teapot',
        category: 'shift',
        x: 306,
        y: 408,
        radius: 38,
        hintText: 'Look closely at the teapot resting on the central tasting table.',
        patch: { target: 'teapot', set: { x: 320, color: '#cc5238', flip: true } },
      },
      {
        id: 'dm-sign-motif',
        name: 'Craft Shop Emblem',
        category: 'variant',
        x: 496,
        y: 248,
        radius: 38,
        hintText: 'Examine the hanging wooden signboard on the right shopfront.',
        patch: { target: 'rightSign', set: { motif: 'pine' } },
      },
      {
        id: 'dm-fan-count',
        name: 'Missing Folding Fan',
        category: 'count',
        x: 482,
        y: 444,
        radius: 40,
        hintText: 'Count the painted folding fans displayed on the bottom-right stand.',
        patch: { target: 'fanRack', set: { count: 2 } },
      },
    ],
  },

  {
    id: 'harbor-cottage',
    index: 1,
    title: 'Harbor Cottage',
    subtitle: 'Sunlit cove with lighthouse, tide pier & moored sailboat',
    difficulty: 'MEDIUM',
    diffClass: 'diff-medium',
    timeLimit: 110,
    seed: 208391,
    swatchGradient: 'linear-gradient(135deg, #4b8ec2 0%, #7ec1d6 50%, #e6b879 100%)',
    baseScene: {
      gulls: [
        { id: 'G0', x: 84, y: 74, scale: 1.0 },
        { id: 'G1', x: 158, y: 58, scale: 0.86 },
        { id: 'G2', x: 202, y: 94, scale: 0.8 },
      ],
      extraGull: { visible: false, x: 140, y: 96, scale: 0.96 },
      lighthouse: { x: 506, y: 176, stripeColor: '#d9533f' },
      chimney: { x: 242, y: 170, smoking: true },
      leftShutter: { x: 166, y: 304, color: '#2f8a7d' },
      sailboat: { x: 458, y: 368, sailAccent: 'stripes', accentColor: '#d65c3e' },
      buoy: { x: 382, y: 472, color: '#db503b' },
      porchPot: { x: 112, y: 440, plantType: 'blossom' },
    },
    differences: [
      {
        id: 'hc-gull-extra',
        name: 'Fourth Sea Gull',
        category: 'count',
        x: 140,
        y: 94,
        radius: 38,
        hintText: 'Count the seabirds gliding across the upper-left sky.',
        patch: { target: 'extraGull', set: { visible: true } },
      },
      {
        id: 'hc-lighthouse-band',
        name: 'Navy Lighthouse Band',
        category: 'recolor',
        x: 506,
        y: 176,
        radius: 38,
        hintText: 'Look at the painted stripes on the distant headland lighthouse.',
        patch: { target: 'lighthouse', set: { stripeColor: '#2c4d80' } },
      },
      {
        id: 'hc-chimney-smoke',
        name: 'Quiet Hearth Chimney',
        category: 'remove',
        x: 244,
        y: 146,
        radius: 38,
        hintText: 'Glance above the cottage red-brick chimney on the roof.',
        patch: { target: 'chimney', set: { smoking: false } },
      },
      {
        id: 'hc-shutter-color',
        name: 'Sunlit Window Shutters',
        category: 'recolor',
        x: 166,
        y: 304,
        radius: 38,
        hintText: 'Compare the wooden shutters framing the cottage front window.',
        patch: { target: 'leftShutter', set: { color: '#e5aa3b' } },
      },
      {
        id: 'hc-sail-stripe',
        name: 'Diamond Sail Crest',
        category: 'variant',
        x: 458,
        y: 348,
        radius: 40,
        hintText: 'Study the painted markings on the moored sailboat main sail.',
        patch: { target: 'sailboat', set: { sailAccent: 'diamond', accentColor: '#2d7b8c' } },
      },
      {
        id: 'hc-buoy-shift',
        name: 'Drifting Harbor Buoy',
        category: 'shift',
        x: 356,
        y: 480,
        radius: 44,
        hintText: 'Check the position of the red-and-white buoy bobbing in the open cove.',
        patch: { target: 'buoy', set: { x: 332, y: 492 } },
      },
      {
        id: 'hc-pot-flower',
        name: 'Porch Cactus Planter',
        category: 'variant',
        x: 112,
        y: 440,
        radius: 38,
        hintText: 'Inspect the clay flower pot resting beside the cottage steps.',
        patch: { target: 'porchPot', set: { plantType: 'cactus' } },
      },
    ],
  },

  {
    id: 'mountain-station',
    index: 2,
    title: 'Mountain Station',
    subtitle: 'Alpine dawn platform with timber depot & steam express',
    difficulty: 'HARD',
    diffClass: 'diff-hard',
    timeLimit: 100,
    seed: 319827,
    swatchGradient: 'linear-gradient(135deg, #2d425c 0%, #688096 52%, #e09c65 100%)',
    baseScene: {
      clock: { x: 184, y: 214, hourAngle: 4.18, minuteAngle: 0.0 },
      signal: { x: 528, y: 174, lightColor: '#37c98f', armAngle: -0.32 },
      extraPine: { visible: true, x: 318, y: 192, scale: 1.05 },
      trainWindows: { middleLit: true, litColor: '#f8d278', darkColor: '#394c5e' },
      steamPuffs: { count: 3 },
      suitcase: { x: 116, y: 434, tagColor: '#d94d3a', claspColor: '#e8b654', tilt: 0 },
      platformLantern: { x: 258, y: 294, glassColor: '#f6c563', glow: 'rgba(255,204,104,0.45)', tagVisible: false },
    },
    differences: [
      {
        id: 'ms-clock-hands',
        name: 'Shifted Station Clock',
        category: 'variant',
        x: 184,
        y: 214,
        radius: 35,
        hintText: 'Read the hands on the round timber depot clock.',
        patch: { target: 'clock', set: { hourAngle: 5.75, minuteAngle: 2.35 } },
      },
      {
        id: 'ms-signal-light',
        name: 'Red Semaphore Signal',
        category: 'recolor',
        x: 528,
        y: 174,
        radius: 36,
        hintText: 'Check the railway semaphore arm and lamp on the upper right.',
        patch: { target: 'signal', set: { lightColor: '#e24a3b', armAngle: 0.28 } },
      },
      {
        id: 'ms-pine-missing',
        name: 'Cleared Ridge Pine',
        category: 'remove',
        x: 318,
        y: 188,
        radius: 36,
        hintText: 'Scan the alpine pine silhouette just beyond the depot roof.',
        patch: { target: 'extraPine', set: { visible: false } },
      },
      {
        id: 'ms-train-window',
        name: 'Darkened Coach Window',
        category: 'recolor',
        x: 454,
        y: 332,
        radius: 36,
        hintText: 'Compare the lit passenger windows along the steam carriage.',
        patch: { target: 'trainWindows', set: { middleLit: false } },
      },
      {
        id: 'ms-chimney-puff',
        name: 'Smaller Steam Plume',
        category: 'count',
        x: 382,
        y: 230,
        radius: 36,
        hintText: 'Count the billowing steam puffs rising from the locomotive stack.',
        patch: { target: 'steamPuffs', set: { count: 2 } },
      },
      {
        id: 'ms-suitcase-tag',
        name: 'Blue Luggage Tag',
        category: 'shift',
        x: 114,
        y: 434,
        radius: 36,
        hintText: 'Look down at the leather suitcase resting beside the wooden bench.',
        patch: { target: 'suitcase', set: { x: 102, tagColor: '#3a90cc', claspColor: '#d9553b', tilt: -0.1 } },
      },
      {
        id: 'ms-lantern-drop',
        name: 'Jade Platform Lantern',
        category: 'recolor',
        x: 258,
        y: 294,
        radius: 36,
        hintText: 'Compare the hanging iron lantern under the right side of the awning.',
        patch: { target: 'platformLantern', set: { glassColor: '#56dfd0', glow: 'rgba(92,232,215,0.48)', tagVisible: true } },
      },
    ],
  },
];

export function cloneSceneModel(baseScene) {
  return JSON.parse(JSON.stringify(baseScene));
}

export function buildAlteredScene(level) {
  const model = cloneSceneModel(level.baseScene);
  for (const diff of level.differences) {
    const patch = diff.patch;
    if (!patch) continue;
    const targetObj = model[patch.target];
    if (Array.isArray(targetObj) && patch.matchId) {
      const item = targetObj.find((entry) => entry.id === patch.matchId);
      if (item) Object.assign(item, patch.set);
    } else if (targetObj && typeof targetObj === 'object') {
      Object.assign(targetObj, patch.set);
    }
  }
  return model;
}
