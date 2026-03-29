import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Home, ArrowLeft, Search, MapPin } from 'lucide-react';
import { motion } from 'framer-motion';

function NotFound() {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-gradient-to-br from-[#F4F8FC] to-white flex items-center justify-center px-4">
            <div className="max-w-2xl mx-auto text-center">
                {/* Animated 404 */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                    className="mb-8"
                >
                    <h1 className="text-9xl md:text-[12rem] font-bold text-[#EAF892] opacity-20 leading-none">
                        404
                    </h1>
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3, duration: 0.5 }}
                        className="mt-[-2rem]"
                    >
                        <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
                            Oops! Page Not Found
                        </h2>
                        <p className="text-lg text-gray-600 mb-8 max-w-md mx-auto">
                            The page you're looking for seems to have wandered off on its own adventure. 
                            Let's get you back on track!
                        </p>
                    </motion.div>
                </motion.div>

                {/* Floating Icons Animation */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.6, duration: 0.8 }}
                    className="relative mb-12"
                >
                    <motion.div
                        animate={{ 
                            y: [0, -10, 0],
                            rotate: [0, 5, -5, 0]
                        }}
                        transition={{ 
                            duration: 3,
                            repeat: Infinity,
                            ease: "easeInOut"
                        }}
                        className="absolute left-1/4 top-0 text-[#EAF892] opacity-30"
                    >
                        <MapPin className="w-8 h-8" />
                    </motion.div>
                    <motion.div
                        animate={{ 
                            y: [0, 15, 0],
                            rotate: [0, -5, 5, 0]
                        }}
                        transition={{ 
                            duration: 4,
                            repeat: Infinity,
                            ease: "easeInOut",
                            delay: 1
                        }}
                        className="absolute right-1/4 top-4 text-[#EAF892] opacity-30"
                    >
                        <Search className="w-6 h-6" />
                    </motion.div>
                </motion.div>

                {/* Action Buttons */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.8, duration: 0.5 }}
                    className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-8"
                >
                    <Link
                        to="/"
                        className="flex items-center gap-2 bg-[#EAF892] text-white px-6 py-3 rounded-lg font-medium hover:bg-[#006666] transition-colors duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1"
                    >
                        <Home className="w-5 h-5" />
                        Go Home
                    </Link>
                    <button
                        onClick={() => navigate(-1)}
                        className="flex items-center gap-2 bg-white text-[#EAF892] border-2 border-[#EAF892] px-6 py-3 rounded-lg font-medium hover:bg-[#EAF892] hover:text-white transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1"
                    >
                        <ArrowLeft className="w-5 h-5" />
                        Go Back
                    </button>
                </motion.div>

                {/* Helpful Links */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1.2, duration: 0.5 }}
                    className="border-t border-gray-200 pt-8"
                >
                    <p className="text-sm text-gray-500 mb-4">
                        Or explore these popular sections:
                    </p>
                    <div className="flex flex-wrap justify-center gap-4 text-sm">
                        <Link 
                            to="/sadmin/Dashboard" 
                            className="text-[#EAF892] hover:text-[#006666] hover:underline transition-colors"
                        >
                            Super Admin
                        </Link>
                        <span className="text-gray-300">•</span>
                        <Link 
                            to="/cityAdmin/Dashboard" 
                            className="text-[#EAF892] hover:text-[#006666] hover:underline transition-colors"
                        >
                            City Admin
                        </Link>
                        <span className="text-gray-300">•</span>
                        <Link 
                            to="/sadmin/TouristAttractions" 
                            className="text-[#EAF892] hover:text-[#006666] hover:underline transition-colors"
                        >
                            Tourist Attractions
                        </Link>
                        <span className="text-gray-300">•</span>
                        <Link 
                            to="/sadmin/Accommodations" 
                            className="text-[#EAF892] hover:text-[#006666] hover:underline transition-colors"
                        >
                            Accommodations
                        </Link>
                    </div>
                </motion.div>

                {/* Brand Footer */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1.5, duration: 0.5 }}
                    className="mt-16"
                >
                    <motion.div
                        animate={{ y: [0, -5, 0] }}
                        transition={{
                            duration: 2,
                            repeat: Infinity,
                            ease: "easeInOut"
                        }}
                        className="inline-block"
                    >
                        <h3 className="text-2xl font-bold text-[#EAF892] tracking-wider">
                            Traveler
                        </h3>
                        <div className="w-full h-[2px] bg-[#EAF892] mt-1 rounded"></div>
                    </motion.div>
                    <p className="text-xs text-gray-400 mt-2">
                        Your gateway to seamless travel planning
                    </p>
                </motion.div>
            </div>
        </div>
    );
}

export default NotFound;