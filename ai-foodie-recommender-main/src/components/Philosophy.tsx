
import React, { useEffect, useRef } from 'react';
import { cn } from "@/lib/utils";

interface Principle {
  id: number;
  title: string;
  description: string;
  icon: React.ReactNode;
}

const Philosophy = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  
  // Food-focused principle data with icon components
  const principles: Principle[] = [
    {
      id: 1,
      title: "Freshness",
      description: "We believe in using only the freshest ingredients. Quality is never compromised, ensuring every bite delivers maximum flavor and nutrition.",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-salad">
          <path d="M7 21h10" />
          <path d="M12 21a9 9 0 0 0 9-9H3a9 9 0 0 0 9 9Z" />
          <path d="M11.38 12a2.4 2.4 0 0 1-.4-4.77 2.4 2.4 0 0 1 3.2-2.77 2.4 2.4 0 0 1 3.47-.63 2.4 2.4 0 0 1 1.07 3.93" />
          <path d="M11.55 7.5a2.4 2.4 0 0 1 2.45-1" />
          <path d="M8.5 10.5a2.4 2.4 0 0 1 2.45-1" />
          <path d="M14.5 10.5a2.4 2.4 0 0 1 2.45-1" />
          <path d="M3 15h18" />
        </svg>
      )
    },
    {
      id: 2,
      title: "Balance",
      description: "Great food is about balance - flavors, textures, and nutrition working in harmony to create a truly satisfying culinary experience.",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-utensils">
          <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" />
          <path d="M7 2v20" />
          <path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Z" />
        </svg>
      )
    },
    {
      id: 3,
      title: "Tradition",
      description: "We honor culinary traditions while embracing innovation, creating dishes that respect their heritage but aren't afraid to evolve.",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-chef-hat">
          <path d="M6 13.87A4 4 0 0 1 7.41 6a5.11 5.11 0 0 1 1.05-1.54 5 5 0 0 1 7.08 0A5.11 5.11 0 0 1 16.59 6 4 4 0 0 1 18 13.87V21H6Z" />
          <line x1="6" x2="18" y1="17" y2="17" />
        </svg>
      )
    },
    {
      id: 4,
      title: "Sustainability",
      description: "We're committed to sustainable food practices that are good for both people and planet, from sourcing locally to reducing waste.",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-sprout">
          <path d="M7 20h10" />
          <path d="M10 20c5.5-2.5.8-6.4 3-10" />
          <path d="M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z" />
          <path d="M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z" />
        </svg>
      )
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
      id="philosophy" 
      ref={sectionRef}
      className="py-20 md:py-32 bg-theme-light-green/10"
    >
      <div className="container mx-auto px-6 md:px-8">
        <div className="max-w-3xl mx-auto text-center mb-16 md:mb-24 reveal-on-scroll">
          <div className="inline-block px-3 py-1 bg-theme-green/20 rounded-full text-sm font-medium mb-4">Our Food Philosophy</div>
          <h2 className="text-3xl md:text-4xl font-bold mb-4 text-theme-red">Culinary Principles</h2>
          <p className="text-muted-foreground">
            Our approach to food is guided by these core principles that inform everything from ingredient selection to final presentation.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
          {principles.map((principle, index) => (
            <div 
              key={principle.id}
              className={cn(
                "flex p-6 bg-white rounded-2xl shadow-sm border border-theme-beige/20 reveal-on-scroll",
                "transform transition-all duration-300 hover:shadow-md hover:-translate-y-1"
              )}
              style={{ transitionDelay: `${index * 100}ms` }}
            >
              <div className="flex-shrink-0 mr-4 p-3 bg-theme-light-green/30 text-theme-green rounded-xl h-fit">
                {principle.icon}
              </div>
              <div>
                <h3 className="text-xl font-bold mb-2 text-theme-pink">{principle.title}</h3>
                <p className="text-muted-foreground">{principle.description}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-20 max-w-3xl mx-auto text-center p-8 bg-theme-beige/10 border border-theme-beige/30 rounded-2xl reveal-on-scroll">
          <blockquote className="text-xl italic font-medium text-theme-pink">
            "Cooking is at once child's play and adult joy. And cooking done with care is an act of love."
          </blockquote>
          <p className="mt-4 text-muted-foreground">— Craig Claiborne</p>
        </div>
      </div>
    </section>
  );
};

export default Philosophy;
