/* Pocket Herbarium Press — preserve delicate specimens through careful pressing and drying. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Herbarium Press','puzzle','🌿','Build a tiny herbarium by pressing three delicate plants without bruising or curling their leaves.','Choose the right blotter absorbency and press weight, press the specimen, set its drying time, then inspect the finished sheet. Each preserved specimen earns 20 points. Three damaged specimens or the 120-second timer ends the session.'],
    api => {
      const {base,R,O,T}=api.art;
      const specimens=[
        {name:'MAIDENHAIR FERN',blotter:2,weight:3,dry:2,shape:'fern'},
        {name:'WHITE CLOVER',blotter:1,weight:2,dry:3,shape:'clover'},
        {name:'WILD ORCHID',blotter:3,weight:1,dry:1,shape:'orchid'}
      ];
      const controls=[
        ['BLOTTER +','blotter-up',true],['BLOTTER −','blotter-down',true],
        ['WEIGHT +','weight-up',true],['WEIGHT −','weight-down',true],
        ['DRY TIME +','dry-up',true],['DRY TIME −','dry-down',true],
        ['PRESS','press',true],['DRY','dry',true],['INSPECT','inspect',true]
      ];
      function clearSpecimen(s){s.blotter=0;s.weight=1;s.dryTime=1;s.pressed=false;s.dried=false;}
      function reset(s){
        s.score=0;s.elapsed=0;s.ended=false;s.t=120;s.level=1;
        s.specimen=0;s.mistakes=0;clearSpecimen(s);
        s.note='Set blotter + weight. Press, dry, then inspect.';
      }
      function spoil(s,message){
        s.mistakes++;clearSpecimen(s);
        s.note=message+' · '+s.mistakes+'/3 damaged specimens';
        api.beep(160);
        if(s.mistakes>=3)api.finish(false,'Three specimens were damaged. The herbarium session is over.');
      }
      function action(name){
        const s=api.state;
        if(s.ended||s.specimen>=specimens.length)return;
        const p=specimens[s.specimen];
        if(name==='blotter-up'||name==='blotter-down'||name==='weight-up'||name==='weight-down'||name==='dry-up'||name==='dry-down'){
          if(s.pressed&&name!=='dry-up'&&name!=='dry-down'){spoil(s,'Do not change the stack after pressing');return;}
          if(name.startsWith('blotter-'))s.blotter=api.helpers.clamp(s.blotter+(name==='blotter-up'?1:-1),0,4);
          if(name.startsWith('weight-'))s.weight=api.helpers.clamp(s.weight+(name==='weight-up'?1:-1),1,4);
          if(name.startsWith('dry-'))s.dryTime=api.helpers.clamp(s.dryTime+(name==='dry-up'?1:-1),1,4);
          s.note='Blotter '+s.blotter+'/4 · Weight '+s.weight+'/4 · Dry '+s.dryTime+'/4.';
        }else if(name==='press'){
          if(s.pressed){spoil(s,'This specimen is already under the press');return;}
          if(s.blotter!==p.blotter||s.weight!==p.weight){spoil(s,'Wrong blotter absorbency or press weight');return;}
          s.pressed=true;s.note='Press released cleanly. Set the drying time.';api.beep(380);
        }else if(name==='dry'){
          if(!s.pressed){spoil(s,'Press the specimen before drying');return;}
          if(s.dryTime!==p.dry){spoil(s,'Drying time would curl or overdry the leaves');return;}
          s.dried=true;s.note='Sheet dried. Inspect the preserved specimen.';api.beep(470);
        }else if(name==='inspect'){
          if(!s.dried){spoil(s,'Dry the specimen before inspection');return;}
          api.addScore(20);s.specimen++;s.level=s.specimen+1;
          if(s.specimen===specimens.length){api.finish(true,'Three botanical specimens preserved. Your herbarium is complete!');return;}
          clearSpecimen(s);s.note=specimens[s.specimen].name+' · prepare the next specimen.';
          api.beep(650);
        }
      }
      return {
        init(){reset(api.state);api.controls(controls);},
        action,
        update(dt){const s=api.state;if(s.ended)return;s.t=Math.max(0,s.t-dt);if(s.t===0)api.finish(false,'The specimen-drying window has passed.');},
        timeout(){const s=api.state;if(!s.ended)api.finish(false,'The specimen-drying window has passed.');},
        draw(){
          const s=api.state,p=specimens[Math.min(s.specimen,specimens.length-1)];
          base('#182b2a');R(0,0,360,450,'#182b2a');
          T('HERBARIUM PRESS',180,34,21,'#d7efc5');
          T('SPECIMEN '+Math.min(s.specimen+1,3)+' / 3 · '+p.name,180,61,11,'#c5dfcf');
          T('DAMAGED '+s.mistakes+'/3',180,82,10,'#f1a99a');
          R(26,100,308,177,'#29443a',14);
          R(54,119,252,139,'#e9dfbd',7);
          R(65,130,230,117,'#f6efda',3);
          O(180,190,43,'#b4c78c');O(180,190,34,'#7caa78');
          if(p.shape==='fern'){
            for(let i=0;i<7;i++){const y=157+i*10;R(177,y,6,8,'#dce9bb',2);O(166-(i%2)*4,y+3,7,'#5b986f');O(194+(i%2)*4,y+3,7,'#5b986f');}
          }else if(p.shape==='clover'){
            for(let i=0;i<3;i++){const a=i*2.094;O(180+Math.cos(a)*15,185+Math.sin(a)*15,13,'#80b66e');}
            O(180,185,5,'#e9d99b');
          }else{
            R(177,170,6,43,'#5e986d',3);O(180,166,13,'#e8c7d2');O(166,178,10,'#d9a8c0');O(194,178,10,'#d9a8c0');O(180,185,7,'#f0dfad');
          }
          T(s.pressed?'PRESS COMPLETE':'BLOTTER '+s.blotter+' · WEIGHT '+s.weight+' · DRY '+s.dryTime,180,298,10,'#e4edc9');
          R(27,316,306,63,'#29443a',11);
          T('TARGET  BLOTTER '+p.blotter+' · WEIGHT '+p.weight+' · DRY '+p.dry,180,339,10,'#d7efc5');
          T(s.dried?'READY FOR INSPECTION':'PRESS → DRY → INSPECT',180,361,10,'#c5dfcf');
          R(27,391,306,34,'#36564a',10);
          T('SCORE '+s.score+' · '+Math.ceil(s.t)+'s',180,413,12,'#f1edcf');
          T(s.note,180,444,9,'#c5dfcf');
        }
      };
    }
  );
})();
