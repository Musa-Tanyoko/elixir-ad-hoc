// @ts-ignore - Storybook types not available in build
import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { HamburgerIcon } from './HamburgerIcon';

const meta: Meta<typeof HamburgerIcon> = {
  title: 'Components/HamburgerIcon',
  component: HamburgerIcon,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: 'Animated hamburger menu icon that morphs into an X when toggled. Features smooth CSS transitions and accessibility support.'
      }
    }
  },
  argTypes: {
    isOpen: {
      control: 'boolean',
      description: 'Whether the menu is open (shows X) or closed (shows hamburger)'
    },
    onClick: { action: 'clicked' },
    className: {
      control: 'text',
      description: 'Additional CSS classes to apply'
    }
  }
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Closed: Story = {
  args: {
    isOpen: false,
    onClick: () => console.log('Toggle menu')
  },
  parameters: {
    docs: {
      description: {
        story: 'Hamburger icon in closed state (shows three horizontal bars).'
      }
    }
  }
};

export const Open: Story = {
  args: {
    isOpen: true,
    onClick: () => console.log('Toggle menu')
  },
  parameters: {
    docs: {
      description: {
        story: 'Hamburger icon in open state (shows X formed by rotated bars).'
      }
    }
  }
};

export const Interactive: Story = {
  render: (args: any) => {
    const [isOpen, setIsOpen] = useState(false);
    
    return (
      <div className="p-8 bg-gradient-to-br from-purple-900 to-purple-600 rounded-xl">
        <div className="text-white mb-4 text-center">
          <p>Click the hamburger icon to see the smooth animation</p>
          <p className="text-sm opacity-75">State: {isOpen ? 'Open (X)' : 'Closed (☰)'}</p>
        </div>
        <div className="flex justify-center">
          <HamburgerIcon 
            {...args}
            isOpen={isOpen}
            onClick={() => setIsOpen(!isOpen)}
          />
        </div>
      </div>
    );
  },
  parameters: {
    docs: {
      description: {
        story: 'Interactive hamburger icon demonstrating the smooth morphing animation between hamburger and X states.'
      }
    }
  }
};

export const WithCustomStyling: Story = {
  args: {
    isOpen: false,
    onClick: () => console.log('Toggle menu'),
    className: 'bg-white/10 rounded-lg p-2 hover:bg-white/20'
  },
  parameters: {
    docs: {
      description: {
        story: 'Hamburger icon with custom styling applied via className prop.'
      }
    }
  }
};
