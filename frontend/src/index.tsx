import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import ErrorPage from './Components/Pages/ErrorPage';
import { ThemeProvider } from './Components/Context/ThemeContext';
import { StatProvider } from './Components/Context/StatContext';
import AuthPage from './Components/Pages/Auth';
import LoginPage from './Components/Pages/Login';
import RegisterPage from './Components/Pages/Register';
import { AuthProvider } from './Components/Context/AuthContext';
import { AdminRoute, LoginRelatedRoute, ProtectedRoute } from './Components/Interactable_Components/SecurityRoutes';
import Shop from './Components/Pages/Shop';
import { PackInventory } from './Components/Pages/PackInventory';
import CardCollection from './Components/Pages/CardCollection';
import IndividualPack from './Components/Pages/IndividualPack';
import Clicker from './Components/Pages/Clicker';
import AdminPanel from './Components/Pages/AdminPanel';
import AdminCards from './Components/Pages/AdminCards';
import AdminCreateCards from './Components/Pages/AdminCreateCards';
import AdminPacks from './Components/Pages/AdminPacks';
import AdminUpgrades from './Components/Pages/AdminUpgrades';


const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    errorElement: <ErrorPage />,
    children: [
      {
        path: '/auth',
        element: <AuthPage />,
        children: [
          {
            path: '/auth/login',
            element: (
              <LoginRelatedRoute>
                <LoginPage />
              </LoginRelatedRoute>
            ),
          },
          {
            path: '/auth/register',
            element: (
              <LoginRelatedRoute>
                <RegisterPage />
              </LoginRelatedRoute>
            ),
          }
        ],
      },
      {
        path: '/shop',
        element: (
          <ProtectedRoute>
            <Shop />
          </ProtectedRoute>
        )
      },
      {
        path: '/pack-inventory',
        element: (
          <ProtectedRoute>
            <PackInventory />
          </ProtectedRoute>
        ),
      }
      ,
      {
        path: '/shop/:Name',
        element: (
          <ProtectedRoute>
            <IndividualPack />
          </ProtectedRoute>
        )
      },
      {
        path: '/card-collection',
        element: (
          <ProtectedRoute>
            <CardCollection />
          </ProtectedRoute>
        )
      },
      {
        path: '/clicker',
        element: (
          <ProtectedRoute>
            <Clicker />
          </ProtectedRoute>
        )
      },
      {
        path: '/admin',
        element: (
          <AdminRoute>
            <AdminPanel />
          </AdminRoute>
        )
      },
      {
        path: '/admin/cards',
        element: (
          <AdminRoute>
            <AdminCards />
          </AdminRoute>
        )
      }
      ,
      {
        path: '/admin/packs',
        element: (
          <AdminRoute>
            <AdminPacks />
          </AdminRoute>
        )
      }
      ,
      {
        path: '/admin/upgrades',
        element: (
          <AdminRoute>
            <AdminUpgrades />
          </AdminRoute>
        )
      }
      ,
      {
        path: '/admin/create-card',
        element: (
          <AdminRoute>
            <AdminCreateCards />
          </AdminRoute>
        )
      }

    ]

  }


]);

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);
root.render(
  <React.StrictMode>
    <AuthProvider>
      <ThemeProvider>
        <StatProvider>
          <RouterProvider router={router} />
        </StatProvider>
      </ThemeProvider>
    </AuthProvider >
  </React.StrictMode >
);


reportWebVitals();
