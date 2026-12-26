import {test,expect} from '@playwright/test';
async function start(page){
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Moth Maze');
  await page.getByRole('button',{name:'Play Pocket Moth Maze'}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Moth Maze');
}
async function move(page,dir){await page.getByRole('button',{name:dir,exact:true}).tap();}
test('guide the moth through all three glowmotes to the gate',async({page})=>{
  await start(page);
  for(const d of ['RIGHT','RIGHT','RIGHT','RIGHT','DOWN','DOWN','LEFT','LEFT','DOWN','DOWN','RIGHT','RIGHT'])await move(page,d);
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#best')).toHaveText('6');
});
test('three hedge steps end the walk and restart',async({page})=>{
  await start(page);
  for(let n=0;n<3;n++)await move(page,'DOWN');
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#game-overlay')).toBeHidden();
  await expect(page.locator('#score')).toHaveText('0');
});
