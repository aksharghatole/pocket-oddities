import {test,expect} from '@playwright/test';

async function start(page){
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Static');
  await page.getByRole('button',{name:'Play Pocket Static'}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Static');
}
async function tapButton(page,name){await page.getByRole('button',{name,exact:true}).tap();}
test('alternate touch strokes to catch every keepsake',async({page})=>{
  await start(page);
  const alternations=[3,4,5,4,6];
  for(const count of alternations){
    let side='LEFT';
    for(let i=0;i<=count;i++){
      await tapButton(page,'RUB '+side);
      side=side==='LEFT'?'RIGHT':'LEFT';
    }
    await tapButton(page,'RELEASE');
  }
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
});
test('three missed releases end the round and restart cleanly',async({page})=>{
  await start(page);
  for(let i=0;i<3;i++)await tapButton(page,'RELEASE');
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#game-overlay')).toBeHidden();
  await expect(page.locator('#score')).toHaveText('0');
});
