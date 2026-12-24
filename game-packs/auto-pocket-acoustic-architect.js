/* Pocket Acoustic Architect — place absorbers to tame three very different rooms. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Acoustic Architect','strategy','🎧','Treat three rooms by placing acoustic panels where they will control the strongest reflections.','Each room needs exactly three acoustic panels. Study the room profile, choose three of the six marked wall and ceiling positions, then TEST ROOM. Correct placement earns 20 points. Three failed inspections end the session.'],
    api => {
      const rooms = [
        { name:'THE TILE GALLERY', cue:'Bright, hard reflections from the long side walls.', targets:[0,3,5] },
        { name:'THE LOW CEILING CAFE', cue:'Ceiling flutter and a noisy rear corner.', targets:[1,2,4] },
        { name:'THE STONE CHAPEL', cue:'A long echo returns from the back wall.', targets:[0,2,5] }
      ];
      const spots = [
        {x:72,y:175,label:'LEFT FRONT'},
        {x:180,y:112,label:'CEILING LEFT'},
        {x:288,y:175,label:'RIGHT FRONT'},
        {x:72,y:280,label:'LEFT REAR'},
        {x:180,y:325,label:'CEILING REAR'},
        {x:288,y:280,label:'RIGHT REAR'}
      ];
      let s;
      function reset(){
        Object.assign(s,{room:0,selected:[],misses:0,score:0,remaining:100,note:'Place three panels, then test the room.',ended:false});
      }
      function finish(won,message){if(s&&!s.ended)api.finish(won,message);}
      function select(index){
        if(!s||s.ended)return;
        if(s.selected.includes(index)){s.selected=s.selected.filter(n=>n!==index);s.note='Panel removed from '+spots[index].label+'.';return;}
        if(s.selected.length>=3){s.note='Three panels maximum. Remove one before moving it.';return;}
        s.selected.push(index);s.note=spots[index].label+' treated. '+s.selected.length+'/3 panels placed.';
      }
      function inspect(){
        if(!s||s.ended)return;
        if(s.selected.length!==3){s.note='Place exactly three panels before inspection.';api.beep(170);return;}
        const expected=rooms[s.room].targets;
        const correct=expected.every(n=>s.selected.includes(n))&&s.selected.every(n=>expected.includes(n));
        if(!correct){
          s.misses++;s.note='The reflection test failed. Reconsider the room profile. '+s.misses+'/3 failures.';
          api.beep(145);
          if(s.misses>=3)finish(false,'Three rooms failed inspection. The acoustic contract was lost.');
          return;
        }
        api.addScore(20);api.beep(580+s.room*90);
        s.room++;
        if(s.room===rooms.length){finish(true,'All three rooms pass. The building sounds beautifully balanced.');return;}
        s.selected=[];s.note='Room approved. Study the next acoustic profile.';
      }
      function action(name){
        if(name==='restart'){reset();return;}
        if(name==='inspect'){inspect();return;}
        const match=/^panel-([1-6])$/.exec(name);
        if(match)select(Number(match[1])-1);
      }
      function draw(){
        if(!s)return;
        const room=rooms[Math.min(s.room,rooms.length-1)],a=api.art;
        a.base('#18252d');a.R(0,0,360,450,'#18252d');
        a.T('POCKET ACOUSTIC ARCHITECT',180,26,16,'#f2d9a0');
        a.T('ROOM '+(s.room+1)+'/3  ·  FAILURES '+s.misses+'/3',180,50,10,'#b8d7d2');
        a.R(20,68,320,54,'#293e48',10);
        a.T(room.name,180,87,11,'#f4d9a1');
        a.T(room.cue,180,107,8,'#e0e9e4');
        a.R(35,143,290,198,'#344b53',9);
        a.R(52,158,256,168,'#d2c5a4',3);
        a.R(52,158,256,168,'#b8a988',3);
        a.R(52,158,256,14,'#7c8e8a',2);a.R(52,312,256,14,'#7c8e8a',2);
        a.R(52,158,14,168,'#7c8e8a',2);a.R(294,158,14,168,'#7c8e8a',2);
        a.R(164,215,32,48,'#718b84',3);
        spots.forEach((p,i)=>{
          const chosen=s.selected.includes(i),target=room.targets.includes(i);
          a.O(p.x,p.y,chosen?16:11,chosen?'#e8b85e':'#526b70');
          a.O(p.x,p.y,chosen?8:4,chosen?'#fff0bd':'#d2e1d8');
          a.T(String(i+1),p.x,p.y+3,8,chosen?'#28363a':'#ffffff');
        });
        a.T('PANELS '+s.selected.length+'/3',180,365,11,'#f2d9a0');
        a.R(35,382,290,34,'#42645c',8);
        a.T('TEST ROOM',180,404,12,'#fff0c8');
        a.T(Math.ceil(s.remaining)+'s  ·  SCORE '+s.score,180,432,10,'#c6d9d2');
        a.T(s.note,180,447,7,'#f4ead3');
      }
      return {
        init(){
          s=api.state;reset();
          api.controls([
            ['PANEL 1','panel-1',true],['PANEL 2','panel-2',true],['PANEL 3','panel-3',true],
            ['PANEL 4','panel-4',true],['PANEL 5','panel-5',true],['PANEL 6','panel-6',true],
            ['TEST ROOM','inspect',true],['RESTART','restart']
          ]);
        },
        draw,action,
        tap(x,y){
          if(!s||s.ended)return;
          if(y>=375&&y<=420){inspect();return;}
          const index=spots.findIndex(p=>Math.hypot(x-p.x,y-p.y)<25);
          if(index>=0)select(index);
        },
        update(dt){
          if(!s||s.ended)return;
          s.remaining=Math.max(0,s.remaining-Math.max(0,Number(dt)||0));
          if(s.remaining===0)finish(false,'The building opened before the acoustic treatment was complete.');
        },
        timeout(){finish(false,'The building opened before the acoustic treatment was complete.');}
      };
    }
  );
})();
