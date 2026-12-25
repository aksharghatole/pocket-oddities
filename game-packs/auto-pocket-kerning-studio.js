/* Pocket Kerning Studio — tune letter spacing for balanced wordmarks. */
(() => {
'use strict';
window.PocketOddities.register(['Pocket Kerning Studio','puzzle','🔤','Tune the spacing between letter pairs to restore three carefully typeset wordmarks.','Use − and + to adjust the gap. Match the target shown for each pair, then tap CHECK. Three wordmarks, three chances, and a 90-second studio shift.'],api=>{
const {base,R,T,L}=api.art,U=api.colors;
const rounds=[{word:'AV',target:-2,hint:'The diagonal A and V need a tighter fit.'},{word:'To',target:2,hint:'The overhanging T needs a little more room.'},{word:'LY',target:-1,hint:'Bring the angled strokes closer together.'}];
function controls(){api.controls([['− TIGHTER','minus',false],['+ LOOSER','plus',false],['CHECK PAIR','check',true]]);}
return {
init(){Object.assign(api.state,{round:0,gap:0,mistakes:0,note:'Find the optical balance.',locked:false,t:90});controls();},
action(name){const s=api.state;if(s.ended||s.locked)return;if(name==='minus')s.gap=Math.max(-5,s.gap-1);if(name==='plus')s.gap=Math.min(5,s.gap+1);if(name!=='check')return;const item=rounds[s.round];if(s.gap===item.target){api.addScore(20);api.beep(640);if(s.round===rounds.length-1){api.finish(true,'Three wordmarks balanced. The type studio is saved!');return;}s.round++;s.gap=0;s.note='Excellent. Next pair.';return;}s.mistakes++;s.note=s.gap<item.target?'Too tight — open the spacing.':'Too loose — bring the letters closer.';api.beep(170);if(s.mistakes>=3)api.finish(false,'Three proofs rejected. Revisit the letter shapes and try again.');},
tap(x,y){if(api.state.ended)return;if(y>=325&&y<=400){if(x<125)this.action('minus');else if(x>235)this.action('plus');else this.action('check');}},
draw(){const s=api.state,item=rounds[s.round];base('#1b2037');T('POCKET KERNING STUDIO',180,34,18,U.yellow);T('WORDMARK '+(s.round+1)+' / 3',180,65,12,U.mint);R(25,91,310,190,'#293451',15);T('LIVE PROOF',180,116,11,U.muted);const offset=34+s.gap*5;T(item.word[0],180-offset,190,82,'#f6f2e8');T(item.word[1],180+offset,190,82,'#f6f2e8');L(180,143,180,245,'#70809f55',1);T('TARGET GAP  '+(item.target>0?'+':'')+item.target,180,258,14,U.mint);R(34,295,292,7,'#465271',4);R(180+s.gap*22-4,288,8,21,U.pink,4);T('CURRENT  '+(s.gap>0?'+':'')+s.gap,180,318,12,U.white);R(25,340,94,48,'#384968',10);T('− TIGHTER',72,364,12,U.white);R(133,340,94,48,'#384968',10);T('CHECK',180,364,13,U.yellow);R(241,340,94,48,'#384968',10);T('+ LOOSER',288,364,12,U.white);T(item.hint,180,414,12,U.muted);T('MISTAKES '+s.mistakes+'/3 · '+s.note,180,440,10,U.pink);}
};
});
})();