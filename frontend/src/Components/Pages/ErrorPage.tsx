import { Link } from 'react-router-dom';

export default function ErrorPage() {
    return (
        <div className="flex flex-col gap-2">
            <h1>You seem lost, traveller</h1>
            <Link to="/">Home from Link</Link>
        </div>
    )
};