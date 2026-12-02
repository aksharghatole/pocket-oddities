/* Pocket Moon Soup — add the ingredients the moon orders, in order. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Moon Soup','weird','🥣','The moon is chilly and keeps sending tiny soup orders. Add each glowing ingredient in the requested order to warm the night sky.','Read the recipe from left to right, then tap CLOUD, ROOT, and STAR to add the next ingredient. A wrong ingredient resets the current bowl, but the order stays. Three spoiled bowls end the shift.'],
    api => {
      const {base,R,O,T}=api.art,U=api.colors;
      const recipes=[[0,1,2],[2,2,0],[1,0,1],[2,1,0],[0,2,1]];
      const names=['CLOUD','ROOT','STAR'];
      const symbols=['☁','♧','✦'];
      const colors=['#b8d7e8','#b8d487','#f2d17c'];
      function choose(n){
        const m=api.state;if(m.ended)return;
        const recipe=recipes[m.order];
        if(n===recipe[m.progress]){
          m.progress++;m.message='The bowl hums. Keep following the recipe.';
          api.beep([390,520,690][n]);
          if(m.progress===recipe.length){
            m.order++;m.progress=0;api.addScore(3);m.message='One warm bowl sent upstairs.';
            if(m.order===recipes.length)api.finish(true,'Five bowls, one very cosy moon. Supper is served.');
          }
        }else{
          m.misses++;m.progress=0;m.message='Wrong ingredient. This bowl needs a fresh start.';
          api.beep(170);
          if(m.misses>=3)api.finish(false,'Three bowls spoiled. The moon will order again tomorrow.');
        }
      }
      return {
        init(){
          const m=api.state;m.order=0;m.progress=0;m.misses=0;
          m.message='Read the recipe, then add its ingredients in order.';
          api.controls(names.map((label,i)=>[label,'ingredient-'+i]));
        },
        action(name){const match=/^ingredient-([0-2])$/.exec(name);if(match)choose(Number(match[1]));},
        tap(x,y){if(y>300&&y<390){const n=Math.max(0,Math.min(2,Math.floor((x-25)/104)));choose(n);}},
        draw(){
          const m=api.state,recipe=recipes[Math.min(m.order,recipes.length-1)];
          base('#151729');R(0,0,360,450,'#151729',0);
          T('POCKET MOON SOUP',180,36,22,U.yellow);
          T('BOWLS '+m.order+' / 5     SPOILED '+m.misses+' / 3',180,68,11,U.mint);
          O(180,131,39,'#e8d991');O(168,123,5,'#786f78');O(194,141,7,'#786f78');
          T(m.order===recipes.length?'FULL':'ORDER '+(m.order+1),180,187,10,U.white);
          R(52,204,256,68,'#282e46',14);
          recipe.forEach((item,i)=>{
            const x=104+i*76,active=i===m.progress;
            O(x,238,19,active?colors[item]:'#60657a');
            T(symbols[item],x,245,17,active?'#292b38':'#a1a4b0');
          });
          R(40,286,280,85,'#242b42',15);
          T('ADD NEXT',180,307,9,U.mint);
          if(m.progress<recipe.length){
            const item=recipe[m.progress];
            O(180,339,20,colors[item]);T(symbols[item],180,346,18,'#282b38');
            T(names[item],180,366,8,U.white);
          }
          T(m.message,180,402,9,U.white);
          for(let i=0;i<3;i++)O(153+i*27,427,6,i<m.misses?'#eb837a':'#4c5269');
          T('Tap an ingredient button to stir.',180,445,8,U.muted);
        }
      };
    }
  );
})();
