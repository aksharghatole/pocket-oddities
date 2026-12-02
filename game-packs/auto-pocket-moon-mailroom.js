/* Pocket Moon Mailroom — deliver each moonlit parcel to the matching night window. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Moon Mailroom','weird','🌙','Sort strange night parcels into the right glowing mail slot.','Read the parcel seal, then tap the matching SUN, RAIN, or HEART slot. Deliver eight parcels before making three mistakes. Wrong slots cost a stamp but leave the parcel on the desk.'],
    api => {
      const {base,R,O,T,L}=api.art,U=api.colors;
      const seals=['sun','heart','rain','sun','rain','heart','heart','sun'];
      const slots=[
        {id:'sun',label:'SUN',color:'#f4c95d',glyph:'☀'},
        {id:'rain',label:'RAIN',color:'#72c9e7',glyph:'☂'},
        {id:'heart',label:'HEART',color:'#ff7893',glyph:'♡'}
      ];
      function deliver(id){
        const m=api.state;if(m.ended)return;
        if(id===seals[m.delivered]){
          m.delivered++;m.note='A parcel found its window. The moon approves.';
          api.addScore(5);
          if(m.delivered===seals.length)api.finish(true,'Every parcel reached the right window. The night shift is complete!');
        }else{
          m.mistakes++;m.note='Wrong window. The parcel stays on the desk.';
          api.beep(180);
          if(m.mistakes>=3)api.finish(false,'Three stamps spoiled. The moon will try again tomorrow.');
        }
      }
      return {
        init(){const m=api.state;m.delivered=0;m.mistakes=0;m.note='Match the seal to a glowing window.';api.controls([['SUN','sun'],['RAIN','rain'],['HEART','heart']]);},
        action(name){if(slots.some(s=>s.id===name))deliver(name);},
        tap(x,y){if(y<300||y>430)return;deliver(x<120?'sun':x<240?'rain':'heart');},
        draw(){
          const m=api.state,seal=seals[Math.min(m.delivered,seals.length-1)],active=slots.find(s=>s.id===seal);
          base('#10182b');R(0,0,360,450,'#10182b',0);
          O(305,48,24,'#f5df9b');O(314,39,24,'#10182b');
          T('POCKET MOON MAILROOM',180,42,19,U.yellow);
          T('DELIVERED '+m.delivered+' / 8     MISTAKES '+m.mistakes+' / 3',180,76,11,U.mint);
          R(54,105,252,172,'#1b2942',18);
          T('TONIGHT’S PARCEL',180,133,11,U.white);
          R(139,150,82,91,'#d8c6a1',12);
          R(149,160,62,71,'#f1e6c9',8);
          O(180,194,22,active.color);
          T(active.glyph,180,202,27,'#263149');
          T('SEALED FOR '+active.label,180,259,10,U.yellow);
          T('CHOOSE A WINDOW',180,316,12,U.white);
          slots.forEach((s,i)=>{
            const x=22+i*108;
            R(x,337,98,65,s.color,14);
            T(s.glyph,x+49,365,21,'#182139');
            T(s.label,x+49,390,10,'#182139');
          });
          T(m.note,180,428,10,m.note.startsWith('A parcel')?U.mint:U.white);
        }
      };
    }
  );
})();