import React, { useMemo, useState, useRef, useEffect } from 'react'
import ReactDOM from 'react-dom'

type Props = {
    text?: string | null
    className?: string
    isLarge?: boolean
}

const KEY_EXPLANATIONS: Record<string, string> = {
    Battlecry: 'Battlecry is an effect that triggers when the minion enters play.',
    Aura: 'Aura is an effect that continuously applies while the card is in play. Stops applying when the card leaves play.',
    Consume: 'Consume is an effect that triggers when a friendly or an enemy minion dies',
    'Start of Turn': 'Start of Turn is an effect that triggers at the start of your turn.',
    'Start of turn': 'Start of Turn is an effect that triggers at the start of your turn.',
    'End of turn': 'End of Turn is an effect that triggers at the end of your turn.',
    'End of Turn': 'End of Turn is an effect that triggers at the end of your turn.',
    Deathrattle: 'Deathrattle is an effect that triggers when the minion dies.',
    Taunt: 'Taunt is an effect that forces enemy minions to attack this minion first.',
    Strike: 'Strike is an effect that triggers when this minion attacks.',
    Mark: 'Mark is an effect that marks a minion for a specified amount of turns',
    Stalwart: 'Stalwart means this minion is resistant to any "instakill" effects. It only leaves play when its health reaches zero through damage.',
    Call: 'Call is an effect that calls upon a random Calling minion in your hand a specified amount of times',
    Calling: 'Calling is an effect that prevents this minion from being played or pulled until it has been called at least this many times, if not played can be called upon more times.',
    Pull: 'Pull is an effect that summons one enemy minion out of your opponents\' hand onto the enemy board and deals a specified amount of damage.',
    'Start of Game': 'Start of Game is an effect that triggers at the start of the game, before the first turn.'
}

const escapeForRegex = (s: string) => s.replace(/[.*+?^${}()|[\\]\\]/g, '\\$&')

export default function DescriptionParser({ text, className, isLarge }: Props) {
    const t = text || ''

    const segments = useMemo(() => {
        if (!t) return [] as Array<string | { keyword: string, index: number }>

        const keys = Object.keys(KEY_EXPLANATIONS).sort((a, b) => b.length - a.length).map(k => escapeForRegex(k))
        if (keys.length === 0) return [t]

        const patternParts = keys.map(k => `${k}(?:\\(\\d+\\))?`)
        const pattern = new RegExp(patternParts.join('|'), 'g')

        const out: Array<string | { keyword: string, index: number }> = []
        let lastIndex = 0
        let m: RegExpExecArray | null
        while ((m = pattern.exec(t)) !== null) {
            const idx = m.index
            if (idx > lastIndex) out.push(t.substring(lastIndex, idx))
            out.push({ keyword: m[0], index: idx })
            lastIndex = pattern.lastIndex
        }
        if (lastIndex < t.length) out.push(t.substring(lastIndex))
        return out
    }, [t])


    const [tooltipItem, setTooltipItem] = useState<{ text: string; rect: DOMRect } | null>(null)
    const hoverRef = useRef<{ el: HTMLElement | null } | null>(null)

    useEffect(() => {
        const onScroll = () => {
            if (!hoverRef.current || !tooltipItem) return
            const el = hoverRef.current.el
            if (!el) return
            const rect = el.getBoundingClientRect()
            setTooltipItem({ text: tooltipItem.text, rect })
        }
        window.addEventListener('scroll', onScroll, true)
        window.addEventListener('resize', onScroll)
        return () => {
            window.removeEventListener('scroll', onScroll, true)
            window.removeEventListener('resize', onScroll)
        }
    }, [tooltipItem])

    const NO_NEWLINE_KEYS = new Set(['Pull', 'Call', 'Mark'])

    const showTooltip = (el: HTMLElement, content: string) => {
        const rect = el.getBoundingClientRect()
        hoverRef.current = { el }
        setTooltipItem({ text: content, rect })
    }

    const hideTooltip = () => {
        hoverRef.current = null
        setTooltipItem(null)
    }

    const TooltipPortal = ({ item }: { item: { text: string; rect: DOMRect } | null }) => {
        if (!item) return null
        const left = item.rect.left + item.rect.width / 2
        const top = window.scrollY + item.rect.top
        const style: React.CSSProperties = {
            position: 'absolute',
            left: left,
            top: top,
            transform: 'translate(-50%, -110%)',
            zIndex: 9999,
            maxWidth: 480
        }
        const node = (
            <div style={style}>
                <div className="w-full p-3 rounded shadow-2xl bg-gray-900 text-gray-100 text-sm md:text-base" style={{ maxWidth: 480 }}>
                    {item.text}
                </div>
            </div>
        )
        return ReactDOM.createPortal(node, document.body)
    }

    if (!t) return null

    return (
        <div className={className}>
            <span style={{ fontSize: 'inherit', lineHeight: 'inherit' }}>
                {segments.map((s, idx) => {
                    if (typeof s === 'string') return <span key={idx}>{s}</span>
                    const kw = s.keyword
                    const kwIndex = s.index
                    const numMatch = kw.match(/\((\d+)\)/)
                    const baseKey = kw.replace(/\(\d+\)/, '').trim()
                    let tooltipText = KEY_EXPLANATIONS[baseKey] || ''
                    if (baseKey === 'Mark' && numMatch) {
                        tooltipText = `An effect that marks a minion for ${numMatch[1]} turns.`
                    }

                    const hasPriorNonWhitespace = t.slice(0, kwIndex).trim().length > 0

                    return (
                        <React.Fragment key={idx}>

                            {hasPriorNonWhitespace && !NO_NEWLINE_KEYS.has(baseKey) && <br />}
                            <span className="inline-block relative">
                                <span
                                    className="font-semibold cursor-help"
                                    onMouseEnter={e => showTooltip(e.currentTarget as HTMLElement, tooltipText)}
                                    onMouseLeave={() => hideTooltip()}
                                    onFocus={e => showTooltip(e.currentTarget as HTMLElement, tooltipText)}
                                    onBlur={() => hideTooltip()}
                                    tabIndex={0}
                                >
                                    {kw}
                                </span>
                            </span>
                        </React.Fragment>
                    )
                })}
            </span>
            <TooltipPortal item={tooltipItem} />
        </div>
    )
}
