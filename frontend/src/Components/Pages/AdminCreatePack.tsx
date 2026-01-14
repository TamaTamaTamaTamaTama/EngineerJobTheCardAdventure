import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CardPack } from '../Types/cardpack.types';
import { cardPackServiceInstance } from '../../Services/cardPackService';
import { My_button } from '../Interactable_Components/Button';
import MessageModal from '../Interactable_Components/MessageModal';
import ImageCropper, { CropRect } from '../Interactable_Components/ImageCropper';

export default function AdminCreatePack() {
    const navigate = useNavigate();
    const [error, setError] = useState<string | null>(null);
    const [modalInfo, setModalInfo] = useState<{ title: string; message: string; type: 'success' | 'error' } | null>(null);
    const [coverFile, setCoverFile] = useState<File | null>(null);
    const [coverPreview, setCoverPreview] = useState<string | null>(null);
    const [coverCrop, setCoverCrop] = useState<CropRect | null>(null);

    const customImage = coverPreview ? (
        <img src={coverPreview} alt="processed" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', userSelect: 'none' }} draggable={false} />
    ) : undefined;
    const [probabilities, setProbabilities] = useState({
        commonPercentage: 0,
        rarePercentage: 0,
        epicPercentage: 0,
        legendaryPercentage: 0,
        exaltedPercentage: 0
    });

    const computeNormalized = (s: string) => s.trim().replace(/\s+/g, '-').toLowerCase();

    const [pack, setPack] = useState<Partial<CardPack>>({
        name: '',
        description: '',
        price: 0,
        isAvailable: false,
        normalizedName: '',
        cardsInside: 1,
        pityTimerThresholdCommon: undefined,
        pityTimerThresholdRare: undefined,
        pityTimerThresholdEpic: undefined,
        pityTimerThresholdLegendary: undefined,
        pityTimerThresholdExalted: undefined,
    });

    const probSum = probabilities.commonPercentage + probabilities.rarePercentage + probabilities.epicPercentage + probabilities.legendaryPercentage + probabilities.exaltedPercentage;
    const probSumValid = Math.abs(probSum - 100) < 0.001;

    const handleSave = async () => {
        setError(null);
        if (!coverFile) { setError('Pack cover image is required'); return; }
        if (!probSumValid) { setError('Rarity probabilities must sum to 100%'); return; }

        try {
            const created = await cardPackServiceInstance.createPack(pack);
            console.log('Pack created:', created);


            try {
                const verifyResp = await fetch(`/api/CardPack/${created.id}`, { method: 'GET', credentials: 'include' });
                if (!verifyResp.ok) {
                    const txt = await verifyResp.text();
                    try { await cardPackServiceInstance.deletePack(created.id); } catch { }
                    setModalInfo({ title: 'Failed', message: `Pack creation verification failed (${verifyResp.status} ${verifyResp.statusText}): ${txt}`, type: 'error' });
                    return;
                }
            } catch (ex: any) {
                try { await cardPackServiceInstance.deletePack(created.id); } catch { }
                setModalInfo({ title: 'Failed', message: `Pack verification request failed: ${ex?.message || ex}`, type: 'error' });
                return;
            }

            if (coverFile) {
                try {
                    console.log('Uploading pack cover to:', `/api/CardPack/${created.id}/image`, created.id, coverFile);
                    const res = await cardPackServiceInstance.uploadPackCoverImage(created.id, coverFile, coverCrop ?? undefined);
                    if (res?.imagePath) setCoverPreview(res.imagePath);
                } catch (e: any) {
                    try { await cardPackServiceInstance.deletePack(created.id); } catch { }
                    setModalInfo({ title: 'Failed', message: `Pack upload failed and pack was rolled back: ${e?.message}`, type: 'error' });
                    return;
                }
            }

            if (probSumValid) {
                try {
                    await cardPackServiceInstance.upsertProbabilities(created.id, {
                        cardPackId: created.id,
                        ...probabilities
                    });
                } catch (e: any) {
                    setModalInfo({ title: 'Partial Success', message: `Pack created but probabilities save failed: ${e?.message}`, type: 'error' });
                    return;
                }
            }

            setModalInfo({ title: 'Success', message: `Pack "${created.name}" created successfully!`, type: 'success' });
            setTimeout(() => navigate('/admin/packs'), 1500);
        } catch (e: any) {
            setError(e?.message || 'Failed to create pack');
        }
    };

    return (
        <div className="p-4 max-w-2xl mx-auto">
            <h1 className="text-2xl font-bold mb-4">Pack Creator</h1>
            {error && <div className="text-red-400 mb-4 p-2 border border-red-700 rounded bg-red-900/30">{error}</div>}

            <div className="panel">
                <div className="grid grid-cols-1 gap-4">
                    <div>
                        <label className="block text-sm font-medium">Name</label>
                        <input
                            className="input mt-1 w-full"
                            value={pack.name}
                            onChange={e => setPack(s => ({ ...s, name: e.target.value, normalizedName: computeNormalized(e.target.value) }))}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium">Normalized Name</label>
                        <input className="input mt-1 w-full" value={pack.normalizedName} readOnly title="Automatically generated from Name" />
                    </div>

                    <div>
                        <label className="block text-sm font-medium">Description</label>
                        <textarea
                            className="input mt-1 w-full h-24"
                            value={pack.description}
                            onChange={e => setPack(s => ({ ...s, description: e.target.value }))}
                        />
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                        <div>
                            <label className="block text-sm font-medium">Price</label>
                            <input
                                type="number"
                                className="input mt-1 w-full"
                                value={pack.price}
                                onChange={e => setPack(s => ({ ...s, price: Number(e.target.value || 0) }))}
                                onFocus={e => e.target.select()}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium">Cards Inside</label>
                            <input
                                type="number"
                                className="input mt-1 w-full"
                                value={pack.cardsInside}
                                onChange={e => setPack(s => ({ ...s, cardsInside: Number(e.target.value || 1) }))}
                                onFocus={e => e.target.select()}
                            />
                        </div>
                        <div className="flex items-end pb-2">
                            <label className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    checked={pack.isAvailable}
                                    onChange={e => setPack(s => ({ ...s, isAvailable: e.target.checked }))}
                                />
                                Available
                            </label>
                        </div>
                    </div>

                    <div>
                        <h4 className="font-semibold mb-2">Pity Thresholds</h4>
                        <div className="grid grid-cols-5 gap-2">
                            <div>
                                <label className="block text-xs text-mutedForeground">Common</label>
                                <input
                                    type="number"
                                    min={1}
                                    className="input mt-1 w-full"
                                    placeholder="Optional"
                                    value={pack.pityTimerThresholdCommon ?? ''}
                                    onChange={e => {
                                        const v = e.target.value;
                                        if (v === '') { setPack(s => ({ ...s, pityTimerThresholdCommon: undefined })); return; }
                                        const n = Math.floor(Number(v));
                                        setPack(s => ({ ...s, pityTimerThresholdCommon: n > 0 ? n : undefined }));
                                    }}
                                    onFocus={e => e.target.select()}
                                />
                            </div>
                            <div>
                                <label className="block text-xs text-mutedForeground">Rare</label>
                                <input
                                    type="number"
                                    min={1}
                                    className="input mt-1 w-full"
                                    placeholder="Optional"
                                    value={pack.pityTimerThresholdRare ?? ''}
                                    onChange={e => {
                                        const v = e.target.value;
                                        if (v === '') { setPack(s => ({ ...s, pityTimerThresholdRare: undefined })); return; }
                                        const n = Math.floor(Number(v));
                                        setPack(s => ({ ...s, pityTimerThresholdRare: n > 0 ? n : undefined }));
                                    }}
                                    onFocus={e => e.target.select()}
                                />
                            </div>
                            <div>
                                <label className="block text-xs text-mutedForeground">Epic</label>
                                <input
                                    type="number"
                                    min={1}
                                    className="input mt-1 w-full"
                                    placeholder="Optional"
                                    value={pack.pityTimerThresholdEpic ?? ''}
                                    onChange={e => {
                                        const v = e.target.value;
                                        if (v === '') { setPack(s => ({ ...s, pityTimerThresholdEpic: undefined })); return; }
                                        const n = Math.floor(Number(v));
                                        setPack(s => ({ ...s, pityTimerThresholdEpic: n > 0 ? n : undefined }));
                                    }}
                                    onFocus={e => e.target.select()}
                                />
                            </div>
                            <div>
                                <label className="block text-xs text-mutedForeground">Legendary</label>
                                <input
                                    type="number"
                                    min={1}
                                    className="input mt-1 w-full"
                                    placeholder="Optional"
                                    value={pack.pityTimerThresholdLegendary ?? ''}
                                    onChange={e => {
                                        const v = e.target.value;
                                        if (v === '') { setPack(s => ({ ...s, pityTimerThresholdLegendary: undefined })); return; }
                                        const n = Math.floor(Number(v));
                                        setPack(s => ({ ...s, pityTimerThresholdLegendary: n > 0 ? n : undefined }));
                                    }}
                                    onFocus={e => e.target.select()}
                                />
                            </div>
                            <div>
                                <label className="block text-xs text-mutedForeground">Exalted</label>
                                <input
                                    type="number"
                                    min={1}
                                    className="input mt-1 w-full"
                                    placeholder="Optional"
                                    value={pack.pityTimerThresholdExalted ?? ''}
                                    onChange={e => {
                                        const v = e.target.value;
                                        if (v === '') { setPack(s => ({ ...s, pityTimerThresholdExalted: undefined })); return; }
                                        const n = Math.floor(Number(v));
                                        setPack(s => ({ ...s, pityTimerThresholdExalted: n > 0 ? n : undefined }));
                                    }}
                                    onFocus={e => e.target.select()}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="mt-4">
                        <h4 className="font-semibold mb-2">Rarity Probabilities</h4>
                        <div className="grid grid-cols-5 gap-2">
                            <div>
                                <label className="block text-xs text-mutedForeground">Common %</label>
                                <input
                                    type="number"
                                    min={0}
                                    max={100}
                                    className="input mt-1 w-full"
                                    value={probabilities.commonPercentage}
                                    onChange={e => setProbabilities(p => ({ ...p, commonPercentage: Math.max(0, Number(e.target.value) || 0) }))}
                                    onFocus={e => e.target.select()}
                                />
                            </div>
                            <div>
                                <label className="block text-xs text-mutedForeground">Rare %</label>
                                <input
                                    type="number"
                                    min={0}
                                    max={100}
                                    className="input mt-1 w-full"
                                    value={probabilities.rarePercentage}
                                    onChange={e => setProbabilities(p => ({ ...p, rarePercentage: Math.max(0, Number(e.target.value) || 0) }))}
                                    onFocus={e => e.target.select()}
                                />
                            </div>
                            <div>
                                <label className="block text-xs text-mutedForeground">Epic %</label>
                                <input
                                    type="number"
                                    min={0}
                                    max={100}
                                    className="input mt-1 w-full"
                                    value={probabilities.epicPercentage}
                                    onChange={e => setProbabilities(p => ({ ...p, epicPercentage: Math.max(0, Number(e.target.value) || 0) }))}
                                    onFocus={e => e.target.select()}
                                />
                            </div>
                            <div>
                                <label className="block text-xs text-mutedForeground">Legendary %</label>
                                <input
                                    type="number"
                                    min={0}
                                    max={100}
                                    className="input mt-1 w-full"
                                    value={probabilities.legendaryPercentage}
                                    onChange={e => setProbabilities(p => ({ ...p, legendaryPercentage: Math.max(0, Number(e.target.value) || 0) }))}
                                    onFocus={e => e.target.select()}
                                />
                            </div>
                            <div>
                                <label className="block text-xs text-mutedForeground">Exalted %</label>
                                <input
                                    type="number"
                                    min={0}
                                    max={100}
                                    className="input mt-1 w-full"
                                    value={probabilities.exaltedPercentage}
                                    onChange={e => setProbabilities(p => ({ ...p, exaltedPercentage: Math.max(0, Number(e.target.value) || 0) }))}
                                    onFocus={e => e.target.select()}
                                />
                            </div>
                        </div>
                        <div className={`mt-2 text-sm font-semibold ${probSumValid ? 'text-green-500' : 'text-red-500'}`}>
                            Sum: {probSum}% {probSumValid ? '\u2713' : '(must be 100%)'}
                        </div>
                    </div>

                    <div className="mt-4">
                        <h4 className="font-semibold mb-2">Pack Cover Image</h4>
                        <ImageCropper
                            type="pack"
                            displayWidth={300}
                            onImageReady={(file, url, cropRect) => {
                                setCoverFile(file);
                                setCoverPreview(url);
                                setCoverCrop(cropRect);
                            }}
                            onError={setError}
                            onClear={() => {
                                setCoverFile(null);
                                setCoverPreview(null);
                            }}
                        />
                    </div>

                    <div className="flex gap-2 mt-4">
                        <My_button label="Create Pack" handleClick={handleSave} />
                        <My_button label="Cancel" handleClick={() => navigate('/admin/packs')} />
                    </div>
                </div>
            </div>

            {modalInfo && (
                <MessageModal
                    title={modalInfo.title}
                    message={modalInfo.message}
                    type={modalInfo.type}
                    onClose={() => setModalInfo(null)}
                />
            )}
        </div>
    );
}
