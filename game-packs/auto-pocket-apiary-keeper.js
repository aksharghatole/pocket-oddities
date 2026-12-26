/* Pocket Apiary Keeper — balance a small colony's worker roles across three hive conditions. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Apiary Keeper','strategy','🐝','Keep a changing bee colony healthy by assigning eight workers to nursing, foraging, fanning and guard duty.','Read the hive inspection card, assign exactly eight worker bees across four roles, then inspect the hive. Use UNDO or CLEAR to adjust your plan. Three failed inspections end the shift.'],
    api => {
      const {base,R,O,T,L}=api.art,U=api.colors;
      const roles=[
        {key:'nurse',label:'NURSE',icon:'🐝',color:'#f4c45d'},
        {key:'forager',label:'FORAGER',icon:'🌼',color:'#72c6a2'},
        {key:'fanner',label:'FANNER',icon:'💨',color:'#79b8ed'},
        {key:'guard',label:'GUARD',icon:'🛡',color:'#d99acb'}
      ];
      const hives=[
        {name:'SPRING BLOOM',target:[3,3,1,1],clue:'Heavy brood · rich nectar flow · mild afternoon'},
        {name:'HEATWAVE',target:[2,2,3,1],clue:'Small brood · scarce flowers · hot, still air'},
        {name:'MITES WATCH',target:[3,2,1,2],clue:'Brood recovery · steady forage · guarded entrance'}
      ];
      function reset(s){
        Object.assign(s,{round:0,alloc:[0,0,0,0],history:[],errors:0,elapsed:0,remaining:120,t:120,ended:false,note:'Assign eight workers, then inspect the hive.'});
      }
      function total(s){return s.alloc.reduce((a,b)=>a+b,0);}
      function finish(won,message){if(!api.state.ended)api.finish(won,message);}
      function act(name){
        const s=api.state;if(s.ended)return;
        if(name==='restart'){reset(s);return;}
        if(name==='clear'){s.alloc=[0,0,0,0];s.history=[];s.note='All assignments cleared.';return;}
        if(name==='undo'){const last=s.history.pop();if(last!==undefined){s.alloc[last]--;s.note=roles[last].label+' worker returned to the pool.';}return;}
        if(name==='inspect'){
          if(total(s)!==8){s.note='Assign all eight workers before inspection.';return;}
          const target=hives[s.round].target;
          if(s.alloc.every((value,index)=>value===target[index])){
            api.addScore(20);api.beep(650+s.round*90);s.round++;
            if(s.round===hives.length){finish(true,'All three colonies are balanced. The apiary is thriving!');return;}
            s.alloc=[0,0,0,0];s.history=[];s.note='Hive healthy. Move to the next inspection card.';return;
          }
          s.errors++;api.beep(160);s.alloc=[0,0,0,0];s.history=[];
          s.note='The colony is out of balance. Reassign the eight workers.';
          if(s.errors>=3)finish(false,'Three failed inspections. The apiary supervisor has ended the shift.');
          return;
        }
        const index=roles.findIndex(role=>role.key===name);
        if(index<0)return;
        if(total(s)>=8){s.note='All eight workers are assigned. Inspect, undo or clear.';return;}
        s.alloc[index]++;s.history.push(index);s.note=roles[index].label+' team: '+s.alloc[index]+' worker(s).';
        api.beep(360+index*55);
      }
      return {
        init(){reset(api.state);api.controls([
          ['NURSE +','nurse',true],['FORAGER +','forager',true],['FANNER +','fanner',true],['GUARD +','guard',true],
          ['UNDO','undo'],['CLEAR','clear'],['INSPECT HIVE','inspect',true],['RESTART','restart']
        ]);},
        action:act,
        tap(x,y){
          if(y>=180&&y<330){const index=Math.floor((x-22)/79);if(index>=0&&index<4)act(roles[index].key);}
          else if(y>=390)act('inspect');
        },
        update(dt){
          const s=api.state;if(s.ended)return;
          const step=Math.max(0,Number(dt)||0);s.elapsed+=step;s.remaining=Math.max(0,120-s.elapsed);
          if(s.remaining<=0)finish(false,'The inspection window expired before the colonies were balanced.');
        },
        timeout(){finish(false,'The inspection window expired before the colonies were balanced.');},
        draw(){
          const s=api.state,hive=hives[Math.min(s.round,2)],used=total(s),left=8-used;
          base('#172b2b');R(0,0,360,450,'#172b2b');
          T('POCKET APIARY',180,30,22,U.yellow);
          T('HIVE '+Math.min(s.round+1,3)+' / 3  ·  ERRORS '+s.errors+'/3',180,56,11,U.mint);
          R(18,75,324,82,'#294747',12);
          T(hive.name,180,99,15,U.white);
          T(hive.clue,180,125,10,U.mint);
          T('WORKER ASSIGNMENTS',180,181,11,U.yellow);
          roles.forEach((role,index)=>{
            const x=18+index*82;
            R(x,196,76,108,'#315454',9);
            O(x+38,222,14,role.color);
            T(role.icon,x+38,227,13,'#243b38');
            T(role.label,x+38,253,9,U.white);
            T(String(s.alloc[index])+' / '+hive.target[index],x+38,282,14,U.yellow);
          });
          R(24,321,312,24,'#294747',7);
          R(27,324,Math.max(0,306*used/8),18,U.mint,5);
          T(used+'/8 WORKERS · '+left+' AVAILABLE',180,363,12,U.white);
          T('TIME '+Math.ceil(s.remaining)+'s  ·  SCORE '+s.score,180,390,11,U.yellow);
          T(s.note,180,428,10,U.muted);
          L(25,405,335,405,'#456565',1);
        }
      };
    }
  );
})();
