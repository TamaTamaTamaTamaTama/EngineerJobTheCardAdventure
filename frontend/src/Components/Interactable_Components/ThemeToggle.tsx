import { useTheme } from '../Context/ThemeContext';

export const ThemeToggle = () => {
    const { theme, toggleTheme } = useTheme();

    return (
        <button
            onClick={toggleTheme}
            className="px-4 py-2 rounded bg-gray-200 dark:bg-gray-700 text-black dark:text-white"
        >
            {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
        </button>
    );
};