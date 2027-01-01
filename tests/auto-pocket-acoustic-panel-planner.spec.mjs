import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-acoustic-panel-planner.js',import.meta.url),'utf8');
function setup(){
  let factory,metadata;
  const window={PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0,ended:false},outcome={value:null};
  const api={state,art:{base(){},R(){},O(){},T(){},L(){}},helpers:{clamp:(v,a,b)=>Math.max(a,Math.min(b,v))},
    controls(){},addScore(n=1){state.score+=n;},finish(won,message){state.ended=true;outcome.value={won,message};},beep(){}};
  return {game:factory(api),state,outcome,metadata};
}
test('registers and completes the three-room acoustic plan',()=>{
  const g=setup();g.game.init();expect(g.metadata[0]).toBe('Pocket Acoustic Panel Planner');
  const rooms=[['foam','fabric'],['fabric','diffuser'],['diffuser','curtain']];
  for(const [l,r] of rooms){g.game.action('wall-left');g.game.action('material-'+l);g.game.action('wall-right');g.game.action('material-'+r);g.game.action('test');}
  expect(g.outcome.value?.won).toBe(true);expect(g.state.score).toBe(60);
});
test('320px Android touchscreen can finish all three rooms with real taps',async({page})=>{
  await page.setViewportSize({width:360,height:740});await page.goto('/');
  await page.getByRole('button',{name:'Play Pocket Acoustic Panel Planner',exact:true}).tap();
  const c=page.locator('#game-controls .control-btn');await expect(c).toHaveCount(8);
  const tap=async(i)=>c.nth(i).tap();
  const room=async(left,right)=>{
    await tap(0);await tap(left);await tap(1);await tap(right);await tap(6);
  };
  await room(2,3);await room(3,4);await room(4,5);
  await expect(page.getByText(/Three balanced rooms/i)).toBeVisible();
});
