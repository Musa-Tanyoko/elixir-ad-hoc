import { useState } from 'react';
import { motion } from 'framer-motion';
import { XCircleIcon, PlusIcon } from '@heroicons/react/24/outline';

interface FeatureFormProps {
    onSubmit: (feature: { title: string; description: string; demoUrl: string }) => Promise<void>;
    onCancel: () => void;
}

export function FeatureForm({ onSubmit, onCancel }: FeatureFormProps) {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [demoUrl, setDemoUrl] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!title || !description) {
            setError('Title and description are required');
            return;
        }

        try {
            setLoading(true);
            setError(null);
            await onSubmit({ title, description, demoUrl });
            setTitle('');
            setDescription('');
            setDemoUrl('');
        } catch (error) {
            setError(error instanceof Error ? error.message : 'Failed to add feature');
        } finally {
            setLoading(false);
        }
    };

    return (
        <motion.form
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-6 space-y-4"
            onSubmit={handleSubmit}
        >
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold text-white">Add New Feature</h3>
                <button
                    type="button"
                    onClick={onCancel}
                    className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                >
                    <XCircleIcon className="w-5 h-5 text-white/60" />
                </button>
            </div>

            <div className="space-y-4">
                <div>
                    <label htmlFor="title" className="block text-sm font-medium text-white/80 mb-2">
                        Feature Title
                    </label>
                    <input
                        type="text"
                        id="title"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white placeholder-white/40"
                        placeholder="Enter feature title"
                    />
                </div>

                <div>
                    <label htmlFor="description" className="block text-sm font-medium text-white/80 mb-2">
                        Description
                    </label>
                    <textarea
                        id="description"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        rows={3}
                        className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white placeholder-white/40"
                        placeholder="Describe the feature"
                    />
                </div>

                <div>
                    <label htmlFor="demoUrl" className="block text-sm font-medium text-white/80 mb-2">
                        Demo URL (optional)
                    </label>
                    <input
                        type="url"
                        id="demoUrl"
                        value={demoUrl}
                        onChange={(e) => setDemoUrl(e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white placeholder-white/40"
                        placeholder="https://example.com/demo"
                    />
                </div>
            </div>

            {error && (
                <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-lg">
                    <p className="text-rose-300 text-sm">{error}</p>
                </div>
            )}

            <div className="flex justify-end gap-3">
                <button
                    type="button"
                    onClick={onCancel}
                    className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white rounded-lg transition-colors"
                >
                    Cancel
                </button>
                <button
                    type="submit"
                    disabled={loading}
                    className={`px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors flex items-center gap-2 ${loading ? 'opacity-50 cursor-not-allowed' : ''
                        }`}
                >
                    {loading ? (
                        <>
                            <PlusIcon className="w-5 h-5 animate-spin" />
                            Adding...
                        </>
                    ) : (
                        <>
                            <PlusIcon className="w-5 h-5" />
                            Add Feature
                        </>
                    )}
                </button>
            </div>
        </motion.form>
    );
}
