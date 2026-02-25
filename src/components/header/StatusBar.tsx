import { useEffect, useState } from "react";

const StatusBar = () => {
  const [currentIndex, setCurrentIndex] = useState(0);

  // USPs should be fetched from CMS or configuration
  const [usps] = useState<string[]>([
    "10% DISCOUNT ON YOUR FIRST PURCHASE",
    "Free delivery on orders above AED 250",
    "Express delivery across UAE",
    "Premium quality women's clothing"
  ]);

  useEffect(() => {
    if (usps.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % usps.length);
    }, 4000);

    return () => clearInterval(interval);
  }, [usps.length]);

  if (usps.length === 0) {
    return null;
  }

  return (
    <div className="bg-status-bar text-status-bar-foreground py-2">
      <div className="container mx-auto px-4 text-center">
        <p
          key={currentIndex}
          className="text-[10px] md:text-sm font-light transition-all duration-700 ease-in-out opacity-100 animate-fade-in uppercase tracking-[0.15em] md:tracking-[0.25em]"
        >
          {usps[currentIndex]}
        </p>
      </div>
    </div>
  );
};

export default StatusBar;