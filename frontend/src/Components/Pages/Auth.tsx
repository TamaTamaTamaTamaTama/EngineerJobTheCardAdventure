import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';

export default function AuthPage() {
    return (
        <div className="flex flex-col gap-4 p-4 border-2">
            <Outlet />
        </div>
    )
}