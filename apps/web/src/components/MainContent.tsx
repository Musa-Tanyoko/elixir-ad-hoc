import {
  CheckCircle,
  ChevronRight,
  Clock,
  Rocket,
  Wrench,
  EyeIcon,
  Settings,
  LayoutGrid,
  List,
} from "lucide-react";
import ProjectCard from "./ProjectCard";
import ProjectListView from "./ProjectListView";
import EditProjectModal from "./EditProjectModal";
import FeedbackModal from "./FeedbackModal";
import DeleteConfirmationModal from "./DeleteConfirmationModal";
import { Button } from "./ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "./ui/tooltip";
import { useState, useMemo, useEffect } from "react";
import { useProjectContext } from "../context/ProjectContext";
import { useNavigate } from 'react-router-dom';
import ProjectDescriptionModal from "./ProjectDescriptionModal";
import { trpc } from "../lib/trpc";
import { useQueryClient } from "@tanstack/react-query";

interface MainContentProps {
  isNavExpanded: boolean;
  onOpenRightSidebar?: () => void;
  viewMode?: 'grid' | 'list';
  onViewModeChange?: (mode: 'grid' | 'list') => void;
}

export default function MainContent({
  isNavExpanded,
  onOpenRightSidebar,
  viewMode = 'grid',
  onViewModeChange,
}: MainContentProps) {
  const navigate = useNavigate();
  const { projects, setProjects } = useProjectContext();
  const [activeFilter, setActiveFilter] = useState("All Projects");
  const [searchQuery, setSearchQuery] = useState("");
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [feedbackModalOpen, setFeedbackModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<any>(null);
  const [currentNotificationIndex, setCurrentNotificationIndex] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Get query client for cache invalidation
  const queryClient = useQueryClient();

  // tRPC mutation for deleting projects
  // @ts-ignore
  const deleteProjectMutation = trpc.project.delete.useMutation({
    onSuccess: (data: any) => {
      console.log("Project deleted successfully:", data);
      
      // Remove project from local state
      if (selectedProject) {
        const updatedProjects = projects.filter(
          (project) => project.projectId !== selectedProject.projectId
        );
        setProjects(updatedProjects);

        // Check if current filter becomes empty after deletion
        const filteredCount =
          activeFilter === "All Projects"
            ? updatedProjects.length
            : updatedProjects.filter(
              (project) => project.status === activeFilter,
            ).length;

        // If current filter becomes empty, switch to "All Projects"
        if (filteredCount === 0 && activeFilter !== "All Projects") {
          setActiveFilter("All Projects");
        }
      }

      // Invalidate and refetch projects query to sync with backend
      queryClient.invalidateQueries({ queryKey: ['project', 'list'] });
      
      // Close modal
      setDeleteModalOpen(false);
      setSelectedProject(null);
    },
    onError: (error: any) => {
      console.error("Failed to delete project:", error);
      // You could show a toast notification here
    }
  });

  // Calculate project counts by status
  const projectCounts = useMemo(() => {
    const counts = {
      total: projects.length,
      waiting: projects.filter((p) => p.status === "Waiting For Approval").length,
      development: projects.filter((p) => p.status === "Development").length,
      launched: projects.filter((p) => p.status === "Launched").length,
    };
    return counts;
  }, [projects]);

  const filterTabs = [
    {
      label: "All Projects",
      key: "all",
      count: projectCounts.total,
    },
    {
      label: "Waiting For Approval",
      key: "waiting",
      count: projectCounts.waiting,
    },
    {
      label: "Development",
      key: "development",
      count: projectCounts.development,
    },
    {
      label: "Launched",
      key: "launched",
      count: projectCounts.launched,
    },
  ];

  // Filter projects based on active filter and search query
  const filteredProjects = useMemo(() => {
    let filtered = [...projects];

    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      filtered = filtered.filter(project =>
        project.name.toLowerCase().includes(query)
      );
    }

    // Apply status filter
    if (activeFilter !== "All Projects") {
      filtered = filtered.filter((project) => project.status === activeFilter);
    }

    return filtered;
  }, [activeFilter, projects, searchQuery]);

  // Handle filter change
  const handleFilterChange = (filterLabel: string) => {
    setActiveFilter(filterLabel);
  };

  // Handle tab navigation via dots
  const handleTabDotClick = (tabLabel: string) => {
    handleFilterChange(tabLabel);
  };

  // Handle edit project
  const handleEditProject = (project: any) => {
    setSelectedProject(project);
    setEditModalOpen(true);
  };

  // Handle feedback project
  const handleFeedbackProject = (project: any) => {
    setSelectedProject(project);
    setFeedbackModalOpen(true);
  };

  // Handle delete project
  const handleDeleteProject = (project: any) => {
    setSelectedProject(project);
    setDeleteModalOpen(true);
  };

  // Handle close edit modal
  const handleCloseEditModal = () => {
    setEditModalOpen(false);
    setSelectedProject(null);
  };

  // Handle close feedback modal
  const handleCloseFeedbackModal = () => {
    setFeedbackModalOpen(false);
    setSelectedProject(null);
  };

  // Handle close delete modal
  const handleCloseDeleteModal = () => {
    setDeleteModalOpen(false);
    setSelectedProject(null);
  };

  // Handle confirm delete - Now uses tRPC to delete from backend
  const handleConfirmDelete = async () => {
    if (selectedProject && selectedProject.projectId) {
      try {
        await deleteProjectMutation.mutateAsync({
          projectId: selectedProject.projectId
        });
      } catch (error) {
        console.error("Error deleting project:", error);
        // Handle error (show toast, etc.)
      }
    } else {
      console.warn("Cannot delete project: missing projectId");
      // Fallback to local deletion for projects without backend ID
      if (selectedProject) {
        const updatedProjects = projects.filter(
          (project) => project.id !== selectedProject.id,
        );
        setProjects(updatedProjects);
        console.log("Project deleted locally:", selectedProject.title);
      }
    }
  };

  // Auto-slide notification every 5 seconds
  useEffect(() => {
    if (projects.length === 0) return;

    const interval = setInterval(() => {
      setCurrentNotificationIndex((prevIndex) =>
        prevIndex >= projects.length - 1 ? 0 : prevIndex + 1,
      );
    }, 5000);

    return () => clearInterval(interval);
  }, [projects.length]);

  // Get current project for notification
  const currentProject = projects[currentNotificationIndex];

  // Generate notification content based on project status
  const getNotificationContent = (project: any) => {
    if (!project) return null;

    let statusText = "";
    let icon = null;
    let description = "";

    switch (project.status) {
      case "Launched":
        statusText = "was Launched";
        icon = <Rocket size={32} className="text-white" />;
        description =
          "Hey there! We would like to let you know that your project has been successfully developed and launched.";
        break;
      case "Development":
        statusText = "is in Development";
        icon = <Wrench size={32} className="text-white" />;
        description =
          "Your project is currently being developed by our team. We'll keep you updated on the progress.";
        break;
      case "Waiting For Approval":
        statusText = "is Waiting For Approval";
        icon = <Clock size={32} className="text-white" />;
        description =
          "Your project has been submitted and is currently waiting for approval from our review team.";
        break;
      default:
        statusText = "has been updated";
        icon = <CheckCircle size={32} className="text-white" />;
        description = "There has been an update to your project status.";
    }

    return {
      title: `Your project ${project.name} ${statusText}`,
      description,
      icon,
    };
  };

  const notificationContent = currentProject
    ? getNotificationContent(currentProject)
    : null;

  const handleViewDetails = () => {
    navigate('/development-iteration');
  };

  return (
    <div className="flex-1 p-4 md:p-8 overflow-y-auto">
      <div className="relative">
        {/* Header with Title and Search */}
        <div className="flex justify-between items-start mb-8">
          <h1 className="text-2xl font-bold text-white mt-3">Client Dashboard</h1>
          <div className="relative -mt-2">
            <button className="search-icon">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                height="28px"
                width="28px"
              >
                <path
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  strokeWidth="2"
                  stroke="#fff"
                  d="M11.5 21C16.7467 21 21 16.7467 21 11.5C21 6.25329 16.7467 2 11.5 2C6.25329 2 2 6.25329 2 11.5C2 16.7467 6.25329 21 11.5 21Z"
                ></path>
                <path
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  strokeWidth="2"
                  stroke="#fff"
                  d="M22 22L20 20"
                ></path>
              </svg>
            </button>
            <input
              placeholder="search.."
              className="search-input-new"
              name="text"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {/* Notification Panel */}
        {notificationContent && (
          <div className="relative overflow-hidden bg-white/95 backdrop-blur-md border border-white/30 rounded-2xl p-4 md:p-6 mb-6 md:mb-8 shadow-xl">
            <div
              key={currentNotificationIndex}
              className="flex flex-col md:flex-row items-center gap-4 md:gap-0 md:justify-between animate-slide-in"
            >
              <div className="flex-1 text-center md:text-left">
                <h2
                  className="text-lg md:text-xl text-gray-900 mb-2"
                  style={{
                    fontFamily:
                      "system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
                    fontWeight: "700",
                  }}
                >
                  {notificationContent.title}
                </h2>
                <p
                  className="text-sm text-gray-600 mb-4 max-w-md"
                  style={{
                    fontFamily:
                      "Inter, system-ui, sans-serif",
                    fontWeight: "400",
                  }}
                >
                  {notificationContent.description}
                </p>
                <div className="flex justify-center md:justify-start gap-3">
                  <Button
                    className="bg-purple-700 hover:bg-purple-800 text-white px-6 py-2 rounded-lg"
                    style={{
                      fontFamily:
                        "Inter, system-ui, sans-serif",
                      fontWeight: "500",
                    }}
                    onClick={() => {
                      setSelectedProject(currentProject);
                      setIsModalOpen(true);
                    }}
                  >
                    View Now
                  </Button>
                </div>
              </div>
              <div className="md:ml-6">
                <div className="w-16 h-16 bg-purple-700 rounded-full flex items-center justify-center">
                  {notificationContent.icon}
                </div>
              </div>
            </div>

            {/* Progress Indicators */}
            <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 flex gap-2">
              {projects.map((_, index) => (
                <div
                  key={index}
                  className={`w-2 h-2 rounded-full transition-all duration-300 cursor-pointer ${index === currentNotificationIndex
                    ? "bg-purple-700 scale-125"
                    : "bg-gray-300 hover:bg-gray-400"
                    }`}
                  onClick={() =>
                    setCurrentNotificationIndex(index)
                  }
                />
              ))}
            </div>
          </div>
        )}

        {/* My Projects Section */}
        <div>
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <h2
                className="text-lg md:text-xl text-white"
                style={{
                  fontFamily:
                    "system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
                  fontWeight: "700",
                }}
              >
                My Projects
              </h2>
              <div className="flex items-center bg-white/10 rounded-lg p-1">
                <button
                  onClick={() => onViewModeChange?.('grid')}
                  className={`p-2 rounded ${viewMode === 'grid' ? 'bg-white/20' : 'hover:bg-white/15'}`}
                >
                  <LayoutGrid className="w-4 h-4 text-white" />
                </button>
                <button
                  onClick={() => onViewModeChange?.('list')}
                  className={`p-2 rounded ${viewMode === 'list' ? 'bg-white/20' : 'hover:bg-white/15'}`}
                >
                  <List className="w-4 h-4 text-white" />
                </button>
              </div>
            </div>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    onClick={onOpenRightSidebar}
                    className="p-3 bg-purple-500/80 hover:bg-purple-500 rounded-full flex items-center justify-center transition-all duration-200 group relative"
                  >
                    <div className="relative w-7 h-7">
                      <Settings
                        className="w-5 h-5 text-white absolute top-0 left-0 animate-spin-slow group-hover:text-white"
                        style={{ animationDuration: '4s' }}
                      />
                      <Settings
                        className="w-4 h-4 text-white absolute bottom-0 right-0 animate-spin-slow group-hover:text-white"
                        style={{ animationDuration: '3s', animationDirection: 'reverse' }}
                      />
                      <Settings
                        className="w-4 h-4 text-white absolute bottom-0 left-0.5 animate-spin-slow group-hover:text-white"
                        style={{ animationDuration: '3.5s' }}
                      />
                    </div>
                  </button>
                </TooltipTrigger>
                <TooltipContent className="bg-white/10 backdrop-blur-md border border-white/20 text-white">
                  <p>Create Project</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>

          {/* Filter Tabs with Project Counts */}
          <div className="flex flex-wrap gap-2 md:gap-4 mb-6">
            {filterTabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => handleFilterChange(tab.label)}
                className={`px-3 md:px-4 py-2 rounded-full text-sm transition-all duration-200 backdrop-blur-sm border ${activeFilter === tab.label
                  ? "bg-white/95 text-gray-900 border-white/30 shadow-lg"
                  : "bg-white/10 text-white/80 hover:bg-white/20 border-white/20"
                  }`}
                style={{
                  fontFamily: "Inter, system-ui, sans-serif",
                  fontWeight: "500",
                }}
              >
                {tab.label} ({tab.count})
              </button>
            ))}
          </div>

          {/* Project View */}
          {viewMode === 'grid' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6 mb-6">
              {filteredProjects.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  onEdit={() => handleEditProject(project)}
                  onFeedback={() =>
                    handleFeedbackProject(project)
                  }
                  onDelete={() => handleDeleteProject(project)}
                />
              ))}
            </div>
          ) : (
            <ProjectListView
              projects={filteredProjects}
              onProjectClick={(projectId) => {
                const project = projects.find(p => p.id === projectId);
                if (project) {
                  setSelectedProject(project);
                  setIsModalOpen(true);
                }
              }}
            />
          )}

          {/* Show message when no projects in current filter */}
          {filteredProjects.length === 0 && (
            <div className="text-center py-12">
              <div className="text-white/60 text-lg mb-2">
                No projects found
              </div>
              <div className="text-white/40 text-sm">
                {activeFilter === "All Projects"
                  ? "You haven't created any projects yet."
                  : `No projects in "${activeFilter}" status.`}
              </div>
            </div>
          )}

          {/* Tab Navigation Dots - Now aligned with filter tabs */}
          {filteredProjects.length > 0 && (
            <div className="flex justify-center gap-3">
              {filterTabs.map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => handleTabDotClick(tab.label)}
                  className={`w-4 h-4 rounded-full transition-all duration-300 transform hover:scale-110 ${activeFilter === tab.label
                    ? "bg-white shadow-lg scale-110"
                    : "bg-white/30 hover:bg-white/50"
                    }`}
                  title={`${tab.label} (${tab.count})`}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Edit Project Modal */}
      {selectedProject && (
        <EditProjectModal
          isOpen={editModalOpen}
          onClose={handleCloseEditModal}
          project={selectedProject}
        />
      )}

      {/* Feedback Modal */}
      {selectedProject && (
        <FeedbackModal
          isOpen={feedbackModalOpen}
          onClose={handleCloseFeedbackModal}
          project={selectedProject}
        />
      )}

      {/* Delete Confirmation Modal */}
      {selectedProject && (
        <DeleteConfirmationModal
          isOpen={deleteModalOpen}
          onClose={handleCloseDeleteModal}
          onConfirm={handleConfirmDelete}
          project={selectedProject}
        />
      )}

      {/* Project Description Modal */}
      {selectedProject && (
        <ProjectDescriptionModal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setSelectedProject(null);
          }}
          onDevelopmentClick={(projectId) => navigate(`/development-iteration/${projectId}`)}
          project={selectedProject}
        />
      )}

      {/* CSS Styles */}
      <style>{`
                .search-input-new {
                    border-style: none;
                    height: 50px;
                    width: 50px;
                    padding: 10px;
                    outline: none;
                    border-radius: 50%;
                    transition: .5s ease-in-out;
                    background-color: transparent;
                    padding-right: 40px;
                    color: #fff;
                    position: absolute;
                    top: 0;
                    right: 0;
                }

                .search-input-new::placeholder,
                .search-input-new {
                    font-family: 'Trebuchet MS', 'Lucida Sans Unicode', 'Lucida Grande', 'Lucida Sans', Arial, sans-serif;
                    font-size: 17px;
                    font-weight: 500;
                }

                .search-input-new::placeholder {
                    color: rgba(255, 255, 255, 0.6);
                }

                .search-icon {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    position: absolute;
                    right: 0px;
                    cursor: pointer;
                    width: 50px;
                    height: 50px;
                    outline: none;
                    border-style: none;
                    border-radius: 50%;
                    pointer-events: painted;
                    background-color: transparent;
                    transition: .2s linear;
                    z-index: 1;
                }

                .search-icon svg {
                    filter: drop-shadow(0 0 2px rgba(255, 255, 255, 0.3));
                }

                .search-icon:hover svg {
                    transform: scale(1.1);
                    filter: drop-shadow(0 0 4px rgba(255, 255, 255, 0.5));
                }

                .search-icon:focus ~ .search-input-new,
                .search-input-new:focus {
                    box-shadow: none;
                    width: 250px;
                    border-radius: 0px;
                    background-color: transparent;
                    border-bottom: 3px solid #7e4fd4;
                    transition: all 500ms cubic-bezier(0, 0.110, 0.35, 2);
                }

                @keyframes slide-in {
                    from {
                        opacity: 0;
                        transform: translateX(30px);
                    }
                    to {
                        opacity: 1;
                        transform: translateX(0);
                    }
                }

                .animate-slide-in {
                    animation: slide-in 0.6s ease-out;
                }
            `}</style>
    </div>
  );
}