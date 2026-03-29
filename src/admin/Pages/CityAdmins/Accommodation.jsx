import React from 'react';
import { MapPin, Star } from "lucide-react";
import Accom1 from "./assets/accom1.jpeg";
import Accom2 from "./assets/accom2.jpeg";
import Accom3 from "./assets/accom3.jpeg";
import { Link } from 'react-router-dom';
import Search from "./assets/search.png";
function Accommodation() {
    const accommodations = [
        {
            id: 1,
            name: "Seaside Resort & Spa",
            description:
                "A luxurious beachfront resort offering ocean-view rooms, spa treatments, and fine dining. Perfect for relaxation and family holidays.",
            city: "Malibu",
            recommendationWeight: 9.4,
            status: "Available",
            image: Accom1,
            details:
                "Seaside Resort & Spa provides premium amenities including a private beach, infinity pool, multiple restaurants, and a wellness spa. Guests can enjoy water sports, sunset dining, and guided tours.",
        },
        {
            id: 2,
            name: "Grand Palace Hotel",
            description:
                "A 5-star city hotel located in the heart of downtown, combining luxury with modern convenience.",
            city: "New York",
            recommendationWeight: 9.6,
            status: "Available",
            image: Accom2,
            details:
                "Grand Palace Hotel features elegant rooms, conference halls, fine dining restaurants, and a rooftop bar with panoramic skyline views. Ideal for business travelers and leisure stays.",
        },
        {
            id: 3,
            name: "Mountain View Lodge",
            description:
                "A cozy lodge surrounded by breathtaking mountain scenery, offering a peaceful retreat for adventurers.",
            city: "Aspen",
            recommendationWeight: 9.2,
            status: "Available",
            image: Accom3,
            details:
                "Mountain View Lodge offers rustic cabins with fireplaces, hiking trails, and ski-in/ski-out access in the winter. A perfect getaway for couples and nature lovers.",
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
                    {accommodations.map((acc) => (
                        <div
                            key={acc.id}
                            className="bg-white rounded-2xl shadow-md overflow-hidden border border-gray-200 flex flex-col"
                        >
                            {/* Image */}
                            <img
                                src={acc.image}
                                alt={acc.name}
                                className="w-full h-48 object-cover"
                            />

                            {/* Content */}
                            <div className="p-5 flex-1 flex flex-col">
                                <h2 className="text-xl font-semibold text-gray-900 mb-2">
                                    {acc.name}
                                </h2>
                                <p className="text-sm text-gray-700 flex-1">
                                    {acc.description}
                                </p>

                                {/* Footer */}
                                <div className="mt-4 flex items-center justify-between">
                                    <div className="flex items-center text-gray-600 space-x-3">
                                        <MapPin className="w-4 h-4" />
                                        <span className="text-sm">{acc.city}</span>
                                    </div>
                                    <div className="flex items-center text-[#EAF892] space-x-1">
                                        <Star className="w-4 h-4 fill-current" />
                                        <span className="text-sm font-medium">
                                            {acc.recommendationWeight}
                                        </span>
                                    </div>
                                </div>

                                <Link
                                    to={"/sadmin/city-admin/accommodation-detail"}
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

export default Accommodation;
