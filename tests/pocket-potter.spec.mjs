import {test,expect} from '@playwright/test';

const profiles=[[2,4,3,2,1],[1,3,4,2,3],[3,2,4,3,1]];
async function openGame(page){
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Potter');
 await page.getByRole('button',{name:'Play Pocket Potter',exact:true}).first().tap();
 await expect(page.locator('#game-title')).toHaveText('Pocket Potter');
}
async function selectBand(page,index){
 const box=await page.locator('#arena').boundingBox();expect(box).not.toBeNull();
 await page.locator('#arena').tap({position:{x:box.width*270/360,y:box.height*(155+(4-index)*38)/450}});
}
test('Pocket Potter shapes and fires three vessels through touch controls',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await openGame(page);
 for(let stage=0;stage<profiles.length;stage++){
  for(let band=0;band<5;band++){
   await selectBand(page,band);
   for(let n=1;n<profiles[stage][band];n++)await page.getByRole('button',{name:/WIDEN/}).tap();
  }
  await page.getByRole('button',{name:/FIRE/}).tap();
 }
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');
 expect(errors).toEqual([]);
});
test('Pocket Potter ends after three warped firings and restarts',async({page})=>{
 await openGame(page);
 for(let i=0;i<3;i++)await page.getByRole('button',{name:/FIRE/}).tap();
 await expect(page.locator('#overlay-title')).toHaveText('Round over');
 await page.locator('#restart-btn').tap();
 await expect(page.locator('#game-overlay')).toBeHidden();
});