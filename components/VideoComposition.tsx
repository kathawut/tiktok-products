import { AbsoluteFill, Audio, Img, Sequence, useCurrentFrame, useVideoConfig, interpolate, Easing } from 'remotion';
import { z } from 'zod';

export const MyCompositionSchema = z.object({
    productName: z.string(),
    scenes: z.array(z.object({
        duration: z.number(),
        visual: z.string(),
        audio: z.string(),
        audioUrl: z.string().optional(), // Data URI of the generated voice
    })),
    imageUrl: z.string().nullable(),
});

export const VideoComposition: React.FC<z.infer<typeof MyCompositionSchema>> = ({ productName, scenes, imageUrl }) => {
    const { fps } = useVideoConfig();

    let accumulatedFrames = 0;

    return (
        <AbsoluteFill className="bg-black text-white">
            {/* Background / Main Image */}
            {imageUrl ? (
                <AbsoluteFill>
                    <Img src={imageUrl} className="w-full h-full object-cover opacity-60" />
                </AbsoluteFill>
            ) : (
                <AbsoluteFill className="bg-gradient-to-br from-purple-900 to-black" />
            )}

            {scenes.map((scene, index) => {
                const durationInFrames = Math.round(scene.duration * fps);
                const startFrame = accumulatedFrames;
                accumulatedFrames += durationInFrames;

                return (
                    <Sequence key={index} from={startFrame} durationInFrames={durationInFrames}>
                        {/* Audio */}
                        {scene.audioUrl && <Audio src={scene.audioUrl} />}

                        {/* Text Overlay */}
                        <AbsoluteFill className="flex justify-center items-center p-8">
                            <div className="bg-black/70 p-6 rounded-xl border border-white/20 shadow-2xl backdrop-blur-sm">
                                <h2 className="text-4xl font-black text-center bg-clip-text text-transparent bg-gradient-to-r from-yellow-400 to-orange-500 mb-4">
                                    {productName}
                                </h2>
                                <p className="text-2xl text-center text-white font-bold leading-relaxed">
                                    "{scene.audio}"
                                </p>
                            </div>
                        </AbsoluteFill>
                    </Sequence>
                );
            })}
        </AbsoluteFill>
    );
};
