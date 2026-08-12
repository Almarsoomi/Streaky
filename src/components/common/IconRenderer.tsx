import React from 'react';
import {
  Activity,
  Award,
  BookOpen,
  Brain,
  Briefcase,
  Camera,
  CheckCircle,
  Clock,
  Code,
  Coffee,
  Compass,
  Dumbbell,
  GraduationCap,
  Heart,
  Languages,
  Laptop,
  Music,
  Palette,
  PenTool,
  Smile,
  Sparkles,
  Target,
  Zap,
  Flame,
  LucideIcon,
  LucideProps
} from 'lucide-react';

interface IconRendererProps extends LucideProps {
  name: string;
  className?: string;
  size?: number;
}

/**
 * Icons are imported by name into an explicit map rather than via
 * `import * as LucideIcons`. The namespace import pulls lucide's entire
 * ~1,500-icon catalogue into the bundle because a dynamic `icons[name]`
 * lookup is opaque to tree-shaking. Adding an icon here is a two-line
 * change: import it, then add it to ICON_MAP.
 */
const ICON_MAP: Record<string, LucideIcon> = {
  Activity,
  Award,
  BookOpen,
  Brain,
  Briefcase,
  Camera,
  CheckCircle,
  Clock,
  Code,
  Coffee,
  Compass,
  Dumbbell,
  GraduationCap,
  Heart,
  Languages,
  Laptop,
  Music,
  Palette,
  PenTool,
  Smile,
  Sparkles,
  Target,
  Zap,
  Flame
};

/** Icon names offered in the activity/category pickers. */
export const AVAILABLE_ICONS = Object.keys(ICON_MAP);

export const IconRenderer: React.FC<IconRendererProps> = ({
  name,
  className = 'w-5 h-5',
  size,
  ...props
}) => {
  const IconComponent = ICON_MAP[name] || Activity;

  return <IconComponent className={className} size={size} {...props} />;
};
