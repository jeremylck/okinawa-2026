import {
  Cloud,
  CloudFog,
  CloudLightning,
  CloudMoon,
  CloudRain,
  CloudSnow,
  CloudSun,
  Moon,
  Sun,
} from '../icons';
import { describeWmoCode } from '../../utils/weather';

interface WeatherGlyphProps {
  code: number;
  isNight?: boolean;
  size?: number;
  muted?: boolean;
  className?: string;
}

export function WeatherGlyph({
  code,
  isNight = false,
  size = 14,
  muted = false,
  className = '',
}: WeatherGlyphProps) {
  const { kind } = describeWmoCode(code);

  let IconComponent = Cloud;
  let color = muted ? '#8E989E' : '#5E6F7A';

  switch (kind) {
    case 'clear':
      IconComponent = isNight ? Moon : Sun;
      if (!muted) color = isNight ? '#4A5A66' : '#B87314';
      break;
    case 'partly-cloudy':
      IconComponent = isNight ? CloudMoon : CloudSun;
      if (!muted) color = isNight ? '#4A5A66' : '#9A6B1C';
      break;
    case 'cloudy':
      IconComponent = Cloud;
      if (!muted) color = '#5E6F7A';
      break;
    case 'fog':
      IconComponent = CloudFog;
      if (!muted) color = '#5E6F7A';
      break;
    case 'rain':
      IconComponent = CloudRain;
      if (!muted) color = '#0E5A7A';
      break;
    case 'thunder':
      IconComponent = CloudLightning;
      if (!muted) color = '#B84426';
      break;
    case 'snow':
      IconComponent = CloudSnow;
      if (!muted) color = '#4A5A66';
      break;
  }

  return (
    <IconComponent
      size={size}
      weight="fill"
      style={{ color }}
      className={`shrink-0 ${className}`.trim()}
      aria-hidden="true"
    />
  );
}
