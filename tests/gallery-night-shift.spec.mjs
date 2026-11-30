import {test,expect} from '@playwright/test';

test('Gallery Night Shift restores every painting with Android touch',async({page})=>{
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Gallery Night Shift');
 await page.getByRole('button',{name:'Play Gallery Night Shift'}).tap();
 await expect(page.locator('#game-title')).toHaveText('Gallery Night Shift');
 const arena=page.locator('#arena'),box=await arena.boundingBox();expect(box).not.toBeNull();
 await page.evaluate(()=>{window.__galleryResult=null;window.addEventListener('oddities:game-finish',event=>{window.__galleryResult=event.detail},{once:true})});
 const layouts=[
  {cols:3,spots:[0,2,3,5],order:[2,0,3,1]},
  {cols:4,spots:[0,3,4,6,1,5],order:[4,1,5,0,3,2]},
  {cols:4,spots:[0,2,5,7,8,10,3,11],order:[7,2,5,0,6,3,1,4]}
 ];
 const tap=async(x,y)=>arena.tap({position:{x:box.width*x/360,y:box.height*y/450}});
 for(const layout of layouts){
  await tap(180,433);
  for(let slot=0;slot<layout.order.length;slot++){
   const token=layout.order[slot],col=slot%4,row=Math.floor(slot/4);
   await tap(67+74*col,343+52*row);
   const cell=layout.spots[token],cx=cell%layout.cols,cy=Math.floor(cell/layout.cols);
   await tap(73+72*cx,142+58*cy);
  }
 }
 await page.waitForFunction(()=>window.__galleryResult?.won===true,null,{timeout:3000});
 expect(await page.evaluate(()=>window.__galleryResult)).toMatchObject({won:true,score:105});
 expect(errors).toEqual([]);
});
