/* Pocket Foley Artist — build three film soundtracks from tactile prop cues. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Foley Artist','weird','🎬','Score three short film scenes by choosing the right everyday objects to create each sound effect.','Read the sound cue on the slate and tap the matching foley prop. Record all three cues in each scene. Three wrong takes or the 120-second studio session ends the recording.'],
    api => {
      const {base,R,O,L,T}=api.art;
      const props=[
        {id:'rain',label:'RAIN',color:'#75b8d2',tone:520},
        {id:'gravel',label:'GRAVEL',color:'#c4a36f',tone:330},
        {id:'keys',label:'KEYS',color:'#e4ca83',tone:740},
        {id:'metal',label:'METAL',color:'#b8c6d0',tone:610},
        {id:'static',label:'STATIC',color:'#b59be0',tone:210}
      ];
      const scenes=[
        {name:'RAINY ALLEY',cues:[
          {title:'TIN AWNING',clue:'A steady shower rattles against a metal awning.',sound:'rain'},
          {title:'ALLEY FOOTSTEPS',clue:'Shoes crunch over loose alley gravel.',sound:'gravel'},
          {title:'STIFF DOOR LOCK',clue:'A key slides into a stiff lock and turns.',sound:'keys'}
        ]},
        {name:'KITCHEN CHASE',cues:[
          {title:'FALLING TRAY',clue:'A metal serving tray crashes onto tile.',sound:'metal'},
          {title:'SERVICE RUN',clue:'A runner scrambles across a rough gravel path.',sound:'gravel'},
          {title:'CUTLERY DRAWER',clue:'Loose cutlery rattles inside a steel drawer.',sound:'keys'}
        ]},
        {name:'NIGHT TRAIN',cues:[
          {title:'CONDUCTOR RADIO',clue:'A handheld radio crackles between stations.',sound:'static'},
          {title:'CARRIAGE LATCH',clue:'A heavy metal carriage latch snaps shut.',sound:'metal'},
          {title:'DESK KEYS',clue:'A ring of keys lands on a wooden desk.',sound:'keys'}
        ]}
      ];
      function reset(s){
        s.scene=0;s.cue=0;s.mistakes=0;s.score=0;s.elapsed=0;s.t=120;
        s.ended=false;s.over=false;s.note='Choose the prop that makes the sound on the slate.';
      }
      function finish(won,message){
        const s=api.state;if(s.over||s.ended)return;
        s.over=true;api.finish(won,message);
      }
      function take(sound){
        const s=api.state;if(s.over||s.ended)return;
        const scene=scenes[s.scene],cue=scene.cues[s.cue],prop=props.find(p=>p.id===sound);
        if(!prop)return;
        if(sound!==cue.sound){
          s.mistakes++;s.note='Wrong prop for '+cue.title+'. Listen to the clue again.';
          api.beep(145);
          if(s.mistakes>=3)finish(false,'Three spoiled takes. The director has wrapped the session.');
          return;
        }
        api.beep(prop.tone);s.cue++;
        s.note='Good take! '+cue.title+' is recorded.';
        if(s.cue===scene.cues.length){
          api.addScore(20);s.scene++;s.cue=0;
          if(s.scene===scenes.length){finish(true,'Three soundtracks recorded. The director calls it a wrap!');return;}
          s.note='Scene complete. Next slate: '+scenes[s.scene].name+'.';
        }
      }
      return {
        init(){
          reset(api.state);
          api.controls([
            ['RAIN','rain',true],['GRAVEL','gravel',true],['KEYS','keys',true],
            ['METAL','metal',true],['STATIC','static',true],['RESTART','restart']
          ]);
        },
        action(name){
          if(name==='restart'){reset(api.state);return;}
          take(name);
        },
        update(dt){
          const s=api.state;if(s.over||s.ended)return;
          s.elapsed+=Math.max(0,Number(dt)||0);s.t=Math.max(0,120-s.elapsed);
          if(s.t<=0)finish(false,'The studio session ended before the final soundtrack was recorded.');
        },
        timeout(){finish(false,'The studio session ended before the final soundtrack was recorded.');},
        draw(){
          const s=api.state,scene=scenes[Math.min(s.scene,scenes.length-1)];
          const cue=scene.cues[Math.min(s.cue,scene.cues.length-1)];
          base('#202437');R(0,0,360,450,'#202437');
          T('POCKET FOLEY ARTIST',180,29,19,'#f0d7a4');
          T('SCENE '+Math.min(s.scene+1,3)+' / 3',83,57,11,'#a9dfd1');
          T('BAD TAKES '+s.mistakes+' / 3',275,57,11,s.mistakes?'#ff9e91':'#d8e5e7');
          R(22,77,316,58,'#39445e',10);
          T(scene.name,180,97,15,'#f2d7a4');
          T('CUE '+(s.cue+1)+' / 3',180,119,10,'#b9d5e0');
          R(26,151,308,140,'#e6dfcc',12);
          T('SOUND SLATE',180,174,10,'#645d52');
          T(cue.title,180,202,17,'#2c3446');
          T('“'+cue.clue+'”',180,235,11,'#39445e');
          L(54,263,306,263,'#a59a83',1);
          T('CHOOSE A FOLEY PROP',180,315,12,'#d4e2e7');
          props.forEach((p,i)=>{
            const x=48+i*66;
            R(x-22,337,44,38,p.color,8);
            if(p.id==='rain'){for(let k=0;k<3;k++)L(x-9+k*9,343,x-13+k*9,354,'#f7fbff',2);}
            else if(p.id==='gravel'){for(let k=0;k<4;k++)O(x-10+(k%2)*12,346+Math.floor(k/2)*10,3,'#554b43');}
            else if(p.id==='keys'){O(x-6,348,6,'#fff3cf');L(x,348,x+12,357,'#fff3cf',3);}
            else if(p.id==='metal'){R(x-11,344,22,15,'#edf2f4',3);L(x-8,349,x+8,349,'#687888',2);}
            else {for(let k=0;k<4;k++)L(x-12,345+k*5,x+12,345+k*5,'#f7f0ff',1);}
            T(p.label,x,385,8,'#e5eaf1');
          });
          R(23,401,314,29,'#39445e',8);
          T('SCORE '+s.score+' / 60 · '+Math.ceil(s.t)+'s · '+s.note,180,416,9,'#f1e7d0');
          if(s.over||s.ended){
            R(43,176,274,78,'#121827',11);
            T(s.score>=60?'SOUNDTRACK COMPLETE':'SESSION WRAPPED',180,207,16,s.score>=60?'#a9e5c8':'#ff9e91');
            T(s.scene+' / 3 scenes recorded',180,232,11,'#e5eaf1');
          }
        }
      };
    }
  );
})();
