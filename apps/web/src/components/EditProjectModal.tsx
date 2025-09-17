import { XMarkIcon } from '@heroicons/react/24/outline';
import { useState } from 'react';
import { useProjectContext } from '../context/ProjectContext';

interface EditProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  project: {
    id: number;
    title: string;
    description: string;
    status: string;
    statusColor: string;
    image: string;
  };
}

export default function EditProjectModal({ isOpen, onClose, project }: EditProjectModalProps) {
  const { projects, setProjects } = useProjectContext();
  const [formData, setFormData] = useState({
    title: project?.title || '',
    applicationType: project?.status || '',
    description: project?.description || ''
  });

  const statusOptions = [
    'Waiting For Approval',
    'Development',
    'Launched'
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Waiting For Approval':
        return 'bg-orange-500';
      case 'Development':
        return 'bg-blue-500';
      case 'Launched':
        return 'bg-green-500';
      default:
        return 'bg-gray-500';
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Update the project in the context
    const updatedProjects = projects.map(p =>
      p.id === project.id
        ? {
          ...p,
          title: formData.title,
          status: formData.applicationType,
          statusColor: getStatusColor(formData.applicationType),
          description: formData.description
        }
        : p
    );

    setProjects(updatedProjects);
    console.log('Updated project:', formData);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <div
          className="relative overflow-hidden z-10 rounded-2xl shadow-2xl max-w-md w-full mx-auto p-8"
          onClick={(e) => e.stopPropagation()}
          style={{
            background: 'linear-gradient(135deg, rgba(30, 30, 30, 0.95) 0%, rgba(20, 20, 30, 0.95) 100%)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255, 255, 255, 0.1)'
          }}
        >
          {/* Decorative blobs */}
          <div
            className="absolute w-24 h-24 rounded-full -z-10 blur-2xl"
            style={{
              background: '#7e4fd4',
              top: '-12px',
              left: '-12px'
            }}
          />
          <div
            className="absolute w-32 h-32 rounded-full -z-10 blur-xl"
            style={{
              background: '#04c9df',
              top: '96px',
              right: '-48px'
            }}
          />

          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 bg-white/10 backdrop-blur-md border border-white/20 rounded-full flex items-center justify-center text-white/80 hover:text-white hover:bg-white/20 transition-all duration-200 shadow-lg z-20"
          >
            <XMarkIcon className="w-4 h-4" />
          </button>

          {/* Header */}
          <h2
            className="text-white text-2xl mb-6"
            style={{
              fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
              fontWeight: '700'
            }}
          >
            Edit Project
          </h2>

          {/* Form */}
          <form onSubmit={handleSubmit}>
            {/* Title Field */}
            <div className="mb-4">
              <label
                className="block text-sm text-white/80 mb-2"
                style={{
                  fontFamily: 'Inter, system-ui, sans-serif',
                  fontWeight: '500'
                }}
                htmlFor="title"
              >
                Title
              </label>
              <input
                id="title"
                name="title"
                type="text"
                value={formData.title}
                onChange={handleInputChange}
                className="mt-1 p-3 w-full rounded-lg text-white transition-all duration-200 focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                style={{
                  background: 'rgba(255, 255, 255, 0.1)',
                  backdropFilter: 'blur(10px)',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  fontFamily: 'Inter, system-ui, sans-serif'
                }}
              />
            </div>

            {/* Status Field - Changed to select dropdown */}
            <div className="mb-4">
              <label
                className="block text-sm text-white/80 mb-2"
                style={{
                  fontFamily: 'Inter, system-ui, sans-serif',
                  fontWeight: '500'
                }}
                htmlFor="applicationType"
              >
                Project Status
              </label>
              <select
                id="applicationType"
                name="applicationType"
                value={formData.applicationType}
                onChange={handleInputChange}
                className="mt-1 p-3 w-full rounded-lg text-white transition-all duration-200 focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                style={{
                  background: 'rgba(255, 255, 255, 0.1)',
                  backdropFilter: 'blur(10px)',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  fontFamily: 'Inter, system-ui, sans-serif'
                }}
              >
                {statusOptions.map((status) => (
                  <option
                    key={status}
                    value={status}
                    style={{
                      background: '#1a1a2e',
                      color: 'white'
                    }}
                  >
                    {status}
                  </option>
                ))}
              </select>
            </div>

            {/* Description Field */}
            <div className="mb-6">
              <label
                className="block text-sm text-white/80 mb-2"
                style={{
                  fontFamily: 'Inter, system-ui, sans-serif',
                  fontWeight: '500'
                }}
                htmlFor="description"
              >
                Description
              </label>
              <textarea
                id="description"
                name="description"
                rows={3}
                value={formData.description}
                onChange={handleInputChange}
                className="mt-1 p-3 w-full rounded-lg text-white transition-all duration-200 focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none resize-none"
                style={{
                  background: 'rgba(255, 255, 255, 0.1)',
                  backdropFilter: 'blur(10px)',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  fontFamily: 'Inter, system-ui, sans-serif'
                }}
              />
            </div>

            {/* Submit Button */}
            <div className="flex justify-end">
              <button
                type="submit"
                className="px-6 py-3 rounded-lg text-white transition-all duration-200 hover:scale-105 transform shadow-lg"
                style={{
                  background: 'linear-gradient(135deg, #7e4fd4 0%, #04c9df 100%)',
                  fontFamily: 'Inter, system-ui, sans-serif',
                  fontWeight: '600'
                }}
              >
                Update Project
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}