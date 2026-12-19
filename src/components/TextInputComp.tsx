import React from 'react';
import { StyleSheet, TextInput, TextInputProps, TextStyle, View, ViewStyle } from 'react-native';
import { colors } from '@/styles/colors';
import fontFamily from '@/styles/fontFamily';
import { moderateScale } from '@/styles/scaling';

interface Props extends TextInputProps {
    containerStyle?: ViewStyle;
    inputStyle?: TextStyle;
    error?: boolean;
    touched?: boolean;
}

const TextInputComp: React.FC<Props> = ({ containerStyle, inputStyle, error, touched, ...props }) => {
    const showError = error && touched;
    return (
        <View style={[styles.container, showError && styles.errorContainer, containerStyle]}>
            <TextInput
                style={[styles.input, inputStyle]}
                placeholderTextColor={colors.placeholder}
                {...props}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: moderateScale(7),
        padding: moderateScale(14),
    },
    errorContainer: { borderColor: colors.error },
    input: {
        fontFamily: fontFamily.regular,
        fontSize: moderateScale(14),
        color: colors.text,
        padding: 0,
        margin: 0,
    },
});

export default React.memo(TextInputComp);
