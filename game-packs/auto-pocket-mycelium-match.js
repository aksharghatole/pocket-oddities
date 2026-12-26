/* Pocket Mycelium Match — compare the underside patterns of three mushrooms. */
(() => {
 'use strict';
 window.PocketOddities.register(
  ['Pocket Mycelium Match','puzzle','🍄','Match the field sketch to the mushroom with the same underside pattern.','Study the sketch’s gills or pores, then tap the mushroom with that same pattern. The specimens are different colors, so compare the lines beneath each cap. Match three trays; three wrong picks end the survey.'],
  api=>{
   const rounds=[
    {target:1,options:[0,1,2]},
    {target:2,options:[2,1,0]},
    {target:0,options:[1,2,0]}
   ],xs=[80,180,280],labels=['fan gills','spoke gills','tiny pores'];
   function setup(){const s=api.state;s.options=rounds[s.round].options.slice();s.target=rounds[s.round].target;s.note='Compare the underside, not the cap color.';}
   function choose(i){const s=api.state;if(s.ended||i<0||i>2)return;
    if(s.options[i]===s.target){s.matches++;s.note='Pattern matched. The sketch is filed.';api.addScore(20);api.beep(490+s.matches*75);
     if(s.round===rounds.length-1)api.finish(true,'Three specimens matched. The field guide is complete.');
     else{s.round++;setup();}
    }else{s.misses++;s.note='Different underside. Check the lines beneath the cap.';api.beep(135);if(s.misses>=3)api.finish(false,'Three wrong specimens escaped the notebook.');}
   }
   return{
    init(){const s=api.state;s.round=0;s.matches=0;s.misses=0;setup();},
    action(name){const m=/^specimen-([0-2])$/.exec(name);if(m)choose(Number(m[1]));},
    tap(x,y){if(y<218||y>350)return;for(let i=0;i<3;i++)if(Math.abs(x-xs[i])<43){choose(i);return;}},
    draw(){
     const s=api.state,a=api.art;a.base('#1f302d');a.R(0,0,360,450,'#1f302d');
     a.T('MYCELIUM MATCH',180,27,17,'#e6e9d3');
     a.T('TRAY '+(s.round+1)+' / 3     MISSES '+s.misses+' / 3',180,50,9,'#aebdac');
     a.R(29,69,302,118,'#354942',12);
     a.T('FIELD SKETCH',180,92,8,'#b8c9b0');
     pattern(a, s.target,180,141,1.25);
     a.T(labels[s.target].toUpperCase(),180,177,8,'#e4d9aa');
     for(let i=0;i<3;i++){
      const x=xs[i],type=s.options[i],cap=['#d37c61','#c7a95d','#b480ad'][i];
      a.L(x,287,x,311,'#e6d2af',6);a.O(x,266,31,cap);a.O(x,275,17,cap);
      pattern(a,type,x,299,0.75);
      a.R(x-40,319,80,25,'#42564a',6);a.T(['LEFT','MIDDLE','RIGHT'][i],x,336,8,'#e8e5cf');
     }
     a.T(s.note,180,387,9,'#d6dfd2');
     a.T('Look below each cap for gills or pores',180,416,8,'#aebdac');
    }
   };
   function pattern(a,type,x,y,scale){
    const c='#f1dfb7';
    if(type===0){for(let i=-3;i<=3;i++)a.L(x+i*7*scale,y-8*scale,x+i*3*scale,y+8*scale,c,1.5*scale);}
    else if(type===1){for(let i=-3;i<=3;i++)a.L(x,y-8*scale,x+i*5*scale,y+8*scale,c,1.5*scale);}
    else{for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++)a.O(x+i*5*scale,y+j*5*scale,1.2*scale,c);}
   }
  }
 );
})();