import {test,expect} from '@playwright/test';

async function start(page){
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Wordstep');
 await page.getByRole('button',{name:'Play Pocket Wordstep'}).tap();
 await expect(page.locator('#game-title')).toHaveText('Pocket Wordstep');
 await expect(page.locator('#clock')).toHaveText('120s');
}

test('build three word bridges with Android touch choices',async({page})=>{
 await start(page);
 for(const word of ['CORD','CARD','WARD','WARM','MINT','MIST','LIST','LAST','PONY','TONY','TONS','TENS']){
  await page.getByRole('button',{name:word,exact:true}).tap();
 }
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');
});

test('three wrong word choices end the run and restart',async({page})=>{
 await start(page);
 for(let i=0;i<3;i++) await page.getByRole('button',{name:'SOLD',exact:true}).tap();
 await expect(page.locator('#overlay-title')).toHaveText('Round over');
 await page.locator('#restart-btn').tap();
 await expect(page.locator('#score')).toHaveText('0');
});
