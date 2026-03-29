import React from 'react';
import { MapPin, Star } from "lucide-react";
import City1 from "./assets/city1.jpeg";
import City2 from "./assets/city2.jpeg";
import City3 from "./assets/city3.jpeg";
import { Link } from 'react-router-dom';
import Search from "./assets/search.png"
function TouristAttractions() {
  const attractions = [
    {
      id: 1,
      name: "Statue of Liberty",
      description:
        "An iconic symbol of freedom, located on Liberty Island with breathtaking views of New York Harbor.",
      city: "New York",
      recommendationWeight: 9.6,
      status: "Open",
      image: City1,
      details:
        "The Statue of Liberty is one of the most recognized landmarks in the world. Visitors can explore Liberty Island, climb to the pedestal or crown, and enjoy ferry rides with skyline views.",
    },
    {
      id: 2,
      name: "Colosseum",
      description:
        "Ancient Roman amphitheater known for its grand architecture and historical gladiator battles.",
      city: "Rome",
      recommendationWeight: 9.7,
      status: "Open",
      image: City2,
      details:
        "The Colosseum is the largest amphitheater ever built and one of the most visited tourist attractions in the world. Guided tours bring history alive with stories of ancient Rome.",
    },
    {
      id: 3,
      name: "Machu Picchu",
      description:
        "The legendary Incan citadel set high in the Andes Mountains, a UNESCO World Heritage Site.",
      city: "Cusco Region",
      recommendationWeight: 9.9,
      status: "Open",
      image: City3,
      details:
        "Machu Picchu is a breathtaking ancient city with panoramic mountain views. A top destination for history lovers, hikers, and adventurers, accessible by train or the famous Inca Trail.",
    },
  ];

  return (
    <div className="bg-[#F4F8FC] lg:ml-[287px] min-h-screen">
      <div className="md:px-6 md:py-4 p-4">
        <div className="w-full mb-4">
          <div className="relative">
            <input
              type="text"
              className="bg-white text-black border outline-none border-[#E6E6E8] h-[50px] w-full rounded-lg pl-3 pr-11"
              placeholder="Search"
            />
            {/* Search Icon inside input */}
            <img
              src={Search}
              alt="Search Icon"
              className="absolute right-3 top-1/2 transform -translate-y-1/2 w-[18px] opacity-70"
            />
          </div>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {attractions.map((att) => (
            <div
              key={att.id}
              className="bg-white rounded-2xl shadow-md overflow-hidden border border-gray-200 flex flex-col"
            >
              {/* Image */}
              <img
                src={att.image}
                alt={att.name}
                className="w-full h-48 object-cover"
              />

              {/* Content */}
              <div className="p-5 flex-1 flex flex-col">
                <h2 className="text-xl font-semibold text-gray-900 mb-2">
                  {att.name}
                </h2>
                <p className="text-sm text-gray-700 flex-1">
                  {att.description}
                </p>

                {/* Footer */}
                <div className="mt-4 flex items-center justify-between">
                  <div className="flex items-center text-gray-600 space-x-3">
                    <MapPin className="w-4 h-4" />
                    <span className="text-sm">{att.city}</span>
                  </div>
                  <div className="flex items-center text-[#EAF892] space-x-1">
                    <Star className="w-4 h-4 fill-current" />
                    <span className="text-sm font-medium">
                      {att.recommendationWeight}
                    </span>
                  </div>
                </div>

                <Link
                  to={"/sadmin/city-admin/tourist-attractions-detail"}
                  className="mt-5 w-full bg-[#171716] text-center text-white text-sm font-medium py-3 px-4 rounded-lg transition"
                >
                  View Details
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default TouristAttractions;
