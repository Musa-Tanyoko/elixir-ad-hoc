import React, { useMemo } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useProjectContext } from '../context/ProjectContext';
import { trpc } from '../lib/trpc';
import { ChartBarIcon, CogIcon, CodeBracketIcon, BoltIcon } from '@heroicons/react/24/outline';

export default function DevelopmentPage() {
    const { isNavExpanded } = useOutletContext<{ isNavExpanded: boolean }>();
    const { projects } = useProjectContext();
    
    const developmentStats = useMemo(() => {
        const activeProjects = projects.filter(p => p.status === 'Development').length;
        const totalProjects = projects.length;
        const waitingForApproval = projects.filter(p => p.status === 'Waiting For Approval').length;
        const launchedProjects = projects.filter(p => p.status === 'Launched').length;
        
        return [
            {
                label: 'Total Projects',
                value: totalProjects.toString(),
                change: totalProjects > 0 ? `${totalProjects} projects created` : 'No projects yet',
                trend: totalProjects > 0 ? 'up' : 'neutral',
                icon: ChartBarIcon
            },
            {
                label: 'In Development',
                value: activeProjects.toString(),
                change: activeProjects > 0 ? 'Currently being developed' : 'No active development',
                trend: activeProjects > 0 ? 'up' : 'neutral',
                icon: CodeBracketIcon
            },
            {
                label: 'Waiting For Approval',
                value: waitingForApproval.toString(),
                change: waitingForApproval > 0 ? 'Pending review' : 'None pending',
                trend: waitingForApproval > 0 ? 'up' : 'neutral',
                icon: BoltIcon
            },
            {
                label: 'Launched Projects',
                value: launchedProjects.toString(),
                change: launchedProjects > 0 ? 'Successfully completed' : 'None completed yet',
                trend: launchedProjects > 0 ? 'up' : 'neutral',
                icon: CogIcon
            }
        ];
    }, [projects]);

    return (
        <div className="min-h-screen">
            <div className={`
                transition-all duration-500 ease-out
                ${isNavExpanded ? 'ml-80' : 'ml-20'}
            `}>
                <div className="p-8">
                    {/* Header */}
                    <div className="mb-8">
                        <h1 className="text-2xl font-bold text-white mb-2">Development Overview</h1>
                        <p className="text-white/60">Monitor and manage your development environment</p>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                        {developmentStats.map((stat, index) => {
                            const IconComponent = stat.icon;
                            return (
                                <div
                                    key={index}
                                    className="bg-white/5 rounded-xl p-6 border border-white/10"
                                >
                                    <div className="flex items-center justify-between mb-4">
                                        <IconComponent className="w-6 h-6 text-purple-400" />
                                        <span className={`text-sm font-medium ${stat.trend === 'up' ? 'text-green-400' :
                                                stat.trend === 'down' ? 'text-red-400' :
                                                    'text-blue-400'
                                            }`}>
                                            {stat.change}
                                        </span>
                                    </div>
                                    <div className="text-2xl font-bold text-white mb-1">
                                        {stat.value}
                                    </div>
                                    <div className="text-white/60 text-sm">
                                        {stat.label}
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Project Overview */}
                    <div className="bg-white/5 rounded-xl p-6 border border-white/10">
                        <h2 className="text-xl font-semibold text-white mb-6">Project Overview</h2>
                        {projects.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {projects.map(project => (
                                    <div
                                        key={project.id}
                                        className="p-4 bg-white/5 rounded-lg border border-white/10"
                                    >
                                        <div className="flex items-start justify-between mb-3">
                                            <div>
                                                <h3 className="text-white font-medium mb-1">{project.name}</h3>
                                                <p className="text-white/60 text-sm line-clamp-2">{project.description}</p>
                                            </div>
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${project.statusColor}`}>
                                                {project.status}
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-between text-sm text-white/60">
                                            <span>Created: {project.development?.startDate || 'N/A'}</span>
                                            <span>Progress: {project.development?.progress || 0}%</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-8">
                                <div className="text-white/60 mb-4">
                                    <ChartBarIcon className="w-12 h-12 mx-auto mb-2 opacity-50" />
                                    <p>No projects found</p>
                                    <p className="text-sm">Create your first project to get started</p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
