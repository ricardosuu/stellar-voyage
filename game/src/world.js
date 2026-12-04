// Stellar Voyage — world.js
// One job: the state of the Kestrel Reach — planets, station, survey results,
// the discovery log and the mission clock. No drawing here, no input here.

function createVoyageWorld() {
  return {
    // 'title' | 'playing' | 'complete' | 'stranded'
    phase: 'title',
    credits: 0,
    ore: 0,
    surveyedCount: 0,
    elapsed: 0,
    // Discovery log: newest last, each { time, text }.
    log: [
      { time: 'T+00:00', text: 'Harbor Station control: survey the Reach, pilot.' },
      { time: 'T+00:00', text: 'Six worlds charted. Fuel is precious — plan each burn.' },
    ],
    planets: VOYAGE_PLANETS.map(function (p) {
      return {
        id: p.id, name: p.name, x: p.x, y: p.y, radius: p.radius,
        color: p.color, dark: p.dark, resource: p.resource,
        yield: p.yield, blurb: p.blurb,
        surveyed: false, scanned: false,
      };
    }),
    station: { x: VOYAGE_STATION.x, y: VOYAGE_STATION.y, radius: VOYAGE_STATION.radius },
    survey: null, // { planetId, progress } while a survey channel runs
    surveyFlash: 0, // seconds left of the discovery flash after a survey lands
    endReason: '',
  };
}

// Mission clock as T+MM:SS.
function voyageClock(elapsed) {
  const total = Math.floor(elapsed);
  const mm = String(Math.floor(total / 60)).padStart(2, '0');
  const ss = String(total % 60).padStart(2, '0');
  return 'T+' + mm + ':' + ss;
}

function voyageAddLog(world, text) {
  world.log.push({ time: voyageClock(world.elapsed), text: text });
  if (world.log.length > 40) world.log.splice(0, world.log.length - 40);
}

// Distance from the ship to a point on the map.
function voyageDistance(ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  return Math.sqrt(dx * dx + dy * dy);
}

// Nearest unsurveyed planet, for the autopilot hint line.
function voyageNearestUnsurveyed(world, ship) {
  let best = null;
  let bestDist = Infinity;
  for (const planet of world.planets) {
    if (planet.surveyed) continue;
    const d = voyageDistance(ship.x, ship.y, planet.x, planet.y);
    if (d < bestDist) { bestDist = d; best = planet; }
  }
  return best;
}

// Finish a survey channel: pay out, mark the world, write the log, maybe win.
function voyageCompleteSurvey(world, planet) {
  planet.surveyed = true;
  world.surveyedCount += 1;
  world.credits += planet.yield;
  world.ore += planet.yield;
  world.surveyFlash = 1.6;
  voyageAddLog(world, 'SURVEYED ' + planet.name + ' — ' + planet.resource +
    ' secured, +' + planet.yield + ' credits.');
  voyageAddLog(world, planet.name + ': ' + planet.blurb);
  if (world.surveyedCount >= world.planets.length) {
    voyageAddLog(world, 'All six worlds surveyed. The Reach is mapped!');
  }
  if (world.credits >= VOYAGE_CONFIG.creditGoal || world.surveyedCount >= world.planets.length) {
    world.phase = 'complete';
    world.endReason = world.surveyedCount >= world.planets.length
      ? 'ALL SIX WORLDS SURVEYED'
      : 'CREDIT GOAL REACHED';
  }
}
