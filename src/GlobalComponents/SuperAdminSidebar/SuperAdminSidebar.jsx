import { useEffect, useState } from "react";
import React from "react";
import logo from "/logo.png"
import { useLocation, Link, useNavigate } from "react-router-dom";
import { RiMenu3Line } from "react-icons/ri";
import { motion, AnimatePresence } from "framer-motion";
import { 
  LayoutDashboard, 
  Users, 
  UserCheck, 
  MapPin, 
  Tag, 
  MessageSquare, 
  LogOut,
  Building2,
  Utensils,
  Info,
  Camera,
  Calendar
} from "lucide-react";
import sidebarlogo from "../assets/sidebarlogo.png";
import LogoutModal from "../../admin/Modals/AuthModals/LogoutModal";

const SuperAdminSidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isLogOut, setIsLogOut] = useState(false);
  const [screenWidth, setScreenWidth] = useState(window.innerWidth);
  const [activePath, setActivePath] = useState(location.pathname);
  const [hoveredPath, setHoveredPath] = useState(null);
  const [pageHeading, setPageHeading] = useState("Dashboard");

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);
  const closeSidebar = () => setIsSidebarOpen(false);

  const links = [
    {
      path: "/sadmin/Dashboard",
      icon: LayoutDashboard,
      label: "Dashboard",
      routes: ["/sadmin/Dashboard"]
    },
    {
      path: "/sadmin/Users",
      icon: Users,
      label: "Users",
      routes: ["/sadmin/Users"]
    },
    {
      path: "/sadmin/CityAdmin",
      icon: UserCheck,
      label: "City Admin",
      routes: [
        "/sadmin/CityAdmin",
        "/sadmin/CityAdminDetailPage",
        '/sadmin/city-admin/accommodations',
        '/sadmin/city-admin/restaurants',
        '/sadmin/city-admin/helpful-things',
        '/sadmin/city-admin/tourist-attractions',
         '/sadmin/city-admin/accommodation-detail',
         '/sadmin/city-admin/restaurant-detail',
         '/sadmin/city-admin/helpful-things-detail',
         '/sadmin/city-admin/tourist-attractions-detail'
      ]
    },
    {
      path: "/sadmin/Cities",
      icon: MapPin,
      label: "Cities",
      routes: ["/sadmin/Cities", "/sadmin/CityDetail", "/sadmin/CityMap"]
    },
    {
      path: "/sadmin/Accommodations",
      icon: Building2,
      label: "Accommodations",
      routes: ["/sadmin/Accommodations", "/sadmin/AccommodationDetail"]
    },
    {
      path: "/sadmin/Restaurants",
      icon: Utensils,
      label: "Restaurants",
      routes: ["/sadmin/Restaurants", "/sadmin/RestaurantDetail"]
    },
    {
      path: "/sadmin/HelpfulThings",
      icon: Info,
      label: "Helpful Things",
      routes: ["/sadmin/HelpfulThingsDetail", "/sadmin/HelpfulThings"]
    },
    {
      path: "/sadmin/TouristAttractions",
      icon: Camera,
      label: "Tourist Attractions",
      routes: [ "/sadmin/TouristAttractionsDetail", "/sadmin/TouristAttractions"]
    },
    {
      path: "/sadmin/Festivals",
      icon: Calendar,
      label: "Festivals",
      routes: ["/sadmin/Festivals"]
    },
    {
      path: "/sadmin/Categories",
      icon: Tag,
      label: "Categories",
      routes: ["/sadmin/Categories"]
    },
    {
      path: "/sadmin/UserSuggestions",
      icon: MessageSquare,
      label: "User Suggestions",
      routes: ["/sadmin/UserSuggestions"]
    },
    
  ];

  const pageConfigs = {
    "/sadmin/Dashboard": { heading: "Dashboard" },
    "/sadmin/Users": { heading: "Users" },
    "/sadmin/CityAdmin": { heading: "City Admin" },
    "/sadmin/CityAdminDetailPage": { heading: "City Admin Details" },
    "/sadmin/city-admin/accommodations": { heading: "City Admin - Accommodations" },
    "/sadmin/city-admin/restaurants": { heading: "City Admin - Restaurants" },
    "/sadmin/city-admin/helpful-things": { heading: "City Admin - Helpful Things" },
    "/sadmin/city-admin/tourist-attractions": { heading: "City Admin - Tourist Attractions" },
    "/sadmin/Cities": { heading: "Cities" },
    "/sadmin/CityDetail": { heading: "City Details" },
    "/sadmin/Accommodations": { heading: "Accommodations" },
    "/sadmin/AccommodationDetail": { heading: "Accommodation Details" },
    "/sadmin/Restaurants": { heading: "Restaurants" },
    "/sadmin/RestaurantDetail": { heading: "Restaurant Details" },
    "/sadmin/HelpfulThings": { heading: "Helpful Things" },
    "/sadmin/HelpfulThingsDetail": { heading: "Helpful Things Details" },
    "/sadmin/TouristAttractions": { heading: "Tourist Attractions" },
    "/sadmin/TouristAttractionsDetail": { heading: "Tourist Attractions Details" },
    "/sadmin/Festivals": { heading: "Festivals" },
    "/sadmin/Categories": { heading: "Categories" },
    "/sadmin/UserSuggestions": { heading: "User Suggestions" },
    '/sadmin/CityMap': { heading: "City Map" },
  };

  const findActiveNavItem = (currentPath) =>
    links.find((link) =>
      link.routes?.some((route) => currentPath.startsWith(route))
    );

  useEffect(() => {
    const currentPath = location.pathname;
    const config = pageConfigs[currentPath] || { heading: "Dashboard" };
    setPageHeading(config.heading);

    const activeNavItem = findActiveNavItem(currentPath);
    if (activeNavItem) {
      setActivePath(activeNavItem.path);
    } else {
      setActivePath("/Dashboard");
    }
  }, [location]);

  useEffect(() => {
    const handleResize = () => setScreenWidth(window.innerWidth);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <>
      {/* Topbar */}
      <motion.div
        initial={{ y: -30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.4 }}
        className="lg:ml-[290px] bg-white ml-auto flex justify-between items-center p-4 lg:p-6 shadow-sm border-b-2 border-[#e4e4e4]"
      >
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-2">            
            <h1 className="text-[20px] lg:text-[25px] font-semibold truncate">{pageHeading}</h1>
          </div>
          
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={toggleSidebar}
            className="lg:hidden rounded-sm right-3 bg-[#EAF892] p-2 shadow-md text-black"
          >
            <RiMenu3Line size={20} />
          </button>
        </div>
      </motion.div>

      {/* Sidebar */}
      <AnimatePresence>
        {(isSidebarOpen || screenWidth >= 1024) && (
          <motion.div
            initial={{ x: -250 }}
            animate={{ x: 0 }}
            exit={{ x: -250 }}
            transition={{ duration: 0.3 }}
            className="fixed top-0 left-0 px-0 justify-between sidebar bg-[#545454] py-6 lg:py-10 text-white w-[280px] lg:w-[290px] h-full z-50 flex flex-col overflow-y-auto scrollbar-none side-bar"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
           <div>
             {/* Logo */}
            <div className="flex-shrink-0 mb-8 flex justify-center">
              <motion.div
                className="text-center"
                whileHover={{ scale: 1.05 }}
                transition={{ duration: 0.2 }}
              >
                <img src={logo} alt="Logo" className="w-[7rem] " />
              
              </motion.div>
            </div>

            {/* Links */}
            <motion.div
              className="flex flex-col space-y-2 gap-1"
              initial="hidden"
              animate="visible"
              variants={{
                visible: { transition: { staggerChildren: 0.1 } },
                hidden: {}
              }}
            >
              {links.map((item) => {
                const isActive = activePath === item.path;
                const isHover = hoveredPath === item.path;
                const isHighlighted = isActive || isHover;

                return (
                  <motion.div
                    key={item.path}
                    variants={{
                      hidden: { x: -50, opacity: 0 },
                      visible: {
                        x: 0,
                        opacity: 1,
                        transition: { duration: 0.3 }
                      }
                    }}
                  >
                    <Link
                      to={item.path || "#"}
                      onMouseEnter={() => setHoveredPath(item.path)}
                      onMouseLeave={() => setHoveredPath(null)}
                      onClick={() => {
                        closeSidebar();
                      }}
                      className="flex px-0"
                    >
                      {(isActive || isHighlighted) && (
                        <motion.span
                          layoutId="active-indicator"
                          className="bg-white w-[5px] rounded-r-full h-auto"
                        />
                      )}

                      <motion.div
                        className={`w-[240px] lg:w-[245px] py-3 ms-3 flex items-center ps-4 rounded-sm transition-all duration-300  ${
                          isHighlighted ? "bg-[#EAF892] text-black" : "bg-transparent text-white"
                        }`}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <item.icon
                          size={22}
                          className="flex-shrink-0"
                        />
                        <span className="ms-3 text-[15px] lg:text-[17px] truncate">{item.label}</span>
                      </motion.div>
                    </Link>
                  </motion.div>
                );
              })}
            </motion.div>
           </div>

            <div className="mt-12 lg:mt-20 px-4">
              <div
                className="cursor-pointer flex items-center gap-3 p-3 w-[240px] lg:w-[245px] rounded-lg hover:bg-[#EAF892] hover:text-black transition-colors duration-300"
                onClick={() => setIsLogOut(true)}
              >
                <LogOut
                  size={22}
                  className="flex-shrink-0"
                />
                <button className="text-[15px] lg:text-[17px] cursor-pointer truncate">
                  LogOut
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Backdrop */}
      <AnimatePresence>
        {isSidebarOpen && screenWidth < 1024 && (
          <motion.div
            onClick={closeSidebar}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/75 bg-opacity-50 lg:hidden z-20"
          />
        )}
      </AnimatePresence>

      {isLogOut && <LogoutModal isOpen={isLogOut} onClose={() => setIsLogOut(false)} />}
    </>
  );
};

export default SuperAdminSidebar;