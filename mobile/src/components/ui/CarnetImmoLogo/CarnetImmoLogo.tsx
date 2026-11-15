import React, { memo } from 'react';
import Svg, {
  Circle,
  Defs,
  G,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';

export interface CarnetImmoLogoProps {
  /** Taille (largeur et hauteur) du logo en pixels */
  size?: number;
  /** Identifiant de test */
  testID?: string;
}

/**
 * Logo vectoriel de Carnet Immo.
 */
export const CarnetImmoLogo = memo<CarnetImmoLogoProps>(
  ({ size = 38, testID }) => (
    <Svg
      testID={testID}
      width={size}
      height={size}
      viewBox="0 0 120 120"
      accessibilityRole="image"
      accessibilityLabel="Carnet Immo"
    >
      <Defs>
        <LinearGradient id="carnetBg" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#2B6A56" />
          <Stop offset="1" stopColor="#143A2F" />
        </LinearGradient>
        <RadialGradient
          id="carnetGlow"
          cx="58"
          cy="78"
          r="56"
          gradientUnits="userSpaceOnUse"
        >
          <Stop offset="0" stopColor="#F0B429" stopOpacity="0.6" />
          <Stop offset="1" stopColor="#F0B429" stopOpacity="0.06" />
        </RadialGradient>
        <LinearGradient id="carnetPage" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#FFFFFF" />
          <Stop offset="1" stopColor="#DCE6E0" />
        </LinearGradient>
        <LinearGradient id="carnetDoor" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#FFD15A" />
          <Stop offset="1" stopColor="#F0B429" />
        </LinearGradient>
      </Defs>
      <Rect width={120} height={120} rx={27} fill="url(#carnetBg)" />
      <G transform="translate(-1.5 3)">
        <Path d="M58 78L112 78A54 54 0 0 0 85 31.2Z" fill="url(#carnetGlow)" />
        <Rect
          x={58}
          y={78}
          width={46}
          height={12}
          rx={3.5}
          fill="url(#carnetPage)"
        />
        <Path
          d="M62 82H101"
          stroke="#BFCDC6"
          strokeWidth={0.9}
          strokeLinecap="round"
        />
        <Path
          d="M62 84.8H101"
          stroke="#BFCDC6"
          strokeWidth={0.9}
          strokeLinecap="round"
        />
        <Path
          d="M62 87.6H101"
          stroke="#BFCDC6"
          strokeWidth={0.9}
          strokeLinecap="round"
        />
        <G transform="rotate(20 58 90)">
          <Rect
            x={12}
            y={78}
            width={46}
            height={12}
            rx={3.5}
            fill="url(#carnetPage)"
          />
          <Path
            d="M15 82H55"
            stroke="#BFCDC6"
            strokeWidth={0.9}
            strokeLinecap="round"
          />
          <Path
            d="M15 84.8H55"
            stroke="#BFCDC6"
            strokeWidth={0.9}
            strokeLinecap="round"
          />
          <Path
            d="M15 87.6H55"
            stroke="#BFCDC6"
            strokeWidth={0.9}
            strokeLinecap="round"
          />
        </G>
        <G transform="rotate(30 58 78)">
          <Rect
            x={53}
            y={24}
            width={10}
            height={54}
            rx={3.5}
            fill="url(#carnetDoor)"
          />
          <Rect
            x={55.4}
            y={36}
            width={5.2}
            height={16}
            rx={1.6}
            fill="#FFFFFF"
            fillOpacity={0.28}
          />
          <Rect
            x={55.4}
            y={56}
            width={5.2}
            height={16}
            rx={1.6}
            fill="#FFFFFF"
            fillOpacity={0.28}
          />
          <Circle cx={58} cy={31} r={2.3} fill="#143A2F" />
        </G>
      </G>
    </Svg>
  ),
);

CarnetImmoLogo.displayName = 'CarnetImmoLogo';
