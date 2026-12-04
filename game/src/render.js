// Stellar Voyage — render.js
// One job: draw everything on the canvas — deep space, the six worlds, Harbor
// Station, the ship, and the HUD (credits, fuel, ore, survey list, log).
// The HUD numbers are big on purpose: the screenshots must read at a glance.

function voyageDrawBackground(ctx, time) {
  ctx.fillStyle = '#050914';
  ctx.fillRect(0, 0, VOYAGE_CONFIG.canvasWidth, VOYAGE_CONFIG.canvasHeight);
  for (const neb of VOYAGE_NEBULAE) {
    const g = ctx.createRadialGradient(neb.x, neb.y, 0, neb.x, neb.y, neb.r);
    g.addColorStop(0, neb.color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(neb.x - neb.r, neb.y - neb.r, neb.r * 2, neb.r * 2);
  }
  for (const star of VOYAGE_STARS) {
    const tw = 0.55 + 0.45 * Math.sin(time * star.speed + star.phase);
    ctx.globalAlpha = tw;
    ctx.fillStyle = '#dfe8ff';
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function voyageDrawPlanet(ctx, planet, time, ship) {
  // Soft atmosphere halo.
  const halo = ctx.createRadialGradient(planet.x, planet.y, planet.radius * 0.7,
    planet.x, planet.y, planet.radius * 1.7);
  halo.addColorStop(0, planet.color + '44');
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(planet.x, planet.y, planet.radius * 1.7, 0, Math.PI * 2);
  ctx.fill();
  // Body with a lit side.
  const body = ctx.createRadialGradient(
    planet.x - planet.radius * 0.35, planet.y - planet.radius * 0.35, planet.radius * 0.1,
    planet.x, planet.y, planet.radius);
  body.addColorStop(0, planet.color);
  body.addColorStop(1, planet.dark);
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.arc(planet.x, planet.y, planet.radius, 0, Math.PI * 2);
  ctx.fill();
  // Surface bands.
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(planet.x, planet.y - planet.radius * 0.25, planet.radius * 0.75, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(planet.x, planet.y + planet.radius * 0.3, planet.radius * 0.6, Math.PI * 0.15, Math.PI * 0.85);
  ctx.stroke();
  // Ring for the gas-giant moon, and a surveyed checkmark.
  if (planet.id === 'thalassa') {
    ctx.strokeStyle = 'rgba(180,220,255,0.5)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(planet.x, planet.y, planet.radius * 1.6, planet.radius * 0.42, -0.4, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (planet.surveyed) {
    ctx.fillStyle = '#7dff9e';
    ctx.font = 'bold 26px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('✓', planet.x, planet.y - planet.radius - 30);
  }
  // Name + resource label, always legible.
  ctx.textAlign = 'center';
  ctx.font = 'bold 17px monospace';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(planet.name, planet.x, planet.y + planet.radius + 24);
  ctx.font = '13px monospace';
  ctx.fillStyle = planet.surveyed ? '#7dff9e' : '#ffd479';
  ctx.fillText(planet.surveyed ? 'SURVEYED ✓' : planet.resource + ' · +' + planet.yield + ' cr',
    planet.x, planet.y + planet.radius + 43);
}

function voyageDrawStation(ctx, time) {
  const s = VOYAGE_STATION;
  ctx.strokeStyle = '#9fd8ff';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#16324a';
  ctx.beginPath();
  ctx.arc(s.x, s.y, s.radius - 4, 0, Math.PI * 2);
  ctx.fill();
  // Rotating docking arms.
  ctx.save();
  ctx.translate(s.x, s.y);
  ctx.rotate(time * 0.25);
  ctx.strokeStyle = '#cfe9ff';
  ctx.lineWidth = 4;
  for (let i = 0; i < 3; i++) {
    ctx.rotate((Math.PI * 2) / 3);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(s.radius + 12, 0);
    ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = '#7dd7ff';
  ctx.beginPath();
  ctx.arc(s.x, s.y, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.font = 'bold 15px monospace';
  ctx.fillStyle = '#cfe9ff';
  ctx.fillText('HARBOR STATION', s.x, s.y + s.radius + 22);
  ctx.font = '12px monospace';
  ctx.fillStyle = '#8fb8d8';
  ctx.fillText('DOCK TO REFUEL', s.x, s.y + s.radius + 39);
}

function voyageDrawShip(ctx, ship, time) {
  ctx.save();
  ctx.translate(ship.x, ship.y);
  ctx.rotate(ship.angle);
  // Engine flame while thrusting.
  if (ship.thrusting) {
    const flick = 14 + Math.sin(time * 40) * 5;
    const flame = ctx.createLinearGradient(-12, 0, -12 - flick, 0);
    flame.addColorStop(0, 'rgba(255, 210, 90, 0.95)');
    flame.addColorStop(1, 'rgba(255, 90, 40, 0)');
    ctx.fillStyle = flame;
    ctx.beginPath();
    ctx.moveTo(-12, -5);
    ctx.lineTo(-12 - flick, 0);
    ctx.lineTo(-12, 5);
    ctx.closePath();
    ctx.fill();
  }
  // Hull: a survey skiff silhouette with a gold stripe.
  ctx.fillStyle = '#e8eef7';
  ctx.beginPath();
  ctx.moveTo(20, 0);
  ctx.lineTo(-12, -10);
  ctx.lineTo(-6, 0);
  ctx.lineTo(-12, 10);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffb347';
  ctx.beginPath();
  ctx.moveTo(20, 0);
  ctx.lineTo(2, -4);
  ctx.lineTo(2, 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7dd7ff';
  ctx.beginPath();
  ctx.arc(6, 0, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Autopilot route: dashed line to the target.
  if (ship.target) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 212, 121, 0.75)';
    ctx.setLineDash([8, 8]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(ship.x, ship.y);
    ctx.lineTo(ship.target.x, ship.target.y);
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = '#ffd479';
    ctx.font = 'bold 13px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('▶ NAV: ' + (ship.target.name || 'HARBOR STATION'),
      ship.target.x, ship.target.y - (ship.target.radius || 30) - 46);
  }
}

function voyageDrawHud(ctx, world, ship) {
  const W = VOYAGE_CONFIG.canvasWidth;
  // Top bar.
  ctx.fillStyle = 'rgba(4, 12, 26, 0.82)';
  ctx.fillRect(0, 0, W, 64);
  ctx.fillStyle = '#3a6ea8';
  ctx.fillRect(0, 64, W, 2);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#8fb8d8';
  ctx.font = 'bold 13px monospace';
  ctx.fillText('STELLAR VOYAGE', 18, 24);
  ctx.fillStyle = '#ffd479';
  ctx.font = 'bold 30px monospace';
  ctx.fillText('◈ ' + world.credits + ' CR', 18, 54);
  // Fuel gauge with a big number.
  const fuelX = 330;
  ctx.fillStyle = '#8fb8d8';
  ctx.font = 'bold 13px monospace';
  ctx.fillText('FUEL', fuelX, 24);
  ctx.fillStyle = '#12263d';
  ctx.fillRect(fuelX, 32, 190, 18);
  const fuelFrac = Math.max(0, ship.fuel / VOYAGE_CONFIG.fuelMax);
  ctx.fillStyle = fuelFrac > 0.3 ? '#4cc3d9' : '#e85a4c';
  ctx.fillRect(fuelX, 32, 190 * fuelFrac, 18);
  ctx.strokeStyle = '#8fb8d8';
  ctx.lineWidth = 1;
  ctx.strokeRect(fuelX, 32, 190, 18);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 22px monospace';
  ctx.fillText(Math.ceil(ship.fuel) + '', fuelX + 200, 50);
  // Ore, surveyed count, mission clock — all big.
  ctx.fillStyle = '#8fb8d8';
  ctx.font = 'bold 13px monospace';
  ctx.fillText('ORE', 580, 24);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px monospace';
  ctx.fillText(world.ore + '', 580, 52);
  ctx.fillStyle = '#8fb8d8';
  ctx.font = 'bold 13px monospace';
  ctx.fillText('SURVEYED', 700, 24);
  ctx.fillStyle = world.surveyedCount >= 6 ? '#7dff9e' : '#ffffff';
  ctx.font = 'bold 26px monospace';
  ctx.fillText(world.surveyedCount + ' / 6', 700, 52);
  ctx.fillStyle = '#8fb8d8';
  ctx.font = 'bold 13px monospace';
  ctx.fillText('GOAL ' + VOYAGE_CONFIG.creditGoal + ' CR', 850, 24);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px monospace';
  ctx.fillText(voyageClock(world.elapsed), 850, 52);
  ctx.textAlign = 'left';

  // Left panel: the six worlds with distance and status.
  ctx.fillStyle = 'rgba(4, 12, 26, 0.78)';
  ctx.fillRect(14, 84, 218, 196);
  ctx.strokeStyle = 'rgba(120,170,220,0.5)';
  ctx.strokeRect(14, 84, 218, 196);
  ctx.fillStyle = '#ffd479';
  ctx.font = 'bold 14px monospace';
  ctx.fillText('★ KESTREL REACH', 26, 108);
  world.planets.forEach(function (planet, i) {
    const y = 132 + i * 24;
    ctx.fillStyle = planet.color;
    ctx.beginPath();
    ctx.arc(30, y - 4, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '13px monospace';
    ctx.fillText(planet.name, 44, y);
    const d = Math.round(voyageDistance(ship.x, ship.y, planet.x, planet.y));
    ctx.fillStyle = planet.surveyed ? '#7dff9e' : '#9fc3e8';
    ctx.textAlign = 'right';
    ctx.fillText(planet.surveyed ? 'DONE ✓' : d + ' km', 220, y);
    ctx.textAlign = 'left';
  });

  // Bottom-right: the discovery log, newest entries visible.
  const logW = 470;
  const logH = 158;
  const logX = W - logW - 14;
  const logY = VOYAGE_CONFIG.canvasHeight - logH - 14;
  ctx.fillStyle = 'rgba(4, 12, 26, 0.82)';
  ctx.fillRect(logX, logY, logW, logH);
  ctx.strokeStyle = 'rgba(120,170,220,0.5)';
  ctx.strokeRect(logX, logY, logW, logH);
  ctx.fillStyle = '#ffd479';
  ctx.font = 'bold 14px monospace';
  ctx.fillText('▤ DISCOVERY LOG', logX + 12, logY + 22);
  ctx.font = '13px monospace';
  const recent = world.log.slice(-5);
  recent.forEach(function (entry, i) {
    const y = logY + 46 + i * 22;
    ctx.fillStyle = '#7dd7ff';
    ctx.fillText(entry.time, logX + 12, y);
    ctx.fillStyle = '#e8eef7';
    ctx.fillText(entry.text.slice(0, 44), logX + 84, y);
  });

  // Controls hint, bottom-left, clear of every planet label.
  ctx.fillStyle = '#8fb8d8';
  ctx.font = '13px monospace';
  ctx.fillText('WASD thrust · CLICK planet to fly · E survey · Q scan · R restart · M mute',
    18, VOYAGE_CONFIG.canvasHeight - 14);
}

// Context prompt under the ship: survey, dock, or fuel warning.
function voyageDrawPrompt(ctx, world, ship, nearPlanet) {
  const cx = VOYAGE_CONFIG.canvasWidth / 2;
  if (world.phase !== 'playing') return;
  if (world.survey) {
    const p = world.survey.planet;
    ctx.fillStyle = 'rgba(4, 12, 26, 0.85)';
    ctx.fillRect(cx - 260, 84, 520, 54);
    ctx.strokeStyle = '#ffd479';
    ctx.strokeRect(cx - 260, 84, 520, 54);
    ctx.fillStyle = '#ffd479';
    ctx.font = 'bold 16px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('SURVEYING ' + p.name + '…', cx, 106);
    ctx.fillStyle = '#12263d';
    ctx.fillRect(cx - 220, 116, 440, 12);
    ctx.fillStyle = '#ffd479';
    ctx.fillRect(cx - 220, 116, 440 * world.survey.progress, 12);
    ctx.textAlign = 'left';
    return;
  }
  if (nearPlanet && !nearPlanet.surveyed) {
    ctx.fillStyle = 'rgba(4, 12, 26, 0.85)';
    ctx.fillRect(cx - 240, 84, 480, 34);
    ctx.strokeStyle = '#7dff9e';
    ctx.strokeRect(cx - 240, 84, 480, 34);
    ctx.fillStyle = '#7dff9e';
    ctx.font = 'bold 17px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('PRESS  E  TO SURVEY ' + nearPlanet.name + '  (+' + nearPlanet.yield + ' CR)', cx, 107);
    ctx.textAlign = 'left';
    return;
  }
  if (ship.docked) {
    ctx.fillStyle = 'rgba(4, 12, 26, 0.85)';
    ctx.fillRect(cx - 200, 84, 400, 34);
    ctx.strokeStyle = '#7dd7ff';
    ctx.strokeRect(cx - 200, 84, 400, 34);
    ctx.fillStyle = '#7dd7ff';
    ctx.font = 'bold 16px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('⛽ DOCKED — REFUELLING…', cx, 107);
    ctx.textAlign = 'left';
    return;
  }
  if (ship.fuel < 25 && ship.fuel > 0) {
    ctx.fillStyle = 'rgba(60, 10, 10, 0.85)';
    ctx.fillRect(cx - 230, 84, 460, 34);
    ctx.strokeStyle = '#e85a4c';
    ctx.strokeRect(cx - 230, 84, 460, 34);
    ctx.fillStyle = '#ff9a8a';
    ctx.font = 'bold 16px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('⚠ LOW FUEL — RETURN TO HARBOR STATION', cx, 107);
    ctx.textAlign = 'left';
  }
}

function voyageDrawTitle(ctx) {
  ctx.fillStyle = 'rgba(3, 7, 16, 0.72)';
  ctx.fillRect(0, 0, VOYAGE_CONFIG.canvasWidth, VOYAGE_CONFIG.canvasHeight);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd479';
  ctx.font = 'bold 64px monospace';
  ctx.fillText('STELLAR VOYAGE', 640, 240);
  ctx.fillStyle = '#e8eef7';
  ctx.font = '24px monospace';
  ctx.fillText('Chart the Kestrel Reach. Survey six worlds. Bring home the ore.', 640, 292);
  ctx.font = '18px monospace';
  ctx.fillStyle = '#9fc3e8';
  ctx.fillText('WASD / arrows — thrust and steer      CLICK a planet — autopilot there', 640, 360);
  ctx.fillText('E — survey a world up close      Q — long-range scan      Dock at Harbor Station to refuel', 640, 392);
  ctx.fillText('Reach ' + VOYAGE_CONFIG.creditGoal + ' credits or survey all six worlds to complete the mission.', 640, 424);
  ctx.fillStyle = '#7dff9e';
  ctx.font = 'bold 26px monospace';
  ctx.fillText('— CLICK OR PRESS ENTER TO LAUNCH —', 640, 500);
  ctx.textAlign = 'left';
}

function voyageDrawEnd(ctx, world, ship) {
  const won = world.phase === 'complete';
  ctx.fillStyle = won ? 'rgba(6, 26, 12, 0.78)' : 'rgba(30, 6, 6, 0.78)';
  ctx.fillRect(0, 0, VOYAGE_CONFIG.canvasWidth, VOYAGE_CONFIG.canvasHeight);
  ctx.textAlign = 'center';
  ctx.fillStyle = won ? '#7dff9e' : '#ff9a8a';
  ctx.font = 'bold 58px monospace';
  ctx.fillText(won ? 'MISSION COMPLETE' : 'STRANDED IN THE REACH', 640, 280);
  ctx.fillStyle = '#e8eef7';
  ctx.font = '22px monospace';
  ctx.fillText(world.endReason, 640, 330);
  ctx.font = 'bold 30px monospace';
  ctx.fillStyle = '#ffd479';
  ctx.fillText('◈ ' + world.credits + ' CREDITS   ·   ' + world.ore + ' ORE   ·   ' +
    world.surveyedCount + ' / 6 WORLDS', 640, 400);
  ctx.fillStyle = '#9fc3e8';
  ctx.font = '18px monospace';
  ctx.fillText('Mission time ' + voyageClock(world.elapsed) +
    '   ·   Fuel left ' + Math.ceil(ship.fuel), 640, 446);
  ctx.fillStyle = '#7dff9e';
  ctx.font = 'bold 24px monospace';
  ctx.fillText('PRESS  R  TO FLY AGAIN', 640, 520);
  ctx.textAlign = 'left';
}

// Full frame: background, worlds, station, ship, HUD, prompts, overlays.
function voyageRender(ctx, world, ship, time) {
  voyageDrawBackground(ctx, time);
  voyageDrawStation(ctx, time);
  for (const planet of world.planets) voyageDrawPlanet(ctx, planet, time, ship);
  if (world.phase === 'playing' || world.phase === 'complete' || world.phase === 'stranded') {
    voyageDrawShip(ctx, ship, time);
  }
  // Discovery flash after a survey lands.
  if (world.surveyFlash > 0) {
    ctx.fillStyle = 'rgba(255, 212, 121, ' + (world.surveyFlash * 0.12) + ')';
    ctx.fillRect(0, 0, VOYAGE_CONFIG.canvasWidth, VOYAGE_CONFIG.canvasHeight);
  }
  voyageDrawHud(ctx, world, ship);
  let near = null;
  for (const planet of world.planets) {
    if (voyageDistance(ship.x, ship.y, planet.x, planet.y) < planet.radius + VOYAGE_CONFIG.surveyRange) {
      near = planet;
      break;
    }
  }
  voyageDrawPrompt(ctx, world, ship, near);
  if (world.phase === 'title') voyageDrawTitle(ctx);
  if (world.phase === 'complete' || world.phase === 'stranded') voyageDrawEnd(ctx, world, ship);
}
