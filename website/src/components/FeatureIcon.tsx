import {
  Globe,
  Image,
  QrCode,
  Share2,
  WifiOff,
  Zap,
} from 'lucide-react';

const ICON_MAP = {
  Image,
  WifiOff,
  QrCode,
  Zap,
  Globe,
  Share2,
} as const;

export type FeatureIconName = keyof typeof ICON_MAP;

export function FeatureIcon({ name, className = 'h-5 w-5' }: { name: FeatureIconName; className?: string }) {
  const Icon = ICON_MAP[name];
  return <Icon className={className} strokeWidth={1.75} aria-hidden="true" />;
}
