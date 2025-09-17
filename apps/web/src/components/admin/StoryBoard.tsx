import { useState, useEffect } from 'react';
import { collection, query, where, orderBy, onSnapshot, doc, updateDoc, addDoc, Timestamp } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useAdminAuth } from '../../context/AdminAuthContext';

interface Story {
    id: string;
    projectId: string;
    title: string;
    description: string;
    type: 'design' | 'development' | 'feedback';
    status: 'icebox' | 'in_progress' | 'ready_for_qa' | 'accepted';
    assignedTo?: string;
    createdAt: any;
    updatedAt: any;
    priority: number;
}

interface StoryBoardProps {
    projectId: string;
}

export function StoryBoard({ projectId }: StoryBoardProps) {
    const { user } = useAdminAuth();
    const [stories, setStories] = useState<Story[]>([]);
    const [loading, setLoading] = useState(true);
    const [newStory, setNewStory] = useState<{
        title: string;
        description: string;
        type: 'design' | 'development' | 'feedback';
    }>({
        title: '',
        description: '',
        type: 'development',
    });
    const [showNewStoryForm, setShowNewStoryForm] = useState(false);

    useEffect(() => {
        const q = query(
            collection(db, 'stories'),
            where('projectId', '==', projectId),
            orderBy('priority', 'asc'),
            orderBy('createdAt', 'desc')
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const storiesData = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            })) as Story[];

            setStories(storiesData);
            setLoading(false);
        });

        return () => unsubscribe();
    }, [projectId]);

    const handleCreateStory = async () => {
        if (!user || !newStory.title.trim() || !newStory.description.trim()) return;

        try {
            const now = Timestamp.now();
            await addDoc(collection(db, 'stories'), {
                ...newStory,
                projectId,
                status: 'icebox',
                createdAt: now,
                updatedAt: now,
                priority: stories.length,
            });

            setNewStory({
                title: '',
                description: '',
                type: 'development',
            });
            setShowNewStoryForm(false);
        } catch (error) {
            console.error('Error creating story:', error);
        }
    };

    const handleUpdateStoryStatus = async (storyId: string, newStatus: Story['status']) => {
        try {
            await updateDoc(doc(db, 'stories', storyId), {
                status: newStatus,
                updatedAt: Timestamp.now(),
            });
        } catch (error) {
            console.error('Error updating story status:', error);
        }
    };

    const getStoriesByStatus = (status: Story['status']) => {
        return stories.filter(story => story.status === status);
    };

    if (loading) {
        return <div className="text-white/60">Loading stories...</div>;
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold text-white">Stories</h2>
                <button
                    onClick={() => setShowNewStoryForm(true)}
                    className="px-4 py-2 bg-white/10 text-white rounded-lg hover:bg-white/20 transition-all hover:scale-105"
                >
                    Add Story
                </button>
            </div>

            {/* Story Board */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {/* Icebox */}
                <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-xl p-4">
                    <h3 className="text-lg font-semibold text-white mb-4">Icebox</h3>
                    <div className="space-y-3">
                        {getStoriesByStatus('icebox').map(story => (
                            <div
                                key={story.id}
                                className="bg-white/5 border border-white/10 rounded-lg p-3 space-y-2"
                            >
                                <div className="flex justify-between items-start">
                                    <h4 className="text-white font-medium">{story.title}</h4>
                                    <span className={`px-2 py-1 rounded text-xs ${story.type === 'design' ? 'bg-purple-500/20 text-purple-300' :
                                        story.type === 'development' ? 'bg-blue-500/20 text-blue-300' :
                                            'bg-orange-500/20 text-orange-300'
                                        }`}>
                                        {story.type}
                                    </span>
                                </div>
                                <p className="text-white/60 text-sm">{story.description}</p>
                                <button
                                    onClick={() => handleUpdateStoryStatus(story.id, 'in_progress')}
                                    className="w-full px-3 py-1.5 bg-white/10 text-white/80 rounded hover:bg-white/20 transition-colors text-sm"
                                >
                                    Start Work
                                </button>
                            </div>
                        ))}
                    </div>
                </div>

                {/* In Progress */}
                <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-xl p-4">
                    <h3 className="text-lg font-semibold text-white mb-4">In Progress</h3>
                    <div className="space-y-3">
                        {getStoriesByStatus('in_progress').map(story => (
                            <div
                                key={story.id}
                                className="bg-white/5 border border-white/10 rounded-lg p-3 space-y-2"
                            >
                                <div className="flex justify-between items-start">
                                    <h4 className="text-white font-medium">{story.title}</h4>
                                    <span className={`px-2 py-1 rounded text-xs ${story.type === 'design' ? 'bg-purple-500/20 text-purple-300' :
                                        story.type === 'development' ? 'bg-blue-500/20 text-blue-300' :
                                            'bg-orange-500/20 text-orange-300'
                                        }`}>
                                        {story.type}
                                    </span>
                                </div>
                                <p className="text-white/60 text-sm">{story.description}</p>
                                <button
                                    onClick={() => handleUpdateStoryStatus(story.id, 'ready_for_qa')}
                                    className="w-full px-3 py-1.5 bg-white/10 text-white/80 rounded hover:bg-white/20 transition-colors text-sm"
                                >
                                    Ready for QA
                                </button>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Ready for QA */}
                <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-xl p-4">
                    <h3 className="text-lg font-semibold text-white mb-4">Ready for QA</h3>
                    <div className="space-y-3">
                        {getStoriesByStatus('ready_for_qa').map(story => (
                            <div
                                key={story.id}
                                className="bg-white/5 border border-white/10 rounded-lg p-3 space-y-2"
                            >
                                <div className="flex justify-between items-start">
                                    <h4 className="text-white font-medium">{story.title}</h4>
                                    <span className={`px-2 py-1 rounded text-xs ${story.type === 'design' ? 'bg-purple-500/20 text-purple-300' :
                                        story.type === 'development' ? 'bg-blue-500/20 text-blue-300' :
                                            'bg-orange-500/20 text-orange-300'
                                        }`}>
                                        {story.type}
                                    </span>
                                </div>
                                <p className="text-white/60 text-sm">{story.description}</p>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => handleUpdateStoryStatus(story.id, 'in_progress')}
                                        className="flex-1 px-3 py-1.5 bg-rose-500/20 text-rose-300 rounded hover:bg-rose-500/30 transition-colors text-sm"
                                    >
                                        Needs Work
                                    </button>
                                    <button
                                        onClick={() => handleUpdateStoryStatus(story.id, 'accepted')}
                                        className="flex-1 px-3 py-1.5 bg-emerald-500/20 text-emerald-300 rounded hover:bg-emerald-500/30 transition-colors text-sm"
                                    >
                                        Accept
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Accepted */}
                <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-xl p-4">
                    <h3 className="text-lg font-semibold text-white mb-4">Accepted</h3>
                    <div className="space-y-3">
                        {getStoriesByStatus('accepted').map(story => (
                            <div
                                key={story.id}
                                className="bg-white/5 border border-white/10 rounded-lg p-3 space-y-2"
                            >
                                <div className="flex justify-between items-start">
                                    <h4 className="text-white font-medium">{story.title}</h4>
                                    <span className={`px-2 py-1 rounded text-xs ${story.type === 'design' ? 'bg-purple-500/20 text-purple-300' :
                                        story.type === 'development' ? 'bg-blue-500/20 text-blue-300' :
                                            'bg-orange-500/20 text-orange-300'
                                        }`}>
                                        {story.type}
                                    </span>
                                </div>
                                <p className="text-white/60 text-sm">{story.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* New Story Modal */}
            {showNewStoryForm && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-[#1a1a1a] rounded-xl p-6 max-w-lg w-full mx-4">
                        <h3 className="text-xl font-semibold text-white mb-4">Create New Story</h3>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-white/80 mb-2">Title</label>
                                <input
                                    type="text"
                                    value={newStory.title}
                                    onChange={(e) => setNewStory(prev => ({ ...prev, title: e.target.value }))}
                                    className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:ring-2 focus:ring-white/30"
                                    placeholder="Enter story title"
                                />
                            </div>

                            <div>
                                <label className="block text-white/80 mb-2">Description</label>
                                <textarea
                                    value={newStory.description}
                                    onChange={(e) => setNewStory(prev => ({ ...prev, description: e.target.value }))}
                                    className="w-full h-32 bg-white/5 border border-white/10 rounded-lg p-3 text-white resize-none focus:outline-none focus:ring-2 focus:ring-white/30"
                                    placeholder="Enter story description"
                                />
                            </div>

                            <div>
                                <label className="block text-white/80 mb-2">Type</label>
                                <select
                                    value={newStory.type}
                                    onChange={(e) => setNewStory(prev => ({ ...prev, type: e.target.value as 'design' | 'development' | 'feedback' }))}
                                    className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:ring-2 focus:ring-white/30"
                                >
                                    <option value="design">Design</option>
                                    <option value="development">Development</option>
                                    <option value="feedback">Feedback</option>
                                </select>
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 mt-6">
                            <button
                                onClick={() => {
                                    setShowNewStoryForm(false);
                                    setNewStory({
                                        title: '',
                                        description: '',
                                        type: 'development',
                                    });
                                }}
                                className="px-4 py-2 text-white/60 hover:text-white transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleCreateStory}
                                disabled={!newStory.title.trim() || !newStory.description.trim()}
                                className={`px-4 py-2 bg-white/10 text-white rounded-lg transition-all ${!newStory.title.trim() || !newStory.description.trim()
                                    ? 'opacity-50 cursor-not-allowed'
                                    : 'hover:bg-white/20 hover:scale-105'
                                    }`}
                            >
                                Create Story
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
