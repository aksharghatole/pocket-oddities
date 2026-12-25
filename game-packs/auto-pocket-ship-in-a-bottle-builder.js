/* Pocket Ship-in-a-Bottle Builder — fit tiny ship parts through a narrow glass neck. */
(() => {
  'use strict';
  const parts = [
    { id: 'hull', label: 'HULL', color: '#d69a62' },
    { id: 'mast', label: 'MAST', color: '#e7d6a8' },
    { id: 'sail', label: 'SAIL', color: '#8ec9d7' }
  ];
  const builds = [
    { name: 'THE TIDAL WREN', steps: [{part:'hull',turns:0},{part:'mast',turns:1},{part:'sail',turns:3}] },
    { name: 'THE GLASSFINCH', steps: [{part:'mast',turns:2},{part:'hull',turns:1},{part:'sail',turns:0}] },
    { name: 'THE LITTLE ORBIT', steps: [{part:'hull',turns:3},{part:'sail',turns:2},{part:'mast',turns:1}] }
  ];
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
  window.PocketOddities.register(
    ['Pocket Ship-in-a-Bottle Builder','puzzle','⛵',
      'Build tiny sailing ships inside glass bottles by turning each part to fit through the neck.',
      'Choose the next ship part in the correct order. Rotate it clockwise with TURN PART until its marker matches the plan, then INSERT PART. Complete three tiny ships for 60 points. Wrong order or orientation costs a strike; three strikes end the workshop.'],
    api => {
      const { base, R, O, L, T } = api.art;
      function loadBuild(s) {
        s.step = 0;
        s.selected = 'hull';
        s.rotations = { hull: 0, mast: 0, sail: 0 };
        s.placed = [];
        s.note = 'Choose the first part, turn it, then insert.';
      }
      function reset(s) {
        Object.assign(s, { build: 0, mistakes: 0, score: 0, elapsed: 0, remaining: 110 });
        loadBuild(s);
      }
      function finish(won, message) {
        if (!api.state.ended) api.finish(won, message);
      }
      function action(name) {
        const s = api.state;
        if (name === 'restart') { reset(s); return; }
        if (s.ended) return;
        if (name.startsWith('part-')) {
          const id = name.slice(5);
          if (parts.some(p => p.id === id) && !s.placed.includes(id)) {
            s.selected = id;
            s.note = parts.find(p => p.id === id).label + ' selected. Turn it to match the plan.';
          }
          return;
        }
        if (name === 'turn') {
          if (!s.placed.includes(s.selected)) {
            s.rotations[s.selected] = (s.rotations[s.selected] + 1) % 4;
            s.note = parts.find(p => p.id === s.selected).label + ' turned ' + s.rotations[s.selected] + ' quarter-turns.';
          }
          return;
        }
        if (name === 'insert') {
          const build = builds[s.build];
          const target = build.steps[s.step];
          if (s.selected === target.part && s.rotations[s.selected] === target.turns) {
            s.placed.push(s.selected);
            api.beep(520 + s.step * 80);
            s.step++;
            if (s.step === build.steps.length) {
              api.addScore(20);
              s.build++;
              if (s.build === builds.length) {
                finish(true, 'Three miniature ships launched inside their bottles. Master bottle-builder!');
                return;
              }
              loadBuild(s);
            } else {
              s.note = 'Perfect fit. Choose the next part in the build plan.';
            }
          } else {
            s.mistakes++;
            s.note = s.selected !== target.part
              ? 'Wrong part for this step. Check the build plan.'
              : 'That angle will not pass through the bottle neck.';
            api.beep(145);
            if (s.mistakes >= 3) finish(false, 'Three parts jammed in the bottle neck. Workshop closed.');
          }
        }
      }
      return {
        init() {
          reset(api.state);
          api.controls([
            ['HULL','part-hull',true],['MAST','part-mast',true],['SAIL','part-sail',true],
            ['TURN PART','turn',true],['INSERT PART','insert',true],['RESTART','restart']
          ]);
        },
        action,
        update(dt) {
          const s = api.state;
          if (s.ended) return;
          s.elapsed += Math.max(0, Number(dt) || 0);
          s.remaining = Math.max(0, 110 - s.elapsed);
          if (s.remaining <= 0) finish(false, 'The bottle-building workshop closed before the fleet was complete.');
        },
        timeout() { finish(false, 'The bottle-building workshop closed before the fleet was complete.'); },
        draw() {
          const s = api.state;
          const build = builds[Math.min(s.build, builds.length - 1)];
          const target = build.steps[Math.min(s.step, build.steps.length - 1)];
          base('#172a36');
          R(0,0,360,450,'#172a36');
          T('SHIP-IN-A-BOTTLE',180,27,18,'#f3e5c4');
          T('BUILD '+Math.min(s.build + 1,3)+'/3  ·  '+build.name,180,51,10,'#a8d8df');
          T('SCORE '+s.score+'   JAMMED '+s.mistakes+'/3   '+Math.ceil(s.remaining)+'s',180,72,9,'#f1c98c');
          R(28,91,304,220,'#233d4a',13);
          T('GLASS BOTTLE WORKBENCH',180,111,10,'#d8e7e3');
          // Bottle silhouette and narrow neck.
          R(70,171,220,105,'#456b78',42);
          R(257,190,62,66,'#456b78',13);
          R(306,203,24,40,'#8fc4cc',5);
          R(76,177,205,93,'#b7d9d5',35);
          R(262,196,54,52,'#b7d9d5',10);
          R(310,208,16,28,'#d7eee6',3);
          // Placed ship parts are shown inside the bottle.
          const placed = s.placed;
          if (placed.includes('hull')) {
            R(113,235,125,12,'#b77c4c',5);
            O(117,241,5,'#754d39'); O(234,241,5,'#754d39');
          }
          if (placed.includes('mast')) {
            R(174,156,5,82,'#8b684b',2);
            L(178,164,215,197,'#e7d6a8',2);
          }
          if (placed.includes('sail')) {
            L(181,169,181,219,'#f0e1bb',2);
            L(184,174,220,205,'#8ec9d7',2);
            L(184,174,184,220,'#8ec9d7',2);
          }
          // Current selected part preview above the bottle.
          T('NEXT: '+target.part.toUpperCase()+'  ·  TURN '+target.turns,180,135,10,'#f5d99e');
          T('SELECTED: '+s.selected.toUpperCase()+'  ·  ROTATION '+s.rotations[s.selected]+'/3',180,294,9,'#d8e7e3');
          R(34,326,292,52,'#233d4a',9);
          for (let i=0;i<3;i++) {
            const x=84+i*96, id=parts[i].id, done=placed.includes(id);
            O(x,350,13,done?parts[i].color:(id===s.selected?'#f2d28c':'#55727d'));
            T(done?'✓':parts[i].label.slice(0,1),x,354,11,'#172a36');
          }
          T('STEP '+(s.step+1)+'/3  ·  PARTS FITTED '+placed.length+'/3',180,397,10,'#a8d8df');
          T(s.note,180,420,9,'#f3e5c4');
          T('TURN CLOCKWISE · INSERT THROUGH THE NECK',180,440,8,'#91b5bd');
        }
      };
    }
  );
})();
