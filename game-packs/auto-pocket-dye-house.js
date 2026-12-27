/* Pocket Dye House — formulate natural dye vats to match three cloth swatches. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Dye House','puzzle','🧵','Mix natural pigments, mordant, and water to reproduce three traditional cloth dyes.','Study the target swatch, add measured drops of madder, indigo, weld, mordant, and water, then test your vat. Each ingredient adds one measure. Match the hidden recipe exactly; you may empty the vat and try again. Three failed tests end the dye shift.'],
    api => {
      const {base,R,O,T}=api.art;
      const ingredients=[
        {key:'madder',label:'MADDER +',color:'#c84d55'},
        {key:'indigo',label:'INDIGO +',color:'#46549c'},
        {key:'weld',label:'WELD +',color:'#e3b842'},
        {key:'mordant',label:'MORDANT +',color:'#9da6a0'},
        {key:'water',label:'WATER +',color:'#78b9d5'}
      ];
      const recipes=[
        {name:'ROSE MADDER',hint:'A warm red with a golden undertone',amounts:[2,0,1,1,2]},
        {name:'INDIGO TWILIGHT',hint:'A deep blue softened by a little light',amounts:[0,2,1,1,2]},
        {name:'OLIVE TAPESTRY',hint:'A muted green-brown with a cool depth',amounts:[1,2,0,2,3]}
      ];
      const pigment=[
        [200,77,85],[70,84,156],[227,184,66]
      ];
      const empty=()=>[0,0,0,0,0];
      const total=a=>a.reduce((sum,n)=>sum+n,0);
      function colorOf(amounts){
        const dye=amounts[0]+amounts[1]+amounts[2];
        if(!dye)return '#e7e3d7';
        const rgb=[0,0,0];
        for(let i=0;i<3;i++)for(let c=0;c<3;c++)rgb[c]+=pigment[i][c]*amounts[i]/dye;
        const water=amounts[4],light=Math.min(.62,water/(dye+water)*.55);
        const dark=Math.max(.72,1-amounts[3]*.045);
        return '#'+rgb.map(v=>Math.round((v*(1-light)+245*light)*dark).toString(16).padStart(2,'0')).join('');
      }
      function controls(){api.controls([
        ...ingredients.map((item,i)=>[item.label,'add-'+item.key,true]),
        ['TEST SWATCH','test',true],
        ['EMPTY VAT','empty',true]
      ]);}
      function resetRound(s){s.vat=empty();s.note='Add measured ingredients, then test the swatch.';}
      function reset(s){s.t=110;s.round=0;s.misses=0;s.ended=false;s.vat=empty();s.note='The first cloth is waiting.';controls();}
      function same(a,b){return a.every((v,i)=>v===b[i]);}
      function add(s,index){
        if(s.ended)return;
        if(total(s.vat)>=8){s.note='The vat is full. Test or empty it before adding more.';return;}
        s.vat[index]++;s.note=ingredients[index].label.replace(' +','')+' measure added.';
        api.beep(250+index*75);
      }
      return {
        init(){reset(api.state);},
        action(name){
          const s=api.state;if(s.ended)return;
          if(name==='empty'){resetRound(s);return;}
          if(name==='test'){
            const target=recipes[s.round];
            if(same(s.vat,target.amounts)){
              api.addScore(20);api.beep(680);
              s.round++;
              if(s.round===recipes.length){api.finish(true,'Three cloths dyed to the exact recipe. The dye house is proud of its colors.');return;}
              resetRound(s);s.note='Perfect batch. The next cloth is ready.';return;
            }
            s.misses++;api.beep(145);
            s.note='The shade is not quite right. Check the measures and try again.';
            if(s.misses>=3)api.finish(false,'Three batches missed their mark. The dye shift is over.');
            return;
          }
          const index=ingredients.findIndex(item=>name==='add-'+item.key);
          if(index>=0)add(s,index);
        },
        tap(x,y){
          if(y<280||y>375)return;
          const index=Math.floor((x-24)/62);
          if(index>=0&&index<5)add(api.state,index);
        },
        timeout(){if(!api.state.ended)api.finish(false,'The dye pots cooled before the final cloth was ready.');},
        draw(){
          const s=api.state,recipe=recipes[Math.min(s.round,recipes.length-1)];
          base('#252331');R(0,0,360,450,'#252331');
          T('POCKET DYE HOUSE',180,29,20,'#f3dfb5');
          T('BATCH '+(s.round+1)+' / 3   ·   MISSES '+s.misses+' / 3',180,55,11,'#c9d0d5');
          T(recipe.name,180,88,15,'#f3d28a');
          T(recipe.hint,180,109,9,'#d5c9bb');
          R(36,128,132,116,'#3b3948',12);
          R(48,140,108,78,colorOf(recipe.amounts),8);
          T('TARGET CLOTH',102,232,9,'#f3dfb5');
          R(192,128,132,116,'#3b3948',12);
          R(204,140,108,78,colorOf(s.vat),8);
          T('YOUR VAT',258,232,9,'#f3dfb5');
          T('MEASURES IN VAT  '+total(s.vat)+' / 8',180,274,11,'#b9c9c2');
          ingredients.forEach((item,i)=>{
            const x=29+i*62;
            R(x,292,50,47,item.color,8);
            T(String(s.vat[i]),x+25,316,15,'#201f2b');
            T(['M','I','W','M','H'][i],x+25,353,10,'#f4ead7');
          });
          R(27,374,306,42,'#403b49',9);
          T(s.note,180,397,9,'#f5e9d3');
          T('ADD DROPS · TEST THE SHADE · EMPTY TO START OVER',180,438,8,'#bfc5c9');
        }
      };
    }
  );
})();
