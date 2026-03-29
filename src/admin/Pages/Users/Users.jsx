import React, { useState, useRef, useEffect } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { motion } from "framer-motion";
import deleteicon from "./assets/DeleteIcon.png"
import Blockicon from "./assets/BlockIcon.png"
import search from "./assets/search.png";
import View from "./assets/view.png"
import ActiveImg from "./assets/ActiveImg.png";
import BlockUserModal from "../../Modals/UsersModals/BlockUserModal";
import UnBlockUserModal from "../../Modals/UsersModals/UnBlockUserModal";
import DeleteUserModal from "../../Modals/UsersModals/DeleteUserModal";
import UserDetailModal from "../../Modals/UsersModals/UserDetailModal";
import { getUsers } from "../../../API/sAdminService";


const timeRanges = ["Active Users", "Blocked Users", "All Users"];

function Users() {
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [selectedRange, setSelectedRange] = useState("All Users");

    const [detailUsersModal, setDetailUsersModal] = useState(false);
    const [deleteUsersModal, setDeleteUsersModal] = useState(false);
    const [blockUsersModal, setBlockUsersModal] = useState(false);
    const [unBlockUsersModal, setUnBlockUsersModal] = useState(false);

    const [selectedUserIndex, setSelectedUserIndex] = useState(null);

    const dropdownRef = useRef(null);

    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const getUsersData = async () => {
        try {
            setLoading(true);
            const response = await getUsers();
            if (response.data.success) {
                setUsers(response.data.data.users);
            } else {
                setError('Failed to fetch users');
            }
        } catch (error) {
            console.error('Error fetching users:', error);
            setError('Failed to fetch users');
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        getUsersData();
    }, []);


    const handleSelect = (range) => {
        setSelectedRange(range);
        setDropdownOpen(false);
    };

    const openModal = () => setDetailUsersModal(true);
    const closeModal = () => setDetailUsersModal(false);
    const openDeleteModal = () => setDeleteUsersModal(true);
    const closeDeleteModal = () => setDeleteUsersModal(false);
    const openDetailModal = () => setDetailUsersModal(true);
    const closeDetailModal = () => setDetailUsersModal(false);

    const openBlockModal = (index) => {
        setSelectedUserIndex(index);
        setBlockUsersModal(true);
    };
    const closeBlockModal = () => setBlockUsersModal(false);

    const openUnBlockModal = (index) => {
        setSelectedUserIndex(index);
        setUnBlockUsersModal(true);
    };
    const closeUnBlockModal = () => setUnBlockUsersModal(false);

    const handleBlockUser = () => {
        const updatedUsers = [...users];
        updatedUsers[selectedUserIndex].status = "Blocked";
        setUsers(updatedUsers);
        closeBlockModal();
    };

    const handleUnblockUser = () => {
        const updatedUsers = [...users];
        updatedUsers[selectedUserIndex].status = "Active";
        setUsers(updatedUsers);
        closeUnBlockModal();
    };

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setDropdownOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const filteredData = users.filter((user) => {
        if (selectedRange === "All Users") return true;
        return user.status === selectedRange.replace(" Users", "");
    });

    const downloadCSV = () => {
        const csvHeaders = ['Sr No', 'First Name', 'Last Name', 'Email', 'Country', 'City', 'Verified', 'Last Login'];
        const csvData = filteredData.map((user, index) => [
            index + 1,
            user.firstName,
            user.lastName,
            user.email,
            user.country,
            user.city,
            user.isVerified ? 'Yes' : 'No',
            user.lastLogin || 'Never'
        ]);

        const csvContent = [csvHeaders, ...csvData]
            .map(row => row.map(field => `"${field}"`).join(','))
            .join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `users_${selectedRange.toLowerCase().replace(' ', '_')}_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    if (loading) {
        return (
            <div className="bg-transparent lg:ml-[287px] min-h-screen">
                <div className="md:px-6 md:py-4 p-4">
                    {/* Header Controls Skeleton */}
                    <div className="w-full flex flex-col lg:flex-row gap-3 justify-between items-center">
                        {/* Search Skeleton */}
                        <div className="w-full lg:w-[50%]">
                            <div className="bg-white h-[50px] w-full rounded-lg animate-pulse"></div>
                        </div>

                        <div className="flex flex-col md:flex-row gap-3 w-full lg:w-[50%]">
                            {/* Button Skeleton */}
                            <div className="w-full md:w-auto h-[50px] bg-gray-200 rounded-lg animate-pulse flex-1"></div>
                        </div>
                    </div>

                    {/* Table Skeleton */}
                    <div className="mt-4 w-full overflow-x-auto">
                        <div className="w-full min-w-[1100px]">
                            {/* Table Header Skeleton */}
                            <div className="flex gap-0 mb-2">
                                <div className="w-[7%] h-12 bg-gray-200 rounded-tl-[9px] border border-[#E6E6E8] animate-pulse"></div>
                                <div className="w-[20%] h-12 bg-gray-200 border-t border-b border-r border-[#E6E6E8] animate-pulse"></div>
                                <div className="w-[18%] h-12 bg-gray-200 border-t border-b border-r border-[#E6E6E8] animate-pulse"></div>
                                <div className="w-[24%] h-12 bg-gray-200 border-t border-b border-r border-[#E6E6E8] animate-pulse"></div>
                                <div className="w-[13%] h-12 bg-gray-200 border-t border-b border-r border-[#E6E6E8] animate-pulse"></div>
                                <div className="w-[15%] h-12 bg-gray-200 border-t border-b border-r border-[#E6E6E8] animate-pulse"></div>
                                <div className="w-[16%] h-12 bg-gray-200 rounded-tr-[9px] border-t border-b border-r border-[#E6E6E8] animate-pulse"></div>
                            </div>

                            {/* Table Body Skeleton - 8 rows */}
                            {[...Array(8)].map((_, rowIndex) => (
                                <div key={rowIndex} className="flex gap-0 mb-0">
                                    {/* Sr no */}
                                    <div className="w-[7%] h-16 border border-[#E6E6E8] flex items-center justify-center">
                                        <div className="h-4 w-8 bg-gray-200 rounded animate-pulse"></div>
                                    </div>
                                    {/* User */}
                                    <div className="w-[20%] h-16 border-t border-b border-r border-[#E6E6E8] flex items-center px-4">
                                        <div className="flex items-center gap-2 w-full">
                                            <div className="h-10 w-10 bg-gray-200 rounded-full animate-pulse"></div>
                                            <div className="h-4 w-24 bg-gray-200 rounded animate-pulse"></div>
                                        </div>
                                    </div>
                                    {/* Email */}
                                    <div className="w-[18%] h-16 border-t border-b border-r border-[#E6E6E8] flex items-center justify-center">
                                        <div className="h-4 w-32 bg-gray-200 rounded animate-pulse"></div>
                                    </div>
                                    {/* City */}
                                    <div className="w-[24%] h-16 border-t border-b border-r border-[#E6E6E8] flex items-center justify-center">
                                        <div className="h-4 w-28 bg-gray-200 rounded animate-pulse"></div>
                                    </div>
                                    {/* Verified */}
                                    <div className="w-[13%] h-16 border-t border-b border-r border-[#E6E6E8] flex items-center justify-center">
                                        <div className="h-8 w-24 bg-gray-200 rounded-full animate-pulse"></div>
                                    </div>
                                    {/* Last Login */}
                                    <div className="w-[15%] h-16 border-t border-b border-r border-[#E6E6E8] flex items-center justify-center">
                                        <div className="h-4 w-20 bg-gray-200 rounded animate-pulse"></div>
                                    </div>
                                    {/* Action */}
                                    <div className="w-[16%] h-16 border-t border-b border-r border-[#E6E6E8] flex items-center justify-center">
                                        <div className="h-10 w-10 bg-gray-200 rounded animate-pulse"></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-[#F4F8FC] lg:ml-[287px] min-h-screen flex items-center justify-center">
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                    <p>{error}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-transparent lg:ml-[287px] min-h-screen">

            <BlockUserModal
                isOpen={blockUsersModal}
                onClose={closeBlockModal}
                onConfirm={handleBlockUser}
            />
            <UnBlockUserModal
                isOpen={unBlockUsersModal}
                onClose={closeUnBlockModal}
                onConfirm={handleUnblockUser}
            />

            <DeleteUserModal isOpen={deleteUsersModal} onClose={closeDeleteModal} />
            <UserDetailModal
                isOpen={detailUsersModal}
                onClose={closeDetailModal}
                user={selectedUserIndex !== null ? filteredData[selectedUserIndex] : null}
            />


            <div className="md:px-6 md:py-4 p-4">

                {/* Header Controls */}
                <div className="w-full flex flex-col lg:flex-row gap-3 justify-between items-center">
                    {/* Search (Left, 50%) */}
                    <div className="w-full lg:w-[50%]">
                        <div className="relative">
                            <input
                                type="text"
                                className="bg-white text-black border outline-none border-[#E6E6E8] h-[50px] w-full rounded-lg pl-3 pr-11"
                                placeholder="Search"
                            />
                            {/* Search Icon inside input */}
                            <img
                                src={search}
                                alt="Search Icon"
                                className="absolute right-3 top-1/2 transform -translate-y-1/2 w-[18px] opacity-70"
                            />
                        </div>
                    </div>

                    <div className="flex flex-col md:flex-row gap-3 w-full lg:w-[50%]">
                        {/* CSV Download Button */}
                        <button
                            onClick={downloadCSV}
                            className="w-full md:w-auto px-4 py-3 bg-[#EAF892] text-black rounded-lg font-medium transition-colors duration-200 flex items-center justify-center gap-2"
                        >
                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                            </svg>
                            Download CSV
                        </button>

                        {/* Dropdown (Right) */}
                        {/* <div ref={dropdownRef} className="relative w-full md:w-auto md:min-w-[200px]">
                            <button
                                onClick={() => setDropdownOpen(!dropdownOpen)}
                                className="w-full flex justify-between items-center cursor-pointer px-4 py-3 border border-[#E4E4E4] bg-white rounded-lg  font-medium text-[#311820]"
                            >
                                {selectedRange}
                                {dropdownOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                            </button>

                            {dropdownOpen && (
                                <motion.div
                                    initial={{ opacity: 0, y: -5 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.3 }}
                                    className="absolute z-10 mt-1 w-full bg-white border border-gray-200 rounded-[14px] shadow-lg"
                                >
                                    {timeRanges.map((range) => (
                                        <div
                                            key={range}
                                            onClick={() => handleSelect(range)}
                                            className={`px-4 py-3  cursor-pointer hover:bg-gray-100 ${range === selectedRange ? "bg-gray-100 font-medium" : ""
                                                }`}
                                        >
                                            {range}
                                        </div>
                                    ))}
                                </motion.div>
                            )}
                        </div> */}
                    </div>
                </div>


                {/* Table */}
                <div className="mt-4 w-full overflow-x-auto scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-gray-200 hover:scrollbar-thumb-gray-500" style={{ scrollbarWidth: 'thin' }}>
                    <motion.table
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.5 }}
                        className="w-full min-w-[1100px] text-center border-collapse"
                    >
                        <thead className="text-[16px]">
                            <tr className="text-[#8b8e9c] ">
                                <th className="px-0 w-[7%]">
                                    <p className="py-3 mb-2 bg-[#EFF1F3] text-[#78797A] text-[16px] px-4 font-[500] border border-b border-t-1 rounded-tl-[9px] border-r border-l-1 border-[#E6E6E8]">
                                        Sr no
                                    </p>
                                </th>
                                <th className="px-0 w-[20%]">
                                    <p className="py-3 mb-2 bg-[#EFF1F3] text-[#78797A] text-[16px]  px-4 font-[500] border border-b border-t-1 border-r border-l-0 border-[#E6E6E8]">
                                        User
                                    </p>
                                </th>
                                <th className="px-0 w-[18%px]">
                                    <p className="py-3 mb-2 bg-[#EFF1F3] text-[#78797A] text-[16px] font-[500] border border-b border-t-1 border-r border-l-0 border-[#E6E6E8]">
                                        Email
                                    </p>
                                </th>
                                <th className="px-0 w-[24%px]">
                                    <p className="py-3 mb-2 bg-[#EFF1F3] text-[#78797A] text-[16px] font-[500] border border-b border-t-1 border-r border-l-0 border-[#E6E6E8]">
                                        City
                                    </p>
                                </th>

                                <th className="px-0 w-[13%]">
                                    <p className="py-3 mb-2 bg-[#EFF1F3] text-[#78797A] text-[16px] font-[500] border border-b border-t-1 border-r border-l-0 border-[#E6E6E8]">
                                        Verified
                                    </p>
                                </th>
                                <th className="px-0 w-[15%]">
                                    <p className="py-3 mb-2 bg-[#EFF1F3] text-[#78797A] text-[16px] font-[500] border border-b border-t-1 border-r border-l-0 border-[#E6E6E8]">
                                        Last Login
                                    </p>
                                </th>
                                <th className="px-0 w-[16%]">
                                    <p className="py-3 mb-2 bg-[#EFF1F3] text-[#78797A] text-[16px] font-[500] border border-b border-t-1 border-r rounded-tr-[9px] border-l-0 border-[#E6E6E8]">
                                        Action
                                    </p>
                                </th>
                            </tr>
                        </thead>

                        <motion.tbody
                            initial={{ opacity: 0, y: 40 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 1 }}
                            className="text-[16px] font-medium"
                        >
                            {filteredData.map((user, index) => (
                                <tr key={index}>
                                    {/* Sr no */}
                                    <td className="px-4 py-4 border border-[#E6E6E8]">
                                        {index + 1}
                                    </td>

                                    {/* User */}
                                    <td className="px-4 py-4 border border-[#E6E6E8]">
                                        <div className="flex items-center gap-2">
                                            {user.profileImage ? (
                                                <img
                                                    src={user.profileImage}
                                                    className="h-10 w-10 object-cover rounded-full"
                                                    alt="user"
                                                />
                                            ) : (
                                                <div className="h-10 w-10 bg-gray-300 rounded-full flex items-center justify-center text-white font-semibold">
                                                    {user.firstName?.[0]}{user.lastName?.[0]}
                                                </div>
                                            )}
                                            <span>{user.firstName} {user.lastName}</span>
                                        </div>
                                    </td>

                                    {/* Email */}
                                    <td className="px-4 py-4 border border-[#E6E6E8]">
                                        {user.email}
                                    </td>
                                    <td className="px-4 py-4 border border-[#E6E6E8]">
                                        {user.city}, {user.country}
                                    </td>

                                    {/* Verified */}
                                    <td className="px-4 py-4 border border-[#E6E6E8]">
                                        <button
                                            className={`w-[100px] py-2 rounded-full text-sm ${user.isVerified
                                                ? "bg-[#34C75924] text-[#34A853]"
                                                : "bg-[#FAE3E3] text-[#E93F33]"
                                                }`}
                                        >
                                            {user.isVerified ? 'Verified' : 'Not Verified'}
                                        </button>
                                    </td>

                                    {/* Last Login */}
                                    <td className="px-4 py-4 border border-[#E6E6E8]">
                                        {user.lastLogin
                                            ? new Date(user.lastLogin).toLocaleString("en-US", {
                                                                dateStyle: "medium",
                                                                timeStyle: "short"
                                                            })
                                            : "Never"
                                        }
                                    </td>

                                    {/* Action */}
                                    <td className="px-4 py-4 border border-[#E6E6E8]">
                                        <div className="flex justify-center gap-1">
                                            {/* <img
                                                onClick={() =>
                                                    user.status === "Active"
                                                        ? openBlockModal(index)
                                                        : openUnBlockModal(index)
                                                }
                                                src={user.status === "Active" ? ActiveImg : Blockicon}
                                                className="w-10 cursor-pointer"
                                                alt={user.status === "Active" ? "Block" : "Unblock"}
                                                title={user.status === "Active" ? "Block User" : "Unblock User"}
                                            />
                                            <img
                                                onClick={openDeleteModal}
                                                src={deleteicon}
                                                className="w-10 cursor-pointer"
                                                alt="Delete"
                                            /> */}
                                            <img
                                                onClick={() => {
                                                    setSelectedUserIndex(index);
                                                    openDetailModal();
                                                }}
                                                src={View}
                                                className="w-10 cursor-pointer"
                                                alt="detail"
                                            />
                                        </div>
                                    </td>
                                </tr>
                            ))}

                        </motion.tbody>
                    </motion.table>
                </div>
            </div>
        </div>
    );
}

export default Users;


