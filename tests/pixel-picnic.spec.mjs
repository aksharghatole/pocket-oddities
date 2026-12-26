import {test,expect} from '@playwright/test';

test('Pixel Picnic solves all three clue pictures by Android touch',async({page})=>{
 test.setTimeout(45_000);
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pixel Picnic');
 await page.getByRole('button',{name:'Play Pixel Picnic'}).tap();
 await expect(page.locator('#game-title')).toHaveText('Pixel Picnic');
 const arena=page.locator('#arena'),box=await arena.boundingBox();expect(box).not.toBeNull();
 const pictures=[
  ['01110','11111','11111','01110','00100'],
  ['00100','01110','11111','00100','00100'],
  ['00100','01110','00100','11111','10101']
 ];
 for(const rows of pictures)for(let row=0;row<5;row++)for(let col=0;col<5;col++){
  const target=rows[row][col]==='1'?1:0;
  await arena.tap({position:{
   x:box.width*(100+48*col)/360,
   y:box.height*(148+48*row)/450
  }});
  if(target===0)await arena.tap({position:{
   x:box.width*(100+48*col)/360,
   y:box.height*(148+48*row)/450
  }});
 }
 await expect(page.locator('#overlay-title')).toHaveText('You did it!',{timeout:5000});
 await expect(page.locator('#overlay-message')).toContainText('Three little pictures');
 await expect(page.locator('#score')).toHaveText('60');
 expect(errors).toEqual([]);
});
