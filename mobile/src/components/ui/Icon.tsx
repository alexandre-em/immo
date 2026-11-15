import React, { useMemo } from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

export type IconName =
  | 'add'
  | 'remove'
  | 'delete'
  | 'voiceNote'
  | 'copy'
  | 'ai'
  | 'back'
  | 'edit'
  | 'share'
  | 'info'
  | 'search'
  | 'expand'
  | 'check'
  | 'close'
  | 'properties'
  | 'compare'
  | 'visit'
  | 'profile'
  | 'photo'
  | 'pending'
  | 'import';

export interface IconProps {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
  accessibilityLabel?: string;
}

/**
 * Carnet Immo - Composant Icon V2
 * Trait 1.9px, bouts arrondis, grille 24x24 px (d'après Comp09Icones.dc.html).
 */
export function Icon({
  name,
  size = 24,
  color = 'currentColor',
  strokeWidth = 1.9,
  accessibilityLabel,
}: IconProps) {
  const paths = useMemo(() => {
    switch (name) {
      case 'add':
        return <Path d="M12 5v14M5 12h14" />;
      case 'remove':
        return <Path d="M5 12h14" />;
      case 'delete':
        return <Path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />;
      case 'voiceNote':
        return (
          <>
            <Rect x={9} y={3} width={6} height={11} rx={3} />
            <Path d="M5 11a7 7 0 0014 0M12 18v3" />
          </>
        );
      case 'copy':
        return (
          <>
            <Rect x={9} y={9} width={11} height={11} rx={3} />
            <Path d="M5 15V6a2 2 0 012-2h9" />
          </>
        );
      case 'ai':
        return (
          <Path d="M12 3l2.4 5.6 6 .5-4.6 4 1.4 5.9L12 15.8 6.8 19l1.4-5.9-4.6-4 6-.5z" />
        );
      case 'back':
        return <Path d="M20 12H5M11 6l-6 6 6 6" />;
      case 'edit':
        return (
          <>
            <Path d="M4 20h4L19 9l-4-4L4 16z" />
            <Path d="M13.5 6.5l4 4" />
          </>
        );
      case 'share':
        return (
          <>
            <Path d="M12 15V4M7.5 8.5L12 4l4.5 4.5" />
            <Path d="M5 12v7h14v-7" />
          </>
        );
      case 'info':
        return (
          <>
            <Circle cx={12} cy={12} r={9} />
            <Path d="M12 11v5M12 8v.01" />
          </>
        );
      case 'search':
        return (
          <>
            <Circle cx={11} cy={11} r={7} />
            <Path d="M20 20l-4-4" />
          </>
        );
      case 'expand':
        return <Path d="M6 9l6 6 6-6" />;
      case 'check':
        return <Path d="M5 12.5l4.5 4.5L19 7" />;
      case 'close':
        return <Path d="M6 6l12 12M18 6L6 18" />;
      case 'properties':
        return (
          <>
            <Path d="M4 11l8-7 8 7" />
            <Path d="M6 10v10h12V10" />
            <Path d="M10 20v-5h4v5" />
          </>
        );
      case 'compare':
        return (
          <>
            <Path d="M7 4v16M17 4v16" />
            <Path d="M3 8l4-4 4 4M13 16l4 4 4-4" />
          </>
        );
      case 'visit':
        return (
          <>
            <Path d="M4 8h3l2-3h6l2 3h3v11H4z" />
            <Circle cx={12} cy={13} r={3.5} />
          </>
        );
      case 'profile':
        return (
          <>
            <Circle cx={12} cy={8} r={4} />
            <Path d="M4 20c1-4 4-6 8-6s7 2 8 6" />
          </>
        );
      case 'photo':
        return (
          <>
            <Rect x={3} y={5} width={18} height={14} rx={3} />
            <Circle cx={9} cy={10} r={1.5} />
            <Path d="M4 18l5-5 4 4 3-3 4 4" />
          </>
        );
      case 'pending':
        return (
          <>
            <Circle cx={12} cy={12} r={9} />
            <Path d="M12 7v5l3 2" />
          </>
        );
      case 'import':
        return (
          <>
            <Path d="M12 16V4M7.5 8.5L12 4l4.5 4.5" />
            <Path d="M5 14v6h14v-6" />
          </>
        );
      default:
        return null;
    }
  }, [name]);

  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="image"
    >
      {paths}
    </Svg>
  );
}
