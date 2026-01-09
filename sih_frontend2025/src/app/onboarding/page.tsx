"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { MapPin, Droplets, Mountain, Sprout, User, CheckCircle, AlertCircle } from "lucide-react";

const statesWithDistricts: Record<string, string[]> = {
  Kerala: [
    "Thiruvananthapuram","Kollam","Pathanamthitta","Alappuzha","Kottayam","Idukki","Ernakulam","Thrissur","Palakkad","Malappuram","Kozhikode","Wayanad","Kannur","Kasaragod",
  ],
  TamilNadu: ["Chennai","Madurai","Coimbatore","Salem","Erode","Vellore"],
  Karnataka: ["Bengaluru","Mysuru","Mangaluru","Hubli","Belagavi"],
  Maharashtra: [], Gujarat: [], Rajasthan: [], Punjab: [], Haryana: [], UttarPradesh: [],
  Bihar: [], WestBengal: [], Odisha: [], Assam: [], Telangana: [], AndhraPradesh: [], 
  MadhyaPradesh: [], Chhattisgarh: [], Jharkhand: [], HimachalPradesh: [], JammuKashmir: [],
  Uttarakhand: [], Sikkim: [], ArunachalPradesh: [], Nagaland: [], Manipur: [], Mizoram: [],
  Tripura: [], Meghalaya: [], Goa: [], Delhi: [], Lakshadweep: [], Puducherry: [], AndamanNicobar: []
};

export default function OnboardingPage() {
  const router = useRouter();
  const BACKEND_URL = "http://localhost:8000";

  const [form, setForm] = useState({
    land_size: "",
    irrigation: "",
    irrigation_other: "",
    soil_type: "",
    soil_type_other: "",
    state: "",
    district: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [farmerName, setFarmerName] = useState<string>("Farmer");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };
   
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const payload = {
        land_size: parseFloat(form.land_size),
        irrigation: form.irrigation,
        irrigation_other: form.irrigation_other || null,
        soil_type: form.soil_type,
        soil_type_other: form.soil_type_other || null,
        location: `${form.state}, ${form.district}`,
      };

      const res = await fetch(`${BACKEND_URL}/auth/onboarding`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Failed to save onboarding details");

      const data = await res.json();
      console.log("Onboarding success:", data);
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };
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
         
        } catch {
          router.replace("/login");
        }
      }
      fetchFarmer();
    }, [router]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 flex">
      {/* Left Side - Form */}
      <div className="flex-1 flex items-center justify-center p-8 lg:p-12">
        <div className="w-full max-w-lg">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
              <Sprout className="w-8 h-8 text-green-600" />
            </div>
            <h1 className="text-3xl lg:text-4xl font-bold text-gray-800 mb-2">
              Welcome, {farmerName}! 🌾
            </h1>
            <p className="text-lg text-gray-600 mb-1">
              കർഷക ഓൺബോർഡിംഗ്
            </p>
            <p className="text-gray-500">
              Tell us about your farm to get personalized recommendations
            </p>
          </div>

          {/* Progress Steps */}
          <div className="flex items-center justify-center mb-8">
            <div className="flex items-center space-x-4">
              <div className="flex items-center">
                <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-semibold">1</span>
                </div>
                <span className="ml-2 text-sm text-gray-600">Farm Details</span>
              </div>
              <div className="w-8 h-0.5 bg-gray-300"></div>
              <div className="flex items-center">
                <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
                  <span className="text-gray-500 text-sm font-semibold">2</span>
                </div>
                <span className="ml-2 text-sm text-gray-400">Dashboard</span>
              </div>
            </div>
          </div>

          {/* Form Card */}
          <div className="bg-white rounded-2xl shadow-xl border border-green-100 overflow-hidden">
            <div className="bg-gradient-to-r from-green-500 to-emerald-500 px-6 py-4">
              <h2 className="text-xl font-bold text-white flex items-center">
                <User className="w-5 h-5 mr-2" />
                Farm Information
              </h2>
            </div>

            <div className="p-6 lg:p-8">
              {error && (
                <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 rounded-lg">
                  <div className="flex items-center">
                    <AlertCircle className="w-5 h-5 text-red-500 mr-2" />
                    <p className="text-red-700 font-medium">{error}</p>
                  </div>
                </div>
              )}

              <div className="space-y-6">
                {/* Land Size */}
                <div className="relative">
                  <Mountain className="absolute left-3 top-1/2 transform -translate-y-1/2 text-green-500 w-5 h-5 mt-6" />
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Land Size (acres) | നിലവിരിപ്പു (ഏക്കറുകൾ)
                  </label>
                  <input
                    type="number"
                    name="land_size"
                    value={form.land_size}
                    onChange={handleChange}
                    className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-green-500 focus:ring-2 focus:ring-green-200 transition-all duration-200 text-gray-700"
                    placeholder="Enter land size | നിലവിരിപ്പു രേഖപ്പെടുത്തുക"
                    step="0.01"
                    min="0"
                  />
                </div>

                {/* State & District Row */}
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-green-500 w-5 h-5 mt-6" />
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      State | സംസ്ഥാനം
                    </label>
                    <input
                      type="text"
                      name="state"
                      value={form.state}
                      onChange={handleChange}
                      list="states"
                      className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-green-500 focus:ring-2 focus:ring-green-200 transition-all duration-200 text-gray-700"
                      placeholder="Select state | സംസ്ഥാനം തിരഞ്ഞെടുക്കുക"
                    />
                    <datalist id="states">
                      {Object.keys(statesWithDistricts).map(state => (
                        <option key={state} value={state} />
                      ))}
                    </datalist>
                  </div>

                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-green-500 w-5 h-5 mt-6" />
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      District | ജില്ല
                    </label>
                    <input
                      type="text"
                      name="district"
                      value={form.district}
                      onChange={handleChange}
                      list="districts"
                      className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-green-500 focus:ring-2 focus:ring-green-200 transition-all duration-200 text-gray-700"
                      placeholder="Select district | ജില്ല തിരഞ്ഞെടുക്കുക"
                    />
                    <datalist id="districts">
                      {(statesWithDistricts[form.state] || []).map(district => (
                        <option key={district} value={district} />
                      ))}
                    </datalist>
                  </div>
                </div>

                {/* Irrigation Method */}
                <div className="relative">
                  <Droplets className="absolute left-3 top-1/2 transform -translate-y-1/2 text-blue-500 w-5 h-5 mt-6" />
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Irrigation Method | ജലസേചന രീതി
                  </label>
                  <select
                    name="irrigation"
                    value={form.irrigation}
                    onChange={handleChange}
                    className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-green-500 focus:ring-2 focus:ring-green-200 transition-all duration-200 text-gray-700 bg-white appearance-none"
                  >
                    <option value="">Select method | തിരഞ്ഞെടുക്കുക</option>
                    <option value="Canal">🌊 Canal | കനാൽ</option>
                    <option value="Tube well">🔧 Tube well | ട്യൂബ് വേൾ</option>
                    <option value="Drip">💧 Drip | ഡ്രിപ്</option>
                    <option value="Rainfed">🌧️ Rainfed | മഴാന്നിരപ്പിച്ച</option>
                    <option value="Other">⚙️ Other | മറ്റൊരു</option>
                  </select>
                </div>

                {form.irrigation === "Other" && (
                  <div className="relative animate-fadeIn">
                    <input
                      type="text"
                      name="irrigation_other"
                      value={form.irrigation_other}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border-2 border-orange-200 rounded-xl focus:border-orange-500 focus:ring-2 focus:ring-orange-200 transition-all duration-200 text-gray-700"
                      placeholder="Specify irrigation method | ജലസേചന രീതി വ്യക്തമാക്കുക"
                    />
                  </div>
                )}

                {/* Soil Type */}
                <div className="relative">
                  <Mountain className="absolute left-3 top-1/2 transform -translate-y-1/2 text-amber-600 w-5 h-5 mt-6" />
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Soil Type | മണ്ണിന്റെ തരം
                  </label>
                  <select
                    name="soil_type"
                    value={form.soil_type}
                    onChange={handleChange}
                    className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-green-500 focus:ring-2 focus:ring-green-200 transition-all duration-200 text-gray-700 bg-white appearance-none"
                  >
                    <option value="">Select soil type | തിരഞ്ഞെടുക്കുക</option>
                    <option value="Alluvial">🏞️ Alluvial | ആലൂവിയൽ</option>
                    <option value="Red">🟤 Red | ചുവപ്പ്</option>
                    <option value="Black">⚫ Black | കറുപ്പ്</option>
                    <option value="Laterite">🟫 Laterite | ലേറ്ററൈറ്റ്</option>
                    <option value="Arid">🏜️ Arid | വരണ്ട</option>
                    <option value="Other">⚙️ Other | മറ്റൊരു</option>
                  </select>
                </div>

                {form.soil_type === "Other" && (
                  <div className="relative animate-fadeIn">
                    <input
                      type="text"
                      name="soil_type_other"
                      value={form.soil_type_other}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border-2 border-orange-200 rounded-xl focus:border-orange-500 focus:ring-2 focus:ring-orange-200 transition-all duration-200 text-gray-700"
                      placeholder="Specify soil type | മണ്ണിന്റെ തരം വ്യക്തമാക്കുക"
                    />
                  </div>
                )}

                {/* Submit Button */}
                <button
                  onClick={handleSubmit}
                  disabled={loading || !form.land_size || !form.state || !form.district || !form.irrigation || !form.soil_type || 
                          (form.irrigation === "Other" && !form.irrigation_other) || 
                          (form.soil_type === "Other" && !form.soil_type_other)}
                  className="w-full bg-gradient-to-r from-green-500 to-emerald-500 text-white font-bold py-4 px-6 rounded-xl hover:from-green-600 hover:to-emerald-600 transition-all duration-200 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none shadow-lg flex items-center justify-center space-x-2"
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      <span>Saving... | സേവ് ചെയ്യുന്നു...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-5 h-5" />
                      <span>Complete Setup | സമർപ്പിക്കുക</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Footer Info */}
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-500">
              Your farm data helps us provide better crop recommendations
            </p>
          </div>
        </div>
      </div>

      {/* Right Side - Hero Image */}
      <div className="hidden lg:flex flex-1 relative">
        <div className="absolute inset-0 bg-gradient-to-br from-green-600/20 to-emerald-600/20 z-10"></div>
        <div 
          className="w-full h-full bg-cover bg-center relative"
          style={{
            backgroundImage: "url('/hero3.jpg')",
            backgroundPosition: 'center',
            backgroundSize: 'cover'
          }}
        >
          {/* Overlay Content */}
          <div className="absolute inset-0 z-20 flex flex-col justify-center items-center text-white p-12">
            <div className="text-center max-w-md">
              <h2 className="text-4xl font-bold mb-4 drop-shadow-lg">
                Smart Farming Starts Here
              </h2>
              <p className="text-xl mb-6 drop-shadow-md opacity-90">
                Join thousands of farmers using AI-powered crop recommendations
              </p>
              <div className="grid grid-cols-2 gap-4 text-center">
                <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
                  <div className="text-2xl font-bold">1000+</div>
                  <div className="text-sm opacity-90">Happy Farmers</div>
                </div>
                <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
                  <div className="text-2xl font-bold">95%</div>
                  <div className="text-sm opacity-90">Success Rate</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}