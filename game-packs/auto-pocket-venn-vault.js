(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Venn Vault','puzzle','⭕',
    'Find the symbols shared by two collections.',
    'Each vault has two lists of numbered tokens. Tap the number of tokens appearing in both lists. Open four vaults before three mistakes.'
  ],api=>{
    const vaults=[
      {a:[1,2,3],b:[3,4,5],choices:[1,2,3]},
      {a:[2,4,6,8],b:[1,2,6,9],choices:[3,2,1]},
      {a:[1,3,5,7,9],b:[1,2,3,5,8],choices:[2,4,3]},
      {a:[2,3,5,7,11],b:[2,3,5,7,13],choices:[4,3,5]}
    ];
    const {base,R,T,S}=api.art;
    function shared(v){return v.a.filter(n=>v.b.includes(n)).length;}
    return {
      init(){Object.assign(api.state,{vault:0,errors:0,note:'Count tokens in both lists.'});},
      tap(x,y){
        const s=api.state;
        if(s.ended||x<20||x>=340||y<306||y>=380)return;
        const v=vaults[s.vault],n=v.choices[Math.floor((x-20)/(320/3))];
        if(n!==shared(v)){
          s.errors++;s.note='Check which numbers appear twice.';api.beep(180);
          if(s.errors>=3)api.finish(false,'The vault is locked.');
          return;
        }
        api.addScore(15);api.beep(620);
        if(s.vault===vaults.length-1){api.finish(true,'All four vaults opened!');return;}
        s.vault++;s.note='Next vault ready.';
      },
      draw(){
        const s=api.state,v=vaults[s.vault];
        base('#243048');
        T('POCKET VENN VAULT',180,30,18,'#ffe0a1');
        T('VAULT '+(s.vault+1)+'/4 · ERRORS '+s.errors+'/3',180,57,12,'#d8e0f1');
        [v.a,v.b].forEach((list,i)=>{
          const x=20+i*165;
          R(x,95,155,145,'#40516b',12);
          T(i?'COLLECTION B':'COLLECTION A',x+77.5,116,12,'#ffe0a1');
          list.forEach((n,j)=>{
            const cx=x+30+(j%3)*47,cy=151+Math.floor(j/3)*49;
            S(cx,cy,18,'#a2e8db',2);T(String(n),cx,cy+1,17,'#ffffff');
          });
        });
        T('HOW MANY IN BOTH?',180,278,17,'#ffe0a1');
        v.choices.forEach((n,i)=>{
          const x=20+i*320/3;
          R(x+3,308,320/3-6,69,'#40516b',10);T(String(n),x+160/3,343,24,'#ffffff');
        });
        T(s.note,180,418,12,'#d8e0f1');
      }
    };
  });
})();
