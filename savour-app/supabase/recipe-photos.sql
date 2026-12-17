-- =============================================================================
-- Savour — cover photos for the 50 Savour Kitchen recipes
-- Photos from Unsplash (free to use under the Unsplash License: https://unsplash.com/license).
-- Safe to run more than once.
-- =============================================================================

update public.recipes r
set cover_image_url = v.url
from (values
  ('Shakshuka with Feta and Herbs', 'https://images.unsplash.com/photo-1793691240569-530fdba5e74a?w=1200&q=80&auto=format&fit=crop'),
  ('Fluffy Buttermilk Pancakes', 'https://images.unsplash.com/photo-1650134973809-d8c3a2da59ba?w=1200&q=80&auto=format&fit=crop'),
  ('Lemon and Garlic Roast Chicken', 'https://images.unsplash.com/photo-1606728035253-49e8a23146de?w=1200&q=80&auto=format&fit=crop'),
  ('Chickpea and Spinach Coconut Curry', 'https://images.unsplash.com/photo-1584278859516-41e5af3920ee?w=1200&q=80&auto=format&fit=crop'),
  ('Spaghetti Aglio e Olio', 'https://images.unsplash.com/photo-1785603921644-82097bc7b2ac?w=1200&q=80&auto=format&fit=crop'),
  ('Roasted Tomato and Basil Soup', 'https://images.unsplash.com/photo-1673021889619-0677506b56ac?w=1200&q=80&auto=format&fit=crop'),
  ('Classic Greek Salad', 'https://images.unsplash.com/photo-1778449532114-430396ada55b?w=1200&q=80&auto=format&fit=crop'),
  ('Miso-Glazed Salmon', 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=1200&q=80&auto=format&fit=crop'),
  ('Brown Butter Chocolate Chip Cookies', 'https://images.unsplash.com/photo-1782852232336-feb9db2fcb03?w=1200&q=80&auto=format&fit=crop'),
  ('One-Bowl Banana Bread', 'https://images.unsplash.com/photo-1767065887750-ff78b2c68560?w=1200&q=80&auto=format&fit=crop'),
  ('Chunky Lime Guacamole', 'https://images.unsplash.com/photo-1680992071073-cb1696ba8d3e?w=1200&q=80&auto=format&fit=crop'),
  ('Fresh Mint Lemonade', 'https://images.unsplash.com/photo-1507281549113-040fcfef650e?w=1200&q=80&auto=format&fit=crop'),
  ('Overnight Oats with Berries', 'https://images.unsplash.com/photo-1490371475955-4cb3bfc72f71?w=1200&q=80&auto=format&fit=crop'),
  ('Cinnamon French Toast', 'https://images.unsplash.com/photo-1676037150606-ce6df635189e?w=1200&q=80&auto=format&fit=crop'),
  ('Avocado Toast with Poached Eggs', 'https://images.unsplash.com/photo-1792955104533-9d5223331a45?w=1200&q=80&auto=format&fit=crop'),
  ('Chicken Fajitas', 'https://images.unsplash.com/photo-1636552550485-d18a8ca38daf?w=1200&q=80&auto=format&fit=crop'),
  ('Chilli con Carne', 'https://images.unsplash.com/photo-1591386767153-987783380885?w=1200&q=80&auto=format&fit=crop'),
  ('Thai Green Chicken Curry', 'https://images.unsplash.com/photo-1716959669858-11d415bdead6?w=1200&q=80&auto=format&fit=crop'),
  ('Shepherd''s Pie', 'https://images.unsplash.com/photo-1696935257293-9ec4f03074a1?w=1200&q=80&auto=format&fit=crop'),
  ('Sticky Teriyaki Chicken', 'https://images.unsplash.com/photo-1791386797753-52e421960216?w=1200&q=80&auto=format&fit=crop'),
  ('Chicken and Chorizo Paella', 'https://images.unsplash.com/photo-1714383611437-485d97141913?w=1200&q=80&auto=format&fit=crop'),
  ('Spaghetti Carbonara', 'https://images.unsplash.com/photo-1764586119076-61711e8ed25a?w=1200&q=80&auto=format&fit=crop'),
  ('Penne all''Arrabbiata', 'https://images.unsplash.com/photo-1714611446679-6059b55d824e?w=1200&q=80&auto=format&fit=crop'),
  ('Pasta with Basil Pesto', 'https://images.unsplash.com/photo-1605590955562-be1a5fda4161?w=1200&q=80&auto=format&fit=crop'),
  ('Baked Macaroni Cheese', 'https://images.unsplash.com/photo-1708184528301-b0dad28dded5?w=1200&q=80&auto=format&fit=crop'),
  ('Andalusian Gazpacho', 'https://images.unsplash.com/photo-1726514734256-cddb936ac80d?w=1200&q=80&auto=format&fit=crop'),
  ('Red Lentil Soup', 'https://images.unsplash.com/photo-1642497394078-4794e837019c?w=1200&q=80&auto=format&fit=crop'),
  ('Chicken Noodle Soup', 'https://images.unsplash.com/photo-1788141485442-f0d4ce4dca2e?w=1200&q=80&auto=format&fit=crop'),
  ('French Onion Soup', 'https://images.unsplash.com/photo-1741318714411-fad939b8580a?w=1200&q=80&auto=format&fit=crop'),
  ('Caesar Salad', 'https://images.unsplash.com/photo-1782839577893-da9383e55c96?w=1200&q=80&auto=format&fit=crop'),
  ('Tomato and Mozzarella Caprese', 'https://images.unsplash.com/photo-1781567502827-3c671d8cae63?w=1200&q=80&auto=format&fit=crop'),
  ('Lebanese Tabbouleh', 'https://images.unsplash.com/photo-1498048615146-6a435b1e65a4?w=1200&q=80&auto=format&fit=crop'),
  ('Garlic Butter Prawns', 'https://images.unsplash.com/photo-1625943553852-781c6dd46faa?w=1200&q=80&auto=format&fit=crop'),
  ('Crispy Fish Tacos', 'https://images.unsplash.com/photo-1765100214386-917b0ce6db9e?w=1200&q=80&auto=format&fit=crop'),
  ('Mussels in White Wine', 'https://images.unsplash.com/photo-1710775694428-5f6e66ae6a4c?w=1200&q=80&auto=format&fit=crop'),
  ('Spanish Tortilla', 'https://images.unsplash.com/photo-1639669794539-952631b44515?w=1200&q=80&auto=format&fit=crop'),
  ('Mushroom Risotto', 'https://images.unsplash.com/photo-1791409287840-f56f8611bc84?w=1200&q=80&auto=format&fit=crop'),
  ('Crispy Tofu and Vegetable Stir-Fry', 'https://images.unsplash.com/photo-1787732089211-69941bf91603?w=1200&q=80&auto=format&fit=crop'),
  ('Smoky Black Bean Burgers', 'https://images.unsplash.com/photo-1788601405384-c749fb2147f9?w=1200&q=80&auto=format&fit=crop'),
  ('Classic Scones', 'https://images.unsplash.com/photo-1763390896467-1ca4a95c6261?w=1200&q=80&auto=format&fit=crop'),
  ('Rosemary Sea Salt Focaccia', 'https://images.unsplash.com/photo-1767065885993-b4c5a018bd3a?w=1200&q=80&auto=format&fit=crop'),
  ('Lemon Drizzle Cake', 'https://images.unsplash.com/photo-1691242720281-9269de4d9f86?w=1200&q=80&auto=format&fit=crop'),
  ('Silky Chocolate Mousse', 'https://images.unsplash.com/photo-1590080875852-ba44f83ff2db?w=1200&q=80&auto=format&fit=crop'),
  ('Apple Crumble', 'https://images.unsplash.com/photo-1567977750379-8f3550644c2b?w=1200&q=80&auto=format&fit=crop'),
  ('Easy Tiramisu', 'https://images.unsplash.com/photo-1785389593866-a6f454865756?w=1200&q=80&auto=format&fit=crop'),
  ('Lemon Posset', 'https://images.unsplash.com/photo-1633893215271-f7e1fca081ad?w=1200&q=80&auto=format&fit=crop'),
  ('Silky Hummus', 'https://images.unsplash.com/photo-1637949385162-e416fb15b2ce?w=1200&q=80&auto=format&fit=crop'),
  ('Patatas Bravas', 'https://images.unsplash.com/photo-1741230386020-f8420f9f6eec?w=1200&q=80&auto=format&fit=crop'),
  ('Mango Lassi', 'https://images.unsplash.com/photo-1649067857409-0f897cf2b616?w=1200&q=80&auto=format&fit=crop'),
  ('Berry Banana Smoothie', 'https://images.unsplash.com/photo-1757597738356-11d378869593?w=1200&q=80&auto=format&fit=crop')
) as v(title, url)
where r.author_id = '00000000-0000-4000-8000-000000005a70'
  and r.title = v.title;

-- Should say 50:
select count(*) as recipes_with_photos
from public.recipes
where author_id = '00000000-0000-4000-8000-000000005a70'
  and cover_image_url like 'https://images.unsplash.com/%';

-- Photo credits (Unsplash pages):
--   Shakshuka with Feta and Herbs: https://unsplash.com/photos/shakshuka-in-black-skillet-breakfast-ix3nciw0FsA
--   Fluffy Buttermilk Pancakes: https://unsplash.com/photos/a-stack-of-pancakes-covered-in-blueberries-and-syrup-krqTbKwuFgw
--   Lemon and Garlic Roast Chicken: https://unsplash.com/photos/roasted-chicken-on-white-ceramic-plate-4qJlXK4mYzU
--   Chickpea and Spinach Coconut Curry: https://unsplash.com/photos/vegetable-salad-on-black-ceramic-bowl-XNzYljXGsw4
--   Spaghetti Aglio e Olio: https://unsplash.com/photos/spaghetti-pasta-dish-with-cheese-k4P7aaEqXuY
--   Roasted Tomato and Basil Soup: https://unsplash.com/photos/a-bowl-of-tomato-soup-with-croutons-and-spinach-8q13bAl89uQ
--   Classic Greek Salad: https://unsplash.com/photos/a-greek-salad-with-feta-cheese-olives-and-cucumbers-25SHQMgsWEQ
--   Miso-Glazed Salmon: https://unsplash.com/photos/grilled-fish-cooked-vegetables-and-fork-on-plate-bpPTlXWTOvg
--   Brown Butter Chocolate Chip Cookies: https://unsplash.com/photos/delicious-chocolate-chip-cookies-with-crumbs-on-parchment-paper-_rJpLALXsZw
--   One-Bowl Banana Bread: https://unsplash.com/photos/sliced-banana-bread-with-nuts-on-a-wooden-board-v9tfW-F6zt4
--   Chunky Lime Guacamole: https://unsplash.com/photos/a-bowl-of-guacamole-next-to-a-bowl-of-tortilla-chips-iiMIegrG3Ag
--   Fresh Mint Lemonade: https://unsplash.com/photos/lime-juice-on-drinking-glass-beside-sliced-limes-p5EiqkBYIEE
--   Overnight Oats with Berries: https://unsplash.com/photos/granola-and-yoghurt-filled-mason-jar-LzrMzmVWhJw
--   Cinnamon French Toast: https://unsplash.com/photos/a-white-plate-topped-with-french-toast-and-berries-S4_DYDMGouc
--   Avocado Toast with Poached Eggs: https://unsplash.com/photos/breakfast-toast-with-poached-eggs-65MgQCCVaHE
--   Chicken Fajitas: https://unsplash.com/photos/a-plate-of-meat-and-vegetables-on-a-table-oOycVoXILX0
--   Chilli con Carne: https://unsplash.com/photos/cooked-food-on-black-bowl-kwJhh14nUcs
--   Thai Green Chicken Curry: https://unsplash.com/photos/a-bowl-of-soup-with-a-spoon-in-it-JTTxGQaFZKw
--   Shepherd's Pie: https://unsplash.com/photos/a-casserole-dish-on-a-plate-with-a-fork-next-to-it-LHr6EN-B8NQ
--   Sticky Teriyaki Chicken: https://unsplash.com/photos/glazed-chicken-rice-bowl-with-sesame-R_KF4TPN8jk
--   Chicken and Chorizo Paella: https://unsplash.com/photos/a-pan-filled-with-rice-and-chicken-on-top-of-a-table-cwbA14iDDP4
--   Spaghetti Carbonara: https://unsplash.com/photos/spaghetti-carbonara-served-in-a-metal-pan-with-cheese-8sdRfiPf4Qo
--   Penne all'Arrabbiata: https://unsplash.com/photos/a-white-bowl-filled-with-pasta-on-top-of-a-wooden-table-ycPasxXvN_0
--   Pasta with Basil Pesto: https://unsplash.com/photos/green-vegetable-on-white-ceramic-plate-jE2fHnuo2lg
--   Baked Macaroni Cheese: https://unsplash.com/photos/a-black-bowl-filled-with-macaroni-and-cheese-OYqXprumKqM
--   Andalusian Gazpacho: https://unsplash.com/photos/a-white-bowl-filled-with-a-tomato-and-avocado-soup-mMOYjM2Jcl0
--   Red Lentil Soup: https://unsplash.com/photos/a-bowl-of-carrot-soup-with-parsley-on-top-2beCqCd8mAc
--   Chicken Noodle Soup: https://unsplash.com/photos/vegetable-soup-in-black-bowl-YdMbzFOxbMQ
--   French Onion Soup: https://unsplash.com/photos/french-onion-soup-with-melted-cheese-NAkk8r6aYfo
--   Caesar Salad: https://unsplash.com/photos/fresh-caesar-salad-with-grilled-chicken-and-crispy-croutons-5bAi3Cp9wBE
--   Tomato and Mozzarella Caprese: https://unsplash.com/photos/delicious-caprese-salad-with-fresh-mozzarella-tomatoes-and-basil-mEH2fejA3J0
--   Lebanese Tabbouleh: https://unsplash.com/photos/green-vegetables-on-gray-basin-9cLqqUkUpJo
--   Garlic Butter Prawns: https://unsplash.com/photos/cooked-food-on-black-ceramic-bowl-HNmcgpzPHag
--   Crispy Fish Tacos: https://unsplash.com/photos/three-tacos-with-pink-pickled-onions-and-lime-wedges--B_r_W-IEs0
--   Mussels in White Wine: https://unsplash.com/photos/a-white-plate-topped-with-mussels-and-a-slice-of-lemon-A55vhZCfPsI
--   Spanish Tortilla: https://unsplash.com/photos/a-close-up-of-a-piece-of-food-on-a-plate-z4CQtd07u5k
--   Mushroom Risotto: https://unsplash.com/photos/mushroom-risotto-with-garlic-and-arugula-noaP9Z9Ta2Y
--   Crispy Tofu and Vegetable Stir-Fry: https://unsplash.com/photos/sizzling-tofu-skillet-dinner-BE0-pX6-J04
--   Smoky Black Bean Burgers: https://unsplash.com/photos/veggie-burger-with-tomato-and-cheese-mBdGdycNse8
--   Classic Scones: https://unsplash.com/photos/scone-with-jam-and-cream-on-a-wooden-table-K2nQUurKss8
--   Rosemary Sea Salt Focaccia: https://unsplash.com/photos/focaccia-bread-with-rosemary-on-a-wooden-board-NZ8UM4NCkbQ
--   Lemon Drizzle Cake: https://unsplash.com/photos/a-loaf-of-lemon-bread-sitting-on-top-of-a-piece-of-wax-paper-Rhos_ejdrcM
--   Silky Chocolate Mousse: https://unsplash.com/photos/brown-chocolate-on-white-ceramic-bowl-RQ4TXxFaaZc
--   Apple Crumble: https://unsplash.com/photos/bowl-of-food-oAr1OeL14zs
--   Easy Tiramisu: https://unsplash.com/photos/a-slice-of-tiramisu-cake-with-cocoa-and-chocolate-shavings-Rjc0kwgs1ps
--   Lemon Posset: https://unsplash.com/photos/a-glass-bowl-filled-with-cream-on-top-of-a-table-UC2x8EktH3U
--   Silky Hummus: https://unsplash.com/photos/a-bowl-of-hummus-with-a-garnish-on-top-yr-sW_x9aHk
--   Patatas Bravas: https://unsplash.com/photos/delicious-potatoes-and-toppings-are-served-on-a-plate-GjTljiWPI9A
--   Mango Lassi: https://unsplash.com/photos/a-jar-of-food-with-a-straw-sticking-out-of-it-Pl_IzeigAyE
--   Berry Banana Smoothie: https://unsplash.com/photos/a-vibrant-berry-smoothie-topped-with-fresh-mint-leaves-6MUOCpV3kG8
