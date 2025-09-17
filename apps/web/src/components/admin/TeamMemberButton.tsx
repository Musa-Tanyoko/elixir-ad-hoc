import { useState } from 'react';
import { Button } from '../ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../../components/ui/dialog';
import { Badge } from '../ui/badge';
import { format } from 'date-fns';
import { UserPlus, CheckCircle } from 'lucide-react';
import { TeamService } from '../../services/team';

interface TeamMember {
    id: string;
    name: string;
    email: string;
    role: string;
    status: 'active' | 'away' | 'offline';
    avatar?: string;
    skills?: string[];
    lastActive: any;
}

interface TeamMemberButtonProps {
    member: TeamMember;
    projectId?: string;
    onAssign?: (memberId: string) => void;
    isAssigned?: boolean;
}

export function TeamMemberButton({ member, projectId, onAssign, isAssigned }: TeamMemberButtonProps) {
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isAssigning, setIsAssigning] = useState(false);

    const handleAssign = async () => {
        if (!projectId || !onAssign) return;

        try {
            setIsAssigning(true);
            await TeamService.assignToProject(member.id, projectId);
            onAssign(member.id);
            setIsDialogOpen(false);
        } catch (error) {
            console.error('Error assigning team member:', error);
        } finally {
            setIsAssigning(false);
        }
    };

    return (
        <>
            <Button
                onClick={() => setIsDialogOpen(true)}
                className={`w-full h-full min-h-[200px] bg-white/5 backdrop-blur-xl border ${isAssigned ? 'border-emerald-500/30' : 'border-white/10'
                    } rounded-xl p-6 hover:bg-white/10 transition-all duration-300 flex flex-col items-center justify-center group relative`}
            >
                {/* Avatar or Initial */}
                {member.avatar ? (
                    <img
                        src={member.avatar}
                        alt={member.name}
                        className="w-16 h-16 rounded-full mb-4 bg-white/10"
                    />
                ) : (
                    <div className="w-16 h-16 rounded-full mb-4 bg-white/10 flex items-center justify-center text-2xl text-white">
                        {member.name.charAt(0)}
                    </div>
                )}

                {/* Name and Role */}
                <h3 className="text-lg font-semibold text-white mb-1">{member.name}</h3>
                <p className="text-sm text-white/50">{member.role}</p>

                {/* Status Badge */}
                <Badge
                    className={`absolute top-4 right-4 ${member.status === 'active'
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                        : member.status === 'away'
                            ? 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30'
                            : 'bg-gray-500/20 text-gray-300 border-gray-500/30'
                        }`}
                >
                    {member.status}
                </Badge>

                {/* Assigned Indicator */}
                {isAssigned && (
                    <div className="absolute bottom-4 right-4">
                        <CheckCircle className="w-5 h-5 text-emerald-500" />
                    </div>
                )}
            </Button>

            {/* Details Dialog */}
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent className="bg-[#1A1A2E] border-indigo-500/20 text-white">
                    <DialogHeader>
                        <DialogTitle className="text-2xl font-bold text-white">Team Member Details</DialogTitle>
                    </DialogHeader>

                    <div className="space-y-6">
                        {/* Member Info */}
                        <div className="flex items-center space-x-4">
                            {member.avatar ? (
                                <img
                                    src={member.avatar}
                                    alt={member.name}
                                    className="w-20 h-20 rounded-full bg-[#252547]"
                                />
                            ) : (
                                <div className="w-20 h-20 rounded-full bg-[#252547] flex items-center justify-center text-3xl text-indigo-200">
                                    {member.name.charAt(0)}
                                </div>
                            )}
                            <div>
                                <h3 className="text-xl font-semibold text-white">{member.name}</h3>
                                <p className="text-indigo-200/70">{member.email}</p>
                                <div className="flex items-center gap-2 mt-2">
                                    <Badge
                                        className={
                                            member.status === 'active'
                                                ? 'bg-emerald-500/20 text-emerald-200 border-emerald-500/30'
                                                : member.status === 'away'
                                                    ? 'bg-yellow-500/20 text-yellow-200 border-yellow-500/30'
                                                    : 'bg-gray-500/20 text-gray-200 border-gray-500/30'
                                        }
                                    >
                                        {member.status}
                                    </Badge>
                                    <Badge className="bg-indigo-500/20 text-indigo-200 border-indigo-500/30">
                                        {member.role}
                                    </Badge>
                                </div>
                            </div>
                        </div>

                        {/* Skills */}
                        {member.skills && member.skills.length > 0 && (
                            <div>
                                <h4 className="text-sm font-medium text-indigo-200 mb-2">Skills</h4>
                                <div className="flex flex-wrap gap-2">
                                    {member.skills.map((skill, index) => (
                                        <Badge
                                            key={index}
                                            className="bg-indigo-500/20 text-indigo-200 border-indigo-500/30"
                                        >
                                            {skill}
                                        </Badge>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Last Active */}
                        <p className="text-sm text-indigo-200/70">
                            Last active: {member.lastActive ? format(member.lastActive.toDate(), 'PPp') : 'Never'}
                        </p>

                        {/* Assignment Action */}
                        {projectId && onAssign && (
                            <div className="flex justify-end gap-3 pt-6 border-t border-indigo-500/10">
                                <Button
                                    onClick={() => setIsDialogOpen(false)}
                                    variant="ghost"
                                    className="text-indigo-200 hover:text-white hover:bg-indigo-500/10"
                                >
                                    Cancel
                                </Button>
                                {isAssigned ? (
                                    <Button
                                        className="bg-emerald-500/20 text-emerald-200 border-emerald-500/30"
                                        disabled
                                    >
                                        <CheckCircle className="w-4 h-4 mr-2" />
                                        Assigned
                                    </Button>
                                ) : (
                                    <Button
                                        onClick={handleAssign}
                                        disabled={isAssigning}
                                        className="bg-indigo-500/20 text-indigo-200 hover:bg-indigo-500/30 disabled:opacity-50"
                                    >
                                        <UserPlus className="w-4 h-4 mr-2" />
                                        {isAssigning ? 'Assigning...' : 'Assign to Project'}
                                    </Button>
                                )}
                            </div>
                        )}
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}
