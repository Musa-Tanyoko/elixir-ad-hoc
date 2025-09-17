import {
    UserIcon,
    DocumentTextIcon,
    TrashIcon,
    PencilIcon,
    PlusIcon,
    ShoppingCartIcon,
    BuildingLibraryIcon,
    HeartIcon,
    BookOpenIcon,
    HomeIcon,
    TruckIcon,
    ChartBarIcon,
    DevicePhoneMobileIcon,
    RocketLaunchIcon,
    LightBulbIcon,
    BoltIcon,
    WrenchScrewdriverIcon,
    ComputerDesktopIcon,
    StarIcon,
    FireIcon,
    PaintBrushIcon,
    TrophyIcon,
    PuzzlePieceIcon,
    GlobeAltIcon,
    BeakerIcon,
    XMarkIcon
} from '@heroicons/react/24/outline';
import { useState } from 'react';
import { Button } from './ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';
import { useProjectContext } from '../context/ProjectContext';
import DeleteGoalModal from './DeleteGoalModal';

// Add Draft interface
interface Draft {
    id: string;
    title: string;
    description: string;
    icon: string;
    createdAt: string;
}

// Add Cancel Confirmation Modal component
function CancelConfirmationModal({
    isOpen,
    onClose,
    onConfirm
}: {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
}) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[100]">
            <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 max-w-md w-full mx-4">
                <h3
                    className="text-white text-lg mb-4"
                    style={{ fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, sans-serif', fontWeight: '700' }}
                >
                    Cancel Draft?
                </h3>
                <p
                    className="text-white/80 text-sm mb-6"
                    style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: '400' }}
                >
                    Are you sure you want to cancel? All progress will be lost and cannot be recovered.
                </p>
                <div className="flex gap-3 justify-end">
                    <Button
                        onClick={onClose}
                        className="bg-white/10 hover:bg-white/20 border border-white/20 text-white"
                        style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: '500' }}
                    >
                        Continue Editing
                    </Button>
                    <Button
                        onClick={onConfirm}
                        className="bg-red-500/80 hover:bg-red-500 text-white"
                        style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: '500' }}
                    >
                        Cancel Draft
                    </Button>
                </div>
            </div>
        </div>
    );
}

interface RightSidebarProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmitProject: () => void;
    onToggleDraft: (draftId: string, isActive: boolean) => void;
}

export default function RightSidebar({ isOpen, onClose, onSubmitProject, onToggleDraft }: RightSidebarProps) {
    const { projects, projectGoal, goalDate, hasGoal, setProjectGoal, setGoalDate, setProjects, setHasGoal } = useProjectContext();
    const [isEditingGoal, setIsEditingGoal] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [tempGoal, setTempGoal] = useState(projectGoal.toString());
    const [tempDate, setTempDate] = useState(goalDate);

    // Draft creation states
    const [draftTitle, setDraftTitle] = useState('');
    const [draftDescription, setDraftDescription] = useState('');
    const [selectedIcon, setSelectedIcon] = useState('chart');
    const [showCancelModal, setShowCancelModal] = useState(false);
    const [savedDrafts, setSavedDrafts] = useState<Draft[]>([]);
    const [isHovered, setIsHovered] = useState(false);

    // Icon options using Hero Icons
    const iconOptions = [
        { name: 'chart', component: ChartBarIcon },
        { name: 'rocket', component: RocketLaunchIcon },
        { name: 'lightbulb', component: LightBulbIcon },
        { name: 'bolt', component: BoltIcon },
        { name: 'wrench', component: WrenchScrewdriverIcon },
        { name: 'mobile', component: DevicePhoneMobileIcon },
        { name: 'computer', component: ComputerDesktopIcon },
        { name: 'star', component: StarIcon },
        { name: 'fire', component: FireIcon },
        { name: 'paintbrush', component: PaintBrushIcon },
        { name: 'shopping', component: ShoppingCartIcon },
        { name: 'trophy', component: TrophyIcon },
        { name: 'puzzle', component: PuzzlePieceIcon },
        { name: 'globe', component: GlobeAltIcon },
        { name: 'beaker', component: BeakerIcon },
        { name: 'heart', component: HeartIcon }
    ];

    const handleSaveGoal = () => {
        const goalNumber = parseInt(tempGoal);
        if (!isNaN(goalNumber) && goalNumber > 0 && tempDate) {
            setProjectGoal(goalNumber);
            setGoalDate(tempDate);
            setHasGoal(true);
            setIsEditingGoal(false);
        }
    };

    const handleCancelGoal = () => {
        setTempGoal(projectGoal.toString());
        setTempDate(goalDate);
        setIsEditingGoal(false);
    };

    const handleDeleteGoal = () => {
        setHasGoal(false);
        setIsDeleteModalOpen(false);
    };

    // Draft functions
    const handleSaveDraft = () => {
        if (draftTitle.trim() || draftDescription.trim()) {
            const newDraft: Draft = {
                id: Date.now().toString(),
                title: draftTitle.trim() || 'Untitled Draft',
                description: draftDescription.trim() || 'No description',
                icon: selectedIcon,
                createdAt: new Date().toISOString()
            };
            setSavedDrafts(prev => [...prev, newDraft]);
        }
        // Clear form
        setDraftTitle('');
        setDraftDescription('');
        setSelectedIcon('chart');
    };

    const handlePushProject = () => {
        if (draftTitle.trim()) {
            const newProject = {
                id: projects.length + 1,
                name: draftTitle, // Changed from 'title' to 'name' to match backend schema
                description: draftDescription,
                status: 'Waiting For Approval',
                statusColor: 'bg-orange-500',
                image: selectedIcon,
                deliverables: []
            };

            setProjects([...projects, newProject]);

            // Clear form
            setDraftTitle('');
            setDraftDescription('');
            setSelectedIcon('chart');

            // Notify parent
            onSubmitProject();
        }
    };

    const handleCancelDraft = () => {
        if (draftTitle.trim() || draftDescription.trim()) {
            setShowCancelModal(true);
        } else {
            // If no content, just clear
            setDraftTitle('');
            setDraftDescription('');
            setSelectedIcon('chart');
        }
    };

    const handleConfirmCancel = () => {
        setDraftTitle('');
        setDraftDescription('');
        setSelectedIcon('chart');
        setShowCancelModal(false);
    };

    const currentProjectCount = projects.filter(project =>
        project.status === 'Launched' || project.status === 'Development' || project.status === 'Waiting For Approval'
    ).length;

    const progressPercentage = hasGoal ? Math.min((currentProjectCount / projectGoal) * 100, 100) : 0;

    // Format date for display
    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const effectivelyExpanded = isOpen || isHovered;

    const handleMouseEnter = () => {
        setIsHovered(true);
    };

    const handleMouseLeave = () => {
        setIsHovered(false);
    };

    const handleToggle = () => {
        if (isOpen) {
            onClose();
            setIsHovered(false);
        }
    };

    return (
        <>
            {/* Overlay when sidebar is open */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
                    onClick={onClose}
                />
            )}

            {/* Sidebar */}
            <div
                className={`
                    fixed top-0 right-0 h-full z-50 border-l border-white/10 
                    flex flex-col py-6 transition-all duration-500 ease-out
                    ${isOpen ? 'w-80 backdrop-blur-2xl shadow-2xl' : 'w-0'}
                `}
                style={{
                    background: 'linear-gradient(135deg, rgba(17,7,42,0.95) 0%, rgba(17,7,42,0.85) 15%, rgba(60,20,80,0.8) 35%, rgba(80,30,95,0.75) 55%, rgba(110,3,118,0.75) 75%, rgba(110,3,118,0.9) 100%)',
                    backdropFilter: 'blur(50px) saturate(130%) brightness(0.85)',
                    boxShadow: '0 15px 60px rgba(0, 0, 0, 0.8), inset 0 1px 0 rgba(255, 255, 255, 0.12), inset 0 0 40px rgba(17,7,42,0.4), 0 0 0 1px rgba(110,3,118,0.3)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    willChange: 'width',
                    overflow: 'hidden'
                }}
            >
                <div className={`w-80 ${isOpen ? 'opacity-100' : 'opacity-0'} transition-opacity duration-300`}>
                    {/* Close Button */}
                    <div className="flex justify-end px-6 mb-8">
                        <button
                            onClick={handleToggle}
                            className="p-2 text-white/60 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                        >
                            <XMarkIcon className="w-5 h-5" />
                        </button>
                    </div>

                    <div className="h-full overflow-y-auto px-6">
                        {/* Project Goal Card */}
                        <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 mb-6">
                            {!hasGoal ? (
                                <div>
                                    <h3
                                        className="text-white text-lg mb-4"
                                        style={{ fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, sans-serif', fontWeight: '700' }}
                                    >
                                        Set Your Goal
                                    </h3>
                                    <p
                                        className="text-white/70 text-sm mb-4"
                                        style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: '400' }}
                                    >
                                        Set a project goal to track your progress
                                    </p>
                                    <Button
                                        onClick={() => setIsEditingGoal(true)}
                                        className="w-full bg-purple-600 hover:bg-purple-700 text-white"
                                        style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: '500' }}
                                    >
                                        <PlusIcon className="w-4 h-4 mr-2" />
                                        Create Goal
                                    </Button>
                                </div>
                            ) : isEditingGoal ? (
                                <div>
                                    <h3
                                        className="text-white text-lg mb-4"
                                        style={{ fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, sans-serif', fontWeight: '700' }}
                                    >
                                        Edit Goal
                                    </h3>
                                    <div className="space-y-4">
                                        <div>
                                            <label
                                                className="text-white/80 text-sm block mb-2"
                                                style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: '500' }}
                                            >
                                                Project Goal
                                            </label>
                                            <input
                                                type="number"
                                                value={tempGoal}
                                                onChange={(e) => setTempGoal(e.target.value)}
                                                className="w-full bg-white/5 border border-white/20 rounded-lg px-3 py-2 text-white placeholder-white/50"
                                                style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: '400' }}
                                                placeholder="Enter number of projects"
                                                min="1"
                                            />
                                        </div>
                                        <div>
                                            <label
                                                className="text-white/80 text-sm block mb-2"
                                                style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: '500' }}
                                            >
                                                Target Date
                                            </label>
                                            <input
                                                type="date"
                                                value={tempDate}
                                                onChange={(e) => setTempDate(e.target.value)}
                                                className="w-full bg-white/5 border border-white/20 rounded-lg px-3 py-2 text-white"
                                                style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: '400' }}
                                            />
                                        </div>
                                        <div className="flex gap-2">
                                            <Button
                                                onClick={handleSaveGoal}
                                                className="flex-1 bg-green-600 hover:bg-green-700 text-white"
                                                style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: '500' }}
                                            >
                                                Save Goal
                                            </Button>
                                            <Button
                                                onClick={handleCancelGoal}
                                                className="flex-1 bg-white/10 hover:bg-white/20 border border-white/20 text-white"
                                                style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: '500' }}
                                            >
                                                Cancel
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div>
                                    <div className="flex items-center justify-between mb-4">
                                        <h3
                                            className="text-white text-lg"
                                            style={{ fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, sans-serif', fontWeight: '700' }}
                                        >
                                            Project Goal
                                        </h3>
                                        <div className="flex gap-2">
                                            <TooltipProvider>
                                                <Tooltip>
                                                    <TooltipTrigger asChild>
                                                        <Button
                                                            onClick={() => setIsEditingGoal(true)}
                                                            className="w-8 h-8 p-0 bg-white/10 hover:bg-white/20 border border-white/20 text-white"
                                                        >
                                                            <PencilIcon className="w-4 h-4" />
                                                        </Button>
                                                    </TooltipTrigger>
                                                    <TooltipContent>
                                                        <p>Edit Goal</p>
                                                    </TooltipContent>
                                                </Tooltip>
                                            </TooltipProvider>
                                            <TooltipProvider>
                                                <Tooltip>
                                                    <TooltipTrigger asChild>
                                                        <Button
                                                            onClick={() => setIsDeleteModalOpen(true)}
                                                            className="w-8 h-8 p-0 bg-red-500/20 hover:bg-red-500/30 border border-red-500/30 text-red-400"
                                                        >
                                                            <TrashIcon className="w-4 h-4" />
                                                        </Button>
                                                    </TooltipTrigger>
                                                    <TooltipContent>
                                                        <p>Delete Goal</p>
                                                    </TooltipContent>
                                                </Tooltip>
                                            </TooltipProvider>
                                        </div>
                                    </div>
                                    <div className="space-y-3">
                                        <div className="flex justify-between">
                                            <span
                                                className="text-white/70 text-sm"
                                                style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: '400' }}
                                            >
                                                Progress
                                            </span>
                                            <span
                                                className="text-white text-sm"
                                                style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: '600' }}
                                            >
                                                {currentProjectCount}/{projectGoal}
                                            </span>
                                        </div>
                                        <div className="w-full bg-white/10 rounded-full h-2">
                                            <div
                                                className="bg-gradient-to-r from-purple-500 to-blue-500 h-2 rounded-full transition-all duration-500 ease-out"
                                                style={{ width: `${progressPercentage}%` }}
                                            />
                                        </div>
                                        <div className="flex justify-between">
                                            <span
                                                className="text-white/50 text-xs"
                                                style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: '400' }}
                                            >
                                                Target: {formatDate(goalDate)}
                                            </span>
                                            <span
                                                className="text-white/70 text-xs"
                                                style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: '500' }}
                                            >
                                                {progressPercentage.toFixed(1)}% Complete
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Create Draft Card */}
                        <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 mb-6">
                            <div className="mb-4">
                                <h3
                                    className="text-white text-lg flex items-center gap-2"
                                    style={{ fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, sans-serif', fontWeight: '700' }}
                                >
                                    <PlusIcon className="w-5 h-5" />
                                    Create Draft
                                </h3>
                            </div>

                            <div className="space-y-4">
                                {/* Icon Selection */}
                                <div>
                                    <label
                                        className="text-white/80 text-sm block mb-2"
                                        style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: '500' }}
                                    >
                                        Project Icon
                                    </label>
                                    <div className="grid grid-cols-8 gap-2">
                                        {iconOptions.map((iconOption) => {
                                            const IconComponent = iconOption.component;
                                            return (
                                                <button
                                                    key={iconOption.name}
                                                    onClick={() => setSelectedIcon(iconOption.name)}
                                                    className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${selectedIcon === iconOption.name
                                                        ? 'bg-purple-600 border-2 border-purple-400'
                                                        : 'bg-white/5 hover:bg-white/10 border border-white/20'
                                                        }`}
                                                >
                                                    <IconComponent className="w-4 h-4 text-white" />
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Title Input */}
                                <div>
                                    <label
                                        className="text-white/80 text-sm block mb-2"
                                        style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: '500' }}
                                    >
                                        Project Title
                                    </label>
                                    <input
                                        type="text"
                                        value={draftTitle}
                                        onChange={(e) => setDraftTitle(e.target.value)}
                                        className="w-full bg-white/5 border border-white/20 rounded-lg px-3 py-2 text-white placeholder-white/50"
                                        style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: '400' }}
                                        placeholder="Enter project title"
                                        maxLength={50}
                                    />
                                </div>

                                {/* Description Input */}
                                <div>
                                    <label
                                        className="text-white/80 text-sm block mb-2"
                                        style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: '500' }}
                                    >
                                        Description
                                    </label>
                                    <textarea
                                        value={draftDescription}
                                        onChange={(e) => setDraftDescription(e.target.value)}
                                        className="w-full bg-white/5 border border-white/20 rounded-lg px-3 py-2 text-white placeholder-white/50 resize-none"
                                        style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: '400' }}
                                        placeholder="Brief project description"
                                        rows={3}
                                        maxLength={200}
                                    />
                                </div>

                                {/* Action Buttons */}
                                <div className="flex gap-2">
                                    <Button
                                        onClick={handlePushProject}
                                        disabled={!draftTitle.trim()}
                                        className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-white/5 disabled:text-white/50 text-white"
                                        style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: '500' }}
                                    >
                                        Push
                                    </Button>
                                    <Button
                                        onClick={handleCancelDraft}
                                        className="flex-1 bg-red-500/80 hover:bg-red-500 text-white"
                                        style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: '500' }}
                                    >
                                        Cancel
                                    </Button>
                                </div>
                            </div>
                        </div>

                        {/* Saved Drafts */}
                        {savedDrafts.length > 0 && (
                            <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6">
                                <h3
                                    className="text-white text-lg mb-4 flex items-center gap-2"
                                    style={{ fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, sans-serif', fontWeight: '700' }}
                                >
                                    <DocumentTextIcon className="w-5 h-5" />
                                    Saved Drafts ({savedDrafts.length})
                                </h3>
                                <div className="space-y-3 max-h-60 overflow-y-auto">
                                    {savedDrafts.map((draft) => (
                                        <div key={draft.id} className="flex items-start gap-3">
                                            <div className="text-lg flex-shrink-0">{draft.icon}</div>
                                            <div className="flex-1">
                                                <p
                                                    className="text-white/80 text-sm"
                                                    style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: '500' }}
                                                >
                                                    {draft.title}
                                                </p>
                                                <p
                                                    className="text-white/50 text-xs"
                                                    style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: '400' }}
                                                >
                                                    {new Date(draft.createdAt).toLocaleDateString()}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Modals */}
                <DeleteGoalModal
                    isOpen={isDeleteModalOpen}
                    onClose={() => setIsDeleteModalOpen(false)}
                    onConfirm={handleDeleteGoal}
                />

                <CancelConfirmationModal
                    isOpen={showCancelModal}
                    onClose={() => setShowCancelModal(false)}
                    onConfirm={handleConfirmCancel}
                />
            </div>
        </>
    );
} 