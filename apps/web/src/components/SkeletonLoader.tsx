import React from 'react';

export const SkeletonLoader: React.FC = () => (
    <div className="space-y-6">
        {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white/5 border border-white/10 rounded-xl shadow-sm backdrop-blur-sm p-6 animate-pulse">
                <div className="h-1 bg-white/10 rounded-full w-24 mb-4"></div>
                <div className="space-y-3">
                    <div className="h-4 bg-white/10 rounded-full w-1/4"></div>
                    <div className="h-4 bg-white/10 rounded-full w-3/4"></div>
                    <div className="h-4 bg-white/10 rounded-full w-2/3"></div>
                </div>
                <div className="mt-4 flex justify-end space-x-3">
                    <div className="h-8 bg-white/10 rounded-xl w-24"></div>
                    <div className="h-8 bg-white/10 rounded-xl w-24"></div>
                </div>
            </div>
        ))}
    </div>
); 