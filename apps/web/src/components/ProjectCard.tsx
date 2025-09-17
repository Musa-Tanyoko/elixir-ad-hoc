import {
  TrashIcon,
  ChatBubbleLeftRightIcon,
  PencilIcon,
  EyeIcon,
  RocketLaunchIcon,
  ClockIcon,
  CodeBracketIcon,
  ShoppingCartIcon,
  BuildingLibraryIcon,
  HeartIcon,
  BookOpenIcon,
  HomeIcon,
  TruckIcon,
  ChartBarIcon,
  DevicePhoneMobileIcon,
  LightBulbIcon,
  BoltIcon,
  WrenchScrewdriverIcon,
  ComputerDesktopIcon,
  StarIcon,
  FireIcon,
  PaintBrushIcon,
  TrophyIcon,
  PuzzlePieceIcon,
  GlobeAltIcon,
  BeakerIcon
} from '@heroicons/react/24/outline';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import ProjectDescriptionModal from './ProjectDescriptionModal';

interface ProjectCardProps {
  project: {
    id: number;
    projectId?: string; // Add backend project ID
    name: string; // Changed from 'title' to 'name' to match backend schema
    description: string;
    status: string;
    statusColor: string;
    image: string;
  };
  onEdit?: () => void;
  onFeedback?: () => void;
  onDelete?: () => void;
}

export default function ProjectCard({ project, onEdit, onFeedback, onDelete }: ProjectCardProps) {
  const navigate = useNavigate();
  const handleDevelopmentClick = (projectId: string) => {
    navigate(`/development-iteration/${projectId}`);
  };
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Get status icon based on project status
  const getStatusIcon = () => {
    switch (project.status) {
      case 'Launched':
        return <RocketLaunchIcon className="w-5 h-5" />;
      case 'Waiting For Approval':
        return <ClockIcon className="w-5 h-5" />;
      case 'Development':
        return <CodeBracketIcon className="w-5 h-5" />;
      default:
        return <RocketLaunchIcon className="w-5 h-5" />;
    }
  };

  // Get dynamic Hero Icon based on project icon name or fallback to project type
  const getProjectIcon = () => {
    // Map icon names to components
    const iconMap: { [key: string]: any } = {
      chart: ChartBarIcon,
      rocket: RocketLaunchIcon,
      lightbulb: LightBulbIcon,
      bolt: BoltIcon,
      wrench: WrenchScrewdriverIcon,
      mobile: DevicePhoneMobileIcon,
      computer: ComputerDesktopIcon,
      star: StarIcon,
      fire: FireIcon,
      paintbrush: PaintBrushIcon,
      shopping: ShoppingCartIcon,
      trophy: TrophyIcon,
      puzzle: PuzzlePieceIcon,
      globe: GlobeAltIcon,
      beaker: BeakerIcon,
      heart: HeartIcon
    };

    // If project.image is a valid icon name, use that
    if (iconMap[project.image]) {
      const IconComponent = iconMap[project.image];
      return <IconComponent className="w-14 h-14 text-white/90" />;
    }

    // Fallback to project title based icons for existing projects
    switch (project.name) {
      case 'E-commerce Platform':
        return <ShoppingCartIcon className="w-14 h-14 text-white/90" />;
      case 'Mobile Banking App':
        return <BuildingLibraryIcon className="w-14 h-14 text-white/90" />;
      case 'Healthcare Portal':
        return <HeartIcon className="w-14 h-14 text-white/90" />;
      case 'Learning Management System':
        return <BookOpenIcon className="w-14 h-14 text-white/90" />;
      case 'Real Estate Portal':
        return <HomeIcon className="w-14 h-14 text-white/90" />;
      case 'Food Delivery App':
        return <TruckIcon className="w-14 h-14 text-white/90" />;
      case 'Project Management Tool':
        return <ChartBarIcon className="w-14 h-14 text-white/90" />;
      case 'Social Media Platform':
        return <DevicePhoneMobileIcon className="w-14 h-14 text-white/90" />;
      default:
        return <ChartBarIcon className="w-14 h-14 text-white/90" />;
    }
  };

  const isLaunched = project.status === 'Launched';

  return (
    <>
      <ProjectDescriptionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onDevelopmentClick={handleDevelopmentClick}
        project={project}
      />
      <div className="flip-card">
        <div className="flip-card-inner">
          {/* Front Side */}
          <div className="flip-card-front">
            <div className="flex flex-col items-center h-full p-6">
              {/* Status Tag */}
              <div className="w-full flex justify-start mb-6">
                <span className={`${project.statusColor} text-white text-xs px-3 py-1.5 rounded-full flex items-center gap-1 backdrop-blur-sm shadow-lg border border-white/10`}>
                  {getStatusIcon()}
                  <span style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: '500' }}>
                    {project.status}
                  </span>
                </span>
              </div>

              {/* Project Icon */}
              <div className="flex-1 flex items-center justify-center mb-6">
                {getProjectIcon()}
              </div>

              {/* Project Info */}
              <div className="w-full text-center">
                <h3
                  className="text-white text-lg mb-3 line-clamp-2"
                  style={{ fontFamily: 'system-ui, -apple-system, sans-serif', fontWeight: '700' }}
                >
                  {project.name}
                </h3>
                <p
                  className="text-white/70 text-sm leading-relaxed line-clamp-3 px-2"
                  style={{
                    fontFamily: 'Inter, system-ui, sans-serif',
                    fontWeight: '400'
                  }}
                >
                  {project.description}
                </p>
              </div>
            </div>
          </div>

          {/* Back Side */}
          <div className="flip-card-back">
            <div className="flex flex-col items-center justify-center h-full p-6">
              <h3
                className="text-white text-lg mb-6 text-center"
                style={{ fontFamily: 'system-ui, -apple-system, sans-serif', fontWeight: '700' }}
              >
                Project Actions
              </h3>

              {/* 2x2 Grid Layout */}
              <div className="action-grid">
                <div className="grid-up">
                  {/* View Button - Top Left */}
                  <button
                    className="action-card action-card1"
                    onClick={() => {
                      console.log('Eye button clicked!', { 
                        projectId: project.projectId, 
                        id: project.id, 
                        title: project.name 
                      });
                      const targetProjectId = project.projectId || project.id;
                      console.log('Navigating to:', `/development-iteration/${targetProjectId}`);
                      navigate(`/development-iteration/${targetProjectId}`);
                    }}
                    title="View Development Iteration"
                  >
                    <EyeIcon className="action-icon view-icon" />
                  </button>

                  {/* Edit Button - Top Right */}
                  <button
                    className={`action-card action-card2 ${isLaunched ? 'blur-[1px] opacity-50 cursor-not-allowed' : ''}`}
                    onClick={onEdit}
                    title="Edit Project"
                    disabled={isLaunched}
                  >
                    <PencilIcon className="action-icon edit-icon" />
                  </button>
                </div>

                <div className="grid-down">
                  {/* Delete Button - Bottom Left */}
                  <button
                    className={`action-card action-card3 ${isLaunched ? 'blur-[1px] opacity-50 cursor-not-allowed' : ''}`}
                    onClick={onDelete}
                    title="Delete Project"
                    disabled={isLaunched}
                  >
                    <TrashIcon className="action-icon delete-icon" />
                  </button>

                  {/* Feedback Button - Bottom Right */}
                  <button
                    className={`action-card action-card4 ${isLaunched ? 'blur-[1px] opacity-50 cursor-not-allowed' : ''}`}
                    onClick={onFeedback}
                    title="Provide Feedback"
                    disabled={isLaunched}
                  >
                    <ChatBubbleLeftRightIcon className="action-icon feedback-icon" />
                  </button>
                </div>
              </div>

              {/* Tooltip text */}
              <p
                className="text-white/60 text-xs mt-4"
                style={{ fontFamily: 'Inter, system-ui, sans-serif', fontWeight: '400' }}
              >
                {isLaunched ? 'Project has been launched' :
                    'Click the eye icon to view development iteration'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* CSS Styles */}
      <style>{`
        .flip-card {
          background-color: transparent;
          width: 100%;
          height: 320px;
          perspective: 1000px;
          font-family: sans-serif;
        }

        .flip-card-inner {
          position: relative;
          width: 100%;
          height: 100%;
          text-align: center;
          transition: transform 0.8s;
          transform-style: preserve-3d;
        }

        .flip-card:hover .flip-card-inner {
          transform: rotateY(180deg);
        }

        .flip-card-front, .flip-card-back {
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
          position: absolute;
          display: flex;
          flex-direction: column;
          justify-content: center;
          width: 100%;
          height: 100%;
          -webkit-backface-visibility: hidden;
          backface-visibility: hidden;
          border: 1px solid rgba(255, 255, 255, 0.2);
          border-radius: 1rem;
        }

        .flip-card-front {
          background: rgba(255, 255, 255, 0.05);
          backdrop-filter: blur(12px);
          color: white;
        }

        .flip-card-back {
          background: linear-gradient(120deg,
            rgba(147, 51, 234, 0.1) 30%,
            rgba(168, 85, 247, 0.15) 88%,
            rgba(79, 70, 229, 0.1) 40%,
            rgba(99, 102, 241, 0.12) 78%);
          backdrop-filter: blur(12px);
          color: white;
          transform: rotateY(180deg);
        }

        .action-grid {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .grid-up {
          display: flex;
          flex-direction: row;
          gap: 0.5rem;
        }

        .grid-down {
          display: flex;
          flex-direction: row;
          gap: 0.5rem;
        }

        .action-card {
          width: 70px;
          height: 70px;
          outline: none;
          border: none;
          background: rgba(255, 255, 255, 0.15);
          backdrop-filter: blur(12px);
          border: 1px solid rgba(255, 255, 255, 0.2);
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
          transition: 0.3s ease-in-out;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 50;
          position: relative;
        }

        .action-icon {
          width: 22px;
          height: 22px;
          transition: 0.3s ease-in-out;
          color: white;
        }

        /* Border radius configurations */
        .action-card1 {
          border-radius: 70px 8px 8px 8px;
        }

        .action-card2 {
          border-radius: 8px 70px 8px 8px;
        }

        .action-card3 {
          border-radius: 8px 8px 8px 70px;
        }

        .action-card4 {
          border-radius: 8px 8px 70px 8px;
        }

        /* Hover effects */
        .action-card1:not(:disabled):hover {
          transform: scale(1.1);
          background-color: #22c55e;
          z-index: 60;
        }

        .action-card1:not(:disabled):hover .view-icon {
          color: white;
        }

        .action-card2:not(:disabled):hover {
          transform: scale(1.1);
          background-color: #a855f7;
          z-index: 60;
        }

        .action-card2:not(:disabled):hover .edit-icon {
          color: white;
        }

        .action-card3:not(:disabled):hover {
          transform: scale(1.1);
          background-color: #ef4444;
          z-index: 60;
        }

        .action-card3:not(:disabled):hover .delete-icon {
          color: white;
        }

        .action-card4:not(:disabled):hover {
          transform: scale(1.1);
          background-color: #3b82f6;
          z-index: 60;
        }

        .action-card4:not(:disabled):hover .feedback-icon {
          color: white;
        }

        /* Enhanced hover effects for cards */
        .flip-card-front:hover {
          background: rgba(255, 255, 255, 0.1);
          transition: background 0.3s ease-in-out;
        }
      `}</style>
    </>
  );
}