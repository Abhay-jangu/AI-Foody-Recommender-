
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { useAuth } from '@/hooks/useAuth';

const signupSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters" }),
  email: z.string().email({ message: "Please enter a valid email address" }),
  password: z.string().min(6, { message: "Password must be at least 6 characters" }),
  dietaryPreferences: z.object({
    vegetarian: z.boolean().default(false),
    glutenFree: z.boolean().default(false),
    dairyFree: z.boolean().default(false),
  }),
});

type SignupFormValues = z.infer<typeof signupSchema>;

interface SignupFormProps {
  onSuccess: () => void;
}

const SignupForm = ({ onSuccess }: SignupFormProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const { signup } = useAuth();

  const form = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      dietaryPreferences: {
        vegetarian: false,
        glutenFree: false,
        dairyFree: false,
      },
    },
  });

  const onSubmit = async (data: SignupFormValues) => {
    setIsLoading(true);
    try {
      await signup(data.email, data.password, {
        name: data.name,
        dietaryPreferences: data.dietaryPreferences,
      });
      toast.success("Account created successfully! Please login.");
      onSuccess();
    } catch (error) {
      console.error("Signup error:", error);
      toast.error("Failed to create account. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Name</FormLabel>
              <FormControl>
                <Input 
                  placeholder="John Doe" 
                  {...field} 
                  disabled={isLoading}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input 
                  placeholder="you@example.com" 
                  {...field} 
                  disabled={isLoading}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Password</FormLabel>
              <FormControl>
                <Input 
                  type="password" 
                  placeholder="••••••••" 
                  {...field} 
                  disabled={isLoading}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="space-y-2">
          <p className="text-sm font-medium">Dietary Preferences</p>
          
          <FormField
            control={form.control}
            name="dietaryPreferences.vegetarian"
            render={({ field }) => (
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="vegetarian" 
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
                <FormLabel htmlFor="vegetarian" className="text-sm font-normal cursor-pointer">
                  Vegetarian
                </FormLabel>
              </div>
            )}
          />
          
          <FormField
            control={form.control}
            name="dietaryPreferences.glutenFree"
            render={({ field }) => (
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="glutenFree" 
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
                <FormLabel htmlFor="glutenFree" className="text-sm font-normal cursor-pointer">
                  Gluten-Free
                </FormLabel>
              </div>
            )}
          />
          
          <FormField
            control={form.control}
            name="dietaryPreferences.dairyFree"
            render={({ field }) => (
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="dairyFree" 
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
                <FormLabel htmlFor="dairyFree" className="text-sm font-normal cursor-pointer">
                  Dairy-Free
                </FormLabel>
              </div>
            )}
          />
        </div>

        <Button 
          type="submit" 
          className="w-full" 
          disabled={isLoading}
        >
          {isLoading ? "Creating Account..." : "Create Account"}
        </Button>
      </form>
    </Form>
  );
};

export default SignupForm;
