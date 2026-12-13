/* Pocket Outrage Shift — attention is easy; keeping trust is the hard part. */
(() => {
  'use strict';

  window.PocketOddities.register([
    'Pocket Outrage Shift', 'strategy', '📵',
    'Run a tiny feed desk through seven absurd posts. Chase reach without letting credibility or backlash collapse.',
    'For each post, choose BOOST, CHECK, or LOG OFF. Boosts earn the most reach but spend credibility and add backlash. Checks earn modest reach, restore credibility, and cool backlash. Logging off restores a little credibility and cools backlash, but earns no reach. Finish all seven posts with at least 65 reach, 3 credibility, and no more than 4 backlash to win.'
  ], api => {
    const { base, R, T, meter } = api.art;
    const C = api.colors;
    const posts = [
      { text: 'TOASTER SAYS SOUP IS A DRINK', tag: 'Kitchen dispute', heat: 3, trend: 9, truth: 0 },
      { text: 'PIGEON CLAIMS SIDEWALKS ARE OPTIONAL', tag: 'City desk', heat: 1, trend: 4, truth: 1 },
      { text: 'MOON DEMANDS OWNERSHIP OF PUDDLES', tag: 'Space desk', heat: 2, trend: 6, truth: 0 },
      { text: 'CHAIR STARTS SITTING BACK', tag: 'Furniture wire', heat: 0, trend: 2, truth: 2 },
      { text: 'SPOON DENIES THE FORK EXISTS', tag: 'Kitchen dispute', heat: 3, trend: 4, truth: 0 },
      { text: 'CLOUD CALLS RAIN A RUMOR', tag: 'Weather wire', heat: 1, trend: 6, truth: 2 },
      { text: 'SANDWICH SAYS FRUIT HAS NO BORDERS', tag: 'Lunch desk', heat: 2, trend: 3, truth: 1 }
    ];
    const actions = [
      { id: 'boost', label: 'BOOST', color: '#ee6675' },
      { id: 'check', label: 'CHECK', color: '#55c6a4' },
      { id: 'offline', label: 'LOG OFF', color: '#6888c8' }
    ];
    const state = () => api.state;

    function end(won, message) {
      const s = state();
      if (s.ended) return;
      s.ended = true;
      api.finish(won, message);
    }

    function choose(id) {
      const s = state();
      if (!s || s.ended || s.post >= posts.length) return;
      const post = posts[s.post];
      let reach = 0;
      if (id === 'boost') {
        reach = 4 + post.trend + post.heat * 2;
        s.credibility -= post.heat;
        s.backlash += post.heat;
        s.note = post.heat > 1 ? 'BOOSTED. The replies are arriving faster than the context.' : 'BOOSTED. A small spark still lights the feed.';
        api.beep(260 + post.heat * 35);
      } else if (id === 'check') {
        reach = post.truth === 0 ? 5 : 3;
        s.credibility += 2;
        s.backlash = Math.max(0, s.backlash - 2);
        s.note = post.truth === 0 ? 'CHECKED. The correction travelled farther than the claim.' : 'CHECKED. A receipt, a little reach, and less heat.';
        api.beep(540);
      } else if (id === 'offline') {
        s.credibility += 1;
        s.backlash = Math.max(0, s.backlash - 3);
        s.note = 'LOGGED OFF. The feed kept spinning without you.';
        api.beep(380);
      } else return;

      s.reach += reach;
      s.actions.push(id);
      if (reach) api.addScore(reach);
      s.post++;

      if (s.credibility <= 0 || s.backlash >= 10) {
        end(false, s.credibility <= 0 ? 'The account lost every last bit of credibility.' : 'Backlash hit ten. The feed caught fire.');
        return;
      }
      if (s.post === posts.length) {
        const won = s.reach >= 65 && s.credibility >= 3 && s.backlash <= 4;
        end(won, won ? 'Shift complete: the feed grew without swallowing the account.' : 'Shift over. Reach alone could not save the account.');
      }
    }

    return {
      init() {
        const s = state();
        s.post = 0;
        s.reach = 0;
        s.credibility = 8;
        s.backlash = 0;
        s.actions = [];
        s.note = 'Seven posts. Three choices. Keep the account standing.';
        s.ended = false;
        api.controls(actions.map(a => [a.label, a.id, true]));
      },
      action(name) { choose(name); },
      tap(x, y) {
        if (y < 338) return;
        const index = Math.max(0, Math.min(actions.length - 1, Math.floor(x / 120)));
        choose(actions[index].id);
      },
      draw() {
        const s = state();
        if (!s) return;
        base('#121a29');
        R(0, 0, 360, 450, '#121a29');
        T('POCKET OUTRAGE SHIFT', 180, 27, 16, '#f5f0dc');
        T('POST ' + Math.min(s.post + 1, posts.length) + ' / ' + posts.length, 70, 54, 10, '#aebcd1');
        T('SHIFT DESK  ·  FICTIONAL FEED', 229, 54, 8, '#7d90aa');

        const bars = [
          { x: 22, label: 'REACH', value: s.reach, max: 70, color: '#edb955' },
          { x: 136, label: 'CRED', value: s.credibility, max: 12, color: '#58c6a0' },
          { x: 250, label: 'HEAT', value: s.backlash, max: 10, color: '#ee6675' }
        ];
        for (const b of bars) {
          T(b.label, b.x + 40, 78, 9, '#93a4bb');
          T(String(b.value), b.x + 82, 78, 12, b.color);
          meter(b.x, 88, 98, 8, Math.min(1, b.value / b.max), b.color);
        }

        R(22, 111, 316, 143, '#202b40', 14);
        if (s.post < posts.length) {
          const p = posts[s.post];
          R(35, 124, 4, 110, p.heat >= 2 ? '#ee6675' : '#55c6a4', 2);
          T(p.tag.toUpperCase(), 54, 142, 9, '#9eacc2');
          T('TREND +' + p.trend, 292, 142, 9, '#edb955');
          T(p.text, 180, 179, p.text.length > 34 ? 12 : 14, '#f5f0dc');
          T('HEAT ' + p.heat + '  ·  CONTEXT ' + (p.truth === 0 ? 'MISSING' : p.truth === 1 ? 'THIN' : 'SOLID'), 180, 215, 9, p.truth === 0 ? '#f08c99' : '#90cbb4');
        } else {
          T('THE FEED IS QUIET', 180, 167, 17, '#f5f0dc');
          T('Your shift is complete.', 180, 197, 11, '#aebcd1');
        }
        T('YOUR SHIFT', 180, 276, 9, '#7d90aa');
        for (let i = 0; i < posts.length; i++) {
          const x = 28 + i * 46;
          const act = s.actions[i];
          const fill = act === 'boost' ? '#ee6675' : act === 'check' ? '#55c6a4' : act === 'offline' ? '#6888c8' : '#2c3850';
          R(x, 287, 38, 22, fill, 6);
          T(act ? (act === 'offline' ? 'OFF' : act.toUpperCase().slice(0, 3)) : String(i + 1), x + 19, 302, 8, act ? '#101827' : '#8192aa');
        }

        const target = s.reach >= 65 && s.credibility >= 3 && s.backlash <= 4;
        T('GOAL  65 REACH  ·  3 CRED  ·  HEAT ≤ 4', 180, 326, 9, target ? '#75d5b6' : '#aebcd1');
        const buttonY = 342;
        actions.forEach((a, i) => {
          const x = 18 + i * 109;
          R(x, buttonY, 105, 46, a.color, 11);
          T(a.label, x + 52, buttonY + 20, 11, '#101827');
          T(i === 0 ? 'reach +' : i === 1 ? 'context +' : 'heat −', x + 52, buttonY + 36, 8, '#142034');
        });
        T(s.note, 180, 414, 9, '#ccd7e6');
        if (s.ended) {
          R(30, 158, 300, 117, '#0b111c', 15);
          T(s.reach >= 65 && s.credibility >= 3 && s.backlash <= 4 ? 'SHIFT SAVED' : 'SHIFT LOST', 180, 198, 20, s.reach >= 65 && s.credibility >= 3 && s.backlash <= 4 ? '#55c6a4' : '#ee8894');
          T('REACH ' + s.reach + '   CRED ' + s.credibility + '   HEAT ' + s.backlash, 180, 229, 10, '#f5f0dc');
          T('Tap RESTART to take another shift.', 180, 251, 9, '#aebcd1');
        }
      }
    };
  });
})();
