import React from 'react';
import { Clock } from 'lucide-react';

interface EmptyStateProps {
    type: 'no-results' | 'no-deliverables';
    searchQuery?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ type, searchQuery }) => (
    <div className="bg-white/5 border border-white/10 rounded-xl shadow-sm backdrop-blur-sm p-12 text-center">
        <div className="mb-4">
            <Clock className="w-10 h-10 text-white/40 mx-auto" />
        </div>
        <h3 className="text-lg font-semibold text-white mb-2">
            {type === 'no-results' ? 'No deliverables found' : 'No deliverables yet'}
        </h3>
        <p className="text-white/60">
            {type === 'no-results'
                ? `No deliverables match "${searchQuery}". Try a different search.`
                : 'Deliverables will appear here once added.'}
        </p>
    </div>
); 