/* Pocket Timeline Tactician — arrange archive milestones from earliest to latest. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Timeline Tactician','puzzle','🗂️','Put three archive milestones in chronological order across a tiny town’s history.','Read the year on each archive card. Tap a card to select it, then move it EARLIER or LATER in the timeline. Check the order to restore three timelines. Three incorrect checks end the session.'],
    api => {
      const {base,R,O,L,T,S}=api.art, U=api.colors;
      const rounds=[
        {
          title:'A TOWN FINDS ITS RHYTHM',
          start:[1,2,0],
          cards:[
            {year:1881,name:'Stone Station opens',detail:'The first rail platform welcomes passengers.'},
            {year:1892,name:'Electric Tram begins',detail:'The town replaces horse-drawn streetcars.'},
            {year:1906,name:'Harbor Radio Mast',detail:'Ships receive their first local wireless signal.'}
          ]
        },
        {
          title:'THE RIVERFRONT CHANGES',
          start:[1,0,2],
          cards:[
            {year:1918,name:'River Bridge completed',detail:'A new crossing links both riverbanks.'},
            {year:1927,name:'Clock Tower restored',detail:'The civic clock returns to the square.'},
            {year:1934,name:'Public Aquarium opens',detail:'The waterfront welcomes its first visitors.'}
          ]
        },
        {
          title:'A HILLSIDE CONNECTS',
          start:[2,1,0],
          cards:[
            {year:1876,name:'Hilltop Library founded',detail:'A reading room opens above the market.'},
            {year:1889,name:'Railway Tunnel opens',detail:'Trains pass beneath the ridge.'},
            {year:1901,name:'Reservoir enters service',detail:'Piped water reaches the upper streets.'}
          ]
        }
      ];
      const ys=[157,251,345];
      function loadRound(m){
        m.order=rounds[m.round].start.slice();
        m.selected=0;
        m.note='Tap a card, then move it earlier or later.';
      }
      function move(m,delta){
        const next=m.selected+delta;
        if(next<0||next>=m.order.length)return;
        const value=m.order[m.selected];
        m.order[m.selected]=m.order[next];
        m.order[next]=value;
        m.selected=next;
      }
      function finishFailure(m,message){
        api.finish(false,message);
      }
      return {
        init(){
          const m=api.state;
          m.t=110;m.elapsed=0;m.round=0;m.misses=0;m.score=0;
          m.order=[];m.selected=0;m.note='Restore the town archive.';
          loadRound(m);
          api.controls([
            ['SELECT 1','select-0'],['SELECT 2','select-1'],['SELECT 3','select-2'],
            ['EARLIER','earlier',true],['LATER','later',true],
            ['CHECK ORDER','check',true],['RESET ORDER','reset']
          ]);
        },
        tap(x,y){
          const m=api.state;
          if(m.round>=rounds.length)return;
          const slot=ys.findIndex(center=>Math.abs(y-center)<=38);
          if(slot>=0){m.selected=slot;m.note='Selected card '+(slot+1)+'. Move it along the timeline.';}
        },
        action(name){
          const m=api.state;
          if(m.round>=rounds.length||m.ended)return;
          if(name==='select-0'||name==='select-1'||name==='select-2'){
            m.selected=Number(name.slice(-1));m.note='Card '+(m.selected+1)+' selected.';return;
          }
          if(name==='earlier'){move(m,-1);return;}
          if(name==='later'){move(m,1);return;}
          if(name==='reset'){loadRound(m);m.note='Original archive order restored.';return;}
          if(name!=='check')return;
          const cards=rounds[m.round].cards;
          const years=m.order.map(index=>cards[index].year);
          const sorted=years.every((year,index)=>index===0||years[index-1]<year);
          if(!sorted){
            m.misses++;m.note='Not quite — compare the years and try again ('+m.misses+'/3).';
            api.beep(190);
            if(m.misses>=3)finishFailure(m,'The archive was filed out of order three times. Rebuild the timeline and try again.');
            return;
          }
          api.addScore(20);api.beep(620);
          m.round++;
          if(m.round===rounds.length){
            api.finish(true,'All three town timelines are restored. The archive is in perfect order!');
            return;
          }
          loadRound(m);m.note='Timeline restored. Next archive!';
        },
        timeout(){finishFailure(api.state,'Time ran out before the town archive was restored.');},
        draw(){
          const m=api.state,round=rounds[Math.min(m.round,rounds.length-1)];
          base('#17243a');
          T('POCKET TIMELINE',180,34,21,U.yellow);
          T('TACTICIAN',180,55,10,U.mint);
          T('ARCHIVE '+Math.min(m.round+1,3)+' / 3',93,82,11,U.white);
          T('MISFILES '+m.misses+' / 3',264,82,11,U.pink);
          T(round.title,180,111,12,U.mint);
          T('EARLIEST',54,136,9,U.muted);
          T('LATEST',306,136,9,U.muted);
          L(48,145,312,145,'#52627d',2);
          m.order.forEach((cardIndex,slot)=>{
            const card=round.cards[cardIndex],y=ys[slot],selected=slot===m.selected;
            R(25,y-37,310,74,selected?'#3a536e':'#253751',12);
            if(selected)S(180,y,161,U.yellow,2);
            R(36,y-26,48,52,selected?'#f1c66d':'#526984',8);
            T(String(slot+1),60,y+5,18,selected?'#17243a':U.white);
            T(String(card.year),300,y-7,16,U.yellow);
            T(card.name,103,y-7,12,U.white);
            T(card.detail,103,y+14,8,U.muted);
          });
          R(26,402,308,31,'#293d58',9);
          T(m.note,180,422,9,U.white);
          T('SELECT A CARD · MOVE IT · CHECK THE ORDER',180,449,8,U.muted);
        }
      };
    }
  );
})();
