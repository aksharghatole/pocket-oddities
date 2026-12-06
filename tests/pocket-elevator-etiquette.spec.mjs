import { test, expect } from '@playwright/test';

async function start(page){
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Elevator Etiquette');
  await page.getByRole('button',{name:'Play Pocket Elevator Etiquette',exact:true}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Elevator Etiquette');
  await expect(page.locator('#clock')).toHaveText('80s');
}
async function travel(page,from,to){
  const dir=from<to?'UP':'DOWN';
  for(let f=from;f!==to;f+=from<to?1:-1) await page.getByRole('button',{name:dir,exact:true}).tap();
  await page.getByRole('button',{name:'DOORS',exact:true}).tap();
}
test('deliver all four riders with Android touch controls',async({page})=>{
  await start(page);
  for(const ride of [[0,3],[3,1],[1,4],[4,2]]){
    await travel(page,ride[0],ride[0]);
    await travel(page,ride[0],ride[1]);
  }
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#overlay-message')).toContainText('Four passengers delivered');
  await expect(page.locator('#score')).toHaveText('100');
});
test('three wrong stops end the shift and restart',async({page})=>{
  await start(page);
  // Floor zero is the first pickup, so move away before deliberately missing.
  await page.getByRole('button',{name:'UP',exact:true}).tap();
  for(let i=0;i<3;i++) await page.getByRole('button',{name:'DOORS',exact:true}).tap();
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await expect(page.locator('#overlay-message')).toContainText('Three empty stops');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#clock')).toHaveText('80s');
  await page.getByRole('button',{name:'DOORS',exact:true}).tap();
  await expect(page.locator('#score')).toHaveText('0');
  await expect(page.locator('#game-overlay')).toBeHidden();
});
