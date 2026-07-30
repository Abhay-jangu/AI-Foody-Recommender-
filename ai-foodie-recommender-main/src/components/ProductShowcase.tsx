
import React, { useEffect, useRef } from 'react';
import { cn } from "@/lib/utils";

interface Product {
  id: number;
  name: string;
  description: string;
  image: string;
  features: string[];
}

const ProductShowcase = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  
  // Sample product data - now focused on food recommendation services
  const products: Product[] = [
    {
      id: 1,
      name: "Taste Analysis",
      description: "Our advanced AI analyzes your food preferences to understand your unique taste profile.",
      image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1626&q=80",
      features: ["Personalized taste profiles", "Preference learning", "Flavor matching"]
    },
    {
      id: 2,
      name: "Dietary Customization",
      description: "Get recommendations that respect your dietary restrictions and health goals.",
      image: "https://images.unsplash.com/photo-1498837167922-ddd27525d352?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1548&q=80",
      features: ["Allergy-aware", "Diet-specific options", "Nutritional analysis"]
    },
    {
      id: 3,
      name: "Discovery Engine",
      description: "Expand your culinary horizons with new dishes that match your taste preferences.",
      image: "https://images.unsplash.com/photo-1547573854-74d2a71d0826?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1740&q=80",
      features: ["Global cuisine exploration", "Trending food finder", "Mood-based recommendations"]
    }
  ];

  // Scroll reveal animation
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
          }
        });
      },
      { threshold: 0.1 }
    );

    const elements = document.querySelectorAll('.reveal-on-scroll');
    elements.forEach((el) => observer.observe(el));

    return () => {
      elements.forEach((el) => observer.unobserve(el));
    };
  }, []);

  return (
    <section 
      id="products" 
      ref={sectionRef}
      className="py-20 md:py-32 bg-secondary/30"
    >
      <div className="container mx-auto px-6 md:px-8">
        <div className="text-center mb-16 md:mb-24 reveal-on-scroll">
          <div className="inline-block px-3 py-1 bg-primary/10 rounded-full text-sm font-medium mb-4">Our Services</div>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">How FoodPal Works</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Our AI-powered platform learns your preferences to create personalized food recommendations.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {products.map((product, index) => (
            <div 
              key={product.id}
              className={cn(
                "bg-white rounded-2xl overflow-hidden shadow-sm border border-primary/5 transition-all duration-500 hover:shadow-md reveal-on-scroll",
                "transform hover:-translate-y-1"
              )}
              style={{ transitionDelay: `${index * 100}ms` }}
            >
              <div className="relative h-64 overflow-hidden">
                <img 
                  src={product.image} 
                  alt={product.name}
                  className="w-full h-full object-cover transform transition-transform duration-700 hover:scale-105" 
                />
              </div>
              
              <div className="p-6">
                <h3 className="text-xl font-bold mb-2">{product.name}</h3>
                <p className="text-muted-foreground mb-4">{product.description}</p>
                
                <div className="mt-4">
                  {product.features.map((feature, i) => (
                    <div key={i} className="flex items-center mb-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-primary mr-2"></div>
                      <span className="text-sm">{feature}</span>
                    </div>
                  ))}
                </div>
                
                <div className="mt-6">
                  <a 
                    href="#recommendation" 
                    className="text-sm font-medium inline-flex items-center group"
                  >
                    Try it now
                    <svg 
                      xmlns="http://www.w3.org/2000/svg" 
                      className="h-4 w-4 ml-1 transform transition-transform duration-300 group-hover:translate-x-1" 
                      fill="none" 
                      viewBox="0 0 24 24" 
                      stroke="currentColor"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProductShowcase;
