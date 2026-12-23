// Tuning values for the greybox prototype. Everything that is likely to be
// tweaked by feel lives here so it can be changed in one place.
// Units are metres, seconds, radians unless noted.

export const config = {
  // The standard view is corner-on (diagonal), like the owner's room pictures
  // (tools/room-pipeline/ref/*.jpg): the whole room with a margin at the default zoom, its two
  // near walls cut down. `?camera=square` gives the previous square-on view, `?camera=classic`
  // the older, higher square-on one (both below).
  camera: {
    fov: 42,              // vertical field of view in degrees
    yawOffsetDeg: 45,     // a fixed turn of the whole view off the room's axes (0 = square on)
    pitchDeg: 44,         // angle above the horizon (90 = straight down)
    distance: 16,         // default distance from the focus (zoom)
    minDistance: 8,       // zoom-in limit
    maxDistance: 26,      // zoom-out limit for a small hotel; it grows (src/camera.js) so that zoomed
                          // right out, every revealed room is in view at once
    fitMargin: { x: 0.92, top: 0.62, bottom: 0.5 },   // how much of the screen that overview may fill,
                          // in screen units from the middle (-1..1): clear of the guest strip at the
                          // top and of the panel and the hand at the bottom
    lookAhead: 1.2,       // metres the view is aimed past the guest, toward the camera, so the guest's
                          // room sits a little above the middle of the screen (clear of the hand)
    closePitchDeg: 36,    // ...and the angle it tips up to when zoomed right in (the guests' faces, not their hair)
    // The view's own moves are springs (src/smooth.js): the times are roughly how long each takes to get there (s).
    rotateTime: 0.15,     // a quarter turn (all but still after about 0.45 s)
    followTime: 0.34,     // catching up with the guest it follows...
    leadTime: 0.26,       // ...aimed at where they will be this many seconds on, so a walk stays in the middle
    returnTime: 0.4,      // easing back to the guest, or to a room just opened
    wheelTime: 0.07,      // a step of the mouse wheel
    // A swipe glides on after the finger lifts (none with Reduce Motion). Speeds in m/s at the standard zoom.
    flingTime: 0.28,      // how long the glide lasts, roughly (s)
    flingFrom: 2.5,       // slower than this is a drag put down, not a swipe
    flingMax: 34,
    // A match opens with the view coming in, over `arriveTime` s, from this much further out (a share of the zoom),
    // turned and tipped this much (radians). None with Reduce Motion.
    arriveTime: 2.2, arriveFrom: 0.5, arriveTurn: 0.4, arriveLift: 0.1,
    // Two fingers turned like a dial (radians)
    twistFrom: 0.17,      // a pinch is never quite straight: nothing turns until they have turned this far
    twistTurn: 0.35,      // let go past this, the view goes on to the next corner; short of it, back
    panMargin: 1.5,       // how far past the edge of a revealed room the middle of the screen can be
                          // dragged at the standard zoom (m; a little more when zoomed out), so the
                          // hotel never leaves the screen. The view stays where it is left; it comes back
                          // to the guest only on a new turn, a move, a meeting or the "centre on me" button
    showMargin: { x: 0.96, top: 0.84, bottom: 0.66 },   // the same for the guest's room + a room just
                          // opened, shown together after a door opens (looser: it may touch the interface)
    tagsFrom: 34,         // zoomed out past this distance, guests carry name tags (src/ui/guestTags.js)
    near: 0.5,
    far: 120,             // (raised automatically when zoomed far out over a big hotel)
  },

  // Earlier views, kept for comparison. ?camera=square: the square-on view used before the corner-on
  // one became standard. ?camera=classic: the older, higher square-on view. (?camera=diagonal is the
  // standard view, kept so old links still work.)
  cameraSquare: { yawOffsetDeg: 0, pitchDeg: 42, distance: 11.5, minDistance: 7, maxDistance: 22, lookAhead: 0 },
  cameraClassic: { yawOffsetDeg: 0, pitchDeg: 56, distance: 13, minDistance: 7, maxDistance: 22, lookAhead: 0 },
  cameraDiagonal: {},

  cutaway: {
    threshold: 0.3,       // how directly a wall must face the camera before it is lowered (0..1)
    stubHeight: 0.35,     // height of a lowered wall
    lerpSpeed: 8,         // how quickly walls lower/raise (per second)
  },

  player: {
    speed: 2.9,           // walking speed (m/s). Guests walk only from room to room now (no wandering
                          // inside a room), so a brisker pace keeps turns quick: 8 m between centres ≈ 2.8 s
                          // (was 2.5 / 3.2 s: the owner asked for a bit quicker, 15 Oct 2026). The computer
                          // guests walk a multiple of this (Settings: Bot speed), so they keep up with it
    // How a walk starts, turns and ends (src/player.js). None of it changes how long a walk takes: the time spent
    // easing in and braking is made up by a slightly quicker stride in between.
    easeIn: 0.32,         // seconds to get up to speed (less on a very short walk)
    easeOut: 0.42,        // seconds to brake onto the spot
    cornerRadius: 0.4,    // corners are rounded from this far before to this far after them (m)
    lookAhead: 0.24,      // a guest faces this far ahead along the line, so a turn starts before its corner (m)
    turnTime: 0.11,       // how long a turn takes to settle while walking (s)...
    turnMax: 13,          // ...and the quickest they spin round to set off (rad/s)
    settleTime: 0.26,     // the same for a guest turning on the spot (toward a door, a drawer, another guest)
    settleMax: 5,
    clearance: 0.3,       // minimum distance a character's centre keeps from walls and furniture
  },

  character: {
    strideFrequency: 2.15,    // walk cycles per second (one cycle = two steps) — the placeholder figure
                              // only (kept in step with player.speed: 1.85 at 2.5 m/s); the real guests
                              // match their stride to the distance walked
    legSwing: 0.55,           // radians
    armSwing: 0.38,           // radians
    bobAmplitude: 0.03,       // vertical bob while walking
    ringRadius: 0.42,         // coloured floor ring under each character
    ringActiveOpacity: 0.95,
    ringInactiveOpacity: 0.6,     // (was 0.35: the other guests' rings hardly showed on a red rug)
    ringEdgeOpacity: 0.5,         // the thin dark edge round every ring (src/render/characterView.js)
    ringEdgeActiveOpacity: 0.7,
    ringLightOpacity: 0.55,       // the thin light edge outside that: a ring still shows on a dark floor (the red rug)
    ringLightActiveOpacity: 0.7,
    markerHeight: 0.16,       // how far the active marker floats above the head
    guestScale: 1.1,          // the guests (the pieces-built figures) are drawn this much bigger than their files (a standing guest: 1.66 m -> 1.83 m); where they stand and the rings are unchanged
  },

  grid: {
    cell: 0.25,           // pathfinding cell size
    landingDepth: 1.0,    // how far inside an undiscovered room the player may step through a doorway
    tapSnapRadius: 1.5,   // taps within this distance of walkable floor are snapped to it
  },

  walls: {
    height: 2.8,
    thickness: 0.15,      // each room's walls sit inside its own footprint by this much
  },

  doorways: {
    defaultWidth: 1.2,
  },

  render: {
    maxPixelRatio: 1.5,   // iPads report 2; 1.5 keeps frames smooth (try 2 via __game.setPixelRatio)
    exposure: 1.0,        // overall brightness (tone mapping exposure)
    moodTint: 0.2,        // how much each room's greys lean toward its mood colour (0..1)
    background: '#0d0e16',
    pointLightScale: 22,  // multiplies mood.intensity from the data file into Three.js light units
    lightPool: 8,         // point lights handed to the room lights nearest the camera (fixed count)
    hemisphere: { sky: '#ffffff', ground: '#3a3438', baseIntensity: 0.6 },
    ambientLerp: 1.5,     // how quickly the global light level follows the current room's mood (per second)
    revealDuration: 0.75, // seconds for a newly discovered room to "rise" into view (its lamps come on after it: flicker.js)
    aside: 0.8,           // how bright the rooms the guest is not in are drawn beside theirs (1: the same); all the same zoomed out
  },

  palette: {
    floor: '#6a6a72',
    wall: '#a2a2a8',
    furniture: '#7c7e88',
    player: '#e9c98f',
    playerMarker: '#3a2a1a',
    doorStrip: '#57575f',
    frontier: '#ffcc66',
    usable: '#f4cf6a',   // the dotted path and the outline of a room you are about to walk to
    exit: '#8ff5b0',
  },


  // The ground the hotel stands on (src/render/ground.js): the dark far off, near the walls, and the brass of the floor plan
  // drawn faintly on it. `tile`: the grid the rooms are laid on (m).
  ground: { far: '#0d0e16', near: '#262330', brass: '#c9a24e', tile: 8 },

  // The fogged, unknown room shown beyond every closed door that can still be opened (src/render/fog.js):
  // a soft, slowly drifting mist the size of a room. Beyond the doors of the active guest's own room it
  // is brighter, with a gently pulsing gold edge and an "Explore · 1 AP" tag; elsewhere it is dimmer.
  fog: {
    size: 7.7,            // metres square (a tile is 8: a touch smaller, so it never covers a wall)
    layers: [             // stacked mist planes, low to high: height, opacity, size (share of `size`)
      { y: 0.03, alpha: 0.9, scale: 1.0 },
      { y: 0.6, alpha: 0.32, scale: 0.9 },
      { y: 1.15, alpha: 0.16, scale: 0.78 },
    ],
    mist: '#8f97b4',      // the wisps
    deep: '#1f2233',      // between them
    edge: '#ffd27a',      // the frame round a room you can explore now
    dim: 0.55,            // fog beyond other rooms' doors is this bright
    drift: 0.035,         // how fast the mist drifts
    fade: 0.6,            // seconds for a fog room to clear (its door opened) or to appear
  },

  exit: {
    overlayDelay: 0.7,    // seconds after entering the exit room before the overlay appears
  },

  ui: {
    toastDuration: 2.2,
  },

  attackCost: 1,   // mirror of rules.actionCost.attack for the encounter modal

};
