import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-noodle-puller.js',import.meta.url),'utf8');
function create(){
  let metadata,factory;const window={PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0,ended:false},api={state,art:{base(){},R(){},O(){},L(){},T(){}},colors:{yellow:'#ff0',mint:'#0f0',white:'#fff'},controls(){},addScore:n=>state.score+=n,beep(){},finish:(won,message)=>{state.ended=true;api.result={won,message};}};
  const game=factory(api);game.init();return{metadata,state,api,game};
}
test('registers three distinct noodle orders',()=>{const r=create();expect(r.metadata[0]).toBe('Pocket Noodle Puller');expect(r.state.order).toBe(0);expect(r.state.t).toBe(105);});
test('precise drags complete all three orders',()=>{const r=create();for(const length of [166,198,142]){r.game.down(70,224);r.game.move(70+length,224);r.game.up();}expect(r.api.result.won).toBe(true);expect(r.state.score).toBe(300);});
test('short pull spoils a batch but allows recovery',()=>{const r=create();r.game.down(70,224);r.game.move(170,224);r.game.up();expect(r.state.misses).toBe(1);expect(r.state.order).toBe(0);});
test('overstretch snaps the dough',()=>{const r=create();r.game.down(70,224);r.game.move(270,224);r.game.up();expect(r.state.misses).toBe(1);expect(r.state.note).toContain('SNAP');});
test('three spoiled batches end the shift',()=>{const r=create();for(let i=0;i<3;i++){r.game.down(70,224);r.game.move(170,224);r.game.up();}expect(r.api.result.won).toBe(false);});
test('reset action clears an active stretch',()=>{const r=create();r.game.down(70,224);r.game.move(150,224);r.game.action('reset');expect(r.state.length).toBe(0);expect(r.state.dragging).toBe(false);});
test('timer ends the shift',()=>{const r=create();r.game.update(105);expect(r.api.result.won).toBe(false);});
test('Android compact browser can drag the dough',async({page})=>{
  await page.setViewportSize({width:320,height:680});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Noodle Puller');
  await page.getByRole('button',{name:'Play Pocket Noodle Puller',exact:true}).tap();
  const canvas=page.locator('canvas').last();const box=await canvas.boundingBox();expect(box).not.toBeNull();
  const scaleX=box.width/360,scaleY=box.height/450;
  const point=(x,y)=>({x:box.x+x*scaleX,y:box.y+y*scaleY});
  const start=point(70,224),end=point(236,224);
  await page.mouse.move(start.x,start.y);await page.mouse.down();await page.mouse.move(end.x,end.y,{steps:8});await page.mouse.up();
  await expect(page.locator('#game-title')).toHaveText('Pocket Noodle Puller');
});
