import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogPortal, DialogOverlay } from "../ui/dialog";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { format } from "date-fns";
import { useAuth } from "../../context/AuthContext";
import { ProjectService, Project } from "../../services/projects";
import { TeamService, TeamMember } from "../../services/team";
import { LoadingSpinner } from "../ui/loading-spinner";

interface ProjectApprovalDialogProps {
    project: Project;
    isOpen: boolean;
    onClose: () => void;
}

type ApprovalStep = 'team' | 'timeline' | 'documents' | 'review';

export function ProjectApprovalDialog({ project, isOpen, onClose }: ProjectApprovalDialogProps) {
    const { user } = useAuth();
    const [currentStep, setCurrentStep] = useState<ApprovalStep>('team');
    const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Form state
    const [selectedDevs, setSelectedDevs] = useState<string[]>([]);
    const [selectedDesigner, setSelectedDesigner] = useState<string>('');
    const [timeline, setTimeline] = useState({
        startDate: format(new Date(), 'yyyy-MM-dd'),
        endDate: format(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), 'yyyy-MM-dd')
    });
    const [documents, setDocuments] = useState<{
        productDesignDoc?: File;
        technicalDesignDoc?: File;
        todoList?: File;
        customerDocs?: File;
    }>({});

    useEffect(() => {
        const fetchTeamMembers = async () => {
            try {
                setLoading(true);
                const unsubscribe = TeamService.subscribeToTeamMembers(
                    (members) => {
                        setTeamMembers(members);
                        setLoading(false);
                    },
                    (error) => {
                        console.error('Error fetching team members:', error);
                        setError('Failed to load team members. Please try again.');
                        setLoading(false);
                    }
                );

                return () => unsubscribe();
            } catch (error) {
                console.error('Error setting up team members subscription:', error);
                setError('Failed to load team members. Please try again.');
                setLoading(false);
            }
        };

        if (isOpen) {
            fetchTeamMembers();
        }
    }, [isOpen]);

    const developers = teamMembers.filter(member => member.role === 'developer');
    const designers = teamMembers.filter(member => member.role === 'designer');

    const handleFileUpload = async (file: File, type: keyof typeof documents) => {
        setDocuments(prev => ({ ...prev, [type]: file }));
    };

    const validateTeamStep = () => {
        if (!selectedDesigner) {
            setError('Please select a designer');
            return false;
        }
        if (selectedDevs.length === 0) {
            setError('Please select at least one developer');
            return false;
        }
        return true;
    };

    const validateTimelineStep = () => {
        const start = new Date(timeline.startDate);
        const end = new Date(timeline.endDate);
        if (start >= end) {
            setError('End date must be after start date');
            return false;
        }
        return true;
    };

    const validateDocumentsStep = () => {
        if (!documents.productDesignDoc) {
            setError('Please upload a product design document');
            return false;
        }
        if (!documents.technicalDesignDoc) {
            setError('Please upload a technical design document');
            return false;
        }
        return true;
    };

    const handleNext = () => {
        setError(null);
        const steps: ApprovalStep[] = ['team', 'timeline', 'documents', 'review'];
        const currentIndex = steps.indexOf(currentStep);

        // Validate current step
        let isValid = true;
        switch (currentStep) {
            case 'team':
                isValid = validateTeamStep();
                break;
            case 'timeline':
                isValid = validateTimelineStep();
                break;
            case 'documents':
                isValid = validateDocumentsStep();
                break;
        }

        if (isValid && currentIndex < steps.length - 1) {
            setCurrentStep(steps[currentIndex + 1]);
        }
    };

    const handleBack = () => {
        const steps: ApprovalStep[] = ['team', 'timeline', 'documents', 'review'];
        const currentIndex = steps.indexOf(currentStep);
        if (currentIndex > 0) {
            setCurrentStep(steps[currentIndex - 1]);
        }
    };

    const handleApprove = async () => {
        if (!user) {
            setError('You must be logged in to approve projects');
            return;
        }

        // Validate all steps before proceeding
        setError(null);
        if (!validateTeamStep()) return;
        if (!validateTimelineStep()) return;
        if (!validateDocumentsStep()) return;

        setIsSubmitting(true);
        try {
            // Upload documents first
            const uploadedDocs: Record<string, string> = {};
            for (const [key, file] of Object.entries(documents)) {
                if (file) {
                    try {
                        const url = await ProjectService.uploadDocument(project.id, key, file);
                        uploadedDocs[key] = url;
                    } catch (error) {
                        console.error(`Error uploading ${key}:`, error);
                        setError(`Failed to upload ${key}. Please try again.`);
                        return;
                    }
                }
            }

            // Approve project with all data
            await ProjectService.approveProject(project.id, {
                approverId: user.uid,
                assignedTeam: selectedDevs,
                assignedDesigner: selectedDesigner,
                timeline: {
                    startDate: new Date(timeline.startDate),
                    endDate: new Date(timeline.endDate)
                },
                documents: uploadedDocs
            });

            onClose();
        } catch (error) {
            console.error('Error approving project:', error);
            if (error instanceof Error && error.message.includes('permission-denied')) {
                setError('You do not have permission to approve projects. Please contact an administrator.');
            } else if (error instanceof Error && error.message.includes('insufficient permissions')) {
                setError('You do not have sufficient permissions to approve projects. Please contact an administrator.');
            } else {
                setError('Failed to approve project. Please try again.');
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    const renderStep = () => {
        switch (currentStep) {
            case 'team':
                return (
                    <div className="space-y-6">
                        <div>
                            <label className="text-sm font-medium text-white/70 mb-2 block">
                                Select Designer *
                            </label>
                            <Select value={selectedDesigner} onValueChange={setSelectedDesigner}>
                                <SelectTrigger className="bg-white/5 text-white backdrop-blur-sm border-white/10 focus:border-white/20 focus:ring-white/20 transition-colors">
                                    <SelectValue placeholder="Choose a designer..." />
                                </SelectTrigger>
                                <SelectContent className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-lg shadow-2xl z-[1020]">
                                    {designers.map(designer => (
                                        <SelectItem key={designer.id} value={designer.id} className="text-white/90 hover:bg-white/10">
                                            {designer.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div>
                            <label className="text-sm font-medium text-white/70 mb-2 block">
                                Select Developers *
                            </label>
                            {developers.map(dev => (
                                <div key={dev.id} className="flex items-center space-x-2 mb-2">
                                    <input
                                        type="checkbox"
                                        id={dev.id}
                                        checked={selectedDevs.includes(dev.id)}
                                        onChange={(e) => {
                                            if (e.target.checked) {
                                                setSelectedDevs(prev => [...prev, dev.id]);
                                            } else {
                                                setSelectedDevs(prev => prev.filter(id => id !== dev.id));
                                            }
                                        }}
                                        className="rounded border-white/10 bg-white/5 text-white hover:border-white/20 focus:ring-white/20 transition-colors"
                                    />
                                    <label htmlFor={dev.id} className="text-white">
                                        {dev.name}
                                    </label>
                                </div>
                            ))}
                        </div>
                    </div>
                );

            case 'timeline':
                return (
                    <div className="space-y-4">
                        <div>
                            <label className="text-sm font-medium text-white/70 mb-2 block">
                                Start Date *
                            </label>
                            <Input
                                type="date"
                                value={timeline.startDate}
                                onChange={(e) => setTimeline(prev => ({ ...prev, startDate: e.target.value }))}
                                className="bg-white/5 text-white placeholder-white/60 backdrop-blur-sm border-white/10 focus:border-white/20 focus:ring-white/20 transition-colors"
                            />
                        </div>
                        <div>
                            <label className="text-sm font-medium text-white/70 mb-2 block">
                                End Date *
                            </label>
                            <Input
                                type="date"
                                value={timeline.endDate}
                                onChange={(e) => setTimeline(prev => ({ ...prev, endDate: e.target.value }))}
                                className="bg-white/5 text-white placeholder-white/60 backdrop-blur-sm border-white/10 focus:border-white/20 focus:ring-white/20 transition-colors"
                            />
                        </div>
                    </div>
                );

            case 'documents':
                return (
                    <div className="space-y-4">
                        {['productDesignDoc', 'technicalDesignDoc', 'todoList', 'customerDocs'].map((docType) => (
                            <div key={docType}>
                                <label className="text-sm font-medium text-white/70 mb-2 block">
                                    {docType.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())} {docType === 'productDesignDoc' || docType === 'technicalDesignDoc' ? '*' : ''}
                                </label>
                                <Input
                                    type="file"
                                    onChange={(e) => {
                                        const file = e.target.files?.[0];
                                        if (file) {
                                            handleFileUpload(file, docType as keyof typeof documents);
                                        }
                                    }}
                                    className="bg-white/5 text-white placeholder-white/60 backdrop-blur-sm border-white/10 focus:border-white/20 focus:ring-white/20 transition-colors"
                                />
                            </div>
                        ))}
                    </div>
                );

            case 'review':
                return (
                    <div className="space-y-4">
                        <div>
                            <h4 className="font-medium text-white mb-2">Selected Team</h4>
                            <p className="text-white/70">
                                Designer: {designers.find(d => d.id === selectedDesigner)?.name || 'None'}
                            </p>
                            <p className="text-white/70">
                                Developers: {selectedDevs.map(id => developers.find(d => d.id === id)?.name).join(', ')}
                            </p>
                        </div>
                        <div>
                            <h4 className="font-medium text-white mb-2">Timeline</h4>
                            <p className="text-white/70">
                                {format(new Date(timeline.startDate), 'PPP')} to {format(new Date(timeline.endDate), 'PPP')}
                            </p>
                        </div>
                        <div>
                            <h4 className="font-medium text-white mb-2">Documents</h4>
                            <ul className="list-disc list-inside text-white/70">
                                {Object.entries(documents).map(([key, file]) => (
                                    <li key={key}>{file?.name || 'Not uploaded'}</li>
                                ))}
                            </ul>
                        </div>
                    </div>
                );
        }
    };

    if (loading) {
        return (
            <Dialog open={isOpen} onOpenChange={onClose}>
                <DialogContent className="fixed left-[50%] top-[50%] translate-x-[-50%] translate-y-[-50%] bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl text-white shadow-2xl z-[1010] max-h-[90vh] overflow-y-auto p-6 w-[95vw] sm:w-full max-w-2xl">
                    <DialogHeader>
                        <DialogTitle className="text-2xl font-bold text-white">Loading Team Data</DialogTitle>
                        <DialogDescription className="text-white/70">
                            Please wait while we load the team information...
                        </DialogDescription>
                    </DialogHeader>
                    <div className="flex justify-center items-center min-h-[200px]">
                        <LoadingSpinner />
                    </div>
                </DialogContent>
            </Dialog>
        );
    }

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogPortal>
                <DialogOverlay className="fixed inset-0 bg-black/30 backdrop-blur-sm z-[1000]" />
                <DialogContent className="fixed left-[50%] top-[50%] translate-x-[-50%] translate-y-[-50%] bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl text-white shadow-2xl z-[1010] max-h-[90vh] overflow-y-auto p-6 w-[95vw] sm:w-full max-w-2xl">
                    <DialogHeader>
                        <DialogTitle className="text-xl sm:text-2xl font-bold text-white">Approve Project: {project.name}</DialogTitle>
                        <DialogDescription className="text-white/70">
                            {currentStep === 'team' && "Select team members to assign to this project."}
                            {currentStep === 'timeline' && "Set the project timeline."}
                            {currentStep === 'documents' && "Upload required project documents."}
                            {currentStep === 'review' && "Review project approval details."}
                        </DialogDescription>
                    </DialogHeader>

                    {error && (
                        <div className="bg-rose-500/10 border border-rose-500/20 text-rose-200 px-4 py-3 rounded-lg text-sm mb-4">
                            {error}
                        </div>
                    )}

                    <div className="space-y-6">
                        {renderStep()}
                    </div>

                    <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 sm:gap-3 pt-4 sm:pt-6 border-t border-white/10">
                        <Button
                            variant="ghost"
                            onClick={currentStep === 'team' ? onClose : handleBack}
                            className="w-full sm:w-auto bg-white/5 text-white/70 hover:text-white hover:bg-white/10 border border-white/10 transition-colors"
                            disabled={isSubmitting}
                        >
                            {currentStep === 'team' ? 'Cancel' : 'Back'}
                        </Button>
                        {currentStep === 'review' ? (
                            <Button
                                onClick={handleApprove}
                                disabled={isSubmitting}
                                className="w-full sm:w-auto bg-white/5 backdrop-blur-sm text-white hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed border-white/10 hover:border-white/20 transition-colors"
                            >
                                {isSubmitting ? 'Approving Project...' : 'Approve Project'}
                            </Button>
                        ) : (
                            <Button
                                onClick={handleNext}
                                className="w-full sm:w-auto bg-white/5 backdrop-blur-sm text-white hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed border-white/10 hover:border-white/20 transition-colors"
                            >
                                Next
                            </Button>
                        )}
                    </div>
                </DialogContent>
            </DialogPortal>
        </Dialog>
    );
}