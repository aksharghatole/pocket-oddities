import {test,expect} from '@playwright/test';
test('compact Android touchscreen brews all three tea recipes',async({page})=>{
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Tea Blender');
 await page.getByRole('button',{name:'Play Pocket Tea Blender',exact:true}).tap();
 for(let i=0;i<2;i++)await page.getByRole('button',{name:'ASSAM +',exact:true}).tap();
 await page.getByRole('button',{name:'DARJEELING −',exact:true}).tap();
 await page.getByRole('button',{name:'BREW THIS BLEND',exact:true}).tap();
 for(let i=0;i<2;i++)await page.getByRole('button',{name:'ASSAM −',exact:true}).tap();
 for(let i=0;i<2;i++)await page.getByRole('button',{name:'DARJEELING +',exact:true}).tap();
 await page.getByRole('button',{name:'BREW THIS BLEND',exact:true}).tap();
 for(let i=0;i<4;i++)await page.getByRole('button',{name:'DARJEELING −',exact:true}).tap();
 for(let i=0;i<5;i++)await page.getByRole('button',{name:'ASSAM +',exact:true}).tap();
 await page.getByRole('button',{name:'BREW THIS BLEND',exact:true}).tap();
 await expect(page.locator('#score')).toHaveText('60');
});
test('three wrong brews end the session and launcher restart works',async({page})=>{
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Tea Blender');
 await page.getByRole('button',{name:'Play Pocket Tea Blender',exact:true}).tap();
 for(let i=0;i<3;i++)await page.getByRole('button',{name:'BREW THIS BLEND',exact:true}).tap();
 await expect(page.locator('#overlay-message')).toContainText(/three cups missed/i);
 await page.getByRole('button',{name:/play again/i}).tap();
 await expect(page.locator('#game-overlay')).toBeHidden();
 await expect(page.getByRole('button',{name:'BREW THIS BLEND',exact:true})).toBeVisible();
});
