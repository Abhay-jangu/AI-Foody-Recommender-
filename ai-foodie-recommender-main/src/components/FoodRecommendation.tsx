import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { BookOpen, Heart, HeartOff, Youtube } from "lucide-react";
import { useAuth } from '@/hooks/useAuth';
import AuthDialog from './auth/AuthDialog';
import { fetchRecipeData } from '@/utils/recipeDataService';
import type { FoodItem } from '@/types/food';

const FoodRecommendation = () => {
  const { isAuthenticated, user, updateUserPreferences } = useAuth();
  const [authDialogOpen, setAuthDialogOpen] = useState(false);
  const [preferences, setPreferences] = useState({
    favorite: "",
    spicyLevel: 0,
    vegetarian: false,
    glutenFree: false,
    dairyFree: false,
  });
  const [loading, setLoading] = useState(false);
  const [recommendations, setRecommendations] = useState<FoodItem[]>([]);
  const [selectedFood, setSelectedFood] = useState<FoodItem | null>(null);
  const [recipeDialogOpen, setRecipeDialogOpen] = useState(false);
  const [searchKeywords, setSearchKeywords] = useState<string[]>([]);
  const [previousRecommendations, setPreviousRecommendations] = useState<number[]>([]);
  const [recipeData, setRecipeData] = useState<FoodItem[]>([]);
  const [isDataLoaded, setIsDataLoaded] = useState(false);

  useEffect(() => {
    const loadRecipeData = async () => {
      try {
        const data = await fetchRecipeData();
        setRecipeData(data);
        setIsDataLoaded(true);
      } catch (error) {
        console.error("Failed to load recipe data:", error);
        toast.error("Failed to load recipe database. Using sample data instead.");
        setRecipeData(sampleFoodData);
        setIsDataLoaded(true);
      }
    };
    
    loadRecipeData();
  }, []);

  useEffect(() => {
    if (user) {
      setPreferences(prev => ({
        ...prev,
        vegetarian: user.dietaryPreferences.vegetarian,
        glutenFree: user.dietaryPreferences.glutenFree,
        dairyFree: user.dietaryPreferences.dairyFree,
      }));
    }
  }, [user]);

  const sampleFoodData: FoodItem[] = [
    // ... keep existing sampleFoodData
  ];

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setPreferences({
      ...preferences,
      [name]: value,
    });
  };

  const handleCheckboxChange = (name: string, checked: boolean) => {
    setPreferences({
      ...preferences,
      [name]: checked,
    });

    if (isAuthenticated && user) {
      const updatedPrefs = {
        ...user.dietaryPreferences,
        [name]: checked
      };
      
      updateUserPreferences({
        dietaryPreferences: updatedPrefs
      });
    }
  };

  const getRecommendations = () => {
    if (!preferences.favorite.trim()) {
      toast.error("Please enter at least one food you enjoy!");
      return;
    }

    if (!isAuthenticated) {
      const wantToSignup = window.confirm(
        "Sign up to get more personalized recommendations based on your preferences. Would you like to create an account?"
      );
      
      if (wantToSignup) {
        setAuthDialogOpen(true);
        return;
      }
    }

    setLoading(true);

    const userKeywords = preferences.favorite.toLowerCase().split(/,|\s+/).filter(Boolean);
    setSearchKeywords(userKeywords);

    setTimeout(() => {
      const dataSource = isDataLoaded && recipeData.length > 0 ? recipeData : sampleFoodData;
      
      let filtered = [...dataSource].map(item => {
        const foodItem = { ...item };
        
        let score = 0;
        
        const randomVariation = Math.floor(Math.random() * 30) - 15;
        score += randomVariation;
        
        if (preferences.vegetarian && item.tags.includes("vegetarian")) {
          score += 30;
        }
        
        if (preferences.glutenFree && item.tags.includes("gluten-free")) {
          score += 30;
        }
        
        if (preferences.dairyFree && !item.tags.includes("dairy")) {
          score += 30;
        }
        
        if (previousRecommendations.includes(item.id)) {
          score -= 25;
        }
        
        const foodKeywords = [...item.tags, ...item.name.toLowerCase().split(' ')];
        
        userKeywords.forEach(keyword => {
          if (keyword.length > 2) {
            foodKeywords.forEach(foodKeyword => {
              if (foodKeyword.includes(keyword)) {
                score += 15;
              }
            });
            
            if (item.description.toLowerCase().includes(keyword)) {
              score += 10;
            }

            if (item.recipe?.ingredients.some(ingredient => 
              ingredient.toLowerCase().includes(keyword))) {
              score += 20;
            }
          }
        });
        
        if (isAuthenticated && user) {
          user.favoriteIngredients.forEach(ingredient => {
            if (item.recipe?.ingredients.some(i => i.toLowerCase().includes(ingredient.toLowerCase()))) {
              score += 20;
            }
          });
          
          if (user.favoriteRecipes.includes(item.id)) {
            score += 50;
          }
        }
        
        foodItem.matchScore = Math.min(Math.max(Math.round(score), 30), 100);
        
        return foodItem;
      });
      
      if (preferences.vegetarian) {
        filtered = filtered.filter(item => item.tags.includes("vegetarian"));
      }
      
      if (preferences.glutenFree) {
        filtered = filtered.filter(item => item.tags.includes("gluten-free"));
      }
      
      if (preferences.dairyFree) {
        filtered = filtered.filter(item => !item.tags.includes("dairy"));
      }
      
      filtered.sort((a, b) => b.matchScore - a.matchScore);
      
      const newRecommendationIds = filtered.slice(0, 3).map(item => item.id);
      setPreviousRecommendations(prev => [...prev, ...newRecommendationIds]);
      
      if (filtered.length > 3) {
        const topMatch = filtered[0];
        const rest = filtered.slice(1);
        
        for (let i = rest.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [rest[i], rest[j]] = [rest[j], rest[i]];
        }
        
        filtered = [topMatch, ...rest];
      }
      
      setRecommendations(filtered);
      setLoading(false);
      
      if (filtered.length === 0) {
        toast.info("No matches found. Try adjusting your preferences!");
      } else {
        toast.success(`Found ${filtered.length} recommendations for you!`);
      }
    }, 1500);
  };

  const handleViewRecipe = (food: FoodItem) => {
    setSelectedFood(food);
    setRecipeDialogOpen(true);
  };

  const toggleFavorite = (foodId: number) => {
    if (!isAuthenticated) {
      toast.error("Please log in to save favorites");
      setAuthDialogOpen(true);
      return;
    }
    
    if (!user) return;
    
    const isFavorite = user.favoriteRecipes.includes(foodId);
    let updatedFavorites: number[];
    
    if (isFavorite) {
      updatedFavorites = user.favoriteRecipes.filter(id => id !== foodId);
      toast.success("Removed from favorites");
    } else {
      updatedFavorites = [...user.favoriteRecipes, foodId];
      toast.success("Added to favorites");
    }
    
    updateUserPreferences({
      favoriteRecipes: updatedFavorites
    });
  };

  const isFavorite = (foodId: number): boolean => {
    return isAuthenticated && user ? user.favoriteRecipes.includes(foodId) : false;
  };

  const highlightMatches = (text: string) => {
    if (searchKeywords.length === 0) return text;
    
    let highlightedText = text;
    searchKeywords.forEach(keyword => {
      if (keyword.length > 2) {
        const regex = new RegExp(`(${keyword})`, 'gi');
        highlightedText = highlightedText.replace(regex, '<mark class="bg-theme-light-green/30 px-0.5 rounded">$1</mark>');
      }
    });
    
    return <span dangerouslySetInnerHTML={{ __html: highlightedText }} />;
  };

  return (
    <section id="recommendation" className="py-20 bg-gradient-to-b from-background to-secondary/20">
      <div className="container mx-auto px-6 md:px-8">
        <div className="text-center mb-12 reveal-on-scroll">
          <div className="inline-block px-3 py-1 bg-primary/10 rounded-full text-sm font-medium mb-4">
            AI-Powered
          </div>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Get Your Personalized Food Recommendations
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Tell us what you like, and our AI will suggest dishes tailored to your taste preferences.
            {isAuthenticated ? " Your preferences are saved automatically." : " Sign up to save your preferences!"}
          </p>
        </div>

        <div className="max-w-3xl mx-auto bg-card rounded-xl p-6 shadow-sm border border-primary/10 reveal-on-scroll">
          <div className="grid gap-6">
            <div>
              <Label htmlFor="favorite">What foods do you enjoy?</Label>
              <Input
                id="favorite"
                name="favorite"
                placeholder="e.g., pizza, thai curry, pasta, chocolate, indian"
                value={preferences.favorite}
                onChange={handleInputChange}
                className="mt-2"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="vegetarian" 
                  checked={preferences.vegetarian}
                  onCheckedChange={(checked) => 
                    handleCheckboxChange("vegetarian", checked as boolean)
                  } 
                />
                <Label htmlFor="vegetarian">Vegetarian</Label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="glutenFree" 
                  checked={preferences.glutenFree}
                  onCheckedChange={(checked) => 
                    handleCheckboxChange("glutenFree", checked as boolean)
                  } 
                />
                <Label htmlFor="glutenFree">Gluten-Free</Label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="dairyFree" 
                  checked={preferences.dairyFree}
                  onCheckedChange={(checked) => 
                    handleCheckboxChange("dairyFree", checked as boolean)
                  } 
                />
                <Label htmlFor="dairyFree">Dairy-Free</Label>
              </div>
            </div>

            <Button 
              onClick={getRecommendations} 
              disabled={loading}
              className="w-full"
            >
              {loading ? "Finding matches..." : "Get Recommendations"}
            </Button>
          </div>
        </div>

        {recommendations.length > 0 && (
          <div className="mt-16 reveal-on-scroll">
            <h3 className="text-2xl font-bold text-center mb-8">Your Personalized Recommendations</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {recommendations.map((item) => (
                <Card key={item.id} className="overflow-hidden transform transition-all duration-300 hover:-translate-y-1 hover:shadow-md">
                  <div className="h-48 overflow-hidden">
                    <img 
                      src={item.image} 
                      alt={item.name} 
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <CardHeader>
                    <CardTitle className="flex justify-between items-center">
                      <span>{highlightMatches(item.name)}</span>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8" 
                        onClick={() => toggleFavorite(item.id)}
                      >
                        {isFavorite(item.id) ? (
                          <Heart className="h-5 w-5 fill-primary text-primary" />
                        ) : (
                          <Heart className="h-5 w-5" />
                        )}
                      </Button>
                    </CardTitle>
                    <CardDescription className="flex items-center">
                      <span className="text-primary font-semibold">{item.matchScore}% match</span>
                      <span className="ml-2 flex">
                        {Array(Math.round(item.matchScore/20)).fill(0).map((_, i) => (
                          <span key={i} className="text-primary">★</span>
                        ))}
                      </span>
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p>{highlightMatches(item.description)}</p>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {item.tags.map(tag => (
                        <span 
                          key={tag} 
                          className={`text-xs px-2 py-1 rounded-full ${
                            searchKeywords.some(keyword => tag.includes(keyword)) 
                              ? "bg-theme-light-green text-black" 
                              : "bg-secondary"
                          }`}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </CardContent>
                  <CardFooter className="flex gap-2">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="flex-1"
                      onClick={() => handleViewRecipe(item)}
                    >
                      <BookOpen className="mr-1" size={16} />
                      View Recipe
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          </div>
        )}

        <Dialog open={recipeDialogOpen} onOpenChange={setRecipeDialogOpen}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            {selectedFood && (
              <>
                <DialogHeader>
                  <DialogTitle className="text-2xl flex items-center justify-between">
                    <span>{selectedFood.name} Recipe</span>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8" 
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavorite(selectedFood.id);
                      }}
                    >
                      {isFavorite(selectedFood.id) ? (
                        <Heart className="h-5 w-5 fill-primary text-primary" />
                      ) : (
                        <Heart className="h-5 w-5" />
                      )}
                    </Button>
                  </DialogTitle>
                  <DialogDescription>
                    <div className="flex items-center gap-2 mt-2 text-sm">
                      <span className="bg-primary/10 px-3 py-1 rounded-full">
                        Prep: {selectedFood.recipe?.prepTime}
                      </span>
                      <span className="bg-primary/10 px-3 py-1 rounded-full">
                        Cook: {selectedFood.recipe?.cookTime}
                      </span>
                      <span className="bg-primary/10 px-3 py-1 rounded-full">
                        Serves: {selectedFood.recipe?.servings}
                      </span>
                    </div>
                  </DialogDescription>
                </DialogHeader>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                  <div>
                    <h4 className="text-lg font-semibold mb-3">Ingredients</h4>
                    <ul className="space-y-2">
                      {selectedFood.recipe?.ingredients.map((ingredient, idx) => (
                        <li key={idx} className="flex items-start">
                          <span className="inline-block h-2 w-2 bg-primary rounded-full mt-2 mr-2"></span>
                          {highlightMatches(ingredient)}
                        </li>
                      ))}
                    </ul>
                  </div>
                  
                  <div>
                    <h4 className="text-lg font-semibold mb-3">Instructions</h4>
                    <ol className="space-y-4">
                      {selectedFood.recipe?.instructions.map((step, idx) => (
                        <li key={idx} className="flex">
                          <span className="font-bold text-primary mr-2">{idx + 1}.</span>
                          <span>{highlightMatches(step)}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>
                
                {selectedFood.youtubeUrl && (
                  <div className="mt-6">
                    <h4 className="text-lg font-semibold mb-3">Video Tutorial</h4>
                    <div className="aspect-w-16 aspect-h-9">
                      <iframe 
                        title={`${selectedFood.name} video tutorial`}
                        src={selectedFood.youtubeUrl} 
                        className="w-full h-64 rounded-lg"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                        allowFullScreen
                      ></iframe>
                    </div>
                  </div>
                )}
              </>
            )}
          </DialogContent>
        </Dialog>
        
        <AuthDialog isOpen={authDialogOpen} onOpenChange={setAuthDialogOpen} />
      </div>
    </section>
  );
};

export default FoodRecommendation;
