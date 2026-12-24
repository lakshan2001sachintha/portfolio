import { createRoot } from 'react-dom/client';
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import './admin.css';
import Entrance from './Entrance';
import Shell from './Shell';
import Overview from './pages/Overview';
import { AboutPage, ContactPage, SettingsPage, SkillsPage } from './pages/Documents';
import List from './pages/List';
import Media from './pages/Media';
import Preview from './pages/Preview';
import Activity from './pages/Activity';

const router = createBrowserRouter([
  { path: '/admin', element: <Entrance arriving /> },
  { path: '/admin/login', element: <Entrance /> },
  {
    path: '/admin/dashboard', element: <Shell />, children: [
      { index: true, element: <Overview /> },
      { path: 'about', element: <AboutPage /> },
      { path: 'skills', element: <SkillsPage /> },
      { path: 'projects', element: <List key="project" kind="project" /> },
      { path: 'experience', element: <List key="experience" kind="experience" /> },
      { path: 'certifications', element: <List key="certification" kind="certification" /> },
      { path: 'education', element: <List key="education" kind="education" /> },
      { path: 'media', element: <Media /> },
      { path: 'contact', element: <ContactPage /> },
      { path: 'settings', element: <SettingsPage /> },
      { path: 'activity', element: <Activity /> },
      { path: 'preview', element: <Preview /> },
      { path: '*', element: <Navigate to="/admin/dashboard" replace /> },
    ],
  },
  { path: '*', element: <Navigate to="/admin" replace /> },
]);
createRoot(document.getElementById('root')).render(<MotionConfig reducedMotion="user"><RouterProvider router={router} /></MotionConfig>);
