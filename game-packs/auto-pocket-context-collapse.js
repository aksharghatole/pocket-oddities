/* Pocket Context Collapse — investigate the sources before judging the headline. */
(() => {
  'use strict';

  window.PocketOddities.register([
    'Pocket Context Collapse', 'puzzle', '🗞️',
    'Unpack five tiny fictional headlines by checking the source notes before choosing a verdict.',
    'Tap either source card to spend one research token and reveal its note. Classify each headline as ACCURATE, MISLEADING, or FABRICATED. You have eight research tokens and three wrong verdicts end the desk shift.'
  ], api => {
    const { base, R, O, T } = api.art;
    const stories = [
      {
        label: 'THE FERN LEDGER',
        claim: ['“Night rain added three leaves', 'to fern number four.”'],
        sources: [
          { title: 'EVENING COUNT', lines: ['Fern #4 had 5 leaves before', 'the rain began.'] },
          { title: 'DAWN COUNT', lines: ['Fern #4 had 8 leaves after', 'the rain passed.'] }
        ],
        answer: 'accurate'
      },
      {
        label: 'MOON MARKET BULLETIN',
        claim: ['“Lantern prices doubled at', 'the Moon Market overnight.”'],
        sources: [
          { title: 'STALL MENU', lines: ['Most lanterns stayed at 6 shells', 'throughout the market.'] },
          { title: 'MIDNIGHT SPECIAL', lines: ['One star-gazer upgrade rose from', '6 to 12 shells for one hour.'] }
        ],
        answer: 'misleading'
      },
      {
        label: 'FOUR-ISLAND EXPRESS',
        claim: ['“A blue paper boat crossed four', 'islands in a single minute.”'],
        sources: [
          { title: 'DOCK CAMERA', lines: ['The blue boat stayed in its', 'launching bowl all night.'] },
          { title: 'TIDE BOOK', lines: ['No island crossing was logged', 'during the minute in question.'] }
        ],
        answer: 'fabricated'
      },
      {
        label: 'MUSEUM MORNING NOTE',
        claim: ['“The copper snail moved two', 'centimetres before opening.”'],
        sources: [
          { title: 'CLOSING MEASURE', lines: ['Its shell marker rested at', '14 centimetres after closing.'] },
          { title: 'OPENING MEASURE', lines: ['The same marker rested at', '16 centimetres at opening.'] }
        ],
        answer: 'accurate'
      },
      {
        label: 'GREENHOUSE FLASH',
        claim: ['“Every greenhouse flower', 'bloomed under the blue lamp.”'],
        sources: [
          { title: 'TRAY REPORT', lines: ['Three of twelve flowers in one', 'seedling tray opened.'] },
          { title: 'LAMP LOG', lines: ['The blue lamp lit that tray;', 'the other beds stayed dark.'] }
        ],
        answer: 'misleading'
      }
    ];
    const verdicts = [
      { id: 'accurate', label: 'ACCURATE', color: '#75d6ae' },
      { id: 'misleading', label: 'MISLEADING', color: '#f0c76e' },
      { id: 'fabricated', label: 'FABRICATED', color: '#f08f91' }
    ];

    function openSource(index) {
      const s = api.state;
      if (s.ended || s.revealed[index]) return;
      if (s.tokens <= 0) {
        s.note = 'No research tokens left. Use the notes already on your desk.';
        return;
      }
      s.tokens--;
      s.revealed[index] = true;
      s.note = stories[s.story].sources[index].title + ' added to your case file.';
      api.beep(420 + index * 70);
    }

    function classify(id) {
      const s = api.state;
      if (s.ended || s.rejected.includes(id)) return;
      const story = stories[s.story];
      if (id !== story.answer) {
        s.rejected.push(id);
        s.strikes++;
        s.note = 'That verdict does not fit the source notes. Try another.';
        api.beep(160);
        if (s.strikes >= 3) api.finish(false, 'Three verdicts missed the mark. Check the source before sharing next time.');
        return;
      }

      const researchBonus = Math.max(0, 3 - s.revealed.filter(Boolean).length) * 5;
      api.addScore(20 + researchBonus);
      api.beep(560 + s.story * 35);
      s.story++;
      if (s.story >= stories.length) {
        api.finish(true, 'Five stories checked. The source notes made the difference.');
        return;
      }
      s.revealed = [false, false];
      s.rejected = [];
      s.note = 'New story on the desk. Open a source or choose a verdict.';
    }

    return {
      init() {
        const s = api.state;
        s.score = 0;
        s.ended = false;
        s.story = 0;
        s.tokens = 8;
        s.strikes = 0;
        s.revealed = [false, false];
        s.rejected = [];
        s.note = 'Sources cost one token. You can classify without opening them.';
        api.controls([]);
      },
      tap(x, y) {
        const s = api.state;
        if (s.ended || x < 18 || x > 342) return;
        if (y >= 155 && y <= 211) { openSource(0); return; }
        if (y >= 216 && y <= 272) { openSource(1); return; }
        if (y >= 302 && y <= 362) {
          const index = Math.max(0, Math.min(2, Math.floor((x - 18) / 108)));
          classify(verdicts[index].id);
        }
      },
      draw() {
        const s = api.state;
        const story = stories[Math.min(s.story, stories.length - 1)];
        base('#141a25');
        R(0, 0, 360, 450, '#141a25');
        T('CONTEXT COLLAPSE', 180, 25, 17, '#f2dfa9');
        T('STORY ' + Math.min(s.story + 1, stories.length) + ' / ' + stories.length, 96, 48, 9, '#a9d9c8');
        T('TOKENS ' + s.tokens + '     MISSES ' + s.strikes + ' / 3', 263, 48, 9, '#d5c6ed');

        R(17, 61, 326, 79, '#252c3a', 12);
        T(story.label, 31, 81, 10, '#8ed7cb');
        T(story.claim[0], 31, 104, 10, '#f1f0e7');
        T(story.claim[1], 31, 123, 10, '#f1f0e7');

        story.sources.forEach((source, index) => {
          const y = index === 0 ? 155 : 216;
          R(17, y, 326, 56, s.revealed[index] ? '#293c3d' : '#292b39', 9);
          O(31, y + 15, 4, s.revealed[index] ? '#8ed7cb' : '#f0c76e');
          T(source.title, 45, y + 18, 9, '#f0c76e');
          if (s.revealed[index]) {
            T(source.lines[0], 30, y + 37, 8, '#f1f0e7');
            T(source.lines[1], 30, y + 50, 8, '#f1f0e7');
          } else {
            T('TAP TO OPEN  ·  1 TOKEN', 238, y + 19, 8, '#aab3c7');
            T('A note from the original story file', 31, y + 41, 8, '#9aa4b8');
          }
        });

        T('CHOOSE A VERDICT', 180, 292, 10, '#c5d1df');
        verdicts.forEach((item, index) => {
          const x = 18 + index * 108;
          const disabled = s.rejected.includes(item.id);
          R(x, 304, 102, 55, disabled ? '#363943' : '#303646', 9);
          R(x + 6, 310, 90, 3, item.color, 2);
          T(disabled ? 'RULED OUT' : item.label, x + 51, 338, disabled ? 8 : 8, disabled ? '#78808e' : item.color);
        });
        T(s.note, 180, 386, 9, s.strikes ? '#f0c76e' : '#e3e7eb');
        T('FICTIONAL STORIES · RESEARCH BEFORE REPOSTING', 180, 427, 8, '#8896a9');
      }
    };
  });
})();
