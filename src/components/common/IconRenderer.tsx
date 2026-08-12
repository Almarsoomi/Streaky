import React from 'react';
import * as LucideIcons from 'lucide-react';
import { LucideIcon, LucideProps } from 'lucide-react';

interface IconRendererProps extends LucideProps {
  name: string;
  className?: string;
  size?: number;
}

export const AVAILABLE_ICONS = [
  'Laptop',
  'Code',
  'Activity',
  'Dumbbell',
  'BookOpen',
  'Languages',
  'Palette',
  'Heart',
  'Brain',
  'Target',
  'Flame',
  'Coffee',
  'Music',
  'Compass',
  'Sparkles',
  'Zap',
  'Smile',
  'Clock',
  'CheckCircle',
  'Briefcase',
  'PenTool',
  'Camera',
  'GraduationCap',
  'Award'
];

export const IconRenderer: React.FC<IconRendererProps> = ({ name, className = 'w-5 h-5', size, ...props }) => {
  const iconsMap = LucideIcons as unknown as Record<string, LucideIcon>;
  const IconComponent = iconsMap[name] || LucideIcons.Activity;

  return <IconComponent className={className} size={size} {...props} />;
};
