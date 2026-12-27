import React, { type PropsWithChildren } from 'react';
import { StyleSheet, View, type ViewStyle, type StyleProp } from 'react-native';
import Svg, { G, Path } from 'react-native-svg';
import { colors } from '../../constants/theme';
const floral = { paper: colors.cream, art: colors.wineLight };

const rose = [
  'M38 76C14 81 4 60 16 38C18 17 39 9 52 20C74 12 95 33 85 50C96 71 72 92 53 84C49 82 43 83 38 76Z',
  'M30 53C23 38 34 26 47 29C51 24 68 29 68 40C80 52 66 71 55 70C43 77 27 67 30 53Z',
  'M42 48C36 43 46 35 51 39C58 34 64 42 59 48C67 56 57 64 49 61C40 63 36 56 42 48Z',
  'M47 53C43 47 54 45 55 51S52 57 49 56 M53 21C44 24 47 29 47 29 M68 40C64 43 60 41 59 48',
  'M16 38C26 40 28 43 30 53 M85 50C76 46 73 49 72 55 M53 84C56 78 58 75 55 70',
  'M40 76C31 91 16 106 4 110 M43 78C40 97 33 113 20 127 M76 75C88 88 103 105 122 103',
  'M18 103Q6 92 2 100Q6 112 18 103 M31 91Q18 87 18 79Q29 78 31 91 M32 110Q19 107 13 113Q20 123 32 110',
  'M40 96Q51 91 51 83Q40 81 40 96 M32 117Q46 120 50 112Q45 103 32 117',
  'M88 89Q87 78 100 78Q101 90 88 89 M100 99Q105 88 115 91Q116 103 100 99',
  'M96 96Q91 107 99 113Q107 106 96 96 M103 103Q113 112 123 109Q121 100 103 103',
];
export function FloralCanvas({children, style, coverage="corners"}: PropsWithChildren<{style?: StyleProp<ViewStyle>;coverage?:"corners"|"page"}>) {
  const full=coverage==="page";
  return <View style={[styles.screen,style]}>
    <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[styles.layer,full&&styles.pageLayer]}>
      {(full?['pageTop','pageMiddle','pageBottom'] as const:['top','bottom'] as const).map(edge => <Svg key={edge} viewBox="0 0 126 130" width={edge==='pageTop'?195:edge==='pageBottom'?210:edge==='pageMiddle'?235:150} height={edge==='pageTop'?201:edge==='pageBottom'?217:edge==='pageMiddle'?242:155} style={styles[edge]}>
        <G fill="none" stroke={floral.art} strokeWidth={0.9} strokeLinecap="round" strokeLinejoin="round">
          {rose.map(d => <Path key={d} d={d} />)}
        </G>
      </Svg>)}
    </View>
    {children}
  </View>;
}
const styles=StyleSheet.create({
  screen:{position:'relative',backgroundColor:floral.paper,overflow:'hidden'},
  layer:{...StyleSheet.absoluteFillObject,opacity:0.23},
  top:{position:'absolute',right:-28,top:-28},
  bottom:{position:'absolute',left:-29,bottom:-46,transform:[{rotate:'180deg'}]},
  pageLayer:{opacity:0.17},
  pageTop:{position:'absolute',right:-27,top:-7,transform:[{rotate:'-8deg'}]},
  pageMiddle:{position:'absolute',right:-110,top:'41%',opacity:0.55,transform:[{rotate:'25deg'}]},
  pageBottom:{position:'absolute',left:-35,bottom:-14,transform:[{rotate:'180deg'}]},
});
