import { test, expect } from '@playwright/test';

async function start(page) {
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Tumbler Keeper');
  await page.getByRole('button',{name:'Play Pocket Tumbler Keeper'}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Tumbler Keeper');
  await expect(page.locator('#clock')).toHaveText('75s');
}

async function turns(page,button,count) {
  for(let i=0;i<count;i++) await page.getByRole('button',{name:button,exact:true}).tap();
}

test('set all four locks with mobile touch buttons',async({page})=>{
  await start(page);
  const rounds=[[1,3,2],[3,0,2],[0,2,2],[2,3,1]];
  for(const [moon,star,bell] of rounds){
    await turns(page,'MOON +1',moon);
    await turns(page,'STAR +1',star);
    await turns(page,'BELL +1',bell);
    await page.getByRole('button',{name:'TEST KEY',exact:true}).tap();
  }
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#overlay-message')).toContainText('Four cabinets opened');
  await expect(page.locator('#score')).toHaveText('100');
});

test('three incorrect keys end the shift; restart resets the tumblers',async({page})=>{
  await start(page);
  await turns(page,'MOON +1',1);
  for(let i=0;i<3;i++) await page.getByRole('button',{name:'TEST KEY',exact:true}).tap();
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#score')).toHaveText('0');
  await expect(page.locator('#clock')).toHaveText('75s');
  await turns(page,'MOON +1',1);
  await turns(page,'STAR +1',3);
  await turns(page,'BELL +1',2);
  await page.getByRole('button',{name:'TEST KEY',exact:true}).tap();
  await expect(page.locator('#game-overlay')).toBeHidden();
  await expect(page.locator('#score')).toHaveText('25');
});
