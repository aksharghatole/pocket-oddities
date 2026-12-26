/* Pocket Elevator Etiquette — deliver four strange passengers without missing their floors. */
(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Elevator Etiquette','strategy','🛗',
    'A very small elevator has four very particular passengers. Read each floor request, travel there, and open the doors at exactly the right stop.',
    'Use UP and DOWN to move one floor. Tap DOORS to pick up the waiting passenger, then carry them to their destination and tap DOORS again. Three wrong door stops end the shift.'
  ],api=>{
    const {base,R,O,S,L,T}=api.art;
    const rides=[{from:0,to:3},{from:3,to:1},{from:1,to:4},{from:4,to:2}];
    const labels=['LOBBY','GARDEN','LIBRARY','MOON DECK','ROOF'];
    function stop(s){
      if(s.ended)return;
      const ride=rides[s.ride],target=s.riding?ride.to:ride.from;
      if(s.floor!==target){
        s.misses++;s.message='The doors open to an empty floor. '+s.misses+'/3 mistakes.';
        api.beep(150);
        if(s.misses>=3)api.finish(false,'Three empty stops. The passengers took the stairs.');
        return;
      }
      if(!s.riding){
        s.riding=true;s.message='Passenger aboard. Take them to '+labels[ride.to]+'.';
        api.beep(500);return;
      }
      s.ride++;s.riding=false;api.addScore(25);api.beep(650+s.ride*35);
      if(s.ride===rides.length){api.finish(true,'Four passengers delivered. Nobody complained about the elevator music.');return;}
      s.message='Next request: '+labels[rides[s.ride].from]+' to '+labels[rides[s.ride].to]+'.';
    }
    return{
      init(){
        const s=api.state;Object.assign(s,{t:80,floor:0,ride:0,riding:false,misses:0,message:'First request: LOBBY to MOON DECK.'});
        api.controls([['UP','up',true],['DOWN','down',true],['DOORS','doors',true]]);
      },
      action(name){
        const s=api.state;if(s.ended)return;
        if(name==='up')s.floor=Math.min(4,s.floor+1);
        else if(name==='down')s.floor=Math.max(0,s.floor-1);
        else if(name==='doors')stop(s);
      },
      tap(x,y){
        if(y<180)return;
        if(x<120)this.action('down');
        else if(x>240)this.action('up');
        else this.action('doors');
      },
      timeout(){if(!api.state.ended)api.finish(false,'The shift ended with someone still waiting.');},
      draw(){
        const s=api.state,ride=rides[Math.min(s.ride,rides.length-1)],dest=s.riding?ride.to:ride.from;
        base('#17202b');T('POCKET ELEVATOR ETIQUETTE',180,31,17,'#f2e7cc');
        T('RIDER '+Math.min(s.ride+1,rides.length)+' / '+rides.length+'    EMPTY STOPS '+s.misses+'/3',180,62,10,'#bdc8cb');
        R(29,88,302,286,'#293640',16);
        for(let f=0;f<5;f++){
          const y=128+f*47;
          L(54,y,306,y,'#596772',2);
          T(labels[f],83,y+19,9,f===dest?'#f2cf7d':'#c4ced0');
          T(String(f),48,y+4,9,'#8b9aa0');
          if(f===dest)O(295,y,6,s.riding?'#79efc4':'#f589ac');
          if(f===s.floor){
            R(120,y-19,94,38,'#68777c',8);
            R(126,y-15,82,30,'#9cb0aa',5);
            O(144,y,7,s.riding?'#79efc4':'#f589ac');
            O(165,y,7,'#ffe18d');O(186,y,7,'#91baff');
          }
        }
        T(s.riding?'RIDING TO '+labels[ride.to]:'PICK UP AT '+labels[ride.from],180,402,11,'#e8d6a7');
        T(s.message,180,430,9,'#f3e8d1');
      }
    };
  });
})();
