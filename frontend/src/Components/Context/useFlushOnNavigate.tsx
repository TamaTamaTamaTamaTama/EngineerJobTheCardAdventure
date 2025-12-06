import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useStats } from './StatContext';

export function useFlushOnNavigate() {
    const location = useLocation();
    const { flushLocalOverlay } = useStats();

    useEffect(() => {
        void flushLocalOverlay(false).catch(() => { });
    }, [location.pathname]);
}
