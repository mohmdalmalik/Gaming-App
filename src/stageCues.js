// What the guests' figures do when something happens: turn to the door they open and reach for it, bend to the drawer they
// search, nod over a trade, strike and flinch, perk up in the Infirmary. Read every frame from what the engine has just
// announced to the WHOLE table (state.events), exactly as the sounds are (src/audio/gameSounds.js), so it is the same in
// Single player and at a Co-op table and shows nobody more than everyone already knows. Pictures only.
//
//   const cues = createStageCues({ state, floor, spotOf, attend, play, shake });
//   spotOf(roomId) -> [x, z] | null       the room's searched furniture (or its job's: src/data/hotel.js)
//   attend(seat, x, z, secs)              turn to a point (src/manners.js)     play(seat, name)   a gesture (characterView.js)
//   cues.update(running)                  each frame
export function createStageCues({ state, floor, spotOf, placeOf, attend, play, shake }) {
  let list = null, idx = 0;
  const doorPoint = id => (floor.doorways.find(d => d.id === id) || floor.frontier.find(d => d.id === id))?.center ?? null;
  const turnTo = (seat, p, secs) => { if (p) attend(seat, p[0], p[1], secs); };
  const each = {
    open(e) { turnTo(e.seat, doorPoint(e.door) || floor.rooms.get(e.revealed)?.center, 2.4); play(e.seat, 'reach'); },
    unlock(e) { turnTo(e.by, floor.rooms.get(e.room)?.center, 1.8); play(e.by, 'reach'); },
    barricade(e) { turnTo(e.by, doorPoint(e.door), 1.8); play(e.by, 'reach'); },
    search(e) { turnTo(e.seat, spotOf(e.room), 2.2); play(e.seat, 'search'); },
    switchboard(e) { turnTo(e.by, spotOf(state.players[e.by]?.currentRoom), 2); play(e.by, 'reach'); },
    infirmary(e) { play(e.seat, 'cheer'); },
    trade(e) { turnTo(e.a, placeOf(e.b), 1.8); turnTo(e.b, placeOf(e.a), 1.8); play(e.a, 'nod'); play(e.b, 'nod'); },
    attack(e) {
      turnTo(e.by, placeOf(e.target), 1.6); turnTo(e.target, placeOf(e.by), 1.6);
      play(e.by, 'strike');
      if (!e.killed) play(e.target, 'hurt');
      shake(e.killed ? 0.16 : 0.1);
    },
  };
  return {
    update(running) {
      const events = state.events;
      if (!running || !events) { list = null; return; }
      // (a new game, or a view that brings a backlog, a hidden page or a reconnection: carried on from here, not replayed)
      if (events !== list || idx > events.length || events.length - idx > 8) { list = events; idx = events.length; return; }
      for (; idx < events.length; idx++) each[events[idx].type]?.(events[idx]);
    },
  };
}
