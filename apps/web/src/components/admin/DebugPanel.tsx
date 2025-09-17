import React from 'react';
import { DesignTask } from '../../services/designTasks';

interface DebugPanelProps {
    tasks: DesignTask[];
}

export function DebugPanel({ tasks }: DebugPanelProps) {
    return (
        <div className="fixed top-4 right-4 max-w-lg bg-black/90 text-white p-4 rounded-lg border-2 border-red-500 backdrop-blur-sm z-50 text-xs font-mono">
            <h3 className="text-sm font-bold mb-2 text-red-400">⚠️ Debug Panel</h3>
            <div className="space-y-2">
                <div>
                    <div className="text-red-400 font-bold mb-1">Tasks Found: {tasks.length}</div>
                    {tasks.map(task => (
                        <div key={task.id} className="pl-2 border-l border-red-500/50 mb-2">
                            <div className="text-red-400 font-bold">Task ID: {task.id}</div>
                            <div className="text-white/80">Title: {task.projectTitle}</div>
                            <div className="text-white/80">Status: {task.status}</div>
                            <div className="text-white/60">Client: {task.clientName}</div>
                            <div className="text-white/60">Designer: {task.designerName}</div>
                            <div className="text-white/60">Mockups: {task.mockups?.length || 0}</div>
                            <div className="text-white/60">Created: {task.createdAt?.toDate().toLocaleString()}</div>
                        </div>
                    ))}
                </div>
                <div className="mt-4 pt-4 border-t border-red-500/50">
                    <div className="text-red-400 font-bold mb-1">Instructions:</div>
                    <div className="text-white/80">1. Check if your task ID appears above</div>
                    <div className="text-white/80">2. Verify task data is complete</div>
                    <div className="text-white/80">3. Check console for more logs</div>
                </div>
            </div>
        </div>
    );
}
