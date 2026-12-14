/* Pocket Exposure Lab — balance the exposure triangle for three tiny scenes. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Exposure Lab', 'puzzle', '📷', 'Balance shutter, aperture, and ISO to rescue three tricky little photographs.', 'Tap the left or right end of a camera control to change it. Match the exposure meter, freeze moving subjects with a fast shutter, and keep ISO under each scene’s noise limit. Lock a correct setup to take the photo. Three bad locks end the shoot.'],
    api => {
      const scenes = [
        { title: 'FIREFLY IN THE GARDEN', target: 5, minShutter: 2, minAperture: 1, maxIso: 2, hint: 'Freeze a drifting firefly; keep the night smooth.' },
        { title: 'RAIN ON THE RAIL', target: 6, minShutter: 3, minAperture: 0, maxIso: 1, hint: 'Stop a fast train without grain.' },
        { title: 'TINY MOUNTAIN PORTRAIT', target: 7, minShutter: 2, minAperture: 3, maxIso: 2, hint: 'Hold the climber sharp and keep the peaks crisp.' }
      ];
      let s;
      const labels = [['1/30','1/60','1/125','1/250','1/500'],['f/2','f/2.8','f/4','f/5.6','f/8'],['100','200','400','800','1600']];
      function init(){s=api.state;s.score=0;s.round=0;s.misses=0;s.settings=[0,0,0];s.note='Tap a row’s ends, then lock the exposure.';api.controls([['SHUTTER +','shutter-up',true],['APERTURE +','aperture-up',true],['ISO +','iso-up',true],['LOCK PHOTO','lock',true]]);}
      function tap(x,y){if(s.ended)return;const row=Math.floor((y-153)/70);if(row<0||row>2)return;const side=x<95?-1:x>265?1:0;if(side)s.settings[row]=Math.max(0,Math.min(4,s.settings[row]+side));}
      function action(name){if(s.ended)return;if(name.endsWith('-up')){const row=name==='shutter-up'?0:name==='aperture-up'?1:2;s.settings[row]=Math.min(4,s.settings[row]+1);return;}if(name!=='lock')return;const r=scenes[s.round], [sh,ap,iso]=s.settings,sum=sh+ap+iso;if(sum===r.target&&sh>=r.minShutter&&ap>=r.minAperture&&iso<=r.maxIso){api.addScore(25);api.beep(640);s.round++;if(s.round>=scenes.length)api.finish(true,'Three clean frames. The little camera is ready for the world.');else{s.settings=[0,0,0];s.note='Lovely exposure. New scene, new constraints.';}}else{s.misses++;api.beep(160);s.note=sum!==r.target?'Meter is '+(sum<r.target?'under':'over')+' by '+Math.abs(sum-r.target)+' stop(s).':sh<r.minShutter?'Too much motion blur; raise shutter speed.':ap<r.minAperture?'The scene needs more depth of field.':'ISO is too noisy for this scene.';if(s.misses>=3)api.finish(false,'Three frames were spoiled. Reset the camera and try again.');}}
      function draw(){const a=api.art,r=scenes[Math.min(s.round,2)], [sh,ap,iso]=s.settings,sum=sh+ap+iso;a.base('#1e293b');a.R(0,0,360,450,'#1e293b');a.T('POCKET EXPOSURE LAB',180,27,16,'#f1d58e');a.T('FRAME '+Math.min(s.round+1,3)+' / 3    SPOILED '+s.misses+'/3',180,51,10,'#b9ced3');a.R(37,75,286,62,'#33485b',9);a.T(r.title,180,99,11,'#eff0dc');a.T(r.hint,180,120,8,'#abc5cb');a.T('EXPOSURE',180,155,9,'#91b3bf');for(let i=0;i<3;i++){const y=189+i*70;a.R(35,y-20,290,50,'#2a3b4d',8);a.R(47,y-12,38,34,'#536579',6);a.T('−',66,y+10,23,'#f1d58e');a.T(['SHUTTER','APERTURE','ISO'][i],180,y-4,9,'#b8ccd0');a.T(labels[i][s.settings[i]],180,y+15,14,'#f4efd9');a.R(275,y-12,38,34,'#536579',6);a.T('+',294,y+10,21,'#f1d58e');}a.R(70,410,220,10,'#435668',5);a.R(70,410,Math.min(220,sum/9*220),10,sum===r.target?'#8fe0b7':sum<r.target?'#70b8e2':'#ef927b',5);a.T('METER '+sum+' / '+r.target+' STOPS',180,399,9,'#dce5dd');a.T(s.note,180,442,9,'#f0e9d9');}
      return {init,draw,tap,action,timeout(){api.finish(false,'The light changed before the last frame.');}};
    }
  );
})();
