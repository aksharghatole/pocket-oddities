/* Pocket Night Market — choose a small handful of coins that makes the exact price. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Night Market','puzzle','🪙','Make exact change for three moonlit market orders using a limited handful of coins.','Tap coins to select them, then tap PAY. Each coin can be used once per order. Make the exact total for all three customers; three wrong payments close the stall. CLEAR removes your current selection.'],
    api => {
      const {base,R,O,T,L}=api.art,U=api.colors;
      const orders=[
        {price:5,coins:[1,2,3,4]},
        {price:4,coins:[1,2,2,5]},
        {price:8,coins:[1,3,4,5]}
      ];
      function act(name){
        const m=api.state;if(m.ended)return;
        if(name==='clear'){m.selected=[];m.note='Your hand is empty again.';return;}
        if(name.startsWith('coin-')){
          const i=Number(name.slice(5));if(i<0||i>3)return;
          m.selected[i]=!m.selected[i];m.note='Selected total: '+m.selected.reduce((s,v,j)=>s+(v?orders[m.order].coins[j]:0),0)+' coins.';return;
        }
        if(name!=='pay')return;
        const order=orders[m.order],sum=m.selected.reduce((s,v,i)=>s+(v?order.coins[i]:0),0);
        if(sum===order.price){
          m.order++;m.selected=[false,false,false,false];api.addScore(15);
          if(m.order===orders.length)api.finish(true,'Three exact payments. The night market is ready to close!');
          else m.note='Exact change! The next customer steps up.';
        }else{
          m.misses++;m.selected=[false,false,false,false];m.note='Not exact. The coins return to your palm.';
          api.beep(170);
          if(m.misses>=3)api.finish(false,'Three wrong totals. The stall closes for the night.');
        }
      }
      return {
        init(){const m=api.state;m.order=0;m.misses=0;m.selected=[false,false,false,false];m.note='Select coins, then pay the exact price.';api.controls([['COIN 1','coin-0'],['COIN 2','coin-1'],['COIN 3','coin-2'],['COIN 4','coin-3'],['CLEAR','clear'],['PAY','pay',true]]);},
        action(name){act(name);},
        tap(x,y){if(y<285)return;if(y<375)act('coin-'+Math.max(0,Math.min(3,Math.floor(x/90))));else if(x<180)act('clear');else act('pay');},
        draw(){
          const m=api.state,order=orders[Math.min(m.order,orders.length-1)],sum=m.selected.reduce((s,v,i)=>s+(v?order.coins[i]:0),0);
          base('#201c34');R(0,0,360,450,'#201c34',0);
          T('POCKET NIGHT MARKET',180,40,21,U.yellow);
          T('ORDER '+(m.order+1)+' / 3     WRONG PAYMENTS '+m.misses+' / 3',180,72,10,U.mint);
          R(49,98,262,103,'#332e4c',18);
          T('CUSTOMER WANTS EXACTLY',180,125,11,U.white);
          T(order.price+' COINS',180,168,28,U.yellow);
          T('YOUR HAND: '+sum,180,229,13,U.mint);
          order.coins.forEach((value,i)=>{
            const x=25+i*79;
            R(x,270,68,92,m.selected[i]?'#e8c66f':'#49425d',14);
            O(x+34,303,18,m.selected[i]?'#fff1b0':'#d6b66d');
            T(String(value),x+34,309,16,'#29243a');
            T('COIN '+(i+1),x+34,346,9,U.white);
          });
          R(51,378,111,40,'#55445d',12);T('CLEAR',106,404,11,U.white);
          R(198,378,111,40,'#69bba5',12);T('PAY',253,404,12,'#162c35');
          T(m.note,180,439,9,m.note.startsWith('Exact')?U.mint:U.white);
        }
      };
    }
  );
})();