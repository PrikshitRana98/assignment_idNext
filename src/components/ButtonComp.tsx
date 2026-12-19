import React from 'react';
import { StyleSheet, TouchableOpacity, ViewStyle } from 'react-native';
import TextComp from './TextComp';
import { colors } from '@/styles/colors';
import fontFamily from '@/styles/fontFamily';
import { moderateScale } from '@/styles/scaling';

interface Props {
    title: string;
    onPress: () => void;
    disabled?: boolean;
    variant?: 'primary' | 'secondary';
    style?: ViewStyle;
    testID?: string;
}

const ButtonComp: React.FC<Props> = ({ title, onPress, disabled, variant = 'primary', style, testID }) => (
    <TouchableOpacity
        testID={testID}
        onPress={onPress}
        disabled={disabled}
        activeOpacity={0.8}
        style={[
            styles.button,
            variant === 'secondary' && styles.secondary,
            disabled && styles.disabled,
            style,
        ]}
    >
        <TextComp
            style={[
                styles.text,
                variant === 'secondary' && styles.secondaryText,
                disabled && styles.disabledText,
            ]}
        >
            {title}
        </TextComp>
    </TouchableOpacity>
);

const styles = StyleSheet.create({
    button: {
        height: 48,
        width: '100%',
        backgroundColor: colors.primary,
        borderColor: colors.primary,
        borderWidth: 1,
        borderRadius: moderateScale(10),
        justifyContent: 'center',
        alignItems: 'center',
    },
    secondary: { backgroundColor: colors.white },
    disabled: { backgroundColor: colors.disabled, borderColor: colors.disabled },
    text: { color: colors.white, fontSize: moderateScale(16), fontFamily: fontFamily.medium },
    secondaryText: { color: colors.primary },
    disabledText: { color: colors.disabledText },
});

export default ButtonComp;
