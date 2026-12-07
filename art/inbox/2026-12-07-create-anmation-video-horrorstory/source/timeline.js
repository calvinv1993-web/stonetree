// The Vanishing at Flannan Isles: the whole video as data, shared by the picture (page.js) and the sound (audio.js).
// Each scene: how long it lasts (s), what it draws (draw), its captions (t: seconds into the scene) and its sound cues.
// A cue is one sound effect at a moment, with the comic sound word shown at that same moment (word), so what you hear
// and what you see start together. amb: the background sound of the scene (wind, waves, rain, storm, inside, calm).
// mood: how the music feels (0 calm … 3 dread).
'use strict';
(function () {
  const SCENES = [
    { id: 'title', dur: 7, draw: 'title', amb: 'storm', mood: 2,
      caps: [],
      cues: [{ t: 1.2, sfx: 'thunder', word: 'KRA-KOOM!' }] },
    { id: 'isles', dur: 13, draw: 'isles', amb: 'sea', mood: 0,
      caps: [{ t: 0.6, text: 'Twenty miles west of Scotland’s Outer Hebrides lie the Flannan Isles.' },
        { t: 5.5, text: 'Seven islands. No trees. No people. Only seabirds… and one lighthouse.' }],
      cues: [{ t: 2.2, sfx: 'gulls', word: 'KREE! KREE!' }, { t: 8.5, sfx: 'gulls' }] },
    { id: 'keepers', dur: 13, draw: 'keepers', amb: 'wind', mood: 1,
      caps: [{ t: 0.5, text: 'The light on Eilean Mòr was lit for the first time in December 1899.' },
        { t: 5.2, text: 'Three keepers lived there: James Ducat, Thomas Marshall and Donald MacArthur.' }],
      cues: [{ t: 4.6, sfx: 'steps', word: 'TOK TOK TOK' }] },
    { id: 'routine', dur: 10, draw: 'routine', amb: 'inside', mood: 1,
      caps: [{ t: 0.5, text: 'Life there was hard and lonely, and it ran by the clock.' },
        { t: 4.8, text: 'Every night, the lamp had to burn until dawn. No exceptions.' }],
      cues: [{ t: 0.3, sfx: 'clock', word: 'TICK… TOCK…' }] },
    { id: 'archtor', dur: 12, draw: 'archtor', amb: 'storm', mood: 2,
      caps: [{ t: 0.5, text: '15 December 1900. Midnight. The steamer Archtor passes the islands in a storm.' },
        { t: 6.0, text: 'Her captain looks out for the Flannan light…' }],
      cues: [{ t: 2.0, sfx: 'engine', word: 'CHUG CHUG' }, { t: 8.4, sfx: 'thunder', word: 'BOOM!' }] },
    { id: 'dark', dur: 8, draw: 'dark', amb: 'storm', mood: 3,
      caps: [{ t: 0.6, text: '…and sees nothing. The lighthouse is dark.' }],
      cues: [{ t: 0.4, sfx: 'sting', word: '' }] },
    { id: 'delay', dur: 12, draw: 'delay', amb: 'storm', mood: 2,
      caps: [{ t: 0.5, text: 'The relief ship Hesperus was due on 20 December.' },
        { t: 5.0, text: 'Storms kept it away for six more days.' }],
      cues: [{ t: 2.5, sfx: 'pages', word: 'FLIP FLIP FLIP' }, { t: 7.8, sfx: 'thunder', word: 'KRAKK!' }] },
    { id: 'arrive', dur: 15, draw: 'arrive', amb: 'sea', mood: 2,
      caps: [{ t: 0.5, text: '26 December. The Hesperus reaches Eilean Mòr. No flag flies. Nobody waits on the landing.' },
        { t: 7.6, text: 'The captain sounds the whistle. Fires a rocket. Nothing.' }],
      cues: [{ t: 8.2, sfx: 'whistle', word: 'HOOOOONK!' }, { t: 11.2, sfx: 'rocket', word: 'FWOOSH… POP!' }] },
    { id: 'climb', dur: 12, draw: 'climb', amb: 'wind', mood: 2,
      caps: [{ t: 0.5, text: 'Relief keeper Joseph Moore goes up the steep steps to the lighthouse, alone.' }],
      cues: [{ t: 1.4, sfx: 'steps', word: 'TOK TOK' }, { t: 6.5, sfx: 'heartbeat', word: 'BA-DUM… BA-DUM…' }] },
    { id: 'door', dur: 10, draw: 'door', amb: 'wind', mood: 3, open: 3.5,
      caps: [{ t: 0.5, text: 'The gate is shut. The door is shut.' }],
      cues: [{ t: 3.5, sfx: 'creak', word: 'CREEEEAK…' }] },
    { id: 'inside', dur: 15, draw: 'inside', amb: 'inside', mood: 3,
      caps: [{ t: 0.5, text: 'Inside, the clock has stopped.' }, { t: 5.0, text: 'The fire is cold ash. It hasn’t burned for days.' },
        { t: 10.0, text: 'The beds are empty.' }],
      cues: [{ t: 0.4, sfx: 'lasttick', word: 'tick.' }, { t: 10.2, sfx: 'heartbeat' }] },
    { id: 'coats', dur: 14, draw: 'coats', amb: 'inside', mood: 3,
      caps: [{ t: 0.5, text: 'Two oilskin coats are gone. The third still hangs on its hook.' },
        { t: 7.0, text: 'One man ran out into the weather without his coat.' }],
      cues: [{ t: 3.2, sfx: 'gust', word: 'WHOOO…' }, { t: 3.4, sfx: 'hook', word: '' }] },
    { id: 'search', dur: 13, draw: 'search', amb: 'rain', mood: 2,
      caps: [{ t: 0.5, text: 'Moore and the crew search the whole island. Every cliff. Every gully.' },
        { t: 6.5, text: 'They find no one. Not a trace.' }],
      cues: [{ t: 1.5, sfx: 'steps' }, { t: 7.2, sfx: 'thunder', word: 'RUMMMBLE' }] },
    { id: 'landing', dur: 16, draw: 'landing', amb: 'sea', mood: 2,
      caps: [{ t: 0.5, text: 'At the west landing they find the damage: iron railings bent, rocks torn loose…' },
        { t: 7.0, text: '…and a box of ropes, kept 33 metres above the sea, smashed and empty.' }],
      cues: [{ t: 4.0, sfx: 'crash', word: 'SPLAAASH!' }, { t: 11.5, sfx: 'crash' }] },
    { id: 'wave', dur: 15, draw: 'wave', amb: 'storm', mood: 3, crash: 9.0,
      caps: [{ t: 0.5, text: 'The inspector’s conclusion: on the afternoon of 15 December, the men went down to secure the landing…' },
        { t: 8.5, text: '…and an enormous wave swept them away.' }],
      cues: [{ t: 6.0, sfx: 'rumble', word: '' }, { t: 9.0, sfx: 'bigcrash', word: 'KA-BOOOOSH!!' }] },
    { id: 'why', dur: 14, draw: 'why', amb: 'inside', mood: 3,
      caps: [{ t: 0.5, text: 'But why did one man run out without his coat?' },
        { t: 6.0, text: 'And why was no one left to watch the light, as the rules demanded?' }],
      cues: [{ t: 2.0, sfx: 'heartbeat', word: 'BA-DUM' }, { t: 9.5, sfx: 'sting' }] },
    { id: 'legend', dur: 15, draw: 'legend', amb: 'inside', mood: 1,
      caps: [{ t: 0.5, text: 'Later tellings added more: an overturned chair, a meal left uneaten, strange storm notes in the log.' },
        { t: 8.5, text: 'None of that is in the real reports. The truth is strange enough.' }],
      cues: [{ t: 1.0, sfx: 'pages', word: 'RUSTLE' }, { t: 8.2, sfx: 'stamp', word: 'THUMP!' }] },
    { id: 'today', dur: 13, draw: 'today', amb: 'calm', mood: 0,
      caps: [{ t: 0.5, text: 'The light of Eilean Mòr still shines today.' },
        { t: 5.0, text: 'But nobody lives there anymore. Since 1971 it has kept watch on its own.' }],
      cues: [{ t: 2.5, sfx: 'gulls' }] },
    { id: 'end', dur: 7, draw: 'end', amb: 'calm', mood: 2,
      caps: [],
      cues: [{ t: 0.8, sfx: 'boom', word: '' }] },
  ];
  // The 20-second preview (PREVIEW=1): three scenes, shortened, to judge the style and the sound first
  const PREVIEW = [
    { id: 'title', dur: 6, draw: 'title', amb: 'storm', mood: 2, caps: [], cues: [{ t: 1.0, sfx: 'thunder', word: 'KRA-KOOM!' }] },
    { id: 'door', dur: 7, draw: 'door', amb: 'wind', mood: 3, open: 2.0,
      caps: [{ t: 0.3, text: '26 December 1900. The relief keeper finds the gate shut. The door shut.' }],
      cues: [{ t: 2.0, sfx: 'creak', word: 'CREEEEAK…' }] },
    { id: 'wave', dur: 7, draw: 'wave', amb: 'storm', mood: 3, crash: 4.0,
      caps: [{ t: 0.3, text: 'Three keepers. One storm. One enormous wave.' }],
      cues: [{ t: 1.0, sfx: 'rumble', word: '' }, { t: 4.0, sfx: 'bigcrash', word: 'KA-BOOOOSH!!' }] },
  ];
  const preview = typeof process !== 'undefined' ? process.env.PREVIEW === '1' : !!globalThis.PREVIEW;
  const list = preview ? PREVIEW : SCENES;
  let at = 0;
  for (const s of list) { s.start = at; at += s.dur; }
  const TIMELINE = { fps: 30, width: 1920, height: 1080, total: at, scenes: list,
    title: 'The Vanishing at Flannan Isles', sub: 'A true story · December 1900' };
  if (typeof module !== 'undefined') module.exports = TIMELINE; else globalThis.TIMELINE = TIMELINE;
})();
