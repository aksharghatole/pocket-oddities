/* Pocket Sushi Rollwright — assemble each maki order in the right rice, filling and finish sequence. */
(() => {
  'use strict';
  const orders = [
    {name:'SUNSET MAKI',guest:'MIRA',clue:'A soft white-rice roll with ocean salmon and bright roe.',rice:'white',filling:'salmon',finish:'roe'},
    {name:'GARDEN CRUNCH',guest:'REN',clue:'Nutty brown rice, cool cucumber and a sesame finish.',rice:'brown',filling:'cucumber',finish:'sesame'},
    {name:'HARBOR CLASSIC',guest:'SOL',clue:'White rice, rich tuna and a fresh scallion finish.',rice:'white',filling:'tuna',finish:'scallion'}
  ];
  const labels = {
    rice:{white:'WHITE RICE',brown:'BROWN RICE'},
    filling:{salmon:'SALMON',tuna:'TUNA',cucumber:'CUCUMBER',avocado:'AVOCADO'},
    finish:{roe:'ROE',sesame:'SESAME',scallion:'SCALLION'}
  };
  function reset(s) {
    Object.assign(s,{order:0,recipe:{rice:'',filling:'',finish:''},errors:0,score:0,elapsed:0,remaining:105,ended:false,note:'Build the guest order, then roll and cut.'});
  }
  window.PocketOddities.register(
    ['Pocket Sushi Rollwright','strategy','🍣','Prepare three maki orders by choosing the right rice, centre filling and finishing topping.','Read each guest ticket. Choose one rice, one filling and one topping in that order, then tap ROLL & CUT. A wrong finished roll costs an error; three errors end the shift. Clear resets the current roll and restart begins the service again.'],
    api => {
      const {base,R,O,L,T}=api.art;
      const U=api.colors;
      function finish(won,message) {
        if(!api.state.ended)api.finish(won,message);
      }
      function choose(stage,value) {
        const s=api.state;
        if(s.ended)return;
        s.recipe[stage]=value;
        s.note=labels[stage][value]+' selected.';
      }
      function roll() {
        const s=api.state;
        if(s.ended)return;
        const order=orders[s.order];
        if(!s.recipe.rice||!s.recipe.filling||!s.recipe.finish) {
          s.note='Choose rice, filling and topping before rolling.';
          return;
        }
        if(s.recipe.rice===order.rice&&s.recipe.filling===order.filling&&s.recipe.finish===order.finish) {
          api.addScore(20);api.beep(620+s.order*80);
          s.order++;
          if(s.order===orders.length) {
            finish(true,'Three perfect rolls served. The sushi train is delighted!');
            return;
          }
          s.recipe={rice:'',filling:'',finish:''};
          s.note='Order served! Read the next guest ticket.';
        } else {
          s.errors++;api.beep(150);
          s.note='That roll missed the ticket. Clear it and check the three ingredients.';
          s.recipe={rice:'',filling:'',finish:''};
          if(s.errors>=3)finish(false,'Three incorrect rolls. The dinner rush has passed.');
        }
      }
      function action(name) {
        const map={
          'rice-white':['rice','white'],'rice-brown':['rice','brown'],
          'fill-salmon':['filling','salmon'],'fill-tuna':['filling','tuna'],
          'fill-cucumber':['filling','cucumber'],'fill-avocado':['filling','avocado'],
          'finish-roe':['finish','roe'],'finish-sesame':['finish','sesame'],
          'finish-scallion':['finish','scallion']
        };
        const s=api.state;
        if(name==='restart'){reset(s);return;}
        if(name==='clear'){if(!s.ended){s.recipe={rice:'',filling:'',finish:''};s.note='Roll cleared. Start this ticket again.';}return;}
        if(s.ended)return;
        if(name==='roll'){roll();return;}
        if(map[name])choose(...map[name]);
      }
      return {
        init() {
          reset(api.state);
          api.controls([
            ['WHITE RICE','rice-white'],['BROWN RICE','rice-brown'],
            ['SALMON','fill-salmon'],['TUNA','fill-tuna'],['CUCUMBER','fill-cucumber'],['AVOCADO','fill-avocado'],
            ['ROE','finish-roe'],['SESAME','finish-sesame'],['SCALLION','finish-scallion'],
            ['ROLL & CUT','roll',true],['CLEAR ROLL','clear'],['RESTART','restart']
          ]);
        },
        action,
        update(dt) {
          const s=api.state;if(s.ended)return;
          s.elapsed+=Math.max(0,Number(dt)||0);
          s.remaining=Math.max(0,105-s.elapsed);
          if(s.remaining<=0)finish(false,'The dinner rush ended before all three orders were served.');
        },
        timeout(){finish(false,'The dinner rush ended before all three orders were served.');},
        tap(x,y) {
          if(api.state.ended)return;
          if(x>=24&&x<=336&&y>=365&&y<=430)action('roll');
        },
        draw() {
          const s=api.state,o=orders[Math.min(s.order,orders.length-1)],r=s.recipe;
          base('#172a35');R(0,0,360,450,'#172a35');
          T('SUSHI ROLLWRIGHT',180,27,19,'#f5dfb5');
          T('TICKET '+Math.min(s.order+1,3)+' / 3',90,53,10,'#a9d8cb');
          T('ERRORS '+s.errors+' / 3',270,53,10,s.errors?U.pink:U.white);
          R(20,69,320,76,'#28424b',10);
          T(o.guest+'  ·  '+o.name,180,91,13,'#f7e8cc');
          T(o.clue,180,116,9,'#c5d9d2');
          T('BUILD YOUR ROLL',180,164,12,'#f5dfb5');
          const stages=[['RICE',r.rice?labels.rice[r.rice]:'CHOOSE'],['FILLING',r.filling?labels.filling[r.filling]:'CHOOSE'],['FINISH',r.finish?labels.finish[r.finish]:'CHOOSE']];
          stages.forEach((item,i)=>{
            const x=25+i*106;
            R(x,184,98,93,r[item[0].toLowerCase()]?'#527b70':'#2a4651',9);
            O(x+49,216,22,i===0?'#f0e6cf':i===1?'#e58b75':'#f2c96f');
            T(item[0],x+49,251,9,'#f6e9d4');
            T(item[1],x+49,266,7,'#f6e9d4');
          });
          R(25,294,310,49,'#28424b',9);
          T('WHITE / BROWN  ·  4 FILLINGS  ·  3 TOPPINGS',180,313,8,'#c8dcd3');
          T('SCORE '+s.score+'   ·   '+Math.ceil(s.remaining)+'s',180,330,10,'#f5dfb5');
          R(25,365,310,48,'#416e60',10);
          T('ROLL & CUT',180,394,15,'#fff3dc');
          T(s.note,180,440,8,s.errors?U.pink:U.mint);
        }
      };
    }
  );
})();
