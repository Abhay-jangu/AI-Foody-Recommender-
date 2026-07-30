
import React, { useState, useEffect } from 'react';
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useAuth } from '@/hooks/useAuth';
import AuthDialog from "./auth/AuthDialog";
import { LogOut, User } from "lucide-react";

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [authDialogOpen, setAuthDialogOpen] = useState(false);
  const [authDialogTab, setAuthDialogTab] = useState<'login' | 'signup'>('login');
  const { isAuthenticated, user, logout } = useAuth();

  // Handle scroll event
  useEffect(() => {
    const handleScroll = () => {
      const isScrolled = window.scrollY > 20;
      if (isScrolled !== scrolled) {
        setScrolled(isScrolled);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [scrolled]);

  // Prevent scrolling when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [mobileMenuOpen]);

  const openAuthDialog = (tab: 'login' | 'signup') => {
    setAuthDialogTab(tab);
    setAuthDialogOpen(true);
    setMobileMenuOpen(false);
  };

  // Navigation links
  const navLinks = [
    { name: 'Home', href: '#home' },
    { name: 'Recommendations', href: '#recommendation' },
    { name: 'Philosophy', href: '#philosophy' },
    { name: 'Contact', href: '#contact' },
  ];

  return (
    <header 
      className={cn(
        "fixed top-0 w-full z-50 transition-all duration-300 ease-in-out px-6 md:px-8 py-4",
        scrolled ? "bg-white/80 backdrop-blur-md shadow-sm" : "bg-transparent"
      )}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Logo */}
        <a 
          href="#" 
          className="relative z-10 text-xl font-medium tracking-tight"
        >
          foodpal<span className="text-primary font-bold">.</span>
        </a>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center space-x-8">
          {navLinks.map((link) => (
            <a 
              key={link.name} 
              href={link.href} 
              className="nav-link text-sm font-medium"
            >
              {link.name}
            </a>
          ))}
        </nav>

        {/* Auth Buttons (Desktop) */}
        <div className="hidden md:flex items-center gap-4">
          {isAuthenticated ? (
            <>
              <div className="flex items-center gap-2">
                <User size={16} />
                <span className="text-sm font-medium">{user?.name}</span>
              </div>
              <Button variant="outline" size="sm" onClick={logout}>
                <LogOut size={16} className="mr-2" />
                Logout
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" size="sm" onClick={() => openAuthDialog('login')}>
                Login
              </Button>
              <Button variant="default" size="sm" onClick={() => openAuthDialog('signup')}>
                Sign Up
              </Button>
            </>
          )}
        </div>

        {/* Mobile Toggle Button */}
        <button 
          className="md:hidden relative z-10 w-8 h-8 flex flex-col justify-center items-center"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle menu"
        >
          <span 
            className={cn(
              "w-5 h-0.5 bg-primary rounded-full transition-all duration-300 ease-in-out",
              mobileMenuOpen ? "rotate-45 translate-y-0.5" : "-translate-y-1"
            )}
          />
          <span 
            className={cn(
              "w-5 h-0.5 bg-primary rounded-full transition-all duration-300 ease-in-out",
              mobileMenuOpen ? "opacity-0" : "opacity-100"
            )}
          />
          <span 
            className={cn(
              "w-5 h-0.5 bg-primary rounded-full transition-all duration-300 ease-in-out",
              mobileMenuOpen ? "-rotate-45 -translate-y-0.5" : "translate-y-1"
            )}
          />
        </button>

        {/* Mobile Navigation */}
        <div 
          className={cn(
            "fixed inset-0 bg-white z-0 transform transition-all duration-300 ease-in-out md:hidden flex flex-col justify-center items-center",
            mobileMenuOpen ? "translate-x-0 opacity-100" : "translate-x-full opacity-0"
          )}
        >
          <nav className="flex flex-col items-center space-y-6">
            {navLinks.map((link) => (
              <a 
                key={link.name} 
                href={link.href} 
                className="text-xl font-medium"
                onClick={() => setMobileMenuOpen(false)}
              >
                {link.name}
              </a>
            ))}
            
            {isAuthenticated ? (
              <>
                <div className="flex items-center gap-2 text-xl font-medium">
                  <User size={20} />
                  {user?.name}
                </div>
                <Button 
                  variant="outline" 
                  className="mt-2" 
                  onClick={() => {
                    logout();
                    setMobileMenuOpen(false);
                  }}
                >
                  <LogOut size={16} className="mr-2" />
                  Logout
                </Button>
              </>
            ) : (
              <div className="flex flex-col gap-2 w-48 mt-2">
                <Button onClick={() => openAuthDialog('login')}>
                  Login
                </Button>
                <Button variant="outline" onClick={() => openAuthDialog('signup')}>
                  Sign Up
                </Button>
              </div>
            )}
          </nav>
        </div>
      </div>

      {/* Auth Dialog */}
      <AuthDialog 
        isOpen={authDialogOpen} 
        onOpenChange={setAuthDialogOpen} 
        defaultTab={authDialogTab}
      />
    </header>
  );
};

export default Navbar;
