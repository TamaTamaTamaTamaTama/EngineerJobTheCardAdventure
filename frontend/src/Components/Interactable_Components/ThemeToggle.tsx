import { useTheme } from '../Context/ThemeContext';

export const ThemeToggle = ({ disabled }: { disabled?: boolean } = {}) => {
    const { theme, toggleTheme } = useTheme();

    return (
        <button
            onClick={() => { if (disabled) return; toggleTheme(); }}
            className={`theme-toggle ${disabled ? 'opacity-50 pointer-events-none' : ''}`}
            disabled={disabled}
        >
            {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
        </button>
    );
};