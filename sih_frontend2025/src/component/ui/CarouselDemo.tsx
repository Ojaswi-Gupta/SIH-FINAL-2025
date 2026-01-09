"use client";

import { FaSeedling, FaRobot, FaBug, FaWhatsapp, FaCalendarAlt } from "react-icons/fa";
import Carousel from "./carousel";

export default function CarouselDemo() {
  const slides = [
    {
      title: "Crop Guidance",
      desc: "Get crop suggestions tailored to your soil & climate.",
      icon: <FaSeedling size={48} className="text-green-600" />,
    },
    {
      title: "Pest Identifier",
      desc: "Upload photos & detect pests instantly with AI.",
      icon: <FaBug size={48} className="text-red-500" />,
    },
    {
      title: "WhatsApp Help",
      desc: "Quick farming advice via WhatsApp integration.",
      icon: <FaWhatsapp size={48} className="text-green-500" />,
    },
    {
      title: "Work Calendar",
      desc: "Organize farm tasks and track progress easily.",
      icon: <FaCalendarAlt size={48} className="text-blue-600" />,
    },
    {
      title: "AI Chatbot",
      desc: "Ask anything farming related, get instant answers.",
      icon: <FaRobot size={48} className="text-purple-600" />,
    },
  ];

  return (
    <div className="w-full max-w-5xl mx-auto">
      <Carousel slides={slides} />
    </div>
  );
}
