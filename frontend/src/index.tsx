import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import ErrorPage from './Components/Pages/ErrorPage';
import { ThemeProvider } from './Components/Context/ThemeContext';
import AuthPage from './Components/Pages/Auth';
import LoginPage from './Components/Pages/Login';
import RegisterPage from './Components/Pages/Register';
import { AuthProvider } from './Components/Context/AuthContext';
import Clicker from './Components/Pages/Clicker';
import { CoinProvider } from './Components/Context/CoinContext';
import { ProtectedRoute } from './Components/Interactable_Components/ProtectedRoute';
import Shop from './Components/Pages/Shop';
import { PackInventory } from './Components/Pages/PackInventory';
import CardCollection from './Components/Pages/CardCollection';
import IndividualPack from './Components/Pages/IndividualPack';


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
            element: <LoginPage />,
          },
          {
            path: '/auth/register',
            element: <RegisterPage />,
          }
        ],
      },
      // Moved clicker page into the home page (App.tsx) for easier access 
      //{
      //   path: '/clicker',
      //   element: (
      //     <ProtectedRoute>
      //       <Clicker />
      //     </ProtectedRoute>
      //   )
      // },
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
      <CoinProvider>
        <ThemeProvider>
          <RouterProvider router={router} />
        </ThemeProvider>
      </CoinProvider>
    </AuthProvider >
  </React.StrictMode >
);


reportWebVitals();
