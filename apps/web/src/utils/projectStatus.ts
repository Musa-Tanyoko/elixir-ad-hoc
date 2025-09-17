export type ClientProjectStatus = 'submitted' | 'in_review' | 'approved' | 'denied' | 'in_development' | 'completed';
export type AdminProjectStatus = 'pending' | 'approved' | 'denied';

export function mapClientToAdminStatus(clientStatus: ClientProjectStatus): AdminProjectStatus {
    switch (clientStatus) {
        case 'submitted':
        case 'in_review':
            return 'pending';
        case 'approved':
            return 'approved';
        case 'denied':
            return 'denied';
        default:
            return 'pending';
    }
}

export function mapAdminToClientStatus(adminStatus: AdminProjectStatus): ClientProjectStatus {
    switch (adminStatus) {
        case 'pending':
            return 'in_review';
        case 'approved':
            return 'approved';
        case 'denied':
            return 'denied';
        default:
            return 'submitted';
    }
}

export function getStatusColor(status: string) {
    const colors = {
        pending: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30',
        in_review: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30',
        submitted: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30',
        approved: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
        denied: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
        in_development: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
        completed: 'bg-purple-500/20 text-purple-300 border-purple-500/30'
    } as const;
    return colors[status as keyof typeof colors] || colors.pending;
}

export function getStatusLabel(status: string): string {
    return status.split('_').map(word =>
        word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
}

