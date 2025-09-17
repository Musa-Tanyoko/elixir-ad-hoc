import { useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ProjectContext } from '../context/ProjectContext';
import { format } from 'date-fns';
import { timestampToDate } from '../utils/date';

export default function ProjectDetailView() {
    const { projectId } = useParams();
    const navigate = useNavigate();
    const projectContext = useContext(ProjectContext);

    if (!projectContext) {
        throw new Error('ProjectDetailView must be used within a ProjectProvider');
    }

    const { projects } = projectContext;
    const project = projects.find(p => p.id === Number(projectId));

    if (!project) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <h2 className="text-2xl font-semibold text-gray-900">Project not found</h2>
                    <button
                        onClick={() => navigate('/dashboard')}
                        className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"
                    >
                        Return to Dashboard
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 py-8">
            <button
                onClick={() => navigate('/dashboard')}
                className="mb-6 flex items-center text-gray-600 hover:text-gray-900"
            >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                Back to Dashboard
            </button>

            <div className="bg-white rounded-lg shadow-lg overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200">
                    <div className="flex items-center">
                        <div className="flex-shrink-0 h-16 w-16 flex items-center justify-center text-4xl bg-gray-100 rounded-lg">
                            {project.image}
                        </div>
                        <div className="ml-4">
                            <h1 className="text-2xl font-bold text-gray-900">{project.name}</h1>
                            <p className="mt-1 text-sm text-gray-500">{project.description}</p>
                        </div>
                    </div>
                </div>

                <div className="px-6 py-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Project Status */}
                        <div className="bg-gray-50 rounded-lg p-4">
                            <h2 className="text-lg font-semibold mb-4">Project Status</h2>
                            <div className="space-y-4">
                                <div>
                                    <div className="flex justify-between mb-1">
                                        <span className="text-sm font-medium text-gray-700">Overall Progress</span>
                                        <span className="text-sm font-medium text-gray-700">{project.development?.progress || 0}%</span>
                                    </div>
                                    <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-blue-500 rounded-full"
                                            style={{ width: `${project.development?.progress || 0}%` }}
                                        />
                                    </div>
                                </div>
                                <div className="flex items-center">
                                    <span className={`px-2 py-1 text-sm font-semibold rounded-full ${project.statusColor} text-white`}>
                                        {project.status}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Project Timeline */}
                        <div className="bg-gray-50 rounded-lg p-4">
                            <h2 className="text-lg font-semibold mb-4">Timeline</h2>
                            {project.development && (
                                <div className="space-y-2">
                                    <div className="flex justify-between">
                                        <span className="text-sm text-gray-600">Start Date</span>
                                        <span className="text-sm font-medium">
                                            {format(new Date(project.development.startDate), 'MMM d, yyyy')}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-sm text-gray-600">End Date</span>
                                        <span className="text-sm font-medium">
                                            {format(new Date(project.development.endDate), 'MMM d, yyyy')}
                                        </span>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Project Owner */}
                        <div className="bg-gray-50 rounded-lg p-4">
                            <h2 className="text-lg font-semibold mb-4">Project Owner</h2>
                            {project.owner && (
                                <div className="flex items-center">
                                    {project.owner.avatar ? (
                                        <img className="h-12 w-12 rounded-full" src={project.owner.avatar} alt="" />
                                    ) : (
                                        <div className="h-12 w-12 rounded-full bg-gray-200 flex items-center justify-center text-xl font-medium">
                                            {project.owner.name.charAt(0)}
                                        </div>
                                    )}
                                    <div className="ml-4">
                                        <div className="text-sm font-medium text-gray-900">{project.owner.name}</div>
                                        <div className="text-sm text-gray-500">{project.owner.role}</div>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Tech Stack */}
                        <div className="bg-gray-50 rounded-lg p-4">
                            <h2 className="text-lg font-semibold mb-4">Tech Stack</h2>
                            <div className="flex flex-wrap gap-2">
                                {project.development?.stack.map((tech, index) => (
                                    <span
                                        key={index}
                                        className="px-3 py-1 bg-gray-200 text-gray-700 rounded-full text-sm"
                                    >
                                        {tech}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Deliverables */}
                    <div className="mt-8">
                        <h2 className="text-lg font-semibold mb-4">Deliverables</h2>
                        <div className="space-y-4">
                            {project.deliverables.map((deliverable) => (
                                <div
                                    key={deliverable.id}
                                    className="bg-gray-50 rounded-lg p-4"
                                >
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <h3 className="text-md font-medium text-gray-900">{deliverable.title}</h3>
                                            <p className="mt-1 text-sm text-gray-500">{deliverable.description}</p>
                                        </div>
                                        <span className={`px-2 py-1 text-sm font-semibold rounded-full ${deliverable.status === 'approved' ? 'bg-green-500' :
                                            deliverable.status === 'changes_requested' ? 'bg-yellow-500' :
                                                'bg-gray-500'
                                            } text-white`}>
                                            {deliverable.status.replace('_', ' ')}
                                        </span>
                                    </div>
                                    <div className="mt-2 flex items-center text-sm text-gray-500">
                                        <span>Due: {format(timestampToDate(deliverable.dueDate), 'MMM d, yyyy')}</span>
                                        {deliverable.demoLink && (
                                            <a
                                                href={deliverable.demoLink.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="ml-4 text-blue-500 hover:text-blue-600"
                                            >
                                                View Demo
                                            </a>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
