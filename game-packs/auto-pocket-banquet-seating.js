/* Pocket Banquet Seating — use three short clues to seat each quartet. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Banquet Seating','puzzle','🍽️','A tiny dinner party has four guests and four seats. Read the host’s clues, then seat everyone clockwise from the north place.','Seat the guests in clockwise order starting at NORTH. Tap a guest card to fill the next place. Three wrong seats end the dinner; finish all three tables to earn the maître d’ badge.'],
    api=>{
      const {base,R,O,T}=api.art,U=api.colors;
      const tables=[
        {names:['Mina','Bo','Luz','Arun'],order:[0,1,2,3],clues:['Mina takes the NORTH place.','Luz sits opposite Mina.','Bo sits immediately clockwise of Mina.']},
        {names:['Ivo','Nia','Paz','Ren'],order:[2,1,0,3],clues:['Nia takes the EAST place.','Ren sits opposite Nia.','Paz sits immediately counter-clockwise of Nia.']},
        {names:['Tavi','Uma','Wes','Yara'],order:[2,1,0,3],clues:['Tavi takes the SOUTH place.','Wes sits opposite Tavi.','Yara sits immediately clockwise of Tavi.']}
      ];
      const colors=['#f0a16b','#72c9ac','#a49ae5','#efcc72'];
      function resetTable(m){m.seated=[];}
      function seat(m,guest){
        if(m.ended||m.seated.includes(guest))return;
        const expected=tables[m.round].order[m.seated.length];
        if(guest!==expected){
          m.mistakes++;
          m.note='Not that place. Check the clues and turn clockwise.';
          api.beep(160);
          if(m.mistakes>=3)api.finish(false,'Three guests were sent to the wrong place. The host cancelled dinner.');
          return;
        }
        m.seated.push(guest);
        m.note=tables[m.round].names[guest]+' takes place '+m.seated.length+'.';
        api.addScore(10);
        api.beep(470+m.seated.length*40);
        if(m.seated.length===4){
          m.round++;
          if(m.round===tables.length)api.finish(true,'All three tables are seated. The host saved you the last slice of cake.');
          else{m.level=m.round+1;resetTable(m);m.note='New guests are arriving for table '+(m.round+1)+'.';}
        }
      }
      return {
        init(){const m=api.state;m.t=100;m.round=0;m.mistakes=0;m.note='Start at NORTH and continue clockwise.';resetTable(m);},
        tap(x,y){
          const m=api.state;
          if(y<345||y>426||x<18||x>342)return;
          const index=Math.floor((x-22)/79);
          if(index>=0&&index<4)seat(m,index);
        },
        timeout(){api.finish(false,'The guests left before the final table was seated.');},
        draw(){
          const m=api.state;
          base('#222638');
          T('BANQUET SEATING',180,31,20,U.white);
          if(m.round>=tables.length){
            T('ALL THREE TABLES ARE SEATED',180,224,14,U.mint);
            T('DINNER SAVED · '+m.score+' POINTS',180,252,13,U.yellow);
            return;
          }
          const table=tables[m.round];
          T('TABLE '+(m.round+1)+' / 3  ·  PLACE '+(m.seated.length+1)+' / 4',180,64,12,U.mint);
          table.clues.forEach((clue,i)=>T(clue,180,106+i*24,12,i===0?U.yellow:U.white));
          O(180,268,75,'#354256');O(180,268,51,'#273349');O(180,268,6,'#e4c78a');
          const seats=[[180,205],[248,268],[180,331],[112,268]];
          seats.forEach(([x,y],i)=>{
            const guest=m.seated[i],filled=guest!==undefined;
            O(x,y,24,filled?colors[guest]:'#526078');
            T(filled?table.names[guest]:['N','E','S','W'][i],x,y+1,filled?9:13,filled?'#202638':U.white);
          });
          T('NORTH → EAST → SOUTH → WEST',180,358,10,U.muted);
          table.names.forEach((name,i)=>{
            const x=22+i*79,used=m.seated.includes(i);
            R(x,382,70,42,used?'#354b4c':'#39445b',8);
            T(used?'✓':name,x+35,403,used?14:10,used?U.mint:U.white);
          });
          T(m.note,180,350,10,U.muted);
          T('WRONG SEATS: '+m.mistakes+' / 3',180,442,11,m.mistakes?U.yellow:U.muted);
        }
      };
    }
  );
})();
