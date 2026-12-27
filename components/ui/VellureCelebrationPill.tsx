import React from 'react';
import { VellureIconPill } from './VellureIconPill';
import {getCelebrationIcon} from './celebrationIcons';
import type {CelebrationOption} from '../../services/catalogue';
/** Shared celebration visual for quick starter and every searchable catalogue picker. */
export function VellureCelebrationPill({item,label,selected=false,onPress,accessibilityLabel,accessibilityHint}: {item:CelebrationOption;label?:string;selected?:boolean;onPress:()=>void;accessibilityLabel?:string;accessibilityHint?:string}) {
 return <VellureIconPill label={label||item.name} Icon={getCelebrationIcon(item.iconKey,item.id)} selected={selected} onPress={onPress} accessibilityLabel={accessibilityLabel} accessibilityHint={accessibilityHint}/>;
}
