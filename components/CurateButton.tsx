'use client';
import { useState } from 'react';

import { Loader2, Zap, FileText, Video } from 'lucide-react';
import { Player } from '@remotion/player';
import { VideoComposition } from './VideoComposition';

export function CurateButton({ product }: { product: any }) {
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<any>(product.ai_analysis ? product : null); // Init with existing data if possible
    const [script, setScript] = useState<any>(null);
    const [generatingScript, setGeneratingScript] = useState(false);
    const [loadingVoice, setLoadingVoice] = useState<number | null>(null);
    const [showPlayer, setShowPlayer] = useState(false);
    const [videoProps, setVideoProps] = useState<any>(null);
    const [preparingVideo, setPreparingVideo] = useState(false);

    const generateVoiceData = async (text: string) => {
        const res = await fetch('/api/generate-voice', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text })
        });
        const data = await res.json();
        return data.success ? data.audioDataUri : null;
    };

    const handleCreateVideo = async () => {
        setPreparingVideo(true);
        try {
            // Pre-generate all voiceovers
            const scenesWithAudio = await Promise.all(script.scenes.map(async (scene: any) => {
                const audioUrl = await generateVoiceData(scene.audio);
                return { ...scene, audioUrl };
            }));

            // Calculate total duration roughly
            const totalDurationSec = scenesWithAudio.reduce((acc: number, cur: any) => acc + cur.duration, 0);

            setVideoProps({
                productName: product.title,
                scenes: scenesWithAudio,
                // Pass null if it's a webpage to use the gradient fallback
                imageUrl: product.video_url && product.video_url.includes('tiktok.com') ? null : product.video_url
            });
            setShowPlayer(true);
        } catch (e) {
            console.error(e);
            alert('Failed to prepare video');
        } finally {
            setPreparingVideo(false);
        }
    };

    const playVoice = async (text: string, index: number) => {
        setLoadingVoice(index);
        try {
            const res = await fetch('/api/generate-voice', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text })
            });
            const data = await res.json();
            if (data.success) {
                const audio = new Audio(data.audioDataUri);
                audio.play();
            } else {
                console.error('TTS Failed:', data.error);
            }
        } catch (e) {
            console.error(e);
        } finally {
            setLoadingVoice(null);
        }
    };

    const handleCurate = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/curate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ product })
            });
            const data = await res.json();
            if (data.success) {
                setResult(data.product);
            } else {
                // Specifically handle table not found error by prompting the user
                if (data.error && data.error.includes('relation "products" does not exist')) {
                    alert('Error: Table "products" MISSING. Please run "phase2_schema.sql" in your Supabase Dashboard.');
                } else {
                    alert('Curate Failed: ' + data.error);
                }
            }
        } catch (e) {
            console.error(e);
            alert('Error curating');
        } finally {
            setLoading(false);
        }
    };

    const handleGenerateScript = async () => {
        setGeneratingScript(true);
        try {
            const res = await fetch('/api/generate-script', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ product, curateResult: result })
            });
            const data = await res.json();
            if (data.success) {
                setScript(data.script);
            } else {
                alert('Generate Script Failed: ' + data.error);
            }
        } catch (e) {
            console.error(e);
            alert('Error generating script');
        } finally {
            setGeneratingScript(false);
        }
    };

    if (result) {
        return (
            <div className="mt-2 text-sm bg-white/5 p-3 rounded-lg border border-white/10">
                <div className="flex items-center gap-2 mb-1">
                    <span className={`font-bold ${result.ai_score >= 70 ? 'text-green-400' : 'text-yellow-400'}`}>
                        Score: {result.ai_score}/100
                    </span>
                </div>
                <p className="text-gray-400 text-xs italic mb-4">"{result.ai_analysis.reason}"</p>

                {script ? (
                    <div className="bg-black/30 p-2 rounded text-xs text-gray-300">
                        <p className="font-bold text-[var(--primary)] mb-1">📝 Script Generated!</p>
                        {script.scenes.map((scene: any, i: number) => (
                            <div key={i} className="mb-2 pb-2 border-b border-white/10 last:border-0">
                                <span className="text-gray-500 block mb-1">[{scene.duration}s] {scene.visual}</span>
                                <div className="flex gap-2 items-start">
                                    <button
                                        onClick={() => playVoice(scene.audio, i)}
                                        disabled={loadingVoice === i}
                                        className="mt-1 p-1 bg-white/10 rounded hover:bg-white/20 transition-colors"
                                    >
                                        {loadingVoice === i ? <Loader2 size={12} className="animate-spin" /> : "🔊"}
                                    </button>
                                    <p className="flex-1 text-white/90">"{scene.audio}"</p>
                                </div>
                            </div>
                        ))}

                        {/* Video Creation Section */}
                        {!showPlayer ? (
                            <button
                                onClick={handleCreateVideo}
                                disabled={preparingVideo}
                                className="w-full mt-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 rounded-lg text-xs font-bold transition-all flex justify-center items-center gap-2 text-white shadow-lg"
                            >
                                {preparingVideo ? <Loader2 size={14} className="animate-spin" /> : <Video size={14} />}
                                สร้างวิดีโอ (Create Video)
                            </button>
                        ) : (
                            <div className="mt-4 rounded-lg overflow-hidden border border-white/20">
                                <Player
                                    component={VideoComposition}
                                    inputProps={videoProps}
                                    durationInFrames={videoProps.scenes.reduce((acc: any, cur: any) => acc + (cur.duration * 30), 0)}
                                    compositionWidth={360} // TikTok Mobile ratio roughly
                                    compositionHeight={640}
                                    fps={30}
                                    style={{
                                        width: '100%',
                                        aspectRatio: '9/16'
                                    }}
                                    controls
                                />
                            </div>
                        )}

                    </div>
                ) : (
                    <button
                        onClick={handleGenerateScript}
                        disabled={generatingScript}
                        className="w-full py-2 bg-[var(--primary)]/20 hover:bg-[var(--primary)]/30 text-[var(--primary)] rounded-lg text-xs font-bold transition-colors flex justify-center items-center gap-2"
                    >
                        {generatingScript ? <Loader2 size={14} className="animate-spin" /> : <FileText size={14} />}
                        เขียนบท (Generate Script)
                    </button>
                )}
            </div>
        );
    }

    return (
        <button
            onClick={handleCurate}
            disabled={loading}
            className="w-full py-2 bg-white/10 hover:bg-white/20 rounded-lg text-sm font-medium transition-colors flex justify-center items-center gap-2"
        >
            {loading ? <Loader2 size={16} className="animate-spin" /> : <Zap size={16} />}
            วิเคราะห์ (Curate)
        </button>
    );
}
