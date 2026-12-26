import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-pressure-puncture.js',import.meta.url),'utf8');
function make(){let factory,meta;const window={PocketOddities:{register:(m,f)=>{meta=m;factory=f;}}};vm.runInNewContext(source,{window},{timeout:1000});
 const state={score:0,ended:false};const api={state,art:{base(){},R(){},O(){},L(){},T(){}},controls(v){api.buttons=v;},addScore(n=1){state.score+=n;},finish(won,message){state.ended=true;api.result={won,message};},beep(){}};
 const game=factory(api);game.init();return{api,state,game,meta};}
test('Pressure Puncture registers a tap-first control and only rewards safe-band vents',()=>{const g=make();expect(g.meta[0]).toBe('Pocket Pressure Puncture');expect(g.api.buttons[0][1]).toBe('vent');g.state.pressure=20;g.game.action('vent');expect(g.state.misses).toBe(1);expect(g.state.round).toBe(0);g.state.pressure=50;g.game.tap(180,250);expect(g.state.round).toBe(1);expect(g.state.score).toBe(20);});
test('Pressure Puncture completes four distinct pressure bands and ends on three mistakes',()=>{const win=make();for(const p of [50,63,45,70]){win.state.pressure=p;win.game.action('vent');}expect(win.api.result.won).toBe(true);expect(win.state.score).toBe(80);
 const loss=make();for(let i=0;i<3;i++){loss.state.pressure=10;loss.game.action('vent');}expect(loss.api.result.won).toBe(false);});
