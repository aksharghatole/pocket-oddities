import {test,expect} from '@playwright/test';
async function start(page){
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Dice Duel');
 await page.getByRole('button',{name:'Play Pocket Dice Duel'}).tap();
 await expect(page.locator('#game-title')).toHaveText('Pocket Dice Duel');
}
async function press(page,label){await page.getByRole('button',{name:label,exact:true}).tap();}
test('roll to each target and bank three rounds with touch controls',async({page})=>{
 await start(page);
 for(let round=0;round<3;round++){
  for(let roll=0;roll<3;roll++)await press(page,'ROLL');
  await press(page,'HOLD');
 }
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');
});
test('holding below target loses the set and restart resets the dice',async({page})=>{
 await start(page);
 for(let round=0;round<3;round++)await press(page,'HOLD');
 await expect(page.locator('#overlay-title')).toHaveText('Round over');
 await page.locator('#restart-btn').tap();
 await expect(page.locator('#game-overlay')).toBeHidden();
 await expect(page.locator('#score')).toHaveText('0');
});
