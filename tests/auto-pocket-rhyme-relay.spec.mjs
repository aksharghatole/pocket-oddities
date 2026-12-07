import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';import vm from 'node:vm';
const src=readFileSync(new URL('../game-packs/auto-pocket-rhyme-relay.js',import.meta.url),'utf8');
function start(){let factory,meta;const window={PocketOddities:{register:(m,f)=>{meta=m;factory=f;}}};vm.runInNewContext(src,{window},{timeout:1000});const state={score:0,ended:false},api={state,art:{base(){},R(){},O(){},L(){},T(){}},addScore(n=1){state.score+=n;},finish(won,message){state.ended=true;api.result={won,message};},beep(){}};const game=factory(api);game.init();return{state,game,api,meta};}
test('Rhyme Relay advances on rhymes, scores each pass, and finishes five rounds',()=>{const g=start();expect(g.meta[0]).toBe('Pocket Rhyme Relay');for(let i=0;i<5;i++)g.game.tap(75,280);expect(g.api.result.won).toBe(true);expect(g.state.score).toBe(75);});
test('Rhyme Relay ends after three wrong word taps',()=>{const g=start();for(let i=0;i<3;i++)g.game.tap(75,280);expect(g.api.result.won).toBe(false);});
test('Rhyme Relay draws tappable cards on the Android-sized canvas',()=>{const g=start();let cards=0;g.api.art.R=(x,y)=>{if(x===30&&y===246)cards++;};g.game.draw();expect(cards).toBe(1);});
