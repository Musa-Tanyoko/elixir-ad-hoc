// @ts-nocheck
import { useState } from 'react';
import { ProjectService } from '../../services/projects';
import { Button } from '../../components/ui/button';
import { Textarea } from '../../components/ui/textarea';
import { Input } from '../../components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../../components/ui/dialog';
import { Select } from '../../components/ui/select';
import { useTeamData } from '../../hooks/useTeamData';
import { format } from 'date-fns';
import { Upload, CheckCircle, XCircle, Calendar } from 'lucide-react';

interface ProjectApprovalProps {
    project: any;
    onClose: () => void;
    isOpen: boolean;
}

export function ProjectApproval({ project, onClose, isOpen }: ProjectApprovalProps) {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [approvalData, setApprovalData] = useState({
        timeline: '',
        designerId: '',
        devIds: [] as string[],
        productDesignDoc: null as File | null,
        technicalDesignDoc: null as File | null,
        todoList: null as File | null,
        customerDocs: null as File | null
    });
    const [denialReason, setDenialReason] = useState('');
    const [showDenialDialog, setShowDenialDialog] = useState(false);
    const { teamMembers } = useTeamData();

    const designers = teamMembers.filter(member => member.role === 'designer');
    const developers = teamMembers.filter(member => member.role === 'developer');

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>, field: keyof typeof approvalData) => {
        const file = event.target.files?.[0];
        if (file) {
            setApprovalData(prev => ({ ...prev, [field]: file }));
        }
    };

    const handleApprove = async () => {
        setIsSubmitting(true);
        try {
            // Upload documents to Firebase Storage
            const docs = {
                productDesign: approvalData.productDesignDoc,
                technicalDesign: approvalData.technicalDesignDoc,
                todoList: approvalData.todoList,
                customerDocs: approvalData.customerDocs
            };

            // Approve project with all data
            await ProjectService.approveProject(project.id, {
                // @ts-ignore
                timeline: approvalData.timeline,
                designerId: approvalData.designerId,
                devIds: approvalData.devIds,
                // @ts-ignore
                documents: docs,
                approverId: 'current-user-id' // Replace with actual user ID
            });

            // Notify assigned team members
            await ProjectService.notifyTeamMembers({
                projectId: project.id,
                // @ts-ignore
                designerId: approvalData.designerId,
                devIds: approvalData.devIds,
                projectTitle: project.name
            });

            onClose();
        } catch (error) {
            console.error('Error approving project:', error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDeny = async () => {
        if (!denialReason.trim()) return;

        setIsSubmitting(true);
        try {
            // @ts-ignore
            await ProjectService.denyProject(project.id, denialReason);
            setShowDenialDialog(false);
            onClose();
        } catch (error) {
            console.error('Error denying project:', error);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <>
            <Dialog open={isOpen} onOpenChange={onClose}>
                <DialogContent className="bg-[#0F0B1E]/95 backdrop-blur-xl border-white/10 text-white">
                    <DialogHeader>
                        <DialogTitle>Project Approval - {project.name}</DialogTitle>
                    </DialogHeader>

                    <div className="space-y-6 py-4">
                        {/* Project Details */}
                        <div className="space-y-2">
                            <h3 className="text-lg font-semibold">Project Details</h3>
                            <p className="text-white/70">{project.description}</p>
                            <div className="grid grid-cols-2 gap-4 text-sm text-white/50">
                                <div>
                                    <span className="block font-medium">Client</span>
                                    {project.clientName}
                                </div>
                                <div>
                                    <span className="block font-medium">Submitted</span>
                                    {format(project.createdAt.toDate(), 'MMM d, yyyy')}
                                </div>
                            </div>
                        </div>

                        {/* Timeline */}
                        <div>
                            <label className="block text-sm font-medium text-white/70 mb-2">
                                Project Timeline
                            </label>
                            <Input
                                type="date"
                                value={approvalData.timeline}
                                onChange={(e) => setApprovalData(prev => ({ ...prev, timeline: e.target.value }))}
                                className="bg-white/5 border-white/10 text-white"
                            />
                        </div>

                        {/* Team Assignment */}
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-white/70 mb-2">
                                    Assign Designer
                                </label>
                                <Select
                                    value={approvalData.designerId}
                                    onValueChange={(value) => setApprovalData(prev => ({ ...prev, designerId: value }))}
                                    className="bg-white/5 border-white/10 text-white"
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
                                    className="bg-white/5 border-white/10 text-white"
                                >
                                    {developers.map(dev => (
                                        <option key={dev.id} value={dev.id}>
                                            {dev.name}
                                        </option>
                                    ))}
                                </Select>
                            </div>
                        </div>

                        {/* Document Uploads */}
                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold">Required Documents</h3>

                            <div>
                                <label className="block text-sm font-medium text-white/70 mb-2">
                                    Product Design Document
                                </label>
                                <div className="flex items-center gap-2">
                                    <Input
                                        type="file"
                                        onChange={(e) => handleFileChange(e, 'productDesignDoc')}
                                        className="bg-white/5 border-white/10 text-white"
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
                                        className="bg-white/5 border-white/10 text-white"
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
                                        className="bg-white/5 border-white/10 text-white"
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
                                        className="bg-white/5 border-white/10 text-white"
                                        accept=".pdf,.doc,.docx"
                                    />
                                    {approvalData.customerDocs && (
                                        <CheckCircle className="w-5 h-5 text-emerald-500" />
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex justify-end gap-3">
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
                                disabled={isSubmitting}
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
                <DialogContent className="bg-[#0F0B1E]/95 backdrop-blur-xl border-white/10 text-white">
                    <DialogHeader>
                        <DialogTitle>Deny Project - Reason Required</DialogTitle>
                    </DialogHeader>

                    <div className="space-y-4 py-4">
                        <Textarea
                            value={denialReason}
                            onChange={(e) => setDenialReason(e.target.value)}
                            placeholder="Please provide a reason for denying this project..."
                            className="bg-white/5 border-white/10 text-white"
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

