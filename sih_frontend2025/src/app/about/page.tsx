"use client";

import { useState, useEffect, useRef } from "react";
import { Users, Target, Lightbulb, CheckCircle, AlertTriangle, TrendingUp, MapPin, Calendar, Bug, Phone, Bot, BarChart3 } from "lucide-react";

export default function AboutPage() {
  


  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Infinite auto-scroll every 3s
  useEffect(() => {
    const interval = setInterval(() => {
      if (scrollRef.current) {
        const container = scrollRef.current;
        const cardWidth = container.firstElementChild?.clientWidth || 300;
        container.scrollBy({ left: cardWidth, behavior: "smooth" });

        setCurrentIndex((prev) => (prev + 1) % coreFeatures.length);

        // Reset scroll to start if at end
        if (
          container.scrollLeft + container.clientWidth >=
          container.scrollWidth - cardWidth
        ) {
          setTimeout(() => {
            container.scrollTo({ left: 0, behavior: "instant" });
          }, 600);
        }
      }
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  // Core + future features combined
  const coreFeatures = [
    {
      title: "Farmer & Farm Profiling",
      description: "Comprehensive profiling system that captures location, land size, crops, soil type, and irrigation methods for personalized recommendations.",
      status: "implemented",
      currentFeature: "Onboarding system with detailed farm profiling",
      icon: <Users className="w-8 h-8" />,
      image: "/crop_prediction.jpg"
    },
    {
      title: "Crop Prediction & Guidance", 
      description: "AI-powered crop recommendations based on location, season, and farm characteristics.",
      status: "implemented",
      currentFeature: "ML-based crop prediction with success rate analysis",
      icon: <TrendingUp className="w-8 h-8" />,
      image: "/crop_prediction.jpg"
    },
    {
      title: "Pest Detection & Management",
      description: "Upload photos to get instant AI-powered pest identification with treatment recommendations.",
      status: "implemented", 
      currentFeature: "Image-based pest detection with treatment advice",
      icon: <Bug className="w-8 h-8" />,
      image: "/pest_predictor.jpg"
    },
    {
      title: "Activity Tracking & Calendar",
      description: "Digital calendar system for logging farming activities, setting reminders, and tracking progress.",
      status: "implemented",
      currentFeature: "Farm calendar with task management and scheduling",
      icon: <Calendar className="w-8 h-8" />,
      image: "/call_advisor.jpg"
    },
    {
      title: "Expert Support System",
      description: "24/7 access to agricultural experts via call and chat support for immediate assistance.",
      status: "implemented",
      currentFeature: "Direct call support and expert consultation system",
      icon: <Phone className="w-8 h-8" />,
      image: "/whatsapp_feature.jpg"
    },
    {
      title: "AI Chatbot Assistant",
      description: "Conversational AI interface for instant answers to farming questions and guidance.",
      status: "implemented",
      currentFeature: "AI-powered chatbot for farming queries and support",
      icon: <Bot className="w-8 h-8" />,
      image: "/chat_bot.jpg"
    },
    {
      title: "Malayalam Voice Interface",
      description: "Native Malayalam voice interaction capability for farmers who prefer speaking over typing.",
      status: "planned",
      currentFeature: "Voice commands and responses in Malayalam",
      icon: <Lightbulb className="w-8 h-8" />,
      image: "/voice_interface.jpg"
    },
    {
      title: "Proactive Weather Alerts",
      description: "Real-time weather-based advisories like 'Rain expected, avoid spraying tomorrow'.",
      status: "planned",
      currentFeature: "Weather alert notifications",
      icon: <TrendingUp className="w-8 h-8" />,
      image: "/weather_alert.jpg"
    },
    {
      title: "Local Pest Outbreak Alerts",
      description: "Community-based alerts about pest outbreaks in nearby areas.",
      status: "planned",
      currentFeature: "Regional pest warnings",
      icon: <Bug className="w-8 h-8" />,
      image: "/pest_alert.jpg"
    },
    {
      title: "Government Scheme Reminders",
      description: "Automated alerts for scheme deadlines and benefit applications.",
      status: "planned",
      currentFeature: "Scheme notifications for farmers",
      icon: <Calendar className="w-8 h-8" />,
      image: "/scheme_reminder.jpg"
    },
    {
      title: "Market Price Integration",
      description: "Real-time crop price trends and market information.",
      status: "planned",
      currentFeature: "Market pricing dashboard",
      icon: <TrendingUp className="w-8 h-8" />,
      image: "/market_price.jpg"
    },
    {
      title: "Learning from Past Seasons",
      description: "AI system that learns from farmer's historical data to improve recommendations.",
      status: "planned",
      currentFeature: "Historical data-driven recommendations",
      icon: <BarChart3 className="w-8 h-8" />,
      image: "/historical_data.jpg"
    }
  ];



  const problemPoints = [
    {
      title: "Lack of Personalized Advice",
      description: "Kerala's smallholder farmers receive generic agricultural advisories that don't account for their specific location, soil conditions, or farming practices.",
      icon: <Users className="w-6 h-6" />
    },
    {
      title: "Limited Context Awareness",
      description: "Current solutions fail to consider local crop choices, weather patterns, and individual farm characteristics.",
      icon: <MapPin className="w-6 h-6" />
    },
    {
      title: "Poor Record Keeping",
      description: "Many farmers don't maintain proper records of their activities, limiting learning from past seasons and access to scheme benefits.",
      icon: <BarChart3 className="w-6 h-6" />
    },
    {
      title: "Knowledge Gap",
      description: "Farmers lack timely access to expert guidance for critical farming decisions and pest management.",
      icon: <Lightbulb className="w-6 h-6" />
    }
  ];

  const expectedImpact = [
    "Empowers farmers with personalized, on-demand support tailored to their specific needs",
    "Enhances productivity and sustainability through timely, contextual actions",
    "Bridges the agricultural knowledge gap using AI combined with local farming expertise",
    "Creates a comprehensive digital farming companion throughout the entire crop cycle"
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-green-100">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center space-x-3">
            <div className="bg-green-500 p-2 rounded-xl">
              <Lightbulb className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">About Krishi Sakhi</h1>
              <p className="text-green-600 text-sm">കൃഷി സഖി - Your Digital Farming Companion</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full mb-6">
            <Target className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-4xl lg:text-5xl font-bold text-gray-800 mb-4">
            AI-Powered Personal Farming Assistant
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Building a digital companion that understands each farmer's specific context, guides their actions, and learns over time to provide personalized agricultural support.
          </p>
        </div>

        {/* Problem Statement */}
        <section className="mb-16">
          <div className="bg-white rounded-2xl shadow-lg border border-red-100 overflow-hidden">
            <div className="bg-gradient-to-r from-red-500 to-pink-500 px-8 py-6">
              <h3 className="text-2xl font-bold text-white flex items-center">
                <AlertTriangle className="w-6 h-6 mr-3" />
                The Problem We're Solving
              </h3>
            </div>
            <div className="p-8">
              <div className="grid md:grid-cols-2 gap-8">
                {problemPoints.map((problem, index) => (
                  <div key={index} className="flex space-x-4">
                    <div className="bg-red-100 p-3 rounded-lg flex-shrink-0">
                      <div className="text-red-600">{problem.icon}</div>
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-800 mb-2">{problem.title}</h4>
                      <p className="text-gray-600">{problem.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Horizontal Core Features Carousel */}
        <section className="mb-16">
            <div
          ref={scrollRef}
           className="flex overflow-x-auto space-x-6 snap-x snap-mandatory pb-6 no-scrollbar"
        >
          {coreFeatures.map((feature, index) => (
            <div
              key={index}
              className={`min-w-[280px] max-w-[280px] bg-white rounded-2xl shadow-lg p-6 flex-shrink-0 snap-center transition-transform duration-500 ${
                currentIndex === index ? "scale-105 border-2 border-green-500" : ""
              }`}
            >
              <h3 className="text-xl font-semibold text-green-700 mb-2">
                {feature.title}
              </h3>
              <p className="text-gray-600 mb-2">{feature.description}</p>
              <div className="bg-green-100 px-3 py-1 rounded-full inline-block mb-3">
                <span className="text-sm text-green-700 font-medium">
                  {feature.currentFeature}
                </span>
              </div>
              <div className="h-36 flex items-center justify-center bg-gray-100 rounded-lg">
                <img
                  src={feature.image}
                  alt={feature.title}
                  className="h-28 object-contain"
                />
              </div>
            </div>
          ))}
        </div>
        </section>

        {/* Implementation Status */}
        <section>
          <div className="bg-white rounded-2xl shadow-lg border border-green-100 p-8">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
                <BarChart3 className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-3xl font-bold text-gray-800 mb-2">Implementation Progress</h3>
              <p className="text-gray-600">How well do we address the problem statement?</p>
            </div>

            <div className="grid md:grid-cols-3 gap-8 text-center">
              <div className="p-6">
                <div className="text-4xl font-bold text-green-600 mb-2">6/6</div>
                <div className="text-gray-600 mb-2">Core Features</div>
                <div className="text-sm text-gray-500">Fully Implemented</div>
              </div>
              {/* <div className="p-6">
                <div className="text-4xl font-bold text-orange-600 mb-2">6</div>
                <div className="text-gray-600 mb-2">Missing Features</div>
                <div className="text-sm text-gray-500">For Complete Vision</div>
              </div> */}
              <div className="p-6">
                <div className="text-4xl font-bold text-blue-600 mb-2">80%</div>
                <div className="text-gray-600 mb-2">Problem Coverage</div>
                <div className="text-sm text-gray-500">Current Solution</div>
              </div>
            </div>

            <div className="mt-8 p-6 bg-green-50 rounded-xl">
              <h4 className="font-bold text-green-800 mb-3">Implementation Summary:</h4>
              <div className="space-y-2 text-sm text-green-700">
                <p>✅ <strong>Personalized Profiling:</strong> Complete farmer and farm data collection</p>
                <p>✅ <strong>AI-Powered Guidance:</strong> Crop predictions and pest detection implemented</p>
                <p>✅ <strong>Activity Management:</strong> Digital calendar and task tracking available</p>
                <p>✅ <strong>Expert Access:</strong> Direct support system operational</p>
                <p>✅ <strong>Voice Interface:</strong> Missing Malayalam voice interaction</p>
                <p>✅ <strong>Proactive Alerts:</strong> Weather and pest outbreak warnings needed</p>
              </div>
            </div>
          </div>
        </section>
      </div>
       <style jsx>{`
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none; /* IE and Edge */
          scrollbar-width: none; /* Firefox */
        }
      `}</style>
    </div>
  );
}
