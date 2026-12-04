// Stellar Voyage — ship.js
// One job: the survey ship — thrust, drift, turning, autopilot navigation,
// fuel burn and docking. Physics only; the game loop decides when to call it.

function createVoyageShip() {
  return {
    x: VOYAGE_STATION.x + 70,
    y: VOYAGE_STATION.y,
    vx: 0,
    vy: 0,
    angle: 0, // facing right, radians
    fuel: VOYAGE_CONFIG.startFuel,
    thrusting: false,
    target: null, // planet or station the autopilot is flying to, or null
    docked: false,
  };
}

// Manual thrust in the direction the ship faces. Burns fuel, builds speed.
function voyageThrust(ship, dt) {
  if (ship.fuel <= 0) { ship.thrusting = false; return; }
  ship.thrusting = true;
  ship.vx += Math.cos(ship.angle) * VOYAGE_CONFIG.thrustAccel * dt;
  ship.vy += Math.sin(ship.angle) * VOYAGE_CONFIG.thrustAccel * dt;
  ship.fuel = Math.max(0, ship.fuel - VOYAGE_CONFIG.thrustBurnPerSecond * dt);
}

// Turn the nose left or right.
function voyageTurn(ship, dir, dt) {
  ship.angle += dir * VOYAGE_CONFIG.turnRate * dt;
}

// Autopilot: point at the target, burn toward it, brake as it gets close.
// Returns true while the autopilot is actively flying.
function voyageAutopilot(ship, dt) {
  if (!ship.target) { ship.thrusting = false; return false; }
  const dx = ship.target.x - ship.x;
  const dy = ship.target.y - ship.y;
  const dist = Math.sqrt(dx * dx + dy * dy);
  const stopAt = (ship.target.radius || 30) + 46;
  if (dist <= stopAt) {
    // Parked: kill the drift so the ship stays in survey range.
    ship.target = null;
    ship.vx *= 0.1;
    ship.vy *= 0.1;
    ship.thrusting = false;
    return false;
  }
  const want = Math.atan2(dy, dx);
  let diff = want - ship.angle;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  ship.angle += Math.max(-VOYAGE_CONFIG.turnRate * dt,
    Math.min(VOYAGE_CONFIG.turnRate * dt, diff));
  // Brake when close so the ship settles instead of overshooting the world.
  const speed = Math.sqrt(ship.vx * ship.vx + ship.vy * ship.vy);
  const brakeDist = 190;
  if (dist < brakeDist && speed > 60 && Math.abs(diff) < 0.6) {
    ship.vx *= Math.max(0, 1 - 2.2 * dt);
    ship.vy *= Math.max(0, 1 - 2.2 * dt);
    ship.thrusting = false;
  } else if (Math.abs(diff) < 0.9) {
    voyageThrust(ship, dt);
  } else {
    ship.thrusting = false;
  }
  return true;
}

// Drift: integrate velocity, apply drag, keep the ship inside the map.
function voyageIntegrate(ship, dt) {
  const drag = Math.max(0, 1 - VOYAGE_CONFIG.drag * dt);
  ship.vx *= drag;
  ship.vy *= drag;
  const speed = Math.sqrt(ship.vx * ship.vx + ship.vy * ship.vy);
  if (speed > VOYAGE_CONFIG.maxSpeed) {
    ship.vx = (ship.vx / speed) * VOYAGE_CONFIG.maxSpeed;
    ship.vy = (ship.vy / speed) * VOYAGE_CONFIG.maxSpeed;
  }
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  const m = 14;
  if (ship.x < m) { ship.x = m; ship.vx = Math.abs(ship.vx) * 0.4; }
  if (ship.x > VOYAGE_CONFIG.canvasWidth - m) { ship.x = VOYAGE_CONFIG.canvasWidth - m; ship.vx = -Math.abs(ship.vx) * 0.4; }
  if (ship.y < m) { ship.y = m; ship.vy = Math.abs(ship.vy) * 0.4; }
  if (ship.y > VOYAGE_CONFIG.canvasHeight - m) { ship.y = VOYAGE_CONFIG.canvasHeight - m; ship.vy = -Math.abs(ship.vy) * 0.4; }
}

// Docking: near Harbor Station the tanks refill and the autopilot stands down.
function voyageDockCheck(world, ship, dt) {
  const d = voyageDistance(ship.x, ship.y, world.station.x, world.station.y);
  ship.docked = d < VOYAGE_CONFIG.dockRange;
  if (ship.docked) {
    ship.fuel = Math.min(VOYAGE_CONFIG.fuelMax,
      ship.fuel + VOYAGE_CONFIG.refuelPerSecond * dt);
    ship.vx *= Math.max(0, 1 - 3 * dt);
    ship.vy *= Math.max(0, 1 - 3 * dt);
    if (ship.target === world.station) ship.target = null;
  }
  return ship.docked;
}

// Stranded: out of fuel, barely moving, and nowhere near home.
function voyageIsStranded(world, ship) {
  if (ship.fuel > 0) return false;
  const speed = Math.sqrt(ship.vx * ship.vx + ship.vy * ship.vy);
  const home = voyageDistance(ship.x, ship.y, world.station.x, world.station.y);
  return speed < 12 && home > VOYAGE_CONFIG.dockRange + 40;
}
