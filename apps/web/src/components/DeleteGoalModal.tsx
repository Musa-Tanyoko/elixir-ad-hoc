import { TrashIcon } from '@heroicons/react/24/outline';
import { Button } from './ui/button';

interface DeleteGoalModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export default function DeleteGoalModal({ isOpen, onClose, onConfirm }: DeleteGoalModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[100]">
      <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 max-w-md w-full mx-4">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-12 h-12 bg-red-500/20 rounded-full flex items-center justify-center">
            <TrashIcon className="w-6 h-6 text-red-400" />
          </div>
          <div>
            <h3
              className="text-white text-lg mb-1"
              style={{ fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, sans-serif', fontWeight: '700' }}
            >
              Delete Goal
            </h3>
            <p
              className="text-white/60 text-sm"
              style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: '400' }}
            >
              Are you sure you want to delete your project goal? This action cannot be undone.
            </p>
          </div>
        </div>

        <div className="flex gap-3">
          <Button
            onClick={onClose}
            className="flex-1 bg-white/10 hover:bg-white/15 text-white border border-white/20"
            style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: '500' }}
          >
            Cancel
          </Button>
          <Button
            onClick={onConfirm}
            className="flex-1 bg-red-500/20 hover:bg-red-500/30 text-red-300 border border-red-500/30"
            style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: '500' }}
          >
            Delete Goal
          </Button>
        </div>
      </div>
    </div>
  );
}