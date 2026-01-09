"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { Leaf, MapPin, Calendar, TrendingUp, User, Sprout, Info, Lightbulb } from "lucide-react";

interface User {
  id: string;
  name: string;
  phone: string;
}

interface CropRequest {
  state: string;
  district: string;
  season: string;
}

export default function CropPredict() {
  const [user, setUser] = useState<User | null>(null);
  const [form, setForm] = useState<CropRequest>({ state: "", district: "", season: "" });
  const [cropData, setCropData] = useState<{ name: string; value: number }[]>([]);
  const [loading, setLoading] = useState(false);
  const [explanation, setExplanation] = useState<string>("");
  const [explanationLoading, setExplanationLoading] = useState(false);

  const router = useRouter();

  const apiKey = "AIzaSyCw40RlXp1TqE5g9mlOKWedj6316kIFq14";
  const endpoint =
    "https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent?key=" +
    apiKey;

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (!stored) {
      router.push("/login");
    } else {
      setUser(JSON.parse(stored));
    }
  }, [router]);

  const generateExplanation = async (topCrops: { name: string; value: number }[], location: CropRequest) => {
    setExplanationLoading(true);
    try {
      const topCrop = topCrops[0];
      const cropList = topCrops.map(crop => `${crop.name} (${crop.value}% success rate)`).join(', ');
      
      const prompt = `As an agricultural expert, explain why ${topCrop.name} is the top recommended crop with ${topCrop.value}% success rate for ${location.district} district, ${location.state} state during the ${location.season} season. 

The top 5 recommended crops are: ${cropList}

Please provide a concise explanation (2-3 sentences) covering:
1. Why ${topCrop.name} is particularly suitable for this location and season
2. What factors contribute to its high success rate
3. Brief mention of the seasonal advantages

Keep the response practical and farmer-friendly.`;

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: prompt
            }]
          }]
        })
      });

      const data = await response.json();
      
      if (data.candidates && data.candidates[0] && data.candidates[0].content) {
        setExplanation(data.candidates[0].content.parts[0].text);
      } else {
        setExplanation("Unable to generate explanation at this time. Please try again later.");
      }
    } catch (error) {
      console.error("Error generating explanation:", error);
      setExplanation("Unable to generate explanation at this time. Please try again later.");
    }
    setExplanationLoading(false);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setCropData([]);
    setExplanation("");
    
    try {
      const response = await fetch("http://127.0.0.1:8000/crop/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await response.json();

      if (data.predictions) {
        // Convert JSON percentages to numbers
        const arr = Object.entries(data.predictions).map(([key, value]) => ({
          name: key,
          value: parseInt((value as string).replace("%", "")),
        }));
        // Sort descending and take top 5
        const top5 = arr.sort((a, b) => b.value - a.value).slice(0, 5);
        setCropData(top5);
        
        // Generate explanation for the top crops
        if (top5.length > 0) {
          await generateExplanation(top5, form);
        }
      }
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  const COLORS = ["#22c55e", "#16a34a", "#15803d", "#166534", "#14532d"];

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex items-center justify-center">
        <div className="bg-white p-8 rounded-2xl shadow-lg">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500 mx-auto"></div>
          <p className="text-gray-600 mt-4 text-center">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-green-100">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-green-500 p-2 rounded-xl">
                <Sprout className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-gray-800">Krishi Sakhi</h1>
            </div>
            <div className="flex items-center space-x-2 bg-green-50 px-4 py-2 rounded-full">
              <User className="w-4 h-4 text-green-600" />
              <span className="text-green-800 font-medium">{user.name || user.phone}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-8">
        {/* Welcome Section */}
        <div className="text-center mb-8">
          <h2 className="text-4xl font-bold text-gray-800 mb-4">
            Welcome back, <span className="text-green-600">{user.name || "Farmer"}</span>! 🌱
          </h2>
          <p className="text-gray-600 text-lg">Get intelligent crop recommendations based on your location and season</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Input Form */}
          <div className="bg-white rounded-2xl shadow-lg border border-green-100 overflow-hidden">
            <div className="bg-gradient-to-r from-green-500 to-emerald-500 px-6 py-4">
              <h3 className="text-xl font-bold text-white flex items-center">
                <TrendingUp className="w-5 h-5 mr-2" />
                Crop Prediction
              </h3>
            </div>
            
            <div className="p-6 space-y-6">
              <div className="space-y-4">
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-green-500 w-5 h-5" />
                  <input
                    name="state"
                    placeholder="Enter your state"
                    value={form.state}
                    onChange={handleChange}
                    className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-green-500 focus:ring-2 focus:ring-green-200 transition-all duration-200 text-gray-700"
                  />
                  <label className="absolute -top-2 left-10 bg-white px-2 text-sm text-green-600 font-medium">
                    State
                  </label>
                </div>

                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-green-500 w-5 h-5" />
                  <input
                    name="district"
                    placeholder="Enter your district"
                    value={form.district}
                    onChange={handleChange}
                    className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-green-500 focus:ring-2 focus:ring-green-200 transition-all duration-200 text-gray-700"
                  />
                  <label className="absolute -top-2 left-10 bg-white px-2 text-sm text-green-600 font-medium">
                    District
                  </label>
                </div>

                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-green-500 w-5 h-5" />
                  <select
                    name="season"
                    value={form.season}
                    onChange={handleChange}
                    className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-green-500 focus:ring-2 focus:ring-green-200 transition-all duration-200 text-gray-700 appearance-none bg-white"
                  >
                    <option value="">Select growing season</option>
                    <option value="Kharif">🌧️ Kharif (Monsoon Season)</option>
                    <option value="Rabi">❄️ Rabi (Winter Season)</option>
                    <option value="Summer">☀️ Summer Season</option>
                  </select>
                  <label className="absolute -top-2 left-10 bg-white px-2 text-sm text-green-600 font-medium">
                    Season
                  </label>
                </div>
              </div>

              <button
                onClick={handleSubmit}
                disabled={loading || !form.state || !form.district || !form.season}
                className="w-full bg-gradient-to-r from-green-500 to-emerald-500 text-white font-bold py-4 px-6 rounded-xl hover:from-green-600 hover:to-emerald-600 transition-all duration-200 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none shadow-lg flex items-center justify-center space-x-2"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    <span>Analyzing...</span>
                  </>
                ) : (
                  <>
                    <Leaf className="w-5 h-5" />
                    <span>Get Crop Recommendations</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Results Section */}
          <div className="bg-white rounded-2xl shadow-lg border border-green-100 overflow-hidden">
            {cropData.length > 0 ? (
              <>
                <div className="bg-gradient-to-r from-emerald-500 to-teal-500 px-6 py-4">
                  <h3 className="text-xl font-bold text-white flex items-center">
                    <TrendingUp className="w-5 h-5 mr-2" />
                    Top 5 Recommended Crops
                  </h3>
                </div>
                
                <div className="p-6">
                  <ResponsiveContainer width="100%" height={320}>
                    <PieChart>
                      <Pie
                        data={cropData}
                        dataKey="value"
                        nameKey="name"
                        outerRadius={110}
                        innerRadius={40}
                        paddingAngle={2}
                        label={({ name, value }) => `${name}: ${value}%`}
                        labelLine={false}
                      >
                        {cropData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value: number) => [`${value}%`, 'Success Rate']}
                        contentStyle={{
                          backgroundColor: 'white',
                          border: '1px solid #e5e7eb',
                          borderRadius: '12px',
                          boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
                        }}
                      />
                      <Legend 
                        verticalAlign="bottom" 
                        height={36}
                        iconType="circle"
                        wrapperStyle={{
                          paddingTop: '20px'
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>

                  <div className="mt-6 space-y-3">
                    {cropData.map((crop, index) => (
                      <div key={crop.name} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <div 
                            className="w-4 h-4 rounded-full" 
                            style={{ backgroundColor: COLORS[index] }}
                          ></div>
                          <span className="font-medium text-gray-700">{crop.name}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className="text-xl font-bold text-green-600">{crop.value}%</span>
                          <span className="text-sm text-gray-500">success rate</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center h-full p-12 text-center">
                <div className="bg-green-100 p-6 rounded-full mb-4">
                  <Leaf className="w-12 h-12 text-green-500" />
                </div>
                <h3 className="text-xl font-semibold text-gray-700 mb-2">Ready for Predictions</h3>
                <p className="text-gray-500">Fill in your location and season details to get personalized crop recommendations</p>
              </div>
            )}
          </div>
        </div>

        {/* AI Explanation Section */}
        {cropData.length > 0 && (
          <div className="mt-8">
            <div className="bg-white rounded-2xl shadow-lg border border-green-100 overflow-hidden">
              <div className="bg-gradient-to-r from-blue-500 to-indigo-500 px-6 py-4">
                <h3 className="text-xl font-bold text-white flex items-center">
                  <Lightbulb className="w-5 h-5 mr-2" />
                  Why These Crops Are Recommended
                </h3>
              </div>
              
              <div className="p-6">
                {explanationLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                    <span className="ml-3 text-gray-600">Generating explanation...</span>
                  </div>
                ) : explanation ? (
                  <div className="flex items-start space-x-4">
                    <div className="bg-blue-100 p-2 rounded-lg flex-shrink-0">
                      <Info className="w-5 h-5 text-blue-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-gray-700 leading-relaxed">{explanation}</p>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-4">
                    <p className="text-gray-500">Explanation will appear here after getting recommendations</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Info Cards */}
        <div className="grid md:grid-cols-3 gap-6 mt-8">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-green-100">
            <div className="flex items-center space-x-3 mb-3">
              <div className="bg-green-100 p-2 rounded-lg">
                <TrendingUp className="w-5 h-5 text-green-600" />
              </div>
              <h4 className="font-semibold text-gray-800">Data-Driven</h4>
            </div>
            <p className="text-gray-600 text-sm">Our predictions are based on historical agricultural data and weather patterns</p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-green-100">
            <div className="flex items-center space-x-3 mb-3">
              <div className="bg-blue-100 p-2 rounded-lg">
                <MapPin className="w-5 h-5 text-blue-600" />
              </div>
              <h4 className="font-semibold text-gray-800">Location-Specific</h4>
            </div>
            <p className="text-gray-600 text-sm">Recommendations tailored to your specific state and district conditions</p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-green-100">
            <div className="flex items-center space-x-3 mb-3">
              <div className="bg-orange-100 p-2 rounded-lg">
                <Calendar className="w-5 h-5 text-orange-600" />
              </div>
              <h4 className="font-semibold text-gray-800">Season-Aware</h4>
            </div>
            <p className="text-gray-600 text-sm">Considers seasonal factors for optimal crop selection and timing</p>
          </div>
        </div>
      </div>
    </div>
  );
}