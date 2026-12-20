/* The lesson path. Each stage holds lessons; each lesson is a list of steps.
   Step types (drawn by app.js):
     read    - words, optionally with a fingering picture (note), a row of notes on the staff (row),
               labelled note shapes (shapes), a line of music (figure) or a drawing (art)
     explore - tap every hole to learn which finger covers it
     layout  - choose where the two tiny holes are
     note    - meet a new note: picture, staff, hear it, play it
     finger  - cover the right holes on the picture
     name    - name notes shown on the staff
     steady  - hold one note steady
     play    - play a short line of music
     rhythm  - tap a rhythm in time
     reward  - the lesson's last step: what you can do now, and any song (or page) it unlocks
   Each lesson has a `can` line: what the player can do once it is finished. */
(function (root) {
  'use strict';
  var OQ = (root.OQ = root.OQ || {});

  var STAGES = [
    {
      id: 'workshop', title: 'The Workshop', line: 'Get to know your ocarina.',
      lessons: [
        {
          id: 'hold', can: 'You know where every finger goes.', title: 'Hold your ocarina', blurb: 'Hands, holes and where the tiny ones hide.',
          steps: [
            {
              type: 'read', title: 'Twelve holes, ten fingers', note: 'F5',
              body: ['Your ocarina has twelve holes. Ten are big and two are tiny.',
                'You change the note by covering and opening holes. More holes covered makes a lower note. Fewer holes covered makes a higher note.',
                'The picture shows your ocarina from above, with the mouthpiece pointing at you. You will see this picture a lot.']
            },
            {
              type: 'read', title: 'How to hold it', art: 'hands',
              body: ['Point the mouthpiece at your mouth. Your left hand takes the fat end and your right hand takes the thin end.',
                'Your left palm faces you, so those fingers curl over the top from the far side. Your right palm faces away, so those fingers reach over from your side.',
                'Both thumbs go underneath. Cover each hole with the soft, flat pad of your finger, not the tip. A flat pad seals the hole better.']
            },
            { type: 'explore', title: 'Find every hole', body: ['Tap each big hole to see which finger covers it. Put that finger on your real ocarina as you go.'] },
            {
              type: 'layout', title: 'Find the two tiny holes',
              body: ['Look closely at the top of your ocarina. The two tiny holes sit beside bigger ones. Where are yours?',
                'You only need the tiny holes for the two very lowest notes, much later on.']
            },
            {
              type: 'read', title: 'Lips and angle', art: 'level',
              body: ['Rest the mouthpiece lightly between your lips. Do not bite it and do not push it in far.',
                'Keep the ocarina level, like a tray. If you tip it up or down the air gets pinched and the sound turns weak.',
                'Your hands hold the ocarina up. Your lips only make a seal.']
            },
            { type: 'reward', title: 'Lesson done' }
          ]
        },
        {
          id: 'breath', can: 'You can play a clear, steady A.', title: 'Breath and \u201ctu\u201d', blurb: 'Make your first clear note.',
          steps: [
            {
              type: 'read', title: 'Soft, steady air',
              body: ['An ocarina needs much less air than you think. Blow as if you were slowly fogging up a window.',
                'Your breath also tunes the note. Blow too hard and the note goes too high and squeaky. Blow too softly and it sags too low.',
                'Low notes like gentle air. High notes like faster air.']
            },
            {
              type: 'read', title: 'Start every note with \u201ctu\u201d',
              body: ['Whisper \u201ctu\u201d. Feel your tongue tap just behind your top teeth and let the air go.',
                'That little tap gives every note a clean start. Players call it tonguing.',
                'Try it without the ocarina first: tu, tu, tu, tuuuuu.']
            },
            {
              type: 'note', note: 'A4', title: 'Your first note: A',
              body: ['Cover the holes that are filled in. Leave the empty rings open. Your left ring finger and all four right-hand fingers stay up.',
                'Rest your right pinky on the body beside its hole. That keeps the ocarina steady.',
                'The small card shows how A is written in sheet music. You will learn to read it in The Library. For now, follow the pictures and letters.']
            },
            { type: 'steady', note: 'A4', title: 'Hold it steady', body: ['Say \u201ctu\u201d and hold A for three slow counts. Keep the sound smooth, with no wobble.'] },
            { type: 'play', title: 'Four clean starts', time: [4, 4], bpm: 72, bars: ['A4/q A4/q A4/q A4/q'], body: ['Play A four times. Start each one with \u201ctu\u201d.'] },
            { type: 'reward', title: 'Lesson done' }
          ]
        }
      ]
    },
    {
      id: 'forest', title: 'The Forest Path', line: 'Three notes and your first song.',
      lessons: [
        {
          id: 'first-notes', can: 'You can play F, A and B.', title: 'B and F', blurb: 'Two new notes join A.', unlocks: ['saria-short'],
          steps: [
            { type: 'note', note: 'B4', title: 'New note: B', body: ['From A, lift your left middle finger. Your left pointer and pinky stay down.'] },
            { type: 'finger', note: 'B4', title: 'Show me B', body: ['Tap the holes you cover for B.'] },
            { type: 'play', title: 'A and B', time: [4, 4], bpm: 72, bars: ['A4/q B4/q A4/q B4/q'], body: ['Only one finger moves. Keep the others still.'] },
            { type: 'note', note: 'F4', title: 'New note: F', body: ['Now the left hand covers everything, and your right pointer goes down too.', 'F is lower, so blow a little more gently.'] },
            { type: 'finger', note: 'F4', title: 'Show me F', body: ['Tap the holes you cover for F.'] },
            { type: 'play', title: 'F, A, B', time: [4, 4], bpm: 72, bars: ['F4/q A4/q B4/h'], body: ['Three notes going up. Hold the last one for two counts.'] },
            { type: 'reward', title: 'You earned a song' }
          ]
        }
      ]
    },
    {
      id: 'hilltop', title: 'The Hilltop', line: 'Reach up to high D.',
      lessons: [
        {
          id: 'high-d', can: 'You can reach high D.', title: 'High D', blurb: 'Your thumb learns to lift.', unlocks: ['epona-short', 'zelda-short'],
          steps: [
            {
              type: 'read', title: 'Thumbs can lift too',
              body: ['So far both thumbs have stayed on their holes underneath. For high D, your left thumb comes off.',
                'With so few fingers down, the ocarina balances on your right thumb underneath and your right pinky resting on top.']
            },
            { type: 'note', note: 'D5', title: 'New note: high D', body: ['Only your left pinky and right thumb cover holes.', 'High notes need faster air. Blow a bit harder than for B.'] },
            { type: 'finger', note: 'D5', title: 'Show me high D', body: ['Tap the holes you cover for high D. Do not forget the thumb underneath.'] },
            { type: 'play', title: 'B and high D', time: [4, 4], bpm: 72, bars: ['B4/q D5/q B4/q D5/q'], body: ['Left pointer and left thumb lift together, then land together.'] },
            { type: 'play', title: 'Coming down', time: [4, 4], bpm: 72, bars: ['D5/q B4/q A4/h'], body: ['Ease off your breath as the notes get lower.'] },
            { type: 'reward', title: 'Two songs at once' }
          ]
        }
      ]
    },
    {
      id: 'stones', title: 'The Stepping Stones', line: 'Jump between notes that are far apart.',
      lessons: [
        {
          id: 'jumps', can: 'You can jump between notes that are far apart.', title: 'Jumping', blurb: 'Move several fingers as one team.', unlocks: ['sun-short'],
          steps: [
            {
              type: 'read', title: 'Fingers move together',
              body: ['When a tune jumps, several fingers move at the same moment. If one is late, you hear an extra note squeeze in.',
                'Practice the jump silently first. Move your fingers back and forth without blowing until they land together.']
            },
            { type: 'play', title: 'A to F', time: [4, 4], bpm: 72, bars: ['A4/q F4/q A4/q F4/q'], body: ['Two fingers go down together: left ring and right pointer.'] },
            { type: 'play', title: 'F to high D', time: [4, 4], bpm: 66, bars: ['F4/q D5/q F4/q D5/q'], body: ['A big jump. Five fingers lift at once, and your air speeds up.'] },
            { type: 'play', title: 'Quick, quick, long', time: [3, 4], bpm: 80, bars: ['A4/8 F4/8 D5/q r/q'], body: ['The first two notes are quick. Then high D, then one beat of silence.'] },
            { type: 'reward', title: 'A new song' }
          ]
        }
      ]
    },
    {
      id: 'cave', title: 'The Deep Cave', line: 'Low notes need a careful seal.',
      lessons: [
        {
          id: 'low-d', can: 'You can seal the low notes.', title: 'Low D', blurb: 'Nine holes covered at once.', unlocks: ['time-short'],
          steps: [
            {
              type: 'read', title: 'Low notes need a good seal',
              body: ['For low D you cover nine holes. If even one leaks a little, the note squeaks or will not sound.',
                'Press with flat finger pads. If the note is not clear, lift and replace one finger at a time to find the leak.',
                'Blow more gently than for any note so far.']
            },
            { type: 'note', note: 'D4', title: 'New note: low D', body: ['Cover everything except the hole under your right pinky.'] },
            { type: 'finger', note: 'D4', title: 'Show me low D', body: ['Tap the holes you cover for low D.'] },
            { type: 'play', title: 'Long and low', time: [4, 4], bpm: 66, bars: ['D4/h D4/h'], body: ['Two long, gentle notes.'] },
            { type: 'play', title: 'A, low D, F', time: [4, 4], bpm: 72, bars: ['A4/q D4/h F4/q'], body: ['The middle note is twice as long as the others.'] },
            { type: 'reward', title: 'A new song' }
          ]
        },
        {
          id: 'leap', can: 'You can leap from low D to high D.', title: 'The big leap', blurb: 'Low D to high D in one go.', unlocks: ['storms-short'],
          steps: [
            {
              type: 'read', title: 'Bottom to top',
              body: ['Low D and high D share a name. High D is the same note, eight steps up.',
                'To leap between them, seven fingers move at once and your breath changes from gentle to fast.']
            },
            { type: 'play', title: 'Slow leaps', time: [4, 4], bpm: 60, bars: ['D4/q D5/q D4/q D5/q'], body: ['Take your time. Gentle air for low D, faster air for high D.'] },
            { type: 'play', title: 'Up through F', time: [3, 4], bpm: 84, bars: ['D4/8 F4/8 D5/h'], body: ['Quick, quick, then hold the high D.'] },
            { type: 'reward', title: 'A new song' }
          ]
        }
      ]
    },
    {
      id: 'library', title: 'The Library', line: 'Learn to read real sheet music.',
      lessons: [
        {
          id: 'staff', can: 'You can read your notes on the staff.', title: 'Reading the staff', blurb: 'Lines, spaces and where your notes live.',
          steps: [
            {
              type: 'read', title: 'Five lines', row: ['D4', 'F4', 'A4', 'B4', 'D5'],
              body: ['Music is written on five lines called the staff. A note sits on a line or in the space between two lines.',
                'The higher a note sits, the higher it sounds. The curly sign at the start is the treble clef.',
                'Here are the five notes you already play, from lowest to highest.']
            },
            { type: 'name', title: 'Name that note', notes: ['D4', 'F4', 'A4', 'B4', 'D5'], count: 6, body: ['Which note is this?'] },
            {
              type: 'read', title: 'Two memory tricks', row: ['F4', 'A4', 'C5', 'E5'],
              body: ['The four spaces, from the bottom up, spell FACE.',
                'The five lines, from the bottom up, are E, G, B, D, F. Some people remember them as Every Good Bird Does Fly.',
                'The letters only run from A to G. After G they start again at A.']
            },
            { type: 'name', title: 'Lines and spaces', notes: ['E4', 'F4', 'G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'F5'], count: 8, body: ['Use FACE and the bird to work it out.'] },
            { type: 'play', title: 'Read it, then play it', time: [4, 4], bpm: 72, bars: ['D4/q F4/q A4/q B4/q', 'D5/h A4/h'], body: ['Your five notes, written on the staff. Read each one, then play it.'] },
            { type: 'reward', title: 'Lesson done' }
          ]
        },
        {
          id: 'rhythm', can: 'You can count and tap a rhythm.', title: 'How long is a note?', blurb: 'Count beats and tap rhythms.', unlocks: ['epona-long'],
          steps: [
            {
              type: 'read', title: 'The shape tells you the length',
              shapes: [
                { bar: 'B4/q', name: 'Quarter note', sub: '1 beat' },
                { bar: 'B4/h', name: 'Half note', sub: '2 beats' },
                { bar: 'B4/h.', name: 'Dotted half note', sub: '3 beats' }
              ],
              body: ['Music has a steady beat, like a ticking clock. Each note lasts for a number of beats.',
                'A filled-in note with a stem is a quarter note. It lasts one beat.',
                'An empty note with a stem is a half note. It lasts two beats. Add a dot and it lasts three.']
            },
            { type: 'rhythm', title: 'One beat each', time: [4, 4], bpm: 80, bars: ['B4/q B4/q B4/q B4/q'], body: ['Four quarter notes, one on every beat. The clicks keep the beat for you.'] },
            { type: 'rhythm', title: 'Long, short, short', time: [4, 4], bpm: 80, bars: ['B4/h B4/q B4/q'], body: ['The first note lasts two beats. Tap, wait a beat, then tap, tap.'] },
            {
              type: 'read', title: 'Quick notes and rests',
              shapes: [
                { bar: 'B4/8 B4/8', name: 'Two eighth notes', sub: '1 beat together' },
                { bar: 'r/q', name: 'Quarter rest', sub: '1 beat of silence' }
              ],
              body: ['Two notes joined by a bar across the top are eighth notes. They share one beat, so they go twice as fast.',
                'A rest means silence. You stop the sound but keep counting.']
            },
            { type: 'rhythm', title: 'Quick, quick, slow', time: [4, 4], bpm: 76, bars: ['B4/8 B4/8 B4/q B4/h'], body: ['Two quick taps squeeze into the first beat.'] },
            {
              type: 'read', title: 'Bars and the two numbers',
              figure: { time: [3, 4], bars: ['B4/q B4/q B4/q', 'B4/h.'] },
              body: ['Upright lines cut the music into bars. Every bar holds the same number of beats.',
                'The two numbers at the start tell you how many. With 3 on top you count 1, 2, 3 in every bar. With 4 on top you count to 4.']
            },
            { type: 'rhythm', title: 'Counting in three', time: [3, 4], bpm: 84, bars: ['B4/8 B4/8 B4/h', 'B4/h B4/q', 'B4/h.'], body: ['Count 1, 2, 3 in each bar. The last note lasts a whole bar.'] },
            { type: 'play', title: 'Now on your ocarina', time: [4, 4], bpm: 76, bars: ['B4/8 B4/8 B4/q B4/h'], body: ['Play quick, quick, slow on B. Start every note with \u201ctu\u201d.'] },
            { type: 'reward', title: 'Your first full song' }
          ]
        }
      ]
    },
    {
      id: 'hall', title: 'The Great Hall', line: 'More notes, longer songs.',
      lessons: [
        {
          id: 'more-notes', can: 'You can play a whole scale.', title: 'E, G and two Cs', blurb: 'Fill in the gaps and play a whole scale.', unlocks: ['zelda-long', 'time-long'],
          steps: [
            { type: 'note', note: 'G4', title: 'New note: G', body: ['The whole left hand is down and the whole right hand is up, except the thumb underneath.'] },
            { type: 'note', note: 'E4', title: 'New note: E', body: ['From low D, lift your right ring finger as well.'] },
            { type: 'note', note: 'C4', title: 'New note: low C', body: ['All ten big holes covered. This is the lowest note without the tiny holes. Blow very gently.'] },
            { type: 'finger', note: 'E4', title: 'Show me E', body: ['Tap the holes you cover for E.'] },
            { type: 'note', note: 'C5', title: 'New note: high C', body: ['Only your left pinky and both thumbs are down.'] },
            { type: 'play', title: 'Climbing the scale', time: [4, 4], bpm: 72, bars: ['C4/q D4/q E4/q F4/q', 'G4/q A4/q B4/q C5/q'], body: ['One finger lifts for each new note. Let your breath get a little faster as you climb.'] },
            { type: 'play', title: 'And back down', time: [4, 4], bpm: 72, bars: ['C5/q B4/q A4/q G4/q', 'F4/q E4/q D4/q C4/q'], body: ['One finger lands for each note. Ease your breath as you go down.'] },
            { type: 'reward', title: 'Two full songs' }
          ]
        },
        {
          id: 'quick', can: 'You can play quick notes cleanly.', title: 'Quick fingers', blurb: 'Play fast notes cleanly.', unlocks: ['saria-long'],
          steps: [
            {
              type: 'read', title: 'Fast is slow, sped up',
              body: ['Fast tunes are learned slowly. Play so slowly that every note is right, then speed up a little at a time.',
                'Keep your fingers close to the holes. A finger that flies high takes longer to come back.',
                'Use a light tongue for quick notes: tu-tu-tu-tu, as soft as you can.']
            },
            { type: 'note', note: 'E5', title: 'New note: high E', body: ['From high D, roll your right thumb off its hole. Only your left pinky covers a hole now.', 'Hold the ocarina between your right pinky on top and the side of your right thumb underneath.'] },
            { type: 'play', title: 'Tumbling down', time: [4, 4], bpm: 80, bars: ['B4/8 C5/8 B4/8 G4/8 E4/h'], body: ['Four quick notes, then a long one.'] },
            { type: 'play', title: 'Up to high E', time: [4, 4], bpm: 80, bars: ['F4/8 A4/8 B4/8 E5/8 D5/q B4/8 C5/8'], body: ['This is the trickiest bar of the next song. Go slowly.'] },
            { type: 'reward', title: 'A fast one' }
          ]
        }
      ]
    },
    {
      id: 'summit', title: 'The Summit', line: 'The highest and lowest notes of all.',
      lessons: [
        {
          id: 'top', can: 'You can play the highest notes.', title: 'The top notes', blurb: 'High F, with every hole open.', unlocks: ['sun-long', 'storms-long'],
          steps: [
            {
              type: 'read', title: 'Holding on with nothing covered',
              body: ['For high F every hole is open, so no finger is on a hole to hold the ocarina.',
                'Rest your right pinky on the body beside its hole, and your left pointer on the body beside its hole. Your thumbs slide next to their holes underneath.',
                'The top notes need your fastest air. If they sound airy, blow faster, not harder.']
            },
            { type: 'note', note: 'F5', title: 'New note: high F', body: ['From high E, lift your left pinky. Every hole is open.'] },
            { type: 'play', title: 'Three steps up', time: [4, 4], bpm: 66, bars: ['D5/q E5/q F5/h'], body: ['Left thumb off, right thumb off, left pinky off.'] },
            { type: 'play', title: 'Rocking at the top', time: [4, 4], bpm: 72, bars: ['E5/q F5/q E5/q F5/q'], body: ['Only your left pinky moves.'] },
            { type: 'play', title: 'The long climb', time: [3, 4], bpm: 76, bars: ['G4/8 A4/8 B4/8 C5/8 D5/8 E5/8', 'F5/h.'], body: ['Six quick notes straight up the scale, then hold high F.'] },
            { type: 'reward', title: 'The two hardest songs' }
          ]
        },
        {
          id: 'tiny', can: 'You know every note on your ocarina.', title: 'The tiny holes', blurb: 'Low B and low A, the very bottom.', unlocks: ['compose'],
          steps: [
            {
              type: 'read', title: 'Two notes below low C',
              body: ['The tiny holes give you two extra notes below low C.',
                'You cover a tiny hole by sliding a finger forward so its pad covers its own hole and the tiny hole next to it.',
                'These notes need the gentlest breath of all. Blow as softly as you can and still make a sound.']
            },
            { type: 'note', note: 'B3', title: 'New note: low B', body: ['Cover all ten big holes and one tiny hole.', 'If it sounds wrong, try covering the other tiny hole. Ocarinas differ here.'] },
            { type: 'note', note: 'A3', title: 'New note: low A', body: ['Cover everything: ten big holes and both tiny holes.'] },
            { type: 'play', title: 'Down to the bottom', time: [4, 4], bpm: 60, bars: ['C4/q B3/q A3/h'], body: ['Slow and very soft.'] },
            { type: 'reward', title: 'You know every note' }
          ]
        }
      ]
    }
  ];

  var ALL = [];
  STAGES.forEach(function (st) {
    st.lessons.forEach(function (l) { l.stage = st.id; ALL.push(l); });
  });

  function byId(id) {
    for (var i = 0; i < ALL.length; i++) if (ALL[i].id === id) return ALL[i];
    return null;
  }
  // The lesson that unlocks a song or page.
  function unlockerOf(thing) {
    for (var i = 0; i < ALL.length; i++) {
      if ((ALL[i].unlocks || []).indexOf(thing) >= 0) return ALL[i];
    }
    return null;
  }

  OQ.lessons = { STAGES: STAGES, ALL: ALL, byId: byId, unlockerOf: unlockerOf };
})(typeof window !== 'undefined' ? window : globalThis);
