"use client";

import { useState } from "react";
import { Phone, MessageCircle, Clock, CheckCircle, AlertCircle, Users, Headphones, Globe, ArrowRight } from "lucide-react";

export default function SupportPage() {
  const [loading, setLoading] = useState(false);
  const [sid, setSid] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const callAgent = async () => {
    setLoading(true);
    setError(null);
    setSid(null);

    try {
      const res = await fetch("http://localhost:8000/call-agent", {
        method: "POST",
      });

      if (!res.ok) {
        throw new Error("Failed to initiate call");
      }

      const data = await res.json();
      setSid(data.sid); // store the Twilio call SID
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-green-100">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <div className="flex items-center space-x-3">
            <div className="bg-green-500 p-2 rounded-xl">
              <Headphones className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Farmer Support</h1>
              <p className="text-green-600 text-sm">കർഷക സഹായം</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full mb-6">
            <Phone className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-4xl font-bold text-gray-800 mb-4">
            Need Help? We're Here for You!
          </h2>
          <p className="text-xl text-gray-600 mb-2">
            സഹായം വേണോ? ഞങ്ങൾ ഇവിടെയുണ്ട്!
          </p>
          <p className="text-gray-500 max-w-2xl mx-auto">
            Get instant support from our agricultural experts. We speak your language and understand your farming needs.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 mb-12">
          {/* Call Support Card */}
          <div className="bg-white rounded-2xl shadow-lg border border-green-100 overflow-hidden">
            <div className="bg-gradient-to-r from-green-500 to-emerald-500 px-6 py-4">
              <h3 className="text-xl font-bold text-white flex items-center">
                <Phone className="w-5 h-5 mr-2" />
                Instant Call Support
              </h3>
              <p className="text-green-100 text-sm">തൽക്ഷണ കോൾ സഹായം</p>
            </div>
            
            <div className="p-8">
              <div className="text-center mb-6">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
                  <Phone className="w-8 h-8 text-green-600" />
                </div>
                <h4 className="text-xl font-semibold text-gray-800 mb-2">
                  Connect with Our Expert
                </h4>
                <p className="text-gray-600">
                  Speak directly with our agricultural specialists who understand Kerala farming
                </p>
              </div>

              {/* Call Status */}
              {sid && (
                <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <CheckCircle className="w-6 h-6 text-green-500" />
                    <div>
                      <p className="font-semibold text-green-800">Call Initiated Successfully!</p>
                      <p className="text-sm text-green-600">Call ID: {sid}</p>
                      <p className="text-sm text-green-600">കോൾ വിജയകരമായി ആരംഭിച്ചു!</p>
                    </div>
                  </div>
                </div>
              )}

              {error && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <AlertCircle className="w-6 h-6 text-red-500" />
                    <div>
                      <p className="font-semibold text-red-800">Call Failed</p>
                      <p className="text-sm text-red-600">{error}</p>
                      <p className="text-sm text-red-600">കോൾ പരാജയപ്പെട്ടു</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Call Button */}
              <button
                onClick={callAgent}
                disabled={loading}
                className="w-full bg-gradient-to-r from-green-500 to-emerald-500 text-white font-bold py-4 px-6 rounded-xl hover:from-green-600 hover:to-emerald-600 transition-all duration-200 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none shadow-lg flex items-center justify-center space-x-3"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
                    <span>Connecting... | കണക്ട് ചെയ്യുന്നു...</span>
                  </>
                ) : (
                  <>
                    <Phone className="w-6 h-6" />
                    <span>Call Expert Now | വിദഗ്ധനെ വിളിക്കുക</span>
                  </>
                )}
              </button>

              {/* Call Info */}
              <div className="mt-6 space-y-3">
                <div className="flex items-center space-x-3 text-sm text-gray-600">
                  <Clock className="w-4 h-4 text-green-500" />
                  <span>Available 24/7 | 24/7 ലഭ്യമാണ്</span>
                </div>
                <div className="flex items-center space-x-3 text-sm text-gray-600">
                  <Globe className="w-4 h-4 text-green-500" />
                  <span>Malayalam & English Support</span>
                </div>
                <div className="flex items-center space-x-3 text-sm text-gray-600">
                  <Users className="w-4 h-4 text-green-500" />
                  <span>Experienced Agricultural Experts</span>
                </div>
              </div>
            </div>
          </div>

          {/* Support Options */}
          <div className="space-y-6">
            {/* Quick Help Card */}
            <div className="bg-white rounded-2xl shadow-lg border border-blue-100 p-6">
              <div className="flex items-center space-x-3 mb-4">
                <div className="bg-blue-100 p-2 rounded-lg">
                  <MessageCircle className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h4 className="font-bold text-gray-800">Quick Policy Support</h4>
                  <p className="text-sm text-gray-600">ദ്രുത ചാറ്റ് സഹായം</p>
                </div>
              </div>
              <p className="text-gray-600 mb-4">
                Get instant Government polices.
              </p>
              <button
  onClick={() =>
    window.open(
      "https://drive.google.com/file/d/1Qf8d5KSr-fR8feeVHp9Ld9QVc7jaCW1e/view?usp=share_link",
      "_blank"
    )
  }
  className="flex items-center space-x-2 text-blue-600 hover:text-blue-700 font-medium"
>
  <span>Policies</span>
  <ArrowRight className="w-4 h-4" />
</button>

            </div>

            {/* Common Issues */}
            <div className="bg-white rounded-2xl shadow-lg border border-orange-100 p-6">
              <h4 className="font-bold text-gray-800 mb-4 flex items-center">
                <div className="bg-orange-100 p-2 rounded-lg mr-3">
                  <AlertCircle className="w-5 h-5 text-orange-600" />
                </div>
                Common Issues | സാധാരണ പ്രശ്നങ്ങൾ
              </h4>
              <div className="space-y-3">
                {[
                  "Crop disease identification | വിള രോഗനിർണയം",
                  "Irrigation problems | ജലസേചന പ്രശ്നങ്ങൾ",
                  "Soil health concerns | മണ്ണിന്റെ ആരോഗ്യ പ്രശ്നങ്ങൾ",
                  "Pest control advice | കീടനിയന്ത്രണ ഉപദേശം"
                ].map((issue, index) => (
                  <div key={index} className="flex items-center space-x-3 p-2 hover:bg-gray-50 rounded-lg cursor-pointer">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-gray-700 text-sm">{issue}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Support Stats */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white p-4 rounded-xl shadow-sm border border-green-100 text-center">
                <div className="text-2xl font-bold text-green-600">98%</div>
                <div className="text-sm text-gray-600">Satisfaction Rate</div>
              </div>
              <div className="bg-white p-4 rounded-xl shadow-sm border border-green-100 text-center">
                <div className="text-2xl font-bold text-green-600">&lt;30s</div>
                <div className="text-sm text-gray-600">Response Time</div>
              </div>
            </div>
          </div>
        </div>

        {/* Help Topics */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8">
          <h3 className="text-2xl font-bold text-gray-800 mb-6 text-center">
            What can we help you with today? | ഇന്ന് ഞങ്ങൾക്ക് എന്തിൽ സഹായിക്കാം?
          </h3>
          
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: "🌾",
                title: "Crop Recommendations",
                subtitle: "വിള ശുപാർശകൾ",
                description: "Get personalized crop suggestions for your land"
              },
              {
                icon: "🔬",
                title: "Soil Testing",
                subtitle: "മണ്ണ് പരിശോധന",
                description: "Understand your soil health and needs"
              },
              {
                icon: "🌧️",
                title: "Weather Guidance",
                subtitle: "കാലാവസ്ഥാ മാർഗനിർദേശം",
                description: "Plan your farming around weather patterns"
              },
              {
                icon: "💰",
                title: "Market Prices",
                subtitle: "വിപണി വില",
                description: "Stay updated with current market rates"
              },
              {
                icon: "🚜",
                title: "Equipment Help",
                subtitle: "ഉപകരണ സഹായം",
                description: "Advice on farming tools and machinery"
              },
              {
                icon: "📈",
                title: "Yield Optimization",
                subtitle: "വിളവ് ഒപ്റ്റിമൈസേഷൻ",
                description: "Maximize your crop productivity"
              }
            ].map((topic, index) => (
              <div key={index} className="p-4 border border-gray-200 rounded-xl hover:border-green-300 hover:shadow-md transition-all duration-200 cursor-pointer">
                <div className="text-3xl mb-2">{topic.icon}</div>
                <h4 className="font-semibold text-gray-800 mb-1">{topic.title}</h4>
                <p className="text-sm text-green-600 mb-2">{topic.subtitle}</p>
                <p className="text-sm text-gray-600">{topic.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}