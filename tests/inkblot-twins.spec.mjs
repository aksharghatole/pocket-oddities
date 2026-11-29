import {test,expect} from '@playwright/test';

test('Inkblot Twins mirrors five patterns with touch',async({page})=>{
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Inkblot Twins');
 await page.getByRole('button',{name:'Play Inkblot Twins'}).tap();
 await expect(page.locator('#game-title')).toHaveText('Inkblot Twins');
 const arena=page.locator('#arena'),box=await arena.boundingBox();
 const tapAt=(x,y)=>arena.tap({position:{x:x*box.width/360,y:y*box.height/450}});
 const patterns=[
  [[0,0],[1,1],[2,2]],
  [[1,0],[0,1],[2,1],[1,3]],
  [[2,0],[1,1],[0,2],[2,3]],
  [[0,0],[2,0],[1,2],[2,3]],
  [[1,0],[2,1],[0,2],[1,3],[2,3]]
 ];
 const xs=[225,267,309],ys=[145,201,257,313];
 await tapAt(225,313); // one deliberate mismatch clears the board and records a smudge
 for(const pattern of patterns){
   for(const [col,row] of pattern)await tapAt(xs[2-col],ys[row]);
 }
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');
 await expect(page.locator('#overlay-message')).toContainText('Five blots');
 expect(errors).toEqual([]);
});
