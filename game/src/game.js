// Stellar Voyage — game.js
// One job: the game loop and the rules — launching, flying, scanning,
// surveying, winning and losing. It wires config, world, ship, input and
// render together and nothing else draws or moves.

(function startStellarVoyage() {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const world = createVoyageWorld();
  const ship = createVoyageShip();
  const input = createVoyageInput(canvas);
  let lastTime = performance.now();
  let time = 0;
  let thrustSoundAt = 0;

  // Click a planet: fly there. Click the station: fly home to refuel.
  function handleClick(click) {
    if (world.phase === 'title') {
      world.phase = 'playing';
      voyageAddLog(world, 'Launched from Harbor Station. Good hunting, pilot.');
      VoyageAudio.unlock();
      return;
    }
    if (world.phase !== 'playing') return;
    for (const planet of world.planets) {
      if (voyageDistance(click.x, click.y, planet.x, planet.y) < planet.radius + 26) {
        ship.target = planet;
        voyageAddLog(world, 'Autopilot set: ' + planet.name +
          ' (' + Math.round(voyageDistance(ship.x, ship.y, planet.x, planet.y)) + ' km).');
        return;
      }
    }
    if (voyageDistance(click.x, click.y, world.station.x, world.station.y) < world.station.radius + 26) {
      ship.target = world.station;
      voyageAddLog(world, 'Autopilot set: Harbor Station. Refuel on arrival.');
    }
  }

  // Q: long-range scan — reveals every world's resource from anywhere.
  function handleScan() {
    if (world.phase !== 'playing' || ship.fuel < VOYAGE_CONFIG.scanCost) return;
    ship.fuel -= VOYAGE_CONFIG.scanCost;
    let revealed = 0;
    for (const planet of world.planets) {
      if (!planet.scanned) { planet.scanned = true; revealed += 1; }
    }
    VoyageAudio.scan();
    voyageAddLog(world, 'Long-range scan: ' + revealed +
      ' new world signatures charted. All resources now visible.');
  }

  // E: begin a survey when parked next to an unsurveyed world.
  function handleSurvey() {
    if (world.phase !== 'playing' || world.survey) return;
    for (const planet of world.planets) {
      if (planet.surveyed) continue;
      if (voyageDistance(ship.x, ship.y, planet.x, planet.y) < planet.radius + VOYAGE_CONFIG.surveyRange) {
        world.survey = { planet: planet, progress: 0 };
        voyageAddLog(world, 'Survey team down on ' + planet.name + '. Hold position…');
        return;
      }
    }
  }

  function resetMission() {
    const fresh = createVoyageWorld();
    const freshShip = createVoyageShip();
    world.phase = 'playing';
    world.credits = 0;
    world.ore = 0;
    world.surveyedCount = 0;
    world.elapsed = 0;
    world.log = fresh.log;
    world.planets = fresh.planets;
    world.survey = null;
    world.surveyFlash = 0;
    world.endReason = '';
    ship.x = freshShip.x; ship.y = freshShip.y;
    ship.vx = 0; ship.vy = 0; ship.angle = 0;
    ship.fuel = VOYAGE_CONFIG.startFuel;
    ship.target = null; ship.docked = false; ship.thrusting = false;
    voyageAddLog(world, 'New mission launched from Harbor Station.');
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    time += dt;

    // One-shot keys, read fresh each frame from the press queue.
    if (voyageTakePressed(input, 'enter') && world.phase === 'title') {
      world.phase = 'playing';
      voyageAddLog(world, 'Launched from Harbor Station. Good hunting, pilot.');
      VoyageAudio.unlock();
    }
    if (voyageTakePressed(input, 'r') && (world.phase === 'complete' || world.phase === 'stranded')) {
      resetMission();
    }
    if (voyageTakePressed(input, 'm')) {
      VoyageAudio.toggleMute();
    }
    if (voyageTakePressed(input, 'q')) {
      handleScan();
    }
    if (voyageTakePressed(input, 'e')) {
      handleSurvey();
    }
    const click = voyageTakeClick(input);
    if (click) handleClick(click);

    if (world.phase === 'playing') {
      world.elapsed += dt;
      if (world.surveyFlash > 0) world.surveyFlash -= dt;
      // Manual flight cancels the autopilot; otherwise the autopilot flies.
      const manual = voyageThrustHeld(input) || voyageTurnHeld(input) !== 0;
      if (manual) ship.target = null;
      if (voyageThrustHeld(input)) voyageThrust(ship, dt);
      const turn = voyageTurnHeld(input);
      if (turn !== 0) voyageTurn(ship, turn, dt);
      if (!manual) voyageAutopilot(ship, dt);
      if (!voyageThrustHeld(input) && !ship.target) ship.thrusting = false;
      voyageIntegrate(ship, dt);
      const wasDocked = ship.docked;
      voyageDockCheck(world, ship, dt);
      if (ship.docked && !wasDocked) {
        VoyageAudio.dock();
        voyageAddLog(world, 'Docked at Harbor Station. Tanks refilling…');
      }
      if (ship.thrusting && time - thrustSoundAt > 0.4) {
        thrustSoundAt = time;
        VoyageAudio.thrust();
      }
      // A running survey channels, then pays out.
      if (world.survey) {
        world.survey.progress += dt / VOYAGE_CONFIG.surveySeconds;
        if (world.survey.progress >= 1) {
          const planet = world.survey.planet;
          world.survey = null;
          VoyageAudio.discover();
          voyageCompleteSurvey(world, planet);
        }
      }
      // Out of fuel and adrift: the mission ends.
      if (voyageIsStranded(world, ship)) {
        world.phase = 'stranded';
        world.endReason = 'FUEL EXHAUSTED — THE REACH KEEPS ITS SECRETS';
        VoyageAudio.alarm();
        voyageAddLog(world, 'Fuel exhausted. Drifting… Harbor Station sends a tug.');
      }
    }

    voyageRender(ctx, world, ship, time);
    requestAnimationFrame(frame);
  }

  // Expose a tiny handle for play-testing: the page title shows the state.
  window.__voyage = { world: world, ship: ship };
  requestAnimationFrame(frame);
})();
