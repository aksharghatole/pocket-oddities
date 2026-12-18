import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
function boot(){
  let factory,result;
  vm.runInNewContext(readFileSync(new URL('../game-packs/auto-pocket-syndrome-station.js',import.meta.url),'utf8'),{window:{PocketOddities:{register(_,f){factory=f;}}}});
  const state={score:0,ended:false};
  const game=factory({state,art:{base(){},R(){},T(){}},beep(){},addScore(n){state.score+=n;},finish(w){result=w;state.ended=true;}});
  game.init();return {game,state,result:()=>result,pick:n=>game.tap(60+n%4*80,289+Math.floor(n/4)*78)};
}
test('repairs every packet',()=>{
  const r=boot();
  // Independent parity checks for the displayed packets.
  const packets=['1110011','1001010','0111110','0000000'];
  for(const bits of packets){
    let bad=0;for(let c=0;c<3;c++){let p=0;for(let i=1;i<=7;i++)if(i&(1<<c))p^=Number(bits[i-1]);if(p)bad+=1<<c;}
    r.game.draw();r.pick(bad);
  }
  expect(r.result()).toBe(true);expect(r.state.score).toBe(60);
});
test('rejects incorrect repairs',()=>{
  const r=boot();r.game.tap(0,0);expect(r.state.errors).toBe(0);
  for(let i=0;i<3;i++)r.pick(7);expect(r.result()).toBe(false);
});
test('Android touch repairs a packet and returns home',async({page})=>{
  await page.goto('/');await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Syndrome Station');
  await page.getByRole('button',{name:'Play Pocket Syndrome Station',exact:true}).tap();
  const canvas=page.locator('#arena'),b=await canvas.boundingBox();
  await canvas.tap({position:{x:b.width*140/360,y:b.height*289/450}});
  await expect(page.locator('#score')).toHaveText('15');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
