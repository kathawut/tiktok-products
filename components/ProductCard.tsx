import React from 'react';
import { ExternalLink, TrendingUp, Eye, Star } from 'lucide-react';

interface ProductCardProps {
    product: {
        id: string;
        product_name: string;
        video_url: string;
        view_count: number;
        affiliate_potential_score: number;
        analysis_reason?: string;
    };
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
    const { product_name, video_url, view_count, affiliate_potential_score } = product;

    // Determine badge color based on score
    const scoreColor =
        affiliate_potential_score >= 8 ? 'bg-green-500/20 text-green-400 border-green-500/50' :
            affiliate_potential_score >= 5 ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50' :
                'bg-red-500/20 text-red-400 border-red-500/50';

    return (
        <div className="glass-panel p-6 rounded-xl transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_0_30px_rgba(254,44,85,0.2)] group">
            <div className="flex justify-between items-start mb-4">
                <div className={`px-3 py-1 rounded-full text-xs font-semibold border ${scoreColor} flex items-center gap-1`}>
                    <Star size={12} /> คะแนน: {affiliate_potential_score}/10
                </div>
                <a
                    href={video_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="วิดีโอ TikTok"
                    className="text-gray-400 hover:text-[var(--primary)] transition-colors"
                >
                    <ExternalLink size={18} />
                </a>
            </div>

            <h3 className="text-xl font-bold mb-3 line-clamp-2 leading-tight group-hover:text-[var(--secondary)] transition-colors">
                {product_name}
            </h3>

            <div className="flex items-center gap-4 text-sm text-gray-300">
                <div className="flex items-center gap-1.5">
                    <Eye size={16} className="text-[var(--secondary)]" />
                    <span>{new Intl.NumberFormat('en-US', { notation: "compact", maximumFractionDigits: 1 }).format(view_count)} รับชม</span>
                </div>
            </div>

            <div className="mt-4 pt-4 border-t border-[rgba(255,255,255,0.1)]">
                <div className="flex justify-between items-center mb-2">
                    <span className="text-xs text-gray-500 uppercase tracking-wider">โอกาสทำเงิน</span>
                    <TrendingUp size={16} className={affiliate_potential_score >= 7 ? "text-green-400" : "text-gray-500"} />
                </div>
                {product.analysis_reason && (
                    <p className="text-sm text-gray-400 italic">"{product.analysis_reason}"</p>
                )}
            </div>
        </div>
    );
};
