import { Project } from '../context/ProjectContext';
import { format } from 'date-fns';

interface ProjectListViewProps {
    projects: Project[];
    onProjectClick: (projectId: number) => void;
}

export default function ProjectListView({ projects, onProjectClick }: ProjectListViewProps) {
    return (
        <div className="w-full">
            <div className="overflow-x-auto rounded-xl bg-white/10 backdrop-blur-md backdrop-filter border border-white/20 shadow-lg">
                <table className="min-w-full divide-y divide-gray-200/20">
                    <thead className="bg-white/5">
                        <tr>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-white/70 uppercase tracking-wider">
                                Project
                            </th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-white/70 uppercase tracking-wider">
                                Owner
                            </th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-white/70 uppercase tracking-wider">
                                Progress
                            </th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-white/70 uppercase tracking-wider">
                                Status
                            </th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-white/70 uppercase tracking-wider">
                                Timeline
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200/20">
                        {projects.map((project) => (
                            <tr
                                key={project.id}
                                className="hover:bg-white/10 cursor-pointer transition-colors"
                                onClick={() => onProjectClick(project.id)}
                            >
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="flex items-center">
                                        <div className="flex-shrink-0 h-10 w-10 flex items-center justify-center text-2xl bg-white/10 text-white rounded-lg">
                                            {project.image}
                                        </div>
                                        <div className="ml-4">
                                            <div className="text-sm font-medium text-white">{project.name}</div>
                                            <div className="text-sm text-white/70">{project.description.substring(0, 60)}...</div>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="flex items-center">
                                        {project.owner?.avatar ? (
                                            <img className="h-8 w-8 rounded-full" src={project.owner.avatar} alt="" />
                                        ) : (
                                            <div className="h-8 w-8 rounded-full bg-white/10 text-white flex items-center justify-center">
                                                {project.owner?.name.charAt(0)}
                                            </div>
                                        )}
                                        <div className="ml-3">
                                            <div className="text-sm font-medium text-white">{project.owner?.name}</div>
                                            <div className="text-sm text-white/70">{project.owner?.role}</div>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="w-full">
                                        <div className="text-sm text-white mb-1">
                                            {project.development?.progress || 0}%
                                        </div>
                                        <div className="w-48 h-2 bg-white/10 rounded-full overflow-hidden">
                                            <div
                                                className="h-full bg-blob-teal rounded-full"
                                                style={{ width: `${project.development?.progress || 0}%` }}
                                            />
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${project.statusColor} text-white`}>
                                        {project.status}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-white/70">
                                    {project.development && (
                                        <>
                                            {format(new Date(project.development.startDate), 'MMM d')} -{' '}
                                            {format(new Date(project.development.endDate), 'MMM d, yyyy')}
                                        </>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
