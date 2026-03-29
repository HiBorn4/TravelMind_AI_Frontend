import React from 'react'
import { Outlet } from 'react-router-dom'
import ScrollToTop from '../GlobalComponents/ScrollToTop/ScrollToTop'
import CityAdminSidebar from '../GlobalComponents/CityAdminSidebar/CityAdminSidebar'

const CityAdminLayout = () => {
    return (
        <div className='min-h-screen bg-[#f7fadc]'>
            <CityAdminSidebar />
            <main className='transition-all duration-300'>
                <Outlet />
            </main>
            <ScrollToTop />
        </div>
    )
}

export default CityAdminLayout