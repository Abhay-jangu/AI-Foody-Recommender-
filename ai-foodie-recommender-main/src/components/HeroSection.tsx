
import React, { useEffect, useRef } from 'react';
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const HeroSection = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const subheadingRef = useRef<HTMLParagraphElement>(null);
  const buttonRef = useRef<HTMLDivElement>(null);
  const circleRef = useRef<HTMLDivElement>(null);

  // Animation on mount
  useEffect(() => {
    const section = sectionRef.current;
    const heading = headingRef.current;
    const subheading = subheadingRef.current;
    const button = buttonRef.current;
    const circle = circleRef.current;

    if (section && heading && subheading && button && circle) {
      // Animate elements with slight delay between them
      setTimeout(() => heading.classList.add('revealed'), 100);
      setTimeout(() => subheading.classList.add('revealed'), 300);
      setTimeout(() => button.classList.add('revealed'), 500);
      setTimeout(() => circle.classList.add('opacity-100', 'scale-100'), 700);
    }
  }, []);

  // Parallax effect on mouse move
  useEffect(() => {
    const section = sectionRef.current;
    const circle = circleRef.current;

    if (!section || !circle) return;

    const handleMouseMove = (e: MouseEvent) => {
      const { clientX, clientY } = e;
      const sectionRect = section.getBoundingClientRect();
      
      // Calculate mouse position relative to the center of the section
      const centerX = sectionRect.left + sectionRect.width / 2;
      const centerY = sectionRect.top + sectionRect.height / 2;
      
      // Calculate offset from center (normalized between -1 and 1)
      const offsetX = (clientX - centerX) / (sectionRect.width / 2);
      const offsetY = (clientY - centerY) / (sectionRect.height / 2);
      
      // Apply subtle transform to circle based on mouse position
      if (circle) {
        circle.style.transform = `translate(${offsetX * 30}px, ${offsetY * 30}px) scale(1)`;
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  return (
    <section 
      id="home"
      ref={sectionRef}
      className="min-h-[100vh] flex items-center justify-center relative overflow-hidden pt-16"
    >
      <div className="container mx-auto px-6 md:px-8 relative z-10">
        <div className="max-w-3xl mx-auto text-center">
          <h1 
            ref={headingRef}
            className="text-4xl md:text-6xl font-bold mb-6 tracking-tight reveal-on-scroll"
          >
            Discover Your <br className="md:hidden" />
            <span className="text-primary">Perfect Meal</span>
          </h1>
          
          <p 
            ref={subheadingRef}
            className="text-lg md:text-xl text-muted-foreground mb-8 md:mb-10 max-w-2xl mx-auto reveal-on-scroll"
          >
            Your Quirk, Our Perk - AI-Powered Food Recommendations Tailored Just for You
          </p>
          
          <div 
            ref={buttonRef}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 reveal-on-scroll"
          >
            <a 
              href="#recommendation" 
              className="px-8 py-3 bg-primary text-primary-foreground rounded-full font-medium transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5"
            >
              Get Recommendations
            </a>
            <a 
              href="#philosophy" 
              className="px-8 py-3 bg-transparent border border-primary/20 rounded-full font-medium transition-all duration-300 hover:border-primary/60"
            >
              Our Philosophy
            </a>
          </div>
        </div>
      </div>

      {/* Decorative circle */}
      <div 
        ref={circleRef}
        className="absolute w-[500px] h-[500px] md:w-[800px] md:h-[800px] rounded-full bg-primary/5 opacity-0 scale-90 transition-all duration-1000 ease-out"
        style={{ top: 'calc(50% - 250px)', left: 'calc(50% - 250px)' }}
      />

      {/* Subtle gradient overlay */}
      <div className="absolute inset-0 hero-gradient opacity-50" />
    </section>
  );
};

export default HeroSection;
