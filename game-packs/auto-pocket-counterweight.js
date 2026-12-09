/* Balance shifting cargo with tactile counterweights and leverage. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Counterweight','strategy','⚖️','Keep a tiny harbor crane level by choosing a counterweight and a lever position for every shifting cargo load.','Read the cargo mass and its distance from the fulcrum. Tap a counterweight tile on the opposite arm; weight × distance must match within two torque units. Balance eight loads before three dangerous tilts.'],
    api => {
      const {base,R,O,L,T}=api.art;
      const choices=[];
      for(let mass=1;mass<=4;mass++)for(let distance=1;distance<=3;distance++)choices.push({mass,distance,torque:mass*distance});
      function newLoad(m){
        m.round++;
        m.mass=api.helpers.irnd(1,4);
        m.distance=api.helpers.irnd(1,3);
        m.side=api.helpers.irnd(0,1)===0?-1:1;
        m.target=m.mass*m.distance;
        m.note='Choose a counterweight on the opposite arm.';
      }
      function end(m,won){
        m.done=true;
        api.finish(won,won?'Eight loads balanced. The harbor crane is steady.':'Three hard tilts. The crane crew called a stop.');
      }
      function place(m,choice){
        if(m.done)return;
        m.counter=choice;
        m.delta=Math.abs(m.target-choice.torque);
        if(m.delta<=2){
          m.balanced++;
          m.note=m.delta===0?'Perfect torque!':'Safe balance. Keep the boom steady.';
          api.addScore(1);
          api.beep(520+choice.torque*12);
          if(m.balanced>=8){end(m,true);return;}
        }else{
          m.tilts++;
          m.note='The boom lurched. Adjust the leverage next load.';
          api.beep(130);
          if(m.tilts>=3){end(m,false);return;}
        }
        newLoad(m);
      }
      return{
        init(){
          const m=api.state;
          m.round=0;m.balanced=0;m.tilts=0;m.done=false;m.counter=null;m.delta=0;
          m.note='Match the load torque with a counterweight.';
          api.controls([]);
          newLoad(m);
        },
        tap(x,y){
          const m=api.state;
          if(m.done||x<36||x>=324||y<320||y>=425)return;
          const col=Math.floor((x-36)/72),row=Math.floor((y-320)/35);
          if(col<0||col>=3||row<0||row>=4)return;
          const choice=choices.find(c=>c.mass===row+1&&c.distance===col+1);
          if(choice)place(m,choice);
        },
        draw(){
          const m=api.state;
          base('#1b2530');R(0,0,360,450,'#1b2530');
          T('POCKET COUNTERWEIGHT',180,36,18,'#f2d697');
          T('BALANCED '+m.balanced+' / 8',100,72,12,'#a9e5d6');
          T('TILTS '+m.tilts+' / 3',263,72,12,'#ff9e8d');
          R(34,94,292,186,'#263946',14);
          T('LOAD '+m.mass+' × '+m.distance+' = '+m.target,180,122,17,'#f2d697');
          R(44,220,272,8,'#a7bac0',4);O(180,234,16,'#eccb85');O(180,234,6,'#fff3cf');
          const lx=180+m.side*75*m.distance;
          O(lx,206,17,'#f08c79');T(''+m.mass,lx,211,12,'#fff5e6');
          if(m.counter){const cx=180-m.side*75*m.counter.distance;O(cx,206,17,'#8fcac3');T(''+m.counter.mass,cx,211,12,'#10232b');}
          T('PICK MASS × POSITION',180,301,11,'#b9d5d4');
          for(const c of choices){
            const col=c.distance-1,row=c.mass-1,x=36+col*72,y=320+row*35;
            R(x+2,y+2,68,31,'#344b57',6);
            T(c.mass+' × '+c.distance,x+36,y+15,10,'#e7f0e8');
            T('='+c.torque,x+36,y+27,8,'#9fc4c3');
          }
          T(m.note,180,444,10,m.tilts?'#ffb19d':'#dce7dd');
          if(m.done){
            R(36,153,288,116,'#111a21',14);
            T(m.balanced>=8?'CRANE STABLE':'SHIFT STOPPED',180,198,19,m.balanced>=8?'#b8f0dc':'#ffad9a');
            T(m.balanced+' loads · '+m.tilts+' tilts',180,234,13,'#e9e0d2');
            T('Torque log complete',180,256,10,'#a4c3c2');
          }
        }
      };
    }
  );
})();