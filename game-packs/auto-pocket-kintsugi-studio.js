/* Pocket Kintsugi Studio — fit and rotate ceramic shards, then restore three vessels with gold seams. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Kintsugi Studio','puzzle','🏺','Restore three broken ceramic vessels by fitting each shard into the correct position and orientation.','Select a shard A, B, or C. Rotate it to the correct quarter-turn, move it to the left, centre, or right slot, then FIT SHARD. Complete all three pieces on each vessel. Three bad fits or an expired studio shift ends the restoration.'],
    api => {
      const {base,R,O,L,T}=api.art;
      const vessels=[
        {name:'MOON JAR',pieces:[{slot:0,turn:1},{slot:1,turn:2},{slot:2,turn:0}]},
        {name:'RIVER BOWL',pieces:[{slot:2,turn:3},{slot:0,turn:1},{slot:1,turn:2}]},
        {name:'SUN VASE',pieces:[{slot:1,turn:1},{slot:2,turn:3},{slot:0,turn:2}]}
      ];
      const slots=['LEFT','CENTRE','RIGHT'];
      function reset(s){
        Object.assign(s,{score:0,vessel:0,piece:0,slot:1,turn:0,placed:[false,false,false],cracks:0,remaining:115,elapsed:0,ended:false,note:'Select a shard, rotate it, choose its slot, then fit.'});
      }
      function finish(won,message){if(!api.state.ended)api.finish(won,message);}
      function nextVessel(s){
        s.score+=0;s.vessel++;s.piece=0;s.slot=1;s.turn=0;s.placed=[false,false,false];
        if(s.vessel>=vessels.length){finish(true,'Three vessels restored with golden seams. The studio is complete!');return;}
        s.note='Vessel restored. Begin the next ceramic piece.';
      }
      function action(name){
        const s=api.state;if(name==='restart'){reset(s);return;}if(s.ended)return;
        if(name==='shard-a')s.piece=0;
        else if(name==='shard-b')s.piece=1;
        else if(name==='shard-c')s.piece=2;
        else if(name==='rotate-left')s.turn=(s.turn+3)%4;
        else if(name==='rotate-right')s.turn=(s.turn+1)%4;
        else if(name==='slot-left')s.slot=Math.max(0,s.slot-1);
        else if(name==='slot-right')s.slot=Math.min(2,s.slot+1);
        else if(name==='fit'){
          if(s.placed[s.piece]){s.note='That shard is already fitted. Choose another piece.';return;}
          const target=vessels[s.vessel].pieces[s.piece];
          if(s.slot!==target.slot||s.turn!==target.turn){
            s.cracks++;s.note='The edges do not meet. Adjust the shard before fitting. '+s.cracks+'/3.';
            api.beep(145);if(s.cracks>=3)finish(false,'Three shards cracked. The ceramic restoration is over.');return;
          }
          s.placed[s.piece]=true;const fitted=s.piece;api.beep(560);s.note='Shard '+String.fromCharCode(65+fitted)+' fitted. Add the remaining pieces.';
          if(s.placed.every(Boolean)){api.addScore(20);nextVessel(s);return;}
          s.slot=1;s.turn=0;const next=s.placed.findIndex(v=>!v);if(next>=0)s.piece=next;
        }
        if(name.startsWith('shard-'))s.note='Shard '+String.fromCharCode(65+s.piece)+' selected.';
        else if(name.startsWith('rotate-'))s.note='Shard rotated '+s.turn+' quarter-turns.';
        else if(name.startsWith('slot-'))s.note='Placement: '+slots[s.slot]+'.';
      }
      return {
        init(){reset(api.state);api.controls([
          ['SHARD A','shard-a',true],['SHARD B','shard-b',true],['SHARD C','shard-c',true],
          ['ROTATE ◀','rotate-left',true],['ROTATE ▶','rotate-right',true],
          ['SLOT ◀','slot-left',true],['SLOT ▶','slot-right',true],
          ['FIT SHARD','fit',true],['RESTART','restart']
        ]);},
        action,
        tap(x,y){
          if(y<340)return;
          if(y<390){if(x<120)action('shard-a');else if(x<240)action('shard-b');else action('shard-c');}
          else if(x<90)action('rotate-left');else if(x<180)action('rotate-right');else if(x<270)action('fit');else action('restart');
        },
        update(dt){const s=api.state;if(s.ended)return;s.elapsed+=Math.max(0,Math.min(.25,Number(dt)||0));s.remaining=Math.max(0,115-s.elapsed);if(s.remaining<=0)finish(false,'The restoration shift ended before the final vessel was repaired.');},
        timeout(){finish(false,'The restoration shift ended before the final vessel was repaired.');},
        draw(){
          const s=api.state,v=vessels[Math.min(s.vessel,vessels.length-1)],p=v.pieces[s.piece];
          base('#24202d');R(0,0,360,450,'#24202d');
          T('POCKET KINTSUGI STUDIO',180,26,17,'#f1d39a');
          T('VESSEL '+Math.min(s.vessel+1,3)+'/3 · '+v.name+' · '+Math.ceil(s.remaining)+'s',180,50,9,'#d8c7e8');
          T('SCORE '+s.score+'   CRACKS '+s.cracks+'/3',180,70,10,'#e9b9ad');
          R(27,87,306,203,'#393343',12);
          R(74,116,212,150,'#c58f79',48);
          R(88,126,184,128,'#d7a48a',42);
          R(104,137,152,105,'#4a3945',34);
          for(let i=0;i<3;i++){
            const x=126+i*54;
            R(x-20,154,40,70,s.placed[i]?'#d9b28c':'#5a4b59',8);
            if(s.placed[i]){L(x-13,171,x+13,196,'#f4d27c',3);L(x+13,196,x-8,220,'#f4d27c',3);}
            else T(String.fromCharCode(65+i),x,190,18,'#e8d5c6');
          }
          T('GOLD SEAM RESTORATION',180,278,9,'#f2d18a');
          R(24,301,312,94,'#393343',10);
          T('SELECTED SHARD '+String.fromCharCode(65+s.piece),180,320,11,'#f0d9c9');
          T('ROTATION '+s.turn+'/3 QUARTER-TURNS',180,343,10,'#d8c7e8');
          T('SLOT '+slots[s.slot]+'   ·   '+(s.placed[s.piece]?'ALREADY FITTED':'READY TO FIT'),180,367,10,'#f1d39a');
          T('TARGET '+slots[p.slot]+' · ROTATION '+p.turn,180,386,9,'#f1d39a');
          T('A       B       C     ·     ROTATE / MOVE / FIT',180,413,9,'#d8c7e8');
          T(s.note,180,435,8,'#f4e7d9');
        }
      };
    }
  );
})();
