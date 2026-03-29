import React from 'react'
import { Outlet } from 'react-router-dom'
import SuperAdminSidebar from '../GlobalComponents/SuperAdminSidebar/SuperAdminSidebar'
import ScrollToTop from '../GlobalComponents/ScrollToTop/ScrollToTop'

const AdminLayout = () => {
    return (
        <div className='min-h-screen bg-[#f7fadc]'>
            <SuperAdminSidebar />
            <main className='transition-all duration-300'>
                <Outlet />
            </main>
            <ScrollToTop />
        </div>
    )
}

export default AdminLayout