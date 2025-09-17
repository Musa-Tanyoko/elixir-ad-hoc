import { useState } from 'react';
import { useTeamData } from '../../hooks/useTeamData';
import { TeamService } from '../../services/team';
import { LoadingSpinner } from '../ui/loading-spinner';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogPortal, DialogOverlay } from '../../components/ui/dialog';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { TeamMemberButton } from './TeamMemberButton';
import { useParams } from 'react-router-dom';
import { useProject } from '../../hooks/useProject';

export default function TeamPanel() {
    const { projectId } = useParams();
    const { project } = useProject(projectId);
    const { members, loading, error } = useTeamData();
    const { isAdmin, isAuthReady } = useAdminAuth();
    const [isAddingMember, setIsAddingMember] = useState(false);
    const [newMember, setNewMember] = useState({
        name: '',
        email: '',
        role: '',
        skills: ''
    });
    const [addError, setAddError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const validateEmail = (email: string) => {
        const emailRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        return emailRegex.test(email);
    };

    const validateName = (name: string) => {
        return name.trim().length >= 2 && name.trim().length <= 50;
    };

    const validateRole = (role: string) => {
        const validRoles = ['developer', 'designer', 'manager', 'admin', 'tester', 'analyst'];
        return validRoles.includes(role.toLowerCase());
    };

    const validateSkills = (skills: string) => {
        const skillList = skills.split(',').map(skill => skill.trim()).filter(Boolean);
        return skillList.every(skill => skill.length >= 2 && skill.length <= 30);
    };

    const handleAddMember = async () => {
        try {
            setAddError(null);
            setIsSubmitting(true);

            // Validate name
            if (!newMember.name || !validateName(newMember.name)) {
                setAddError('Name must be between 2 and 50 characters');
                return;
            }

            // Validate email
            if (!newMember.email || !validateEmail(newMember.email)) {
                setAddError('Please enter a valid email address');
                return;
            }

            // Validate role
            if (!newMember.role || !validateRole(newMember.role)) {
                setAddError('Please select a valid role (developer, designer, manager, admin, tester, analyst)');
                return;
            }

            // Validate skills
            if (newMember.skills && !validateSkills(newMember.skills)) {
                setAddError('Each skill must be between 2 and 30 characters');
                return;
            }

            const skills = newMember.skills.split(',').map(skill => skill.trim()).filter(Boolean);

            await TeamService.addTeamMember({
                name: newMember.name.trim(),
                email: newMember.email.toLowerCase().trim(),
                role: newMember.role.toLowerCase().trim(),
                status: 'active',
                skills: skills
            });

            setIsAddingMember(false);
            setNewMember({ name: '', email: '', role: '', skills: '' });
        } catch (error) {
            console.error('Error adding team member:', error);
            if (error instanceof Error && error.message.includes('permission-denied')) {
                setAddError('You need admin permissions to add team members. Please use a @hytel.io email address.');
            } else {
                setAddError(error instanceof Error ? error.message : 'Failed to add team member');
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleAssignMember = async (memberId: string) => {
        if (!projectId) return;

        try {
            await TeamService.assignToProject(memberId, projectId);
            // Optionally update local state or trigger a refresh
        } catch (error) {
            console.error('Error assigning team member:', error);
        }
    };

    if (loading || !isAuthReady) {
        return (
            <div className="flex justify-center items-center min-h-[400px]">
                <LoadingSpinner />
            </div>
        );
    }

    if (!isAdmin) {
        return (
            <div className="bg-rose-500/20 backdrop-blur-md border border-rose-500/30 text-rose-300 px-6 py-4 rounded-xl">
                <p className="font-bold">Access Denied</p>
                <p className="text-sm">You need to be an admin (@hytel.io email) to manage team members.</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-rose-500/20 backdrop-blur-md border border-rose-500/30 text-rose-300 px-6 py-4 rounded-xl">
                <p className="font-bold">Error Loading Team</p>
                <p className="text-sm">{error}</p>
            </div>
        );
    }

    // Group members by role
    const membersByRole = members.reduce((acc, member) => {
        if (!acc[member.role]) {
            acc[member.role] = [];
        }
        acc[member.role].push(member);
        return acc;
    }, {} as Record<string, typeof members>);

    return (
        <div className="p-3 sm:p-4 md:p-6">
            <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-xl p-6 mb-8">
                <h1 className="text-3xl font-bold text-white mb-2">Team Management</h1>
                <p className="text-white/70">Manage team members and roles</p>
            </div>

            {/* Team Members by Role */}
            <div className="space-y-8">
                {Object.entries(membersByRole).map(([role, roleMembers]) => (
                    <div key={role} className="space-y-4">
                        <h2 className="text-xl font-semibold text-white capitalize">
                            {role}s ({roleMembers.length})
                        </h2>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                            {roleMembers.map((member) => (
                                <TeamMemberButton
                                    key={member.id}
                                    member={member}
                                    projectId={projectId}
                                    onAssign={handleAssignMember}
                                    isAssigned={project?.assignedTeam?.includes(member.id)}
                                />
                            ))}
                        </div>
                    </div>
                ))}
            </div>

            {/* Add New Member Button */}
            <div className="mt-8">
                <div
                    onClick={() => setIsAddingMember(true)}
                    className="w-full h-full min-h-[150px] sm:min-h-[200px] bg-white/5 backdrop-blur-xl border-2 border-dashed border-white/20 rounded-xl p-4 sm:p-6 hover:bg-white/10 hover:border-white/30 transition-all duration-300 cursor-pointer flex flex-col items-center justify-center group"
                >
                    <div className="w-12 h-12 mb-3 rounded-full bg-white/10 flex items-center justify-center group-hover:bg-white/20 transition-all duration-300">
                        <svg className="w-6 h-6 text-white/70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                        </svg>
                    </div>
                    <p className="text-white/70 font-medium text-lg">Add New Team Member</p>
                    <p className="text-white/50 text-sm mt-1">Click to add a new team member</p>
                </div>
            </div>

            {/* Add Member Dialog */}
            <Dialog open={isAddingMember} onOpenChange={(open: boolean) => {
                if (!open) {
                    setNewMember({ name: '', email: '', role: '', skills: '' });
                    setAddError(null);
                }
                setIsAddingMember(open);
            }}>
                <DialogPortal>
                    <DialogOverlay className="fixed inset-0 bg-black/30 backdrop-blur-sm z-[1000]" />
                    <DialogContent className="fixed left-[50%] top-[50%] translate-x-[-50%] translate-y-[-50%] bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl text-white shadow-2xl z-[1010] max-h-[90vh] overflow-y-auto p-6 w-[95vw] sm:w-full max-w-lg">
                        <DialogHeader>
                            <DialogTitle className="text-2xl font-bold text-white">Add New Team Member</DialogTitle>
                            <DialogDescription className="text-white/70">
                                Fill in the details for the new team member. All fields marked with * are required.
                            </DialogDescription>
                        </DialogHeader>

                        {addError && (
                            <div className="bg-rose-500/10 border border-rose-500/20 text-rose-200 px-4 py-3 rounded-lg text-sm">
                                {addError}
                            </div>
                        )}

                        <div className="space-y-6">
                            <div>
                                <label className="text-sm font-medium text-white/70 mb-2 block">Name *</label>
                                <Input
                                    value={newMember.name}
                                    onChange={(e) => setNewMember(prev => ({ ...prev, name: e.target.value }))}
                                    placeholder="Enter name"
                                    className="bg-white/5 text-white placeholder-white/60 backdrop-blur-sm border-white/10 focus:border-white/20 focus:ring-white/20 transition-colors"
                                    disabled={isSubmitting}
                                />
                            </div>

                            <div>
                                <label className="text-sm font-medium text-white/70 mb-2 block">Email *</label>
                                <Input
                                    value={newMember.email}
                                    onChange={(e) => setNewMember(prev => ({ ...prev, email: e.target.value }))}
                                    placeholder="Enter email"
                                    type="email"
                                    className="bg-white/5 text-white placeholder-white/60 backdrop-blur-sm border-white/10 focus:border-white/20 focus:ring-white/20 transition-colors"
                                    disabled={isSubmitting}
                                />
                            </div>

                            <div>
                                <label className="text-sm font-medium text-white/70 mb-2 block">Role *</label>
                                <select
                                    value={newMember.role}
                                    onChange={(e) => setNewMember(prev => ({ ...prev, role: e.target.value }))}
                                    className="w-full bg-white/5 text-white backdrop-blur-sm border-white/10 rounded-md px-3 py-2 focus:border-white/20 focus:ring-white/20 transition-colors"
                                    disabled={isSubmitting}
                                >
                                    <option value="" className="bg-black/80">Select a role</option>
                                    <option value="developer" className="bg-black/80">Developer</option>
                                    <option value="designer" className="bg-black/80">Designer</option>
                                    <option value="manager" className="bg-black/80">Manager</option>
                                    <option value="admin" className="bg-black/80">Admin</option>
                                    <option value="tester" className="bg-black/80">Tester</option>
                                    <option value="analyst" className="bg-black/80">Analyst</option>
                                </select>
                            </div>

                            <div>
                                <label className="text-sm font-medium text-white/70 mb-2 block">Skills (comma-separated)</label>
                                <Input
                                    value={newMember.skills}
                                    onChange={(e) => setNewMember(prev => ({ ...prev, skills: e.target.value }))}
                                    placeholder="React, TypeScript, Firebase, etc."
                                    className="bg-white/5 text-white placeholder-white/60 backdrop-blur-sm border-white/10 focus:border-white/20 focus:ring-white/20 transition-colors"
                                    disabled={isSubmitting}
                                />
                                <p className="text-xs text-white/50 mt-1">Enter skills separated by commas, e.g., "React, TypeScript"</p>
                            </div>

                            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 sm:gap-3 pt-4 sm:pt-6 border-t border-white/10">
                                <Button
                                    onClick={() => setIsAddingMember(false)}
                                    variant="ghost"
                                    className="w-full sm:w-auto bg-white/5 text-white/70 hover:text-white hover:bg-white/10 border border-white/10 transition-colors"
                                    disabled={isSubmitting}
                                >
                                    Cancel
                                </Button>
                                <Button
                                    onClick={handleAddMember}
                                    disabled={isSubmitting || !newMember.name || !newMember.email || !newMember.role}
                                    className="w-full sm:w-auto bg-white/5 backdrop-blur-sm text-white hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed border-white/10 hover:border-white/20 transition-colors"
                                >
                                    {isSubmitting ? 'Adding Member...' : 'Add Member'}
                                </Button>
                            </div>
                        </div>
                    </DialogContent>
                </DialogPortal>
            </Dialog>
        </div>
    );
}