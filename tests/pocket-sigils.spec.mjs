import {test,expect} from '@playwright/test';

const pictures=[
 ['00100','01110','11111','01110','00100'],
 ['11111','10001','10101','10001','11111'],
 ['01010','11111','01110','00100','00100']
];

async function launch(page){
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Sigils');
 await page.getByRole('button',{name:'Play Pocket Sigils'}).tap();
 await expect(page.locator('#game-title')).toHaveText('Pocket Sigils');
 return errors;
}
async function fillPicture(page,rows){
 const canvas=page.locator('#arena');
 await canvas.scrollIntoViewIfNeeded();
 const box=await canvas.boundingBox();
 expect(box).not.toBeNull();
 for(let r=0;r<5;r++)for(let c=0;c<5;c++)if(rows[r][c]==='1'){
  const x=95+c*42+19,y=150+r*42+19;
  await page.touchscreen.tap(box.x+box.width*x/360,box.y+box.height*y/450);
  await page.waitForTimeout(35);
 }
 await page.getByRole('button',{name:'CHECK SIGIL'}).tap();
}

test('Pocket Sigils solves all three clue grids with Android touch',async({page})=>{
 test.setTimeout(30000);
 const errors=await launch(page);
 for(const picture of pictures)await fillPicture(page,picture);
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');
 await expect(page.locator('#overlay-message')).toContainText('All three sigils');
 expect(errors).toEqual([]);
});

test('Pocket Sigils allows undo and ends after three incorrect checks',async({page})=>{
 test.setTimeout(20000);
 await launch(page);
 await page.getByRole('button',{name:'X'}).tap();
 const canvas=page.locator('#arena');
 await canvas.scrollIntoViewIfNeeded();
 const box=await canvas.boundingBox();
 expect(box).not.toBeNull();
 const x=box.x+box.width*(95+19)/360,y=box.y+box.height*(150+19)/450;
 await page.touchscreen.tap(x,y);
 await page.getByRole('button',{name:'UNDO'}).tap();
 await page.getByRole('button',{name:'PENCIL'}).tap();
 for(let i=0;i<3;i++){
  await page.touchscreen.tap(x,y);
  await page.getByRole('button',{name:'CHECK SIGIL'}).tap();
 }
 await expect(page.locator('#overlay-title')).toHaveText('Round over');
 await expect(page.locator('#overlay-message')).toContainText('ink dried');
});
