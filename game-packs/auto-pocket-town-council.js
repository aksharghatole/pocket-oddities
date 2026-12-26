/* Pocket Town Council — make five public decisions without bankrupting the town. */
(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Town Council',
    'strategy',
    '🏛️',
    'Guide a tiny town through five crises by balancing its budget, public trust, and supply reserves.',
    'Read each council card and choose one policy. Decisions change all three town resources. Keep every meter above zero through five meetings; finish with at least 2 in each to earn a strong mandate.'
  ], api => {
    const {base, R, O, T, panel, meter} = api.art;
    const cards = [
      {title:'RIVER FLOOD', prompt:'Water reaches the market steps.', choices:[
        {label:'OPEN RELIEF HALL', button:'RELIEF', delta:[-2,2,-1], note:'Shelter costs money, but neighbors notice.'},
        {label:'LEVY FLOOD TAX', button:'TAX', delta:[2,-2,0], note:'The treasury fills; patience thins.'},
        {label:'WAIT FOR SUN', button:'WAIT', delta:[0,-1,-2], note:'The river falls slowly and stores run low.'}
      ]},
      {title:'EMPTY PANTRY', prompt:'The winter grain cart is delayed.', choices:[
        {label:'BUY LOCAL GRAIN', button:'BUY GRAIN', delta:[-1,1,2], note:'Local growers deliver. The budget takes a hit.'},
        {label:'SHARE RESERVES', button:'SHARE', delta:[0,1,-2], note:'The pantry opens and the shelves get lighter.'},
        {label:'CUT MEAL SIZE', button:'CUT MEALS', delta:[1,-2,0], note:'The ledger improves, but the queue grumbles.'}
      ]},
      {title:'BRIDGE CRACK', prompt:'A cart wheel drops through a plank.', choices:[
        {label:'REPAIR TODAY', button:'REPAIR', delta:[-2,1,0], note:'A costly repair restores the crossing.'},
        {label:'CLOSE THE BRIDGE', button:'CLOSE', delta:[0,-1,1], note:'Stores are saved; the long detour frustrates.'},
        {label:'PATCH WITH TIMBER', button:'PATCH', delta:[-1,0,-1], note:'A quick patch uses both coin and lumber.'}
      ]},
      {title:'LANTERN NIGHT', prompt:'The old square is dark before the festival.', choices:[
        {label:'STRING TOWN LANTERNS', button:'LANTERNS', delta:[-1,2,-1], note:'The square glows. Volunteers lend a hand.'},
        {label:'HIRE A WATCH', button:'WATCH', delta:[-2,1,1], note:'The watch keeps order and stores a few supplies.'},
        {label:'CANCEL THE FESTIVAL', button:'CANCEL', delta:[1,-2,0], note:'The bill is smaller; the square feels quiet.'}
      ]},
      {title:'WINDMILL STOP', prompt:'The flour mill has lost a gear.', choices:[
        {label:'ORDER A NEW GEAR', button:'ORDER', delta:[-2,1,2], note:'The mill turns again after a careful repair.'},
        {label:'BORROW A GEAR', button:'BORROW', delta:[0,-1,1], note:'The mill runs, but a favor is owed.'},
        {label:'USE HAND MILLS', button:'HAND MILL', delta:[1,0,-2], note:'Coin is saved, and the whole town takes turns.'}
      ]}
    ];
    const names=['FUNDS','TRUST','RESERVES'];
    const colors=['#f3cb74','#8dd8bc','#8cb9e7'];
    const s=()=>api.state;
    function setControls(){
      const card=cards[Math.min(s().day,cards.length-1)];
      api.controls(card.choices.map((choice,index)=>[choice.button,'policy'+index,true]));
    }
    function decide(index){
      const m=s();
      if(m.ended||m.day>=cards.length)return;
      const choice=cards[m.day].choices[index];
      if(!choice)return;
      m.resources=m.resources.map((value,i)=>Math.max(0,Math.min(9,value+choice.delta[i])));
      m.note=choice.note;
      m.day++;
      api.beep(340+index*85);
      if(m.resources.some(value=>value===0)){
        api.finish(false,'A town resource ran out. The council must try a new plan.');
        return;
      }
      if(m.day===cards.length){
        const mandate=m.resources.every(value=>value>=2);
        api.addScore(mandate?50:25);
        api.finish(mandate,'Five meetings complete. The town stands together.');
        return;
      }
      setControls();
    }
    return {
      init(){
        Object.assign(s(),{t:100,day:0,resources:[5,5,5],note:'The council is in session.'});
        setControls();
      },
      action(name){const match=/^policy([0-2])$/.exec(name);if(match)decide(Number(match[1]));},
      tap(x,y){if(y>=340&&y<=430){const index=Math.max(0,Math.min(2,Math.floor(x/120)));decide(index);}},
      timeout(){if(!s().ended)api.finish(false,'The town meeting ran out of time before the final decision.');},
      draw(){
        const m=s(),card=cards[Math.min(m.day,cards.length-1)];
        base('#182431');R(0,0,360,450,'#182431');
        T('POCKET TOWN COUNCIL',180,31,18,'#f4e6ca');
        T('MEETING '+Math.min(m.day+1,cards.length)+' / '+cards.length,180,57,11,'#b9d5d5');
        panel(24,76,312,90,'#293b49');
        T(card.title,180,101,15,'#f4cb79');
        T(card.prompt,180,131,11,'#e2e9e4');
        T('TOWN RESOURCES',180,190,10,'#b4c8cc');
        m.resources.forEach((value,index)=>{
          const y=218+index*49;
          T(names[index],58,y,10,colors[index]);
          meter(111,y-12,190,15,value/9,colors[index]);
          T(String(value),320,y,12,'#f3f1e8');
        });
        panel(24,373,312,47,'#293b49');
        T(m.note,180,390,9,'#e4e8de');
        T('Choose a policy below. Every choice has a cost.',180,407,9,'#b4c8cc');
        O(180,446,3,'#f4cb79');
      }
    };
  });
})();
