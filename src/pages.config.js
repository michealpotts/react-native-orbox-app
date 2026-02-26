/**
 * pages.config.js - Page routing configuration
 * 
 * This file is AUTO-GENERATED. Do not add imports or modify PAGES manually.
 * Pages are auto-registered when you create files in the ./pages/ folder.
 * 
 * THE ONLY EDITABLE VALUE: mainPage
 * This controls which page is the landing page (shown when users visit the app).
 * 
 * Example file structure:
 * 
 *   import HomePage from './pages/HomePage';
 *   import Dashboard from './pages/Dashboard';
 *   import Settings from './pages/Settings';
 *   
 *   export const PAGES = {
 *       "HomePage": HomePage,
 *       "Dashboard": Dashboard,
 *       "Settings": Settings,
 *   }
 *   
 *   export const pagesConfig = {
 *       mainPage: "HomePage",
 *       Pages: PAGES,
 *   };
 * 
 * Example with Layout (wraps all pages):
 *
 *   import Home from './pages/Home';
 *   import Settings from './pages/Settings';
 *   import __Layout from './Layout.jsx';
 *
 *   export const PAGES = {
 *       "Home": Home,
 *       "Settings": Settings,
 *   }
 *
 *   export const pagesConfig = {
 *       mainPage: "Home",
 *       Pages: PAGES,
 *       Layout: __Layout,
 *   };
 *
 * To change the main page from HomePage to Dashboard, use find_replace:
 *   Old: mainPage: "HomePage",
 *   New: mainPage: "Dashboard",
 *
 * The mainPage value must match a key in the PAGES object exactly.
 */
import AdminBookings from './pages/AdminBookings';
import AdminBoxes from './pages/AdminBoxes';
import AdminDashboard from './pages/AdminDashboard';
import AdminFinancial from './pages/AdminFinancial';
import AdminUsers from './pages/AdminUsers';
import BookBox from './pages/BookBox';
import BookingConfirmed from './pages/BookingConfirmed';
import BoxSession from './pages/BoxSession';
import ExploreMap from './pages/ExploreMap';
import History from './pages/History';
import Home from './pages/Home';
import MyBookings from './pages/MyBookings';
import Support from './pages/Support';
import Personais from './pages/Personais';
import PersonalProfile from './pages/PersonalProfile';
import PersonalRegister from './pages/PersonalRegister';
import PersonalDashboard from './pages/PersonalDashboard';
import AdminPersonais from './pages/AdminPersonais';
import __Layout from './Layout.jsx';


export const PAGES = {
    "AdminBookings": AdminBookings,
    "AdminBoxes": AdminBoxes,
    "AdminDashboard": AdminDashboard,
    "AdminFinancial": AdminFinancial,
    "AdminUsers": AdminUsers,
    "BookBox": BookBox,
    "BookingConfirmed": BookingConfirmed,
    "BoxSession": BoxSession,
    "ExploreMap": ExploreMap,
    "History": History,
    "Home": Home,
    "MyBookings": MyBookings,
    "Support": Support,
    "Personais": Personais,
    "PersonalProfile": PersonalProfile,
    "PersonalRegister": PersonalRegister,
    "PersonalDashboard": PersonalDashboard,
    "AdminPersonais": AdminPersonais,
}

export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
    Layout: __Layout,
};