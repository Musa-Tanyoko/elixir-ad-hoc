import { useState } from 'react';
import { useTeamData } from '../../../hooks/useTeamData';
import { TeamService } from '../../../services/team';
import { LoadingSpinner } from '../../ui/loading-spinner';
import { Badge } from '../../ui/badge';
import { formatDistanceToNow } from 'date-fns';

export default function TeamPanel() {
    const { members, loading, error } = useTeamData();
    const [selectedMember, setSelectedMember] = useState<string | null>(null);

    const handleStatusUpdate = async (memberId: string, newStatus: 'active' | 'away' | 'offline') => {
        try {
            await TeamService.updateMemberStatus(memberId, newStatus);
        } catch (error) {
            console.error('Error updating member status:', error);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-[400px]">
                <LoadingSpinner />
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

    return (
        <div className="p-6">
            <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-xl p-6 mb-8">
                <h1 className="text-3xl font-bold text-white mb-2">Team Management</h1>
                <p className="text-white/70">Manage team members and roles</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {members.map((member) => (
                    <div
                        key={member.id}
                        className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-6 hover:bg-white/10 transition-all duration-300"
                    >
                        <div className="flex items-center space-x-4 mb-4">
                            {member.avatar ? (
                                <img
                                    src={member.avatar}
                                    alt={member.name}
                                    className="w-12 h-12 rounded-full bg-white/10"
                                />
                            ) : (
                                <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center text-2xl">
                                    {member.name.charAt(0)}
                                </div>
                            )}
                            <div>
                                <h3 className="text-lg font-semibold text-white">
                                    {member.name}
                                </h3>
                                <p className="text-sm text-white/50">{member.role}</p>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <Badge className={getStatusColor(member.status)}>
                                    {member.status}
                                </Badge>
                                <p className="text-sm text-white/50">
                                    Last active: {formatDistanceToNow(member.lastActive.toDate(), { addSuffix: true })}
                                </p>
                            </div>

                            <p className="text-sm text-white/70">{member.email}</p>

                            {member.skills && member.skills.length > 0 && (
                                <div className="flex flex-wrap gap-2 mt-3">
                                    {member.skills.map((skill, index) => (
                                        <Badge
                                            key={index}
                                            className="bg-white/10 text-white/70 border-white/20"
                                        >
                                            {skill}
                                        </Badge>
                                    ))}
                                </div>
                            )}

                            {selectedMember === member.id ? (
                                <div className="mt-4 space-y-2">
                                    <div className="flex space-x-2">
                                        <button
                                            onClick={() => handleStatusUpdate(member.id, 'active')}
                                            className="px-3 py-1 text-sm bg-green-500/20 text-green-300 rounded-lg hover:bg-green-500/30"
                                        >
                                            Set Active
                                        </button>
                                        <button
                                            onClick={() => handleStatusUpdate(member.id, 'away')}
                                            className="px-3 py-1 text-sm bg-yellow-500/20 text-yellow-300 rounded-lg hover:bg-yellow-500/30"
                                        >
                                            Set Away
                                        </button>
                                        <button
                                            onClick={() => handleStatusUpdate(member.id, 'offline')}
                                            className="px-3 py-1 text-sm bg-gray-500/20 text-gray-300 rounded-lg hover:bg-gray-500/30"
                                        >
                                            Set Offline
                                        </button>
                                    </div>
                                    <button
                                        onClick={() => setSelectedMember(null)}
                                        className="text-sm text-white/50 hover:text-white/70"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            ) : (
                                <button
                                    onClick={() => setSelectedMember(member.id)}
                                    className="mt-4 text-sm text-white/50 hover:text-white/70"
                                >
                                    Update Status...
                                </button>
                            )}
                        </div>
                    </div>
                ))}

                {/* Add New Member Card */}
                <div
                    className="bg-white/5 backdrop-blur-xl border border-dashed border-white/20 rounded-xl p-6 hover:bg-white/10 transition-all duration-300 cursor-pointer flex items-center justify-center"
                >
                    <div className="text-center">
                        <div className="text-4xl mb-2">➕</div>
                        <p className="text-white/70">Add New Team Member</p>
                    </div>
                </div>
            </div>
        </div>
    );
}

function getStatusColor(status: string) {
    const colors = {
        active: 'bg-green-500/20 text-green-300 border-green-500/30',
        away: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30',
        offline: 'bg-gray-500/20 text-gray-300 border-gray-500/30',
    } as const;
    return colors[status as keyof typeof colors] || colors.offline;
}

