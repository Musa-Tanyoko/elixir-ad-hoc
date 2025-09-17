import React, { useMemo } from 'react';
import { useOutletContext } from '../WizardContext';
import { SelectableCard } from '../../../components/wizard/SelectableCard';
import { WizardData } from '../../../types/wizard';
import { validateStep2, getStepCompletion } from '../../../utils/wizardValidation';
import { 
  RectangleGroupIcon, 
  BookOpenIcon, 
  ChatBubbleLeftRightIcon, 
  ShoppingCartIcon, 
  UsersIcon, 
  DocumentTextIcon, 
  BriefcaseIcon, 
  SwatchIcon,
  InformationCircleIcon,
  UserGroupIcon,
  CircleStackIcon,
  FolderOpenIcon
} from '@heroicons/react/24/outline';

interface WizardContextType {
  wizardData: WizardData;
  updateWizardData: (updates: Partial<WizardData>) => void;
}

const TEMPLATES = [
  // General Templates
  {
    id: 'saas',
    title: 'SaaS Dashboard',
    description: 'Complete admin dashboard with analytics, user management, authentication, billing, and settings. Perfect for software-as-a-service applications.',
    icon: RectangleGroupIcon,
    iconColor: 'text-white',
    category: 'general'
  },
  {
    id: 'docs',
    title: 'Documentation Site',
    description: 'Content-focused documentation platform with search functionality, versioned docs, API references, and markdown support.',
    icon: BookOpenIcon,
    iconColor: 'text-white',
    category: 'general'
  },
  {
    id: 'chat',
    title: 'Chat Application',
    description: 'Real-time messaging platform with channels, direct messages, presence indicators, file sharing, and notification system.',
    icon: ChatBubbleLeftRightIcon,
    iconColor: 'text-white',
    category: 'general'
  },
  {
    id: 'ecommerce',
    title: 'E-commerce Store',
    description: 'Full-featured online store with product catalog, shopping cart, payment processing, order management, and inventory tracking.',
    icon: ShoppingCartIcon,
    iconColor: 'text-white',
    category: 'general'
  },
  {
    id: 'social',
    title: 'Social Platform',
    description: 'Social networking platform with user profiles, feeds, posts, comments, likes, following system, and content moderation.',
    icon: UsersIcon,
    iconColor: 'text-white',
    category: 'general'
  },
  {
    id: 'blog',
    title: 'Blog & CMS',
    description: 'Content management system with blog functionality, article editor, categories, tags, comments, and SEO optimization.',
    icon: DocumentTextIcon,
    iconColor: 'text-white',
    category: 'general'
  },
  {
    id: 'portfolio',
    title: 'Portfolio Site',
    description: 'Professional portfolio website with project showcases, about section, contact forms, testimonials, and responsive design.',
    icon: BriefcaseIcon,
    iconColor: 'text-white',
    category: 'general'
  },
  {
    id: 'landing',
    title: 'Landing Page',
    description: 'High-converting landing page with hero sections, feature highlights, testimonials, pricing tables, and call-to-action buttons.',
    icon: SwatchIcon,
    iconColor: 'text-white',
    category: 'general'
  },
  // App-Specific Templates
  {
    id: 'crm',
    title: 'CRM',
    description: 'Customer Relationship Management system for managing leads, customers, and sales pipelines',
    icon: UserGroupIcon,
    iconColor: 'text-white',
    category: 'app'
  },
  {
    id: 'erp',
    title: 'ERP',
    description: 'Enterprise Resource Planning system for managing business operations and processes',
    icon: CircleStackIcon,
    iconColor: 'text-white',
    category: 'app'
  },
  {
    id: 'crowdsourcing',
    title: 'Crowdsourcing',
    description: 'Platform for collecting ideas, feedback, and contributions from a large group of people',
    icon: UserGroupIcon,
    iconColor: 'text-white',
    category: 'app'
  },
  {
    id: 'elearning',
    title: 'eLearning',
    description: 'Online learning management system with courses, assessments, and progress tracking',
    icon: DocumentTextIcon,
    iconColor: 'text-white',
    category: 'app'
  }
];

export function Step2TemplateSelection() {
  const { wizardData, updateWizardData } = useOutletContext<WizardContextType>();

  // Validation
  const validation = useMemo(() => validateStep2(wizardData), [wizardData]);
  const completion = useMemo(() => getStepCompletion(2, wizardData), [wizardData]);

  const toggleTemplate = (templateId: string) => {
    const current = wizardData.selectedTemplates;
    let updated: string[];

    if (current.includes(templateId)) {
      // Remove if already selected
      updated = current.filter(id => id !== templateId);
    } else if (current.length < 2) {
      // Add if less than 2 selected
      updated = [...current, templateId];
    } else {
      // Replace the first selection if already at max (2)
      updated = [current[1], templateId];
    }

    updateWizardData({ selectedTemplates: updated });
  };

  const canSelect = (templateId: string) => {
    return wizardData.selectedTemplates.includes(templateId) || wizardData.selectedTemplates.length < 2;
  };

  return (
    <div className="space-y-8">
        {/* Step Info */}
        <div className="text-center">
          <h3 className="text-xl font-semibold text-white mb-2">Choose Your Starting Point</h3>
          <p className="text-white/70 text-sm max-w-2xl mx-auto">
            Select up to 2 templates to combine features from multiple sources. 
            Templates provide a solid foundation and can be customized to match your specific needs.
          </p>
        </div>

        {/* Selection Counter */}
        <div className="text-center">
          <p className="text-white/70 text-sm">
            Select up to 2 templates ({wizardData.selectedTemplates.length}/2)
          </p>
        </div>



        {/* Templates Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {TEMPLATES.map((template) => (
            <SelectableCard
              key={template.id}
              id={template.id}
              title={template.title}
              description={template.description}
              icon={template.icon}
              iconColor={template.iconColor}
              isSelected={wizardData.selectedTemplates.includes(template.id)}
              onToggle={toggleTemplate}
              disabled={!canSelect(template.id)}
              compact={true}
            />
          ))}
        </div>

        {/* Selection Summary */}
        {wizardData.selectedTemplates.length > 0 && (
          <div className="bg-white/5 rounded-lg p-4 border border-white/10 backdrop-blur-sm">
            <h4 className="text-sm font-medium text-white mb-2">Selected Templates</h4>
            <div className="flex flex-wrap gap-2">
              {wizardData.selectedTemplates.map(templateId => {
                const template = TEMPLATES.find(t => t.id === templateId);
                return template ? (
                  <span
                    key={templateId}
                    className="px-3 py-1 bg-blue-500/20 border border-blue-400/30 rounded-full text-sm text-blue-400"
                  >
                    {template.title}
                  </span>
                ) : null;
              })}
            </div>
            <p className="text-xs text-white/60 mt-2">
              {wizardData.selectedTemplates.length} template{wizardData.selectedTemplates.length !== 1 ? 's' : ''} selected
            </p>
          </div>
        )}

        {/* Template Combination Benefits */}
        {wizardData.selectedTemplates.length > 1 && (
          <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-4">
            <div className="flex items-center space-x-2 mb-2">
              <span className="w-4 h-4 text-green-400">ℹ</span>
              <h5 className="text-green-400 text-sm font-medium">Template Combination Benefits</h5>
            </div>
            <p className="text-green-300/80 text-sm">
              Combining multiple templates allows you to leverage features from different domains, 
              creating a more comprehensive solution that can serve diverse use cases and user needs.
            </p>
          </div>
        )}

        {/* Validation Feedback */}
        {validation.warnings.selectedTemplates && (
          <div className="p-4 bg-white/5 rounded-lg border border-white/10 backdrop-blur-sm">
                             <div className="flex items-center gap-2 text-yellow-400 text-sm mb-2">
                   <InformationCircleIcon className="w-4 h-4" />
                   <span className="font-medium">Suggestion:</span>
                 </div>
            <p className="text-sm text-yellow-400 ml-6">
              {validation.warnings.selectedTemplates}
            </p>
            <div className="mt-3 p-2 bg-blue-500/10 rounded border border-blue-400/20">
              <p className="text-xs text-blue-400">
                💡 Templates are optional but provide a great starting point for your project. You can select up to 2 templates to combine features.
              </p>
            </div>
          </div>
        )}
      </div>
  );
}
