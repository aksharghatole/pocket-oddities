/* Pocket Queue Keeper — clear a tiny ticket rush before any window overflows. */
(() => {
  'use strict';
  window.PocketOddities.register(
    [
      'Pocket Queue Keeper',
      'strategy',
      '🎟️',
      'Keep three visitor windows moving through a short, steadily building rush.',
      'Visitors arrive in a fixed eight-person rush. Tap the window with the visitor waiting and serve one person from that queue each beat. Empty windows waste a beat; a third waiting visitor overwhelms a window. Clear every visitor to win.'
    ],
    api => {
      const {base,R,O,T}=api.art;
      const colors=['#f2bd70','#8acbb2','#9aa9ec'];
      const names=['NORTH','EAST','SOUTH'];
      const arrivals=[0,1,2,0,2,1,0,1];

      function serve(action){
        const s=api.state;
        if(s.ended||s.turn>=arrivals.length)return;
        const lane=Number(action.replace('window-',''));
        if(!Number.isInteger(lane)||lane<0||lane>2)return;

        const incoming=arrivals[s.turn];
        s.queues[incoming]++;
        s.arrival=incoming;
        s.served=lane;
        if(s.queues[lane]>0){
          s.queues[lane]--;
          s.servedCount++;
          api.addScore(10);
          api.beep(440+lane*70);
          s.note=lane===incoming?'Ticket cleared at '+names[lane]+'.':'You cleared '+names[lane]+' while '+names[incoming]+' joined.';
        }else{
          s.missedBeats++;
          s.note='No visitor at '+names[lane]+'. The incoming ticket is still waiting.';
          api.beep(190);
        }
        s.turn++;

        const overflow=s.queues.findIndex(count=>count>2);
        if(overflow!==-1){
          api.finish(false,names[overflow]+' window overflowed. Keep every queue at two or fewer.');
          return;
        }
        if(s.turn===arrivals.length){
          if(s.queues.every(count=>count===0)){
            api.finish(true,'Eight visitors served. Every window stayed calm.');
          }else{
            api.finish(false,'The rush ended with visitors still waiting. Clear every ticket before the last beat.');
          }
        }
      }

      return {
        init(){
          const s=api.state;
          s.t=90;s.turn=0;s.queues=[0,0,0];s.arrival=-1;s.served=-1;
          s.servedCount=0;s.missedBeats=0;s.note='First visitor is on the way.';
          api.controls([
            ['SERVE NORTH','window-0',true],
            ['SERVE EAST','window-1',true],
            ['SERVE SOUTH','window-2',true]
          ]);
        },
        action(name){serve(name);},
        timeout(){
          if(!api.state.ended)api.finish(false,'The visitor rush moved on before every ticket was cleared.');
        },
        draw(){
          const s=api.state;
          base('#17252d');
          T('POCKET QUEUE KEEPER',180,31,18,'#f4dfb0');
          T('VISITORS '+s.servedCount+' / 8',180,60,12,'#a9d8c8');
          T('BEAT '+Math.min(s.turn+1,8)+' / 8',180,80,10,'#b9c6d1');

          R(34,98,292,57,'#283a41',12);
          if(s.turn<arrivals.length){
            const arriving=arrivals[s.turn];
            O(60,126,13,colors[arriving]);
            T('INCOMING  →  '+names[arriving]+' WINDOW',202,130,13,'#f5f1df');
          }else{
            T('RUSH COMPLETE',180,132,14,'#a9d8c8');
          }

          for(let i=0;i<3;i++){
            const y=193+i*69;
            R(27,y-23,306,54,'#25363e',11);
            O(52,y,14,colors[i]);
            T(names[i],106,y+4,13,'#edf1e8');
            T('WINDOW',106,y-8,8,'#98acb0');
            for(let n=0;n<2;n++){
              const x=220+n*32;
              const full=n<s.queues[i];
              R(x-11,y-13,23,26,full?colors[i]:'#41515a',6);
              if(full)T('•',x,y+6,19,'#17252d');
            }
            if(s.queues[i]>2){
              R(284,y-17,40,34,'#b65d54',7);
              T('FULL',304,y+4,9,'#fff3df');
            }
          }

          R(27,406,306,31,'#283a41',8);
          T(s.note,180,426,9,'#e7e4d7');
          T('A third waiting ticket overwhelms its window.',180,444,10,'#a9d8c8');
        }
      };
    }
  );
})();
