import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '../../components/ui/dialog';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Textarea } from '../../components/ui/textarea';
import { ProjectService, Project } from '../../services/projects';
import { useAuth } from '../../context/AuthContext';

interface ProjectDetailDialogProps {
    project: Project;
    isOpen: boolean;
    onClose: () => void;
}

interface DemoLink {
    url: string;
    title: string;
    description?: string;
}

export function ProjectDetailDialog({ project, isOpen, onClose }: ProjectDetailDialogProps) {
    const { user } = useAuth();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [demoLinks, setDemoLinks] = useState<DemoLink[]>(project.demoLinks || []);
    const [extendedDescription, setExtendedDescription] = useState(project.extendedDescription || '');
    const [newDemoLink, setNewDemoLink] = useState<DemoLink>({ url: '', title: '', description: '' });

    const handleAddDemoLink = () => {
        if (!newDemoLink.url || !newDemoLink.title) return;
        setDemoLinks([...demoLinks, newDemoLink]);
        setNewDemoLink({ url: '', title: '', description: '' });
    };

    const handleRemoveDemoLink = (index: number) => {
        setDemoLinks(demoLinks.filter((_, i) => i !== index));
    };

    const handleSave = async () => {
        if (!user) return;

        setIsSubmitting(true);
        try {
            await ProjectService.updateDevelopmentDetails(project.id, {
                demoLinks,
                extendedDescription
            });
            onClose();
        } catch (error) {
            console.error('Error updating project details:', error);
            setError('Failed to update project details. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="bg-[#1A1A2E] border-indigo-500/20 text-white">
                <DialogHeader>
                    <DialogTitle className="text-2xl font-bold text-white">Project Details: {project.name}</DialogTitle>
                    <DialogDescription className="text-indigo-200/70">
                        Add demo links and extended description for the development iteration.
                    </DialogDescription>
                </DialogHeader>

                {error && (
                    <div className="bg-rose-500/10 border border-rose-500/20 text-rose-200 px-4 py-3 rounded-lg mb-4">
                        {error}
                    </div>
                )}

                <div className="space-y-6">
                    {/* Demo Links */}
                    <div>
                        <h4 className="text-lg font-semibold text-white mb-4">Demo Links</h4>
                        <div className="space-y-4">
                            {demoLinks.map((link, index) => (
                                <div key={index} className="bg-[#252547] border border-indigo-500/20 rounded-lg p-4">
                                    <div className="flex justify-between items-start mb-2">
                                        <div>
                                            <h5 className="font-medium text-white">{link.title}</h5>
                                            <a href={link.url} target="_blank" rel="noopener noreferrer" className="text-indigo-300 hover:text-indigo-200 text-sm">
                                                {link.url}
                                            </a>
                                        </div>
                                        <Button
                                            variant="ghost"
                                            className="text-rose-200 hover:text-rose-100 hover:bg-rose-500/10"
                                            onClick={() => handleRemoveDemoLink(index)}
                                        >
                                            Remove
                                        </Button>
                                    </div>
                                    {link.description && (
                                        <p className="text-indigo-200/70 text-sm">{link.description}</p>
                                    )}
                                </div>
                            ))}

                            <div className="space-y-3">
                                <Input
                                    placeholder="Demo URL"
                                    value={newDemoLink.url}
                                    onChange={(e) => setNewDemoLink({ ...newDemoLink, url: e.target.value })}
                                    className="bg-[#252547] border-indigo-500/20 text-white placeholder:text-indigo-200/30 focus:border-indigo-500/50 focus:ring-indigo-500/20"
                                />
                                <Input
                                    placeholder="Demo Title"
                                    value={newDemoLink.title}
                                    onChange={(e) => setNewDemoLink({ ...newDemoLink, title: e.target.value })}
                                    className="bg-[#252547] border-indigo-500/20 text-white placeholder:text-indigo-200/30 focus:border-indigo-500/50 focus:ring-indigo-500/20"
                                />
                                <Input
                                    placeholder="Description (optional)"
                                    value={newDemoLink.description}
                                    onChange={(e) => setNewDemoLink({ ...newDemoLink, description: e.target.value })}
                                    className="bg-[#252547] border-indigo-500/20 text-white placeholder:text-indigo-200/30 focus:border-indigo-500/50 focus:ring-indigo-500/20"
                                />
                                <Button
                                    onClick={handleAddDemoLink}
                                    disabled={!newDemoLink.url || !newDemoLink.title}
                                    className="w-full bg-indigo-500/20 text-indigo-200 hover:bg-indigo-500/30 disabled:opacity-50"
                                >
                                    Add Demo Link
                                </Button>
                            </div>
                        </div>
                    </div>

                    {/* Extended Description */}
                    <div>
                        <h4 className="text-lg font-semibold text-white mb-4">Extended Description</h4>
                        <Textarea
                            value={extendedDescription}
                            onChange={(e) => setExtendedDescription(e.target.value)}
                            placeholder="Add detailed description, implementation notes, or any other relevant information..."
                            className="min-h-[200px] bg-[#252547] border-indigo-500/20 text-white placeholder:text-indigo-200/30 focus:border-indigo-500/50 focus:ring-indigo-500/20"
                        />
                    </div>
                </div>

                <DialogFooter className="border-t border-indigo-500/10 pt-4">
                    <Button
                        variant="ghost"
                        onClick={onClose}
                        className="text-indigo-200 hover:text-white hover:bg-indigo-500/10"
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={handleSave}
                        disabled={isSubmitting}
                        className="bg-indigo-500/20 text-indigo-200 hover:bg-indigo-500/30 disabled:opacity-50"
                    >
                        {isSubmitting ? 'Saving...' : 'Save Changes'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
