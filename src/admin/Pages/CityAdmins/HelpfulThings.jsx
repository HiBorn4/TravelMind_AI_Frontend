import React from 'react';
import { MapPin, Star } from "lucide-react";
import Help1 from "./assets/help1.jpg";
import Help2 from "./assets/help2.jpg";
import Help3 from "./assets/help3.jpg";
import { Link } from 'react-router-dom';
import Search from "./assets/search.png";
function HelpfulThings() {
    const helps = [
        {
            id: 1,
            name: "Travel Insurance",
            description:
                "Protect yourself against unexpected events such as medical emergencies, trip cancellations, and lost luggage.",
            city: "Essential for All Travelers",
            recommendationWeight: 9.5,
            status: "Recommended",
            image: Help1,
            details:
                "Travel insurance provides peace of mind while you are abroad. It covers medical expenses, delays, and other unexpected costs that might occur during your trip.",
        },
        {
            id: 2,
            name: "Local Emergency Numbers",
            description:
                "Always keep a list of local police, ambulance, and fire service numbers for your destination.",
            city: "Varies by Country",
            recommendationWeight: 9.8,
            status: "Critical",
            image: Help2,
            details:
                "Before traveling, note down emergency numbers for your destination. In Europe, 112 works across the EU. In the USA, 911 connects you to emergency services.",
        },
        {
            id: 3,
            name: "Packing Essentials",
            description:
                "Make sure to carry important items like chargers, medications, adapters, and travel documents.",
            city: "Global Tip",
            recommendationWeight: 9.7,
            status: "Helpful",
            image: Help3,
            details:
                "Pack smart by keeping essentials in your carry-on. Include copies of important documents, universal adapters, reusable water bottles, and basic first-aid supplies.",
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
                    {helps.map((item) => (
                        <div
                            key={item.id}
                            className="bg-white rounded-2xl shadow-md overflow-hidden border border-gray-200 flex flex-col"
                        >
                            {/* Image */}
                            <img
                                src={item.image}
                                alt={item.name}
                                className="w-full h-48 object-cover"
                            />

                            {/* Content */}
                            <div className="p-5 flex-1 flex flex-col">
                                <h2 className="text-xl font-semibold text-gray-900 mb-2">
                                    {item.name}
                                </h2>
                                <p className="text-sm text-gray-700 flex-1">
                                    {item.description}
                                </p>

                                {/* Footer */}
                                <div className="mt-4 flex items-center justify-between">
                                    <div className="flex items-center text-gray-600 space-x-3">
                                        <MapPin className="w-4 h-4" />
                                        <span className="text-sm">{item.city}</span>
                                    </div>
                                    <div className="flex items-center text-[#EAF892] space-x-1">
                                        <Star className="w-4 h-4 fill-current" />
                                        <span className="text-sm font-medium">
                                            {item.recommendationWeight}
                                        </span>
                                    </div>
                                </div>

                                <Link
                                    to={"/sadmin/city-admin/helpful-things-detail"}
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

export default HelpfulThings;
