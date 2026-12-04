// Stellar Voyage — config.js
// One job: every tunable number and the fixed star map of the Kestrel Reach.
// Nothing here reads the network or the disk; the map is hand-placed so every
// run of the game shows the same six worlds in the same places.

const VOYAGE_CONFIG = {
  canvasWidth: 1280,
  canvasHeight: 800,
  // Ship handling: thrust you can feel, drift you have to plan around.
  thrustAccel: 150,
  maxSpeed: 300,
  drag: 0.12,
  turnRate: 3.4,
  // Fuel: thrust burns it, a scan pings it, docking at Harbor Station refills it.
  fuelMax: 100,
  thrustBurnPerSecond: 5,
  scanCost: 4,
  refuelPerSecond: 30,
  // The mission: survey worlds, sell what you find, reach the credit goal.
  creditGoal: 1500,
  surveySeconds: 2.5,
  surveyRange: 78,
  dockRange: 70,
  startFuel: 100,
};

// The six worlds of the Kestrel Reach. Each has one resource worth reaching,
// a survey payout in credits and a line for the discovery log when found.
const VOYAGE_PLANETS = [
  {
    id: 'vela', name: 'VELA PRIME', x: 1010, y: 170, radius: 46,
    color: '#e8a34c', dark: '#8a5a1d', resource: 'Ferrite Ore', yield: 320,
    blurb: 'Rust-red dunes hide rich ferrite veins under a thin amber sky.',
  },
  {
    id: 'korth', name: 'KORTH', x: 1060, y: 470, radius: 58,
    color: '#7fb3e8', dark: '#2c4d75', resource: 'Cryo Ice', yield: 380,
    blurb: 'A frozen ocean world. Cryo ice here sells by the tonne back home.',
  },
  {
    id: 'nym', name: 'NYM', x: 640, y: 640, radius: 40,
    color: '#9fe08a', dark: '#3f7031', resource: 'Xeno Flora', yield: 450,
    blurb: 'Bioluminescent forests. The flora alone funds half the mission.',
  },
  {
    id: 'thalassa', name: 'THALASSA', x: 240, y: 600, radius: 52,
    color: '#4cc3d9', dark: '#1d6a7d', resource: 'Helium-3', yield: 410,
    blurb: 'Storm-wrapped gas giant moon. Helium-3 scoops run hot and rich.',
  },
  {
    id: 'pyre', name: 'PYRE', x: 330, y: 180, radius: 36,
    color: '#e86a4c', dark: '#7d2c1d', resource: 'Titanium', yield: 350,
    blurb: 'Volcanic cinder world. Titanium nodules litter the lava flats.',
  },
  {
    id: 'hollow', name: 'HOLLOW', x: 700, y: 300, radius: 30,
    color: '#c9a7e8', dark: '#5e3f7d', resource: 'Void Crystals', yield: 520,
    blurb: 'A hollow planetoid humming with void crystals. Rare. Priceless.',
  },
];

// Harbor Station: home base, left edge of the map. Dock here to refuel.
const VOYAGE_STATION = { x: 130, y: 400, radius: 34 };

// Deterministic starfield: same sky on every run, so screenshots reproduce.
function voyageSeededRandom(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Fixed starfield for the background: 220 stars with position, size, twinkle.
const VOYAGE_STARS = (function buildStars() {
  const rand = voyageSeededRandom(20261204);
  const stars = [];
  for (let i = 0; i < 220; i++) {
    stars.push({
      x: rand() * VOYAGE_CONFIG.canvasWidth,
      y: rand() * VOYAGE_CONFIG.canvasHeight,
      r: 0.6 + rand() * 1.7,
      phase: rand() * Math.PI * 2,
      speed: 0.4 + rand() * 1.2,
    });
  }
  return stars;
})();

// Fixed nebula blobs so the deep-space backdrop reads as one place.
const VOYAGE_NEBULAE = [
  { x: 980, y: 420, r: 260, color: 'rgba(88, 60, 160, 0.20)' },
  { x: 240, y: 260, r: 220, color: 'rgba(20, 90, 120, 0.18)' },
  { x: 620, y: 120, r: 180, color: 'rgba(160, 70, 60, 0.13)' },
];
