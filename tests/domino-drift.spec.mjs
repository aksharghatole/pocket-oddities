import {test,expect} from '@playwright/test';

test('Domino Drift connects all three pip chains with touch controls',async({page})=>{
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Domino Drift');
 await page.getByRole('button',{name:'Play Domino Drift'}).tap();
 await expect(page.locator('#game-title')).toHaveText('Domino Drift');
 const arena=page.locator('#arena'),box=await arena.boundingBox();expect(box).not.toBeNull();
 await page.evaluate(()=>{window.__dominoResult=null;window.addEventListener('oddities:game-finish',event=>{window.__dominoResult=event.detail},{once:true})});
 const slots=[56,118,180,242,304];
 const select=async i=>arena.tap({position:{x:box.width*slots[i]/360,y:box.height*296/450}});
 const flip=async()=>arena.tap({position:{x:box.width*105/360,y:box.height*393/450}});
 const place=async()=>arena.tap({position:{x:box.width*255/360,y:box.height*393/450}});
 const chains=[[1,3,0,2,4],[2,4,0,3,1],[1,4,3,0,2]];
 for(let round=0;round<chains.length;round++){
  for(let n=0;n<chains[round].length;n++){
   await select(chains[round][n]);
   if((round===2&&n===4))await flip();
   await place();
  }
 }
 await page.waitForFunction(()=>window.__dominoResult?.won===true,null,{timeout:3000});
 expect(await page.evaluate(()=>window.__dominoResult)).toMatchObject({won:true,score:30});
 expect(errors).toEqual([]);
});
