
export interface FoodItem {
  id: number;
  name: string;
  description: string;
  image: string;
  tags: string[];
  matchScore: number;
  youtubeUrl?: string;
  recipe?: {
    ingredients: string[];
    instructions: string[];
    prepTime: string;
    cookTime: string;
    servings: number;
  };
}
