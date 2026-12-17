-- =============================================================================
-- Savour — starter content
-- Run AFTER the schema migration, in the Supabase SQL editor.
-- Creates the "Savour Kitchen" editorial account (no password, so nobody can
-- sign in to it) and publishes a set of starter recipes. Safe to re-run.
-- =============================================================================

do $seed$
declare
  kitchen_id constant uuid := '00000000-0000-4000-8000-000000005a70';
  rec        jsonb;
  rid        uuid;
  recipes    jsonb := $json$
[
  {
    "title": "Shakshuka with Feta and Herbs",
    "category": "breakfast",
    "cuisine": "Middle Eastern",
    "difficulty": "easy",
    "prep": 10, "cook": 25, "servings": 4,
    "dietary": ["vegetarian", "gluten-free"],
    "description": "Eggs gently poached in a smoky, spiced tomato and pepper sauce. One pan, plenty of bread for dipping, and breakfast becomes an occasion.",
    "tips": "Make the sauce up to two days ahead and reheat it before adding the eggs. If the sauce looks too thick, loosen it with a splash of water so the eggs have room to settle.",
    "ingredients": [
      {"q": 3, "u": "tbsp", "n": "olive oil"},
      {"q": 1, "n": "onion", "note": "thinly sliced"},
      {"q": 1, "n": "red pepper", "note": "deseeded and sliced"},
      {"q": 3, "u": "cloves", "n": "garlic", "note": "finely chopped"},
      {"q": 1, "u": "tsp", "n": "ground cumin"},
      {"q": 1, "u": "tsp", "n": "smoked paprika"},
      {"q": 0.25, "u": "tsp", "n": "chilli flakes", "note": "or to taste"},
      {"q": 800, "u": "g", "n": "chopped tomatoes", "note": "2 tins"},
      {"q": 1, "u": "tsp", "n": "sugar"},
      {"q": 6, "n": "eggs"},
      {"q": 75, "u": "g", "n": "feta", "note": "crumbled"},
      {"q": 1, "u": "handful", "n": "fresh coriander or parsley", "note": "chopped"},
      {"n": "salt and black pepper"},
      {"n": "crusty bread", "note": "to serve"}
    ],
    "steps": [
      {"i": "Heat the olive oil in a large, deep frying pan over a medium heat. Add the onion and red pepper with a pinch of salt and cook, stirring now and then, until soft and sweet.", "t": 8},
      {"i": "Stir in the garlic, cumin, paprika and chilli flakes and cook for 1 minute until fragrant."},
      {"i": "Pour in the tomatoes, add the sugar and season with salt and pepper. Simmer, uncovered, until the sauce has thickened.", "t": 10},
      {"i": "Use a spoon to make six wells in the sauce. Crack an egg into each one."},
      {"i": "Cover the pan and cook over a low heat until the whites are set but the yolks are still runny.", "t": 6},
      {"i": "Scatter over the feta and herbs, and bring the pan straight to the table with plenty of bread."}
    ]
  },
  {
    "title": "Fluffy Buttermilk Pancakes",
    "category": "breakfast",
    "cuisine": "American",
    "difficulty": "easy",
    "prep": 10, "cook": 20, "servings": 4,
    "dietary": ["vegetarian"],
    "description": "Tall, tender pancakes with golden edges. A short rest for the batter is the secret to the height.",
    "tips": "No buttermilk? Stir 1 tbsp lemon juice into 360 ml whole milk and leave for 5 minutes. Keep cooked pancakes warm in a low oven (100°C) while you finish the batch.",
    "ingredients": [
      {"q": 250, "u": "g", "n": "plain flour"},
      {"q": 2, "u": "tbsp", "n": "caster sugar"},
      {"q": 2, "u": "tsp", "n": "baking powder"},
      {"q": 0.5, "u": "tsp", "n": "bicarbonate of soda"},
      {"q": 0.5, "u": "tsp", "n": "fine salt"},
      {"q": 360, "u": "ml", "n": "buttermilk"},
      {"q": 2, "n": "eggs"},
      {"q": 45, "u": "g", "n": "unsalted butter", "note": "melted, plus extra for the pan"},
      {"q": 1, "u": "tsp", "n": "vanilla extract"},
      {"n": "maple syrup and berries", "note": "to serve"}
    ],
    "steps": [
      {"i": "Whisk the flour, sugar, baking powder, bicarbonate of soda and salt together in a large bowl."},
      {"i": "In a jug, whisk the buttermilk, eggs, melted butter and vanilla."},
      {"i": "Pour the wet ingredients into the dry and fold together with a spatula until just combined. A few lumps are fine — overmixing makes tough pancakes."},
      {"i": "Leave the batter to rest while the pan heats.", "t": 10},
      {"i": "Heat a non-stick frying pan over a medium-low heat and brush with a little butter. Add about 60 ml of batter per pancake."},
      {"i": "Cook until bubbles appear on the surface and the edges look set, then flip and cook for another minute until golden.", "t": 3},
      {"i": "Repeat with the remaining batter and serve stacked high with maple syrup and berries."}
    ]
  },
  {
    "title": "Lemon and Garlic Roast Chicken",
    "category": "mains",
    "cuisine": "European",
    "difficulty": "medium",
    "prep": 15, "cook": 90, "servings": 4,
    "dietary": ["gluten-free", "dairy-free", "high-protein"],
    "description": "Crisp golden skin, juicy meat and a pan of lemony juices to spoon over everything. The Sunday roast that never lets you down.",
    "tips": "Dry the skin well with kitchen paper and, if you have time, leave the chicken uncovered in the fridge overnight for extra-crisp skin. The chicken is done when the thickest part of the thigh reaches 75°C.",
    "ingredients": [
      {"q": 1.6, "u": "kg", "n": "whole chicken"},
      {"q": 1, "n": "lemon", "note": "halved"},
      {"q": 1, "n": "garlic bulb", "note": "halved horizontally"},
      {"q": 4, "u": "sprigs", "n": "fresh thyme"},
      {"q": 2, "u": "tbsp", "n": "olive oil"},
      {"q": 1, "u": "tsp", "n": "flaky sea salt"},
      {"q": 2, "n": "onions", "note": "cut into thick wedges"},
      {"q": 150, "u": "ml", "n": "chicken stock"},
      {"n": "black pepper"}
    ],
    "steps": [
      {"i": "Take the chicken out of the fridge 30 minutes before cooking. Heat the oven to 220°C (200°C fan)."},
      {"i": "Pat the chicken dry. Push the lemon halves, one half of the garlic and the thyme into the cavity."},
      {"i": "Spread the onion wedges and the remaining garlic half over the base of a roasting tin and sit the chicken on top. Rub the skin with the olive oil and season generously with salt and pepper."},
      {"i": "Roast for 20 minutes, then turn the oven down to 190°C (170°C fan).", "t": 20},
      {"i": "Continue roasting until the juices run clear when the thickest part of the thigh is pierced, or a thermometer reads 75°C.", "t": 60},
      {"i": "Lift the chicken onto a board, cover loosely with foil and leave to rest.", "t": 15},
      {"i": "Meanwhile, set the tin over a medium heat, add the stock and scrape up the sticky bits. Squeeze in the roasted garlic and lemon from the cavity, bubble for 3 minutes, then strain. Carve and serve with the pan juices."}
    ]
  },
  {
    "title": "Chickpea and Spinach Coconut Curry",
    "category": "vegetarian",
    "cuisine": "Indian",
    "difficulty": "easy",
    "prep": 10, "cook": 25, "servings": 4,
    "dietary": ["vegan", "vegetarian", "gluten-free", "dairy-free"],
    "description": "A creamy, gently spiced weeknight curry made almost entirely from the store cupboard. Ready in about half an hour.",
    "tips": "This tastes even better the next day. Swap the spinach for kale (add it 5 minutes earlier) or stir in roasted squash for a heartier bowl. Some shop-bought curry pastes contain dairy or fish, so check the label if you're cooking vegan.",
    "ingredients": [
      {"q": 2, "u": "tbsp", "n": "vegetable oil"},
      {"q": 1, "n": "onion", "note": "finely chopped"},
      {"q": 3, "u": "cloves", "n": "garlic", "note": "grated"},
      {"q": 1, "u": "tbsp", "n": "fresh ginger", "note": "grated"},
      {"q": 2, "u": "tbsp", "n": "mild curry paste"},
      {"q": 1, "u": "tsp", "n": "ground turmeric"},
      {"q": 400, "u": "g", "n": "chopped tomatoes", "note": "1 tin"},
      {"q": 400, "u": "ml", "n": "coconut milk", "note": "1 tin"},
      {"q": 800, "u": "g", "n": "chickpeas", "note": "2 tins, drained and rinsed"},
      {"q": 200, "u": "g", "n": "baby spinach"},
      {"q": 0.5, "n": "lime", "note": "juiced"},
      {"n": "salt"},
      {"n": "basmati rice or flatbreads", "note": "to serve"}
    ],
    "steps": [
      {"i": "Heat the oil in a large saucepan over a medium heat. Add the onion with a pinch of salt and cook until soft and starting to colour.", "t": 8},
      {"i": "Add the garlic and ginger and cook for 1 minute. Stir in the curry paste and turmeric and cook for another minute until fragrant."},
      {"i": "Pour in the tomatoes and coconut milk, add the chickpeas and bring to a simmer. Cook until slightly thickened.", "t": 12},
      {"i": "Stir in the spinach a handful at a time, letting each batch wilt before adding the next."},
      {"i": "Squeeze in the lime juice, taste and season with salt. Serve with rice or warm flatbreads."}
    ]
  },
  {
    "title": "Spaghetti Aglio e Olio",
    "category": "pasta",
    "cuisine": "Italian",
    "difficulty": "easy",
    "prep": 5, "cook": 15, "servings": 2,
    "dietary": ["vegan", "vegetarian", "dairy-free", "nut-free"],
    "description": "Garlic, olive oil, chilli and parsley — the Roman midnight pasta that proves how little you need for something wonderful.",
    "tips": "Keep the heat low when cooking the garlic: it should turn pale gold, never brown, or it will taste bitter. The starchy pasta water is what turns the oil into a silky sauce, so don't skip it.",
    "ingredients": [
      {"q": 200, "u": "g", "n": "spaghetti"},
      {"q": 80, "u": "ml", "n": "extra virgin olive oil"},
      {"q": 5, "u": "cloves", "n": "garlic", "note": "thinly sliced"},
      {"q": 0.5, "u": "tsp", "n": "chilli flakes"},
      {"q": 1, "u": "handful", "n": "flat-leaf parsley", "note": "finely chopped"},
      {"n": "salt"}
    ],
    "steps": [
      {"i": "Bring a large pan of well-salted water to the boil and cook the spaghetti until just al dente.", "t": 9},
      {"i": "While the pasta cooks, put the olive oil and garlic in a large cold frying pan. Set over a low heat and cook gently until the garlic is pale gold.", "t": 4},
      {"i": "Add the chilli flakes, then take the pan off the heat."},
      {"i": "Scoop out a mugful of pasta water, then drain the spaghetti."},
      {"i": "Tip the spaghetti into the frying pan with a ladleful of pasta water. Toss vigorously over a medium heat until the oil and water come together into a glossy sauce that coats the pasta, adding more water if needed.", "t": 2},
      {"i": "Toss through the parsley, check the seasoning and serve straight away."}
    ]
  },
  {
    "title": "Roasted Tomato and Basil Soup",
    "category": "soups",
    "cuisine": "European",
    "difficulty": "easy",
    "prep": 10, "cook": 50, "servings": 4,
    "dietary": ["vegan", "vegetarian", "gluten-free", "dairy-free", "nut-free"],
    "description": "Roasting the tomatoes first gives this soup a deep, sweet flavour that no tin can match. Perfect with a grilled cheese on the side.",
    "tips": "Freezes well for up to 3 months. For a creamier soup, stir in a few spoonfuls of cream or coconut milk before serving.",
    "ingredients": [
      {"q": 1.2, "u": "kg", "n": "ripe tomatoes", "note": "halved"},
      {"q": 1, "n": "red onion", "note": "cut into wedges"},
      {"q": 6, "u": "cloves", "n": "garlic", "note": "unpeeled"},
      {"q": 3, "u": "tbsp", "n": "olive oil"},
      {"q": 1, "u": "tsp", "n": "sugar"},
      {"q": 500, "u": "ml", "n": "vegetable stock"},
      {"q": 1, "u": "handful", "n": "fresh basil leaves"},
      {"n": "salt and black pepper"}
    ],
    "steps": [
      {"i": "Heat the oven to 200°C (180°C fan). Spread the tomatoes (cut side up), onion and garlic in a large roasting tin."},
      {"i": "Drizzle with the olive oil, sprinkle with the sugar and season well. Roast until the tomatoes are soft and starting to char at the edges.", "t": 40},
      {"i": "Squeeze the garlic out of its skins and tip everything from the tin into a large saucepan, scraping in all the juices."},
      {"i": "Add the stock and most of the basil and simmer.", "t": 10},
      {"i": "Blend until smooth, adding a splash more stock or water if it's too thick. Taste, season, and serve topped with the remaining basil and a drizzle of olive oil."}
    ]
  },
  {
    "title": "Classic Greek Salad",
    "category": "salads",
    "cuisine": "Greek",
    "difficulty": "easy",
    "prep": 15, "cook": 0, "servings": 4,
    "dietary": ["vegetarian", "gluten-free", "nut-free"],
    "description": "Horiatiki, the proper way: chunky vegetables, a whole slab of feta and good olive oil. No lettuce required.",
    "tips": "Use the ripest tomatoes you can find and salt them a few minutes before serving to draw out their juices — they become part of the dressing. Strict vegetarians: check the feta is made with vegetarian rennet.",
    "ingredients": [
      {"q": 4, "n": "ripe tomatoes", "note": "cut into wedges"},
      {"q": 1, "n": "cucumber", "note": "halved lengthways and thickly sliced"},
      {"q": 1, "n": "green pepper", "note": "sliced into rings"},
      {"q": 0.5, "n": "red onion", "note": "thinly sliced"},
      {"q": 100, "u": "g", "n": "Kalamata olives"},
      {"q": 200, "u": "g", "n": "feta", "note": "in one block"},
      {"q": 1, "u": "tsp", "n": "dried oregano"},
      {"q": 4, "u": "tbsp", "n": "extra virgin olive oil"},
      {"q": 1, "u": "tbsp", "n": "red wine vinegar"},
      {"n": "flaky sea salt"}
    ],
    "steps": [
      {"i": "Put the tomatoes in a large, shallow bowl and sprinkle with a little salt."},
      {"i": "Add the cucumber, green pepper, red onion and olives and toss gently."},
      {"i": "Lay the block of feta on top and sprinkle everything with the oregano."},
      {"i": "Drizzle over the olive oil and vinegar just before serving, and break up the feta at the table."}
    ]
  },
  {
    "title": "Miso-Glazed Salmon",
    "category": "seafood",
    "cuisine": "Japanese",
    "difficulty": "easy",
    "prep": 10, "cook": 10, "servings": 2,
    "dietary": ["dairy-free", "high-protein"],
    "description": "Sweet, savoury and sticky, with caramelised edges from a few minutes under the grill. Dinner in twenty minutes.",
    "tips": "For longer marinating (up to 24 hours), the flavour deepens beautifully. Watch the salmon closely under the grill — the sugar in the glaze can catch quickly. For a gluten-free version, use a miso labelled gluten-free and swap the soy sauce for tamari.",
    "ingredients": [
      {"q": 2, "n": "salmon fillets", "note": "skin on, about 140 g each"},
      {"q": 2, "u": "tbsp", "n": "white miso paste"},
      {"q": 1, "u": "tbsp", "n": "mirin"},
      {"q": 1, "u": "tbsp", "n": "honey"},
      {"q": 1, "u": "tsp", "n": "soy sauce"},
      {"q": 1, "u": "tsp", "n": "toasted sesame oil"},
      {"q": 1, "u": "tsp", "n": "fresh ginger", "note": "finely grated"},
      {"q": 2, "n": "spring onions", "note": "thinly sliced"},
      {"q": 1, "u": "tsp", "n": "sesame seeds"},
      {"n": "steamed rice and greens", "note": "to serve"}
    ],
    "steps": [
      {"i": "Mix the miso, mirin, honey, soy sauce, sesame oil and ginger into a smooth paste."},
      {"i": "Pat the salmon dry, put it skin-side down on a foil-lined baking tray and spread the glaze over the top and sides. Leave to marinate.", "t": 10},
      {"i": "Heat the grill to high."},
      {"i": "Grill the salmon on a high shelf until the glaze is caramelised in places and the fish flakes easily.", "t": 8},
      {"i": "Scatter over the spring onions and sesame seeds and serve with rice and greens."}
    ]
  },
  {
    "title": "Brown Butter Chocolate Chip Cookies",
    "category": "desserts",
    "cuisine": "American",
    "difficulty": "medium",
    "prep": 80, "cook": 12, "servings": 16,
    "dietary": ["vegetarian"],
    "description": "Toffee-ish from browned butter, chewy in the middle, crisp at the edges and studded with puddles of chocolate. Allow an hour for the dough to chill.",
    "tips": "Chilling the dough for at least an hour (or up to 3 days) gives a thicker, more flavourful cookie. Scoop and freeze balls of dough and bake straight from frozen, adding 1–2 minutes.",
    "ingredients": [
      {"q": 170, "u": "g", "n": "unsalted butter"},
      {"q": 150, "u": "g", "n": "light brown sugar"},
      {"q": 100, "u": "g", "n": "caster sugar"},
      {"q": 1, "n": "egg"},
      {"q": 1, "n": "egg yolk"},
      {"q": 2, "u": "tsp", "n": "vanilla extract"},
      {"q": 250, "u": "g", "n": "plain flour"},
      {"q": 0.75, "u": "tsp", "n": "bicarbonate of soda"},
      {"q": 0.75, "u": "tsp", "n": "fine salt"},
      {"q": 200, "u": "g", "n": "dark chocolate", "note": "roughly chopped"},
      {"n": "flaky sea salt", "note": "to finish"}
    ],
    "steps": [
      {"i": "Melt the butter in a light-coloured saucepan over a medium heat. Keep swirling until it foams, then turns golden brown and smells nutty.", "t": 5},
      {"i": "Pour the butter into a large bowl, scraping in all the brown bits, and leave to cool slightly.", "t": 10},
      {"i": "Whisk both sugars into the butter, then whisk in the egg, egg yolk and vanilla until glossy."},
      {"i": "Fold in the flour, bicarbonate of soda and salt until no dry flour remains, then fold in the chocolate."},
      {"i": "Cover and chill the dough.", "t": 60},
      {"i": "Heat the oven to 180°C (160°C fan) and line two baking trays with baking paper. Roll the dough into 16 balls and space them well apart on the trays."},
      {"i": "Bake until golden at the edges but still soft in the middle.", "t": 11},
      {"i": "Sprinkle with flaky salt and leave on the tray for 10 minutes to firm up before moving to a wire rack."}
    ]
  },
  {
    "title": "One-Bowl Banana Bread",
    "category": "baking",
    "cuisine": "American",
    "difficulty": "easy",
    "prep": 15, "cook": 60, "servings": 10,
    "dietary": ["vegetarian"],
    "description": "Moist, tender and deeply banana-y. The best use for the spotty bananas in your fruit bowl.",
    "tips": "The blacker the bananas, the sweeter the loaf. Fold in 75 g chopped walnuts or chocolate chips with the flour if you like. Keeps well wrapped for 4 days.",
    "ingredients": [
      {"q": 3, "n": "very ripe bananas", "note": "about 350 g peeled"},
      {"q": 75, "u": "g", "n": "unsalted butter", "note": "melted"},
      {"q": 150, "u": "g", "n": "light brown sugar"},
      {"q": 1, "n": "egg", "note": "beaten"},
      {"q": 1, "u": "tsp", "n": "vanilla extract"},
      {"q": 1, "u": "tsp", "n": "bicarbonate of soda"},
      {"q": 0.25, "u": "tsp", "n": "fine salt"},
      {"q": 1, "u": "tsp", "n": "ground cinnamon"},
      {"q": 190, "u": "g", "n": "plain flour"}
    ],
    "steps": [
      {"i": "Heat the oven to 180°C (160°C fan). Grease and line a 900 g (2 lb) loaf tin."},
      {"i": "Mash the bananas in a large bowl with a fork until mostly smooth."},
      {"i": "Stir in the melted butter, then the sugar, egg and vanilla."},
      {"i": "Sprinkle the bicarbonate of soda, salt and cinnamon over the mixture and stir in, then fold in the flour until just combined."},
      {"i": "Scrape into the tin and bake until risen, golden and a skewer inserted into the middle comes out clean.", "t": 55},
      {"i": "Leave in the tin for 10 minutes, then turn out onto a wire rack to cool completely before slicing."}
    ]
  },
  {
    "title": "Chunky Lime Guacamole",
    "category": "snacks",
    "cuisine": "Mexican",
    "difficulty": "easy",
    "prep": 10, "cook": 0, "servings": 4,
    "dietary": ["vegan", "vegetarian", "gluten-free", "dairy-free", "nut-free"],
    "description": "Bright, chunky and made just before eating. Bring tortilla chips and friends.",
    "tips": "Ripe avocados yield slightly when pressed near the stem. To stop leftovers browning, press cling film directly onto the surface.",
    "ingredients": [
      {"q": 3, "n": "ripe avocados"},
      {"q": 1, "n": "lime", "note": "juiced"},
      {"q": 0.5, "n": "small red onion", "note": "finely chopped"},
      {"q": 1, "n": "jalapeño", "note": "deseeded and finely chopped"},
      {"q": 1, "n": "tomato", "note": "deseeded and diced"},
      {"q": 1, "u": "handful", "n": "fresh coriander", "note": "chopped"},
      {"q": 0.5, "u": "tsp", "n": "fine salt"},
      {"n": "tortilla chips", "note": "to serve"}
    ],
    "steps": [
      {"i": "Halve and stone the avocados and scoop the flesh into a bowl."},
      {"i": "Add the lime juice and salt and mash roughly with a fork, leaving plenty of texture."},
      {"i": "Fold in the onion, jalapeño, tomato and coriander."},
      {"i": "Taste, adding more lime or salt as needed, and serve straight away with tortilla chips."}
    ]
  },
  {
    "title": "Fresh Mint Lemonade",
    "category": "drinks",
    "cuisine": "Mediterranean",
    "difficulty": "easy",
    "prep": 30, "cook": 5, "servings": 6,
    "dietary": ["vegan", "vegetarian", "gluten-free", "dairy-free", "nut-free"],
    "description": "Sharp, sweet and properly refreshing. Make a jug for a warm afternoon.",
    "tips": "Swap still water for sparkling for a fizzy version. The syrup keeps in the fridge for up to 2 weeks.",
    "ingredients": [
      {"q": 150, "u": "g", "n": "caster sugar"},
      {"q": 150, "u": "ml", "n": "water"},
      {"q": 1, "u": "handful", "n": "fresh mint", "note": "plus extra to serve"},
      {"q": 6, "n": "lemons", "note": "juiced (about 250 ml)"},
      {"q": 1, "u": "l", "n": "cold water"},
      {"n": "ice"}
    ],
    "steps": [
      {"i": "Put the sugar and 150 ml water in a small pan over a low heat and stir until the sugar dissolves. Bring to a simmer for 1 minute.", "t": 5},
      {"i": "Take off the heat, add the mint and leave to infuse and cool.", "t": 20},
      {"i": "Strain the syrup into a large jug, pressing on the mint, then stir in the lemon juice and cold water."},
      {"i": "Taste and adjust with more water or lemon, then serve over ice with fresh mint."}
    ]
  }
]
$json$;
begin
  -- Editorial account. Empty password: it can't be signed in to.
  insert into auth.users (
    instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, recovery_token, email_change_token_new, email_change
  ) values (
    '00000000-0000-0000-0000-000000000000', kitchen_id, 'authenticated', 'authenticated',
    'kitchen@savour.invalid', '', now(),
    '{"provider":"email","providers":["email"]}',
    '{"username":"savourkitchen","display_name":"Savour Kitchen"}',
    now(), now(), '', '', '', ''
  ) on conflict (id) do nothing;

  update public.profiles
  set bio = 'Recipes tested and loved by the Savour team. Start here, then make them your own.',
      location = 'The Savour test kitchen'
  where id = kitchen_id;

  for rec in select * from jsonb_array_elements(recipes) loop
    if exists (select 1 from public.recipes where author_id = kitchen_id and title = rec ->> 'title') then
      continue;
    end if;

    rid := gen_random_uuid();

    insert into public.recipes (
      id, author_id, slug, title, description, category_id, cuisine, difficulty,
      prep_minutes, cook_minutes, servings, dietary_tags, tips, status
    ) values (
      rid, kitchen_id,
      public.slugify(rec ->> 'title') || '-' || left(replace(rid::text, '-', ''), 6),
      rec ->> 'title',
      rec ->> 'description',
      (select id from public.categories where slug = rec ->> 'category'),
      rec ->> 'cuisine',
      (rec ->> 'difficulty')::public.recipe_difficulty,
      (rec ->> 'prep')::int,
      (rec ->> 'cook')::int,
      (rec ->> 'servings')::int,
      array(select jsonb_array_elements_text(rec -> 'dietary')),
      rec ->> 'tips',
      'published'
    );

    insert into public.recipe_ingredients (recipe_id, position, group_label, quantity, unit, name, note)
    select rid, (e.ord - 1)::int, e.v ->> 'group', (e.v ->> 'q')::numeric, e.v ->> 'u', e.v ->> 'n', e.v ->> 'note'
    from jsonb_array_elements(rec -> 'ingredients') with ordinality as e(v, ord);

    insert into public.recipe_steps (recipe_id, position, instruction, timer_minutes)
    select rid, (e.ord - 1)::int, e.v ->> 'i', (e.v ->> 't')::int
    from jsonb_array_elements(rec -> 'steps') with ordinality as e(v, ord);

    perform public.refresh_recipe_search(rid);
  end loop;
end
$seed$;
