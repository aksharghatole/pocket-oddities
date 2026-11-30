import {test,expect} from '@playwright/test';

test('Twin Tether docks both runners in all three Android touch mazes',async({page})=>{
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Twin Tether');
 await page.getByRole('button',{name:'Play Twin Tether'}).tap();
 await expect(page.locator('#game-title')).toHaveText('Twin Tether');
 const arena=page.locator('#arena'),box=await arena.boundingBox();expect(box).not.toBeNull();
 await page.evaluate(()=>{window.__tetherResult=null;window.addEventListener('oddities:game-finish',event=>{window.__tetherResult=event.detail},{once:true})});
 const centers={left:64,up:141,down:218,right:295};
 const move=async name=>arena.tap({position:{x:box.width*centers[name]/360,y:box.height*401/450}});
 const repeat=async(name,n)=>{for(let i=0;i<n;i++)await move(name);};
 for(let maze=0;maze<2;maze++){await repeat('right',4);await repeat('left',4);}
 await repeat('down',4);await repeat('right',4);await repeat('left',4);
 await page.waitForFunction(()=>window.__tetherResult?.won===true,null,{timeout:3000});
 expect(await page.evaluate(()=>window.__tetherResult)).toMatchObject({won:true,score:30});
 expect(errors).toEqual([]);
});
