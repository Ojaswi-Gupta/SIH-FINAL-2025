"use client";

import { useEffect, useState } from "react";

interface Slide {
  title: string;
  desc: string;
  icon: React.ReactNode;
}

export default function Carousel({ slides }: { slides: Slide[] }) {
  const [current, setCurrent] = useState(0);

  // Auto slide every 3s
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrent((prev) => (prev + 3) % slides.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [slides.length]);

  return (
    <div className="relative flex flex-col items-center">
      {/* Slide */}
      <div className="w-full flex items-center justify-center transition-all duration-500">
        <div className="bg-white rounded-2xl shadow-xl p-10 w-96 text-center border border-[#d7ead9]">
          <div className="mb-4 flex justify-center">{slides[current].icon}</div>
          <h3 className="text-2xl font-bold text-[#387447] mb-2">
            {slides[current].title}
          </h3>
          <p className="text-gray-600">{slides[current].desc}</p>
        </div>
      </div>

      {/* Dots Indicator */}
      <div className="flex gap-3 mt-6">
        {slides.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrent(index)}
            className={`w-3 h-3 rounded-full transition ${
              current === index ? "bg-[#387447]" : "bg-gray-300"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
