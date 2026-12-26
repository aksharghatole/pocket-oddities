/* Pocket Sandwich Stack — build each peculiar sandwich in the recipe's exact order. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Sandwich Stack','puzzle','🥪','Stack the right fillings in the right order to keep a tiny lunch counter moving.','Read the recipe from bottom to top. Tap each ingredient in order, then SERVE. Wrong ingredients cost a customer’s patience; three mistakes close the counter.'],
    api => {
      const {base,R,O,L,T}=api.art,U=api.colors;
      const ingredients=[
        {name:'BREAD',color:'#d7a65e'},
        {name:'CHEESE',color:'#f3d25c'},
        {name:'TOMATO',color:'#e56b58'},
        {name:'LETTUCE',color:'#74bd83'}
      ];
      const orders=[[0,1,2],[0,3,1],[0,2,3]];
      function act(name){
        const m=api.state;if(m.ended)return;
        const choice=ingredients.findIndex(i=>i.name.toLowerCase()===name);
        if(choice>=0){
          const expected=orders[m.order][m.stack.length];
          if(choice===expected&&m.stack.length<orders[m.order].length){
            m.stack.push(choice);m.note=m.stack.length===orders[m.order].length?'Stack complete. Tap SERVE!':'Nice layer. Keep following the recipe.';
          }else{
            m.patience--;m.note='Wrong layer. Follow the recipe from bottom to top.';
            api.beep(155);
            if(m.patience<=0)api.finish(false,'The lunch crowd gave up waiting. Try the recipes again.');
          }
          return;
        }
        if(name==='reset'){m.stack=[];m.note='Fresh plate. Start from the bottom layer.';return;}
        if(name==='serve'){
          if(m.stack.length!==orders[m.order].length){m.patience--;m.note='The sandwich is not finished yet.';
            if(m.patience<=0)api.finish(false,'The lunch crowd gave up waiting. Try the recipes again.');
            return;
          }
          api.addScore(10);m.order++;m.stack=[];m.note='Perfect order! Next recipe.';
          if(m.order===orders.length)api.finish(true,'Every sandwich was stacked just right. Lunch rush complete!');
        }
      }
      return {
        init(){
          const m=api.state;m.order=0;m.stack=[];m.patience=3;m.note='Build the first sandwich from bottom to top.';
          api.controls([['BREAD','bread'],['CHEESE','cheese'],['TOMATO','tomato'],['LETTUCE','lettuce'],['RESET PLATE','reset'],['SERVE','serve',true]]);
        },
        action(name){act(name);},
        tap(x,y){if(y<280)return;act(x<90?'bread':x<180?'cheese':x<270?'tomato':'lettuce');},
        draw(){
          const m=api.state,order=orders[Math.min(m.order,orders.length-1)];
          base('#272238');
          T('POCKET SANDWICH STACK',180,36,19,U.yellow);
          T('ORDER '+Math.min(m.order+1,3)+' / 3   ·   PATIENCE '+m.patience,180,65,11,U.mint);
          R(28,89,304,282,'#352d45',18);
          T('RECIPE · BOTTOM TO TOP',105,116,10,U.muted);
          order.forEach((ingredient,idx)=>{
            const y=151+idx*53,entry=ingredients[ingredient];
            O(65,y,14,entry.color);
            T(String(idx+1),65,y+4,10,'#272238');
            T(entry.name,105,y+4,11,idx<m.stack.length?U.mint:U.white);
          });
          L(180,125,180,350,'#574c62',2);
          T('YOUR PLATE',260,116,10,U.muted);
          R(202,318,116,16,'#d9d0c8',8);
          m.stack.forEach((ingredient,idx)=>{
            const entry=ingredients[ingredient],y=309-idx*30;
            R(214,y,92,24,entry.color,8);
            T(entry.name,260,y+16,9,'#30283a');
          });
          T(m.note,180,400,11,m.note.startsWith('Perfect')?U.mint:U.white);
          T('Tap an ingredient · Reset · Serve',180,434,10,U.yellow);
        }
      };
    }
  );
})();
