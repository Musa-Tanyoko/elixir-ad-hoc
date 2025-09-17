import { TrashIcon } from '@heroicons/react/24/outline';

interface DeleteConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  project: {
    id: number;
    name: string; // Changed from 'title' to 'name' to match backend schema
    description: string;
    status: string;
    statusColor: string;
    image: string;
  };
}

export default function DeleteConfirmationModal({ isOpen, onClose, onConfirm, project }: DeleteConfirmationModalProps) {
  const handleConfirm = () => {
    // Handle project deletion here
    console.log('Deleting project:', project.name);
    onConfirm();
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
          className="group select-none w-[280px] flex flex-col p-6 relative items-center justify-center rounded-2xl shadow-2xl"
          onClick={(e) => e.stopPropagation()}
          style={{
            background: 'linear-gradient(135deg, rgba(30, 30, 30, 0.95) 0%, rgba(20, 20, 30, 0.95) 100%)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255, 255, 255, 0.1)'
          }}
        >
          {/* Decorative blobs */}
          <div
            className="absolute w-20 h-20 rounded-full -z-10 blur-2xl"
            style={{
              background: '#ef4444',
              top: '-10px',
              left: '-10px',
              opacity: 0.3
            }}
          />
          <div
            className="absolute w-24 h-24 rounded-full -z-10 blur-xl"
            style={{
              background: '#7e4fd4',
              bottom: '-12px',
              right: '-12px',
              opacity: 0.2
            }}
          />

          {/* Content */}
          <div className="text-center p-3 flex-auto justify-center">
            {/* Trash Icon */}
            <div className="group-hover:animate-bounce w-12 h-12 flex items-center justify-center mx-auto mb-4">
              <TrashIcon
                className="w-12 h-12 text-red-400"
                strokeWidth={1.5}
              />
            </div>

            {/* Title */}
            <h2
              className="text-white text-xl py-4"
              style={{
                fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
                fontWeight: '700'
              }}
            >
              Are you sure?
            </h2>

            {/* Description */}
            <p
              className="text-white/70 text-sm px-2 mb-2"
              style={{
                fontFamily: 'Inter, system-ui, sans-serif',
                fontWeight: '600'
              }}
            >
              Do you really want to delete
            </p>
            <p
              className="text-white/90 text-sm px-2 mb-4 truncate"
              style={{
                fontFamily: 'Inter, system-ui, sans-serif',
                fontWeight: '500'
              }}
              title={project.name}
            >
              "{project.name}"?
            </p>
            <p
              className="text-white/60 text-xs px-2"
              style={{
                fontFamily: 'Inter, system-ui, sans-serif',
                fontWeight: '400'
              }}
            >
              This process cannot be undone
            </p>
          </div>

          {/* Action Buttons */}
          <div className="p-2 mt-4 text-center space-x-2 flex justify-center">
            <button
              onClick={onClose}
              className="px-5 py-2 text-sm shadow-sm tracking-wider border-2 rounded-full transition-all duration-300 hover:scale-105"
              style={{
                background: 'rgba(255, 255, 255, 0.1)',
                backdropFilter: 'blur(10px)',
                border: '2px solid rgba(255, 255, 255, 0.2)',
                color: 'rgba(255, 255, 255, 0.8)',
                fontFamily: 'Inter, system-ui, sans-serif',
                fontWeight: '500'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.15)';
                e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.3)';
                e.currentTarget.style.color = 'rgba(255, 255, 255, 1)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
                e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.2)';
                e.currentTarget.style.color = 'rgba(255, 255, 255, 0.8)';
              }}
            >
              Cancel
            </button>
            <button
              onClick={handleConfirm}
              className="px-5 py-2 text-sm shadow-sm tracking-wider border-2 border-red-500 text-white rounded-full transition-all duration-300 hover:scale-105"
              style={{
                background: '#ef4444',
                fontFamily: 'Inter, system-ui, sans-serif',
                fontWeight: '600'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'transparent';
                e.currentTarget.style.color = '#ef4444';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = '#ef4444';
                e.currentTarget.style.color = 'white';
              }}
            >
              Delete
            </button>
          </div>
        </div>
      </div>
    </>
  );
}