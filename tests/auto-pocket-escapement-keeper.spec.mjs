import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const src=readFileSync(new URL('../game-packs/auto-pocket-escapement-keeper.js',import.meta.url),'utf8');
function start(){let factory,metadata;const window={PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}};vm.runInNewContext(src,{window},{timeout:1000});const state={score:0,ended:false};const api={state,art:{base(){},R(){},O(){},T(){},L(){}},addScore(n=1){state.score+=n;},finish(won,message){if(state.ended)return;state.ended=true;api.result={won,message};},beep(){},controls(items){api.controlItems=items;}};const game=factory(api);game.init();return{game,state,api,metadata};}
test('Escapement Keeper registers and begins with the left pallet',()=>{const g=start();expect(g.metadata[0]).toBe('Pocket Escapement Keeper');expect(g.state.expected).toBe('LEFT');expect(g.state.gear).toBe(1);expect(g.api.controlItems).toHaveLength(2);});
test('eighteen correctly alternating catches complete all three gears',()=>{const g=start();for(let i=0;i<18;i++){g.game.update(.56);g.game.action(g.state.expected.toLowerCase());}expect(g.api.result.won).toBe(true);expect(g.state.hits).toBe(18);expect(g.state.score).toBe(90);});
test('three wrong-pallet strikes stop the clock',()=>{const g=start();for(let i=0;i<3;i++){g.game.update(.56);g.game.action('right');}expect(g.api.result.won).toBe(false);expect(g.state.misses).toBe(3);});
test('missed teeth accumulate when a full wheel revolution passes',()=>{const g=start();g.game.update(1.8);expect(g.state.misses).toBe(1);expect(g.state.ended).toBe(false);});
test('timeout ends the clock safely',()=>{const g=start();g.game.timeout();expect(g.api.result.won).toBe(false);expect(g.state.ended).toBe(true);});
test('Escapement Keeper accepts alternating compact Android touchscreen strikes',async({page})=>{
 await page.setViewportSize({width:320,height:680});await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Escapement Keeper');
 await page.getByRole('button',{name:'Play Pocket Escapement Keeper',exact:true}).tap();
 for(let i=0;i<18;i++){await page.waitForTimeout(420);await page.getByRole('button',{name:i%2===0?'LEFT PALLET':'RIGHT PALLET'}).tap();}
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');await expect(page.locator('#score')).toHaveText('90');
});
