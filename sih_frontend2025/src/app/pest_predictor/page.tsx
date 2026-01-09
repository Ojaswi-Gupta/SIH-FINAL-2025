"use client";

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { supabase } from '@/utils/supabase';
import { Bug, Sprout, FlaskConical, ShieldCheck, UploadCloud, Camera, X, CheckCircle, AlertTriangle, Loader, MapPin, ChevronLeft, ChevronRight, BarChart2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

// --- (Interfaces remain the same) ---
interface PestSolution {
  ml_name: string;
  organic_solution: string;
  chemical_solution: string;
  prevention_tips: string;
}

// Reusable component for displaying solutions
const SolutionCard = ({ icon, title, text, colorClass, delay }: { icon: React.ReactNode, title: string, text: string, colorClass: string, delay: number }) => (
  <div 
    className="bg-white/50 backdrop-blur-sm rounded-xl p-6 border border-black/10 transition-all duration-300 hover:border-green-500/50 hover:scale-[1.03] hover:shadow-xl animate-fade-in-up"
    style={{ animationDelay: `${delay}ms` }}
  >
    <div className="flex items-start space-x-4">
      <div className={`flex-shrink-0 w-12 h-12 rounded-lg flex items-center justify-center ${colorClass} transition-transform duration-300`}>
        {icon}
      </div>
      <div>
        <h4 className="font-bold text-lg text-gray-800 mb-1">{title}</h4>
        <p className="text-gray-600 leading-relaxed">{text}</p>
      </div>
    </div>
  </div>
);

// Carousel Component
const agriculturalStats = [
    { value: "₹2 Lakh Crores", description: "The estimated annual crop loss in India due to pests and diseases, impacting millions of farmers." },
    { value: "35% Increase", description: "Potential boost in crop yields by using AI-driven predictive insights for early pest management." },
    { value: "$2.6 Billion", description: "The projected value of India's Agri-Tech market by 2025, driving innovation in farming." },
    { value: "90% by 2030", description: "The projected penetration of smartphones in rural India, unlocking digital farming solutions like ours." }
];

// const StatsCarousel = () => {
//   const [currentIndex, setCurrentIndex] = useState(0);

//   const nextSlide = () => setCurrentIndex((prev) => (prev === agriculturalStats.length - 1 ? 0 : prev + 1));
//   const prevSlide = () => setCurrentIndex((prev) => (prev === 0 ? agriculturalStats.length - 1 : prev - 1));

//   useEffect(() => {
//     const slideInterval = setInterval(nextSlide, 5000);
//     return () => clearInterval(slideInterval);
//   }, []);

//   return (
//     <div className="mt-16">
//        <div className="text-center mb-8 animate-fade-in-up" style={{ animationDelay: '300ms' }}>
//             <h2 className="text-3xl font-bold text-white text-shadow">The State of Modern Farming</h2>
//             <p className="text-lg text-white/90 mt-2 text-shadow-md">Why early pest detection matters</p>
//       </div>
//       <div className="relative bg-white/80 backdrop-blur-lg rounded-2xl shadow-lg border border-white/20 overflow-hidden transition-transform duration-300 hover:scale-[1.02] animate-fade-in-up" style={{ animationDelay: '500ms' }}>
//         <div className="flex transition-transform duration-700 ease-in-out" style={{ transform: `translateX(-${currentIndex * 100}%)` }}>
//           {agriculturalStats.map((stat, index) => (
//             <div key={index} className="flex-shrink-0 w-full p-8 sm:p-12 box-border text-center">
//               <div className="flex justify-center items-center text-green-600 mb-4">
//                   <BarChart2 className="w-8 h-8"/>
//               </div>
//               <p className="text-4xl sm:text-5xl font-bold bg-gradient-to-r from-green-600 to-emerald-700 text-transparent bg-clip-text mb-3">{stat.value}</p>
//               <p className="text-gray-600 max-w-md mx-auto">{stat.description}</p>
//             </div>
//           ))}
//         </div>
//         <button onClick={prevSlide} className="absolute top-1/2 left-4 -translate-y-1/2 bg-white/50 hover:bg-white rounded-full p-2 text-gray-700 transition-all transform hover:scale-110">
//           <ChevronLeft className="w-6 h-6" />
//         </button>
//         <button onClick={nextSlide} className="absolute top-1/2 right-4 -translate-y-1/2 bg-white/50 hover:bg-white rounded-full p-2 text-gray-700 transition-all transform hover:scale-110">
//           <ChevronRight className="w-6 h-6" />
//         </button>
//       </div>
//     </div>
//   );
// };

// In your page.tsx file, replace the old StatsCarousel component with this one

const StatsCarousel = () => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const nextSlide = () => setCurrentIndex((prev) => (prev === agriculturalStats.length - 1 ? 0 : prev + 1));
  const prevSlide = () => setCurrentIndex((prev) => (prev === 0 ? agriculturalStats.length - 1 : prev - 1));

  useEffect(() => {
    const slideInterval = setInterval(nextSlide, 5000);
    return () => clearInterval(slideInterval);
  }, []);

  return (
    <div className="mt-16">
       <div className="text-center mb-8 animate-fade-in-up" style={{ animationDelay: '300ms' }}>
            <h2 className="text-3xl font-bold text-white text-shadow">The State of Modern Farming</h2>
            <p className="text-lg text-white/90 mt-2 text-shadow-md">Why early pest detection matters</p>
      </div>
      {/* HOVER EFFECT ADDED to this div */}
      <div 
        className="relative bg-white/80 backdrop-blur-lg rounded-2xl shadow-lg border border-white/20 overflow-hidden transition-transform duration-300 hover:scale-[1.02] animate-fade-in-up" 
        style={{ animationDelay: '500ms' }}
      >
        <div className="flex transition-transform duration-700 ease-in-out" style={{ transform: `translateX(-${currentIndex * 100}%)` }}>
          {agriculturalStats.map((stat, index) => (
            <div key={index} className="flex-shrink-0 w-full p-8 sm:p-12 box-border text-center">
              <div className="flex justify-center items-center text-green-600 mb-4">
                  <BarChart2 className="w-8 h-8"/>
              </div>
              <p className="text-4xl sm:text-5xl font-bold bg-gradient-to-r from-green-600 to-emerald-700 text-transparent bg-clip-text mb-3">{stat.value}</p>
              <p className="text-gray-600 max-w-md mx-auto">{stat.description}</p>
            </div>
          ))}
        </div>
        <button onClick={prevSlide} className="absolute top-1/2 left-4 -translate-y-1/2 bg-white/50 hover:bg-white rounded-full p-2 text-gray-700 transition-all transform hover:scale-110">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <button onClick={nextSlide} className="absolute top-1/2 right-4 -translate-y-1/2 bg-white/50 hover:bg-white rounded-full p-2 text-gray-700 transition-all transform hover:scale-110">
          <ChevronRight className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
};


export default function PestPredictorPage() {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<{ pest: string; confidence: number } | null>(null);
  const [solution, setSolution] = useState<PestSolution | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pageLoaded, setPageLoaded] = useState(false); // ANIMATION STATE

  useEffect(() => {
    setPageLoaded(true); // Trigger animations on mount
  }, []);

  const router = useRouter();

  const BACKEND_URL = 'http://127.0.0.1:8000/pest/predict';
  
  // --- (All handler functions like handleAnalyze, handleReset, etc. remain the same) ---
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleAnalyze(e.target.files[0]);
    }
  };
  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };
  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };
  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleAnalyze(e.dataTransfer.files[0]);
    }
  };
  const handleReset = () => {
    setFile(null);
    setPreviewUrl(null);
    setResult(null);
    setSolution(null);
    setError(null);
    setIsLoading(false);
  };
  const handleAnalyze = async (imageFile: File) => {
    if (!imageFile) {
      setError("Please select an image to analyze.");
      return;
    }
    setFile(imageFile);
    setPreviewUrl(URL.createObjectURL(imageFile));
    setIsLoading(true);
    setError(null);
    setResult(null);
    setSolution(null);
    const formData = new FormData();
    formData.append('image', imageFile);
    try {
      const response = await fetch(BACKEND_URL, { method: 'POST', body: formData });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Image analysis failed due to a server error.');
      }
      const data = await response.json();
      const pestName = data.pest.replace(/ /g, '_').toLowerCase();
      setResult({ pest: data.pest, confidence: data.confidence });
      const { data: solutionData, error: dbError } = await supabase.from('pest_solutions').select('*').eq('pest_name', pestName).single();
      if (dbError) {
        console.error("Supabase error (or no match):", dbError);
        setSolution({
          ml_name: "അജ്ഞാതം",
          organic_solution: "No specific organic solution found in our database for this pest.",
          chemical_solution: "No specific chemical solution found for this pest.",
          prevention_tips: "General prevention includes regular monitoring and maintaining good field sanitation."
        });
      } else if (solutionData) {
        setSolution(solutionData);
      }
    } catch (err: any) {
      console.error("Analysis or fetch error:", err);
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
      {/* Background Image with Overlay */}
      <div className="fixed inset-0 z-0">
        <Image src="/dashboard2.jpg" alt="Lush green farm background" fill priority sizes="100vw" className="object-cover" />
        <div className="absolute inset-0 bg-black/30"></div>
      </div>
      
      {/* Navigation */}
      <nav className="relative z-10 bg-white/10 backdrop-blur-md border-b border-white/20">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center space-x-3">
              <div className="bg-green-500 p-2 rounded-xl"><Sprout className="w-8 h-8 text-white" /></div>
              <div>
                <h1 className="text-2xl font-bold text-white">Krishi Sakhi</h1>
                <p className="text-white/80 text-sm">കൃഷി സഖി</p>
              </div>
            </Link>
          </div>
        </div>
      </nav>

      <main className="relative z-10 container mx-auto px-6 py-12">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className={`text-center mb-12 transition-all duration-700 ${pageLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'}`}>
            {/* ANIMATION ADDED to the Bug icon's container */}
            <div className="inline-flex items-center justify-center bg-red-500 p-4 rounded-full mb-4 ring-8 ring-red-500/20 animate-floating-bug">
              <Bug className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-5xl md:text-6xl font-bold text-white text-shadow">AI Pest Detector</h1>
            <p className="text-xl text-white/90 mt-4 max-w-2xl mx-auto text-shadow-md">Protect your crops by identifying pests early. Just upload an image and get instant analysis and solutions.</p>
          </div>

          {/* Uploader Card */}
          <div className={`bg-white/80 backdrop-blur-lg rounded-3xl shadow-2xl border border-white/20 overflow-hidden transition-all duration-700 delay-200 ${pageLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'}`}>
            {previewUrl ? (
              <div className="p-4 sm:p-8"><div className="relative group"><Image src={previewUrl} alt="Pest preview" width={800} height={600} className="rounded-2xl w-full h-auto max-h-[500px] object-contain shadow-lg" /><div className="absolute inset-0 bg-black/60 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center"><button onClick={handleReset} className="bg-white text-gray-800 font-bold py-3 px-6 rounded-full flex items-center space-x-2 transform hover:scale-105 transition-transform"><X className="w-5 h-5" /><span>Analyze Another Image</span></button></div></div></div>
            ) : (
              <div onDragOver={handleDragOver} onDragLeave={handleDragLeave} onDrop={handleDrop} className={`p-8 sm:p-12 text-center transition-all duration-300 ${isDragging ? 'bg-green-500/20 scale-105' : 'bg-transparent'}`}>
                {/* HOVER EFFECT ADDED to inner border div */}
                <div className="border-2 border-dashed border-gray-400/80 rounded-2xl p-8 hover:border-green-500 hover:bg-green-500/10 transition-all duration-300 cursor-pointer group">
                  <div className="flex justify-center mb-4"><div className="w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center text-white transition-transform duration-300 group-hover:scale-110"><UploadCloud size={32} /></div></div>
                  <h3 className="text-2xl font-bold text-gray-800">Drag & Drop Your Image</h3>
                  <p className="text-gray-600 mt-2">or click to browse your files</p>
                  <label htmlFor="file-upload" className="mt-6 inline-flex items-center justify-center gap-2 bg-green-600 text-white font-semibold py-3 px-6 rounded-full cursor-pointer hover:bg-green-700 transition-colors shadow-lg transform hover:scale-105"><Camera size={20} />Select Image</label>
                  <input id="file-upload" type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                </div>
              </div>
            )}
          </div>

          {/* ANALYSIS & RESULTS SECTION */}
          <div className="mt-8">
            {isLoading && (<div className="flex flex-col items-center justify-center bg-white/80 backdrop-blur-lg rounded-2xl p-8 shadow-lg border border-white/20 animate-fade-in-up"><Loader className="w-12 h-12 text-green-600 animate-spin" /><p className="text-xl font-semibold text-gray-700 mt-4">Analyzing your image...</p><p className="text-gray-500">Our AI is hard at work. This won't take long!</p></div>)}
            {error && (<div className="flex items-center bg-red-100 text-red-800 rounded-2xl p-6 shadow-lg border border-red-200 animate-fade-in-up"><AlertTriangle className="w-10 h-10 mr-4" /><div className="flex-grow"><h3 className="text-xl font-bold">Analysis Failed</h3><p>{error}</p></div></div>)}
            {result && solution && !isLoading && (
              <div className="space-y-6">
                {/* Result Summary */}
                <div className="bg-white/80 backdrop-blur-lg rounded-2xl p-8 shadow-lg border border-white/20 animate-fade-in-up">
                  <div className="flex flex-col sm:flex-row items-center text-center sm:text-left gap-6">
                    <div className="flex-shrink-0"><CheckCircle className="w-16 h-16 text-green-600" /></div>
                    <div>
                      <h2 className="text-3xl font-bold text-gray-800">Pest Identified!</h2>
                      <p className="text-xl text-gray-600 mt-1">We are <span className="font-bold text-green-700">{(result.confidence * 100).toFixed(1)}%</span> confident the pest is a<span className="font-bold text-gray-900"> {result.pest} ({solution.ml_name})</span>.</p>
                    </div>
                    <div className="sm:ml-auto flex-shrink-0"><Link href="/map" className="inline-flex items-center justify-center gap-2 bg-blue-600 text-white font-semibold py-3 px-6 rounded-full hover:bg-blue-700 transition-colors shadow-lg transform hover:scale-105"><MapPin size={20} />View on Map</Link></div>
                  </div>
                </div>
                {/* Solution Details with STAGGERED ANIMATION */}
                <SolutionCard icon={<Sprout size={24} className="text-white" />} title="Organic Solutions" text={solution.organic_solution} colorClass="bg-green-500" delay={200} />
                <SolutionCard icon={<FlaskConical size={24} className="text-white" />} title="Chemical Solutions" text={solution.chemical_solution} colorClass="bg-orange-500" delay={400} />
                <SolutionCard icon={<ShieldCheck size={24} className="text-white" />} title="Prevention Tips" text={solution.prevention_tips} colorClass="bg-blue-500" delay={600} />
              </div>
            )}
          </div>
          <StatsCarousel />
        </div>
      </main>
    </div>
  );
}