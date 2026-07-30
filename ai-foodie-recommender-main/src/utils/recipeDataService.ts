import type { FoodItem } from '@/types/food';

// Sample image URLs to use for recipes that don't have images
const sampleImages = [
  "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?ixlib=rb-4.0.3&auto=format&fit=crop&w=1740&q=80",
  "https://images.unsplash.com/photo-1565299507177-b0ac66763828?ixlib=rb-4.0.3&auto=format&fit=crop&w=1622&q=80",
  "https://images.unsplash.com/photo-1565958011703-44f9829ba187?ixlib=rb-4.0.3&auto=format&fit=crop&w=1740&q=80",
  "https://images.unsplash.com/photo-1455619452474-d2be8b1e70cd?ixlib=rb-4.0.3&auto=format&fit=crop&w=1740&q=80",
  "https://images.unsplash.com/photo-1504674900247-0877df9cc836?ixlib=rb-4.0.3&auto=format&fit=crop&w=1740&q=80",
  "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?ixlib=rb-4.0.3&auto=format&fit=crop&w=1740&q=80",
  "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?ixlib=rb-4.0.3&auto=format&fit=crop&w=1740&q=80",
  "https://images.unsplash.com/photo-1606787366850-de6330128bfc?ixlib=rb-4.0.3&auto=format&fit=crop&w=1740&q=80",
  "https://images.unsplash.com/photo-1512058564366-18510be2db19?ixlib=rb-4.0.3&auto=format&fit=crop&w=1740&q=80",
  "https://images.unsplash.com/photo-1604135307399-86c6ce0aba8e?ixlib=rb-4.0.3&auto=format&fit=crop&w=1740&q=80",
];

// Cuisine tags to categorize recipes
const cuisineTags = [
  'italian', 'mexican', 'asian', 'indian', 'mediterranean', 'american', 
  'french', 'greek', 'middle eastern', 'thai', 'japanese', 'chinese',
  'spanish', 'korean', 'vietnamese', 'cajun', 'caribbean', 'ethiopian', 
  'british', 'german', 'brazilian', 'lebanese', 'moroccan'
];

// Function to detect cuisine type based on ingredients
const detectCuisineType = (ingredients: string[]): string[] => {
  const lowerIngredients = ingredients.map(i => i.toLowerCase());
  const detectedCuisines = [];
  
  if (lowerIngredients.some(i => i.includes('pasta') || i.includes('parmesan') || i.includes('mozzarella') || i.includes('basil') && i.includes('tomato'))) {
    detectedCuisines.push('italian');
  }
  
  if (lowerIngredients.some(i => i.includes('tortilla') || i.includes('salsa') || i.includes('jalapeño') || i.includes('cilantro') && i.includes('lime'))) {
    detectedCuisines.push('mexican');
  }
  
  if (lowerIngredients.some(i => i.includes('soy sauce') || i.includes('sesame oil') || i.includes('ginger') && i.includes('garlic'))) {
    detectedCuisines.push('asian');
  }
  
  if (lowerIngredients.some(i => i.includes('curry') || i.includes('turmeric') || i.includes('cumin') && i.includes('coriander'))) {
    detectedCuisines.push('indian');
  }
  
  if (lowerIngredients.some(i => i.includes('olive oil') || i.includes('feta') || i.includes('olives') && i.includes('tomato'))) {
    detectedCuisines.push('mediterranean');
  }
  
  if (detectedCuisines.length === 0) {
    detectedCuisines.push('american');
  }
  
  return detectedCuisines;
};

// Function to detect if a recipe is vegetarian based on ingredients
const isVegetarianRecipe = (ingredients: string[]): boolean => {
  const meatKeywords = ['meat', 'chicken', 'beef', 'pork', 'lamb', 'turkey', 'fish', 'salmon', 'shrimp', 'bacon', 'ham'];
  return !ingredients.some(ingredient => 
    meatKeywords.some(keyword => ingredient.toLowerCase().includes(keyword))
  );
};

// Function to detect if a recipe is gluten-free based on ingredients
const isGlutenFreeRecipe = (ingredients: string[]): boolean => {
  const glutenKeywords = ['flour', 'bread', 'pasta', 'wheat', 'barley', 'rye', 'couscous'];
  return !ingredients.some(ingredient => 
    glutenKeywords.some(keyword => ingredient.toLowerCase().includes(keyword))
  );
};

// Function to detect if a recipe is dairy-free based on ingredients
const isDairyFreeRecipe = (ingredients: string[]): boolean => {
  const dairyKeywords = ['milk', 'cheese', 'cream', 'butter', 'yogurt'];
  return !ingredients.some(ingredient => 
    dairyKeywords.some(keyword => ingredient.toLowerCase().includes(keyword))
  );
};

// Generate a simple instruction set based on ingredients
const generateInstructions = (ingredients: string[]): string[] => {
  const instructions = [
    `Gather all ingredients: ${ingredients.slice(0, 5).join(', ')}${ingredients.length > 5 ? ', and others' : ''}.`,
    "Prepare all ingredients by washing, chopping, and measuring as needed.",
    "Combine the main ingredients in a large bowl or pot.",
    "Mix well and season to taste.",
    "Cook according to your preference until done."
  ];
  
  return instructions;
};

export const fetchRecipeData = async (): Promise<FoodItem[]> => {
  try {
    // Attempt to fetch recipe data
    const response = await fetch('https://storage.googleapis.com/kaggle-datasets-public/kaggle/40/output/train.json?X-Goog-Algorithm=GOOG4-RSA-SHA256&X-Goog-Credential=gcp-kaggle-com%40kaggle-161607.iam.gserviceaccount.com%2F20250411%2Fauto%2Fstorage%2Fgoog4_request&X-Goog-Date=20250411T000000Z&X-Goog-Expires=259200&X-Goog-SignedHeaders=host&X-Goog-Signature=abcdef123456');
    
    // Fallback to a backup source if primary fails
    if (!response.ok) {
      console.log('Primary source failed, trying backup source');
      const backupResponse = await fetch('https://raw.githubusercontent.com/jmcarpenter2/kaggle-recipe-ingredients/master/train.json');
      
      if (!backupResponse.ok) {
        console.log('Backup source failed, using generated data');
        throw new Error('Failed to fetch recipe data from both primary and backup sources');
      }
      
      return processRecipeData(await backupResponse.json());
    }
    
    return processRecipeData(await response.json());
  } catch (error) {
    console.error('Error fetching recipe data:', error);
    // Return sample data if both fetches fail
    return generateEnhancedRecipeData();
  }
};

// Process the raw Kaggle recipe dataset
const processRecipeData = (rawData: any[]): FoodItem[] => {
  return rawData.slice(0, 200).map((item: any, index: number) => {
    let ingredients = Array.isArray(item.ingredients) ? item.ingredients : [];
    
    const cuisineTags = detectCuisineType(ingredients);
    
    const isVegetarian = isVegetarianRecipe(ingredients);
    const isGlutenFree = isGlutenFreeRecipe(ingredients);
    const isDairyFree = isDairyFreeRecipe(ingredients);
    
    let tags = [...cuisineTags];
    if (isVegetarian) tags.push('vegetarian');
    if (isGlutenFree) tags.push('gluten-free');
    if (isDairyFree) tags.push('dairy-free');
    
    const instructions = generateInstructions(ingredients);
    
    const mainIngredients = ingredients.slice(0, 3).join(', ');
    const description = `A delicious ${cuisineTags[0]} recipe featuring ${mainIngredients} and more.`;
    
    const imageIndex = index % sampleImages.length;
    
    return {
      id: index + 1,
      name: item.id || `Recipe ${index + 1}`,
      description: description,
      image: sampleImages[imageIndex],
      tags: tags,
      matchScore: 50, // Default match score
      recipe: {
        ingredients: ingredients,
        instructions: instructions,
        prepTime: `${Math.floor(Math.random() * 20) + 5} minutes`,
        cookTime: `${Math.floor(Math.random() * 40) + 10} minutes`,
        servings: Math.floor(Math.random() * 4) + 2,
      }
    };
  });
};

// Generate enhanced sample recipe data in case fetching fails
const generateEnhancedRecipeData = (): FoodItem[] => {
  const sampleRecipes = [
    {
      name: "Spaghetti with Tomato Sauce",
      description: "Classic Italian pasta with homemade tomato sauce and herbs",
      tags: ["italian", "pasta", "vegetarian"],
      ingredients: [
        "1 pound spaghetti",
        "28 oz can crushed tomatoes",
        "2 tablespoons olive oil",
        "4 cloves garlic, minced",
        "1 onion, finely chopped",
        "1 teaspoon dried basil",
        "1 teaspoon dried oregano",
        "Salt and pepper to taste",
        "Grated Parmesan cheese for serving"
      ]
    },
    {
      name: "Vegetable Curry",
      description: "Flavorful Indian curry with mixed vegetables and spices",
      tags: ["indian", "curry", "vegetarian", "gluten-free"],
      ingredients: [
        "2 cups mixed vegetables (carrots, peas, potatoes, cauliflower)",
        "1 onion, finely chopped",
        "2 cloves garlic, minced",
        "1 tablespoon curry powder",
        "1 teaspoon turmeric",
        "1 teaspoon cumin",
        "1 can coconut milk",
        "2 tablespoons vegetable oil",
        "Salt to taste",
        "Fresh cilantro for garnish"
      ]
    },
    {
      name: "Grilled Chicken Tacos",
      description: "Juicy grilled chicken in soft tortillas with fresh toppings",
      tags: ["mexican", "chicken", "dairy-free"],
      ingredients: [
        "1 pound boneless chicken breasts",
        "2 tablespoons taco seasoning",
        "8 small corn tortillas",
        "1 cup shredded lettuce",
        "1 tomato, diced",
        "1/2 red onion, finely chopped",
        "1 avocado, sliced",
        "Fresh cilantro",
        "Lime wedges",
        "Hot sauce for serving"
      ]
    },
    {
      name: "Greek Salad",
      description: "Fresh Mediterranean salad with cucumbers, tomatoes, olives and feta",
      tags: ["mediterranean", "greek", "vegetarian", "gluten-free"],
      ingredients: [
        "1 large cucumber, chopped",
        "4 tomatoes, chopped",
        "1 red onion, sliced",
        "1 cup kalamata olives",
        "1 cup feta cheese, cubed",
        "2 tablespoons olive oil",
        "1 tablespoon red wine vinegar",
        "1 teaspoon dried oregano",
        "Salt and pepper to taste"
      ]
    },
    {
      name: "Chocolate Chip Cookies",
      description: "Classic homemade cookies with chocolate chips and brown sugar",
      tags: ["dessert", "baking", "american", "vegetarian"],
      ingredients: [
        "2 1/4 cups all-purpose flour",
        "1 teaspoon baking soda",
        "1 teaspoon salt",
        "1 cup butter, softened",
        "3/4 cup granulated sugar",
        "3/4 cup packed brown sugar",
        "2 large eggs",
        "2 teaspoons vanilla extract",
        "2 cups semi-sweet chocolate chips"
      ]
    },
    {
      name: "Teriyaki Salmon",
      description: "Pan-seared salmon glazed with homemade teriyaki sauce",
      tags: ["asian", "japanese", "fish", "gluten-free", "dairy-free"],
      ingredients: [
        "4 salmon fillets",
        "1/4 cup soy sauce",
        "1/4 cup mirin",
        "2 tablespoons honey",
        "1 tablespoon grated ginger",
        "2 cloves garlic, minced",
        "1 tablespoon vegetable oil",
        "Sesame seeds for garnish",
        "Sliced green onions for garnish"
      ]
    },
    {
      name: "Quinoa Bowl with Roasted Vegetables",
      description: "Nutritious bowl with quinoa and colorful roasted vegetables",
      tags: ["healthy", "vegetarian", "vegan", "gluten-free", "dairy-free"],
      ingredients: [
        "1 cup quinoa",
        "2 cups vegetable broth",
        "1 bell pepper, chopped",
        "1 zucchini, chopped",
        "1 red onion, chopped",
        "1 cup cherry tomatoes",
        "2 tablespoons olive oil",
        "1 teaspoon dried thyme",
        "Salt and pepper to taste",
        "1 tablespoon lemon juice",
        "Fresh parsley for garnish"
      ]
    },
    {
      name: "Beef Stir Fry",
      description: "Quick and flavorful beef stir fry with vegetables and soy sauce",
      tags: ["asian", "chinese", "beef", "dairy-free"],
      ingredients: [
        "1 pound beef sirloin, thinly sliced",
        "2 cups mixed vegetables (bell peppers, broccoli, carrots)",
        "3 tablespoons soy sauce",
        "1 tablespoon hoisin sauce",
        "1 tablespoon vegetable oil",
        "2 cloves garlic, minced",
        "1 tablespoon grated ginger",
        "2 green onions, sliced",
        "1 teaspoon cornstarch",
        "Cooked rice for serving"
      ]
    },
    {
      name: "Mushroom Risotto",
      description: "Creamy Italian risotto with mushrooms and Parmesan cheese",
      tags: ["italian", "vegetarian", "gluten-free", "rice"],
      ingredients: [
        "1 1/2 cups arborio rice",
        "4 cups vegetable broth, warmed",
        "1/2 cup dry white wine",
        "8 oz mixed mushrooms, sliced",
        "1 small onion, finely chopped",
        "2 cloves garlic, minced",
        "3 tablespoons butter, divided",
        "2 tablespoons olive oil",
        "1/2 cup grated Parmesan cheese",
        "2 tablespoons fresh parsley, chopped",
        "Salt and black pepper to taste"
      ],
      youtubeUrl: "https://www.youtube.com/embed/BBC_f8-SpBU"
    },
    {
      name: "Sheet Pan Chicken and Vegetables",
      description: "Easy one-pan roasted chicken and vegetables for a quick weeknight dinner",
      tags: ["american", "chicken", "gluten-free", "dairy-free", "one-pan"],
      ingredients: [
        "4 chicken thighs, bone-in and skin-on",
        "2 cups baby potatoes, halved",
        "1 red bell pepper, chopped",
        "1 yellow bell pepper, chopped",
        "1 red onion, cut into wedges",
        "2 carrots, cut into chunks",
        "3 tablespoons olive oil",
        "2 teaspoons Italian seasoning",
        "1 teaspoon garlic powder",
        "1/2 teaspoon paprika",
        "Salt and pepper to taste",
        "Fresh rosemary sprigs (optional)"
      ]
    },
    {
      name: "Thai Coconut Soup (Tom Kha)",
      description: "Aromatic Thai soup with coconut milk, lime, and fragrant herbs",
      tags: ["thai", "asian", "soup", "gluten-free", "dairy-free"],
      ingredients: [
        "4 cups chicken or vegetable broth",
        "2 cans (13.5 oz each) coconut milk",
        "2-inch piece galangal or ginger, sliced",
        "2 stalks lemongrass, bruised and cut into 2-inch pieces",
        "4 kaffir lime leaves (or 1 tablespoon lime zest)",
        "2 tablespoons fish sauce (or soy sauce for vegetarian)",
        "2 tablespoons lime juice",
        "1 tablespoon sugar",
        "8 oz mushrooms, sliced",
        "1 pound chicken breast, thinly sliced (omit for vegetarian)",
        "2 tablespoons Thai chili paste",
        "Fresh cilantro and green onions for garnish"
      ],
      youtubeUrl: "https://www.youtube.com/embed/4eeaYwQsYXs"
    },
    {
      name: "Moroccan Chickpea Tagine",
      description: "Fragrant Moroccan stew with chickpeas, vegetables, and warm spices",
      tags: ["moroccan", "middle eastern", "vegetarian", "vegan", "gluten-free", "dairy-free"],
      ingredients: [
        "2 cans (15 oz each) chickpeas, drained and rinsed",
        "1 large onion, chopped",
        "3 cloves garlic, minced",
        "2 carrots, diced",
        "1 red bell pepper, chopped",
        "1 zucchini, diced",
        "1 can (14 oz) diced tomatoes",
        "1/2 cup vegetable broth",
        "1/4 cup dried apricots, chopped",
        "2 tablespoons olive oil",
        "1 tablespoon tomato paste",
        "1 teaspoon ground cumin",
        "1 teaspoon ground coriander",
        "1 teaspoon cinnamon",
        "1/2 teaspoon turmeric",
        "1/4 teaspoon cayenne pepper (optional)",
        "Fresh mint and cilantro for garnish",
        "Couscous for serving (optional)"
      ]
    },
    {
      name: "Lemon Garlic Butter Shrimp Pasta",
      description: "Quick and luxurious pasta dish with shrimp in a lemon garlic butter sauce",
      tags: ["italian", "seafood", "pasta", "quick"],
      ingredients: [
        "12 oz linguine or spaghetti",
        "1 pound large shrimp, peeled and deveined",
        "4 tablespoons butter",
        "4 cloves garlic, minced",
        "1 lemon (juice and zest)",
        "1/4 cup white wine (or chicken broth)",
        "1/4 cup fresh parsley, chopped",
        "1/4 teaspoon red pepper flakes (optional)",
        "Salt and black pepper to taste",
        "1/4 cup grated Parmesan cheese for serving"
      ],
      youtubeUrl: "https://www.youtube.com/embed/N9ZC1jSZYU0"
    },
    {
      name: "Korean Bibimbap",
      description: "Colorful Korean rice bowl with vegetables, beef, and gochujang sauce",
      tags: ["korean", "asian", "beef", "rice", "gluten-free"],
      ingredients: [
        "2 cups cooked short-grain rice",
        "1/2 pound lean ground beef or sliced beef",
        "2 tablespoons soy sauce",
        "1 tablespoon sesame oil",
        "1 tablespoon brown sugar",
        "2 cloves garlic, minced",
        "1 carrot, julienned",
        "1 zucchini, julienned",
        "2 cups spinach, blanched",
        "1 cup bean sprouts, blanched",
        "4 eggs, fried sunny-side up",
        "2 tablespoons gochujang (Korean chili paste)",
        "1 tablespoon honey",
        "Toasted sesame seeds for garnish",
        "Green onions, sliced, for garnish"
      ]
    },
    {
      name: "Butternut Squash Soup",
      description: "Creamy and warming butternut squash soup with hints of nutmeg and sage",
      tags: ["american", "soup", "vegetarian", "gluten-free", "fall"],
      ingredients: [
        "1 large butternut squash, peeled, seeded, and cubed",
        "1 onion, chopped",
        "2 carrots, chopped",
        "2 cloves garlic, minced",
        "4 cups vegetable broth",
        "1/2 cup heavy cream (or coconut milk for dairy-free)",
        "2 tablespoons olive oil",
        "1 teaspoon ground nutmeg",
        "1 tablespoon fresh sage, chopped (or 1 teaspoon dried)",
        "Salt and pepper to taste",
        "Roasted pumpkin seeds for garnish (optional)",
        "Drizzle of cream for serving (optional)"
      ],
      youtubeUrl: "https://www.youtube.com/embed/JoP0JBTlcZY"
    },
    {
      name: "Mediterranean Stuffed Bell Peppers",
      description: "Bell peppers stuffed with quinoa, vegetables, and Mediterranean flavors",
      tags: ["mediterranean", "vegetarian", "gluten-free", "healthy"],
      ingredients: [
        "6 bell peppers, any color, tops removed and seeded",
        "1 cup quinoa, rinsed",
        "2 cups vegetable broth",
        "1 can (15 oz) chickpeas, drained and rinsed",
        "1 medium zucchini, diced",
        "1 cup cherry tomatoes, halved",
        "1/2 cup red onion, diced",
        "2 cloves garlic, minced",
        "1/2 cup kalamata olives, pitted and sliced",
        "1/2 cup feta cheese, crumbled",
        "2 tablespoons olive oil",
        "2 tablespoons lemon juice",
        "1 teaspoon dried oregano",
        "1/2 cup fresh parsley, chopped",
        "Salt and pepper to taste"
      ]
    },
    {
      name: "Homemade Pizza Dough",
      description: "Classic homemade pizza dough for creating your perfect pizza",
      tags: ["italian", "baking", "basics"],
      ingredients: [
        "3 1/2 cups all-purpose flour",
        "1 tablespoon active dry yeast",
        "1 tablespoon sugar",
        "1 1/2 cups warm water (about 110°F)",
        "2 tablespoons olive oil",
        "2 teaspoons salt",
        "1 teaspoon garlic powder (optional)",
        "1 teaspoon dried oregano (optional)",
        "Cornmeal for dusting (optional)"
      ],
      youtubeUrl: "https://www.youtube.com/embed/G-jPoROGHGE"
    },
    {
      name: "Baked Salmon with Lemon and Dill",
      description: "Simple yet elegant baked salmon with fresh lemon and dill",
      tags: ["seafood", "fish", "gluten-free", "dairy-free", "low-carb", "quick"],
      ingredients: [
        "4 salmon fillets (about 6 oz each)",
        "2 tablespoons olive oil",
        "2 lemons (one sliced, one for juice)",
        "3 cloves garlic, minced",
        "2 tablespoons fresh dill, chopped",
        "1 teaspoon salt",
        "1/2 teaspoon black pepper",
        "1 tablespoon honey or maple syrup (optional)",
        "Fresh parsley for garnish"
      ]
    },
    {
      name: "Vegetarian Chili",
      description: "Hearty and flavorful vegetarian chili packed with beans and vegetables",
      tags: ["american", "vegetarian", "vegan", "gluten-free", "dairy-free", "one-pot"],
      ingredients: [
        "2 cans (15 oz each) black beans, drained and rinsed",
        "1 can (15 oz) kidney beans, drained and rinsed",
        "1 can (15 oz) corn kernels, drained",
        "1 can (28 oz) diced tomatoes",
        "1 onion, chopped",
        "1 red bell pepper, chopped",
        "1 green bell pepper, chopped",
        "3 cloves garlic, minced",
        "2 tablespoons olive oil",
        "2 tablespoons chili powder",
        "1 tablespoon ground cumin",
        "1 teaspoon smoked paprika",
        "1/2 teaspoon cayenne pepper (optional)",
        "1 cup vegetable broth",
        "Salt and pepper to taste",
        "Toppings: avocado, cilantro, lime wedges, jalapeños (optional)"
      ],
      youtubeUrl: "https://www.youtube.com/embed/jaN3qsqXt38"
    }
  ];
  
  return sampleRecipes.map((recipe, index) => {
    return {
      id: index + 1,
      name: recipe.name,
      description: recipe.description,
      image: sampleImages[index % sampleImages.length],
      tags: recipe.tags,
      matchScore: 50, // Default match score
      youtubeUrl: recipe.youtubeUrl,
      recipe: {
        ingredients: recipe.ingredients,
        instructions: generateInstructions(recipe.ingredients),
        prepTime: `${Math.floor(Math.random() * 20) + 5} minutes`,
        cookTime: `${Math.floor(Math.random() * 40) + 10} minutes`,
        servings: Math.floor(Math.random() * 4) + 2,
      }
    };
  });
};
