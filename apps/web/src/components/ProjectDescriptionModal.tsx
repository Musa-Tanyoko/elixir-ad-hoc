import React from 'react';
import { createPortal } from 'react-dom';

interface Timeline {
    date: string;
    event: string;
    status: 'completed' | 'in-progress' | 'upcoming';
}

interface ProjectDescriptionModalProps {
    isOpen: boolean;
    onClose: () => void;
    onDevelopmentClick: (projectId: string) => void;
    project: {
        id: number;
        projectId?: string; // Add backend project ID
        name: string; // Changed from 'title' to 'name' to match backend schema
        description: string;
        status: string;
        owner?: {
            name: string;
            role: string;
            avatar?: string;
        };
        development?: {
            startDate: string;
            endDate: string;
            progress: number;
            stack: string[];
        };
        timelines?: Timeline[];
    };
}

export default function ProjectDescriptionModal({ isOpen, onClose, onDevelopmentClick, project }: ProjectDescriptionModalProps) {
    if (!isOpen) return null;

    return createPortal(
        // Modal overlay
        <div
            className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex justify-center items-center z-[9999] p-4"
            onClick={onClose}
        >
            {/* Modal content */}
            <div
                className="h-[95vh] sm:h-auto w-[95%] sm:w-[32em] max-h-[95vh] border-2 border-[rgba(75,30,133,0.5)] rounded-[1.5em] bg-gradient-to-br from-[rgba(75,30,133,1)] to-[rgba(75,30,133,0.01)] text-white font-nunito p-[0.75em] sm:p-[1.5em] flex justify-start items-left flex-col gap-[0.75em] sm:gap-[1.25em] backdrop-blur-[12px] overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header Section */}
                <div className="flex justify-between items-start">
                    <div>
                        <h1 className="text-xl sm:text-[2em] font-medium mb-2">{project.name}</h1>
                        <div className="flex items-center gap-2">
                            <span className={`px-3 py-1 rounded-full text-sm ${project.status === 'Launched' ? 'bg-green-500/20 text-green-300' :
                                project.status === 'Development' ? 'bg-blue-500/20 text-blue-300' :
                                    'bg-orange-500/20 text-orange-300'
                                }`}>
                                {project.status}
                            </span>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="h-8 w-8 rounded-full border border-white/20 flex items-center justify-center hover:bg-white/10 transition-colors"
                    >
                        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                            <path d="M1 1L13 13M1 13L13 1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                        </svg>
                    </button>
                </div>

                {/* Description Section */}
                <div className="bg-white/5 rounded-xl p-3 sm:p-4">
                    <h2 className="text-base sm:text-lg font-medium mb-1 sm:mb-2">Description</h2>
                    <p className="text-[0.85em] text-white/80 leading-relaxed">{project.description}</p>
                </div>

                {/* Owner Section */}
                {project.owner && (
                    <div className="bg-white/5 rounded-xl p-3 sm:p-4">
                        <h2 className="text-base sm:text-lg font-medium mb-2 sm:mb-3">Project Owner</h2>
                        <div className="flex items-center gap-3">
                            <div className="h-12 w-12 rounded-full bg-purple-500/30 flex items-center justify-center">
                                {project.owner.avatar ? (
                                    <img src={project.owner.avatar} alt={project.owner.name} className="h-full w-full rounded-full object-cover" />
                                ) : (
                                    <span className="text-lg">{project.owner.name.charAt(0)}</span>
                                )}
                            </div>
                            <div>
                                <h3 className="font-medium">{project.owner.name}</h3>
                                <p className="text-sm text-white/60">{project.owner.role}</p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Development Section */}
                {project.development && (
                    <div className="bg-white/5 rounded-xl p-3 sm:p-4">
                        <h2 className="text-base sm:text-lg font-medium mb-2 sm:mb-3">Development Progress</h2>
                        <div className="space-y-4">
                            <div>
                                <div className="flex justify-between text-sm mb-1">
                                    <span>Progress</span>
                                    <span>{project.development.progress}%</span>
                                </div>
                                <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-purple-500 rounded-full transition-all duration-500"
                                        style={{ width: `${project.development.progress}%` }}
                                    />
                                </div>
                            </div>
                            <div className="flex justify-between text-sm">
                                <div>
                                    <p className="text-white/60">Start Date</p>
                                    <p>{project.development.startDate}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-white/60">End Date</p>
                                    <p>{project.development.endDate}</p>
                                </div>
                            </div>
                            <div>
                                <p className="text-white/60 mb-2">Tech Stack</p>
                                <div className="flex flex-wrap gap-2">
                                    {project.development.stack.map((tech, index) => (
                                        <span
                                            key={index}
                                            className="px-2 py-1 bg-white/10 rounded-md text-xs sm:text-sm"
                                        >
                                            {tech}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Timeline Section */}
                {project.timelines && project.timelines.length > 0 && (
                    <div className="bg-white/5 rounded-xl p-3 sm:p-4">
                        <h2 className="text-base sm:text-lg font-medium mb-2 sm:mb-3">Project Timeline</h2>
                        <div className="space-y-4">
                            {project.timelines.map((timeline, index) => (
                                <div key={index} className="flex gap-4">
                                    <div className="relative">
                                        <div className={`h-4 w-4 rounded-full ${timeline.status === 'completed' ? 'bg-green-500' :
                                            timeline.status === 'in-progress' ? 'bg-blue-500' :
                                                'bg-gray-500'
                                            }`} />
                                        {project.timelines && index < project.timelines.length - 1 && (
                                            <div className="absolute top-4 left-2 w-[1px] h-full -translate-x-1/2 bg-white/20" />
                                        )}
                                    </div>
                                    <div className="flex-1 pb-4">
                                        <p className="text-sm text-white/60">{timeline.date}</p>
                                        <p className="text-[0.85em]">{timeline.event}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Action Buttons */}
                <div className="flex justify-end gap-2 sm:gap-3 mt-1 sm:mt-2">
                    <button
                        onClick={onClose}
                        className="px-3 sm:px-4 py-1.5 sm:py-2 text-sm sm:text-base border border-white/20 rounded-lg hover:bg-white/10 transition-colors"
                    >
                        Close
                    </button>
                    {project.status === 'Development' && (
                        <button
                            onClick={() => onDevelopmentClick(project.projectId || project.id.toString())}
                            className="px-3 sm:px-4 py-1.5 sm:py-2 text-sm sm:text-base bg-purple-500 rounded-lg hover:bg-purple-600 transition-colors flex items-center gap-2"
                        >
                            <span>Development</span>
                            <svg
                                className="w-4 h-4"
                                stroke="currentColor"
                                strokeWidth="2"
                                viewBox="0 0 24 24"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg"
                            >
                                <path
                                    d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"
                                    strokeLinejoin="round"
                                    strokeLinecap="round"
                                />
                            </svg>
                        </button>
                    )}
                    {project.status === 'Waiting For Approval' && (
                        <div className="px-3 sm:px-4 py-1.5 sm:py-2 text-sm sm:text-base text-white/60 flex items-center gap-2">
                            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                <path d="M12 6v6m0 0v6m0-6h6m-6 0H6" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                            </svg>
                            <span>Waiting for Approval</span>
                        </div>
                    )}
                    {project.status === 'Launched' && (
                        <div className="px-3 sm:px-4 py-1.5 sm:py-2 text-sm sm:text-base text-green-400 flex items-center gap-2">
                            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                            </svg>
                            <span>Project Launched</span>
                        </div>
                    )}
                </div>
            </div>
        </div>,
        document.body
    );
}