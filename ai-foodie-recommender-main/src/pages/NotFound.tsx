
import React, { useEffect } from "react";
import { useLocation, Link } from "react-router-dom";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname
    );
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white px-6">
      <div className="w-24 h-24 mb-8 relative">
        <div className="absolute inset-0 border-2 border-primary rounded-full opacity-50 animate-ping"></div>
        <div className="absolute inset-0 border-2 border-primary rounded-full"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-4xl font-semibold">
          404
        </div>
      </div>

      <h1 className="text-4xl font-bold mb-4 tracking-tight text-balance text-center">
        Page not found
      </h1>
      
      <p className="text-lg text-muted-foreground max-w-md text-center mb-8">
        We couldn't find the page you're looking for. The page may have been moved or doesn't exist.
      </p>
      
      <Link 
        to="/" 
        className="px-8 py-3 bg-primary text-primary-foreground rounded-full font-medium transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5"
      >
        Return to Home
      </Link>
    </div>
  );
};

export default NotFound;
