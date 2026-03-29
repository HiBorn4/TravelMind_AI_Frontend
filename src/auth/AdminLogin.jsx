import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import logo from "/logo.png"
import bg from "/bg.png"
import { FaArrowLeftLong } from "react-icons/fa6";
import { IoEyeOutline, IoEyeOffOutline } from "react-icons/io5";
import { FaArrowRightLong } from "react-icons/fa6";
import { motion } from 'framer-motion';
import sideImage from "./assets/sideImage.png"
import { login } from "../API/sAdminService";
import { useGlobal } from "../context/GlobalContext";


function AdminLogin() {
    const navigate = useNavigate();
    const { setUser } = useGlobal();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPasswords, setShowPasswords] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handlerPassword = () => {
        setShowPasswords(!showPasswords);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            const response = await login({ email, password });
            
            if (response.data.success) {
                const { user, token } = response.data.data;
                
                localStorage.setItem("VLADAI_TOKEN", token);
                
                setUser({
                    ...user,
                    token: token
                });

                if (user.role === "super_admin") {
                    navigate("/sadmin/Dashboard");
                } else if (user.role === "city_admin") {
                    navigate("/cityAdmin/Dashboard");
                } else {
                    navigate("/dashboard");
                }
            } else {
                setError(response.data.message || "Login failed");
            }
        } catch (error) {
            console.error("Login error:", error);
            setError(
                error.response?.data?.message || 
                "Login failed. Please check your credentials and try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen w-full bg-[#545454] flex items-center justify-center p-4 relative overflow-hidden">
            {/* Background Pattern/Noise for texture */}
            <div
                className="absolute inset-0 opacity-50"
                style={{
                    backgroundImage: `url(${bg})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    zIndex: 0,
                }}
            ></div>

            {/* Main Container */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="w-full max-w-md relative z-10"
            >
                {/* Logo */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                    className="text-center mb-12"
                >
                    <motion.div
                        animate={{ y: [0, -10, 0] }}
                        transition={{
                            duration: 3,
                            repeat: Infinity,
                            ease: "easeInOut",
                        }}
                        className="inline-block"
                    >
                        <img src={logo} alt="" srcset="" className="w-[10rem]"/>
                    </motion.div>
                </motion.div>

                {/* Glass Morphism Login Box */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.4 }}
                    className="backdrop-blur-lg bg-white/10 border border-white/20 rounded-2xl p-8 shadow-2xl relative overflow-hidden"
                    style={{
                        background: 'rgba(255, 255, 255, 0.1)',
                        backdropFilter: 'blur(20px)',
                        border: '1px solid rgba(255, 255, 255, 0.2)',
                        boxShadow: '0 25px 45px rgba(0, 0, 0, 0.3), inset 0 1px 1px rgba(255, 255, 255, 0.2)'
                    }}
                >
                    {/* Glass shine effect */}
                    <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/40 to-transparent"></div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Error Message */}
                        {error && (
                            <motion.div
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="p-4 bg-red-500/20 border border-red-500/30 text-red-100 rounded-lg text-sm backdrop-blur-sm"
                            >
                                {error}
                            </motion.div>
                        )}

                        {/* Email Field */}
                        <div>
                            <label className="block">
                                <p className="text-white/90 text-sm font-medium mb-2">
                                    Email
                                </p>
                                <input
                                    type="email"
                                    placeholder="Enter your email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full py-4 px-4 bg-white/20 border border-white/30 rounded-xl outline-none focus:ring-2 focus:ring-white/50 focus:border-white/50 transition-all duration-300 text-white placeholder:text-white/60 backdrop-blur-sm disabled:opacity-50"
                                    required
                                    disabled={loading}
                                />
                            </label>
                        </div>

                        {/* Password Field */}
                        <div>
                            <label className="block">
                                <p className="text-white/90 text-sm font-medium mb-2">
                                    Password
                                </p>
                                <div className="relative">
                                    <input
                                        type={showPasswords ? "text" : "password"}
                                        placeholder="Enter your password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className="w-full py-4 px-4 pr-12 bg-white/20 border border-white/30 rounded-xl outline-none focus:ring-2 focus:ring-white/50 focus:border-white/50 transition-all duration-300 text-white placeholder:text-white/60 backdrop-blur-sm disabled:opacity-50"
                                        required
                                        disabled={loading}
                                    />
                                    <button
                                        type="button"
                                        onClick={handlerPassword}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-white/70 hover:text-white transition-colors duration-200 p-1"
                                        disabled={loading}
                                    >
                                        {showPasswords ? (
                                            <IoEyeOutline className="text-xl" />
                                        ) : (
                                            <IoEyeOffOutline className="text-xl" />
                                        )}
                                    </button>
                                </div>
                            </label>
                        </div>

                        {/* Submit Button */}
                        <div className="pt-4">
                            <motion.button
                                type="submit"
                                disabled={loading}
                                whileHover={{ scale: loading ? 1 : 1.02 }}
                                whileTap={{ scale: loading ? 1 : 0.98 }}
                                className="w-full py-4 bg-[#EAF892] text-black font-semibold rounded-xl flex items-center justify-center gap-2 focus:ring-offset-2 focus:ring-offset-transparent transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg disabled:hover:scale-100"
                            >
                                <span>
                                    {loading ? "Signing In..." : "Sign In"}
                                </span>
                                {!loading && (
                                    <FaArrowRightLong className="text-black transition-transform duration-300 ease-in-out" />
                                )}
                            </motion.button>
                        </div>
                    </form>
                </motion.div>
            </motion.div>
        </div>
    );
}

export default AdminLogin;