import React, { useState, useEffect, useMemo, useRef } from "react";
import ReactDOM from "react-dom";
import { keywordServiceInstance } from "../../Services/keywordService";
import { Keyword } from "../Types/keyword.types";

type TooltipItem = { text: string; rect: DOMRect } | null;

type DescriptionParserProps = {
    text?: string | null;
    className?: string;
    isLarge?: boolean;
    keywords?: Keyword[];
};

const escapeForRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function DescriptionParser({ text, className, isLarge, keywords: propKeywords }: DescriptionParserProps) {
    const t = text || '';

    const [fetchedKeywords, setFetchedKeywords] = useState<Keyword[] | null>(null);
    const [tooltipItem, setTooltipItem] = useState<TooltipItem>(null);
    const hoverRef = useRef<{ el: HTMLElement | null } | null>(null);

    const keywords = propKeywords ?? fetchedKeywords;

    useEffect(() => {
        if (propKeywords) return;
        let mounted = true;
        const load = async () => {
            try {
                const res = await keywordServiceInstance.fetchKeywords();
                if (mounted) setFetchedKeywords(res);
            } catch (err) {
                console.error(err);
            }
        };
        void load();
        return () => { mounted = false; };
    }, [propKeywords]);

    const keywordMap = useMemo(() => {
        if (!keywords) return new Map<string, Keyword>();
        return new Map(keywords.map(kw => [kw.name.toLowerCase(), kw]));
    }, [keywords]);

    const segments = useMemo(() => {
        if (!t || !keywords) return [] as Array<string | { keyword: string, index: number }>;

        const keys = keywords
            .map(k => k.name)
            .sort((a, b) => b.length - a.length)
            .map(escapeForRegex);

        if (keys.length === 0) return [t];

        const patternParts = keys.map(k => `${k}(?:\\(\\d+\\))?`);
        const pattern = new RegExp(patternParts.join('|'), 'g');

        const out: Array<string | { keyword: string, index: number }> = [];
        let lastIndex = 0;
        let m: RegExpExecArray | null;

        while ((m = pattern.exec(t)) !== null) {
            const idx = m.index;
            if (idx > lastIndex) out.push(t.substring(lastIndex, idx));
            out.push({ keyword: m[0], index: idx });
            lastIndex = pattern.lastIndex;
        }
        if (lastIndex < t.length) out.push(t.substring(lastIndex));
        return out;

    }, [t, keywords]);

    const showTooltip = (el: HTMLElement, content: string) => {
        const rect = el.getBoundingClientRect();
        hoverRef.current = { el };
        setTooltipItem({ text: content, rect });
    };

    const hideTooltip = () => {
        hoverRef.current = null;
        setTooltipItem(null);
    };

    useEffect(() => {
        const onScroll = () => {
            if (!hoverRef.current || !tooltipItem || !hoverRef.current.el) return;

            const rect = hoverRef.current.el.getBoundingClientRect();
            setTooltipItem({ text: tooltipItem.text, rect });
        };

        window.addEventListener('scroll', onScroll, true);
        window.addEventListener('resize', onScroll);
        return () => {
            window.removeEventListener('scroll', onScroll, true);
            window.removeEventListener('resize', onScroll);
        };
    }, [tooltipItem]);

    const TooltipPortal = ({ item }: { item: TooltipItem }) => {
        if (!item) return null;

        const left = item.rect.left + item.rect.width / 2;
        const top = window.scrollY + item.rect.top;

        const style: React.CSSProperties = {
            position: 'absolute',
            left: left,
            top: top,
            transform: 'translate(-50%, -110%)',
            zIndex: 9999,
            maxWidth: 480
        };

        const node = (
            <div style={style}>
                <div className="w-full p-3 rounded shadow-2xl bg-gray-900 text-gray-100 text-sm md:text-base" style={{ maxWidth: 480 }}>
                    {item.text}
                </div>
            </div>
        );
        return ReactDOM.createPortal(node, document.body);
    };


    const generateTooltipText = (keywordData: Keyword, valueMatch: RegExpMatchArray | null): string => {
        let description = keywordData.description;

        const value = valueMatch ? valueMatch[1] : null;

        if (value) {
            const nameLower = keywordData.name.toLowerCase();

            const dynamicPlaceholder = /a specified amount of times/g;
            const dynamicPlaceholder2 = /a specified amount of/g;
            if (nameLower === 'calling' || nameLower === 'mark' || nameLower === 'call') {
                if (value === '1') {
                    return description.replace(dynamicPlaceholder, '1 time');
                } else {
                    return description.replace(dynamicPlaceholder, `${value} times`);
                }
            }
            else {
                if (nameLower === 'pull') {
                    return description.replace(dynamicPlaceholder2, `${value}`);
                }
            }
        }

        return description;
    };


    if (!t || !keywords) return <div>{t}</div>;

    return (
        <div className={className}>
            <span style={{ fontSize: isLarge ? 18 : 'inherit', lineHeight: 'inherit' }}>
                {segments.map((s, idx) => {
                    if (typeof s === 'string') {
                        return <span key={idx}>{s}</span>;
                    }

                    const kwWithNum = s.keyword;
                    const kwIndex = s.index;


                    const valueMatch = kwWithNum.match(/\((\d+)\)/);
                    const baseKey = kwWithNum.replace(/\(\d+\)/, '').trim();
                    const lowerBaseKey = baseKey.toLowerCase();

                    const keywordData = keywordMap.get(lowerBaseKey);

                    if (!keywordData) return <span key={idx}>{kwWithNum}</span>;


                    const tooltipText = generateTooltipText(keywordData, valueMatch);

                    const needsNewline = keywordData.isNewline;

                    const descTrimStart = t.trimStart();
                    const isFirstWordLiteral = descTrimStart.toLowerCase().startsWith(baseKey.toLowerCase());

                    return (
                        <React.Fragment key={idx}>
                            {needsNewline && !isFirstWordLiteral && <br />}

                            <span className="inline-block relative">
                                <span
                                    className={`font-semibold cursor-help ${isLarge ? 'text-lg' : ''}`}
                                    onMouseEnter={e => showTooltip(e.currentTarget as HTMLElement, tooltipText)}
                                    onMouseLeave={hideTooltip}
                                    onFocus={e => showTooltip(e.currentTarget as HTMLElement, tooltipText)}
                                    onBlur={hideTooltip}
                                    tabIndex={0}
                                >
                                    {kwWithNum}
                                </span>
                            </span>
                        </React.Fragment>
                    );
                })}
            </span>
            <TooltipPortal item={tooltipItem} />
        </div>
    );
}