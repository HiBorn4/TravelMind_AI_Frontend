import React from 'react';
import { MapPin, Star } from "lucide-react";
import Res1 from "./assets/res1.jpeg";
import Res2 from "./assets/res2.jpeg";
import Res3 from "./assets/res3.jpeg";
import { Link } from 'react-router-dom';
import Search from "./assets/search.png";
function Restaurents() {
    const restaurants = [
        {
            id: 1,
            name: "Sunset Grill",
            description:
                "A rooftop restaurant offering fusion cuisine with stunning city views and ambient lighting.",
            city: "San Francisco",
            recommendationWeight: 9.3,
            status: "Open",
            image: Res1,
            details:
                "Sunset Grill serves international and local dishes crafted by award-winning chefs. Perfect for romantic dinners and business meetings. Features outdoor seating, live music, and a signature cocktail menu.",
        },
        {
            id: 2,
            name: "La Petite Maison",
            description:
                "A French-inspired fine dining restaurant known for its authentic recipes and elegant décor.",
            city: "Paris",
            recommendationWeight: 9.7,
            status: "Open",
            image: Res2,
            details:
                "La Petite Maison offers a luxury dining experience with classic French cuisine, curated wine selections, and intimate ambience. Ideal for gourmet lovers and special occasions.",
        },
        {
            id: 3,
            name: "Dragon’s Delight",
            description:
                "A traditional Chinese restaurant serving regional specialties in a vibrant setting.",
            city: "Beijing",
            recommendationWeight: 9.1,
            status: "Open",
            image: Res3,
            details:
                "Dragon’s Delight specializes in authentic Chinese flavors, from dim sum to Sichuan hotpot. Family-friendly with private dining rooms available. Highly recommended for group gatherings and cultural dining.",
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
                    {restaurants.map((res) => (
                        <div
                            key={res.id}
                            className="bg-white rounded-2xl shadow-md overflow-hidden border border-gray-200 flex flex-col"
                        >
                            {/* Image */}
                            <img
                                src={res.image}
                                alt={res.name}
                                className="w-full h-48 object-cover"
                            />

                            {/* Content */}
                            <div className="p-5 flex-1 flex flex-col">
                                <h2 className="text-xl font-semibold text-gray-900 mb-2">
                                    {res.name}
                                </h2>
                                <p className="text-sm text-gray-700 flex-1">{res.description}</p>

                                {/* Footer */}
                                <div className="mt-4 flex items-center justify-between">
                                    <div className="flex items-center text-gray-600 space-x-3">
                                        <MapPin className="w-4 h-4" />
                                        <span className="text-sm">{res.city}</span>
                                    </div>
                                    <div className="flex items-center text-[#EAF892] space-x-1">
                                        <Star className="w-4 h-4 fill-current" />
                                        <span className="text-sm font-medium">
                                            {res.recommendationWeight}
                                        </span>
                                    </div>
                                </div>

                                <Link
                                    to={"/sadmin/city-admin/restaurant-detail"}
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

export default Restaurents;
