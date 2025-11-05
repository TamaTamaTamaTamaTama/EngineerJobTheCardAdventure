type Props = {
    path?: string | null;
    alt?: string;
    className?: string;
};

export default function PackImage({ path, alt, className }: Props) {
    const backendBase = (process.env.REACT_APP_API_BASE || "http://localhost:5000").replace(/\/$/, "");
    const raw = (path ?? "").trim();
    let src = "";

    if (!raw) {
        src = `${backendBase}/Images/CardPackCovers/placeholder.jpg`;
    } else if (/^https?:\/\//i.test(raw)) {
        src = raw;
    } else if (raw.startsWith("/")) {
        src = `${backendBase}${raw}`;
    } else {
        src = `${backendBase}/Images/CardPackCovers/${raw}`;
    }

    return <img src={src} alt={alt ?? ""} className={className} />;
}