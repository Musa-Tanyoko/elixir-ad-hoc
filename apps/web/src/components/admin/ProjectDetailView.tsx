// @ts-nocheck
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ProjectService } from '../../services/projects';
import { useTeamData } from '../../hooks/useTeamData';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../../components/ui/dialog';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Select } from '../../components/ui/select';
import { Textarea } from '../../components/ui/textarea';
import { format } from 'date-fns';
import { CheckCircle, XCircle, Upload, Calendar, Users } from 'lucide-react';

interface ProjectDetailViewProps {
    project: any;
    isOpen: boolean;
    onClose: () => void;
}

export function ProjectDetailView({ project, isOpen, onClose }: ProjectDetailViewProps) {
    const navigate = useNavigate();
    const { teamMembers } = useTeamData();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [denialReason, setDenialReason] = useState('');
    const [showDenialDialog, setShowDenialDialog] = useState(false);
    const [approvalData, setApprovalData] = useState({
        designerId: '',
        devIds: [] as string[],
        startDate: '',
        endDate: '',
        productDesignDoc: null as File | null,
        technicalDesignDoc: null as File | null,
        todoList: null as File | null,
        customerDocs: null as File | null
    });

    const designers = teamMembers.filter(member => member.role === 'designer');
    const developers = teamMembers.filter(member => member.role === 'developer');

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>, field: keyof typeof approvalData) => {
        const file = event.target.files?.[0];
        if (file) {
            setApprovalData(prev => ({ ...prev, [field]: file }));
        }
    };

    const handleApprove = async () => {
        try {
            setIsSubmitting(true);

            // Upload documents
            const uploadTasks = [];
            if (approvalData.productDesignDoc) {
                uploadTasks.push(
                    ProjectService.uploadDocument(
                        project.id,
                        'product_design',
                        approvalData.productDesignDoc
                    )
                );
            }
            if (approvalData.technicalDesignDoc) {
                uploadTasks.push(
                    ProjectService.uploadDocument(
                        project.id,
                        'technical_design',
                        approvalData.technicalDesignDoc
                    )
                );
            }
            if (approvalData.todoList) {
                uploadTasks.push(
                    ProjectService.uploadDocument(
                        project.id,
                        'todo_list',
                        approvalData.todoList
                    )
                );
            }
            if (approvalData.customerDocs) {
                uploadTasks.push(
                    ProjectService.uploadDocument(
                        project.id,
                        'customer_docs',
                        approvalData.customerDocs
                    )
                );
            }

            const [productDesignUrl, technicalDesignUrl, todoListUrl, customerDocsUrl] =
                await Promise.all(uploadTasks);

            // Approve project
            await ProjectService.approveProject(project.id, {
                designerId: approvalData.designerId,
                devIds: approvalData.devIds,
                timeline: {
                    startDate: new Date(approvalData.startDate),
                    endDate: new Date(approvalData.endDate)
                },
                documents: {
                    productDesignDoc: productDesignUrl,
                    technicalDesignDoc: technicalDesignUrl,
                    todoList: todoListUrl,
                    customerDocs: customerDocsUrl
                }
            });

            onClose();
            navigate('/admin/projects');
        } catch (error) {
            console.error('Error approving project:', error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDeny = async () => {
        if (!denialReason.trim()) return;

        try {
            setIsSubmitting(true);
            await ProjectService.denyProject(project.id, {
                reason: denialReason
            });
            setShowDenialDialog(false);
            onClose();
            navigate('/admin/projects');
        } catch (error) {
            console.error('Error denying project:', error);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <>
            <Dialog open={isOpen} onOpenChange={onClose}>
                <DialogContent className="!bg-gradient-to-br !from-[#11072a]/95 !to-[#6e0376]/95 backdrop-blur-xl border-white/20 text-white shadow-2xl max-w-4xl max-h-[90vh] overflow-y-auto p-6">
                    <DialogHeader>
                        <div className="flex items-center gap-4">
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={onClose}
                                className="text-white/70 hover:text-white hover:bg-white/10"
                            >
                                ← Back to Projects
                            </Button>
                            <DialogTitle>Project Review - {project.name}</DialogTitle>
                        </div>
                    </DialogHeader>

                    <div className="space-y-6 py-4">
                        {/* Project Details */}
                        <div className="space-y-4">
                            <div className="bg-white/5 rounded-xl p-6">
                                <h3 className="text-lg font-semibold mb-2">Project Details</h3>
                                <div className="space-y-2">
                                    <p><span className="text-white/50">Client:</span> {project.clientName}</p>
                                    <p><span className="text-white/50">Description:</span> {project.description}</p>
                                    <p><span className="text-white/50">Submitted:</span> {format(project.createdAt.toDate(), 'PPP')}</p>
                                    <p><span className="text-white/50">Status:</span> <span className={`${project.status === 'development' ? 'text-emerald-400' :
                                        project.status === 'denied' ? 'text-rose-400' :
                                            project.status === 'completed' ? 'text-blue-400' :
                                                'text-yellow-400'
                                        }`}>{project.status?.charAt(0).toUpperCase() + project.status?.slice(1)}</span></p>
                                    {project.status === 'denied' && (
                                        <div className="mt-4 bg-rose-500/10 border border-rose-500/20 rounded-lg p-4">
                                            <h4 className="text-rose-200 font-medium mb-2">Denial Reason:</h4>
                                            <p className="text-rose-100/80">{project.denialReason}</p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="bg-white/5 rounded-xl p-6">
                                <h3 className="text-lg font-semibold mb-2">Requirements</h3>
                                <div className="space-y-2 text-white/70">
                                    {project.requirements?.map((req: string, index: number) => (
                                        <p key={index}>• {req}</p>
                                    ))}
                                </div>
                            </div>

                            <div className="bg-white/5 rounded-xl p-6">
                                <h3 className="text-lg font-semibold mb-2">User Story</h3>
                                <p className="text-white/70">{project.userStory}</p>
                            </div>

                            {project.status === 'development' && (
                                <div className="bg-white/5 rounded-xl p-6">
                                    <h3 className="text-lg font-semibold mb-4">Development Progress</h3>
                                    <div className="space-y-6">
                                        {project.features?.map((feature: any, index: number) => (
                                            <div key={index} className="space-y-3">
                                                <div className="flex items-center justify-between">
                                                    <h4 className="font-medium text-white">{feature.title}</h4>
                                                    <span className={`px-3 py-1 rounded-full text-sm ${feature.status === 'approved' ? 'bg-emerald-500/20 text-emerald-300' :
                                                        feature.status === 'rejected' ? 'bg-rose-500/20 text-rose-300' :
                                                            'bg-yellow-500/20 text-yellow-300'
                                                        }`}>
                                                        {feature.status?.charAt(0).toUpperCase() + feature.status?.slice(1)}
                                                    </span>
                                                </div>
                                                <p className="text-white/70">{feature.description}</p>
                                                {feature.demoLink && (
                                                    <a
                                                        href={feature.demoLink}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="inline-flex items-center text-indigo-400 hover:text-indigo-300 transition-colors"
                                                    >
                                                        <span className="mr-2">View Demo</span>
                                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                                        </svg>
                                                    </a>
                                                )}
                                                <div className="w-full bg-black/20 rounded-full h-2">
                                                    <div
                                                        className={`h-2 rounded-full ${feature.status === 'approved' ? 'bg-emerald-500' :
                                                            feature.status === 'rejected' ? 'bg-rose-500' :
                                                                'bg-yellow-500'
                                                            }`}
                                                        style={{ width: `${feature.progress || 0}%` }}
                                                    />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Team Assignment */}
                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold">Team Assignment</h3>

                            <div>
                                <label className="block text-sm font-medium text-white/70 mb-2">
                                    Assign Designer
                                </label>
                                <Select
                                    value={approvalData.designerId}
                                    onValueChange={(value) => setApprovalData(prev => ({ ...prev, designerId: value }))}
                                    className="!bg-[#000000]/70 !text-white !placeholder-white/60 backdrop-blur-sm border-white/20 focus:border-white/40 focus:ring-white/40 transition-colors"
                                >
                                    <option value="">Select Designer</option>
                                    {designers.map(designer => (
                                        <option key={designer.id} value={designer.id}>
                                            {designer.name}
                                        </option>
                                    ))}
                                </Select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-white/70 mb-2">
                                    Assign Developers
                                </label>
                                <Select
                                    multiple
                                    value={approvalData.devIds}
                                    onChange={(e) => {
                                        const selected = Array.from(e.target.selectedOptions, option => option.value);
                                        setApprovalData(prev => ({ ...prev, devIds: selected }));
                                    }}
                                    className="!bg-[#000000]/70 !text-white !placeholder-white/60 backdrop-blur-sm border-white/20 focus:border-white/40 focus:ring-white/40 transition-colors"
                                >
                                    {developers.map(dev => (
                                        <option key={dev.id} value={dev.id}>
                                            {dev.name}
                                        </option>
                                    ))}
                                </Select>
                            </div>
                        </div>

                        {/* Timeline */}
                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold">Project Timeline</h3>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-white/70 mb-2">
                                        Start Date
                                    </label>
                                    <Input
                                        type="date"
                                        value={approvalData.startDate}
                                        onChange={(e) => setApprovalData(prev => ({ ...prev, startDate: e.target.value }))}
                                        className="!bg-[#000000]/70 !text-white !placeholder-white/60 backdrop-blur-sm border-white/20 focus:border-white/40 focus:ring-white/40 transition-colors"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-white/70 mb-2">
                                        End Date
                                    </label>
                                    <Input
                                        type="date"
                                        value={approvalData.endDate}
                                        onChange={(e) => setApprovalData(prev => ({ ...prev, endDate: e.target.value }))}
                                        className="!bg-[#000000]/70 !text-white !placeholder-white/60 backdrop-blur-sm border-white/20 focus:border-white/40 focus:ring-white/40 transition-colors"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Document Uploads */}
                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold">Required Documentation</h3>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-white/70 mb-2">
                                        Product Design Document
                                    </label>
                                    <div className="flex items-center gap-2">
                                        <Input
                                            type="file"
                                            onChange={(e) => handleFileChange(e, 'productDesignDoc')}
                                            className="!bg-[#000000]/70 !text-white !placeholder-white/60 backdrop-blur-sm border-white/20 focus:border-white/40 focus:ring-white/40 transition-colors"
                                            accept=".pdf,.doc,.docx"
                                        />
                                        {approvalData.productDesignDoc && (
                                            <CheckCircle className="w-5 h-5 text-emerald-500" />
                                        )}
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-white/70 mb-2">
                                        Technical Design Document
                                    </label>
                                    <div className="flex items-center gap-2">
                                        <Input
                                            type="file"
                                            onChange={(e) => handleFileChange(e, 'technicalDesignDoc')}
                                            className="!bg-[#000000]/70 !text-white !placeholder-white/60 backdrop-blur-sm border-white/20 focus:border-white/40 focus:ring-white/40 transition-colors"
                                            accept=".pdf,.doc,.docx"
                                        />
                                        {approvalData.technicalDesignDoc && (
                                            <CheckCircle className="w-5 h-5 text-emerald-500" />
                                        )}
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-white/70 mb-2">
                                        To-Do List
                                    </label>
                                    <div className="flex items-center gap-2">
                                        <Input
                                            type="file"
                                            onChange={(e) => handleFileChange(e, 'todoList')}
                                            className="!bg-[#000000]/70 !text-white !placeholder-white/60 backdrop-blur-sm border-white/20 focus:border-white/40 focus:ring-white/40 transition-colors"
                                            accept=".pdf,.doc,.docx,.txt"
                                        />
                                        {approvalData.todoList && (
                                            <CheckCircle className="w-5 h-5 text-emerald-500" />
                                        )}
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-white/70 mb-2">
                                        Customer Documentation
                                    </label>
                                    <div className="flex items-center gap-2">
                                        <Input
                                            type="file"
                                            onChange={(e) => handleFileChange(e, 'customerDocs')}
                                            className="!bg-[#000000]/70 !text-white !placeholder-white/60 backdrop-blur-sm border-white/20 focus:border-white/40 focus:ring-white/40 transition-colors"
                                            accept=".pdf,.doc,.docx"
                                        />
                                        {approvalData.customerDocs && (
                                            <CheckCircle className="w-5 h-5 text-emerald-500" />
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex justify-end gap-3 pt-4">
                            <Button
                                onClick={() => setShowDenialDialog(true)}
                                className="bg-rose-500/20 text-rose-300 hover:bg-rose-500/30"
                                disabled={isSubmitting}
                            >
                                <XCircle className="w-4 h-4 mr-2" />
                                Deny Project
                            </Button>
                            <Button
                                onClick={handleApprove}
                                className="bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30"
                                disabled={isSubmitting || !approvalData.designerId || approvalData.devIds.length === 0}
                            >
                                <CheckCircle className="w-4 h-4 mr-2" />
                                Approve Project
                            </Button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>

            {/* Denial Reason Dialog */}
            <Dialog open={showDenialDialog} onOpenChange={setShowDenialDialog}>
                <DialogContent className="!bg-gradient-to-br !from-[#11072a]/95 !to-[#6e0376]/95 backdrop-blur-xl border-white/20 text-white shadow-2xl max-h-[90vh] overflow-y-auto p-6">
                    <DialogHeader>
                        <DialogTitle>Deny Project - Reason Required</DialogTitle>
                    </DialogHeader>

                    <div className="space-y-4 py-4">
                        <Textarea
                            value={denialReason}
                            onChange={(e) => setDenialReason(e.target.value)}
                            placeholder="Please provide a reason for denying this project..."
                            className="!bg-[#000000]/70 !text-white !placeholder-white/60 backdrop-blur-sm border-white/20 focus:border-white/40 focus:ring-white/40 transition-colors"
                            rows={4}
                        />

                        <div className="flex justify-end gap-3">
                            <Button
                                variant="ghost"
                                onClick={() => setShowDenialDialog(false)}
                                className="text-white/70 hover:text-white hover:bg-white/10"
                                disabled={isSubmitting}
                            >
                                Cancel
                            </Button>
                            <Button
                                onClick={handleDeny}
                                className="bg-rose-500/20 text-rose-300 hover:bg-rose-500/30"
                                disabled={!denialReason.trim() || isSubmitting}
                            >
                                {isSubmitting ? 'Denying...' : 'Confirm Denial'}
                            </Button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}

