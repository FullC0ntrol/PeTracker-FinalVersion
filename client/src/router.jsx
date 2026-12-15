import { createBrowserRouter } from 'react-router'

import PetProfilePage from './pages/owner/PetProfilePage'

import NotFoundPage from './pages/public/NotFoundPage'
import LandingPage from './pages/public/LandingPage'
import Placeholder from './pages/Placeholder'
import DashboardPage from './pages/owner/DashboardPage'
import LoginPage from './pages/public/LoginPage'
import CheckEmailPage from './pages/public/CheckEmailPage'
import RegisterPage from './pages/public/RegisterPage.jsx'
import SettingsPage from './pages/owner/SettingsPage.jsx'
import PetNewPage from './pages/owner/PetNewPage.jsx'
import PetEditPage from './pages/owner/PetEditPage.jsx'
import TagPage from './pages/finder/TagPage.jsx'
import ShareLocationPage from './pages/finder/ShareLocationPage.jsx'
import PetTagPage from './pages/owner/PetTagPage.jsx'

import PublicLayout from './components/layout/PublicLayout'
import RootLayout from './components/layout/RootLayout'
import FinderLayout from './components/layout/FinderLayout'
import OwnerLayout from './components/layout/OwnerLayout'
import RequireAuth from './components/layout/RequireAuth'

import DevUiRoute from './pages/DevUi.jsx'

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      {
        element: <PublicLayout />,
        children: [
          { index: true, element: <LandingPage /> },
          { path: 'login', element: <LoginPage /> },
          { path: 'login/sprawdz-poczte', element: <CheckEmailPage /> },
          { path: 'auth/verify', element: <Placeholder title="Weryfikacja logowania" /> },
          { path: '*', element: <NotFoundPage /> },
          { path: 'rejestracja', element: <RegisterPage /> },
          { path: 'dev-ui', element: <DevUiRoute /> }, // STRONA DO TESTOWANIA KOMPONENTOW UI . USUN
        ],
      },
      {
        path: 't/:tagId',
        element: <FinderLayout />,
        children: [
          { index: true, element: <TagPage /> },
          { path: 'lokalizacja', element: <ShareLocationPage /> },
        ],
      },
      {
        element: <RequireAuth />,
        children: [
          {
            element: <OwnerLayout />,
            children: [
              { path: 'panel', element: <DashboardPage /> },
              { path: 'zwierzeta/nowe', element: <PetNewPage /> },
              { path: 'zwierzeta/:id', element: <PetProfilePage /> },
              { path: 'zwierzeta/:id/edytuj', element: <PetEditPage /> },
              { path: 'zwierzeta/:id/tag', element: <PetTagPage /> },
              { path: 'ustawienia', element: <SettingsPage /> },
            ],
          },
        ],
      },
    ],
  },
])
