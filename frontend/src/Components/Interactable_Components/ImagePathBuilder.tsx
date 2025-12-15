import React from 'react';

type FitMode = 'fill' | 'cover' | 'contain';
type Props = {
    path?: string | null;
    alt?: string;
    className?: string;
    fit?: FitMode;
};

export default function PackImage({ path, alt, className, fit }: Props) {
    const backendBase = (process.env.REACT_APP_API_BASE || "http://localhost:5000").replace(/\/$/, "");
    const raw = (path ?? "").trim();
    const [src, setSrc] = React.useState<string | undefined>(undefined);

    React.useEffect(() => {
        let cancelled = false;

        const checkExists = (url: string) => new Promise<boolean>((resolve) => {
            const img = new Image();
            img.onload = () => resolve(true);
            img.onerror = () => resolve(false);
            img.src = url;
        });

        const resolveSrc = async () => {
            const placeholder = `${backendBase}/Images/CardsSplashArt/placeholder.jpg`;

            if (!raw) {
                if (!cancelled) setSrc(`${backendBase}/Images/CardPackCovers/placeholder.jpg`);
                return;
            }

            if (/^https?:\/\//i.test(raw)) {
                const ok = await checkExists(raw);
                if (!cancelled) setSrc(ok ? raw : placeholder);
                return;
            }

            const asAbsolute = raw.startsWith('/') ? `${backendBase}${raw}` : null;
            if (asAbsolute) {
                const ok = await checkExists(asAbsolute);
                if (!cancelled) setSrc(ok ? asAbsolute : placeholder);
                return;
            }

            const tryPaths = [
                `${backendBase}/Images/CardsSplashArt/${raw}.jpg`,
                `${backendBase}/Images/CardsSplashArt/${raw}.png`,
                `${backendBase}/Images/CardPackCovers/${raw}.jpg`,
                `${backendBase}/Images/CardPackCovers/${raw}.png`
            ];

            for (const p of tryPaths) {
                try {
                    const ok = await checkExists(p);
                    if (ok) {
                        if (!cancelled) setSrc(p);
                        return;
                    }
                } catch (e) {
                }
            }

            if (!cancelled) setSrc(placeholder);
        };

        void resolveSrc();

        return () => { cancelled = true; };
    }, [raw, backendBase]);

    const fitClass = fit === 'fill' ? 'object-fill' : fit === 'contain' ? 'object-contain' : 'object-cover';
    const cls = `${fitClass} ${className ?? ''}`.trim();
    return <img src={src} alt={alt ?? ""} className={cls} />;
}