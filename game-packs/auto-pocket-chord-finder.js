(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Chord Finder','puzzle','🎹',
    'Find the chord whose notes match the keys.',
    'Each card lists the notes of a major or minor triad. Tap the chord name with exactly those notes. Use the note labels, including sharps. Match four cards before three mistakes.'
  ],api=>{
    const cards=[
      {notes:['C','E','G'],choices:['C major','C minor','G major'],answer:'C major'},
      {notes:['A','C','E'],choices:['A major','A minor','E minor'],answer:'A minor'},
      {notes:['D','F#','A'],choices:['D minor','G major','D major'],answer:'D major'},
      {notes:['E','G','B'],choices:['E minor','E major','B minor'],answer:'E minor'}
    ];
    const {base,R,T}=api.art;
    return {
      init(){Object.assign(api.state,{card:0,errors:0,note:'Match all three notes.'});},
      tap(x,y){
        const s=api.state;
        if(s.ended||x<20||x>=340||y<245||y>=401)return;
        const i=Math.floor((y-245)/52);
        if(i>2||y>=293+i*52)return;
        const c=cards[s.card];
        if(c.choices[i]!==c.answer){
          s.errors++;s.note='Compare every note on the card.';api.beep(180);
          if(s.errors>=3)api.finish(false,'The recital paused.');
          return;
        }
        api.addScore(15);api.beep(620);
        if(s.card===cards.length-1){api.finish(true,'All four chords matched!');return;}
        s.card++;s.note='Next chord ready.';
      },
      draw(){
        const s=api.state,c=cards[s.card];
        base('#263148');
        T('POCKET CHORD FINDER',180,30,18,'#ffe0a1');
        T('CARD '+(s.card+1)+'/4 · ERRORS '+s.errors+'/3',180,57,12,'#d8e0f1');
        T('NOTES ON THE CARD',180,96,14,'#a2e8db');
        c.notes.forEach((n,i)=>{
          const x=33+i*100;
          R(x,115,94,78,'#40516b',10);T(n,x+47,155,23,'#ffffff');
        });
        T('MATCH THE CHORD',180,220,15,'#ffe0a1');
        c.choices.forEach((n,i)=>{
          const y=248+i*52;
          R(23,y,314,45,'#40516b',9);T(n,180,y+24,18,'#ffffff');
        });
        T(s.note,180,425,12,'#d8e0f1');
      }
    };
  });
})();
