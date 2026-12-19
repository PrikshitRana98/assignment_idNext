import React from 'react';
import { StyleSheet, Text, TextProps } from 'react-native';
import { colors } from '@/styles/colors';
import fontFamily from '@/styles/fontFamily';
import { moderateScale } from '@/styles/scaling';

interface Props extends TextProps {
    text?: string;
}

const TextComp: React.FC<Props> = ({ style, text, children, ...props }) => (
    <Text style={[styles.text, style]} {...props}>
        {text ?? children}
    </Text>
);

const styles = StyleSheet.create({
    text: {
        fontFamily: fontFamily.regular,
        fontSize: moderateScale(14),
        color: colors.text,
    },
});

export default React.memo(TextComp);
