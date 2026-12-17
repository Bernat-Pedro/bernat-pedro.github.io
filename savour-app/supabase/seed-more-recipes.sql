-- =============================================================================
-- Savour — 38 more starter recipes (brings the Savour Kitchen collection to 50)
-- Run in the Supabase SQL editor AFTER the schema. Safe to run more than once:
-- recipes that already exist (same title) are skipped.
-- =============================================================================

do $seed$
declare
  kitchen_id constant uuid := '00000000-0000-4000-8000-000000005a70';
  rec        jsonb;
  rid        uuid;
  added      int := 0;
  recipes    jsonb := $json$
[
 {
  "title": "Overnight Oats with Berries",
  "category": "breakfast",
  "cuisine": "European",
  "difficulty": "easy",
  "prep": 245,
  "cook": 0,
  "servings": 2,
  "dietary": [
   "vegetarian"
  ],
  "description": "Five minutes the night before, and breakfast is waiting for you in the morning. Creamy, gently sweet and endlessly adaptable.",
  "tips": "Keeps in the fridge for up to 3 days, so make a few jars at once. Use oat or almond milk and coconut yogurt to make it vegan. Oats are naturally gluten-free but often processed with wheat, so look for certified gluten-free oats if you need them.",
  "ingredients": [
   {
    "q": 100,
    "u": "g",
    "n": "rolled oats"
   },
   {
    "q": 240,
    "u": "ml",
    "n": "milk"
   },
   {
    "q": 120,
    "u": "g",
    "n": "greek yogurt"
   },
   {
    "q": 1,
    "u": "tbsp",
    "n": "chia seeds"
   },
   {
    "q": 1,
    "u": "tbsp",
    "n": "honey",
    "note": "or maple syrup"
   },
   {
    "q": 0.5,
    "u": "tsp",
    "n": "vanilla extract"
   },
   {
    "q": 1,
    "u": "pinch",
    "n": "salt"
   },
   {
    "q": 150,
    "u": "g",
    "n": "mixed berries",
    "note": "fresh or frozen"
   }
  ],
  "steps": [
   {
    "i": "Stir the oats, milk, yogurt, chia seeds, honey, vanilla and salt together in a bowl until well mixed."
   },
   {
    "i": "Divide between two jars or bowls, cover and refrigerate overnight, or for at least 4 hours, until thick and creamy.",
    "t": 240
   },
   {
    "i": "In the morning, stir, loosen with a splash of milk if you like, and top with the berries."
   }
  ]
 },
 {
  "title": "Cinnamon French Toast",
  "category": "breakfast",
  "cuisine": "French",
  "difficulty": "easy",
  "prep": 5,
  "cook": 12,
  "servings": 2,
  "dietary": [
   "vegetarian"
  ],
  "description": "Golden and crisp outside, soft and custardy in the middle. Slightly stale bread works best, so this is the perfect use for yesterday's loaf.",
  "tips": "Brioche or challah give the richest result, but any thick-sliced white bread works. Keep the heat at medium so the centre cooks through before the outside burns.",
  "ingredients": [
   {
    "q": 3,
    "n": "eggs"
   },
   {
    "q": 150,
    "u": "ml",
    "n": "milk"
   },
   {
    "q": 1,
    "u": "tbsp",
    "n": "caster sugar"
   },
   {
    "q": 1,
    "u": "tsp",
    "n": "ground cinnamon"
   },
   {
    "q": 0.5,
    "u": "tsp",
    "n": "vanilla extract"
   },
   {
    "q": 1,
    "u": "pinch",
    "n": "salt"
   },
   {
    "q": 4,
    "u": "slices",
    "n": "brioche",
    "note": "about 2 cm thick"
   },
   {
    "q": 25,
    "u": "g",
    "n": "unsalted butter"
   },
   {
    "n": "maple syrup and berries",
    "note": "to serve"
   }
  ],
  "steps": [
   {
    "i": "Whisk the eggs, milk, sugar, cinnamon, vanilla and salt together in a wide, shallow dish."
   },
   {
    "i": "Lay the bread in the egg mixture and leave for about 20 seconds per side, so it soaks up the custard without falling apart."
   },
   {
    "i": "Melt half the butter in a large frying pan over a medium heat. Add two slices and cook until deep golden underneath.",
    "t": 3
   },
   {
    "i": "Flip and cook the other side until golden and the centre feels set when pressed.",
    "t": 3
   },
   {
    "i": "Repeat with the remaining butter and bread, and serve hot with maple syrup and berries."
   }
  ]
 },
 {
  "title": "Avocado Toast with Poached Eggs",
  "category": "breakfast",
  "cuisine": "Australian",
  "difficulty": "medium",
  "prep": 5,
  "cook": 10,
  "servings": 2,
  "dietary": [
   "vegetarian",
   "dairy-free"
  ],
  "description": "Smashed avocado with lemon and chilli on crisp sourdough, topped with a perfectly runny poached egg.",
  "tips": "The fresher the egg, the neater it poaches. Crack each egg into a small cup first, so you can slide it gently into the water.",
  "ingredients": [
   {
    "q": 1,
    "n": "ripe avocado"
   },
   {
    "q": 0.5,
    "n": "lemon",
    "note": "juiced"
   },
   {
    "q": 0.25,
    "u": "tsp",
    "n": "chilli flakes"
   },
   {
    "q": 2,
    "u": "slices",
    "n": "sourdough bread"
   },
   {
    "q": 2,
    "n": "eggs"
   },
   {
    "q": 1,
    "u": "tsp",
    "n": "white wine vinegar"
   },
   {
    "n": "salt and black pepper"
   }
  ],
  "steps": [
   {
    "i": "Bring a deep pan of water to a gentle simmer and add the vinegar."
   },
   {
    "i": "Mash the avocado with the lemon juice, chilli flakes and a good pinch of salt and pepper."
   },
   {
    "i": "Toast the sourdough."
   },
   {
    "i": "Stir the simmering water to create a gentle whirlpool, then slide in the eggs one at a time. Poach until the whites are set and the yolks still soft.",
    "t": 3
   },
   {
    "i": "Spread the avocado over the toast, lift the eggs out with a slotted spoon, drain briefly on kitchen paper and place on top. Season and serve."
   }
  ]
 },
 {
  "title": "Chicken Fajitas",
  "category": "mains",
  "cuisine": "Mexican",
  "difficulty": "easy",
  "prep": 15,
  "cook": 15,
  "servings": 4,
  "dietary": [
   "dairy-free",
   "high-protein"
  ],
  "description": "Sizzling strips of spiced chicken with sweet peppers and onions, wrapped in warm tortillas. Everyone builds their own.",
  "tips": "Get the pan really hot so the chicken and peppers char rather than stew. Serve with soured cream, guacamole and salsa for a full spread (the soured cream means it is no longer dairy-free).",
  "ingredients": [
   {
    "q": 500,
    "u": "g",
    "n": "chicken breast",
    "note": "cut into thin strips"
   },
   {
    "q": 2,
    "n": "peppers",
    "note": "any colour, deseeded and sliced"
   },
   {
    "q": 1,
    "n": "onion",
    "note": "sliced"
   },
   {
    "q": 2,
    "u": "tbsp",
    "n": "vegetable oil"
   },
   {
    "q": 1,
    "u": "tsp",
    "n": "smoked paprika"
   },
   {
    "q": 1,
    "u": "tsp",
    "n": "ground cumin"
   },
   {
    "q": 0.5,
    "u": "tsp",
    "n": "chilli powder"
   },
   {
    "q": 0.5,
    "u": "tsp",
    "n": "garlic powder"
   },
   {
    "q": 1,
    "n": "lime",
    "note": "juiced"
   },
   {
    "q": 8,
    "n": "flour tortillas"
   },
   {
    "n": "salt"
   },
   {
    "n": "soured cream, guacamole and salsa",
    "note": "to serve"
   }
  ],
  "steps": [
   {
    "i": "Toss the chicken with half the oil, the paprika, cumin, chilli powder, garlic powder and a good pinch of salt."
   },
   {
    "i": "Heat the remaining oil in a large frying pan over a high heat. Add the peppers and onion and cook until softened and charred in places, then tip onto a plate.",
    "t": 5
   },
   {
    "i": "Add the chicken to the hot pan in a single layer and cook, turning now and then, until golden and cooked through with no pink inside.",
    "t": 7
   },
   {
    "i": "Return the vegetables to the pan, squeeze over the lime juice and toss together."
   },
   {
    "i": "Warm the tortillas in a dry pan or the microwave, and serve everything at the table."
   }
  ]
 },
 {
  "title": "Chilli con Carne",
  "category": "mains",
  "cuisine": "Tex-Mex",
  "difficulty": "easy",
  "prep": 15,
  "cook": 60,
  "servings": 4,
  "dietary": [
   "dairy-free",
   "high-protein"
  ],
  "description": "A rich, gently smoky beef and bean chilli that only gets better the next day. Made for big bowls and rice.",
  "tips": "Freezes brilliantly for up to 3 months. For more heat, add a chopped fresh chilli with the onion. A square of dark chocolate stirred in at the end adds lovely depth.",
  "ingredients": [
   {
    "q": 1,
    "u": "tbsp",
    "n": "olive oil"
   },
   {
    "q": 1,
    "n": "onion",
    "note": "finely chopped"
   },
   {
    "q": 1,
    "n": "red pepper",
    "note": "deseeded and chopped"
   },
   {
    "q": 2,
    "u": "cloves",
    "n": "garlic",
    "note": "crushed"
   },
   {
    "q": 500,
    "u": "g",
    "n": "beef mince"
   },
   {
    "q": 2,
    "u": "tsp",
    "n": "ground cumin"
   },
   {
    "q": 2,
    "u": "tsp",
    "n": "mild chilli powder"
   },
   {
    "q": 1,
    "u": "tsp",
    "n": "smoked paprika"
   },
   {
    "q": 1,
    "u": "tsp",
    "n": "dried oregano"
   },
   {
    "q": 2,
    "u": "tbsp",
    "n": "tomato purée"
   },
   {
    "q": 400,
    "u": "g",
    "n": "chopped tomatoes",
    "note": "1 tin"
   },
   {
    "q": 400,
    "u": "g",
    "n": "kidney beans",
    "note": "1 tin, drained and rinsed"
   },
   {
    "q": 250,
    "u": "ml",
    "n": "beef stock"
   },
   {
    "n": "salt and black pepper"
   },
   {
    "n": "rice",
    "note": "to serve"
   }
  ],
  "steps": [
   {
    "i": "Heat the oil in a large, heavy pan over a medium heat. Cook the onion and pepper until soft.",
    "t": 8
   },
   {
    "i": "Add the garlic and cook for 1 minute, then add the mince. Turn up the heat and cook, breaking it up with a spoon, until browned all over.",
    "t": 6
   },
   {
    "i": "Stir in the cumin, chilli powder, paprika, oregano and tomato purée and cook for 1 minute."
   },
   {
    "i": "Add the tomatoes, beans and stock, season and bring to the boil. Lower the heat, cover with the lid slightly ajar and simmer gently, stirring now and then, until thick and rich.",
    "t": 45
   },
   {
    "i": "Taste, adjust the seasoning and serve with rice."
   }
  ]
 },
 {
  "title": "Thai Green Chicken Curry",
  "category": "mains",
  "cuisine": "Thai",
  "difficulty": "easy",
  "prep": 10,
  "cook": 20,
  "servings": 4,
  "dietary": [
   "dairy-free",
   "high-protein"
  ],
  "description": "Fragrant, creamy and fresh with basil and lime. Faster than a takeaway, and you control the heat.",
  "tips": "Curry pastes vary a lot in heat, so start with 2 tablespoons and add more to taste. Thai basil is traditional, but ordinary basil is fine.",
  "ingredients": [
   {
    "q": 1,
    "u": "tbsp",
    "n": "vegetable oil"
   },
   {
    "q": 3,
    "u": "tbsp",
    "n": "green curry paste"
   },
   {
    "q": 500,
    "u": "g",
    "n": "boneless chicken thighs",
    "note": "cut into bite-sized pieces"
   },
   {
    "q": 400,
    "u": "ml",
    "n": "coconut milk",
    "note": "1 tin"
   },
   {
    "q": 200,
    "u": "ml",
    "n": "chicken stock"
   },
   {
    "q": 1,
    "u": "tbsp",
    "n": "fish sauce"
   },
   {
    "q": 1,
    "u": "tsp",
    "n": "light brown sugar"
   },
   {
    "q": 150,
    "u": "g",
    "n": "green beans",
    "note": "trimmed and halved"
   },
   {
    "q": 1,
    "u": "handful",
    "n": "fresh basil leaves"
   },
   {
    "q": 1,
    "n": "lime",
    "note": "juiced"
   },
   {
    "n": "jasmine rice",
    "note": "to serve"
   }
  ],
  "steps": [
   {
    "i": "Heat the oil in a wok or large pan over a medium heat. Fry the curry paste, stirring, until fragrant.",
    "t": 1
   },
   {
    "i": "Add the chicken and stir to coat in the paste. Cook until it is no longer pink on the outside.",
    "t": 3
   },
   {
    "i": "Pour in the coconut milk and stock, add the fish sauce and sugar, and bring to a simmer. Cook gently until the chicken is cooked through.",
    "t": 10
   },
   {
    "i": "Add the green beans and simmer until just tender.",
    "t": 4
   },
   {
    "i": "Take off the heat, stir in the basil and lime juice, taste for seasoning (more fish sauce for salt, more lime for sharpness) and serve with rice."
   }
  ]
 },
 {
  "title": "Shepherd's Pie",
  "category": "mains",
  "cuisine": "British",
  "difficulty": "medium",
  "prep": 20,
  "cook": 60,
  "servings": 4,
  "dietary": [
   "high-protein"
  ],
  "description": "Savoury lamb and vegetables in a rich gravy, under a blanket of fluffy mash with crisp golden ridges.",
  "tips": "Made with beef mince instead of lamb, it becomes a cottage pie. Assemble it up to a day ahead and keep it in the fridge; bake for an extra 10 to 15 minutes from cold.",
  "ingredients": [
   {
    "q": 1,
    "u": "tbsp",
    "n": "olive oil"
   },
   {
    "q": 1,
    "n": "onion",
    "note": "finely chopped"
   },
   {
    "q": 2,
    "n": "carrots",
    "note": "finely diced"
   },
   {
    "q": 500,
    "u": "g",
    "n": "lamb mince"
   },
   {
    "q": 1,
    "u": "tbsp",
    "n": "plain flour"
   },
   {
    "q": 2,
    "u": "tbsp",
    "n": "tomato purée"
   },
   {
    "q": 1,
    "u": "tbsp",
    "n": "Worcestershire sauce"
   },
   {
    "q": 400,
    "u": "ml",
    "n": "lamb or beef stock"
   },
   {
    "q": 1,
    "u": "tsp",
    "n": "dried thyme"
   },
   {
    "n": "salt and black pepper"
   },
   {
    "q": 1,
    "u": "kg",
    "n": "floury potatoes",
    "note": "such as Maris Piper, peeled and chopped",
    "group": "For the mash"
   },
   {
    "q": 50,
    "u": "g",
    "n": "butter",
    "group": "For the mash"
   },
   {
    "q": 75,
    "u": "ml",
    "n": "milk",
    "group": "For the mash"
   }
  ],
  "steps": [
   {
    "i": "Heat the oil in a large pan and cook the onion and carrots over a medium heat until soft.",
    "t": 8
   },
   {
    "i": "Add the lamb, turn up the heat and cook until browned, breaking it up as it cooks. Spoon off any excess fat.",
    "t": 6
   },
   {
    "i": "Stir in the flour and tomato purée for 1 minute, then add the Worcestershire sauce, stock and thyme. Season, bring to the boil and simmer until thick and glossy.",
    "t": 20
   },
   {
    "i": "Meanwhile, boil the potatoes in salted water until completely tender.",
    "t": 15
   },
   {
    "i": "Heat the oven to 200°C (180°C fan). Drain the potatoes well, then mash with the butter and milk until smooth. Season generously."
   },
   {
    "i": "Spoon the lamb into an ovenproof dish, top with the mash and rough up the surface with a fork."
   },
   {
    "i": "Bake until bubbling at the edges and golden on top.",
    "t": 25
   },
   {
    "i": "Leave to stand for 5 minutes before serving."
   }
  ]
 },
 {
  "title": "Sticky Teriyaki Chicken",
  "category": "mains",
  "cuisine": "Japanese",
  "difficulty": "easy",
  "prep": 10,
  "cook": 15,
  "servings": 4,
  "dietary": [
   "dairy-free",
   "high-protein"
  ],
  "description": "Juicy chicken thighs in a glossy, sweet and savoury glaze. On the table in under half an hour.",
  "tips": "Use tamari instead of soy sauce to make it gluten-free. The sauce thickens quickly once the cornflour goes in, so keep stirring.",
  "ingredients": [
   {
    "q": 600,
    "u": "g",
    "n": "boneless chicken thighs",
    "note": "cut into bite-sized pieces"
   },
   {
    "q": 1,
    "u": "tbsp",
    "n": "vegetable oil"
   },
   {
    "q": 4,
    "u": "tbsp",
    "n": "soy sauce"
   },
   {
    "q": 2,
    "u": "tbsp",
    "n": "mirin"
   },
   {
    "q": 2,
    "u": "tbsp",
    "n": "honey"
   },
   {
    "q": 1,
    "u": "tbsp",
    "n": "rice vinegar"
   },
   {
    "q": 2,
    "u": "cloves",
    "n": "garlic",
    "note": "grated"
   },
   {
    "q": 1,
    "u": "tsp",
    "n": "fresh ginger",
    "note": "grated"
   },
   {
    "q": 1,
    "u": "tsp",
    "n": "cornflour",
    "note": "mixed with 1 tbsp cold water"
   },
   {
    "n": "sesame seeds and sliced spring onions",
    "note": "to serve"
   },
   {
    "n": "steamed rice",
    "note": "to serve"
   }
  ],
  "steps": [
   {
    "i": "Mix the soy sauce, mirin, honey, rice vinegar, garlic and ginger in a jug."
   },
   {
    "i": "Heat the oil in a large frying pan over a medium-high heat. Add the chicken and cook, turning occasionally, until golden and cooked through.",
    "t": 8
   },
   {
    "i": "Pour in the sauce and let it bubble for 2 minutes, stirring to coat the chicken."
   },
   {
    "i": "Stir in the cornflour mixture and cook until the sauce is thick and glossy.",
    "t": 1
   },
   {
    "i": "Scatter with sesame seeds and spring onions and serve with rice."
   }
  ]
 },
 {
  "title": "Chicken and Chorizo Paella",
  "category": "mains",
  "cuisine": "Spanish",
  "difficulty": "medium",
  "prep": 15,
  "cook": 40,
  "servings": 4,
  "dietary": [
   "dairy-free",
   "high-protein"
  ],
  "description": "Smoky chorizo, tender chicken and saffron-scented rice, cooked in one wide pan. Don't stir it at the end: the crispy layer on the bottom (the socarrat) is the best part.",
  "tips": "Bomba or Calasparra rice absorbs lots of stock while keeping its shape; risotto rice will be creamier. If you don't have saffron, add an extra ½ tsp of paprika for colour.",
  "ingredients": [
   {
    "q": 3,
    "u": "tbsp",
    "n": "olive oil"
   },
   {
    "q": 4,
    "n": "boneless chicken thighs",
    "note": "cut into chunks"
   },
   {
    "q": 100,
    "u": "g",
    "n": "chorizo",
    "note": "sliced"
   },
   {
    "q": 1,
    "n": "onion",
    "note": "finely chopped"
   },
   {
    "q": 1,
    "n": "red pepper",
    "note": "deseeded and sliced"
   },
   {
    "q": 2,
    "u": "cloves",
    "n": "garlic",
    "note": "chopped"
   },
   {
    "q": 1,
    "u": "tsp",
    "n": "smoked paprika"
   },
   {
    "q": 1,
    "u": "pinch",
    "n": "saffron",
    "note": "soaked in 2 tbsp hot water"
   },
   {
    "q": 300,
    "u": "g",
    "n": "paella rice",
    "note": "such as bomba"
   },
   {
    "q": 900,
    "u": "ml",
    "n": "chicken stock",
    "note": "hot"
   },
   {
    "q": 100,
    "u": "g",
    "n": "frozen peas"
   },
   {
    "q": 1,
    "n": "lemon",
    "note": "cut into wedges"
   },
   {
    "n": "salt"
   },
   {
    "n": "flat-leaf parsley",
    "note": "to serve, chopped"
   }
  ],
  "steps": [
   {
    "i": "Heat the oil in a paella pan or large, wide frying pan over a medium-high heat. Season the chicken, add it with the chorizo and fry until golden all over. Lift out onto a plate.",
    "t": 6
   },
   {
    "i": "Add the onion and pepper to the red oil left in the pan and cook until soft.",
    "t": 6
   },
   {
    "i": "Stir in the garlic and paprika for 1 minute, then add the rice and stir to coat it in the oil."
   },
   {
    "i": "Pour in the hot stock and saffron with its water, return the chicken and chorizo, season with salt and stir once. Bring to the boil, then simmer without stirring.",
    "t": 15
   },
   {
    "i": "Scatter over the peas and keep cooking, still without stirring, until the rice is tender and the stock absorbed. For a crispy base, turn up the heat for the last 2 minutes until you hear it crackle.",
    "t": 8
   },
   {
    "i": "Take off the heat, cover with a clean tea towel and leave to rest for 5 minutes. Serve with lemon wedges and parsley."
   }
  ]
 },
 {
  "title": "Spaghetti Carbonara",
  "category": "pasta",
  "cuisine": "Italian",
  "difficulty": "medium",
  "prep": 5,
  "cook": 15,
  "servings": 2,
  "dietary": [
   "high-protein"
  ],
  "description": "The Roman original: no cream, just eggs, cheese, crisp pork and plenty of black pepper, tossed into a silky sauce.",
  "tips": "The key is to take the pan off the heat before adding the eggs, so they thicken into a sauce instead of scrambling. Guanciale is traditional; pancetta or smoked bacon lardons work well too.",
  "ingredients": [
   {
    "q": 200,
    "u": "g",
    "n": "spaghetti"
   },
   {
    "q": 100,
    "u": "g",
    "n": "guanciale or pancetta",
    "note": "cut into small strips"
   },
   {
    "q": 1,
    "n": "egg"
   },
   {
    "q": 2,
    "n": "egg yolks"
   },
   {
    "q": 50,
    "u": "g",
    "n": "pecorino romano",
    "note": "finely grated, plus extra to serve"
   },
   {
    "q": 1,
    "u": "tsp",
    "n": "black pepper",
    "note": "freshly and coarsely ground"
   },
   {
    "n": "salt"
   }
  ],
  "steps": [
   {
    "i": "Bring a large pan of salted water to the boil and cook the spaghetti until al dente.",
    "t": 9
   },
   {
    "i": "Meanwhile, cook the guanciale in a large dry frying pan over a medium heat until the fat has melted and it is crisp. Take off the heat.",
    "t": 6
   },
   {
    "i": "Whisk the egg, yolks, pecorino and black pepper together in a bowl."
   },
   {
    "i": "Scoop out a mugful of pasta water, then drain the spaghetti and add it to the frying pan with the guanciale. Toss, then leave for 1 minute so the pan cools slightly."
   },
   {
    "i": "Pour in the egg mixture with a splash of pasta water and toss quickly and continuously until it becomes a creamy, glossy sauce. Add more water, a little at a time, if it looks thick."
   },
   {
    "i": "Serve straight away with extra pecorino and black pepper."
   }
  ]
 },
 {
  "title": "Penne all'Arrabbiata",
  "category": "pasta",
  "cuisine": "Italian",
  "difficulty": "easy",
  "prep": 5,
  "cook": 20,
  "servings": 4,
  "dietary": [
   "vegan",
   "vegetarian",
   "dairy-free",
   "nut-free"
  ],
  "description": "Angry pasta: a fiery, garlicky tomato sauce that comes together while the penne cooks.",
  "tips": "Adjust the chilli to your taste. A spoonful of the pasta water helps the sauce cling to every tube.",
  "ingredients": [
   {
    "q": 350,
    "u": "g",
    "n": "penne"
   },
   {
    "q": 3,
    "u": "tbsp",
    "n": "extra virgin olive oil"
   },
   {
    "q": 3,
    "u": "cloves",
    "n": "garlic",
    "note": "thinly sliced"
   },
   {
    "q": 1,
    "u": "tsp",
    "n": "chilli flakes"
   },
   {
    "q": 400,
    "u": "g",
    "n": "chopped tomatoes",
    "note": "1 tin"
   },
   {
    "q": 1,
    "u": "handful",
    "n": "flat-leaf parsley",
    "note": "chopped"
   },
   {
    "n": "salt"
   }
  ],
  "steps": [
   {
    "i": "Heat the oil in a large frying pan over a low heat. Add the garlic and chilli flakes and cook gently until the garlic is pale golden.",
    "t": 3
   },
   {
    "i": "Add the tomatoes and a pinch of salt and simmer, stirring occasionally, until thickened.",
    "t": 15
   },
   {
    "i": "Meanwhile, cook the penne in a large pan of salted water until al dente.",
    "t": 11
   },
   {
    "i": "Drain the pasta, keeping a little of the water, and toss it into the sauce with a splash of the water. Stir through the parsley and serve."
   }
  ]
 },
 {
  "title": "Pasta with Basil Pesto",
  "category": "pasta",
  "cuisine": "Italian",
  "difficulty": "easy",
  "prep": 15,
  "cook": 12,
  "servings": 4,
  "dietary": [
   "vegetarian"
  ],
  "description": "Fresh, vivid homemade pesto, a world away from the jar. Blitzed in minutes and tossed through hot pasta.",
  "tips": "Toast the pine nuts in a dry pan until just golden for a deeper flavour. Pesto keeps in the fridge for 3 days under a thin layer of oil. Traditional Parmesan is made with animal rennet, so use a vegetarian hard cheese if needed.",
  "ingredients": [
   {
    "q": 350,
    "u": "g",
    "n": "trofie or linguine"
   },
   {
    "q": 50,
    "u": "g",
    "n": "fresh basil leaves"
   },
   {
    "q": 40,
    "u": "g",
    "n": "pine nuts"
   },
   {
    "q": 1,
    "u": "clove",
    "n": "garlic"
   },
   {
    "q": 50,
    "u": "g",
    "n": "parmesan",
    "note": "finely grated, plus extra to serve"
   },
   {
    "q": 120,
    "u": "ml",
    "n": "extra virgin olive oil"
   },
   {
    "n": "salt"
   }
  ],
  "steps": [
   {
    "i": "Put the basil, pine nuts, garlic and a pinch of salt in a food processor and pulse until finely chopped."
   },
   {
    "i": "With the motor running, slowly pour in the olive oil, then add the parmesan and pulse briefly to combine."
   },
   {
    "i": "Cook the pasta in a large pan of well-salted water until al dente.",
    "t": 11
   },
   {
    "i": "Drain, keeping a mugful of the water. Toss the pasta with the pesto and enough pasta water to make it glossy. Serve with extra parmesan."
   }
  ]
 },
 {
  "title": "Baked Macaroni Cheese",
  "category": "pasta",
  "cuisine": "British",
  "difficulty": "easy",
  "prep": 10,
  "cook": 35,
  "servings": 4,
  "dietary": [
   "vegetarian"
  ],
  "description": "A properly cheesy sauce, tender pasta and a crunchy golden top. Comfort food at its best.",
  "tips": "Use a strong, mature cheddar for the most flavour. Warm the milk first and the sauce will come together faster and without lumps.",
  "ingredients": [
   {
    "q": 300,
    "u": "g",
    "n": "macaroni"
   },
   {
    "q": 50,
    "u": "g",
    "n": "butter"
   },
   {
    "q": 50,
    "u": "g",
    "n": "plain flour"
   },
   {
    "q": 600,
    "u": "ml",
    "n": "milk",
    "note": "warmed"
   },
   {
    "q": 1,
    "u": "tsp",
    "n": "Dijon mustard"
   },
   {
    "q": 200,
    "u": "g",
    "n": "mature cheddar",
    "note": "grated"
   },
   {
    "q": 30,
    "u": "g",
    "n": "parmesan",
    "note": "grated"
   },
   {
    "q": 30,
    "u": "g",
    "n": "breadcrumbs"
   },
   {
    "n": "salt and black pepper"
   }
  ],
  "steps": [
   {
    "i": "Heat the oven to 200°C (180°C fan). Cook the macaroni in salted water for 2 minutes less than the packet says, then drain.",
    "t": 8
   },
   {
    "i": "Meanwhile, melt the butter in a saucepan over a medium heat, stir in the flour and cook for 1 minute."
   },
   {
    "i": "Gradually whisk in the warm milk until smooth, then simmer, stirring, until thickened.",
    "t": 5
   },
   {
    "i": "Take off the heat and stir in the mustard and most of the cheddar until melted. Season."
   },
   {
    "i": "Stir the macaroni into the sauce and tip into an ovenproof dish. Scatter over the remaining cheddar, the parmesan and the breadcrumbs."
   },
   {
    "i": "Bake until bubbling and golden.",
    "t": 20
   }
  ]
 },
 {
  "title": "Andalusian Gazpacho",
  "category": "soups",
  "cuisine": "Spanish",
  "difficulty": "easy",
  "prep": 135,
  "cook": 0,
  "servings": 4,
  "dietary": [
   "vegan",
   "vegetarian",
   "dairy-free",
   "nut-free"
  ],
  "description": "Chilled, silky and full of summer. Made with the ripest tomatoes, it tastes like a Spanish afternoon.",
  "tips": "Chill for at least 2 hours before serving: it needs to be really cold. Leave out the bread to make it gluten-free. Keeps for 2 days in the fridge.",
  "ingredients": [
   {
    "q": 1,
    "u": "kg",
    "n": "ripe tomatoes",
    "note": "roughly chopped"
   },
   {
    "q": 0.5,
    "n": "cucumber",
    "note": "peeled and chopped"
   },
   {
    "q": 1,
    "n": "green pepper",
    "note": "deseeded and chopped"
   },
   {
    "q": 0.25,
    "n": "onion",
    "note": "chopped"
   },
   {
    "q": 1,
    "u": "clove",
    "n": "garlic"
   },
   {
    "q": 50,
    "u": "g",
    "n": "stale white bread",
    "note": "crusts removed (optional)"
   },
   {
    "q": 4,
    "u": "tbsp",
    "n": "extra virgin olive oil"
   },
   {
    "q": 2,
    "u": "tbsp",
    "n": "sherry vinegar"
   },
   {
    "q": 1,
    "u": "tsp",
    "n": "salt"
   },
   {
    "q": 150,
    "u": "ml",
    "n": "cold water"
   }
  ],
  "steps": [
   {
    "i": "Put the tomatoes, cucumber, pepper, onion, garlic and bread in a blender with the salt and vinegar. Blend until completely smooth."
   },
   {
    "i": "With the blender running, pour in the olive oil and enough cold water to get a pourable consistency."
   },
   {
    "i": "For the silkiest texture, push through a sieve. Taste and adjust the salt and vinegar."
   },
   {
    "i": "Chill until very cold.",
    "t": 120
   },
   {
    "i": "Serve in bowls or glasses with a drizzle of olive oil, and finely diced cucumber and pepper on top if you like."
   }
  ]
 },
 {
  "title": "Red Lentil Soup",
  "category": "soups",
  "cuisine": "Turkish",
  "difficulty": "easy",
  "prep": 10,
  "cook": 30,
  "servings": 4,
  "dietary": [
   "vegan",
   "vegetarian",
   "gluten-free",
   "dairy-free",
   "nut-free"
  ],
  "description": "Thick, golden and warmly spiced, with a squeeze of lemon to brighten it up. Cheap, filling and ready in about 40 minutes.",
  "tips": "Red lentils need no soaking. The soup thickens as it stands, so loosen leftovers with a little water when reheating. Check your stock is gluten-free if you need it to be.",
  "ingredients": [
   {
    "q": 2,
    "u": "tbsp",
    "n": "olive oil"
   },
   {
    "q": 1,
    "n": "onion",
    "note": "chopped"
   },
   {
    "q": 2,
    "n": "carrots",
    "note": "chopped"
   },
   {
    "q": 2,
    "u": "cloves",
    "n": "garlic",
    "note": "chopped"
   },
   {
    "q": 1,
    "u": "tsp",
    "n": "ground cumin"
   },
   {
    "q": 0.5,
    "u": "tsp",
    "n": "ground turmeric"
   },
   {
    "q": 200,
    "u": "g",
    "n": "red lentils",
    "note": "rinsed"
   },
   {
    "q": 400,
    "u": "g",
    "n": "chopped tomatoes",
    "note": "1 tin"
   },
   {
    "q": 1.2,
    "u": "l",
    "n": "vegetable stock"
   },
   {
    "q": 0.5,
    "n": "lemon",
    "note": "juiced"
   },
   {
    "n": "salt and black pepper"
   }
  ],
  "steps": [
   {
    "i": "Heat the oil in a large pan over a medium heat. Add the onion and carrots and cook until softened.",
    "t": 8
   },
   {
    "i": "Stir in the garlic, cumin and turmeric and cook for 1 minute."
   },
   {
    "i": "Add the lentils, tomatoes and stock. Bring to the boil, then simmer, stirring now and then, until the lentils have completely softened.",
    "t": 20
   },
   {
    "i": "Blend until smooth (or leave it chunky), stir in the lemon juice and season to taste."
   }
  ]
 },
 {
  "title": "Chicken Noodle Soup",
  "category": "soups",
  "cuisine": "American",
  "difficulty": "easy",
  "prep": 15,
  "cook": 35,
  "servings": 4,
  "dietary": [
   "dairy-free",
   "high-protein"
  ],
  "description": "The bowl you want when you're under the weather: a clear, golden broth with tender chicken, vegetables and soft noodles.",
  "tips": "If you're planning leftovers, cook the noodles separately and add them to each bowl, so they don't soak up all the broth.",
  "ingredients": [
   {
    "q": 1,
    "u": "tbsp",
    "n": "olive oil"
   },
   {
    "q": 1,
    "n": "onion",
    "note": "chopped"
   },
   {
    "q": 2,
    "n": "carrots",
    "note": "sliced"
   },
   {
    "q": 2,
    "u": "sticks",
    "n": "celery",
    "note": "sliced"
   },
   {
    "q": 2,
    "u": "cloves",
    "n": "garlic",
    "note": "chopped"
   },
   {
    "q": 1.5,
    "u": "l",
    "n": "chicken stock"
   },
   {
    "q": 2,
    "n": "chicken breasts",
    "note": "about 350 g"
   },
   {
    "q": 1,
    "n": "bay leaf"
   },
   {
    "q": 3,
    "u": "sprigs",
    "n": "fresh thyme"
   },
   {
    "q": 100,
    "u": "g",
    "n": "egg noodles"
   },
   {
    "q": 1,
    "u": "handful",
    "n": "flat-leaf parsley",
    "note": "chopped"
   },
   {
    "n": "salt and black pepper"
   }
  ],
  "steps": [
   {
    "i": "Heat the oil in a large pan over a medium heat. Add the onion, carrots and celery and cook until softened.",
    "t": 8
   },
   {
    "i": "Add the garlic for 1 minute, then pour in the stock, add the bay leaf and thyme and bring to a simmer."
   },
   {
    "i": "Lower in the chicken breasts and poach gently until cooked through.",
    "t": 15
   },
   {
    "i": "Lift out the chicken, shred it with two forks and remove the bay leaf and thyme stalks."
   },
   {
    "i": "Add the noodles to the broth and simmer until tender.",
    "t": 5
   },
   {
    "i": "Return the chicken, stir in the parsley, season well and serve."
   }
  ]
 },
 {
  "title": "French Onion Soup",
  "category": "soups",
  "cuisine": "French",
  "difficulty": "medium",
  "prep": 15,
  "cook": 75,
  "servings": 4,
  "dietary": [],
  "description": "Onions cooked low and slow until deeply sweet, in a rich broth under a bubbling lid of cheesy toast. Worth every minute.",
  "tips": "Don't rush the onions: the deep brown colour is where all the flavour comes from. If they start to catch, add a splash of water and scrape the pan.",
  "ingredients": [
   {
    "q": 50,
    "u": "g",
    "n": "butter"
   },
   {
    "q": 1,
    "u": "tbsp",
    "n": "olive oil"
   },
   {
    "q": 1,
    "u": "kg",
    "n": "onions",
    "note": "thinly sliced"
   },
   {
    "q": 1,
    "u": "tsp",
    "n": "sugar"
   },
   {
    "q": 2,
    "u": "cloves",
    "n": "garlic",
    "note": "chopped"
   },
   {
    "q": 1,
    "u": "tbsp",
    "n": "plain flour"
   },
   {
    "q": 150,
    "u": "ml",
    "n": "dry white wine"
   },
   {
    "q": 1.2,
    "u": "l",
    "n": "beef stock"
   },
   {
    "q": 2,
    "u": "sprigs",
    "n": "fresh thyme"
   },
   {
    "q": 4,
    "u": "slices",
    "n": "baguette"
   },
   {
    "q": 100,
    "u": "g",
    "n": "gruyère",
    "note": "grated"
   },
   {
    "n": "salt and black pepper"
   }
  ],
  "steps": [
   {
    "i": "Melt the butter with the oil in a large, heavy pan. Add the onions, sugar and a pinch of salt and cook over a low heat, stirring now and then, until deep golden brown and very soft.",
    "t": 45
   },
   {
    "i": "Add the garlic and flour and cook, stirring, for 1 minute."
   },
   {
    "i": "Pour in the wine and let it bubble for 2 minutes, scraping up the brown bits. Add the stock and thyme, then simmer.",
    "t": 20
   },
   {
    "i": "Heat the grill. Toast the baguette slices on both sides."
   },
   {
    "i": "Season the soup and remove the thyme stalks. Ladle into heatproof bowls, top each with a toast and a pile of gruyère."
   },
   {
    "i": "Grill until the cheese is melted and bubbling.",
    "t": 3
   }
  ]
 },
 {
  "title": "Caesar Salad",
  "category": "salads",
  "cuisine": "American",
  "difficulty": "easy",
  "prep": 15,
  "cook": 10,
  "servings": 4,
  "dietary": [],
  "description": "Crisp romaine, crunchy garlic croutons and a punchy, creamy dressing. Add grilled chicken to make it a meal.",
  "tips": "This dressing uses mayonnaise rather than raw egg yolk, so it is quick and safe for everyone. The anchovies are what make it a Caesar, so don't skip them.",
  "ingredients": [
   {
    "q": 2,
    "n": "romaine lettuces",
    "note": "leaves separated"
   },
   {
    "q": 100,
    "u": "g",
    "n": "ciabatta",
    "note": "torn into chunks"
   },
   {
    "q": 2,
    "u": "tbsp",
    "n": "olive oil"
   },
   {
    "q": 40,
    "u": "g",
    "n": "parmesan",
    "note": "finely grated"
   },
   {
    "n": "black pepper"
   },
   {
    "q": 4,
    "u": "tbsp",
    "n": "mayonnaise",
    "group": "For the dressing"
   },
   {
    "q": 2,
    "n": "anchovy fillets",
    "note": "finely chopped",
    "group": "For the dressing"
   },
   {
    "q": 1,
    "u": "clove",
    "n": "garlic",
    "note": "grated",
    "group": "For the dressing"
   },
   {
    "q": 1,
    "u": "tbsp",
    "n": "lemon juice",
    "group": "For the dressing"
   },
   {
    "q": 1,
    "u": "tsp",
    "n": "Dijon mustard",
    "group": "For the dressing"
   },
   {
    "q": 2,
    "u": "tsp",
    "n": "Worcestershire sauce",
    "group": "For the dressing"
   }
  ],
  "steps": [
   {
    "i": "Heat the oven to 200°C (180°C fan). Toss the ciabatta with the olive oil and a pinch of salt, spread on a tray and bake until golden and crisp.",
    "t": 10
   },
   {
    "i": "Whisk the mayonnaise, anchovies, garlic, lemon juice, mustard and Worcestershire sauce with half the parmesan. Loosen with a splash of water to make a pourable dressing, and season with pepper."
   },
   {
    "i": "Toss the lettuce with the dressing, then scatter over the croutons and the remaining parmesan."
   }
  ]
 },
 {
  "title": "Tomato and Mozzarella Caprese",
  "category": "salads",
  "cuisine": "Italian",
  "difficulty": "easy",
  "prep": 10,
  "cook": 0,
  "servings": 4,
  "dietary": [
   "vegetarian",
   "gluten-free",
   "nut-free"
  ],
  "description": "Three ingredients and good olive oil. Only make it when tomatoes are at their very best.",
  "tips": "Take the tomatoes and mozzarella out of the fridge 30 minutes before serving: cold kills their flavour. Strict vegetarians: check the mozzarella is made with vegetarian rennet.",
  "ingredients": [
   {
    "q": 500,
    "u": "g",
    "n": "ripe tomatoes",
    "note": "sliced"
   },
   {
    "q": 250,
    "u": "g",
    "n": "buffalo mozzarella",
    "note": "2 balls, torn"
   },
   {
    "q": 1,
    "u": "handful",
    "n": "fresh basil leaves"
   },
   {
    "q": 3,
    "u": "tbsp",
    "n": "extra virgin olive oil"
   },
   {
    "n": "flaky sea salt"
   },
   {
    "n": "black pepper"
   }
  ],
  "steps": [
   {
    "i": "Arrange the tomato slices and torn mozzarella on a large plate."
   },
   {
    "i": "Season the tomatoes with flaky salt and pepper."
   },
   {
    "i": "Scatter over the basil and drizzle generously with olive oil just before serving."
   }
  ]
 },
 {
  "title": "Lebanese Tabbouleh",
  "category": "salads",
  "cuisine": "Lebanese",
  "difficulty": "easy",
  "prep": 25,
  "cook": 0,
  "servings": 4,
  "dietary": [
   "vegan",
   "vegetarian",
   "dairy-free",
   "nut-free"
  ],
  "description": "A proper tabbouleh is a herb salad with a little bulgur, not the other way round. Zingy, fresh and very green.",
  "tips": "Make sure the parsley is completely dry before chopping, or it will turn mushy. Swap the bulgur for quinoa to make it gluten-free.",
  "ingredients": [
   {
    "q": 75,
    "u": "g",
    "n": "fine bulgur wheat"
   },
   {
    "q": 100,
    "u": "g",
    "n": "flat-leaf parsley",
    "note": "about 2 large bunches, finely chopped"
   },
   {
    "q": 15,
    "u": "g",
    "n": "fresh mint leaves",
    "note": "finely chopped"
   },
   {
    "q": 4,
    "n": "tomatoes",
    "note": "finely diced"
   },
   {
    "q": 4,
    "n": "spring onions",
    "note": "finely sliced"
   },
   {
    "q": 1,
    "n": "lemon",
    "note": "juiced"
   },
   {
    "q": 4,
    "u": "tbsp",
    "n": "extra virgin olive oil"
   },
   {
    "q": 0.5,
    "u": "tsp",
    "n": "salt"
   }
  ],
  "steps": [
   {
    "i": "Put the bulgur in a bowl, cover with boiling water by about 1 cm, then cover and leave until tender.",
    "t": 15
   },
   {
    "i": "Drain the bulgur well in a sieve, pressing out the excess water, and leave to cool."
   },
   {
    "i": "Mix the parsley, mint, tomatoes and spring onions in a large bowl, then fold in the bulgur."
   },
   {
    "i": "Dress with the lemon juice, olive oil and salt. Taste and add more lemon if you like, then serve straight away."
   }
  ]
 },
 {
  "title": "Garlic Butter Prawns",
  "category": "seafood",
  "cuisine": "Spanish",
  "difficulty": "easy",
  "prep": 10,
  "cook": 6,
  "servings": 2,
  "dietary": [
   "gluten-free",
   "high-protein"
  ],
  "description": "Juicy prawns sizzled in garlic butter with chilli and lemon. Have plenty of bread ready to mop up the pan.",
  "tips": "Prawns cook in minutes and turn rubbery if overcooked: take them off as soon as they turn pink all over. Serve as a starter for four.",
  "ingredients": [
   {
    "q": 400,
    "u": "g",
    "n": "raw king prawns",
    "note": "peeled and deveined"
   },
   {
    "q": 1,
    "u": "tbsp",
    "n": "olive oil"
   },
   {
    "q": 40,
    "u": "g",
    "n": "butter"
   },
   {
    "q": 4,
    "u": "cloves",
    "n": "garlic",
    "note": "finely chopped"
   },
   {
    "q": 0.5,
    "u": "tsp",
    "n": "chilli flakes"
   },
   {
    "q": 1,
    "n": "lemon",
    "note": "juiced"
   },
   {
    "q": 1,
    "u": "handful",
    "n": "flat-leaf parsley",
    "note": "chopped"
   },
   {
    "n": "salt"
   },
   {
    "n": "crusty bread",
    "note": "to serve"
   }
  ],
  "steps": [
   {
    "i": "Pat the prawns dry and season with a little salt."
   },
   {
    "i": "Heat the oil and half the butter in a large frying pan over a medium-high heat. Add the prawns in a single layer and cook until pink underneath.",
    "t": 2
   },
   {
    "i": "Turn the prawns, add the remaining butter, the garlic and chilli flakes, and cook until the prawns are pink all over and the garlic is fragrant.",
    "t": 2
   },
   {
    "i": "Squeeze in the lemon juice, toss with the parsley and serve straight from the pan with crusty bread."
   }
  ]
 },
 {
  "title": "Crispy Fish Tacos",
  "category": "seafood",
  "cuisine": "Mexican",
  "difficulty": "easy",
  "prep": 15,
  "cook": 8,
  "servings": 4,
  "dietary": [
   "high-protein"
  ],
  "description": "Spiced white fish, crunchy lime slaw and a creamy chipotle sauce in soft tortillas. Bright, fresh and fun to eat.",
  "tips": "Corn tortillas make this gluten-free. Cod, haddock, hake or pollock all work well.",
  "ingredients": [
   {
    "q": 400,
    "u": "g",
    "n": "white fish fillets",
    "note": "such as cod, skinless"
   },
   {
    "q": 1,
    "u": "tsp",
    "n": "smoked paprika"
   },
   {
    "q": 1,
    "u": "tsp",
    "n": "ground cumin"
   },
   {
    "q": 0.5,
    "u": "tsp",
    "n": "garlic powder"
   },
   {
    "q": 1,
    "u": "tbsp",
    "n": "vegetable oil"
   },
   {
    "q": 150,
    "u": "g",
    "n": "red cabbage",
    "note": "finely shredded"
   },
   {
    "q": 1,
    "n": "lime",
    "note": "juiced, plus wedges to serve"
   },
   {
    "q": 4,
    "u": "tbsp",
    "n": "mayonnaise"
   },
   {
    "q": 2,
    "u": "tbsp",
    "n": "natural yogurt"
   },
   {
    "q": 1,
    "u": "tsp",
    "n": "chipotle paste",
    "note": "or sriracha"
   },
   {
    "q": 8,
    "n": "small tortillas"
   },
   {
    "n": "salt"
   },
   {
    "n": "fresh coriander and sliced avocado",
    "note": "to serve"
   }
  ],
  "steps": [
   {
    "i": "Toss the cabbage with half the lime juice and a pinch of salt, and set aside."
   },
   {
    "i": "Mix the mayonnaise, yogurt, chipotle paste and remaining lime juice to make the sauce."
   },
   {
    "i": "Pat the fish dry and rub with the paprika, cumin, garlic powder and a pinch of salt."
   },
   {
    "i": "Heat the oil in a non-stick frying pan over a medium-high heat. Cook the fish until golden on both sides and just flaking.",
    "t": 6
   },
   {
    "i": "Warm the tortillas. Break the fish into chunks and fill the tortillas with slaw, fish, a drizzle of sauce, coriander and avocado."
   }
  ]
 },
 {
  "title": "Mussels in White Wine",
  "category": "seafood",
  "cuisine": "French",
  "difficulty": "medium",
  "prep": 20,
  "cook": 10,
  "servings": 2,
  "dietary": [
   "gluten-free",
   "high-protein"
  ],
  "description": "Moules marinières: plump mussels steamed open in garlic, shallots and white wine. A bistro classic in ten minutes.",
  "tips": "Before cooking, throw away any mussels with cracked shells, or any open ones that don't close when tapped firmly. After cooking, discard any that stay shut.",
  "ingredients": [
   {
    "q": 1,
    "u": "kg",
    "n": "mussels",
    "note": "scrubbed and beards removed"
   },
   {
    "q": 25,
    "u": "g",
    "n": "butter"
   },
   {
    "q": 2,
    "n": "shallots",
    "note": "finely chopped"
   },
   {
    "q": 2,
    "u": "cloves",
    "n": "garlic",
    "note": "finely chopped"
   },
   {
    "q": 150,
    "u": "ml",
    "n": "dry white wine"
   },
   {
    "q": 2,
    "u": "tbsp",
    "n": "double cream",
    "note": "optional"
   },
   {
    "q": 1,
    "u": "handful",
    "n": "flat-leaf parsley",
    "note": "chopped"
   },
   {
    "n": "crusty bread",
    "note": "to serve"
   }
  ],
  "steps": [
   {
    "i": "Melt the butter in a large pan with a lid over a medium heat. Cook the shallots and garlic until soft but not coloured.",
    "t": 3
   },
   {
    "i": "Turn up the heat, pour in the wine and let it bubble for 1 minute."
   },
   {
    "i": "Tip in the mussels, cover tightly and cook, shaking the pan now and then, until the shells have opened.",
    "t": 4
   },
   {
    "i": "Stir in the cream, if using, and the parsley. Discard any mussels that haven't opened."
   },
   {
    "i": "Serve in bowls with the cooking liquor poured over, and bread for dipping."
   }
  ]
 },
 {
  "title": "Spanish Tortilla",
  "category": "vegetarian",
  "cuisine": "Spanish",
  "difficulty": "medium",
  "prep": 15,
  "cook": 35,
  "servings": 4,
  "dietary": [
   "vegetarian",
   "gluten-free",
   "dairy-free",
   "nut-free"
  ],
  "description": "Tortilla de patatas: soft, slowly cooked potatoes and onion set in a thick, golden omelette. Just as good warm or at room temperature.",
  "tips": "The olive oil is for gently poaching the potatoes; most of it is drained off and can be reused. For a runnier centre, cook for less time after flipping.",
  "ingredients": [
   {
    "q": 600,
    "u": "g",
    "n": "potatoes",
    "note": "peeled and thinly sliced"
   },
   {
    "q": 1,
    "n": "onion",
    "note": "thinly sliced"
   },
   {
    "q": 250,
    "u": "ml",
    "n": "olive oil"
   },
   {
    "q": 6,
    "n": "eggs"
   },
   {
    "q": 1,
    "u": "tsp",
    "n": "salt"
   }
  ],
  "steps": [
   {
    "i": "Heat the oil in a 24 cm non-stick frying pan over a medium-low heat. Add the potatoes and onion and cook gently, turning now and then, until the potatoes are completely tender but not browned.",
    "t": 20
   },
   {
    "i": "Drain the potatoes and onion in a sieve set over a bowl, keeping the oil."
   },
   {
    "i": "Beat the eggs with the salt in a large bowl, stir in the potatoes and onion and leave to stand for 5 minutes.",
    "t": 5
   },
   {
    "i": "Wipe out the pan, add 2 tbsp of the drained oil and heat over a medium heat. Pour in the egg mixture and cook, shaking the pan gently, until the base is golden and the edges are set.",
    "t": 5
   },
   {
    "i": "Put a large plate over the pan and carefully flip the tortilla onto it, then slide it back into the pan, uncooked side down."
   },
   {
    "i": "Cook until just set.",
    "t": 3
   },
   {
    "i": "Slide onto a plate and leave to rest for a few minutes before cutting into wedges."
   }
  ]
 },
 {
  "title": "Mushroom Risotto",
  "category": "vegetarian",
  "cuisine": "Italian",
  "difficulty": "medium",
  "prep": 10,
  "cook": 35,
  "servings": 4,
  "dietary": [
   "vegetarian",
   "gluten-free",
   "nut-free"
  ],
  "description": "Creamy, savoury and earthy, with golden mushrooms folded through. Twenty minutes of gentle stirring, totally worth it.",
  "tips": "Keep the stock hot in a pan next to the risotto. The finished risotto should flow slowly when you tilt the plate. Use a vegetarian hard cheese instead of parmesan if needed, and check your stock is gluten-free.",
  "ingredients": [
   {
    "q": 1.2,
    "u": "l",
    "n": "vegetable stock",
    "note": "kept hot"
   },
   {
    "q": 2,
    "u": "tbsp",
    "n": "olive oil"
   },
   {
    "q": 250,
    "u": "g",
    "n": "chestnut mushrooms",
    "note": "sliced"
   },
   {
    "q": 30,
    "u": "g",
    "n": "butter"
   },
   {
    "q": 1,
    "n": "onion",
    "note": "finely chopped"
   },
   {
    "q": 2,
    "u": "cloves",
    "n": "garlic",
    "note": "finely chopped"
   },
   {
    "q": 300,
    "u": "g",
    "n": "risotto rice",
    "note": "such as arborio"
   },
   {
    "q": 125,
    "u": "ml",
    "n": "dry white wine"
   },
   {
    "q": 50,
    "u": "g",
    "n": "parmesan",
    "note": "grated"
   },
   {
    "n": "salt and black pepper"
   },
   {
    "n": "flat-leaf parsley",
    "note": "to serve, chopped"
   }
  ],
  "steps": [
   {
    "i": "Heat 1 tbsp of the oil in a large, wide pan over a high heat. Fry the mushrooms until golden, season and set aside.",
    "t": 5
   },
   {
    "i": "Lower the heat to medium, add the remaining oil and half the butter, and cook the onion until soft.",
    "t": 6
   },
   {
    "i": "Add the garlic and rice and stir for 2 minutes until the rice grains look slightly translucent at the edges."
   },
   {
    "i": "Pour in the wine and stir until absorbed."
   },
   {
    "i": "Add the hot stock a ladleful at a time, stirring often and waiting until each addition is almost absorbed before adding the next. Keep going until the rice is creamy and tender with a slight bite.",
    "t": 18
   },
   {
    "i": "Take off the heat, stir in the mushrooms, the remaining butter and the parmesan. Cover and rest for 2 minutes, then season and serve with parsley."
   }
  ]
 },
 {
  "title": "Crispy Tofu and Vegetable Stir-Fry",
  "category": "vegetarian",
  "cuisine": "Chinese",
  "difficulty": "easy",
  "prep": 20,
  "cook": 15,
  "servings": 4,
  "dietary": [
   "vegan",
   "vegetarian",
   "dairy-free",
   "high-protein"
  ],
  "description": "Golden, crisp tofu and crunchy vegetables in a sticky, savoury sauce. Faster than a takeaway and full of colour.",
  "tips": "Pressing the tofu removes water so it crisps up properly: wrap it in a clean tea towel and put something heavy on top for 15 minutes. Use tamari for a gluten-free version.",
  "ingredients": [
   {
    "q": 400,
    "u": "g",
    "n": "firm tofu",
    "note": "pressed and cut into cubes"
   },
   {
    "q": 1,
    "u": "tbsp",
    "n": "cornflour"
   },
   {
    "q": 2,
    "u": "tbsp",
    "n": "vegetable oil"
   },
   {
    "q": 1,
    "n": "red pepper",
    "note": "deseeded and sliced"
   },
   {
    "q": 250,
    "u": "g",
    "n": "broccoli",
    "note": "cut into small florets"
   },
   {
    "q": 150,
    "u": "g",
    "n": "mangetout"
   },
   {
    "q": 2,
    "u": "cloves",
    "n": "garlic",
    "note": "sliced"
   },
   {
    "q": 1,
    "u": "tbsp",
    "n": "fresh ginger",
    "note": "grated"
   },
   {
    "q": 2,
    "n": "spring onions",
    "note": "sliced"
   },
   {
    "n": "rice or noodles",
    "note": "to serve"
   },
   {
    "q": 3,
    "u": "tbsp",
    "n": "soy sauce",
    "group": "For the sauce"
   },
   {
    "q": 1,
    "u": "tbsp",
    "n": "maple syrup",
    "group": "For the sauce"
   },
   {
    "q": 1,
    "u": "tbsp",
    "n": "rice vinegar",
    "group": "For the sauce"
   },
   {
    "q": 1,
    "u": "tsp",
    "n": "toasted sesame oil",
    "group": "For the sauce"
   }
  ],
  "steps": [
   {
    "i": "Mix the soy sauce, maple syrup, rice vinegar and sesame oil in a small bowl."
   },
   {
    "i": "Toss the tofu cubes in the cornflour. Heat 1 tbsp oil in a wok or large frying pan over a medium-high heat and fry the tofu, turning, until golden and crisp on all sides. Tip onto a plate.",
    "t": 8
   },
   {
    "i": "Add the remaining oil, then the broccoli and pepper, and stir-fry for 3 minutes. Add a splash of water to help the broccoli steam."
   },
   {
    "i": "Add the mangetout, garlic and ginger and stir-fry until the vegetables are just tender but still crunchy.",
    "t": 2
   },
   {
    "i": "Return the tofu, pour in the sauce and toss until everything is glossy. Scatter with spring onions and serve with rice or noodles."
   }
  ]
 },
 {
  "title": "Smoky Black Bean Burgers",
  "category": "vegetarian",
  "cuisine": "American",
  "difficulty": "medium",
  "prep": 20,
  "cook": 15,
  "servings": 4,
  "dietary": [
   "vegetarian",
   "dairy-free",
   "high-protein"
  ],
  "description": "Hearty, smoky bean burgers with a crisp crust. They hold together on the pan, and even meat-eaters go back for seconds.",
  "tips": "Drying the beans well is the secret to burgers that hold their shape. Chilling the shaped patties helps too. Use a flax egg (1 tbsp ground flaxseed plus 3 tbsp water) to make them vegan.",
  "ingredients": [
   {
    "q": 800,
    "u": "g",
    "n": "black beans",
    "note": "2 tins, drained, rinsed and patted dry"
   },
   {
    "q": 1,
    "u": "tbsp",
    "n": "olive oil",
    "note": "plus extra for frying"
   },
   {
    "q": 1,
    "n": "small onion",
    "note": "finely chopped"
   },
   {
    "q": 2,
    "u": "cloves",
    "n": "garlic",
    "note": "crushed"
   },
   {
    "q": 1,
    "u": "tsp",
    "n": "ground cumin"
   },
   {
    "q": 1,
    "u": "tsp",
    "n": "smoked paprika"
   },
   {
    "q": 60,
    "u": "g",
    "n": "breadcrumbs"
   },
   {
    "q": 1,
    "n": "egg",
    "note": "beaten"
   },
   {
    "n": "salt and black pepper"
   },
   {
    "q": 4,
    "n": "burger buns",
    "note": "to serve"
   },
   {
    "n": "lettuce, tomato and your favourite sauce",
    "note": "to serve"
   }
  ],
  "steps": [
   {
    "i": "Heat the oil in a frying pan and cook the onion until soft. Add the garlic, cumin and paprika and cook for 1 minute more.",
    "t": 6
   },
   {
    "i": "Mash the beans roughly in a large bowl, leaving some whole for texture. Stir in the onion mixture, breadcrumbs and egg, and season well."
   },
   {
    "i": "Shape into 4 patties about 2 cm thick and chill to firm up.",
    "t": 15
   },
   {
    "i": "Heat a thin layer of oil in a frying pan over a medium heat and fry the burgers until crisp and heated through, turning once.",
    "t": 10
   },
   {
    "i": "Serve in toasted buns with lettuce, tomato and sauce."
   }
  ]
 },
 {
  "title": "Classic Scones",
  "category": "baking",
  "cuisine": "British",
  "difficulty": "easy",
  "prep": 15,
  "cook": 12,
  "servings": 8,
  "dietary": [
   "vegetarian"
  ],
  "description": "Tall, light and fluffy, ready for jam and clotted cream. The secret is a light hand and a hot oven.",
  "tips": "Handle the dough as little as possible, and press the cutter straight down without twisting so the scones rise evenly. Best eaten the day they're made.",
  "ingredients": [
   {
    "q": 350,
    "u": "g",
    "n": "self-raising flour",
    "note": "plus extra for dusting"
   },
   {
    "q": 0.25,
    "u": "tsp",
    "n": "salt"
   },
   {
    "q": 1,
    "u": "tsp",
    "n": "baking powder"
   },
   {
    "q": 85,
    "u": "g",
    "n": "cold butter",
    "note": "cubed"
   },
   {
    "q": 3,
    "u": "tbsp",
    "n": "caster sugar"
   },
   {
    "q": 175,
    "u": "ml",
    "n": "milk"
   },
   {
    "q": 1,
    "u": "tsp",
    "n": "vanilla extract"
   },
   {
    "q": 1,
    "u": "tsp",
    "n": "lemon juice"
   },
   {
    "q": 1,
    "n": "egg",
    "note": "beaten, to glaze"
   },
   {
    "n": "jam and clotted cream",
    "note": "to serve"
   }
  ],
  "steps": [
   {
    "i": "Heat the oven to 220°C (200°C fan) and put a baking tray inside to heat up."
   },
   {
    "i": "Mix the flour, salt and baking powder in a large bowl. Rub in the butter with your fingertips until it looks like fine breadcrumbs, then stir in the sugar."
   },
   {
    "i": "Warm the milk slightly (about 30 seconds in the microwave) and stir in the vanilla and lemon juice."
   },
   {
    "i": "Make a well in the flour, pour in the milk and quickly mix with a cutlery knife into a soft, slightly sticky dough."
   },
   {
    "i": "Tip onto a floured surface, fold the dough over a couple of times until a little smoother, then pat out to about 4 cm thick. Cut out rounds with a 5 cm cutter, pressing the trimmings together to cut more."
   },
   {
    "i": "Brush the tops with beaten egg, put on the hot tray and bake until well risen and golden.",
    "t": 11
   },
   {
    "i": "Cool slightly on a wire rack, then split and serve with jam and clotted cream."
   }
  ]
 },
 {
  "title": "Rosemary Sea Salt Focaccia",
  "category": "baking",
  "cuisine": "Italian",
  "difficulty": "medium",
  "prep": 110,
  "cook": 25,
  "servings": 8,
  "dietary": [
   "vegan",
   "vegetarian",
   "dairy-free",
   "nut-free"
  ],
  "description": "A bubbly, olive-oil-soaked loaf with a crisp golden base and soft, airy crumb. No kneading needed, just a little patience while it rises.",
  "tips": "Most of the time is rising, not work. A very wet dough gives the best bubbles, so resist adding more flour. Leftovers make excellent toast.",
  "ingredients": [
   {
    "q": 500,
    "u": "g",
    "n": "strong white bread flour"
   },
   {
    "q": 7,
    "u": "g",
    "n": "fast-action dried yeast",
    "note": "1 sachet"
   },
   {
    "q": 10,
    "u": "g",
    "n": "fine salt"
   },
   {
    "q": 400,
    "u": "ml",
    "n": "lukewarm water"
   },
   {
    "q": 75,
    "u": "ml",
    "n": "extra virgin olive oil",
    "note": "divided"
   },
   {
    "q": 3,
    "u": "sprigs",
    "n": "fresh rosemary",
    "note": "leaves picked"
   },
   {
    "q": 1,
    "u": "tsp",
    "n": "flaky sea salt"
   }
  ],
  "steps": [
   {
    "i": "Mix the flour, yeast and fine salt in a large bowl. Add the water and stir with a spoon until there is no dry flour left. The dough will be very wet."
   },
   {
    "i": "Drizzle with 1 tbsp of the oil, cover and leave somewhere warm until doubled in size. Halfway through, with oiled hands, stretch and fold the dough over itself a few times.",
    "t": 60
   },
   {
    "i": "Pour 3 tbsp of the oil into a roughly 30 x 20 cm baking tin. Tip in the dough and gently stretch it towards the corners. Cover and leave to rise again until puffy.",
    "t": 30
   },
   {
    "i": "Heat the oven to 220°C (200°C fan)."
   },
   {
    "i": "Oil your fingers and press deep dimples all over the dough. Drizzle with the remaining oil and scatter over the rosemary and flaky salt."
   },
   {
    "i": "Bake until deep golden on top and crisp underneath.",
    "t": 25
   },
   {
    "i": "Leave in the tin for 5 minutes, then cool on a wire rack."
   }
  ]
 },
 {
  "title": "Lemon Drizzle Cake",
  "category": "baking",
  "cuisine": "British",
  "difficulty": "easy",
  "prep": 15,
  "cook": 50,
  "servings": 10,
  "dietary": [
   "vegetarian"
  ],
  "description": "Soft, buttery sponge soaked in tangy lemon syrup, with a crackly sugar crust. The cake that disappears first at every bake sale.",
  "tips": "Pour the drizzle over while the cake is still warm so it soaks in, but leave the sugar undissolved for that crunchy topping. Keeps for 3 to 4 days in an airtight tin.",
  "ingredients": [
   {
    "q": 225,
    "u": "g",
    "n": "unsalted butter",
    "note": "softened"
   },
   {
    "q": 225,
    "u": "g",
    "n": "caster sugar"
   },
   {
    "q": 4,
    "n": "eggs"
   },
   {
    "q": 225,
    "u": "g",
    "n": "self-raising flour"
   },
   {
    "q": 1,
    "n": "lemon",
    "note": "zested"
   },
   {
    "q": 1.5,
    "n": "lemons",
    "note": "juiced",
    "group": "For the drizzle"
   },
   {
    "q": 85,
    "u": "g",
    "n": "caster sugar",
    "group": "For the drizzle"
   }
  ],
  "steps": [
   {
    "i": "Heat the oven to 180°C (160°C fan). Grease and line a 900 g (2 lb) loaf tin."
   },
   {
    "i": "Beat the butter and sugar together until pale and fluffy. Beat in the eggs one at a time, then fold in the flour and lemon zest until just combined."
   },
   {
    "i": "Spoon into the tin, level the top and bake until golden and a skewer pushed into the centre comes out clean.",
    "t": 48
   },
   {
    "i": "While the cake bakes, mix the lemon juice and sugar for the drizzle."
   },
   {
    "i": "Prick the warm cake all over with a skewer and pour over the drizzle. Leave in the tin until completely cool before lifting out."
   }
  ]
 },
 {
  "title": "Silky Chocolate Mousse",
  "category": "desserts",
  "cuisine": "French",
  "difficulty": "easy",
  "prep": 135,
  "cook": 0,
  "servings": 4,
  "dietary": [
   "vegetarian",
   "gluten-free",
   "nut-free"
  ],
  "description": "Rich, airy and intensely chocolatey, made without raw eggs. Make it in the morning and it's ready by dinner.",
  "tips": "Let the melted chocolate cool until barely warm before folding: too hot and the cream will melt, too cold and it will seize into specks. It needs at least 2 hours in the fridge to set.",
  "ingredients": [
   {
    "q": 150,
    "u": "g",
    "n": "dark chocolate",
    "note": "about 70% cocoa, chopped"
   },
   {
    "q": 300,
    "u": "ml",
    "n": "double cream"
   },
   {
    "q": 1,
    "u": "tbsp",
    "n": "caster sugar"
   },
   {
    "q": 0.5,
    "u": "tsp",
    "n": "vanilla extract"
   },
   {
    "q": 1,
    "u": "pinch",
    "n": "salt"
   }
  ],
  "steps": [
   {
    "i": "Melt the chocolate in a heatproof bowl set over a pan of barely simmering water (don't let the bowl touch the water), or in short bursts in the microwave. Stir in the salt and leave to cool until just warm."
   },
   {
    "i": "Whip the cream with the sugar and vanilla to soft peaks: it should just hold its shape."
   },
   {
    "i": "Stir a large spoonful of cream into the chocolate to loosen it, then gently fold in the rest until smooth and evenly coloured."
   },
   {
    "i": "Spoon into glasses or ramekins and chill until set.",
    "t": 120
   }
  ]
 },
 {
  "title": "Apple Crumble",
  "category": "desserts",
  "cuisine": "British",
  "difficulty": "easy",
  "prep": 20,
  "cook": 40,
  "servings": 6,
  "dietary": [
   "vegetarian"
  ],
  "description": "Soft, cinnamon-scented apples under a golden, buttery crumble. Serve with custard, cream or ice cream.",
  "tips": "A mix of cooking apples (for softness) and eating apples (for sweetness) gives the best texture. Make the crumble topping ahead and freeze it; bake straight from frozen.",
  "ingredients": [
   {
    "q": 1,
    "u": "kg",
    "n": "apples",
    "note": "peeled, cored and chopped"
   },
   {
    "q": 50,
    "u": "g",
    "n": "caster sugar"
   },
   {
    "q": 1,
    "u": "tsp",
    "n": "ground cinnamon"
   },
   {
    "q": 1,
    "u": "tbsp",
    "n": "lemon juice"
   },
   {
    "n": "custard or ice cream",
    "note": "to serve"
   },
   {
    "q": 175,
    "u": "g",
    "n": "plain flour",
    "group": "For the crumble"
   },
   {
    "q": 100,
    "u": "g",
    "n": "cold butter",
    "note": "cubed",
    "group": "For the crumble"
   },
   {
    "q": 75,
    "u": "g",
    "n": "demerara sugar",
    "group": "For the crumble"
   },
   {
    "q": 50,
    "u": "g",
    "n": "rolled oats",
    "group": "For the crumble"
   }
  ],
  "steps": [
   {
    "i": "Heat the oven to 190°C (170°C fan)."
   },
   {
    "i": "Toss the apples with the caster sugar, cinnamon and lemon juice and spread in an ovenproof dish."
   },
   {
    "i": "Rub the butter into the flour with your fingertips until it looks like coarse breadcrumbs, with a few larger clumps. Stir in the demerara sugar and oats."
   },
   {
    "i": "Scatter the crumble evenly over the apples without pressing it down."
   },
   {
    "i": "Bake until the top is golden and the fruit is bubbling at the edges.",
    "t": 40
   },
   {
    "i": "Leave to stand for 10 minutes before serving with custard or ice cream."
   }
  ]
 },
 {
  "title": "Easy Tiramisu",
  "category": "desserts",
  "cuisine": "Italian",
  "difficulty": "easy",
  "prep": 265,
  "cook": 0,
  "servings": 6,
  "dietary": [
   "vegetarian"
  ],
  "description": "Coffee-soaked biscuits layered with a light mascarpone cream and dusted with cocoa. This version skips raw eggs and is even better made the day before.",
  "tips": "Dip the biscuits quickly: a second or two per side is enough, or they turn soggy. Leave out the liqueur for an alcohol-free version. It needs at least 4 hours in the fridge, ideally overnight.",
  "ingredients": [
   {
    "q": 300,
    "u": "ml",
    "n": "strong coffee",
    "note": "cooled"
   },
   {
    "q": 3,
    "u": "tbsp",
    "n": "coffee liqueur or marsala",
    "note": "optional"
   },
   {
    "q": 250,
    "u": "g",
    "n": "mascarpone"
   },
   {
    "q": 300,
    "u": "ml",
    "n": "double cream"
   },
   {
    "q": 60,
    "u": "g",
    "n": "icing sugar"
   },
   {
    "q": 1,
    "u": "tsp",
    "n": "vanilla extract"
   },
   {
    "q": 200,
    "u": "g",
    "n": "savoiardi (ladyfinger) biscuits",
    "note": "about 24"
   },
   {
    "q": 2,
    "u": "tbsp",
    "n": "cocoa powder"
   }
  ],
  "steps": [
   {
    "i": "Mix the cooled coffee with the liqueur, if using, in a shallow dish."
   },
   {
    "i": "Whisk the mascarpone, cream, icing sugar and vanilla together until thick and just holding soft peaks."
   },
   {
    "i": "Quickly dip half the biscuits in the coffee and lay them in a single layer in a 20 x 20 cm dish. Spread over half the cream."
   },
   {
    "i": "Repeat with the remaining biscuits and cream, and smooth the top."
   },
   {
    "i": "Cover and chill until set.",
    "t": 240
   },
   {
    "i": "Dust thickly with cocoa through a sieve just before serving."
   }
  ]
 },
 {
  "title": "Lemon Posset",
  "category": "desserts",
  "cuisine": "British",
  "difficulty": "easy",
  "prep": 200,
  "cook": 5,
  "servings": 6,
  "dietary": [
   "vegetarian",
   "gluten-free",
   "nut-free"
  ],
  "description": "Three ingredients set into a silky, sharp-sweet cream. Almost no effort, and it always impresses.",
  "tips": "The lemon juice sets the cream, so don't skip boiling the cream and sugar for the full 3 minutes. Serve with shortbread or fresh berries.",
  "ingredients": [
   {
    "q": 600,
    "u": "ml",
    "n": "double cream"
   },
   {
    "q": 150,
    "u": "g",
    "n": "caster sugar"
   },
   {
    "q": 2,
    "n": "lemons",
    "note": "zested and juiced (about 75 ml juice)"
   }
  ],
  "steps": [
   {
    "i": "Put the cream and sugar in a saucepan and heat gently, stirring, until the sugar dissolves."
   },
   {
    "i": "Bring to the boil and let it bubble for exactly 3 minutes, stirring so it doesn't catch.",
    "t": 3
   },
   {
    "i": "Take off the heat and stir in the lemon juice and most of the zest. Leave to cool for 10 minutes."
   },
   {
    "i": "Pour into 6 small glasses or ramekins and chill until set.",
    "t": 180
   },
   {
    "i": "Decorate with the remaining zest before serving."
   }
  ]
 },
 {
  "title": "Silky Hummus",
  "category": "snacks",
  "cuisine": "Middle Eastern",
  "difficulty": "easy",
  "prep": 10,
  "cook": 0,
  "servings": 6,
  "dietary": [
   "vegan",
   "vegetarian",
   "gluten-free",
   "dairy-free",
   "nut-free"
  ],
  "description": "Smoother and creamier than shop-bought, thanks to plenty of tahini and a splash of ice-cold water.",
  "tips": "Blend for longer than you think: a full 3 to 4 minutes makes it ultra-smooth. Keeps in the fridge for 4 days.",
  "ingredients": [
   {
    "q": 400,
    "u": "g",
    "n": "chickpeas",
    "note": "1 tin, drained and rinsed"
   },
   {
    "q": 3,
    "u": "tbsp",
    "n": "tahini"
   },
   {
    "q": 1,
    "n": "lemon",
    "note": "juiced"
   },
   {
    "q": 1,
    "u": "clove",
    "n": "garlic"
   },
   {
    "q": 0.5,
    "u": "tsp",
    "n": "ground cumin"
   },
   {
    "q": 4,
    "u": "tbsp",
    "n": "ice-cold water"
   },
   {
    "q": 2,
    "u": "tbsp",
    "n": "extra virgin olive oil",
    "note": "plus extra to serve"
   },
   {
    "q": 0.5,
    "u": "tsp",
    "n": "salt"
   },
   {
    "n": "paprika",
    "note": "to serve"
   }
  ],
  "steps": [
   {
    "i": "Put the tahini, lemon juice, garlic and salt in a food processor and blend for 1 minute until thick and pale."
   },
   {
    "i": "Add the chickpeas, cumin and olive oil and blend, scraping down the sides, until very smooth.",
    "t": 3
   },
   {
    "i": "With the motor running, add the ice-cold water a spoonful at a time until light and creamy."
   },
   {
    "i": "Taste and adjust the salt and lemon. Spread into a bowl, swirl the top, drizzle with olive oil and dust with paprika."
   }
  ]
 },
 {
  "title": "Patatas Bravas",
  "category": "snacks",
  "cuisine": "Spanish",
  "difficulty": "easy",
  "prep": 15,
  "cook": 40,
  "servings": 4,
  "dietary": [
   "vegan",
   "vegetarian",
   "gluten-free",
   "dairy-free",
   "nut-free"
  ],
  "description": "Crisp, golden potatoes with a smoky, spicy tomato sauce. The tapas bar favourite, made in the oven at home.",
  "tips": "Use hot smoked paprika (picante) for proper bravas heat. Serve with a garlicky aioli on the side if you like (it isn't vegan).",
  "ingredients": [
   {
    "q": 800,
    "u": "g",
    "n": "potatoes",
    "note": "cut into 2.5 cm chunks"
   },
   {
    "q": 4,
    "u": "tbsp",
    "n": "olive oil",
    "note": "divided"
   },
   {
    "n": "salt"
   },
   {
    "q": 2,
    "u": "cloves",
    "n": "garlic",
    "note": "chopped",
    "group": "For the sauce"
   },
   {
    "q": 1,
    "u": "tsp",
    "n": "smoked paprika",
    "note": "hot or sweet",
    "group": "For the sauce"
   },
   {
    "q": 0.5,
    "u": "tsp",
    "n": "chilli flakes",
    "group": "For the sauce"
   },
   {
    "q": 400,
    "u": "g",
    "n": "chopped tomatoes",
    "note": "1 tin",
    "group": "For the sauce"
   },
   {
    "q": 1,
    "u": "tsp",
    "n": "sherry vinegar",
    "group": "For the sauce"
   },
   {
    "q": 1,
    "u": "pinch",
    "n": "sugar",
    "group": "For the sauce"
   }
  ],
  "steps": [
   {
    "i": "Heat the oven to 220°C (200°C fan). Toss the potatoes with 3 tbsp of the oil and a good pinch of salt and spread in a single layer on a large baking tray."
   },
   {
    "i": "Roast, turning halfway through, until golden and crisp.",
    "t": 40
   },
   {
    "i": "Meanwhile, heat the remaining oil in a small pan over a medium heat. Cook the garlic for 1 minute, then stir in the paprika and chilli flakes for a few seconds."
   },
   {
    "i": "Add the tomatoes, vinegar, sugar and a pinch of salt and simmer until thick.",
    "t": 15
   },
   {
    "i": "Blend the sauce until smooth if you like. Pile the potatoes on a plate and spoon the sauce over."
   }
  ]
 },
 {
  "title": "Mango Lassi",
  "category": "drinks",
  "cuisine": "Indian",
  "difficulty": "easy",
  "prep": 5,
  "cook": 0,
  "servings": 3,
  "dietary": [
   "vegetarian",
   "gluten-free",
   "nut-free"
  ],
  "description": "Thick, cool and fragrant with ripe mango and a hint of cardamom. Lovely with a spicy curry or on a hot afternoon.",
  "tips": "Tinned Alphonso mango pulp works brilliantly when fresh mangoes aren't at their best. Add sweetener to taste: ripe mangoes may need none.",
  "ingredients": [
   {
    "q": 400,
    "u": "g",
    "n": "ripe mango",
    "note": "flesh only, about 2 mangoes"
   },
   {
    "q": 250,
    "u": "g",
    "n": "natural yogurt"
   },
   {
    "q": 150,
    "u": "ml",
    "n": "milk"
   },
   {
    "q": 1,
    "u": "tbsp",
    "n": "honey",
    "note": "or to taste"
   },
   {
    "q": 1,
    "u": "pinch",
    "n": "ground cardamom"
   },
   {
    "n": "ice"
   }
  ],
  "steps": [
   {
    "i": "Put the mango, yogurt, milk, honey and cardamom in a blender."
   },
   {
    "i": "Blend until completely smooth. Add a splash more milk if it's too thick."
   },
   {
    "i": "Taste, add more honey if needed, and pour over ice."
   }
  ]
 },
 {
  "title": "Berry Banana Smoothie",
  "category": "drinks",
  "cuisine": "American",
  "difficulty": "easy",
  "prep": 5,
  "cook": 0,
  "servings": 2,
  "dietary": [
   "vegetarian",
   "gluten-free",
   "nut-free"
  ],
  "description": "Thick, fruity and naturally sweet. Frozen berries make it ice-cold without watering it down.",
  "tips": "Freeze peeled, sliced bananas when they get spotty: they make smoothies extra creamy. Use plant milk and yogurt to make it vegan.",
  "ingredients": [
   {
    "q": 1,
    "n": "ripe banana"
   },
   {
    "q": 150,
    "u": "g",
    "n": "frozen mixed berries"
   },
   {
    "q": 150,
    "u": "g",
    "n": "natural yogurt"
   },
   {
    "q": 200,
    "u": "ml",
    "n": "milk"
   },
   {
    "q": 1,
    "u": "tsp",
    "n": "honey",
    "note": "optional"
   }
  ],
  "steps": [
   {
    "i": "Put everything in a blender and blend until smooth."
   },
   {
    "i": "Add a splash more milk if it's too thick, then pour into glasses and serve straight away."
   }
  ]
 }
]
$json$;
begin
  -- Editorial account (already exists if you ran seed.sql). Empty password: nobody can sign in to it.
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
    added := added + 1;
  end loop;

  raise notice 'Savour: added % new recipes.', added;
end
$seed$;

-- How many recipes Savour Kitchen has now (should be 50 if you also ran seed.sql):
select count(*) as savour_kitchen_recipes
from public.recipes
where author_id = '00000000-0000-4000-8000-000000005a70';
