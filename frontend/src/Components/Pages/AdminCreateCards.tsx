import React from 'react';
import CreateCardForm from '../Admin/CreateCardForm';

export default function AdminCreateCards() {
    return (
        <div className="p-8">
            <h1 className="text-2xl font-bold mb-4">Admin — Create Card</h1>
            <CreateCardForm onCreated={() => { /* could show toast or redirect */ }} />
        </div>
    );
}
