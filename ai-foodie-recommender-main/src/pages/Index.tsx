
import React, { useEffect } from 'react';
import Navbar from '@/components/Navbar';
import HeroSection from '@/components/HeroSection';
import FoodRecommendation from '@/components/FoodRecommendation';
import Philosophy from '@/components/Philosophy';
import ProductShowcase from '@/components/ProductShowcase';
import ContactSection from '@/components/ContactSection';
import Footer from '@/components/Footer';
import ChatBot from '@/components/ChatBot';
import { useAuth } from '@/hooks/useAuth';

const Index = () => {
  const { user } = useAuth();

  // Scroll reveal animation
  useEffect(() => {
    const handleScrollReveal = () => {
      const elements = document.querySelectorAll('.reveal-on-scroll:not(.revealed)');
      
      elements.forEach((element) => {
        const elementTop = element.getBoundingClientRect().top;
        const elementVisible = 50;
        
        if (elementTop < window.innerHeight - elementVisible) {
          element.classList.add('revealed');
        }
      });
    };

    window.addEventListener('scroll', handleScrollReveal);
    // Trigger once on load
    handleScrollReveal();
    
    return () => {
      window.removeEventListener('scroll', handleScrollReveal);
    };
  }, []);

  // Add CSS for the scroll reveal animation
  useEffect(() => {
    const style = document.createElement('style');
    style.innerHTML = `
      .reveal-on-scroll {
        opacity: 0;
        transform: translateY(30px);
        transition: opacity 0.6s ease-out, transform 0.6s ease-out;
      }
      .reveal-on-scroll.revealed {
        opacity: 1;
        transform: translateY(0);
      }
    `;
    document.head.appendChild(style);
    
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <HeroSection />
      <ProductShowcase />
      <FoodRecommendation />
      <Philosophy />
      <ContactSection />
      <Footer />
      <ChatBot />
    </div>
  );
};

export default Index;
