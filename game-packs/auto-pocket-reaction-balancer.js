/* Pocket Reaction Balancer — conserve every atom with the smallest whole-number coefficients. */
(() => {
  'use strict';
  const reactions = [
    {name:'WATER FORMATION',species:['H₂','O₂','H₂O'],atoms:[{H:2},{O:2},{H:2,O:1}],target:[2,1,2],hint:'Hydrogen combines with oxygen to make water.'},
    {name:'AMMONIA SYNTHESIS',species:['N₂','H₂','NH₃'],atoms:[{N:2},{H:2},{N:1,H:3}],target:[1,3,2],hint:'Nitrogen and hydrogen form ammonia.'},
    {name:'IRON OXIDE',species:['Fe','O₂','Fe₂O₃'],atoms:[{Fe:1},{O:2},{Fe:2,O:3}],target:[4,3,2],hint:'Iron reacts with oxygen to form iron oxide.'}
  ];
  const gcd=(a,b)=>b?gcd(b,a%b):a;
  function counts(r,c){
    const left={},right={};
    for(const [el,n] of Object.entries(r.atoms[0]))left[el]=(left[el]||0)+n*c[0];
    for(const [el,n] of Object.entries(r.atoms[1]))left[el]=(left[el]||0)+n*c[1];
    for(const [el,n] of Object.entries(r.atoms[2]))right[el]=(right[el]||0)+n*c[2];
    return {left,right};
  }
  function isBalanced(r,c){
    const {left,right}=counts(r,c);
    return Object.keys({...left,...right}).every(el=>(left[el]||0)===(right[el]||0));
  }
  window.PocketOddities.register(
    ['Pocket Reaction Balancer','puzzle','⚗️','Balance three chemical reactions by conserving every atom with the smallest whole-number coefficients.','Use the − and + touch targets to set each coefficient from 1 to 4. Compare the atom totals on both sides, then tap CHECK EQUATION. Every element must balance and the coefficients must be in the smallest whole-number ratio. Complete all three reactions for 60 points. Three incorrect checks end the lab.'],
    api => {
      const {base,R,T,panel}=api.art;
      function reset(s){
        Object.assign(s,{stage:0,coeff:[1,1,1],mistakes:0,score:0,elapsed:0,remaining:120,ended:false,
          note:'Set coefficients so every atom appears equally on both sides.'});
        api.controls([['CHECK EQUATION','check',true],['RESTART','restart',true]]);
      }
      function finish(won,message){if(!api.state.ended)api.finish(won,message);}
      function action(name){
        const s=api.state;
        if(name==='restart'){reset(s);return;}
        if(s.ended)return;
        if(name==='check'){
          const r=reactions[s.stage],balanced=isBalanced(r,s.coeff),simple=gcd(gcd(s.coeff[0],s.coeff[1]),s.coeff[2])===1;
          if(balanced&&simple){
            api.addScore(20);api.beep(620+s.stage*80);s.stage++;
            if(s.stage===reactions.length){finish(true,'All three reactions balanced. Every atom is accounted for!');return;}
            s.coeff=[1,1,1];s.note=reactions[s.stage].hint;
          }else{
            s.mistakes++;api.beep(170);
            s.note=balanced?'The atoms balance, but reduce the coefficients to the smallest whole-number ratio.':'Atom totals do not match. Compare each element on both sides.';
            if(s.mistakes>=3)finish(false,'Three incorrect checks. The reaction lab is closed. Review the atom totals and try again.');
          }
          return;
        }
        const match=name.match(/^(inc|dec)([0-2])$/);
        if(match){
          const i=Number(match[2]),delta=match[1]==='inc'?1:-1;
          s.coeff[i]=Math.max(1,Math.min(4,s.coeff[i]+delta));
          s.note=reactions[s.stage].species[i]+' coefficient: '+s.coeff[i]+'.';
        }
      }
      function update(dt){
        const s=api.state;if(s.ended)return;
        s.elapsed+=Math.max(0,Math.min(.25,Number(dt)||0));s.remaining=Math.max(0,120-s.elapsed);
        if(s.remaining<=0)finish(false,'The lab timer expired before all reactions were balanced.');
      }
      function tap(x,y){
        if(y>=400){action('restart');return;}
        const s=api.state;if(s.ended)return;
        if(y>=330&&y<=395){action('check');return;}
        if(y>=225&&y<=300){
          const i=Math.min(2,Math.floor(x/120)),plus=(x%120)>=60;
          action((plus?'inc':'dec')+i);
        }
      }
      function draw(){
        const s=api.state,r=reactions[Math.min(s.stage,reactions.length-1)],c=s.coeff;
        const atom=counts(r,c),elements=[...new Set([...Object.keys(atom.left),...Object.keys(atom.right)])];
        base('#172536');R(0,0,360,450,'#172536');
        T('REACTION BALANCER',180,27,19,'#f0f5ff');
        T('REACTION '+Math.min(s.stage+1,3)+' / 3  ·  ERRORS '+s.mistakes+'/3',180,51,10,'#b6cce0');
        T('SCORE '+s.score+'     '+Math.ceil(s.remaining)+'s',180,70,10,'#f2d69b');
        panel(18,84,324,66,'#263d53');
        T(r.name,180,106,13,'#f2d69b');
        T(r.hint,180,130,9,'#d1e1ee');
        T('ADJUST EACH COEFFICIENT',180,168,11,'#9bc9ef');
        for(let i=0;i<3;i++){
          const x=14+i*112;
          R(x,181,104,128,'#29445b',9);
          T(r.species[i],x+52,204,18,'#f4f7fb');
          T(String(c[i]),x+52,230,23,'#f2d69b');
          R(x+7,240,42,39,'#704b4b',7);T('−',x+28,266,21,'#ffffff');
          R(x+55,240,42,39,'#356b61',7);T('+',x+76,266,21,'#ffffff');
          T(i===2?'PRODUCT':'REACTANT',x+52,297,8,'#b9ccdc');
        }
        R(18,318,324,49,'#21394f',8);
        T('ATOM TOTALS',180,332,9,'#9bc9ef');
        T('LEFT  '+elements.map(el=>el+' '+(atom.left[el]||0)).join(' · '),180,347,10,'#b7e2c9');
        T('RIGHT '+elements.map(el=>el+' '+(atom.right[el]||0)).join(' · '),180,360,10,'#f2c2a9');
        R(52,376,256,30,'#356b61',8);T('CHECK EQUATION',180,396,12,'#ffffff');
        T(s.note,180,432,8,s.mistakes?'#ffb7a8':'#c7d9e9');
        T('Tap − / + to change a coefficient',180,447,7,'#91a9bf');
      }
      return {init(){reset(api.state);},action,tap,update,draw,timeout(){finish(false,'The lab timer expired before all reactions were balanced.');}};
    }
  );
})();
