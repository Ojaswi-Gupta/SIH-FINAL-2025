"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Sprout,
  Bug,
  MessageCircle,
  Calendar,
  Headphones,
  Info,
  Bot,
  Edit,
  TrendingUp,
  MapPin,
  Droplets,
  Mountain,
  BarChart3,
  Users,
  Award,
  Star,
  ArrowRight,
  ChevronDown
} from "lucide-react";

// IMPORT FOR CHARTS using recharts
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from "recharts";

interface NavIconProps {
  href: string;
  title: string;
  icon: React.ReactNode;
  description: string;
}

function NavIcon({ href, title, icon, description }: NavIconProps) {
  return (
    <Link
      href={href}
      className="group bg-white/10 backdrop-blur-sm rounded-xl p-4 hover:bg-white/20 transition-all duration-300 transform hover:scale-105"
    >
      <div className="flex flex-col items-center text-center space-y-2">
        <div className="text-white group-hover:scale-110 transition-transform">
          {icon}
        </div>
        <span className="text-white font-medium text-sm">{title}</span>
        <span className="text-white/80 text-xs hidden lg:block">{description}</span>
      </div>
    </Link>
  );
}

// Gemini API call helper
async function callGeminiAPI(prompt: string): Promise<any> {
  const apiKey = "AIzaSyB3Y2tuSD4rJWc4z8rN4RU8VK9y2NeZSzY";
  // In src/app/api/generate-schedule/route.ts

const correctModelName = "models/gemini-2.0-flash"; // Or whatever name you found
const endpoint = `https://generativelanguage.googleapis.com/v1beta/${correctModelName}:generateContent?key=${apiKey}`;
  const body = {
    contents: [
      {
        role: "user",
        parts: [{ text: prompt }],
      },
    ],
    generationConfig: {
      temperature: 0.3,
      candidateCount: 1,
    },
  };

  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error("Gemini API error: " + text);
  }

  const data = await response.json();
  if (
    data.candidates &&
    data.candidates.length > 0 &&
    data.candidates[0].content?.parts?.length > 0
  ) {
    return data.candidates[0].content.parts[0].text;
  }
  throw new Error("No response from Gemini");
}

export default function Dashboard() {
  const router = useRouter();
  const [farmerName, setFarmerName] = useState<string>("Farmer");
  const [onboarding, setOnboarding] = useState<{
    land_size?: string;
    irrigation?: string;
    soil_type?: string;
    location?: string;
  }>({});

  const [pieData, setPieData] = useState<any[]>([]);
  const [summaryText, setSummaryText] = useState<string | null>(null);
  const [loadingGemini, setLoadingGemini] = useState(false);
  const [geminiError, setGeminiError] = useState<string | null>(null);

  // Fetch farmer data
  useEffect(() => {
    async function fetchFarmer() {
      try {
        const res = await fetch("http://localhost:8000/auth/me", {
          method: "GET",
          credentials: "include",
        });
        if (!res.ok) {
          router.replace("/login");
          return;
        }
        const data = await res.json();
        if (data?.name) setFarmerName(data.name);
        setOnboarding({
          land_size: data.land_size,
          irrigation: data.irrigation,
          soil_type: data.soil_type,
          location: data.location,
        });

        if (
          !data.land_size ||
          !data.irrigation ||
          !data.soil_type ||
          !data.location
        ) {
          router.replace("/onboarding");
          return;
        }
      } catch {
        router.replace("/login");
      }
    }
    fetchFarmer();
  }, [router]);

  const navigationItems = [
    { href: "/cropPredict", title: "Crop Guidance", icon: <Sprout size={24} />, description: "Get crop suggestions" },
    { href: "/pest_predictor", title: "Pest Detection", icon: <Bug size={24} />, description: "AI pest identification" },
    { href: "/testbackend", title: "WhatsApp Help", icon: <MessageCircle size={24} />, description: "Quick assistance" },
    { href: "/calendar", title: "Farm Calendar", icon: <Calendar size={24} />, description: "Task management" },
    { href: "/support", title: "Support", icon: <Headphones size={24} />, description: "Expert help" },
    { href: "/about", title: "About", icon: <Info size={24} />, description: "Project info" },
    { href: "/chat-bot", title: "AI Chatbot", icon: <Bot size={24} />, description: "Smart assistant" },
  ];

  const features = [
    {
      title: "Crop Recommendations",
      description: "AI-powered suggestions based on your soil and climate data",
      icon: <Sprout size={32} />,
      color: "from-green-500 to-emerald-600"
    },
    {
      title: "Pest Detection",
      description: "Upload photos and get instant pest identification with treatment advice",
      icon: <Bug size={32} />,
      color: "from-red-500 to-pink-600"
    },
    {
      title: "Smart Calendar",
      description: "Plan and track your farming activities with intelligent scheduling",
      icon: <Calendar size={32} />,
      color: "from-blue-500 to-cyan-600"
    },
    {
      title: "Expert Support",
      description: "24/7 access to agricultural experts via call or chat support",
      icon: <Headphones size={32} />,
      color: "from-purple-500 to-indigo-600"
    }
  ];

  const handleGenerateGraphs = async () => {
    if (
      !onboarding.land_size ||
      !onboarding.irrigation ||
      !onboarding.soil_type ||
      !onboarding.location
    ) {
      setGeminiError("Please fill all fields before generating analysis.");
      return;
    }

    setLoadingGemini(true);
    setGeminiError(null);
    setSummaryText(null);

    try {
      const prompt = `I am a farming assistant. Given the farm details:
- Land Size: ${onboarding.land_size} acres
- Irrigation: ${onboarding.irrigation}
- Soil Type: ${onboarding.soil_type}
- Location: ${onboarding.location}

Return ONLY valid JSON in this format (no extra text):

{
  "summary": "2–3 line overview of the farm and crop potential.",
  "crops": [
    {"name": "Crop1", "suitability": 85},
    {"name": "Crop2", "suitability": 78}
  ]
}`;

      const geminiResponse = await callGeminiAPI(prompt);

      const jsonMatch = geminiResponse.match(/\{[^]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        const crops = parsed.crops || [];

        setSummaryText(parsed.summary || "Farm analysis ready.");

        if (crops.length > 0) {
          setPieData(
            crops.map((c: any) => ({ name: c.name, value: c.suitability }))
          );
        }
      } else {
        setSummaryText("Farm Insights: " + geminiResponse);
      }
    } catch (err: any) {
      setGeminiError(err.message || "Failed to fetch data from Gemini");
    } finally {
      setLoadingGemini(false);
    }
  };

  const COLORS = ["#22c55e", "#3b82f6", "#ef4444", "#f59e0b", "#a855f7", "#06b6d4"];

  const scrollToSection = (sectionId: string) => {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
      {/* Hero Section */}
      <div className="relative min-h-screen flex flex-col">
        {/* Background Image with Overlay */}
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url("/dashboard2.jpg")` }}
        >
          <div className="absolute inset-0 bg-black/40"></div>
        </div>

        {/* Navigation */}
        <nav className="relative z-10 bg-white/10 backdrop-blur-md border-b border-white/20">
          <div className="max-w-7xl mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="bg-green-500 p-2 rounded-xl">
                  <Sprout className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-white">Krishi Sakhi</h1>
                  <p className="text-white/80 text-sm">കൃഷി സഖി</p>
                </div>
              </div>

              {/* Desktop Navigation */}
              <div className="hidden lg:grid grid-cols-7 gap-4">
                {navigationItems.map((item, index) => (
                  <NavIcon
                    key={index}
                    href={item.href}
                    title={item.title}
                    icon={item.icon}
                    description={item.description}
                  />
                ))}
              </div>
            </div>
          </div>
        </nav>

        {/* Hero Content */}
        <div className="relative z-10 flex-1 flex items-center justify-center px-6">
          <div className="text-center max-w-4xl">
            <div className="inline-flex items-center bg-white/10 backdrop-blur-sm rounded-full px-6 py-2 mb-6">
              <Star className="w-5 h-5 text-yellow-400 mr-2" />
              <span className="text-white font-medium">Welcome to Smart Farming</span>
            </div>
            
            <h1 className="text-5xl lg:text-7xl font-bold text-white mb-4">
              Welcome, <span className="text-green-400">{farmerName}</span>!
            </h1>
            
            <p className="text-xl lg:text-2xl text-white/90 mb-2">
              നമസ്തേ, സ്വാഗതം
            </p>
            
            <p className="text-lg text-white/80 mb-8 max-w-2xl mx-auto">
              Empowering farmers with AI-driven insights, smart recommendations, and comprehensive farm management tools
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <button
                onClick={() => scrollToSection("analysis")}
                className="bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold py-4 px-8 rounded-xl hover:from-green-600 hover:to-emerald-700 transition-all duration-200 transform hover:scale-105 shadow-lg flex items-center space-x-2"
              >
                <BarChart3 className="w-5 h-5" />
                <span>View Farm Analysis</span>
              </button>
              
              <button
                onClick={() => scrollToSection("features")}
                className="bg-white/10 backdrop-blur-sm text-white font-bold py-4 px-8 rounded-xl hover:bg-white/20 transition-all duration-200 border border-white/30 flex items-center space-x-2"
              >
                <span>Explore Features</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-12 flex items-center justify-center">
              <button
                onClick={() => scrollToSection("analysis")}
                className="text-white/60 hover:text-white transition-colors animate-bounce"
              >
                <ChevronDown className="w-8 h-8" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Farm Analysis Section */}
      <section id="analysis" className="py-16 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-800 mb-4">Your Farm Analysis</h2>
            <p className="text-xl text-gray-600">AI-powered insights for your farming success</p>
          </div>

          <div className="bg-white rounded-2xl shadow-xl border border-green-100 overflow-hidden">
            <div className="bg-gradient-to-r from-green-500 to-emerald-500 px-8 py-6">
              <h3 className="text-2xl font-bold text-white flex items-center">
                <TrendingUp className="w-6 h-6 mr-3" />
                Farm Profile Summary
              </h3>
            </div>

            <div className="p-8">
              {/* Farm Details Grid */}
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="bg-green-50 p-4 rounded-xl border border-green-200">
                  <div className="flex items-center space-x-3 mb-2">
                    <Mountain className="w-5 h-5 text-green-600" />
                    <span className="font-semibold text-gray-800">Land Size</span>
                  </div>
                  <p className="text-2xl font-bold text-green-600">{onboarding.land_size} acres</p>
                </div>

                <div className="bg-blue-50 p-4 rounded-xl border border-blue-200">
                  <div className="flex items-center space-x-3 mb-2">
                    <Droplets className="w-5 h-5 text-blue-600" />
                    <span className="font-semibold text-gray-800">Irrigation</span>
                  </div>
                  <p className="text-lg font-medium text-blue-600">{onboarding.irrigation}</p>
                </div>

                <div className="bg-orange-50 p-4 rounded-xl border border-orange-200">
                  <div className="flex items-center space-x-3 mb-2">
                    <Mountain className="w-5 h-5 text-orange-600" />
                    <span className="font-semibold text-gray-800">Soil Type</span>
                  </div>
                  <p className="text-lg font-medium text-orange-600">{onboarding.soil_type}</p>
                </div>

                <div className="bg-purple-50 p-4 rounded-xl border border-purple-200">
                  <div className="flex items-center space-x-3 mb-2">
                    <MapPin className="w-5 h-5 text-purple-600" />
                    <span className="font-semibold text-gray-800">Location</span>
                  </div>
                  <p className="text-lg font-medium text-purple-600">{onboarding.location}</p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 mb-8">
                <Link
                  href="/onboarding"
                  className="flex items-center justify-center space-x-2 px-6 py-3 bg-gray-100 text-gray-800 rounded-xl hover:bg-gray-200 transition-colors border border-gray-300"
                >
                  <Edit className="w-5 h-5" />
                  <span>Edit Farm Details</span>
                </Link>

                <button
                  onClick={handleGenerateGraphs}
                  disabled={loadingGemini}
                  className="flex-1 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-bold py-3 px-6 rounded-xl hover:from-green-600 hover:to-emerald-600 transition-all duration-200 disabled:opacity-50 flex items-center justify-center space-x-2"
                >
                  {loadingGemini ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      <span>Generating Analysis...</span>
                    </>
                  ) : (
                    <>
                      <BarChart3 className="w-5 h-5" />
                      <span>Generate AI Analysis</span>
                    </>
                  )}
                </button>
              </div>

              {/* Error Display */}
              {geminiError && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-red-700">{geminiError}</p>
                </div>
              )}

              {/* AI Summary */}
              {summaryText && (
                <div className="mb-8 p-6 bg-green-50 border border-green-200 rounded-xl">
                  <h4 className="text-lg font-bold text-green-800 mb-3 flex items-center">
                    <Bot className="w-5 h-5 mr-2" />
                    AI Farm Analysis
                  </h4>
                  <p className="text-gray-700 whitespace-pre-line">{summaryText}</p>
                </div>
              )}

              {/* Crop Suitability Chart */}
              {pieData.length > 0 && (
                <div className="bg-gray-50 rounded-xl p-6">
                  <h4 className="text-xl font-bold text-gray-800 mb-6 text-center">
                    Recommended Crop Suitability Analysis
                  </h4>
                  <ResponsiveContainer width="100%" height={400}>
                    <PieChart>
                      <Pie
                        data={pieData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={120}
                        innerRadius={40}
                        label={({ name, value }) => `${name}: ${value}%`}
                        labelLine={false}
                      >
                        {pieData.map((_, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value: number) => [`${value}%`, 'Suitability']} />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-16 px-6 bg-gradient-to-r from-green-500 to-emerald-600">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-white mb-4">Powerful Features for Modern Farming</h2>
            <p className="text-xl text-white/90">Everything you need to manage your farm efficiently</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <div key={index} className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20 hover:bg-white/20 transition-all duration-300">
                <div className={`inline-flex p-3 rounded-lg bg-gradient-to-r ${feature.color} mb-4`}>
                  <div className="text-white">{feature.icon}</div>
                </div>
                <h3 className="text-xl font-bold text-white mb-3">{feature.title}</h3>
                <p className="text-white/80">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 px-6 bg-white">
        <div className="max-w-4xl mx-auto">
          <div className="grid md:grid-cols-3 gap-8 text-center">
            <div className="p-6">
              <div className="text-4xl font-bold text-green-600 mb-2">1000+</div>
              <div className="text-gray-600">Happy Farmers</div>
            </div>
            <div className="p-6">
              <div className="text-4xl font-bold text-blue-600 mb-2">95%</div>
              <div className="text-gray-600">Success Rate</div>
            </div>
            <div className="p-6">
              <div className="text-4xl font-bold text-purple-600 mb-2">24/7</div>
              <div className="text-gray-600">Expert Support</div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <div className="flex items-center justify-center space-x-3 mb-6">
            <div className="bg-green-500 p-2 rounded-xl">
              <Sprout className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-2xl font-bold">Krishi Sakhi</h3>
          </div>
          
          <p className="text-gray-400 mb-6 max-w-2xl mx-auto">
            Empowering farmers with AI-driven insights, pest detection, and crop guidance. Together we grow smarter.
          </p>
          
          <div className="border-t border-gray-800 pt-6">
            <p className="text-gray-500">
              © {new Date().getFullYear()} Krishi Sakhi. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}