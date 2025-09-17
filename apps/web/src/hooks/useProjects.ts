import { useState, useEffect } from 'react';
import { ProjectService } from '../services/projects';
import type { Project } from '../types/project';

export const useProjects = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const loadProjects = async () => {
      try {
        setLoading(true);
        const projectsData = await ProjectService.getProjects();
        setProjects(projectsData);
        setError(null);
      } catch (err) {
        setError(err as Error);
        console.error('Failed to load projects:', err);
      } finally {
        setLoading(false);
      }
    };

    loadProjects();
  }, []);

  return { projects, loading, error };
};
