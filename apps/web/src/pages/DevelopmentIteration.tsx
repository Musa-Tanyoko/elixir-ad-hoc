import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useParams, useOutletContext } from 'react-router-dom';
import {
    CheckCircle, MessageSquare, Calendar, ExternalLink, Clock, RotateCcw, Search, Filter,
    ArrowLeft
} from 'lucide-react';
import { DeliverableCard } from '../components/DeliverableCard';
import { EmptyState } from '../components/EmptyState';
import { SkeletonLoader } from '../components/SkeletonLoader';
import { useProjectContext } from '../context/ProjectContext';
import { trpc } from '../lib/trpc';
// Local type definition for Deliverable since it's not exported from shared package
interface Deliverable {
  id: string;
  projectId: string;
  title: string;
  description: string;
  status: 'pending' | 'approved' | 'changes_requested';
  version: number;
  demoLink?: {
    url: string;
    description: string;
  };
  feedback: Array<{
    id: string;
    content: string;
    createdAt: Date;
    updatedAt: Date;
  }>;
  changeHistory: Array<{
    id: string;
    description: string;
    createdAt: Date;
  }>;
  dueDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

type StatusFilter = 'pending_review' | 'approved' | 'changes_requested' | 'all';

interface DevelopmentIterationProps {
    onToggleSidebar: () => void;
    isNavExpanded: boolean;
}

export function DevelopmentIteration() {
    const { onToggleSidebar, isNavExpanded } = useOutletContext<{ onToggleSidebar: () => void, isNavExpanded: boolean }>();
    const navigate = useNavigate();
    const { projectId } = useParams<{ projectId: string }>();
    const { projects } = useProjectContext();
    
    console.log('DevelopmentIteration loaded with:', { projectId, projects: projects.length });
    
    // Use tRPC directly for deliverable operations
    // @ts-ignore
    const { data: rawDeliverables = [], isLoading, refetch } = trpc.deliverable.listByProject.useQuery(
        { projectId: projectId! },
        { enabled: !!projectId }
    );
    
    // Transform string dates to Date objects
    const deliverables = useMemo(() => {
        return rawDeliverables.map((deliverable: any) => ({
            ...deliverable,
            createdAt: new Date(deliverable.createdAt),
            updatedAt: new Date(deliverable.updatedAt),
            dueDate: new Date(deliverable.dueDate),
            feedback: deliverable.feedback.map((fb: any) => ({
                ...fb,
                createdAt: new Date(fb.createdAt),
                updatedAt: new Date(fb.updatedAt)
            })),
            changeHistory: deliverable.changeHistory.map((ch: any) => ({
                ...ch,
                timestamp: new Date(ch.timestamp)
            }))
        }));
    }, [rawDeliverables]);
    
    // @ts-ignore
    const updateDeliverableMutation = trpc.deliverable.update.useMutation({
        onSuccess: () => refetch()
    });
    
    // @ts-ignore
    const addFeedbackMutation = trpc.deliverable.addFeedback.useMutation({
        onSuccess: () => refetch()
    });
    
    const [activeFilter, setActiveFilter] = useState<StatusFilter>('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'due_date'>('newest');
    const [showClearModal, setShowClearModal] = useState(false);
    const [showSuccessMessage, setShowSuccessMessage] = useState(false);
    const [hasBeenCleared, setHasBeenCleared] = useState(false);

    const currentProject = useMemo(() => {
        console.log('Looking for project with projectId:', projectId);
        console.log('Available projects:', projects.map(p => ({ id: p.id, projectId: p.projectId, name: p.name })));
        const found = projects.find(p => p.projectId === projectId);
        console.log('Found project:', found);
        return found;
    }, [projectId, projects]);

    useEffect(() => {
        if (!currentProject || !projectId) {
            navigate('/dashboard');
            return;
        }
    }, [currentProject, projectId, navigate]);

    const handleApprove = async (id: string) => {
        try {
            await updateDeliverableMutation.mutateAsync({ id, status: 'approved' });
        } catch (error) {
            console.error('Failed to approve deliverable:', error);
            // You might want to show a toast notification here
        }
    };

    const handleRequestChanges = async (id: string, feedbackContent: string) => {
        try {
            // First add the feedback
            await addFeedbackMutation.mutateAsync({ deliverableId: id, content: feedbackContent });
            // Then update the status to changes_requested
            await updateDeliverableMutation.mutateAsync({ id, status: 'changes_requested' });
        } catch (error) {
            console.error('Failed to request changes:', error);
            // You might want to show a toast notification here
        }
    };

    const handleRevert = async (id: string) => {
        try {
            await updateDeliverableMutation.mutateAsync({ id, status: 'pending' });
        } catch (error) {
            console.error('Failed to revert deliverable:', error);
            // You might want to show a toast notification here
        }
    };

    const handleClearDeliverables = () => {
        setShowClearModal(true);
    };

    const confirmClearDeliverables = () => {
        setHasBeenCleared(true);
        setShowClearModal(false);
        setShowSuccessMessage(true);
        setTimeout(() => setShowSuccessMessage(false), 3000);
    };

    const cancelClearDeliverables = () => {
        setShowClearModal(false);
    };

    const filterDeliverables = (deliverables: Deliverable[]) => {
        let filtered = [...deliverables];

        if (activeFilter !== 'all') {
            filtered = filtered.filter(d => {
                switch (activeFilter) {
                    case 'pending_review':
                        return d.status === 'pending';
                    case 'approved':
                        return d.status === 'approved';
                    case 'changes_requested':
                        return d.status === 'changes_requested';
                    default:
                        return true;
                }
            });
        }

        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            filtered = filtered.filter(d =>
                d.title.toLowerCase().includes(query) ||
                d.description.toLowerCase().includes(query)
            );
        }

        filtered.sort((a, b) => {
            switch (sortBy) {
                case 'newest':
                    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
                case 'oldest':
                    return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
                case 'due_date':
                    return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
                default:
                    return 0;
            }
        });

        return filtered;
    };

    const stats = useMemo(() => {
        return {
            all: deliverables.length,
            pending: deliverables.filter((d: any) => d.status === 'pending').length,
            approved: deliverables.filter((d: any) => d.status === 'approved').length,
            changes_requested: deliverables.filter((d: any) => d.status === 'changes_requested').length
        };
    }, [deliverables]);

    const completionRate = useMemo(() => {
        return Math.round((stats.approved / stats.all) * 100) || 0;
    }, [stats]);

    const statusConfig = {
        pending_review: {
            label: 'Pending Review',
            icon: Clock,
            color: 'bg-amber-400',
            lightColor: 'bg-amber-400/10',
            textColor: 'text-amber-400',
            count: stats.pending,
            priority: 1
        },
        approved: {
            label: 'Approved',
            icon: CheckCircle,
            color: 'bg-teal-400',
            lightColor: 'bg-teal-400/10',
            textColor: 'text-teal-400',
            count: stats.approved,
            priority: 2
        },
        changes_requested: {
            label: 'Changes Requested',
            icon: MessageSquare,
            color: 'bg-purple-500',
            lightColor: 'bg-purple-500/10',
            textColor: 'text-purple-500',
            count: stats.changes_requested,
            priority: 3
        },
        all: {
            label: 'All Deliverables',
            icon: Clock,
            color: 'bg-purple-500',
            lightColor: 'bg-purple-500/10',
            textColor: 'text-purple-500',
            count: stats.all,
            priority: 4
        }
    };

    const getSectionTitle = () => {
        const config = statusConfig[activeFilter as keyof typeof statusConfig];
        return config ? config.label : 'All Deliverables';
    };

    const filteredDeliverables = filterDeliverables(deliverables);

    if (!currentProject) {
        return null;
    }

    return (
        <div className="h-full">
            <div className={`
                transition-all duration-500 ease-out
                ${isNavExpanded ? 'ml-80' : 'ml-20'}
            `}>
                <div className="p-4 md:p-8">
                    {/* Header */}
                    <div className="mb-8 md:mb-12">
                        <div className="flex flex-col md:flex-row justify-between items-start gap-4 md:gap-6 mb-6">
                            <div>
                                <h1 className="font-bold text-[18px] md:text-[20px] text-white mb-3 uppercase tracking-wide">
                                    {currentProject.name} - Development Iteration
                                </h1>
                                <h2 className="text-sm text-white mb-4">
                                    {currentProject.description}
                                </h2>
                                <p className="text-white/60 max-w-xl">
                                    Review and approve deliverables or request changes with feedback.
                                </p>
                            </div>
                            <div className="flex flex-col sm:flex-row gap-3">
                                <button
                                    onClick={handleClearDeliverables}
                                    className="w-full md:w-auto flex items-center justify-center gap-2 px-6 py-3 bg-red-500 hover:bg-red-600 text-white rounded-xl transition-all duration-200 group hover:shadow-lg"
                                >
                                    <span className="font-medium">Clear Deliverables</span>
                                </button>
                                <button
                                    onClick={() => navigate('/dashboard')}
                                    className="w-full md:w-auto flex items-center justify-center gap-2 px-6 py-3 bg-purple-500 hover:bg-purple-600 text-white rounded-xl transition-all duration-200 group hover:shadow-lg"
                                >
                                    <ArrowLeft className="w-5 h-5 transition-transform group-hover:-translate-x-1" />
                                    <span className="font-medium">Back to Dashboard</span>
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Progress */}
                    <div className="bg-white/5 border border-white/10 rounded-xl shadow-sm backdrop-blur-sm p-4 md:p-6 mb-6 md:mb-8">
                        <h3 className="text-lg font-bold mb-6 text-white">Project Progress</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                            <div>
                                <div className="flex justify-between mb-2">
                                    <span className="text-white/60">Completion Rate</span>
                                    <span className="font-bold text-white">{completionRate}%</span>
                                </div>
                                <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-white rounded-full transition-all duration-500"
                                        style={{ width: `${completionRate}%` }}
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-3 gap-3 md:gap-4">
                                <div className="p-3 bg-white/5 rounded-xl">
                                    <div className="text-xl md:text-2xl font-bold text-amber-400">{stats.pending}</div>
                                    <div className="text-white/60 text-sm">Pending</div>
                                </div>
                                <div className="p-3 bg-white/5 rounded-xl">
                                    <div className="text-xl md:text-2xl font-bold text-teal-400">{stats.approved}</div>
                                    <div className="text-white/60 text-sm">Approved</div>
                                </div>
                                <div className="p-3 bg-white/5 rounded-xl">
                                    <div className="text-xl md:text-2xl font-bold text-purple-500">{stats.changes_requested}</div>
                                    <div className="text-white/60 text-sm">Changes</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Search and Filters */}
                    <div className="bg-white/5 border border-white/10 rounded-xl shadow-sm backdrop-blur-sm p-4 md:p-6 mb-6 md:mb-8">
                        <div className="flex flex-col md:flex-row gap-4">
                            <div className="flex-1 relative">
                                <input
                                    type="text"
                                    placeholder="Search deliverables..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-teal-500"
                                />
                                <Search className="w-5 h-5 text-white/40 absolute left-3 top-1/2 -translate-y-1/2" />
                            </div>
                            <div className="flex flex-col sm:flex-row gap-3">
                                <select
                                    value={sortBy}
                                    onChange={(e) => setSortBy(e.target.value as 'newest' | 'oldest' | 'due_date')}
                                    className="px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                                >
                                    <option value="newest">Newest First</option>
                                    <option value="oldest">Oldest First</option>
                                    <option value="due_date">Due Date</option>
                                </select>
                                <button className="px-4 py-2 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 flex items-center justify-center gap-2 text-white transition-colors">
                                    <Filter className="w-5 h-5" />
                                    <span>More Filters</span>
                                </button>
                            </div>
                        </div>
                        <div className="flex flex-wrap gap-2 mt-4">
                            {(Object.entries(statusConfig) as [StatusFilter, typeof statusConfig.pending_review][])
                                .sort((a, b) => a[1].priority - b[1].priority)
                                .map(([key, status]) => (
                                    <button
                                        key={key}
                                        onClick={() => setActiveFilter(key)}
                                        className={`
                                            inline-flex items-center px-3 py-1.5 rounded-lg text-sm font-medium transition-colors
                                            ${activeFilter === key
                                                ? `${status.color} text-white`
                                                : `bg-white/5 ${status.textColor} hover:bg-white/10`
                                            }
                                        `}
                                    >
                                        <status.icon className={`w-4 h-4 mr-1.5 ${activeFilter !== key && 'opacity-60'}`} />
                                        {status.label}
                                        <span className="ml-1.5 px-1.5 rounded bg-white/10">{status.count}</span>
                                    </button>
                                ))}
                        </div>
                    </div>

                    {/* Section Title */}
                    <div className="mb-6">
                        <h2 className="text-lg md:text-xl font-semibold text-white">
                            {getSectionTitle()}
                            <span className="ml-2 text-white/60">({filteredDeliverables.length})</span>
                        </h2>
                    </div>

                    {/* Deliverables List */}
                    <div className="space-y-4 md:space-y-6">
                        {isLoading ? (
                            <SkeletonLoader />
                        ) : filteredDeliverables.length > 0 ? (
                            filteredDeliverables.map(deliverable => (
                                <DeliverableCard
                                    key={deliverable.id}
                                    deliverable={deliverable}
                                    onApprove={handleApprove}
                                    onRequestChanges={handleRequestChanges}
                                    onRevert={handleRevert}
                                />
                            ))
                        ) : (
                            <EmptyState
                                type={searchQuery ? 'no-results' : 'no-deliverables'}
                                searchQuery={searchQuery}
                            />
                        )}
                    </div>
                </div>
            </div>

            {/* Confirmation Modal */}
            {showClearModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl p-6 max-w-md mx-4">
                        <h3 className="text-lg font-bold text-white mb-4">Confirm Clear Deliverables</h3>
                        <p className="text-white/80 mb-6">
                            Are you sure you want to clear all deliverables from the view? This will only clear the local view and won't affect the backend data.
                        </p>
                        <div className="flex gap-3">
                            <button
                                onClick={confirmClearDeliverables}
                                className="flex-1 px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors"
                            >
                                Yes, Clear View
                            </button>
                            <button
                                onClick={cancelClearDeliverables}
                                className="flex-1 px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Success Message */}
            {showSuccessMessage && (
                <div className="fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50">
                    Deliverables cleared from view successfully!
                </div>
            )}
        </div>
    );
}

export default DevelopmentIteration;