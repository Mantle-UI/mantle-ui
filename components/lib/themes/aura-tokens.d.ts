// Generated from Aura by scripts/generate-aura-token-types.mjs. Do not edit directly.
export type AuraPrimitiveShape = {
    borderRadius: { sm: true; md: true; lg: true; xl: true };
    emerald: { '50': true; '100': true; '200': true; '300': true; '400': true; '500': true; '600': true; '700': true; '800': true; '900': true; '950': true };
    green: { '500': true; '600': true; '700': true; '800': true; '950': true };
    sky: { '500': true; '600': true; '700': true; '800': true; '950': true };
    orange: { '500': true; '600': true; '700': true; '800': true; '950': true };
    red: { '500': true; '600': true; '700': true; '800': true; '950': true };
    purple: { '500': true; '600': true; '700': true; '800': true; '950': true };
    slate: { '0': true; '50': true; '100': true; '200': true; '300': true; '400': true; '500': true; '600': true; '700': true; '800': true; '900': true; '950': true };
    zinc: { '0': true; '50': true; '100': true; '200': true; '300': true; '400': true; '500': true; '600': true; '700': true; '800': true; '900': true; '950': true };
};
export type AuraSemanticShape = {
    transitionDuration: true;
    spacing: { inline: true; content: true };
    typography: { fontFamily: true; fontSize: true; componentFontSize: true; featureSettings: true; variationSettings: true };
    border: { width: true; strongWidth: true; style: true };
    focusRing: { width: true; style: true; color: true; offset: true; shadow: true };
    primary: { '50': true; '100': true; '200': true; '300': true; '400': true; '500': true; '600': true; '700': true; '800': true; '900': true; '950': true };
    formField: { placeholderOpacity: true; borderWidth: true; borderStyle: true; paddingX: true; paddingY: true; borderRadius: true; transitionDuration: true };
    disabledOpacity: true;
    colorScheme: {
        light: {
            colorSchemeValue: true;
            buttonPalette: {
                primary: true;
                primaryActive: true;
                primaryQuiet: true;
                secondaryQuiet: true;
                successQuiet: true;
                infoQuiet: true;
                warningQuiet: true;
                dangerQuiet: true;
                helpQuiet: true;
                contrastQuiet: true;
                contrastBackground: true;
                contrastHoverBackground: true;
                contrastActiveBackground: true;
                contrastForeground: true;
            };
            selectionSurface: { subtle: true; hover: true; active: true; filled: true; selectedText: true; onAccent: true };
            overlay: { background: true; borderColor: true; color: true };
            surface: { '0': true; '50': true; '100': true; '200': true; '300': true; '400': true; '500': true; '600': true; '700': true; '800': true; '900': true; '950': true; border: true; card: true; ground: true; overlay: true };
            primary: { color: true; contrastColor: true; hoverColor: true; activeColor: true };
            text: { color: true; mutedColor: true };
            formField: { background: true; filledBackground: true; borderColor: true; hoverBorderColor: true; focusBorderColor: true; color: true; placeholderColor: true };
        };
        dark: {
            colorSchemeValue: true;
            buttonPalette: {
                primary: true;
                primaryActive: true;
                primaryQuiet: true;
                secondaryQuiet: true;
                successQuiet: true;
                infoQuiet: true;
                warningQuiet: true;
                dangerQuiet: true;
                helpQuiet: true;
                contrastQuiet: true;
                contrastBackground: true;
                contrastHoverBackground: true;
                contrastActiveBackground: true;
                contrastForeground: true;
            };
            selectionSurface: { subtle: true; hover: true; active: true; filled: true; selectedText: true; onAccent: true };
            overlay: { background: true; borderColor: true; color: true };
            surface: { '0': true; '50': true; '100': true; '200': true; '300': true; '400': true; '500': true; '600': true; '700': true; '800': true; '900': true; '950': true; border: true; card: true; ground: true; overlay: true };
            primary: { color: true; contrastColor: true; hoverColor: true; activeColor: true };
            text: { color: true; mutedColor: true };
            formField: { background: true; filledBackground: true; borderColor: true; hoverBorderColor: true; focusBorderColor: true; color: true; placeholderColor: true };
        };
    };
};
export type AuraComponentShapes = {
    overlay: { root: { background: true; borderColor: true; color: true; borderRadius: true; shadow: true } };
    panel: {
        root: { background: true; borderColor: true; color: true; borderRadius: true; borderWidth: true };
        header: { background: true; borderColor: true; color: true; borderRadius: true; padding: true; gap: true };
        title: { color: true; fontWeight: true };
        icons: { gap: true };
        toggler: { background: true; color: true; hoverBackground: true; hoverColor: true; expandedColor: true; borderRadius: true; size: true; disabledOpacity: true; focusShadow: true; transitionDuration: true };
        content: { background: true; color: true; padding: true };
        footer: { background: true; borderColor: true; color: true; padding: true };
    };
    menu: {
        item: {
            color: true;
            focusBackground: true;
            background: true;
            hoverBackground: true;
            hoverColor: true;
            focusColor: true;
            activeBackground: true;
            activeColor: true;
            borderRadius: true;
            padding: true;
            gap: true;
            disabledOpacity: true;
            transitionDuration: true;
            focusRing: { width: true; style: true; color: true; offset: true };
        };
        root: { background: true; borderColor: true; color: true; borderRadius: true; shadow: true; padding: true };
        label: { color: true };
        icon: { color: true; hoverColor: true; focusColor: true; activeColor: true; size: true };
        separator: { borderColor: true; margin: true };
        submenuHeader: { background: true; color: true; padding: true; fontWeight: true };
    };
    paginator: {
        root: { background: true; color: true; borderColor: true; borderWidth: true; borderRadius: true; paddingX: true; paddingY: true; gap: true };
        pages: { gap: true };
        pageButton: {
            background: true;
            color: true;
            borderColor: true;
            hoverBackground: true;
            hoverColor: true;
            hoverBorderColor: true;
            width: true;
            height: true;
            borderRadius: true;
            disabledOpacity: true;
            focusRing: { width: true; style: true; color: true; offset: true };
            selectedBackground: true;
            selectedColor: true;
            selectedBorderColor: true;
            selectedHoverBackground: true;
            selectedHoverColor: true;
        };
        navigationButton: {
            background: true;
            color: true;
            borderColor: true;
            hoverBackground: true;
            hoverColor: true;
            hoverBorderColor: true;
            width: true;
            height: true;
            borderRadius: true;
            disabledOpacity: true;
            focusRing: { width: true; style: true; color: true; offset: true };
        };
        icon: { color: true; hoverColor: true; size: true };
        current: { color: true; paddingX: true; paddingY: true };
        dropdown: {
            background: true;
            color: true;
            borderColor: true;
            hoverBorderColor: true;
            focusBorderColor: true;
            borderRadius: true;
            placeholderColor: true;
            paddingX: true;
            paddingY: true;
            iconColor: true;
            disabledOpacity: true;
            focusRing: { width: true; style: true; color: true; offset: true };
            triggerWidth: true;
        };
        pageInput: {
            background: true;
            color: true;
            borderColor: true;
            hoverBorderColor: true;
            focusBorderColor: true;
            borderRadius: true;
            placeholderColor: true;
            paddingX: true;
            paddingY: true;
            disabledOpacity: true;
            focusRing: { width: true; style: true; color: true; offset: true };
        };
    };
    datatable: {
        header: { background: true; color: true; borderColor: true; paddingX: true; paddingY: true; fontWeight: true };
        row: {
            background: true;
            color: true;
            borderColor: true;
            stripedBackground: true;
            hoverBackground: true;
            hoverColor: true;
            focusBackground: true;
            selectedBackground: true;
            selectedColor: true;
            selectedHoverBackground: true;
            selectedFocusBackground: true;
            focusRing: { width: true; style: true; color: true; offset: true };
        };
        root: { background: true; color: true; borderColor: true; borderWidth: true; borderRadius: true };
        footer: { background: true; color: true; borderColor: true; paddingX: true; paddingY: true; fontWeight: true };
        columnHeader: {
            background: true;
            color: true;
            borderColor: true;
            hoverBackground: true;
            hoverColor: true;
            selectedBackground: true;
            selectedColor: true;
            selectedHoverBackground: true;
            paddingX: true;
            paddingY: true;
            fontWeight: true;
            gap: true;
            disabledOpacity: true;
            focusRing: { width: true; style: true; color: true; offset: true };
        };
        cell: {
            borderColor: true;
            hoverBackground: true;
            hoverColor: true;
            paddingX: true;
            paddingY: true;
            borderWidth: true;
            selectedBackground: true;
            selectedColor: true;
            editingBackground: true;
            focusRing: { width: true; style: true; color: true; offset: true };
        };
        sortIcon: { color: true; selectedColor: true; size: true };
        sortBadge: { background: true; color: true; size: true; borderRadius: true };
        emptyMessage: { color: true; paddingX: true; paddingY: true };
        loading: { background: true; color: true; iconSize: true };
        toggler: { background: true; color: true; hoverBackground: true; hoverColor: true; size: true; borderRadius: true; focusRing: { width: true; style: true; color: true; offset: true } };
        checkbox: {
            background: true;
            color: true;
            borderColor: true;
            hoverBorderColor: true;
            checkedBackground: true;
            checkedBorderColor: true;
            checkedColor: true;
            checkedHoverBackground: true;
            checkedHoverBorderColor: true;
            size: true;
            iconSize: true;
            borderRadius: true;
            disabledOpacity: true;
            focusRing: { width: true; style: true; color: true; offset: true };
        };
        columnResize: { color: true };
        reorderIndicator: { color: true; rowColor: true };
        size: { small: { paddingX: true; paddingY: true }; large: { paddingX: true; paddingY: true } };
        rowExpansion: { background: true; color: true; paddingX: true; paddingY: true };
        rowGroup: { background: true; color: true; borderColor: true; paddingX: true; paddingY: true; fontWeight: true };
        rowEditor: { background: true; color: true; hoverBackground: true; hoverColor: true; size: true; borderRadius: true; focusRing: { width: true; style: true; color: true; offset: true } };
        filter: {
            background: true;
            color: true;
            borderColor: true;
            hoverBorderColor: true;
            focusBorderColor: true;
            borderRadius: true;
            placeholderColor: true;
            paddingX: true;
            paddingY: true;
            disabledOpacity: true;
            focusRing: { width: true; style: true; color: true; offset: true };
        };
        filterButton: {
            background: true;
            color: true;
            hoverBackground: true;
            hoverColor: true;
            size: true;
            borderRadius: true;
            focusRing: { width: true; style: true; color: true; offset: true };
            activeBackground: true;
            activeColor: true;
            iconSize: true;
        };
        filterPanel: { background: true; color: true; borderColor: true; borderRadius: true; shadow: true; padding: true; gap: true };
        filterOption: {
            background: true;
            color: true;
            hoverBackground: true;
            hoverColor: true;
            focusBackground: true;
            focusColor: true;
            selectedBackground: true;
            selectedColor: true;
            selectedHoverBackground: true;
            selectedFocusBackground: true;
            borderRadius: true;
            paddingX: true;
            paddingY: true;
            focusRing: { width: true; style: true; color: true; offset: true };
        };
        filterSeparator: { color: true };
        radiobutton: {
            background: true;
            color: true;
            borderColor: true;
            hoverBorderColor: true;
            checkedBackground: true;
            checkedBorderColor: true;
            checkedColor: true;
            checkedHoverBackground: true;
            checkedHoverBorderColor: true;
            size: true;
            iconSize: true;
            borderRadius: true;
            disabledOpacity: true;
            focusRing: { width: true; style: true; color: true; offset: true };
        };
        rowReorderIcon: { color: true };
        dragSelection: { background: true; borderColor: true };
    };
    message: {
        root: { borderRadius: true; borderWidth: true; padding: true; gap: true };
        icon: { color: true; size: true };
        text: { color: true; fontSize: true; fontWeight: true };
        success: { background: true; borderColor: true; color: true; colorScheme: { dark: { color: true } } };
        info: { background: true; borderColor: true; color: true; colorScheme: { dark: { color: true } } };
        warn: { background: true; borderColor: true; color: true; colorScheme: { dark: { color: true } } };
        error: { background: true; borderColor: true; color: true; colorScheme: { dark: { color: true } } };
        secondary: { background: true; borderColor: true; color: true };
        contrast: { background: true; borderColor: true; color: true };
    };
    tag: {
        root: { borderRadius: true; background: true; color: true; roundedBorderRadius: true; fontSize: true; fontWeight: true; padding: true; gap: true };
        icon: { color: true; size: true };
        label: { color: true };
        success: { background: true; color: true };
        info: { background: true; color: true };
        warning: { background: true; color: true };
        danger: { background: true; color: true };
        secondary: { background: true; color: true };
        contrast: { background: true; color: true };
    };
    badge: {
        root: { borderRadius: true; background: true; color: true; fontSize: true; fontWeight: true; size: true; padding: true };
        large: { fontSize: true; size: true };
        xlarge: { fontSize: true; size: true };
        dot: { size: true; borderRadius: true };
        noGutter: { borderRadius: true };
        success: { background: true; color: true };
        info: { background: true; color: true };
        warning: { background: true; color: true };
        danger: { background: true; color: true };
        secondary: { background: true; color: true };
        contrast: { background: true; color: true };
    };
    button: {
        root: {
            background: true;
            hoverBackground: true;
            activeBackground: true;
            color: true;
            activeColor: true;
            borderRadius: true;
            paddingX: true;
            paddingY: true;
            iconOnlyWidth: true;
            iconOnlyPadding: true;
            fontSize: true;
            fontWeight: true;
            iconGap: true;
            roundedRadius: true;
            raisedShadow: true;
            disabledOpacity: true;
            gap: true;
            borderWidth: true;
            borderStyle: true;
            borderColor: true;
            hoverColor: true;
            focusColor: true;
            focusWidth: true;
            focusStyle: true;
            focusOffset: true;
            focusOutline: true;
            focusShadow: true;
            focusBackground: true;
            focusTextColor: true;
            focusBorderColor: true;
        };
        small: { fontSize: true; paddingX: true; paddingY: true };
        large: { fontSize: true; paddingX: true; paddingY: true };
        outlined: { background: true; borderColor: true };
        text: { background: true; borderColor: true };
        link: { color: true; background: true; borderColor: true; hoverColor: true; hoverBackground: true; hoverBorderColor: true; activeColor: true; activeBackground: true; activeBorderColor: true; focusOutline: true };
        quiet: { color: true; hoverBorderColor: true; hoverBackground: true };
        secondary: { background: true; hoverBackground: true; activeBackground: true; color: true; hoverColor: true; activeColor: true; quietColor: true; quietHoverBackground: true };
        success: { background: true; hoverBackground: true; activeBackground: true; color: true; hoverColor: true; activeColor: true; quietColor: true; quietHoverBackground: true };
        info: { background: true; hoverBackground: true; activeBackground: true; color: true; hoverColor: true; activeColor: true; quietColor: true; quietHoverBackground: true };
        warning: { background: true; hoverBackground: true; activeBackground: true; color: true; hoverColor: true; activeColor: true; quietColor: true; quietHoverBackground: true };
        danger: { background: true; hoverBackground: true; activeBackground: true; color: true; hoverColor: true; activeColor: true; quietColor: true; quietHoverBackground: true };
        help: { background: true; hoverBackground: true; activeBackground: true; color: true; hoverColor: true; activeColor: true; quietColor: true; quietHoverBackground: true };
        contrast: { background: true; hoverBackground: true; activeBackground: true; color: true; hoverColor: true; activeColor: true; quietColor: true; quietHoverBackground: true };
        label: { fontWeight: true };
        icon: { size: true };
    };
    inputtext: {
        root: {
            background: true;
            borderColor: true;
            borderRadius: true;
            color: true;
            paddingX: true;
            paddingY: true;
            hoverBorderColor: true;
            focusBorderColor: true;
            placeholderColor: true;
            filledBackground: true;
            invalidBorderColor: true;
            disabledOpacity: true;
            borderWidth: true;
            borderStyle: true;
            placeholderOpacity: true;
            invalidFocusShadow: true;
            focusShadow: true;
            transitionDuration: true;
            disabledBackground: true;
            disabledBorderColor: true;
            disabledColor: true;
            filledFocusBackground: true;
        };
        small: { fontSize: true; paddingX: true; paddingY: true };
        large: { fontSize: true; paddingX: true; paddingY: true };
    };
    checkbox: {
        root: {
            width: true;
            height: true;
            borderRadius: true;
            background: true;
            borderColor: true;
            color: true;
            hoverBorderColor: true;
            checkedBackground: true;
            checkedBorderColor: true;
            checkedColor: true;
            checkedHoverBackground: true;
            checkedHoverBorderColor: true;
            focusBorderColor: true;
            invalidBorderColor: true;
            filledBackground: true;
            disabledOpacity: true;
            focusRing: { width: true; style: true; color: true; offset: true };
            invalidCheckedBackground: true;
            invalidCheckedColor: true;
            invalidCheckedHoverBackground: true;
            invalidHoverBorderColor: true;
            invalidFocusColor: true;
        };
        icon: { size: true };
    };
    radiobutton: {
        root: {
            width: true;
            height: true;
            borderRadius: true;
            background: true;
            borderColor: true;
            color: true;
            hoverBorderColor: true;
            checkedBackground: true;
            checkedBorderColor: true;
            checkedColor: true;
            checkedHoverBackground: true;
            checkedHoverBorderColor: true;
            focusBorderColor: true;
            invalidBorderColor: true;
            filledBackground: true;
            disabledOpacity: true;
            focusRing: { width: true; style: true; color: true; offset: true };
        };
        icon: { size: true; color: true; borderRadius: true };
    };
    inputswitch: {
        root: {
            width: true;
            borderColor: true;
            hoverBorderColor: true;
            hoverHandleBackground: true;
            height: true;
            borderRadius: true;
            background: true;
            hoverBackground: true;
            checkedBackground: true;
            checkedHoverBackground: true;
            handleBackground: true;
            checkedHandleBackground: true;
            focusBorderColor: true;
            invalidBorderColor: true;
            disabledOpacity: true;
            focusRing: { width: true; style: true; color: true; offset: true };
        };
        handle: { size: true; offset: true; borderRadius: true; checkedTravelAdjustment: true; transitionDuration: true };
    };
    dropdown: {
        root: {
            background: true;
            borderWidth: true;
            borderColor: true;
            borderRadius: true;
            color: true;
            hoverBorderColor: true;
            focusBorderColor: true;
            focusShadow: true;
            invalidFocusShadow: true;
            filledInvalidFocusShadow: true;
            invalidKeyboardOutline: true;
            filledInvalidKeyboardOutline: true;
            filledBackground: true;
            invalidBorderColor: true;
            disabledOpacity: true;
        };
        label: { color: true; placeholderColor: true; paddingX: true; paddingY: true; clearPadding: true };
        trigger: { color: true; width: true };
        panel: { background: true; borderColor: true; color: true; borderWidth: true; borderRadius: true; shadow: true; listPadding: true };
        header: { padding: true; borderWidth: true; borderColor: true; filterPadding: true; filterIconOffset: true; filterMarginInlineEnd: true };
        optionGroup: { padding: true; color: true; background: true; fontWeight: true };
        option: { padding: true; color: true; focusBackground: true; selectedBackground: true; selectedFocusBackground: true; selectedColor: true; selectedFocusColor: true; disabledOpacity: true; checkIconGap: true };
    };
    autocomplete: {
        root: { invalidBorderColor: true; disabledOpacity: true; joinedBorderWidth: true; joinedFocusShadow: true };
        multipleContainer: {
            background: true;
            borderColor: true;
            color: true;
            hoverBorderColor: true;
            focusBorderColor: true;
            filledBackground: true;
            paddingX: true;
            paddingY: true;
            borderRadius: true;
            invalidBorderColor: true;
            borderWidth: true;
            borderStyle: true;
            placeholderColor: true;
            placeholderOpacity: true;
            invalidFocusShadow: true;
            disabledOpacity: true;
            focusShadow: true;
            transitionDuration: true;
            joinedInvalidFocusShadow: true;
            gap: true;
        };
        token: { background: true; color: true; borderRadius: true; hoverBackground: true; focusBackground: true; paddingX: true; paddingY: true; gap: true; focusShadow: true };
        loader: { color: true };
        panel: { background: true; borderColor: true; color: true; borderRadius: true; shadow: true; padding: true };
        option: {
            color: true;
            hoverBackground: true;
            selectedBackground: true;
            groupBackground: true;
            background: true;
            focusBackground: true;
            selectedColor: true;
            selectedFocusBackground: true;
            borderRadius: true;
            paddingX: true;
            paddingY: true;
            disabledOpacity: true;
            groupColor: true;
        };
        input: {
            background: true;
            borderColor: true;
            borderWidth: true;
            borderStyle: true;
            borderRadius: true;
            color: true;
            paddingX: true;
            paddingY: true;
            hoverBorderColor: true;
            focusBorderColor: true;
            placeholderColor: true;
            placeholderOpacity: true;
            filledBackground: true;
            invalidBorderColor: true;
            invalidFocusShadow: true;
            disabledOpacity: true;
            focusShadow: true;
            transitionDuration: true;
            joinedBorderWidth: true;
            joinedFocusShadow: true;
            joinedInvalidFocusShadow: true;
        };
        multipleInput: { background: true; color: true; placeholderColor: true };
        dropdown: {
            background: true;
            hoverBackground: true;
            activeBackground: true;
            borderColor: true;
            hoverBorderColor: true;
            activeBorderColor: true;
            color: true;
            borderRadius: true;
            width: true;
            padding: true;
            disabledOpacity: true;
            focusShadow: true;
            transitionDuration: true;
            joinedBorderWidth: true;
        };
        tokenIcon: { color: true; hoverColor: true; focusShadow: true };
        footer: { borderColor: true; color: true; padding: true };
    };
    selectButton: {
        button: {
            background: true;
            borderColor: true;
            color: true;
            hoverBackground: true;
            hoverBorderColor: true;
            selectedBackground: true;
            selectedBorderColor: true;
            selectedColor: true;
            selectedHoverBackground: true;
            selectedHoverBorderColor: true;
            focusBorderColor: true;
            invalidBorderColor: true;
            borderRadius: true;
            paddingX: true;
            paddingY: true;
            disabledOpacity: true;
            focusRing: { width: true; style: true; color: true; offset: true };
        };
        root: { gap: true };
        label: { color: true; selectedColor: true; hoverColor: true; selectedHoverColor: true; fontWeight: true };
    };
    toggleButton: {
        root: {
            background: true;
            borderColor: true;
            color: true;
            hoverBackground: true;
            hoverBorderColor: true;
            selectedBackground: true;
            selectedBorderColor: true;
            selectedColor: true;
            selectedHoverColor: true;
            selectedHoverBackground: true;
            selectedHoverBorderColor: true;
            focusBorderColor: true;
            invalidBorderColor: true;
            borderRadius: true;
            paddingX: true;
            paddingY: true;
            disabledOpacity: true;
            focusRing: { width: true; style: true; color: true; offset: true };
        };
        label: { color: true; selectedColor: true; hoverColor: true; selectedHoverColor: true; fontWeight: true };
        icon: { color: true; selectedColor: true; selectedHoverColor: true; size: true; gap: true };
    };
    splitbutton: {
        root: { borderRadius: true; disabledOpacity: true };
        button: { background: true; color: true; hoverBackground: true; activeBackground: true; activeColor: true };
        menuButton: { width: true };
        panel: { background: true; color: true; borderColor: true; borderRadius: true; padding: true; shadow: true };
    };
    floatlabel: { label: { color: true; activeColor: true; activeTextareaColor: true; invalidColor: true; invalidFocusColor: true; offsetX: true; activeTop: true; activeFontSize: true; transitionDuration: true } };
    iconfield: { root: { iconOffset: true; inputPadding: true } };
    inputicon: { root: { color: true; size: true } };
    calendar: {
        input: {
            background: true;
            filledBackground: true;
            color: true;
            placeholderColor: true;
            borderColor: true;
            hoverBorderColor: true;
            focusBorderColor: true;
            invalidBorderColor: true;
            borderRadius: true;
            paddingX: true;
            paddingY: true;
            disabledOpacity: true;
            focusShadow: true;
            restShadow: true;
            openFocusShadow: true;
            openFocusBorderColor: true;
            focusHoverBorderColor: true;
            borderWidth: true;
            openFocusHoverBorderColor: true;
            invalidOpenFocusBorderColor: true;
            invalidOpenFocusShadow: true;
            invalidFocusShadow: true;
            joinedFrameWidth: true;
            joinedFrameFocusShadow: true;
            joinedFrameOpenFocusBorderColor: true;
            joinedFrameOpenFocusShadow: true;
            joinedFrameOpenFocusHoverBorderColor: true;
            joinedFrameInvalidFocusShadow: true;
            joinedFrameInvalidOpenFocusShadow: true;
            joinedBorderWidth: true;
            joinedFocusShadow: true;
            joinedInvalidFocusBorderColor: true;
            joinedInvalidFocusShadow: true;
            joinedOpenFocusShadow: true;
            joinedInvalidOpenFocusShadow: true;
            transitionDuration: true;
        };
        panel: { background: true; color: true; borderColor: true; borderRadius: true; padding: true; shadow: true };
        header: { background: true; color: true; borderColor: true; padding: true; fontWeight: true };
        grid: { headerPadding: true; cellPadding: true; compactHeaderPadding: true; compactCellPadding: true };
        navigationButton: {
            color: true;
            hoverColor: true;
            hoverBackground: true;
            activeColor: true;
            activeBackground: true;
            size: true;
            borderRadius: true;
            focusColor: true;
            disabledOpacity: true;
            overlayActiveColor: true;
            overlayActiveBackground: true;
            overlayBorderWidth: true;
            overlayHoverBorderColor: true;
        };
        dropdown: { joinedBorderWidth: true; background: true; color: true; hoverBackground: true; width: true };
        day: {
            color: true;
            hoverBackground: true;
            hoverColor: true;
            selectedBackground: true;
            selectedColor: true;
            selectedHoverBackground: true;
            selectedHoverBorder: true;
            todaySelectedHoverBackground: true;
            todayBackground: true;
            todayColor: true;
            todayHoverColor: true;
            todayShadow: true;
            otherMonthColor: true;
            size: true;
            borderRadius: true;
            focusColor: true;
            disabledOpacity: true;
        };
        month: { color: true; hoverBackground: true; selectedBackground: true; selectedColor: true; padding: true; borderRadius: true };
        year: { color: true; hoverBackground: true; selectedBackground: true; selectedColor: true; padding: true; borderRadius: true };
        timePicker: { color: true; borderColor: true; padding: true; gap: true; fontSize: true };
        buttonbar: { borderColor: true; padding: true; gap: true; button: { background: true; color: true; hoverBackground: true; hoverColor: true; activeBackground: true; activeColor: true; disabledOpacity: true } };
        mask: { background: true };
        colorScheme: {
            dark: {
                navigationButton: { hoverBackground: true; activeBackground: true };
                day: { hoverBackground: true; todayBackground: true };
                month: { hoverBackground: true };
                year: { hoverBackground: true };
                buttonbar: { button: { hoverBackground: true; activeBackground: true } };
            };
        };
    };
    colorpicker: {
        root: { disabledOpacity: true };
        preview: { width: true; height: true; borderColor: true; hoverBorderColor: true; focusBorderColor: true; borderRadius: true };
        panel: { background: true; color: true; borderColor: true; borderRadius: true; padding: true; shadow: true };
        content: { gap: true };
        alpha: {
            color: true;
            gap: true;
            swatchSize: true;
            sliderHeight: true;
            checkerDark: true;
            checkerLight: true;
            checkerSize: true;
            trackHeight: true;
            trackRadius: true;
            trackShadow: true;
            thumbSize: true;
            thumbColor: true;
            thumbBorderColor: true;
            thumbShadow: true;
        };
        selector: { width: true; height: true };
        hue: { width: true; height: true };
        handle: { borderColor: true; shadow: true };
    };
    fileupload: {
        root: { borderRadius: true; disabledOpacity: true };
        buttonbar: { background: true; color: true; borderColor: true; padding: true; gap: true };
        content: { background: true; color: true; borderColor: true; padding: true; highlightBackground: true; highlightBorderColor: true };
        file: { color: true; borderColor: true; padding: true; gap: true };
        button: { background: true; color: true; hoverBackground: true; borderRadius: true; focusColor: true; padding: true };
    };
    editor: {
        root: { borderColor: true; borderRadius: true; focusBorderColor: true; invalidBorderColor: true; disabledOpacity: true };
        toolbar: { background: true; color: true; borderColor: true; padding: true };
        content: { background: true; color: true; padding: true; placeholderColor: true; fontFamily: true; fontSize: true };
        tool: { color: true; hoverColor: true; activeColor: true; hoverBackground: true };
        picker: { background: true; color: true; borderColor: true; borderRadius: true; shadow: true; hoverBackground: true; hoverColor: true; selectedBackground: true; selectedColor: true };
        tooltip: { background: true; color: true; borderColor: true; borderRadius: true };
    };
    inputgroup: { addon: { background: true; color: true; borderColor: true; minWidth: true; paddingX: true; paddingY: true } };
    inputmask: {
        root: {
            background: true;
            borderColor: true;
            borderWidth: true;
            borderStyle: true;
            borderRadius: true;
            color: true;
            paddingX: true;
            paddingY: true;
            hoverBorderColor: true;
            focusBorderColor: true;
            placeholderColor: true;
            placeholderOpacity: true;
            filledBackground: true;
            invalidBorderColor: true;
            invalidFocusShadow: true;
            disabledOpacity: true;
            focusShadow: true;
            transitionDuration: true;
            filledFocusBackground: true;
        };
    };
    inputnumber: {
        root: { disabledOpacity: true; invalidBorderColor: true };
        input: {
            background: true;
            borderColor: true;
            borderWidth: true;
            borderStyle: true;
            borderRadius: true;
            color: true;
            paddingX: true;
            paddingY: true;
            hoverBorderColor: true;
            focusBorderColor: true;
            placeholderColor: true;
            placeholderOpacity: true;
            filledBackground: true;
            invalidBorderColor: true;
            invalidFocusShadow: true;
            disabledOpacity: true;
            focusShadow: true;
            transitionDuration: true;
            filledFocusBackground: true;
        };
        button: {
            background: true;
            hoverBackground: true;
            activeBackground: true;
            borderColor: true;
            hoverBorderColor: true;
            activeBorderColor: true;
            color: true;
            borderRadius: true;
            width: true;
            padding: true;
            disabledOpacity: true;
            focusShadow: true;
            transitionDuration: true;
        };
    };
    inputtextarea: {
        root: {
            background: true;
            borderColor: true;
            borderWidth: true;
            borderStyle: true;
            borderRadius: true;
            color: true;
            paddingX: true;
            paddingY: true;
            hoverBorderColor: true;
            focusBorderColor: true;
            placeholderColor: true;
            placeholderOpacity: true;
            filledBackground: true;
            invalidBorderColor: true;
            invalidFocusShadow: true;
            disabledOpacity: true;
            focusShadow: true;
            transitionDuration: true;
        };
    };
    inputotp: {
        root: { gap: true; disabledOpacity: true };
        input: {
            background: true;
            borderColor: true;
            borderWidth: true;
            borderStyle: true;
            borderRadius: true;
            color: true;
            paddingX: true;
            paddingY: true;
            hoverBorderColor: true;
            focusBorderColor: true;
            placeholderColor: true;
            placeholderOpacity: true;
            filledBackground: true;
            invalidBorderColor: true;
            invalidFocusShadow: true;
            disabledOpacity: true;
            focusShadow: true;
            transitionDuration: true;
            width: true;
        };
    };
    password: {
        root: { disabledOpacity: true };
        input: {
            background: true;
            borderColor: true;
            borderWidth: true;
            borderStyle: true;
            borderRadius: true;
            color: true;
            paddingX: true;
            paddingY: true;
            hoverBorderColor: true;
            focusBorderColor: true;
            placeholderColor: true;
            placeholderOpacity: true;
            filledBackground: true;
            invalidBorderColor: true;
            invalidFocusShadow: true;
            disabledOpacity: true;
            focusShadow: true;
            transitionDuration: true;
            iconPadding: true;
        };
        icon: { color: true; hoverColor: true; focusShadow: true };
        panel: { background: true; borderColor: true; color: true; borderRadius: true; shadow: true; padding: true };
        meter: { background: true; borderRadius: true; height: true; marginBottom: true; transitionDuration: true; weakBackground: true; mediumBackground: true; strongBackground: true };
        info: { color: true; weakColor: true; mediumColor: true; strongColor: true };
    };
    chips: {
        root: { disabledOpacity: true; invalidBorderColor: true };
        multipleContainer: {
            background: true;
            borderColor: true;
            borderWidth: true;
            borderStyle: true;
            borderRadius: true;
            color: true;
            paddingX: true;
            paddingY: true;
            hoverBorderColor: true;
            focusBorderColor: true;
            placeholderColor: true;
            placeholderOpacity: true;
            filledBackground: true;
            invalidBorderColor: true;
            invalidFocusShadow: true;
            disabledOpacity: true;
            focusShadow: true;
            transitionDuration: true;
            gap: true;
            minHeight: true;
        };
        input: { background: true; color: true; placeholderColor: true };
        token: { background: true; color: true; hoverBackground: true; focusBackground: true; borderRadius: true; paddingX: true; paddingY: true; gap: true; focusShadow: true };
        tokenIcon: { color: true; hoverColor: true; focusShadow: true };
    };
    mention: {
        root: { disabledOpacity: true; invalidBorderColor: true };
        input: {
            background: true;
            borderColor: true;
            borderWidth: true;
            borderStyle: true;
            borderRadius: true;
            color: true;
            paddingX: true;
            paddingY: true;
            hoverBorderColor: true;
            focusBorderColor: true;
            placeholderColor: true;
            placeholderOpacity: true;
            filledBackground: true;
            invalidBorderColor: true;
            invalidFocusShadow: true;
            disabledOpacity: true;
            focusShadow: true;
            transitionDuration: true;
        };
        panel: { background: true; borderColor: true; color: true; borderRadius: true; shadow: true; padding: true };
        option: { background: true; color: true; hoverBackground: true; focusBackground: true; selectedBackground: true; selectedColor: true; selectedFocusBackground: true; borderRadius: true; paddingX: true; paddingY: true; disabledOpacity: true };
    };
    multiselect: {
        root: {
            background: true;
            filledBackground: true;
            borderColor: true;
            hoverBorderColor: true;
            focusBorderColor: true;
            invalidBorderColor: true;
            color: true;
            borderRadius: true;
            disabledOpacity: true;
            transitionDuration: true;
            focusRing: { width: true; style: true; color: true; offset: true };
            focusShadow: true;
            invalidFocusShadow: true;
            filledInvalidFocusShadow: true;
            invalidKeyboardOutline: true;
            filledInvalidKeyboardOutline: true;
        };
        label: { color: true; placeholderColor: true; paddingX: true; paddingY: true };
        trigger: { color: true; width: true };
        panel: { background: true; borderColor: true; color: true; borderRadius: true; shadow: true; padding: true };
        list: { padding: true };
        option: {
            background: true;
            color: true;
            hoverBackground: true;
            hoverColor: true;
            focusBackground: true;
            focusColor: true;
            selectedBackground: true;
            selectedColor: true;
            selectedHoverBackground: true;
            selectedFocusBackground: true;
            borderRadius: true;
            paddingX: true;
            paddingY: true;
            disabledOpacity: true;
        };
        optionGroup: { background: true; color: true; fontWeight: true; paddingX: true; paddingY: true };
        emptyMessage: { color: true; paddingX: true; paddingY: true };
        header: { background: true; color: true; borderColor: true; padding: true; gap: true };
        filter: {
            background: true;
            filledBackground: true;
            borderColor: true;
            hoverBorderColor: true;
            focusBorderColor: true;
            invalidBorderColor: true;
            color: true;
            borderRadius: true;
            disabledOpacity: true;
            transitionDuration: true;
            focusRing: { width: true; style: true; color: true; offset: true };
            placeholderColor: true;
            paddingX: true;
            paddingY: true;
            iconColor: true;
        };
        closeButton: { color: true; hoverColor: true; hoverBackground: true; size: true; borderRadius: true; focusRing: { width: true; style: true; color: true; offset: true } };
        token: { background: true; color: true; borderRadius: true; paddingX: true; paddingY: true; gap: true; margin: true; removeIconColor: true; removeIconHoverColor: true };
        checkbox: {
            width: true;
            height: true;
            borderRadius: true;
            background: true;
            filledBackground: true;
            borderColor: true;
            color: true;
            hoverBorderColor: true;
            checkedBackground: true;
            checkedBorderColor: true;
            checkedColor: true;
            checkedHoverBackground: true;
            checkedHoverBorderColor: true;
            focusBorderColor: true;
            invalidBorderColor: true;
            disabledOpacity: true;
            transitionDuration: true;
            focusRing: { width: true; style: true; color: true; offset: true };
        };
    };
    listbox: {
        root: {
            background: true;
            filledBackground: true;
            borderColor: true;
            hoverBorderColor: true;
            focusBorderColor: true;
            invalidBorderColor: true;
            color: true;
            borderRadius: true;
            disabledOpacity: true;
            transitionDuration: true;
            focusRing: { width: true; style: true; color: true; offset: true };
        };
        list: { padding: true };
        header: { background: true; color: true; borderColor: true; padding: true; gap: true };
        filter: {
            background: true;
            filledBackground: true;
            borderColor: true;
            hoverBorderColor: true;
            focusBorderColor: true;
            invalidBorderColor: true;
            color: true;
            borderRadius: true;
            disabledOpacity: true;
            transitionDuration: true;
            focusRing: { width: true; style: true; color: true; offset: true };
            placeholderColor: true;
            paddingX: true;
            paddingY: true;
            iconColor: true;
        };
        option: {
            background: true;
            color: true;
            hoverBackground: true;
            hoverColor: true;
            focusBackground: true;
            focusColor: true;
            selectedBackground: true;
            selectedColor: true;
            selectedHoverBackground: true;
            selectedFocusBackground: true;
            borderRadius: true;
            paddingX: true;
            paddingY: true;
            disabledOpacity: true;
        };
        optionGroup: { background: true; color: true; fontWeight: true; paddingX: true; paddingY: true };
        emptyMessage: { color: true; paddingX: true; paddingY: true };
    };
    treeselect: {
        root: {
            background: true;
            filledBackground: true;
            borderColor: true;
            hoverBorderColor: true;
            focusBorderColor: true;
            invalidBorderColor: true;
            color: true;
            borderRadius: true;
            disabledOpacity: true;
            transitionDuration: true;
            focusRing: { width: true; style: true; color: true; offset: true };
            focusShadow: true;
            invalidFocusShadow: true;
            filledInvalidFocusShadow: true;
            invalidKeyboardOutline: true;
            filledInvalidKeyboardOutline: true;
            filledFocusBackground: true;
        };
        label: { color: true; placeholderColor: true; paddingX: true; paddingY: true; clearance: true };
        trigger: { color: true; width: true };
        panel: { background: true; borderColor: true; color: true; borderRadius: true; shadow: true; padding: true };
        header: { background: true; color: true; borderColor: true; padding: true; gap: true };
        filter: {
            background: true;
            filledBackground: true;
            borderColor: true;
            hoverBorderColor: true;
            focusBorderColor: true;
            invalidBorderColor: true;
            color: true;
            borderRadius: true;
            disabledOpacity: true;
            transitionDuration: true;
            focusRing: { width: true; style: true; color: true; offset: true };
            placeholderColor: true;
            paddingX: true;
            paddingY: true;
            iconColor: true;
        };
        closeButton: { color: true; hoverColor: true; hoverBackground: true; size: true; borderRadius: true; focusRing: { width: true; style: true; color: true; offset: true } };
        token: { background: true; color: true; borderRadius: true; paddingX: true; paddingY: true; gap: true; margin: true };
        tree: { padding: true; indent: true };
        node: {
            background: true;
            color: true;
            hoverBackground: true;
            hoverColor: true;
            focusBackground: true;
            focusColor: true;
            selectedBackground: true;
            selectedColor: true;
            selectedHoverBackground: true;
            selectedFocusBackground: true;
            borderRadius: true;
            paddingX: true;
            paddingY: true;
            disabledOpacity: true;
            gap: true;
            selectedHoverColor: true;
            selectedFocusColor: true;
            legacyFocusShadow: true;
        };
        toggler: { color: true; hoverColor: true; hoverBackground: true; size: true; borderRadius: true; focusRing: { width: true; style: true; color: true; offset: true } };
        nodeIcon: { color: true; selectedColor: true };
        checkbox: {
            width: true;
            height: true;
            borderRadius: true;
            background: true;
            filledBackground: true;
            borderColor: true;
            color: true;
            hoverBorderColor: true;
            checkedBackground: true;
            checkedBorderColor: true;
            checkedColor: true;
            checkedHoverBackground: true;
            checkedHoverBorderColor: true;
            focusBorderColor: true;
            invalidBorderColor: true;
            disabledOpacity: true;
            transitionDuration: true;
            focusRing: { width: true; style: true; color: true; offset: true };
        };
        emptyMessage: { color: true; paddingX: true; paddingY: true };
    };
    cascadeselect: {
        root: {
            background: true;
            filledBackground: true;
            borderColor: true;
            hoverBorderColor: true;
            focusBorderColor: true;
            invalidBorderColor: true;
            color: true;
            borderRadius: true;
            disabledOpacity: true;
            transitionDuration: true;
            focusRing: { width: true; style: true; color: true; offset: true };
            focusShadow: true;
            invalidFocusShadow: true;
            filledInvalidFocusShadow: true;
            invalidKeyboardOutline: true;
            filledInvalidKeyboardOutline: true;
            borderWidth: true;
        };
        label: { color: true; placeholderColor: true; paddingX: true; paddingY: true };
        trigger: { color: true; width: true };
        panel: { background: true; borderColor: true; color: true; borderRadius: true; shadow: true; padding: true; borderWidth: true };
        option: {
            background: true;
            color: true;
            hoverBackground: true;
            hoverColor: true;
            focusBackground: true;
            focusColor: true;
            selectedBackground: true;
            selectedColor: true;
            selectedHoverBackground: true;
            selectedFocusBackground: true;
            borderRadius: true;
            paddingX: true;
            paddingY: true;
            disabledOpacity: true;
        };
        groupIcon: { color: true; selectedColor: true; size: true };
    };
    slider: {
        root: { background: true; hoverBackground: true; borderRadius: true; size: true; disabledOpacity: true; transitionDuration: true };
        range: { background: true; hoverBackground: true };
        handle: {
            background: true;
            borderColor: true;
            hoverBackground: true;
            hoverBorderColor: true;
            activeBackground: true;
            activeBorderColor: true;
            width: true;
            height: true;
            borderRadius: true;
            focusShadow: true;
            focusRing: { width: true; style: true; color: true; offset: true };
        };
    };
    rating: {
        root: { gap: true; disabledOpacity: true };
        item: { borderRadius: true; focusRing: { width: true; style: true; color: true; offset: true } };
        icon: { size: true; color: true; hoverColor: true; activeColor: true; activeHoverColor: true };
        cancelIcon: { color: true; hoverColor: true };
    };
    knob: {
        root: { borderRadius: true; disabledOpacity: true; focusRing: { width: true; style: true; color: true; offset: true } };
        range: { color: true; hoverColor: true; strokeLinecap: true };
        value: { color: true; hoverColor: true; strokeLinecap: true };
        text: { color: true; fontSize: true };
    };
    tristatecheckbox: {
        root: {
            width: true;
            height: true;
            borderRadius: true;
            background: true;
            filledBackground: true;
            borderColor: true;
            color: true;
            hoverBorderColor: true;
            checkedBackground: true;
            checkedBorderColor: true;
            checkedColor: true;
            checkedHoverBackground: true;
            checkedHoverBorderColor: true;
            focusBorderColor: true;
            invalidBorderColor: true;
            disabledOpacity: true;
            transitionDuration: true;
            focusRing: { width: true; style: true; color: true; offset: true };
        };
        icon: { size: true; customSelectedColor: true };
        unchecked: { background: true; borderColor: true; color: true; hoverBackground: true; hoverBorderColor: true };
    };
    multistatecheckbox: {
        root: {
            width: true;
            height: true;
            borderRadius: true;
            background: true;
            filledBackground: true;
            borderColor: true;
            color: true;
            hoverBorderColor: true;
            checkedBackground: true;
            checkedBorderColor: true;
            checkedColor: true;
            checkedHoverBackground: true;
            checkedHoverBorderColor: true;
            focusBorderColor: true;
            invalidBorderColor: true;
            disabledOpacity: true;
            transitionDuration: true;
            focusRing: { width: true; style: true; color: true; offset: true };
        };
        icon: { size: true; customSelectedColor: true };
    };
    dialog: {
        root: { background: true; borderColor: true; color: true; borderRadius: true; shadow: true; borderWidth: true; borderStyle: true };
        header: { background: true; color: true; padding: true; gap: true };
        title: { color: true; fontSize: true; fontWeight: true };
        content: { background: true; color: true; padding: true };
        footer: { background: true; color: true; padding: true; buttonGap: true };
        closeButton: {
            background: true;
            color: true;
            hoverBackground: true;
            hoverColor: true;
            activeBackground: true;
            activeColor: true;
            size: true;
            borderRadius: true;
            disabledOpacity: true;
            transitionDuration: true;
            focusRing: { width: true; style: true; color: true; offset: true };
        };
        closeIcon: { size: true; color: true };
        mask: { background: true; color: true; transitionDuration: true };
    };
    sidebar: {
        root: { background: true; borderColor: true; color: true; borderRadius: true; shadow: true };
        header: { background: true; color: true; padding: true; gap: true };
        content: { background: true; color: true; padding: true };
        closeButton: {
            background: true;
            color: true;
            hoverBackground: true;
            hoverColor: true;
            activeBackground: true;
            activeColor: true;
            size: true;
            borderRadius: true;
            disabledOpacity: true;
            transitionDuration: true;
            focusRing: { width: true; style: true; color: true; offset: true };
        };
        closeIcon: { size: true; color: true };
        mask: { background: true; color: true; transitionDuration: true };
    };
    overlaypanel: {
        root: { background: true; borderColor: true; color: true; borderRadius: true; shadow: true };
        content: { background: true; color: true; padding: true };
        closeButton: {
            background: true;
            color: true;
            hoverBackground: true;
            hoverColor: true;
            activeBackground: true;
            activeColor: true;
            size: true;
            borderRadius: true;
            disabledOpacity: true;
            transitionDuration: true;
            focusRing: { width: true; style: true; color: true; offset: true };
        };
        closeIcon: { size: true; color: true };
        arrow: { color: true; borderColor: true; size: true; outerSize: true; inset: true; gap: true };
    };
    tooltip: {
        root: { background: true; borderColor: true; color: true; borderRadius: true; shadow: true; borderWidth: true };
        text: { padding: true; fontSize: true };
        arrow: { display: true; color: true; thickness: true; depth: true; offset: true };
    };
    confirmpopup: {
        root: { background: true; borderColor: true; color: true; borderRadius: true; shadow: true };
        content: { background: true; color: true; padding: true; gap: true };
        footer: { background: true; color: true; padding: true; buttonGap: true };
        icon: { color: true; size: true };
        message: { color: true };
        arrow: { color: true; borderColor: true; size: true; outerSize: true; inset: true; gap: true };
    };
    confirmdialog: {
        root: { background: true; borderColor: true; color: true; borderRadius: true; shadow: true; borderWidth: true; borderStyle: true };
        header: { background: true; color: true; padding: true; gap: true };
        title: { color: true; fontSize: true; fontWeight: true };
        content: { background: true; color: true; padding: true };
        footer: { background: true; color: true; padding: true; buttonGap: true };
        closeButton: {
            background: true;
            color: true;
            hoverBackground: true;
            hoverColor: true;
            activeBackground: true;
            activeColor: true;
            size: true;
            borderRadius: true;
            disabledOpacity: true;
            transitionDuration: true;
            focusRing: { width: true; style: true; color: true; offset: true };
        };
        closeIcon: { size: true; color: true };
        mask: { background: true; color: true; transitionDuration: true };
        icon: { color: true; size: true };
        message: { color: true; margin: true };
    };
    tieredmenu: {
        root: { background: true; borderColor: true; color: true; borderRadius: true; shadow: true; padding: true; width: true };
        item: {
            background: true;
            color: true;
            hoverBackground: true;
            hoverColor: true;
            focusBackground: true;
            focusColor: true;
            activeBackground: true;
            activeColor: true;
            borderRadius: true;
            padding: true;
            gap: true;
            disabledOpacity: true;
            transitionDuration: true;
            focusRing: { width: true; style: true; color: true; offset: true };
        };
        label: { color: true };
        icon: { color: true; hoverColor: true; focusColor: true; activeColor: true; size: true };
        separator: { borderColor: true; margin: true };
        submenu: { background: true; borderColor: true; color: true; borderRadius: true; shadow: true; padding: true };
        submenuIcon: { color: true; hoverColor: true; focusColor: true; activeColor: true; size: true };
    };
    contextmenu: {
        root: { background: true; borderColor: true; color: true; borderRadius: true; shadow: true; padding: true };
        item: {
            background: true;
            color: true;
            hoverBackground: true;
            hoverColor: true;
            focusBackground: true;
            focusColor: true;
            activeBackground: true;
            activeColor: true;
            borderRadius: true;
            padding: true;
            gap: true;
            disabledOpacity: true;
            transitionDuration: true;
            focusRing: { width: true; style: true; color: true; offset: true };
            stockActiveColor: true;
            expandedColor: true;
        };
        label: { color: true };
        icon: { color: true; hoverColor: true; focusColor: true; activeColor: true; size: true };
        separator: { borderColor: true; margin: true };
        submenu: { background: true; borderColor: true; color: true; borderRadius: true; shadow: true; padding: true };
        submenuIcon: { color: true; hoverColor: true; focusColor: true; activeColor: true; size: true };
    };
    slidemenu: {
        root: { background: true; borderColor: true; color: true; borderRadius: true; shadow: true; padding: true };
        item: {
            background: true;
            color: true;
            hoverBackground: true;
            hoverColor: true;
            focusBackground: true;
            focusColor: true;
            activeBackground: true;
            activeColor: true;
            borderRadius: true;
            padding: true;
            gap: true;
            disabledOpacity: true;
            transitionDuration: true;
            focusRing: { width: true; style: true; color: true; offset: true };
        };
        label: { color: true };
        icon: { color: true; hoverColor: true; focusColor: true; activeColor: true; size: true };
        separator: { borderColor: true; margin: true };
        submenu: { background: true; borderColor: true; color: true; borderRadius: true; shadow: true; padding: true };
        submenuIcon: { color: true; hoverColor: true; focusColor: true; activeColor: true; size: true };
        backward: {
            background: true;
            color: true;
            hoverBackground: true;
            hoverColor: true;
            activeBackground: true;
            activeColor: true;
            padding: true;
            borderColor: true;
            transitionDuration: true;
            focusRing: { width: true; style: true; color: true; offset: true };
        };
        backwardIcon: { color: true; size: true; margin: true };
    };
    mobilenav: {
        root: { background: true; color: true; borderRadius: true };
        item: {
            background: true;
            color: true;
            hoverBackground: true;
            hoverColor: true;
            focusBackground: true;
            focusColor: true;
            activeBackground: true;
            activeColor: true;
            borderRadius: true;
            disabledOpacity: true;
            transitionDuration: true;
            focusRing: { width: true; style: true; color: true; offset: true };
        };
        label: { color: true };
        icon: { color: true; borderColor: true; borderRadius: true; hoverColor: true; focusColor: true; activeColor: true };
        submenu: { color: true; borderColor: true; hoverBorderColor: true; activeBorderColor: true };
        submenuIcon: { color: true; hoverColor: true; focusColor: true; activeColor: true };
        groupLabel: { color: true };
        separator: { background: true };
        mask: { background: true; color: true; transitionDuration: true; unstyledBackground: true };
    };
    blockui: { root: { background: true; color: true }; mask: { background: true; color: true; transitionDuration: true } };
    accordion: {
        root: { background: true; borderColor: true; borderRadius: true; color: true; gap: true; disabledOpacity: true; transitionDuration: true };
        header: {
            background: true;
            color: true;
            borderColor: true;
            borderRadius: true;
            hoverBackground: true;
            hoverColor: true;
            activeBackground: true;
            activeColor: true;
            activeHoverBackground: true;
            activeHoverColor: true;
            padding: true;
            gap: true;
            fontWeight: true;
            focusColor: true;
            focusShadow: true;
        };
        colorScheme: { light: { header: { focusColor: true } } };
        icon: { color: true; activeColor: true };
        content: { background: true; borderColor: true; borderRadius: true; color: true; padding: true };
    };
    card: {
        root: { background: true; borderColor: true; borderWidth: true; borderRadius: true; color: true; shadow: true };
        header: { background: true; color: true; borderRadius: true };
        body: { padding: true };
        title: { color: true; fontSize: true; fontWeight: true; marginBottom: true };
        subtitle: { color: true; fontSize: true; fontWeight: true; marginBottom: true };
        content: { color: true; paddingY: true };
        footer: { color: true; paddingTop: true };
    };
    divider: { root: { borderColor: true; borderWidth: true; horizontalMargin: true; verticalMargin: true }; content: { background: true; color: true; horizontalPadding: true; verticalPadding: true } };
    fieldset: {
        root: { background: true; borderColor: true; borderWidth: true; borderRadius: true; color: true; padding: true; transitionDuration: true };
        legend: { background: true; borderColor: true; borderRadius: true; color: true; hoverBackground: true; hoverColor: true; expandedBackground: true; expandedColor: true; padding: true; gap: true; fontWeight: true; focusShadow: true };
        icon: { color: true; expandedColor: true };
        content: { color: true; padding: true };
    };
    scrollpanel: {
        root: { background: true; color: true; borderRadius: true };
        wrapper: { borderRadius: true };
        content: { color: true };
        bar: { background: true; hoverBackground: true; activeBackground: true; borderRadius: true; opacity: true; hoverOpacity: true; activeOpacity: true; focusShadow: true; transitionDuration: true };
    };
    splitter: {
        root: { background: true; borderColor: true; borderWidth: true; borderRadius: true; color: true };
        panel: { background: true; color: true };
        gutter: { background: true; hoverBackground: true; activeBackground: true; transitionDuration: true };
        handle: { background: true; hoverBackground: true; activeBackground: true; focusBackground: true; borderRadius: true; length: true; focusShadow: true };
    };
    tabview: {
        root: { color: true; borderRadius: true };
        nav: { background: true; borderColor: true; borderWidth: true; padding: true; gap: true };
        header: {
            background: true;
            borderColor: true;
            borderRadius: true;
            color: true;
            hoverBackground: true;
            hoverColor: true;
            selectedBackground: true;
            selectedBorderColor: true;
            selectedColor: true;
            padding: true;
            gap: true;
            fontWeight: true;
            disabledOpacity: true;
            focusShadow: true;
            transitionDuration: true;
        };
        closeIcon: { color: true; hoverColor: true; focusShadow: true };
        inkbar: { background: true; height: true; transitionDuration: true };
        panels: { background: true; color: true; borderRadius: true; padding: true };
        navButton: { background: true; color: true; hoverBackground: true; hoverColor: true; width: true; focusShadow: true };
    };
    toolbar: { root: { background: true; borderColor: true; borderWidth: true; borderRadius: true; color: true; padding: true; gap: true }; start: { gap: true }; center: { gap: true }; end: { gap: true } };
    treetable: {
        root: { background: true; color: true; borderColor: true; borderWidth: true; borderRadius: true };
        header: { background: true; color: true; borderColor: true; paddingX: true; paddingY: true; fontWeight: true };
        footer: { background: true; color: true; borderColor: true; paddingX: true; paddingY: true; fontWeight: true };
        columnHeader: {
            background: true;
            color: true;
            borderColor: true;
            hoverBackground: true;
            hoverColor: true;
            selectedBackground: true;
            selectedColor: true;
            selectedHoverBackground: true;
            paddingX: true;
            paddingY: true;
            fontWeight: true;
            gap: true;
            focusRing: { width: true; style: true; color: true; offset: true };
        };
        row: {
            background: true;
            color: true;
            borderColor: true;
            stripedBackground: true;
            hoverBackground: true;
            hoverColor: true;
            focusBackground: true;
            selectedBackground: true;
            selectedColor: true;
            selectedHoverBackground: true;
            selectedFocusBackground: true;
            focusRing: { width: true; style: true; color: true; offset: true };
        };
        cell: { borderColor: true; hoverBackground: true; hoverColor: true; paddingX: true; paddingY: true; borderWidth: true; editingBackground: true; focusRing: { width: true; style: true; color: true; offset: true } };
        sortIcon: { color: true; selectedColor: true; size: true };
        sortBadge: { background: true; color: true; size: true; borderRadius: true };
        emptyMessage: { color: true; paddingX: true; paddingY: true };
        loading: { background: true; color: true; iconSize: true };
        toggler: { background: true; color: true; hoverBackground: true; hoverColor: true; size: true; borderRadius: true; focusRing: { width: true; style: true; color: true; offset: true } };
        checkbox: {
            background: true;
            color: true;
            borderColor: true;
            hoverBorderColor: true;
            checkedBackground: true;
            checkedBorderColor: true;
            checkedColor: true;
            checkedHoverBackground: true;
            checkedHoverBorderColor: true;
            size: true;
            iconSize: true;
            borderRadius: true;
            disabledOpacity: true;
            focusRing: { width: true; style: true; color: true; offset: true };
        };
        columnResize: { color: true };
        reorderIndicator: { color: true };
        filter: {
            background: true;
            color: true;
            borderColor: true;
            hoverBorderColor: true;
            focusBorderColor: true;
            borderRadius: true;
            placeholderColor: true;
            paddingX: true;
            paddingY: true;
            disabledOpacity: true;
            focusRing: { width: true; style: true; color: true; offset: true };
        };
        partialCheckbox: { background: true; borderColor: true; color: true };
    };
    dataview: {
        root: { background: true; color: true; borderColor: true; borderWidth: true; borderRadius: true };
        header: { background: true; color: true; borderColor: true; paddingX: true; paddingY: true; fontWeight: true };
        footer: { background: true; color: true; borderColor: true; paddingX: true; paddingY: true; fontWeight: true };
        content: { background: true; color: true; paddingX: true; paddingY: true };
        emptyMessage: { color: true; paddingX: true; paddingY: true };
        loading: { background: true; color: true; iconSize: true };
        layoutButton: {
            background: true;
            color: true;
            borderColor: true;
            hoverBackground: true;
            hoverBorderColor: true;
            activeBackground: true;
            activeBorderColor: true;
            size: true;
            padding: true;
            borderRadius: true;
            disabledOpacity: true;
            focusRing: { width: true; style: true; color: true; offset: true };
            selectedBackground: true;
            selectedColor: true;
            selectedBorderColor: true;
            selectedHoverBackground: true;
            selectedHoverBorderColor: true;
        };
    };
    datascroller: {
        root: { background: true; color: true; borderColor: true; borderWidth: true; borderRadius: true };
        header: { background: true; color: true; borderColor: true; paddingX: true; paddingY: true; fontWeight: true };
        footer: { background: true; color: true; borderColor: true; paddingX: true; paddingY: true; fontWeight: true };
        content: { background: true; color: true; paddingX: true; paddingY: true };
        list: { gap: true };
        item: { color: true; borderColor: true; paddingX: true; paddingY: true };
        emptyMessage: { color: true; paddingX: true; paddingY: true };
    };
    tree: {
        root: { background: true; color: true; borderColor: true; borderWidth: true; borderRadius: true; padding: true; disabledOpacity: true; emptySectionScale: true };
        header: { background: true; color: true; borderColor: true; paddingX: true; paddingY: true; fontWeight: true };
        footer: { background: true; color: true; borderColor: true; paddingX: true; paddingY: true; fontWeight: true };
        node: {
            background: true;
            color: true;
            hoverBackground: true;
            hoverColor: true;
            focusBackground: true;
            focusColor: true;
            selectedBackground: true;
            selectedColor: true;
            selectedHoverBackground: true;
            selectedFocusBackground: true;
            borderRadius: true;
            paddingX: true;
            paddingY: true;
            focusRing: { width: true; style: true; color: true; offset: true };
            gap: true;
            disabledColor: true;
            dragoverBackground: true;
            dragoverColor: true;
        };
        children: { indent: true };
        nodeIcon: { color: true; selectedColor: true; size: true };
        toggler: { background: true; color: true; hoverBackground: true; hoverColor: true; size: true; borderRadius: true; focusRing: { width: true; style: true; color: true; offset: true } };
        checkbox: {
            background: true;
            color: true;
            borderColor: true;
            hoverBorderColor: true;
            checkedBackground: true;
            checkedBorderColor: true;
            checkedColor: true;
            checkedHoverBackground: true;
            checkedHoverBorderColor: true;
            size: true;
            iconSize: true;
            borderRadius: true;
            disabledOpacity: true;
            focusRing: { width: true; style: true; color: true; offset: true };
        };
        partialCheckbox: { background: true; borderColor: true; color: true };
        filter: {
            background: true;
            color: true;
            borderColor: true;
            hoverBorderColor: true;
            focusBorderColor: true;
            borderRadius: true;
            placeholderColor: true;
            paddingX: true;
            paddingY: true;
            iconColor: true;
            disabledOpacity: true;
            focusRing: { width: true; style: true; color: true; offset: true };
        };
        filterContainer: { marginBottom: true };
        emptyMessage: { color: true; paddingX: true; paddingY: true };
        loading: { background: true; color: true; iconSize: true };
        droppoint: { background: true; activeBackground: true; size: true };
    };
    orderlist: {
        root: { gap: true };
        header: { background: true; color: true; borderColor: true; paddingX: true; paddingY: true; fontWeight: true; borderRadius: true };
        list: { background: true; color: true; borderColor: true; borderRadius: true; padding: true; focusRing: { width: true; style: true; color: true; offset: true } };
        item: {
            background: true;
            color: true;
            hoverBackground: true;
            hoverColor: true;
            focusBackground: true;
            focusColor: true;
            selectedBackground: true;
            selectedColor: true;
            selectedHoverBackground: true;
            selectedFocusBackground: true;
            borderRadius: true;
            paddingX: true;
            paddingY: true;
            focusRing: { width: true; style: true; color: true; offset: true };
        };
        filterContainer: { background: true; borderColor: true; padding: true };
        filter: {
            background: true;
            color: true;
            borderColor: true;
            hoverBorderColor: true;
            focusBorderColor: true;
            borderRadius: true;
            placeholderColor: true;
            paddingX: true;
            paddingY: true;
            iconColor: true;
            disabledOpacity: true;
            focusRing: { width: true; style: true; color: true; offset: true };
        };
        controls: { gap: true };
        button: {
            background: true;
            color: true;
            borderColor: true;
            hoverBackground: true;
            hoverBorderColor: true;
            activeBackground: true;
            activeBorderColor: true;
            size: true;
            padding: true;
            borderRadius: true;
            disabledOpacity: true;
            focusRing: { width: true; style: true; color: true; offset: true };
        };
        droppoint: { background: true; activeBackground: true; size: true };
    };
    picklist: {
        root: { gap: true };
        header: { background: true; color: true; borderColor: true; paddingX: true; paddingY: true; fontWeight: true; borderRadius: true };
        list: { background: true; color: true; borderColor: true; borderRadius: true; padding: true; focusRing: { width: true; style: true; color: true; offset: true } };
        item: {
            background: true;
            color: true;
            hoverBackground: true;
            hoverColor: true;
            focusBackground: true;
            focusColor: true;
            selectedBackground: true;
            selectedColor: true;
            selectedHoverBackground: true;
            selectedFocusBackground: true;
            borderRadius: true;
            paddingX: true;
            paddingY: true;
            focusRing: { width: true; style: true; color: true; offset: true };
        };
        filterContainer: { background: true; borderColor: true; padding: true };
        filter: {
            background: true;
            color: true;
            borderColor: true;
            hoverBorderColor: true;
            focusBorderColor: true;
            borderRadius: true;
            placeholderColor: true;
            paddingX: true;
            paddingY: true;
            iconColor: true;
            disabledOpacity: true;
            focusRing: { width: true; style: true; color: true; offset: true };
        };
        controls: { gap: true };
        button: {
            background: true;
            color: true;
            borderColor: true;
            hoverBackground: true;
            hoverBorderColor: true;
            activeBackground: true;
            activeBorderColor: true;
            size: true;
            padding: true;
            borderRadius: true;
            disabledOpacity: true;
            focusRing: { width: true; style: true; color: true; offset: true };
        };
        source: { listBackground: true; listColor: true; listBorderColor: true; headerBackground: true; headerColor: true };
        target: { listBackground: true; listColor: true; listBorderColor: true; headerBackground: true; headerColor: true };
    };
    virtualscroller: {
        root: { background: true; color: true; borderColor: true; borderWidth: true; borderRadius: true; focusRing: { width: true; style: true; color: true; offset: true } };
        content: { background: true; color: true };
        loading: { background: true; color: true; iconSize: true };
    };
    breadcrumb: {
        root: { background: true; color: true; borderColor: true; borderRadius: true; padding: true; shadow: true };
        item: {
            background: true;
            color: true;
            hoverBackground: true;
            hoverColor: true;
            focusBackground: true;
            focusColor: true;
            activeBackground: true;
            activeColor: true;
            borderRadius: true;
            padding: true;
            gap: true;
            disabledOpacity: true;
            transitionDuration: true;
            focusRing: { width: true; style: true; color: true; offset: true };
        };
        label: { color: true };
        icon: { color: true; hoverColor: true; focusColor: true; activeColor: true; size: true };
        home: { iconColor: true; hoverIconColor: true; focusIconColor: true; activeIconColor: true };
        separator: { color: true; margin: true };
        separatorIcon: { color: true; size: true };
    };
    dock: {
        root: { color: true };
        container: { background: true; color: true; borderColor: true; borderRadius: true; padding: true; shadow: true };
        menu: { gap: true };
        item: {
            background: true;
            color: true;
            hoverBackground: true;
            hoverColor: true;
            focusBackground: true;
            focusColor: true;
            activeBackground: true;
            activeColor: true;
            borderRadius: true;
            padding: true;
            gap: true;
            disabledOpacity: true;
            transitionDuration: true;
            focusRing: { width: true; style: true; color: true; offset: true };
            size: true;
        };
        icon: { color: true; hoverColor: true; focusColor: true; activeColor: true; size: true };
        header: { background: true; color: true; padding: true };
        footer: { background: true; color: true; padding: true };
    };
    megamenu: {
        root: { background: true; color: true; borderColor: true; borderRadius: true; padding: true; shadow: true };
        item: {
            background: true;
            color: true;
            hoverBackground: true;
            hoverColor: true;
            focusBackground: true;
            focusColor: true;
            activeBackground: true;
            activeColor: true;
            borderRadius: true;
            padding: true;
            gap: true;
            disabledOpacity: true;
            transitionDuration: true;
            focusRing: { width: true; style: true; color: true; offset: true };
            rootHoverBackground: true;
            rootPressedBackground: true;
            rootPressedColor: true;
            leafPressedBackground: true;
            leafPressedColor: true;
        };
        label: { color: true };
        icon: { color: true; hoverColor: true; focusColor: true; activeColor: true; size: true };
        submenuIcon: { color: true; hoverColor: true; focusColor: true; activeColor: true; size: true };
        separator: { borderColor: true; margin: true };
        button: {
            background: true;
            color: true;
            hoverBackground: true;
            hoverColor: true;
            focusBackground: true;
            focusColor: true;
            activeBackground: true;
            activeColor: true;
            borderRadius: true;
            padding: true;
            gap: true;
            disabledOpacity: true;
            transitionDuration: true;
            focusRing: { width: true; style: true; color: true; offset: true };
            size: true;
        };
        buttonIcon: { color: true; size: true };
        mobileMenu: { background: true; color: true; borderColor: true; borderRadius: true; padding: true; shadow: true };
        start: { color: true };
        end: { color: true };
        panel: { background: true; color: true; borderColor: true; borderRadius: true; padding: true; shadow: true };
        submenu: { padding: true; width: true };
        submenuHeader: { background: true; color: true; padding: true; fontWeight: true };
        grid: { gap: true };
        column: { padding: true };
    };
    menubar: {
        root: { background: true; color: true; borderColor: true; borderRadius: true; padding: true; shadow: true };
        item: {
            background: true;
            color: true;
            hoverBackground: true;
            hoverColor: true;
            focusBackground: true;
            focusColor: true;
            activeBackground: true;
            activeColor: true;
            borderRadius: true;
            padding: true;
            gap: true;
            disabledOpacity: true;
            transitionDuration: true;
            focusRing: { width: true; style: true; color: true; offset: true };
        };
        label: { color: true };
        icon: { color: true; hoverColor: true; focusColor: true; activeColor: true; size: true };
        submenuIcon: { color: true; hoverColor: true; focusColor: true; activeColor: true; size: true };
        separator: { borderColor: true; margin: true };
        button: {
            background: true;
            color: true;
            hoverBackground: true;
            hoverColor: true;
            focusBackground: true;
            focusColor: true;
            activeBackground: true;
            activeColor: true;
            borderRadius: true;
            padding: true;
            gap: true;
            disabledOpacity: true;
            transitionDuration: true;
            focusRing: { width: true; style: true; color: true; offset: true };
            size: true;
        };
        buttonIcon: { color: true; size: true };
        mobileMenu: { background: true; color: true; borderColor: true; borderRadius: true; padding: true; shadow: true };
        start: { color: true };
        end: { color: true };
        submenu: { background: true; color: true; borderColor: true; borderRadius: true; padding: true; shadow: true };
    };
    panelmenu: {
        root: { color: true };
        panel: { margin: true };
        header: {
            background: true;
            color: true;
            hoverBackground: true;
            hoverColor: true;
            focusBackground: true;
            focusColor: true;
            activeBackground: true;
            activeColor: true;
            borderRadius: true;
            padding: true;
            gap: true;
            disabledOpacity: true;
            transitionDuration: true;
            focusRing: { width: true; style: true; color: true; offset: true };
            borderColor: true;
            fontWeight: true;
        };
        headerLabel: { color: true };
        headerIcon: { color: true; hoverColor: true; focusColor: true; activeColor: true; size: true };
        headerSubmenuIcon: { color: true; hoverColor: true; focusColor: true; activeColor: true; size: true };
        content: { background: true; color: true; borderColor: true; borderRadius: true; padding: true };
        item: {
            background: true;
            color: true;
            hoverBackground: true;
            hoverColor: true;
            focusBackground: true;
            focusColor: true;
            activeBackground: true;
            activeColor: true;
            borderRadius: true;
            padding: true;
            gap: true;
            disabledOpacity: true;
            transitionDuration: true;
            focusRing: { width: true; style: true; color: true; offset: true };
        };
        label: { color: true };
        icon: { color: true; hoverColor: true; focusColor: true; activeColor: true; size: true };
        submenuIcon: { color: true; hoverColor: true; focusColor: true; activeColor: true; size: true };
        submenu: { indent: true };
        separator: { borderColor: true; margin: true };
    };
    steps: {
        root: { background: true; color: true; padding: true };
        item: {
            background: true;
            color: true;
            hoverBackground: true;
            hoverColor: true;
            focusBackground: true;
            focusColor: true;
            activeBackground: true;
            activeColor: true;
            borderRadius: true;
            padding: true;
            gap: true;
            disabledOpacity: true;
            transitionDuration: true;
            focusRing: { width: true; style: true; color: true; offset: true };
        };
        number: { background: true; color: true; borderColor: true; hoverBackground: true; hoverColor: true; hoverBorderColor: true; activeBackground: true; activeColor: true; activeBorderColor: true; size: true; borderRadius: true; fontSize: true };
        label: { color: true; activeColor: true; fontWeight: true; activeFontWeight: true; marginTop: true };
        icon: { color: true; hoverColor: true; focusColor: true; activeColor: true; size: true };
        connector: { color: true; width: true; offset: true };
    };
    tabmenu: {
        root: { background: true; color: true; borderColor: true; borderWidth: true };
        item: {
            background: true;
            color: true;
            hoverBackground: true;
            hoverColor: true;
            focusBackground: true;
            focusColor: true;
            activeBackground: true;
            activeColor: true;
            borderRadius: true;
            padding: true;
            gap: true;
            disabledOpacity: true;
            transitionDuration: true;
            focusRing: { width: true; style: true; color: true; offset: true };
            borderColor: true;
            hoverBorderColor: true;
            activeBorderColor: true;
            pressedBackground: true;
            pressedColor: true;
            fontWeight: true;
        };
        label: { color: true };
        icon: { color: true; hoverColor: true; focusColor: true; activeColor: true; size: true };
        inkbar: { background: true; height: true; borderRadius: true; transitionDuration: true };
    };
    chip: {
        root: { background: true; color: true; borderRadius: true; paddingX: true; paddingY: true; gap: true };
        label: { color: true; fontSize: true; lineHeight: true; marginY: true };
        icon: { color: true; size: true };
        image: { size: true; borderRadius: true };
        removeIcon: {
            background: true;
            color: true;
            hoverBackground: true;
            hoverColor: true;
            activeBackground: true;
            activeColor: true;
            size: true;
            borderRadius: true;
            transitionDuration: true;
            focusRing: { width: true; style: true; color: true; offset: true };
        };
    };
    messages: {
        root: { borderRadius: true; borderWidth: true; margin: true };
        wrapper: { padding: true; gap: true };
        icon: { color: true; size: true };
        summary: { color: true; fontSize: true; fontWeight: true };
        detail: { color: true; fontSize: true };
        closeButton: {
            background: true;
            color: true;
            hoverBackground: true;
            hoverColor: true;
            activeBackground: true;
            activeColor: true;
            size: true;
            borderRadius: true;
            disabledOpacity: true;
            transitionDuration: true;
            focusRing: { width: true; style: true; color: true; offset: true };
        };
        closeIcon: { color: true; size: true };
        success: { background: true; borderColor: true; color: true; colorScheme: { dark: { color: true } }; closeButton: { hoverBackground: true; activeBackground: true } };
        info: { background: true; borderColor: true; color: true; colorScheme: { dark: { color: true } }; closeButton: { hoverBackground: true; activeBackground: true } };
        warn: { background: true; borderColor: true; color: true; colorScheme: { dark: { color: true } }; closeButton: { hoverBackground: true; activeBackground: true } };
        error: { background: true; borderColor: true; color: true; colorScheme: { dark: { color: true } }; closeButton: { hoverBackground: true; activeBackground: true } };
        secondary: { background: true; borderColor: true; color: true; closeButton: { hoverBackground: true; activeBackground: true } };
        contrast: { background: true; borderColor: true; color: true; closeButton: { hoverBackground: true; activeBackground: true } };
    };
    toast: {
        root: { maxWidth: true };
        message: { borderRadius: true; borderWidth: true; margin: true; shadow: true };
        content: { padding: true; gap: true };
        icon: { color: true; size: true };
        summary: { color: true; fontSize: true; fontWeight: true };
        detail: { color: true; fontSize: true; margin: true };
        closeButton: {
            background: true;
            color: true;
            hoverBackground: true;
            hoverColor: true;
            activeBackground: true;
            activeColor: true;
            size: true;
            borderRadius: true;
            disabledOpacity: true;
            transitionDuration: true;
            focusRing: { width: true; style: true; color: true; offset: true };
        };
        closeIcon: { color: true; size: true };
        success: { background: true; borderColor: true; color: true; colorScheme: { dark: { color: true } }; closeButton: { hoverBackground: true; activeBackground: true } };
        info: { background: true; borderColor: true; color: true; colorScheme: { dark: { color: true } }; closeButton: { hoverBackground: true; activeBackground: true } };
        warn: { background: true; borderColor: true; color: true; colorScheme: { dark: { color: true } }; closeButton: { hoverBackground: true; activeBackground: true } };
        error: { background: true; borderColor: true; color: true; colorScheme: { dark: { color: true } }; closeButton: { hoverBackground: true; activeBackground: true } };
        secondary: { background: true; borderColor: true; color: true; closeButton: { hoverBackground: true; activeBackground: true } };
        contrast: { background: true; borderColor: true; color: true; closeButton: { hoverBackground: true; activeBackground: true } };
    };
    progressbar: { root: { background: true; borderRadius: true; height: true }; value: { background: true; borderRadius: true; indeterminateBackground: true }; label: { color: true; fontSize: true; fontWeight: true } };
    progressspinner: { root: { size: true; margin: true }; circle: { color: true; animationName: true; cycleRed: true; cycleBlue: true; cycleGreen: true; cycleAmber: true } };
    skeleton: { root: { background: true; borderRadius: true }; circle: { borderRadius: true }; wave: { background: true }; colorScheme: { dark: { root: { background: true }; wave: { background: true } } } };
    avatar: {
        root: {
            background: true;
            color: true;
            borderColor: true;
            borderWidth: true;
            borderRadius: true;
            width: true;
            height: true;
            fontSize: true;
            fontWeight: true;
            hoverBackground: true;
            transitionDuration: true;
            focusRing: { width: true; style: true; color: true; offset: true };
        };
        icon: { size: true; color: true };
        label: { color: true };
        image: { background: true; objectFit: true };
        circle: { borderRadius: true };
        large: { width: true; height: true; fontSize: true; iconSize: true };
        xlarge: { width: true; height: true; fontSize: true; iconSize: true };
    };
    avatargroup: { root: { gap: true; padding: true }; avatar: { borderColor: true; borderWidth: true; overlap: true; largeOverlap: true; xlargeOverlap: true } };
    carousel: {
        root: { color: true };
        header: { background: true; color: true; padding: true };
        footer: { background: true; color: true; padding: true };
        content: { padding: true; gap: true };
        item: { padding: true };
        navigator: {
            background: true;
            color: true;
            hoverBackground: true;
            hoverColor: true;
            activeBackground: true;
            activeColor: true;
            borderRadius: true;
            size: true;
            iconSize: true;
            disabledOpacity: true;
            transitionDuration: true;
            focusRing: { width: true; style: true; color: true; offset: true };
        };
        indicators: { padding: true; gap: true };
        indicator: {
            background: true;
            hoverBackground: true;
            activeBackground: true;
            activeHoverBackground: true;
            width: true;
            height: true;
            borderRadius: true;
            transitionDuration: true;
            focusRing: { width: true; style: true; color: true; offset: true };
        };
    };
    galleria: {
        root: { background: true; color: true; borderColor: true; borderRadius: true };
        header: { background: true; color: true; padding: true };
        footer: { background: true; color: true; padding: true };
        itemNavigator: {
            background: true;
            color: true;
            hoverBackground: true;
            hoverColor: true;
            activeBackground: true;
            activeColor: true;
            borderRadius: true;
            size: true;
            iconSize: true;
            disabledOpacity: true;
            transitionDuration: true;
            focusRing: { width: true; style: true; color: true; offset: true };
        };
        closeButton: {
            background: true;
            color: true;
            hoverBackground: true;
            hoverColor: true;
            activeBackground: true;
            activeColor: true;
            borderRadius: true;
            size: true;
            iconSize: true;
            disabledOpacity: true;
            transitionDuration: true;
            focusRing: { width: true; style: true; color: true; offset: true };
        };
        caption: { background: true; color: true; padding: true };
        thumbnailContainer: { background: true; color: true; padding: true; gap: true };
        thumbnail: { opacity: true; hoverOpacity: true; selectedOpacity: true; borderRadius: true; transitionDuration: true; focusRing: { width: true; style: true; color: true; offset: true } };
        thumbnailNavigator: {
            background: true;
            color: true;
            hoverBackground: true;
            hoverColor: true;
            activeBackground: true;
            activeColor: true;
            borderRadius: true;
            size: true;
            iconSize: true;
            disabledOpacity: true;
            transitionDuration: true;
            focusRing: { width: true; style: true; color: true; offset: true };
        };
        indicators: { background: true; onItemBackground: true; padding: true; gap: true };
        indicator: {
            background: true;
            hoverBackground: true;
            activeBackground: true;
            activeHoverBackground: true;
            width: true;
            height: true;
            borderRadius: true;
            transitionDuration: true;
            focusRing: { width: true; style: true; color: true; offset: true };
        };
        mask: { background: true; color: true; transitionDuration: true };
    };
    image: {
        root: { borderRadius: true };
        indicator: { background: true; color: true; iconSize: true; transitionDuration: true; focusRing: { width: true; style: true; color: true; offset: true } };
        preview: { borderRadius: true };
        toolbar: { background: true; padding: true; gap: true };
        action: {
            background: true;
            color: true;
            hoverBackground: true;
            hoverColor: true;
            activeBackground: true;
            activeColor: true;
            borderRadius: true;
            size: true;
            iconSize: true;
            disabledOpacity: true;
            transitionDuration: true;
            focusRing: { width: true; style: true; color: true; offset: true };
        };
        mask: { background: true; color: true; transitionDuration: true };
    };
    timeline: {
        root: { color: true };
        event: { minHeight: true };
        marker: { background: true; color: true; borderColor: true; borderWidth: true; borderRadius: true; size: true };
        connector: { color: true; size: true };
        content: { color: true; padding: true; horizontalPadding: true };
        opposite: { color: true; padding: true; horizontalPadding: true };
    };
    inplace: {
        root: { color: true };
        display: {
            background: true;
            color: true;
            hoverBackground: true;
            hoverColor: true;
            activeBackground: true;
            activeColor: true;
            borderRadius: true;
            padding: true;
            disabledOpacity: true;
            transitionDuration: true;
            focusRing: { width: true; style: true; color: true; offset: true };
        };
        content: { background: true; color: true; padding: true };
        closeButton: {
            background: true;
            color: true;
            hoverBackground: true;
            hoverColor: true;
            activeBackground: true;
            activeColor: true;
            borderRadius: true;
            size: true;
            iconSize: true;
            disabledOpacity: true;
            transitionDuration: true;
            focusRing: { width: true; style: true; color: true; offset: true };
        };
        closeButtonMargin: true;
    };
    terminal: {
        root: {
            background: true;
            color: true;
            borderColor: true;
            borderRadius: true;
            padding: true;
            fontFamily: true;
            fontSize: true;
            lineHeight: true;
            focusBorderColor: true;
            transitionDuration: true;
            focusRing: { width: true; style: true; color: true; offset: true };
        };
        welcomeMessage: { color: true; margin: true };
        content: { color: true; margin: true };
        prompt: { color: true; fontWeight: true };
        command: { color: true };
        response: { color: true; margin: true };
        input: { background: true; color: true; caretColor: true; placeholderColor: true; padding: true };
    };
    metergroup: {
        root: { color: true; gap: true };
        meterContainer: { background: true; borderRadius: true; size: true };
        meter: { background: true };
        labelList: { gap: true };
        label: { color: true; gap: true; lineHeight: true };
        labelMarker: { color: true; size: true; borderRadius: true };
        labelIcon: { color: true; size: true };
    };
    organizationchart: {
        root: { color: true };
        cell: { padding: true };
        node: {
            background: true;
            color: true;
            borderColor: true;
            borderRadius: true;
            padding: true;
            hoverBackground: true;
            hoverColor: true;
            selectedBackground: true;
            selectedColor: true;
            selectedBorderColor: true;
            transitionDuration: true;
            focusRing: { width: true; style: true; color: true; offset: true };
        };
        connector: { color: true; width: true; height: true };
        toggler: {
            background: true;
            color: true;
            hoverBackground: true;
            hoverColor: true;
            activeBackground: true;
            activeColor: true;
            borderRadius: true;
            size: true;
            transitionDuration: true;
            focusRing: { width: true; style: true; color: true; offset: true };
        };
        togglerIcon: { size: true; color: true; selectedColor: true };
    };
    scrolltop: {
        root: {
            background: true;
            color: true;
            hoverBackground: true;
            hoverColor: true;
            activeBackground: true;
            activeColor: true;
            borderRadius: true;
            size: true;
            transitionDuration: true;
            focusRing: { width: true; style: true; color: true; offset: true };
            shadow: true;
            bottom: true;
            right: true;
            motionDuration: true;
            disabledOpacity: true;
        };
        icon: { color: true; size: true };
    };
    speeddial: {
        root: { gap: true; disabledOpacity: true };
        button: {
            background: true;
            color: true;
            hoverBackground: true;
            hoverColor: true;
            activeBackground: true;
            activeColor: true;
            borderRadius: true;
            size: true;
            transitionDuration: true;
            focusRing: { width: true; style: true; color: true; offset: true };
            openedBackground: true;
            openedColor: true;
            iconSize: true;
        };
        menu: { gap: true };
        item: { transformDuration: true; opacityDuration: true };
        action: {
            background: true;
            color: true;
            hoverBackground: true;
            hoverColor: true;
            activeBackground: true;
            activeColor: true;
            borderRadius: true;
            size: true;
            transitionDuration: true;
            focusRing: { width: true; style: true; color: true; offset: true };
            focusBackground: true;
            focusColor: true;
            disabledOpacity: true;
        };
        actionIcon: { color: true; size: true };
        mask: { background: true; borderRadius: true };
    };
    stepper: {
        root: { color: true };
        nav: { padding: true; gap: true };
        header: { padding: true; disabledOpacity: true };
        action: { background: true; color: true; hoverBackground: true; hoverColor: true; borderRadius: true; padding: true; gap: true; transitionDuration: true; focusRing: { width: true; style: true; color: true; offset: true } };
        number: {
            background: true;
            color: true;
            borderColor: true;
            borderWidth: true;
            borderRadius: true;
            size: true;
            fontSize: true;
            fontWeight: true;
            activeBackground: true;
            activeColor: true;
            activeBorderColor: true;
            completedBackground: true;
            completedColor: true;
            completedBorderColor: true;
        };
        title: { color: true; hoverColor: true; activeColor: true; completedColor: true; fontWeight: true; fontSize: true };
        separator: { color: true; completedColor: true; size: true; horizontalMargin: true; verticalMargin: true };
        panels: { background: true; color: true; borderRadius: true; padding: true };
        content: { background: true; color: true; padding: true; verticalPadding: true; lastVerticalPadding: true };
        start: { color: true; padding: true };
        end: { color: true; padding: true };
    };
    chart: {
        root: { background: true; color: true; borderRadius: true; padding: true };
        renderer: {
            textColor: true;
            mutedColor: true;
            gridColor: true;
            borderColor: true;
            backgroundColor: true;
            primaryColor: true;
            secondaryColor: true;
            successColor: true;
            infoColor: true;
            warningColor: true;
            dangerColor: true;
            helpColor: true;
            tooltipBackground: true;
            tooltipColor: true;
            tooltipBorderColor: true;
            tooltipBorderWidth: true;
        };
    };
};
export type AuraTokenPath =
    | 'accordion.content.background'
    | 'accordion.content.borderColor'
    | 'accordion.content.borderRadius'
    | 'accordion.content.color'
    | 'accordion.content.padding'
    | 'accordion.header.activeBackground'
    | 'accordion.header.activeColor'
    | 'accordion.header.activeHoverBackground'
    | 'accordion.header.activeHoverColor'
    | 'accordion.header.background'
    | 'accordion.header.borderColor'
    | 'accordion.header.borderRadius'
    | 'accordion.header.color'
    | 'accordion.header.focusColor'
    | 'accordion.header.focusShadow'
    | 'accordion.header.fontWeight'
    | 'accordion.header.gap'
    | 'accordion.header.hoverBackground'
    | 'accordion.header.hoverColor'
    | 'accordion.header.padding'
    | 'accordion.icon.activeColor'
    | 'accordion.icon.color'
    | 'accordion.root.background'
    | 'accordion.root.borderColor'
    | 'accordion.root.borderRadius'
    | 'accordion.root.color'
    | 'accordion.root.disabledOpacity'
    | 'accordion.root.gap'
    | 'accordion.root.transitionDuration'
    | 'autocomplete.dropdown.activeBackground'
    | 'autocomplete.dropdown.activeBorderColor'
    | 'autocomplete.dropdown.background'
    | 'autocomplete.dropdown.borderColor'
    | 'autocomplete.dropdown.borderRadius'
    | 'autocomplete.dropdown.color'
    | 'autocomplete.dropdown.disabledOpacity'
    | 'autocomplete.dropdown.focusShadow'
    | 'autocomplete.dropdown.hoverBackground'
    | 'autocomplete.dropdown.hoverBorderColor'
    | 'autocomplete.dropdown.joinedBorderWidth'
    | 'autocomplete.dropdown.padding'
    | 'autocomplete.dropdown.transitionDuration'
    | 'autocomplete.dropdown.width'
    | 'autocomplete.footer.borderColor'
    | 'autocomplete.footer.color'
    | 'autocomplete.footer.padding'
    | 'autocomplete.input.background'
    | 'autocomplete.input.borderColor'
    | 'autocomplete.input.borderRadius'
    | 'autocomplete.input.borderStyle'
    | 'autocomplete.input.borderWidth'
    | 'autocomplete.input.color'
    | 'autocomplete.input.disabledOpacity'
    | 'autocomplete.input.filledBackground'
    | 'autocomplete.input.focusBorderColor'
    | 'autocomplete.input.focusShadow'
    | 'autocomplete.input.hoverBorderColor'
    | 'autocomplete.input.invalidBorderColor'
    | 'autocomplete.input.invalidFocusShadow'
    | 'autocomplete.input.joinedBorderWidth'
    | 'autocomplete.input.joinedFocusShadow'
    | 'autocomplete.input.joinedInvalidFocusShadow'
    | 'autocomplete.input.paddingX'
    | 'autocomplete.input.paddingY'
    | 'autocomplete.input.placeholderColor'
    | 'autocomplete.input.placeholderOpacity'
    | 'autocomplete.input.transitionDuration'
    | 'autocomplete.loader.color'
    | 'autocomplete.multipleContainer.background'
    | 'autocomplete.multipleContainer.borderColor'
    | 'autocomplete.multipleContainer.borderRadius'
    | 'autocomplete.multipleContainer.borderStyle'
    | 'autocomplete.multipleContainer.borderWidth'
    | 'autocomplete.multipleContainer.color'
    | 'autocomplete.multipleContainer.disabledOpacity'
    | 'autocomplete.multipleContainer.filledBackground'
    | 'autocomplete.multipleContainer.focusBorderColor'
    | 'autocomplete.multipleContainer.focusShadow'
    | 'autocomplete.multipleContainer.gap'
    | 'autocomplete.multipleContainer.hoverBorderColor'
    | 'autocomplete.multipleContainer.invalidBorderColor'
    | 'autocomplete.multipleContainer.invalidFocusShadow'
    | 'autocomplete.multipleContainer.joinedInvalidFocusShadow'
    | 'autocomplete.multipleContainer.paddingX'
    | 'autocomplete.multipleContainer.paddingY'
    | 'autocomplete.multipleContainer.placeholderColor'
    | 'autocomplete.multipleContainer.placeholderOpacity'
    | 'autocomplete.multipleContainer.transitionDuration'
    | 'autocomplete.multipleInput.background'
    | 'autocomplete.multipleInput.color'
    | 'autocomplete.multipleInput.placeholderColor'
    | 'autocomplete.option.background'
    | 'autocomplete.option.borderRadius'
    | 'autocomplete.option.color'
    | 'autocomplete.option.disabledOpacity'
    | 'autocomplete.option.focusBackground'
    | 'autocomplete.option.groupBackground'
    | 'autocomplete.option.groupColor'
    | 'autocomplete.option.hoverBackground'
    | 'autocomplete.option.paddingX'
    | 'autocomplete.option.paddingY'
    | 'autocomplete.option.selectedBackground'
    | 'autocomplete.option.selectedColor'
    | 'autocomplete.option.selectedFocusBackground'
    | 'autocomplete.panel.background'
    | 'autocomplete.panel.borderColor'
    | 'autocomplete.panel.borderRadius'
    | 'autocomplete.panel.color'
    | 'autocomplete.panel.padding'
    | 'autocomplete.panel.shadow'
    | 'autocomplete.root.disabledOpacity'
    | 'autocomplete.root.invalidBorderColor'
    | 'autocomplete.root.joinedBorderWidth'
    | 'autocomplete.root.joinedFocusShadow'
    | 'autocomplete.token.background'
    | 'autocomplete.token.borderRadius'
    | 'autocomplete.token.color'
    | 'autocomplete.token.focusBackground'
    | 'autocomplete.token.focusShadow'
    | 'autocomplete.token.gap'
    | 'autocomplete.token.hoverBackground'
    | 'autocomplete.token.paddingX'
    | 'autocomplete.token.paddingY'
    | 'autocomplete.tokenIcon.color'
    | 'autocomplete.tokenIcon.focusShadow'
    | 'autocomplete.tokenIcon.hoverColor'
    | 'avatar.circle.borderRadius'
    | 'avatar.icon.color'
    | 'avatar.icon.size'
    | 'avatar.image.background'
    | 'avatar.image.objectFit'
    | 'avatar.label.color'
    | 'avatar.large.fontSize'
    | 'avatar.large.height'
    | 'avatar.large.iconSize'
    | 'avatar.large.width'
    | 'avatar.root.background'
    | 'avatar.root.borderColor'
    | 'avatar.root.borderRadius'
    | 'avatar.root.borderWidth'
    | 'avatar.root.color'
    | 'avatar.root.focusRing.color'
    | 'avatar.root.focusRing.offset'
    | 'avatar.root.focusRing.style'
    | 'avatar.root.focusRing.width'
    | 'avatar.root.fontSize'
    | 'avatar.root.fontWeight'
    | 'avatar.root.height'
    | 'avatar.root.hoverBackground'
    | 'avatar.root.transitionDuration'
    | 'avatar.root.width'
    | 'avatar.xlarge.fontSize'
    | 'avatar.xlarge.height'
    | 'avatar.xlarge.iconSize'
    | 'avatar.xlarge.width'
    | 'avatargroup.avatar.borderColor'
    | 'avatargroup.avatar.borderWidth'
    | 'avatargroup.avatar.largeOverlap'
    | 'avatargroup.avatar.overlap'
    | 'avatargroup.avatar.xlargeOverlap'
    | 'avatargroup.root.gap'
    | 'avatargroup.root.padding'
    | 'badge.contrast.background'
    | 'badge.contrast.color'
    | 'badge.danger.background'
    | 'badge.danger.color'
    | 'badge.dot.borderRadius'
    | 'badge.dot.size'
    | 'badge.info.background'
    | 'badge.info.color'
    | 'badge.large.fontSize'
    | 'badge.large.size'
    | 'badge.noGutter.borderRadius'
    | 'badge.root.background'
    | 'badge.root.borderRadius'
    | 'badge.root.color'
    | 'badge.root.fontSize'
    | 'badge.root.fontWeight'
    | 'badge.root.padding'
    | 'badge.root.size'
    | 'badge.secondary.background'
    | 'badge.secondary.color'
    | 'badge.success.background'
    | 'badge.success.color'
    | 'badge.warning.background'
    | 'badge.warning.color'
    | 'badge.xlarge.fontSize'
    | 'badge.xlarge.size'
    | 'blockui.mask.background'
    | 'blockui.mask.color'
    | 'blockui.mask.transitionDuration'
    | 'blockui.root.background'
    | 'blockui.root.color'
    | 'border.strongWidth'
    | 'border.style'
    | 'border.width'
    | 'borderRadius.lg'
    | 'borderRadius.md'
    | 'borderRadius.sm'
    | 'borderRadius.xl'
    | 'breadcrumb.home.activeIconColor'
    | 'breadcrumb.home.focusIconColor'
    | 'breadcrumb.home.hoverIconColor'
    | 'breadcrumb.home.iconColor'
    | 'breadcrumb.icon.activeColor'
    | 'breadcrumb.icon.color'
    | 'breadcrumb.icon.focusColor'
    | 'breadcrumb.icon.hoverColor'
    | 'breadcrumb.icon.size'
    | 'breadcrumb.item.activeBackground'
    | 'breadcrumb.item.activeColor'
    | 'breadcrumb.item.background'
    | 'breadcrumb.item.borderRadius'
    | 'breadcrumb.item.color'
    | 'breadcrumb.item.disabledOpacity'
    | 'breadcrumb.item.focusBackground'
    | 'breadcrumb.item.focusColor'
    | 'breadcrumb.item.focusRing.color'
    | 'breadcrumb.item.focusRing.offset'
    | 'breadcrumb.item.focusRing.style'
    | 'breadcrumb.item.focusRing.width'
    | 'breadcrumb.item.gap'
    | 'breadcrumb.item.hoverBackground'
    | 'breadcrumb.item.hoverColor'
    | 'breadcrumb.item.padding'
    | 'breadcrumb.item.transitionDuration'
    | 'breadcrumb.label.color'
    | 'breadcrumb.root.background'
    | 'breadcrumb.root.borderColor'
    | 'breadcrumb.root.borderRadius'
    | 'breadcrumb.root.color'
    | 'breadcrumb.root.padding'
    | 'breadcrumb.root.shadow'
    | 'breadcrumb.separator.color'
    | 'breadcrumb.separator.margin'
    | 'breadcrumb.separatorIcon.color'
    | 'breadcrumb.separatorIcon.size'
    | 'button.contrast.activeBackground'
    | 'button.contrast.activeColor'
    | 'button.contrast.background'
    | 'button.contrast.color'
    | 'button.contrast.hoverBackground'
    | 'button.contrast.hoverColor'
    | 'button.contrast.quietColor'
    | 'button.contrast.quietHoverBackground'
    | 'button.danger.activeBackground'
    | 'button.danger.activeColor'
    | 'button.danger.background'
    | 'button.danger.color'
    | 'button.danger.hoverBackground'
    | 'button.danger.hoverColor'
    | 'button.danger.quietColor'
    | 'button.danger.quietHoverBackground'
    | 'button.help.activeBackground'
    | 'button.help.activeColor'
    | 'button.help.background'
    | 'button.help.color'
    | 'button.help.hoverBackground'
    | 'button.help.hoverColor'
    | 'button.help.quietColor'
    | 'button.help.quietHoverBackground'
    | 'button.icon.size'
    | 'button.info.activeBackground'
    | 'button.info.activeColor'
    | 'button.info.background'
    | 'button.info.color'
    | 'button.info.hoverBackground'
    | 'button.info.hoverColor'
    | 'button.info.quietColor'
    | 'button.info.quietHoverBackground'
    | 'button.label.fontWeight'
    | 'button.large.fontSize'
    | 'button.large.paddingX'
    | 'button.large.paddingY'
    | 'button.link.activeBackground'
    | 'button.link.activeBorderColor'
    | 'button.link.activeColor'
    | 'button.link.background'
    | 'button.link.borderColor'
    | 'button.link.color'
    | 'button.link.focusOutline'
    | 'button.link.hoverBackground'
    | 'button.link.hoverBorderColor'
    | 'button.link.hoverColor'
    | 'button.outlined.background'
    | 'button.outlined.borderColor'
    | 'button.quiet.color'
    | 'button.quiet.hoverBackground'
    | 'button.quiet.hoverBorderColor'
    | 'button.root.activeBackground'
    | 'button.root.activeColor'
    | 'button.root.background'
    | 'button.root.borderColor'
    | 'button.root.borderRadius'
    | 'button.root.borderStyle'
    | 'button.root.borderWidth'
    | 'button.root.color'
    | 'button.root.disabledOpacity'
    | 'button.root.focusBackground'
    | 'button.root.focusBorderColor'
    | 'button.root.focusColor'
    | 'button.root.focusOffset'
    | 'button.root.focusOutline'
    | 'button.root.focusShadow'
    | 'button.root.focusStyle'
    | 'button.root.focusTextColor'
    | 'button.root.focusWidth'
    | 'button.root.fontSize'
    | 'button.root.fontWeight'
    | 'button.root.gap'
    | 'button.root.hoverBackground'
    | 'button.root.hoverColor'
    | 'button.root.iconGap'
    | 'button.root.iconOnlyPadding'
    | 'button.root.iconOnlyWidth'
    | 'button.root.paddingX'
    | 'button.root.paddingY'
    | 'button.root.raisedShadow'
    | 'button.root.roundedRadius'
    | 'button.secondary.activeBackground'
    | 'button.secondary.activeColor'
    | 'button.secondary.background'
    | 'button.secondary.color'
    | 'button.secondary.hoverBackground'
    | 'button.secondary.hoverColor'
    | 'button.secondary.quietColor'
    | 'button.secondary.quietHoverBackground'
    | 'button.small.fontSize'
    | 'button.small.paddingX'
    | 'button.small.paddingY'
    | 'button.success.activeBackground'
    | 'button.success.activeColor'
    | 'button.success.background'
    | 'button.success.color'
    | 'button.success.hoverBackground'
    | 'button.success.hoverColor'
    | 'button.success.quietColor'
    | 'button.success.quietHoverBackground'
    | 'button.text.background'
    | 'button.text.borderColor'
    | 'button.warning.activeBackground'
    | 'button.warning.activeColor'
    | 'button.warning.background'
    | 'button.warning.color'
    | 'button.warning.hoverBackground'
    | 'button.warning.hoverColor'
    | 'button.warning.quietColor'
    | 'button.warning.quietHoverBackground'
    | 'buttonPalette.contrastActiveBackground'
    | 'buttonPalette.contrastBackground'
    | 'buttonPalette.contrastForeground'
    | 'buttonPalette.contrastHoverBackground'
    | 'buttonPalette.contrastQuiet'
    | 'buttonPalette.dangerQuiet'
    | 'buttonPalette.helpQuiet'
    | 'buttonPalette.infoQuiet'
    | 'buttonPalette.primary'
    | 'buttonPalette.primaryActive'
    | 'buttonPalette.primaryQuiet'
    | 'buttonPalette.secondaryQuiet'
    | 'buttonPalette.successQuiet'
    | 'buttonPalette.warningQuiet'
    | 'calendar.buttonbar.borderColor'
    | 'calendar.buttonbar.button.activeBackground'
    | 'calendar.buttonbar.button.activeColor'
    | 'calendar.buttonbar.button.background'
    | 'calendar.buttonbar.button.color'
    | 'calendar.buttonbar.button.disabledOpacity'
    | 'calendar.buttonbar.button.hoverBackground'
    | 'calendar.buttonbar.button.hoverColor'
    | 'calendar.buttonbar.gap'
    | 'calendar.buttonbar.padding'
    | 'calendar.day.borderRadius'
    | 'calendar.day.color'
    | 'calendar.day.disabledOpacity'
    | 'calendar.day.focusColor'
    | 'calendar.day.hoverBackground'
    | 'calendar.day.hoverColor'
    | 'calendar.day.otherMonthColor'
    | 'calendar.day.selectedBackground'
    | 'calendar.day.selectedColor'
    | 'calendar.day.selectedHoverBackground'
    | 'calendar.day.selectedHoverBorder'
    | 'calendar.day.size'
    | 'calendar.day.todayBackground'
    | 'calendar.day.todayColor'
    | 'calendar.day.todayHoverColor'
    | 'calendar.day.todaySelectedHoverBackground'
    | 'calendar.day.todayShadow'
    | 'calendar.dropdown.background'
    | 'calendar.dropdown.color'
    | 'calendar.dropdown.hoverBackground'
    | 'calendar.dropdown.joinedBorderWidth'
    | 'calendar.dropdown.width'
    | 'calendar.grid.cellPadding'
    | 'calendar.grid.compactCellPadding'
    | 'calendar.grid.compactHeaderPadding'
    | 'calendar.grid.headerPadding'
    | 'calendar.header.background'
    | 'calendar.header.borderColor'
    | 'calendar.header.color'
    | 'calendar.header.fontWeight'
    | 'calendar.header.padding'
    | 'calendar.input.background'
    | 'calendar.input.borderColor'
    | 'calendar.input.borderRadius'
    | 'calendar.input.borderWidth'
    | 'calendar.input.color'
    | 'calendar.input.disabledOpacity'
    | 'calendar.input.filledBackground'
    | 'calendar.input.focusBorderColor'
    | 'calendar.input.focusHoverBorderColor'
    | 'calendar.input.focusShadow'
    | 'calendar.input.hoverBorderColor'
    | 'calendar.input.invalidBorderColor'
    | 'calendar.input.invalidFocusShadow'
    | 'calendar.input.invalidOpenFocusBorderColor'
    | 'calendar.input.invalidOpenFocusShadow'
    | 'calendar.input.joinedBorderWidth'
    | 'calendar.input.joinedFocusShadow'
    | 'calendar.input.joinedFrameFocusShadow'
    | 'calendar.input.joinedFrameInvalidFocusShadow'
    | 'calendar.input.joinedFrameInvalidOpenFocusShadow'
    | 'calendar.input.joinedFrameOpenFocusBorderColor'
    | 'calendar.input.joinedFrameOpenFocusHoverBorderColor'
    | 'calendar.input.joinedFrameOpenFocusShadow'
    | 'calendar.input.joinedFrameWidth'
    | 'calendar.input.joinedInvalidFocusBorderColor'
    | 'calendar.input.joinedInvalidFocusShadow'
    | 'calendar.input.joinedInvalidOpenFocusShadow'
    | 'calendar.input.joinedOpenFocusShadow'
    | 'calendar.input.openFocusBorderColor'
    | 'calendar.input.openFocusHoverBorderColor'
    | 'calendar.input.openFocusShadow'
    | 'calendar.input.paddingX'
    | 'calendar.input.paddingY'
    | 'calendar.input.placeholderColor'
    | 'calendar.input.restShadow'
    | 'calendar.input.transitionDuration'
    | 'calendar.mask.background'
    | 'calendar.month.borderRadius'
    | 'calendar.month.color'
    | 'calendar.month.hoverBackground'
    | 'calendar.month.padding'
    | 'calendar.month.selectedBackground'
    | 'calendar.month.selectedColor'
    | 'calendar.navigationButton.activeBackground'
    | 'calendar.navigationButton.activeColor'
    | 'calendar.navigationButton.borderRadius'
    | 'calendar.navigationButton.color'
    | 'calendar.navigationButton.disabledOpacity'
    | 'calendar.navigationButton.focusColor'
    | 'calendar.navigationButton.hoverBackground'
    | 'calendar.navigationButton.hoverColor'
    | 'calendar.navigationButton.overlayActiveBackground'
    | 'calendar.navigationButton.overlayActiveColor'
    | 'calendar.navigationButton.overlayBorderWidth'
    | 'calendar.navigationButton.overlayHoverBorderColor'
    | 'calendar.navigationButton.size'
    | 'calendar.panel.background'
    | 'calendar.panel.borderColor'
    | 'calendar.panel.borderRadius'
    | 'calendar.panel.color'
    | 'calendar.panel.padding'
    | 'calendar.panel.shadow'
    | 'calendar.timePicker.borderColor'
    | 'calendar.timePicker.color'
    | 'calendar.timePicker.fontSize'
    | 'calendar.timePicker.gap'
    | 'calendar.timePicker.padding'
    | 'calendar.year.borderRadius'
    | 'calendar.year.color'
    | 'calendar.year.hoverBackground'
    | 'calendar.year.padding'
    | 'calendar.year.selectedBackground'
    | 'calendar.year.selectedColor'
    | 'card.body.padding'
    | 'card.content.color'
    | 'card.content.paddingY'
    | 'card.footer.color'
    | 'card.footer.paddingTop'
    | 'card.header.background'
    | 'card.header.borderRadius'
    | 'card.header.color'
    | 'card.root.background'
    | 'card.root.borderColor'
    | 'card.root.borderRadius'
    | 'card.root.borderWidth'
    | 'card.root.color'
    | 'card.root.shadow'
    | 'card.subtitle.color'
    | 'card.subtitle.fontSize'
    | 'card.subtitle.fontWeight'
    | 'card.subtitle.marginBottom'
    | 'card.title.color'
    | 'card.title.fontSize'
    | 'card.title.fontWeight'
    | 'card.title.marginBottom'
    | 'carousel.content.gap'
    | 'carousel.content.padding'
    | 'carousel.footer.background'
    | 'carousel.footer.color'
    | 'carousel.footer.padding'
    | 'carousel.header.background'
    | 'carousel.header.color'
    | 'carousel.header.padding'
    | 'carousel.indicator.activeBackground'
    | 'carousel.indicator.activeHoverBackground'
    | 'carousel.indicator.background'
    | 'carousel.indicator.borderRadius'
    | 'carousel.indicator.focusRing.color'
    | 'carousel.indicator.focusRing.offset'
    | 'carousel.indicator.focusRing.style'
    | 'carousel.indicator.focusRing.width'
    | 'carousel.indicator.height'
    | 'carousel.indicator.hoverBackground'
    | 'carousel.indicator.transitionDuration'
    | 'carousel.indicator.width'
    | 'carousel.indicators.gap'
    | 'carousel.indicators.padding'
    | 'carousel.item.padding'
    | 'carousel.navigator.activeBackground'
    | 'carousel.navigator.activeColor'
    | 'carousel.navigator.background'
    | 'carousel.navigator.borderRadius'
    | 'carousel.navigator.color'
    | 'carousel.navigator.disabledOpacity'
    | 'carousel.navigator.focusRing.color'
    | 'carousel.navigator.focusRing.offset'
    | 'carousel.navigator.focusRing.style'
    | 'carousel.navigator.focusRing.width'
    | 'carousel.navigator.hoverBackground'
    | 'carousel.navigator.hoverColor'
    | 'carousel.navigator.iconSize'
    | 'carousel.navigator.size'
    | 'carousel.navigator.transitionDuration'
    | 'carousel.root.color'
    | 'cascadeselect.groupIcon.color'
    | 'cascadeselect.groupIcon.selectedColor'
    | 'cascadeselect.groupIcon.size'
    | 'cascadeselect.label.color'
    | 'cascadeselect.label.paddingX'
    | 'cascadeselect.label.paddingY'
    | 'cascadeselect.label.placeholderColor'
    | 'cascadeselect.option.background'
    | 'cascadeselect.option.borderRadius'
    | 'cascadeselect.option.color'
    | 'cascadeselect.option.disabledOpacity'
    | 'cascadeselect.option.focusBackground'
    | 'cascadeselect.option.focusColor'
    | 'cascadeselect.option.hoverBackground'
    | 'cascadeselect.option.hoverColor'
    | 'cascadeselect.option.paddingX'
    | 'cascadeselect.option.paddingY'
    | 'cascadeselect.option.selectedBackground'
    | 'cascadeselect.option.selectedColor'
    | 'cascadeselect.option.selectedFocusBackground'
    | 'cascadeselect.option.selectedHoverBackground'
    | 'cascadeselect.panel.background'
    | 'cascadeselect.panel.borderColor'
    | 'cascadeselect.panel.borderRadius'
    | 'cascadeselect.panel.borderWidth'
    | 'cascadeselect.panel.color'
    | 'cascadeselect.panel.padding'
    | 'cascadeselect.panel.shadow'
    | 'cascadeselect.root.background'
    | 'cascadeselect.root.borderColor'
    | 'cascadeselect.root.borderRadius'
    | 'cascadeselect.root.borderWidth'
    | 'cascadeselect.root.color'
    | 'cascadeselect.root.disabledOpacity'
    | 'cascadeselect.root.filledBackground'
    | 'cascadeselect.root.filledInvalidFocusShadow'
    | 'cascadeselect.root.filledInvalidKeyboardOutline'
    | 'cascadeselect.root.focusBorderColor'
    | 'cascadeselect.root.focusRing.color'
    | 'cascadeselect.root.focusRing.offset'
    | 'cascadeselect.root.focusRing.style'
    | 'cascadeselect.root.focusRing.width'
    | 'cascadeselect.root.focusShadow'
    | 'cascadeselect.root.hoverBorderColor'
    | 'cascadeselect.root.invalidBorderColor'
    | 'cascadeselect.root.invalidFocusShadow'
    | 'cascadeselect.root.invalidKeyboardOutline'
    | 'cascadeselect.root.transitionDuration'
    | 'cascadeselect.trigger.color'
    | 'cascadeselect.trigger.width'
    | 'chart.renderer.backgroundColor'
    | 'chart.renderer.borderColor'
    | 'chart.renderer.dangerColor'
    | 'chart.renderer.gridColor'
    | 'chart.renderer.helpColor'
    | 'chart.renderer.infoColor'
    | 'chart.renderer.mutedColor'
    | 'chart.renderer.primaryColor'
    | 'chart.renderer.secondaryColor'
    | 'chart.renderer.successColor'
    | 'chart.renderer.textColor'
    | 'chart.renderer.tooltipBackground'
    | 'chart.renderer.tooltipBorderColor'
    | 'chart.renderer.tooltipBorderWidth'
    | 'chart.renderer.tooltipColor'
    | 'chart.renderer.warningColor'
    | 'chart.root.background'
    | 'chart.root.borderRadius'
    | 'chart.root.color'
    | 'chart.root.padding'
    | 'checkbox.icon.size'
    | 'checkbox.root.background'
    | 'checkbox.root.borderColor'
    | 'checkbox.root.borderRadius'
    | 'checkbox.root.checkedBackground'
    | 'checkbox.root.checkedBorderColor'
    | 'checkbox.root.checkedColor'
    | 'checkbox.root.checkedHoverBackground'
    | 'checkbox.root.checkedHoverBorderColor'
    | 'checkbox.root.color'
    | 'checkbox.root.disabledOpacity'
    | 'checkbox.root.filledBackground'
    | 'checkbox.root.focusBorderColor'
    | 'checkbox.root.focusRing.color'
    | 'checkbox.root.focusRing.offset'
    | 'checkbox.root.focusRing.style'
    | 'checkbox.root.focusRing.width'
    | 'checkbox.root.height'
    | 'checkbox.root.hoverBorderColor'
    | 'checkbox.root.invalidBorderColor'
    | 'checkbox.root.invalidCheckedBackground'
    | 'checkbox.root.invalidCheckedColor'
    | 'checkbox.root.invalidCheckedHoverBackground'
    | 'checkbox.root.invalidFocusColor'
    | 'checkbox.root.invalidHoverBorderColor'
    | 'checkbox.root.width'
    | 'chip.icon.color'
    | 'chip.icon.size'
    | 'chip.image.borderRadius'
    | 'chip.image.size'
    | 'chip.label.color'
    | 'chip.label.fontSize'
    | 'chip.label.lineHeight'
    | 'chip.label.marginY'
    | 'chip.removeIcon.activeBackground'
    | 'chip.removeIcon.activeColor'
    | 'chip.removeIcon.background'
    | 'chip.removeIcon.borderRadius'
    | 'chip.removeIcon.color'
    | 'chip.removeIcon.focusRing.color'
    | 'chip.removeIcon.focusRing.offset'
    | 'chip.removeIcon.focusRing.style'
    | 'chip.removeIcon.focusRing.width'
    | 'chip.removeIcon.hoverBackground'
    | 'chip.removeIcon.hoverColor'
    | 'chip.removeIcon.size'
    | 'chip.removeIcon.transitionDuration'
    | 'chip.root.background'
    | 'chip.root.borderRadius'
    | 'chip.root.color'
    | 'chip.root.gap'
    | 'chip.root.paddingX'
    | 'chip.root.paddingY'
    | 'chips.input.background'
    | 'chips.input.color'
    | 'chips.input.placeholderColor'
    | 'chips.multipleContainer.background'
    | 'chips.multipleContainer.borderColor'
    | 'chips.multipleContainer.borderRadius'
    | 'chips.multipleContainer.borderStyle'
    | 'chips.multipleContainer.borderWidth'
    | 'chips.multipleContainer.color'
    | 'chips.multipleContainer.disabledOpacity'
    | 'chips.multipleContainer.filledBackground'
    | 'chips.multipleContainer.focusBorderColor'
    | 'chips.multipleContainer.focusShadow'
    | 'chips.multipleContainer.gap'
    | 'chips.multipleContainer.hoverBorderColor'
    | 'chips.multipleContainer.invalidBorderColor'
    | 'chips.multipleContainer.invalidFocusShadow'
    | 'chips.multipleContainer.minHeight'
    | 'chips.multipleContainer.paddingX'
    | 'chips.multipleContainer.paddingY'
    | 'chips.multipleContainer.placeholderColor'
    | 'chips.multipleContainer.placeholderOpacity'
    | 'chips.multipleContainer.transitionDuration'
    | 'chips.root.disabledOpacity'
    | 'chips.root.invalidBorderColor'
    | 'chips.token.background'
    | 'chips.token.borderRadius'
    | 'chips.token.color'
    | 'chips.token.focusBackground'
    | 'chips.token.focusShadow'
    | 'chips.token.gap'
    | 'chips.token.hoverBackground'
    | 'chips.token.paddingX'
    | 'chips.token.paddingY'
    | 'chips.tokenIcon.color'
    | 'chips.tokenIcon.focusShadow'
    | 'chips.tokenIcon.hoverColor'
    | 'colorSchemeValue'
    | 'colorpicker.alpha.checkerDark'
    | 'colorpicker.alpha.checkerLight'
    | 'colorpicker.alpha.checkerSize'
    | 'colorpicker.alpha.color'
    | 'colorpicker.alpha.gap'
    | 'colorpicker.alpha.sliderHeight'
    | 'colorpicker.alpha.swatchSize'
    | 'colorpicker.alpha.thumbBorderColor'
    | 'colorpicker.alpha.thumbColor'
    | 'colorpicker.alpha.thumbShadow'
    | 'colorpicker.alpha.thumbSize'
    | 'colorpicker.alpha.trackHeight'
    | 'colorpicker.alpha.trackRadius'
    | 'colorpicker.alpha.trackShadow'
    | 'colorpicker.content.gap'
    | 'colorpicker.handle.borderColor'
    | 'colorpicker.handle.shadow'
    | 'colorpicker.hue.height'
    | 'colorpicker.hue.width'
    | 'colorpicker.panel.background'
    | 'colorpicker.panel.borderColor'
    | 'colorpicker.panel.borderRadius'
    | 'colorpicker.panel.color'
    | 'colorpicker.panel.padding'
    | 'colorpicker.panel.shadow'
    | 'colorpicker.preview.borderColor'
    | 'colorpicker.preview.borderRadius'
    | 'colorpicker.preview.focusBorderColor'
    | 'colorpicker.preview.height'
    | 'colorpicker.preview.hoverBorderColor'
    | 'colorpicker.preview.width'
    | 'colorpicker.root.disabledOpacity'
    | 'colorpicker.selector.height'
    | 'colorpicker.selector.width'
    | 'confirmdialog.closeButton.activeBackground'
    | 'confirmdialog.closeButton.activeColor'
    | 'confirmdialog.closeButton.background'
    | 'confirmdialog.closeButton.borderRadius'
    | 'confirmdialog.closeButton.color'
    | 'confirmdialog.closeButton.disabledOpacity'
    | 'confirmdialog.closeButton.focusRing.color'
    | 'confirmdialog.closeButton.focusRing.offset'
    | 'confirmdialog.closeButton.focusRing.style'
    | 'confirmdialog.closeButton.focusRing.width'
    | 'confirmdialog.closeButton.hoverBackground'
    | 'confirmdialog.closeButton.hoverColor'
    | 'confirmdialog.closeButton.size'
    | 'confirmdialog.closeButton.transitionDuration'
    | 'confirmdialog.closeIcon.color'
    | 'confirmdialog.closeIcon.size'
    | 'confirmdialog.content.background'
    | 'confirmdialog.content.color'
    | 'confirmdialog.content.padding'
    | 'confirmdialog.footer.background'
    | 'confirmdialog.footer.buttonGap'
    | 'confirmdialog.footer.color'
    | 'confirmdialog.footer.padding'
    | 'confirmdialog.header.background'
    | 'confirmdialog.header.color'
    | 'confirmdialog.header.gap'
    | 'confirmdialog.header.padding'
    | 'confirmdialog.icon.color'
    | 'confirmdialog.icon.size'
    | 'confirmdialog.mask.background'
    | 'confirmdialog.mask.color'
    | 'confirmdialog.mask.transitionDuration'
    | 'confirmdialog.message.color'
    | 'confirmdialog.message.margin'
    | 'confirmdialog.root.background'
    | 'confirmdialog.root.borderColor'
    | 'confirmdialog.root.borderRadius'
    | 'confirmdialog.root.borderStyle'
    | 'confirmdialog.root.borderWidth'
    | 'confirmdialog.root.color'
    | 'confirmdialog.root.shadow'
    | 'confirmdialog.title.color'
    | 'confirmdialog.title.fontSize'
    | 'confirmdialog.title.fontWeight'
    | 'confirmpopup.arrow.borderColor'
    | 'confirmpopup.arrow.color'
    | 'confirmpopup.arrow.gap'
    | 'confirmpopup.arrow.inset'
    | 'confirmpopup.arrow.outerSize'
    | 'confirmpopup.arrow.size'
    | 'confirmpopup.content.background'
    | 'confirmpopup.content.color'
    | 'confirmpopup.content.gap'
    | 'confirmpopup.content.padding'
    | 'confirmpopup.footer.background'
    | 'confirmpopup.footer.buttonGap'
    | 'confirmpopup.footer.color'
    | 'confirmpopup.footer.padding'
    | 'confirmpopup.icon.color'
    | 'confirmpopup.icon.size'
    | 'confirmpopup.message.color'
    | 'confirmpopup.root.background'
    | 'confirmpopup.root.borderColor'
    | 'confirmpopup.root.borderRadius'
    | 'confirmpopup.root.color'
    | 'confirmpopup.root.shadow'
    | 'contextmenu.icon.activeColor'
    | 'contextmenu.icon.color'
    | 'contextmenu.icon.focusColor'
    | 'contextmenu.icon.hoverColor'
    | 'contextmenu.icon.size'
    | 'contextmenu.item.activeBackground'
    | 'contextmenu.item.activeColor'
    | 'contextmenu.item.background'
    | 'contextmenu.item.borderRadius'
    | 'contextmenu.item.color'
    | 'contextmenu.item.disabledOpacity'
    | 'contextmenu.item.expandedColor'
    | 'contextmenu.item.focusBackground'
    | 'contextmenu.item.focusColor'
    | 'contextmenu.item.focusRing.color'
    | 'contextmenu.item.focusRing.offset'
    | 'contextmenu.item.focusRing.style'
    | 'contextmenu.item.focusRing.width'
    | 'contextmenu.item.gap'
    | 'contextmenu.item.hoverBackground'
    | 'contextmenu.item.hoverColor'
    | 'contextmenu.item.padding'
    | 'contextmenu.item.stockActiveColor'
    | 'contextmenu.item.transitionDuration'
    | 'contextmenu.label.color'
    | 'contextmenu.root.background'
    | 'contextmenu.root.borderColor'
    | 'contextmenu.root.borderRadius'
    | 'contextmenu.root.color'
    | 'contextmenu.root.padding'
    | 'contextmenu.root.shadow'
    | 'contextmenu.separator.borderColor'
    | 'contextmenu.separator.margin'
    | 'contextmenu.submenu.background'
    | 'contextmenu.submenu.borderColor'
    | 'contextmenu.submenu.borderRadius'
    | 'contextmenu.submenu.color'
    | 'contextmenu.submenu.padding'
    | 'contextmenu.submenu.shadow'
    | 'contextmenu.submenuIcon.activeColor'
    | 'contextmenu.submenuIcon.color'
    | 'contextmenu.submenuIcon.focusColor'
    | 'contextmenu.submenuIcon.hoverColor'
    | 'contextmenu.submenuIcon.size'
    | 'datascroller.content.background'
    | 'datascroller.content.color'
    | 'datascroller.content.paddingX'
    | 'datascroller.content.paddingY'
    | 'datascroller.emptyMessage.color'
    | 'datascroller.emptyMessage.paddingX'
    | 'datascroller.emptyMessage.paddingY'
    | 'datascroller.footer.background'
    | 'datascroller.footer.borderColor'
    | 'datascroller.footer.color'
    | 'datascroller.footer.fontWeight'
    | 'datascroller.footer.paddingX'
    | 'datascroller.footer.paddingY'
    | 'datascroller.header.background'
    | 'datascroller.header.borderColor'
    | 'datascroller.header.color'
    | 'datascroller.header.fontWeight'
    | 'datascroller.header.paddingX'
    | 'datascroller.header.paddingY'
    | 'datascroller.item.borderColor'
    | 'datascroller.item.color'
    | 'datascroller.item.paddingX'
    | 'datascroller.item.paddingY'
    | 'datascroller.list.gap'
    | 'datascroller.root.background'
    | 'datascroller.root.borderColor'
    | 'datascroller.root.borderRadius'
    | 'datascroller.root.borderWidth'
    | 'datascroller.root.color'
    | 'datatable.cell.borderColor'
    | 'datatable.cell.borderWidth'
    | 'datatable.cell.editingBackground'
    | 'datatable.cell.focusRing.color'
    | 'datatable.cell.focusRing.offset'
    | 'datatable.cell.focusRing.style'
    | 'datatable.cell.focusRing.width'
    | 'datatable.cell.hoverBackground'
    | 'datatable.cell.hoverColor'
    | 'datatable.cell.paddingX'
    | 'datatable.cell.paddingY'
    | 'datatable.cell.selectedBackground'
    | 'datatable.cell.selectedColor'
    | 'datatable.checkbox.background'
    | 'datatable.checkbox.borderColor'
    | 'datatable.checkbox.borderRadius'
    | 'datatable.checkbox.checkedBackground'
    | 'datatable.checkbox.checkedBorderColor'
    | 'datatable.checkbox.checkedColor'
    | 'datatable.checkbox.checkedHoverBackground'
    | 'datatable.checkbox.checkedHoverBorderColor'
    | 'datatable.checkbox.color'
    | 'datatable.checkbox.disabledOpacity'
    | 'datatable.checkbox.focusRing.color'
    | 'datatable.checkbox.focusRing.offset'
    | 'datatable.checkbox.focusRing.style'
    | 'datatable.checkbox.focusRing.width'
    | 'datatable.checkbox.hoverBorderColor'
    | 'datatable.checkbox.iconSize'
    | 'datatable.checkbox.size'
    | 'datatable.columnHeader.background'
    | 'datatable.columnHeader.borderColor'
    | 'datatable.columnHeader.color'
    | 'datatable.columnHeader.disabledOpacity'
    | 'datatable.columnHeader.focusRing.color'
    | 'datatable.columnHeader.focusRing.offset'
    | 'datatable.columnHeader.focusRing.style'
    | 'datatable.columnHeader.focusRing.width'
    | 'datatable.columnHeader.fontWeight'
    | 'datatable.columnHeader.gap'
    | 'datatable.columnHeader.hoverBackground'
    | 'datatable.columnHeader.hoverColor'
    | 'datatable.columnHeader.paddingX'
    | 'datatable.columnHeader.paddingY'
    | 'datatable.columnHeader.selectedBackground'
    | 'datatable.columnHeader.selectedColor'
    | 'datatable.columnHeader.selectedHoverBackground'
    | 'datatable.columnResize.color'
    | 'datatable.dragSelection.background'
    | 'datatable.dragSelection.borderColor'
    | 'datatable.emptyMessage.color'
    | 'datatable.emptyMessage.paddingX'
    | 'datatable.emptyMessage.paddingY'
    | 'datatable.filter.background'
    | 'datatable.filter.borderColor'
    | 'datatable.filter.borderRadius'
    | 'datatable.filter.color'
    | 'datatable.filter.disabledOpacity'
    | 'datatable.filter.focusBorderColor'
    | 'datatable.filter.focusRing.color'
    | 'datatable.filter.focusRing.offset'
    | 'datatable.filter.focusRing.style'
    | 'datatable.filter.focusRing.width'
    | 'datatable.filter.hoverBorderColor'
    | 'datatable.filter.paddingX'
    | 'datatable.filter.paddingY'
    | 'datatable.filter.placeholderColor'
    | 'datatable.filterButton.activeBackground'
    | 'datatable.filterButton.activeColor'
    | 'datatable.filterButton.background'
    | 'datatable.filterButton.borderRadius'
    | 'datatable.filterButton.color'
    | 'datatable.filterButton.focusRing.color'
    | 'datatable.filterButton.focusRing.offset'
    | 'datatable.filterButton.focusRing.style'
    | 'datatable.filterButton.focusRing.width'
    | 'datatable.filterButton.hoverBackground'
    | 'datatable.filterButton.hoverColor'
    | 'datatable.filterButton.iconSize'
    | 'datatable.filterButton.size'
    | 'datatable.filterOption.background'
    | 'datatable.filterOption.borderRadius'
    | 'datatable.filterOption.color'
    | 'datatable.filterOption.focusBackground'
    | 'datatable.filterOption.focusColor'
    | 'datatable.filterOption.focusRing.color'
    | 'datatable.filterOption.focusRing.offset'
    | 'datatable.filterOption.focusRing.style'
    | 'datatable.filterOption.focusRing.width'
    | 'datatable.filterOption.hoverBackground'
    | 'datatable.filterOption.hoverColor'
    | 'datatable.filterOption.paddingX'
    | 'datatable.filterOption.paddingY'
    | 'datatable.filterOption.selectedBackground'
    | 'datatable.filterOption.selectedColor'
    | 'datatable.filterOption.selectedFocusBackground'
    | 'datatable.filterOption.selectedHoverBackground'
    | 'datatable.filterPanel.background'
    | 'datatable.filterPanel.borderColor'
    | 'datatable.filterPanel.borderRadius'
    | 'datatable.filterPanel.color'
    | 'datatable.filterPanel.gap'
    | 'datatable.filterPanel.padding'
    | 'datatable.filterPanel.shadow'
    | 'datatable.filterSeparator.color'
    | 'datatable.footer.background'
    | 'datatable.footer.borderColor'
    | 'datatable.footer.color'
    | 'datatable.footer.fontWeight'
    | 'datatable.footer.paddingX'
    | 'datatable.footer.paddingY'
    | 'datatable.header.background'
    | 'datatable.header.borderColor'
    | 'datatable.header.color'
    | 'datatable.header.fontWeight'
    | 'datatable.header.paddingX'
    | 'datatable.header.paddingY'
    | 'datatable.loading.background'
    | 'datatable.loading.color'
    | 'datatable.loading.iconSize'
    | 'datatable.radiobutton.background'
    | 'datatable.radiobutton.borderColor'
    | 'datatable.radiobutton.borderRadius'
    | 'datatable.radiobutton.checkedBackground'
    | 'datatable.radiobutton.checkedBorderColor'
    | 'datatable.radiobutton.checkedColor'
    | 'datatable.radiobutton.checkedHoverBackground'
    | 'datatable.radiobutton.checkedHoverBorderColor'
    | 'datatable.radiobutton.color'
    | 'datatable.radiobutton.disabledOpacity'
    | 'datatable.radiobutton.focusRing.color'
    | 'datatable.radiobutton.focusRing.offset'
    | 'datatable.radiobutton.focusRing.style'
    | 'datatable.radiobutton.focusRing.width'
    | 'datatable.radiobutton.hoverBorderColor'
    | 'datatable.radiobutton.iconSize'
    | 'datatable.radiobutton.size'
    | 'datatable.reorderIndicator.color'
    | 'datatable.reorderIndicator.rowColor'
    | 'datatable.root.background'
    | 'datatable.root.borderColor'
    | 'datatable.root.borderRadius'
    | 'datatable.root.borderWidth'
    | 'datatable.root.color'
    | 'datatable.row.background'
    | 'datatable.row.borderColor'
    | 'datatable.row.color'
    | 'datatable.row.focusBackground'
    | 'datatable.row.focusRing.color'
    | 'datatable.row.focusRing.offset'
    | 'datatable.row.focusRing.style'
    | 'datatable.row.focusRing.width'
    | 'datatable.row.hoverBackground'
    | 'datatable.row.hoverColor'
    | 'datatable.row.selectedBackground'
    | 'datatable.row.selectedColor'
    | 'datatable.row.selectedFocusBackground'
    | 'datatable.row.selectedHoverBackground'
    | 'datatable.row.stripedBackground'
    | 'datatable.rowEditor.background'
    | 'datatable.rowEditor.borderRadius'
    | 'datatable.rowEditor.color'
    | 'datatable.rowEditor.focusRing.color'
    | 'datatable.rowEditor.focusRing.offset'
    | 'datatable.rowEditor.focusRing.style'
    | 'datatable.rowEditor.focusRing.width'
    | 'datatable.rowEditor.hoverBackground'
    | 'datatable.rowEditor.hoverColor'
    | 'datatable.rowEditor.size'
    | 'datatable.rowExpansion.background'
    | 'datatable.rowExpansion.color'
    | 'datatable.rowExpansion.paddingX'
    | 'datatable.rowExpansion.paddingY'
    | 'datatable.rowGroup.background'
    | 'datatable.rowGroup.borderColor'
    | 'datatable.rowGroup.color'
    | 'datatable.rowGroup.fontWeight'
    | 'datatable.rowGroup.paddingX'
    | 'datatable.rowGroup.paddingY'
    | 'datatable.rowReorderIcon.color'
    | 'datatable.size.large.paddingX'
    | 'datatable.size.large.paddingY'
    | 'datatable.size.small.paddingX'
    | 'datatable.size.small.paddingY'
    | 'datatable.sortBadge.background'
    | 'datatable.sortBadge.borderRadius'
    | 'datatable.sortBadge.color'
    | 'datatable.sortBadge.size'
    | 'datatable.sortIcon.color'
    | 'datatable.sortIcon.selectedColor'
    | 'datatable.sortIcon.size'
    | 'datatable.toggler.background'
    | 'datatable.toggler.borderRadius'
    | 'datatable.toggler.color'
    | 'datatable.toggler.focusRing.color'
    | 'datatable.toggler.focusRing.offset'
    | 'datatable.toggler.focusRing.style'
    | 'datatable.toggler.focusRing.width'
    | 'datatable.toggler.hoverBackground'
    | 'datatable.toggler.hoverColor'
    | 'datatable.toggler.size'
    | 'dataview.content.background'
    | 'dataview.content.color'
    | 'dataview.content.paddingX'
    | 'dataview.content.paddingY'
    | 'dataview.emptyMessage.color'
    | 'dataview.emptyMessage.paddingX'
    | 'dataview.emptyMessage.paddingY'
    | 'dataview.footer.background'
    | 'dataview.footer.borderColor'
    | 'dataview.footer.color'
    | 'dataview.footer.fontWeight'
    | 'dataview.footer.paddingX'
    | 'dataview.footer.paddingY'
    | 'dataview.header.background'
    | 'dataview.header.borderColor'
    | 'dataview.header.color'
    | 'dataview.header.fontWeight'
    | 'dataview.header.paddingX'
    | 'dataview.header.paddingY'
    | 'dataview.layoutButton.activeBackground'
    | 'dataview.layoutButton.activeBorderColor'
    | 'dataview.layoutButton.background'
    | 'dataview.layoutButton.borderColor'
    | 'dataview.layoutButton.borderRadius'
    | 'dataview.layoutButton.color'
    | 'dataview.layoutButton.disabledOpacity'
    | 'dataview.layoutButton.focusRing.color'
    | 'dataview.layoutButton.focusRing.offset'
    | 'dataview.layoutButton.focusRing.style'
    | 'dataview.layoutButton.focusRing.width'
    | 'dataview.layoutButton.hoverBackground'
    | 'dataview.layoutButton.hoverBorderColor'
    | 'dataview.layoutButton.padding'
    | 'dataview.layoutButton.selectedBackground'
    | 'dataview.layoutButton.selectedBorderColor'
    | 'dataview.layoutButton.selectedColor'
    | 'dataview.layoutButton.selectedHoverBackground'
    | 'dataview.layoutButton.selectedHoverBorderColor'
    | 'dataview.layoutButton.size'
    | 'dataview.loading.background'
    | 'dataview.loading.color'
    | 'dataview.loading.iconSize'
    | 'dataview.root.background'
    | 'dataview.root.borderColor'
    | 'dataview.root.borderRadius'
    | 'dataview.root.borderWidth'
    | 'dataview.root.color'
    | 'dialog.closeButton.activeBackground'
    | 'dialog.closeButton.activeColor'
    | 'dialog.closeButton.background'
    | 'dialog.closeButton.borderRadius'
    | 'dialog.closeButton.color'
    | 'dialog.closeButton.disabledOpacity'
    | 'dialog.closeButton.focusRing.color'
    | 'dialog.closeButton.focusRing.offset'
    | 'dialog.closeButton.focusRing.style'
    | 'dialog.closeButton.focusRing.width'
    | 'dialog.closeButton.hoverBackground'
    | 'dialog.closeButton.hoverColor'
    | 'dialog.closeButton.size'
    | 'dialog.closeButton.transitionDuration'
    | 'dialog.closeIcon.color'
    | 'dialog.closeIcon.size'
    | 'dialog.content.background'
    | 'dialog.content.color'
    | 'dialog.content.padding'
    | 'dialog.footer.background'
    | 'dialog.footer.buttonGap'
    | 'dialog.footer.color'
    | 'dialog.footer.padding'
    | 'dialog.header.background'
    | 'dialog.header.color'
    | 'dialog.header.gap'
    | 'dialog.header.padding'
    | 'dialog.mask.background'
    | 'dialog.mask.color'
    | 'dialog.mask.transitionDuration'
    | 'dialog.root.background'
    | 'dialog.root.borderColor'
    | 'dialog.root.borderRadius'
    | 'dialog.root.borderStyle'
    | 'dialog.root.borderWidth'
    | 'dialog.root.color'
    | 'dialog.root.shadow'
    | 'dialog.title.color'
    | 'dialog.title.fontSize'
    | 'dialog.title.fontWeight'
    | 'disabledOpacity'
    | 'divider.content.background'
    | 'divider.content.color'
    | 'divider.content.horizontalPadding'
    | 'divider.content.verticalPadding'
    | 'divider.root.borderColor'
    | 'divider.root.borderWidth'
    | 'divider.root.horizontalMargin'
    | 'divider.root.verticalMargin'
    | 'dock.container.background'
    | 'dock.container.borderColor'
    | 'dock.container.borderRadius'
    | 'dock.container.color'
    | 'dock.container.padding'
    | 'dock.container.shadow'
    | 'dock.footer.background'
    | 'dock.footer.color'
    | 'dock.footer.padding'
    | 'dock.header.background'
    | 'dock.header.color'
    | 'dock.header.padding'
    | 'dock.icon.activeColor'
    | 'dock.icon.color'
    | 'dock.icon.focusColor'
    | 'dock.icon.hoverColor'
    | 'dock.icon.size'
    | 'dock.item.activeBackground'
    | 'dock.item.activeColor'
    | 'dock.item.background'
    | 'dock.item.borderRadius'
    | 'dock.item.color'
    | 'dock.item.disabledOpacity'
    | 'dock.item.focusBackground'
    | 'dock.item.focusColor'
    | 'dock.item.focusRing.color'
    | 'dock.item.focusRing.offset'
    | 'dock.item.focusRing.style'
    | 'dock.item.focusRing.width'
    | 'dock.item.gap'
    | 'dock.item.hoverBackground'
    | 'dock.item.hoverColor'
    | 'dock.item.padding'
    | 'dock.item.size'
    | 'dock.item.transitionDuration'
    | 'dock.menu.gap'
    | 'dock.root.color'
    | 'dropdown.header.borderColor'
    | 'dropdown.header.borderWidth'
    | 'dropdown.header.filterIconOffset'
    | 'dropdown.header.filterMarginInlineEnd'
    | 'dropdown.header.filterPadding'
    | 'dropdown.header.padding'
    | 'dropdown.label.clearPadding'
    | 'dropdown.label.color'
    | 'dropdown.label.paddingX'
    | 'dropdown.label.paddingY'
    | 'dropdown.label.placeholderColor'
    | 'dropdown.option.checkIconGap'
    | 'dropdown.option.color'
    | 'dropdown.option.disabledOpacity'
    | 'dropdown.option.focusBackground'
    | 'dropdown.option.padding'
    | 'dropdown.option.selectedBackground'
    | 'dropdown.option.selectedColor'
    | 'dropdown.option.selectedFocusBackground'
    | 'dropdown.option.selectedFocusColor'
    | 'dropdown.optionGroup.background'
    | 'dropdown.optionGroup.color'
    | 'dropdown.optionGroup.fontWeight'
    | 'dropdown.optionGroup.padding'
    | 'dropdown.panel.background'
    | 'dropdown.panel.borderColor'
    | 'dropdown.panel.borderRadius'
    | 'dropdown.panel.borderWidth'
    | 'dropdown.panel.color'
    | 'dropdown.panel.listPadding'
    | 'dropdown.panel.shadow'
    | 'dropdown.root.background'
    | 'dropdown.root.borderColor'
    | 'dropdown.root.borderRadius'
    | 'dropdown.root.borderWidth'
    | 'dropdown.root.color'
    | 'dropdown.root.disabledOpacity'
    | 'dropdown.root.filledBackground'
    | 'dropdown.root.filledInvalidFocusShadow'
    | 'dropdown.root.filledInvalidKeyboardOutline'
    | 'dropdown.root.focusBorderColor'
    | 'dropdown.root.focusShadow'
    | 'dropdown.root.hoverBorderColor'
    | 'dropdown.root.invalidBorderColor'
    | 'dropdown.root.invalidFocusShadow'
    | 'dropdown.root.invalidKeyboardOutline'
    | 'dropdown.trigger.color'
    | 'dropdown.trigger.width'
    | 'editor.content.background'
    | 'editor.content.color'
    | 'editor.content.fontFamily'
    | 'editor.content.fontSize'
    | 'editor.content.padding'
    | 'editor.content.placeholderColor'
    | 'editor.picker.background'
    | 'editor.picker.borderColor'
    | 'editor.picker.borderRadius'
    | 'editor.picker.color'
    | 'editor.picker.hoverBackground'
    | 'editor.picker.hoverColor'
    | 'editor.picker.selectedBackground'
    | 'editor.picker.selectedColor'
    | 'editor.picker.shadow'
    | 'editor.root.borderColor'
    | 'editor.root.borderRadius'
    | 'editor.root.disabledOpacity'
    | 'editor.root.focusBorderColor'
    | 'editor.root.invalidBorderColor'
    | 'editor.tool.activeColor'
    | 'editor.tool.color'
    | 'editor.tool.hoverBackground'
    | 'editor.tool.hoverColor'
    | 'editor.toolbar.background'
    | 'editor.toolbar.borderColor'
    | 'editor.toolbar.color'
    | 'editor.toolbar.padding'
    | 'editor.tooltip.background'
    | 'editor.tooltip.borderColor'
    | 'editor.tooltip.borderRadius'
    | 'editor.tooltip.color'
    | 'emerald.100'
    | 'emerald.200'
    | 'emerald.300'
    | 'emerald.400'
    | 'emerald.50'
    | 'emerald.500'
    | 'emerald.600'
    | 'emerald.700'
    | 'emerald.800'
    | 'emerald.900'
    | 'emerald.950'
    | 'fieldset.content.color'
    | 'fieldset.content.padding'
    | 'fieldset.icon.color'
    | 'fieldset.icon.expandedColor'
    | 'fieldset.legend.background'
    | 'fieldset.legend.borderColor'
    | 'fieldset.legend.borderRadius'
    | 'fieldset.legend.color'
    | 'fieldset.legend.expandedBackground'
    | 'fieldset.legend.expandedColor'
    | 'fieldset.legend.focusShadow'
    | 'fieldset.legend.fontWeight'
    | 'fieldset.legend.gap'
    | 'fieldset.legend.hoverBackground'
    | 'fieldset.legend.hoverColor'
    | 'fieldset.legend.padding'
    | 'fieldset.root.background'
    | 'fieldset.root.borderColor'
    | 'fieldset.root.borderRadius'
    | 'fieldset.root.borderWidth'
    | 'fieldset.root.color'
    | 'fieldset.root.padding'
    | 'fieldset.root.transitionDuration'
    | 'fileupload.button.background'
    | 'fileupload.button.borderRadius'
    | 'fileupload.button.color'
    | 'fileupload.button.focusColor'
    | 'fileupload.button.hoverBackground'
    | 'fileupload.button.padding'
    | 'fileupload.buttonbar.background'
    | 'fileupload.buttonbar.borderColor'
    | 'fileupload.buttonbar.color'
    | 'fileupload.buttonbar.gap'
    | 'fileupload.buttonbar.padding'
    | 'fileupload.content.background'
    | 'fileupload.content.borderColor'
    | 'fileupload.content.color'
    | 'fileupload.content.highlightBackground'
    | 'fileupload.content.highlightBorderColor'
    | 'fileupload.content.padding'
    | 'fileupload.file.borderColor'
    | 'fileupload.file.color'
    | 'fileupload.file.gap'
    | 'fileupload.file.padding'
    | 'fileupload.root.borderRadius'
    | 'fileupload.root.disabledOpacity'
    | 'floatlabel.label.activeColor'
    | 'floatlabel.label.activeFontSize'
    | 'floatlabel.label.activeTextareaColor'
    | 'floatlabel.label.activeTop'
    | 'floatlabel.label.color'
    | 'floatlabel.label.invalidColor'
    | 'floatlabel.label.invalidFocusColor'
    | 'floatlabel.label.offsetX'
    | 'floatlabel.label.transitionDuration'
    | 'focusRing.color'
    | 'focusRing.offset'
    | 'focusRing.shadow'
    | 'focusRing.style'
    | 'focusRing.width'
    | 'formField.background'
    | 'formField.borderColor'
    | 'formField.borderRadius'
    | 'formField.borderStyle'
    | 'formField.borderWidth'
    | 'formField.color'
    | 'formField.filledBackground'
    | 'formField.focusBorderColor'
    | 'formField.hoverBorderColor'
    | 'formField.paddingX'
    | 'formField.paddingY'
    | 'formField.placeholderColor'
    | 'formField.placeholderOpacity'
    | 'formField.transitionDuration'
    | 'galleria.caption.background'
    | 'galleria.caption.color'
    | 'galleria.caption.padding'
    | 'galleria.closeButton.activeBackground'
    | 'galleria.closeButton.activeColor'
    | 'galleria.closeButton.background'
    | 'galleria.closeButton.borderRadius'
    | 'galleria.closeButton.color'
    | 'galleria.closeButton.disabledOpacity'
    | 'galleria.closeButton.focusRing.color'
    | 'galleria.closeButton.focusRing.offset'
    | 'galleria.closeButton.focusRing.style'
    | 'galleria.closeButton.focusRing.width'
    | 'galleria.closeButton.hoverBackground'
    | 'galleria.closeButton.hoverColor'
    | 'galleria.closeButton.iconSize'
    | 'galleria.closeButton.size'
    | 'galleria.closeButton.transitionDuration'
    | 'galleria.footer.background'
    | 'galleria.footer.color'
    | 'galleria.footer.padding'
    | 'galleria.header.background'
    | 'galleria.header.color'
    | 'galleria.header.padding'
    | 'galleria.indicator.activeBackground'
    | 'galleria.indicator.activeHoverBackground'
    | 'galleria.indicator.background'
    | 'galleria.indicator.borderRadius'
    | 'galleria.indicator.focusRing.color'
    | 'galleria.indicator.focusRing.offset'
    | 'galleria.indicator.focusRing.style'
    | 'galleria.indicator.focusRing.width'
    | 'galleria.indicator.height'
    | 'galleria.indicator.hoverBackground'
    | 'galleria.indicator.transitionDuration'
    | 'galleria.indicator.width'
    | 'galleria.indicators.background'
    | 'galleria.indicators.gap'
    | 'galleria.indicators.onItemBackground'
    | 'galleria.indicators.padding'
    | 'galleria.itemNavigator.activeBackground'
    | 'galleria.itemNavigator.activeColor'
    | 'galleria.itemNavigator.background'
    | 'galleria.itemNavigator.borderRadius'
    | 'galleria.itemNavigator.color'
    | 'galleria.itemNavigator.disabledOpacity'
    | 'galleria.itemNavigator.focusRing.color'
    | 'galleria.itemNavigator.focusRing.offset'
    | 'galleria.itemNavigator.focusRing.style'
    | 'galleria.itemNavigator.focusRing.width'
    | 'galleria.itemNavigator.hoverBackground'
    | 'galleria.itemNavigator.hoverColor'
    | 'galleria.itemNavigator.iconSize'
    | 'galleria.itemNavigator.size'
    | 'galleria.itemNavigator.transitionDuration'
    | 'galleria.mask.background'
    | 'galleria.mask.color'
    | 'galleria.mask.transitionDuration'
    | 'galleria.root.background'
    | 'galleria.root.borderColor'
    | 'galleria.root.borderRadius'
    | 'galleria.root.color'
    | 'galleria.thumbnail.borderRadius'
    | 'galleria.thumbnail.focusRing.color'
    | 'galleria.thumbnail.focusRing.offset'
    | 'galleria.thumbnail.focusRing.style'
    | 'galleria.thumbnail.focusRing.width'
    | 'galleria.thumbnail.hoverOpacity'
    | 'galleria.thumbnail.opacity'
    | 'galleria.thumbnail.selectedOpacity'
    | 'galleria.thumbnail.transitionDuration'
    | 'galleria.thumbnailContainer.background'
    | 'galleria.thumbnailContainer.color'
    | 'galleria.thumbnailContainer.gap'
    | 'galleria.thumbnailContainer.padding'
    | 'galleria.thumbnailNavigator.activeBackground'
    | 'galleria.thumbnailNavigator.activeColor'
    | 'galleria.thumbnailNavigator.background'
    | 'galleria.thumbnailNavigator.borderRadius'
    | 'galleria.thumbnailNavigator.color'
    | 'galleria.thumbnailNavigator.disabledOpacity'
    | 'galleria.thumbnailNavigator.focusRing.color'
    | 'galleria.thumbnailNavigator.focusRing.offset'
    | 'galleria.thumbnailNavigator.focusRing.style'
    | 'galleria.thumbnailNavigator.focusRing.width'
    | 'galleria.thumbnailNavigator.hoverBackground'
    | 'galleria.thumbnailNavigator.hoverColor'
    | 'galleria.thumbnailNavigator.iconSize'
    | 'galleria.thumbnailNavigator.size'
    | 'galleria.thumbnailNavigator.transitionDuration'
    | 'green.500'
    | 'green.600'
    | 'green.700'
    | 'green.800'
    | 'green.950'
    | 'iconfield.root.iconOffset'
    | 'iconfield.root.inputPadding'
    | 'image.action.activeBackground'
    | 'image.action.activeColor'
    | 'image.action.background'
    | 'image.action.borderRadius'
    | 'image.action.color'
    | 'image.action.disabledOpacity'
    | 'image.action.focusRing.color'
    | 'image.action.focusRing.offset'
    | 'image.action.focusRing.style'
    | 'image.action.focusRing.width'
    | 'image.action.hoverBackground'
    | 'image.action.hoverColor'
    | 'image.action.iconSize'
    | 'image.action.size'
    | 'image.action.transitionDuration'
    | 'image.indicator.background'
    | 'image.indicator.color'
    | 'image.indicator.focusRing.color'
    | 'image.indicator.focusRing.offset'
    | 'image.indicator.focusRing.style'
    | 'image.indicator.focusRing.width'
    | 'image.indicator.iconSize'
    | 'image.indicator.transitionDuration'
    | 'image.mask.background'
    | 'image.mask.color'
    | 'image.mask.transitionDuration'
    | 'image.preview.borderRadius'
    | 'image.root.borderRadius'
    | 'image.toolbar.background'
    | 'image.toolbar.gap'
    | 'image.toolbar.padding'
    | 'inplace.closeButton.activeBackground'
    | 'inplace.closeButton.activeColor'
    | 'inplace.closeButton.background'
    | 'inplace.closeButton.borderRadius'
    | 'inplace.closeButton.color'
    | 'inplace.closeButton.disabledOpacity'
    | 'inplace.closeButton.focusRing.color'
    | 'inplace.closeButton.focusRing.offset'
    | 'inplace.closeButton.focusRing.style'
    | 'inplace.closeButton.focusRing.width'
    | 'inplace.closeButton.hoverBackground'
    | 'inplace.closeButton.hoverColor'
    | 'inplace.closeButton.iconSize'
    | 'inplace.closeButton.size'
    | 'inplace.closeButton.transitionDuration'
    | 'inplace.closeButtonMargin'
    | 'inplace.content.background'
    | 'inplace.content.color'
    | 'inplace.content.padding'
    | 'inplace.display.activeBackground'
    | 'inplace.display.activeColor'
    | 'inplace.display.background'
    | 'inplace.display.borderRadius'
    | 'inplace.display.color'
    | 'inplace.display.disabledOpacity'
    | 'inplace.display.focusRing.color'
    | 'inplace.display.focusRing.offset'
    | 'inplace.display.focusRing.style'
    | 'inplace.display.focusRing.width'
    | 'inplace.display.hoverBackground'
    | 'inplace.display.hoverColor'
    | 'inplace.display.padding'
    | 'inplace.display.transitionDuration'
    | 'inplace.root.color'
    | 'inputgroup.addon.background'
    | 'inputgroup.addon.borderColor'
    | 'inputgroup.addon.color'
    | 'inputgroup.addon.minWidth'
    | 'inputgroup.addon.paddingX'
    | 'inputgroup.addon.paddingY'
    | 'inputicon.root.color'
    | 'inputicon.root.size'
    | 'inputmask.root.background'
    | 'inputmask.root.borderColor'
    | 'inputmask.root.borderRadius'
    | 'inputmask.root.borderStyle'
    | 'inputmask.root.borderWidth'
    | 'inputmask.root.color'
    | 'inputmask.root.disabledOpacity'
    | 'inputmask.root.filledBackground'
    | 'inputmask.root.filledFocusBackground'
    | 'inputmask.root.focusBorderColor'
    | 'inputmask.root.focusShadow'
    | 'inputmask.root.hoverBorderColor'
    | 'inputmask.root.invalidBorderColor'
    | 'inputmask.root.invalidFocusShadow'
    | 'inputmask.root.paddingX'
    | 'inputmask.root.paddingY'
    | 'inputmask.root.placeholderColor'
    | 'inputmask.root.placeholderOpacity'
    | 'inputmask.root.transitionDuration'
    | 'inputnumber.button.activeBackground'
    | 'inputnumber.button.activeBorderColor'
    | 'inputnumber.button.background'
    | 'inputnumber.button.borderColor'
    | 'inputnumber.button.borderRadius'
    | 'inputnumber.button.color'
    | 'inputnumber.button.disabledOpacity'
    | 'inputnumber.button.focusShadow'
    | 'inputnumber.button.hoverBackground'
    | 'inputnumber.button.hoverBorderColor'
    | 'inputnumber.button.padding'
    | 'inputnumber.button.transitionDuration'
    | 'inputnumber.button.width'
    | 'inputnumber.input.background'
    | 'inputnumber.input.borderColor'
    | 'inputnumber.input.borderRadius'
    | 'inputnumber.input.borderStyle'
    | 'inputnumber.input.borderWidth'
    | 'inputnumber.input.color'
    | 'inputnumber.input.disabledOpacity'
    | 'inputnumber.input.filledBackground'
    | 'inputnumber.input.filledFocusBackground'
    | 'inputnumber.input.focusBorderColor'
    | 'inputnumber.input.focusShadow'
    | 'inputnumber.input.hoverBorderColor'
    | 'inputnumber.input.invalidBorderColor'
    | 'inputnumber.input.invalidFocusShadow'
    | 'inputnumber.input.paddingX'
    | 'inputnumber.input.paddingY'
    | 'inputnumber.input.placeholderColor'
    | 'inputnumber.input.placeholderOpacity'
    | 'inputnumber.input.transitionDuration'
    | 'inputnumber.root.disabledOpacity'
    | 'inputnumber.root.invalidBorderColor'
    | 'inputotp.input.background'
    | 'inputotp.input.borderColor'
    | 'inputotp.input.borderRadius'
    | 'inputotp.input.borderStyle'
    | 'inputotp.input.borderWidth'
    | 'inputotp.input.color'
    | 'inputotp.input.disabledOpacity'
    | 'inputotp.input.filledBackground'
    | 'inputotp.input.focusBorderColor'
    | 'inputotp.input.focusShadow'
    | 'inputotp.input.hoverBorderColor'
    | 'inputotp.input.invalidBorderColor'
    | 'inputotp.input.invalidFocusShadow'
    | 'inputotp.input.paddingX'
    | 'inputotp.input.paddingY'
    | 'inputotp.input.placeholderColor'
    | 'inputotp.input.placeholderOpacity'
    | 'inputotp.input.transitionDuration'
    | 'inputotp.input.width'
    | 'inputotp.root.disabledOpacity'
    | 'inputotp.root.gap'
    | 'inputswitch.handle.borderRadius'
    | 'inputswitch.handle.checkedTravelAdjustment'
    | 'inputswitch.handle.offset'
    | 'inputswitch.handle.size'
    | 'inputswitch.handle.transitionDuration'
    | 'inputswitch.root.background'
    | 'inputswitch.root.borderColor'
    | 'inputswitch.root.borderRadius'
    | 'inputswitch.root.checkedBackground'
    | 'inputswitch.root.checkedHandleBackground'
    | 'inputswitch.root.checkedHoverBackground'
    | 'inputswitch.root.disabledOpacity'
    | 'inputswitch.root.focusBorderColor'
    | 'inputswitch.root.focusRing.color'
    | 'inputswitch.root.focusRing.offset'
    | 'inputswitch.root.focusRing.style'
    | 'inputswitch.root.focusRing.width'
    | 'inputswitch.root.handleBackground'
    | 'inputswitch.root.height'
    | 'inputswitch.root.hoverBackground'
    | 'inputswitch.root.hoverBorderColor'
    | 'inputswitch.root.hoverHandleBackground'
    | 'inputswitch.root.invalidBorderColor'
    | 'inputswitch.root.width'
    | 'inputtext.large.fontSize'
    | 'inputtext.large.paddingX'
    | 'inputtext.large.paddingY'
    | 'inputtext.root.background'
    | 'inputtext.root.borderColor'
    | 'inputtext.root.borderRadius'
    | 'inputtext.root.borderStyle'
    | 'inputtext.root.borderWidth'
    | 'inputtext.root.color'
    | 'inputtext.root.disabledBackground'
    | 'inputtext.root.disabledBorderColor'
    | 'inputtext.root.disabledColor'
    | 'inputtext.root.disabledOpacity'
    | 'inputtext.root.filledBackground'
    | 'inputtext.root.filledFocusBackground'
    | 'inputtext.root.focusBorderColor'
    | 'inputtext.root.focusShadow'
    | 'inputtext.root.hoverBorderColor'
    | 'inputtext.root.invalidBorderColor'
    | 'inputtext.root.invalidFocusShadow'
    | 'inputtext.root.paddingX'
    | 'inputtext.root.paddingY'
    | 'inputtext.root.placeholderColor'
    | 'inputtext.root.placeholderOpacity'
    | 'inputtext.root.transitionDuration'
    | 'inputtext.small.fontSize'
    | 'inputtext.small.paddingX'
    | 'inputtext.small.paddingY'
    | 'inputtextarea.root.background'
    | 'inputtextarea.root.borderColor'
    | 'inputtextarea.root.borderRadius'
    | 'inputtextarea.root.borderStyle'
    | 'inputtextarea.root.borderWidth'
    | 'inputtextarea.root.color'
    | 'inputtextarea.root.disabledOpacity'
    | 'inputtextarea.root.filledBackground'
    | 'inputtextarea.root.focusBorderColor'
    | 'inputtextarea.root.focusShadow'
    | 'inputtextarea.root.hoverBorderColor'
    | 'inputtextarea.root.invalidBorderColor'
    | 'inputtextarea.root.invalidFocusShadow'
    | 'inputtextarea.root.paddingX'
    | 'inputtextarea.root.paddingY'
    | 'inputtextarea.root.placeholderColor'
    | 'inputtextarea.root.placeholderOpacity'
    | 'inputtextarea.root.transitionDuration'
    | 'knob.range.color'
    | 'knob.range.hoverColor'
    | 'knob.range.strokeLinecap'
    | 'knob.root.borderRadius'
    | 'knob.root.disabledOpacity'
    | 'knob.root.focusRing.color'
    | 'knob.root.focusRing.offset'
    | 'knob.root.focusRing.style'
    | 'knob.root.focusRing.width'
    | 'knob.text.color'
    | 'knob.text.fontSize'
    | 'knob.value.color'
    | 'knob.value.hoverColor'
    | 'knob.value.strokeLinecap'
    | 'legacyFlex.blue.100'
    | 'legacyFlex.blue.200'
    | 'legacyFlex.blue.300'
    | 'legacyFlex.blue.400'
    | 'legacyFlex.blue.50'
    | 'legacyFlex.blue.500'
    | 'legacyFlex.blue.600'
    | 'legacyFlex.blue.700'
    | 'legacyFlex.blue.800'
    | 'legacyFlex.blue.900'
    | 'legacyFlex.bluegray.100'
    | 'legacyFlex.bluegray.200'
    | 'legacyFlex.bluegray.300'
    | 'legacyFlex.bluegray.400'
    | 'legacyFlex.bluegray.50'
    | 'legacyFlex.bluegray.500'
    | 'legacyFlex.bluegray.600'
    | 'legacyFlex.bluegray.700'
    | 'legacyFlex.bluegray.800'
    | 'legacyFlex.bluegray.900'
    | 'legacyFlex.cyan.100'
    | 'legacyFlex.cyan.200'
    | 'legacyFlex.cyan.300'
    | 'legacyFlex.cyan.400'
    | 'legacyFlex.cyan.50'
    | 'legacyFlex.cyan.500'
    | 'legacyFlex.cyan.600'
    | 'legacyFlex.cyan.700'
    | 'legacyFlex.cyan.800'
    | 'legacyFlex.cyan.900'
    | 'legacyFlex.gray.100'
    | 'legacyFlex.gray.200'
    | 'legacyFlex.gray.300'
    | 'legacyFlex.gray.400'
    | 'legacyFlex.gray.50'
    | 'legacyFlex.gray.500'
    | 'legacyFlex.gray.600'
    | 'legacyFlex.gray.700'
    | 'legacyFlex.gray.800'
    | 'legacyFlex.gray.900'
    | 'legacyFlex.green.100'
    | 'legacyFlex.green.200'
    | 'legacyFlex.green.300'
    | 'legacyFlex.green.400'
    | 'legacyFlex.green.50'
    | 'legacyFlex.green.500'
    | 'legacyFlex.green.600'
    | 'legacyFlex.green.700'
    | 'legacyFlex.green.800'
    | 'legacyFlex.green.900'
    | 'legacyFlex.indigo.100'
    | 'legacyFlex.indigo.200'
    | 'legacyFlex.indigo.300'
    | 'legacyFlex.indigo.400'
    | 'legacyFlex.indigo.50'
    | 'legacyFlex.indigo.500'
    | 'legacyFlex.indigo.600'
    | 'legacyFlex.indigo.700'
    | 'legacyFlex.indigo.800'
    | 'legacyFlex.indigo.900'
    | 'legacyFlex.orange.100'
    | 'legacyFlex.orange.200'
    | 'legacyFlex.orange.300'
    | 'legacyFlex.orange.400'
    | 'legacyFlex.orange.50'
    | 'legacyFlex.orange.500'
    | 'legacyFlex.orange.600'
    | 'legacyFlex.orange.700'
    | 'legacyFlex.orange.800'
    | 'legacyFlex.orange.900'
    | 'legacyFlex.pink.100'
    | 'legacyFlex.pink.200'
    | 'legacyFlex.pink.300'
    | 'legacyFlex.pink.400'
    | 'legacyFlex.pink.50'
    | 'legacyFlex.pink.500'
    | 'legacyFlex.pink.600'
    | 'legacyFlex.pink.700'
    | 'legacyFlex.pink.800'
    | 'legacyFlex.pink.900'
    | 'legacyFlex.purple.100'
    | 'legacyFlex.purple.200'
    | 'legacyFlex.purple.300'
    | 'legacyFlex.purple.400'
    | 'legacyFlex.purple.50'
    | 'legacyFlex.purple.500'
    | 'legacyFlex.purple.600'
    | 'legacyFlex.purple.700'
    | 'legacyFlex.purple.800'
    | 'legacyFlex.purple.900'
    | 'legacyFlex.red.100'
    | 'legacyFlex.red.200'
    | 'legacyFlex.red.300'
    | 'legacyFlex.red.400'
    | 'legacyFlex.red.50'
    | 'legacyFlex.red.500'
    | 'legacyFlex.red.600'
    | 'legacyFlex.red.700'
    | 'legacyFlex.red.800'
    | 'legacyFlex.red.900'
    | 'legacyFlex.surfaceHover'
    | 'legacyFlex.surfaceSection'
    | 'legacyFlex.teal.100'
    | 'legacyFlex.teal.200'
    | 'legacyFlex.teal.300'
    | 'legacyFlex.teal.400'
    | 'legacyFlex.teal.50'
    | 'legacyFlex.teal.500'
    | 'legacyFlex.teal.600'
    | 'legacyFlex.teal.700'
    | 'legacyFlex.teal.800'
    | 'legacyFlex.teal.900'
    | 'legacyFlex.yellow.100'
    | 'legacyFlex.yellow.200'
    | 'legacyFlex.yellow.300'
    | 'legacyFlex.yellow.400'
    | 'legacyFlex.yellow.50'
    | 'legacyFlex.yellow.500'
    | 'legacyFlex.yellow.600'
    | 'legacyFlex.yellow.700'
    | 'legacyFlex.yellow.800'
    | 'legacyFlex.yellow.900'
    | 'listbox.emptyMessage.color'
    | 'listbox.emptyMessage.paddingX'
    | 'listbox.emptyMessage.paddingY'
    | 'listbox.filter.background'
    | 'listbox.filter.borderColor'
    | 'listbox.filter.borderRadius'
    | 'listbox.filter.color'
    | 'listbox.filter.disabledOpacity'
    | 'listbox.filter.filledBackground'
    | 'listbox.filter.focusBorderColor'
    | 'listbox.filter.focusRing.color'
    | 'listbox.filter.focusRing.offset'
    | 'listbox.filter.focusRing.style'
    | 'listbox.filter.focusRing.width'
    | 'listbox.filter.hoverBorderColor'
    | 'listbox.filter.iconColor'
    | 'listbox.filter.invalidBorderColor'
    | 'listbox.filter.paddingX'
    | 'listbox.filter.paddingY'
    | 'listbox.filter.placeholderColor'
    | 'listbox.filter.transitionDuration'
    | 'listbox.header.background'
    | 'listbox.header.borderColor'
    | 'listbox.header.color'
    | 'listbox.header.gap'
    | 'listbox.header.padding'
    | 'listbox.list.padding'
    | 'listbox.option.background'
    | 'listbox.option.borderRadius'
    | 'listbox.option.color'
    | 'listbox.option.disabledOpacity'
    | 'listbox.option.focusBackground'
    | 'listbox.option.focusColor'
    | 'listbox.option.hoverBackground'
    | 'listbox.option.hoverColor'
    | 'listbox.option.paddingX'
    | 'listbox.option.paddingY'
    | 'listbox.option.selectedBackground'
    | 'listbox.option.selectedColor'
    | 'listbox.option.selectedFocusBackground'
    | 'listbox.option.selectedHoverBackground'
    | 'listbox.optionGroup.background'
    | 'listbox.optionGroup.color'
    | 'listbox.optionGroup.fontWeight'
    | 'listbox.optionGroup.paddingX'
    | 'listbox.optionGroup.paddingY'
    | 'listbox.root.background'
    | 'listbox.root.borderColor'
    | 'listbox.root.borderRadius'
    | 'listbox.root.color'
    | 'listbox.root.disabledOpacity'
    | 'listbox.root.filledBackground'
    | 'listbox.root.focusBorderColor'
    | 'listbox.root.focusRing.color'
    | 'listbox.root.focusRing.offset'
    | 'listbox.root.focusRing.style'
    | 'listbox.root.focusRing.width'
    | 'listbox.root.hoverBorderColor'
    | 'listbox.root.invalidBorderColor'
    | 'listbox.root.transitionDuration'
    | 'megamenu.button.activeBackground'
    | 'megamenu.button.activeColor'
    | 'megamenu.button.background'
    | 'megamenu.button.borderRadius'
    | 'megamenu.button.color'
    | 'megamenu.button.disabledOpacity'
    | 'megamenu.button.focusBackground'
    | 'megamenu.button.focusColor'
    | 'megamenu.button.focusRing.color'
    | 'megamenu.button.focusRing.offset'
    | 'megamenu.button.focusRing.style'
    | 'megamenu.button.focusRing.width'
    | 'megamenu.button.gap'
    | 'megamenu.button.hoverBackground'
    | 'megamenu.button.hoverColor'
    | 'megamenu.button.padding'
    | 'megamenu.button.size'
    | 'megamenu.button.transitionDuration'
    | 'megamenu.buttonIcon.color'
    | 'megamenu.buttonIcon.size'
    | 'megamenu.column.padding'
    | 'megamenu.end.color'
    | 'megamenu.grid.gap'
    | 'megamenu.icon.activeColor'
    | 'megamenu.icon.color'
    | 'megamenu.icon.focusColor'
    | 'megamenu.icon.hoverColor'
    | 'megamenu.icon.size'
    | 'megamenu.item.activeBackground'
    | 'megamenu.item.activeColor'
    | 'megamenu.item.background'
    | 'megamenu.item.borderRadius'
    | 'megamenu.item.color'
    | 'megamenu.item.disabledOpacity'
    | 'megamenu.item.focusBackground'
    | 'megamenu.item.focusColor'
    | 'megamenu.item.focusRing.color'
    | 'megamenu.item.focusRing.offset'
    | 'megamenu.item.focusRing.style'
    | 'megamenu.item.focusRing.width'
    | 'megamenu.item.gap'
    | 'megamenu.item.hoverBackground'
    | 'megamenu.item.hoverColor'
    | 'megamenu.item.leafPressedBackground'
    | 'megamenu.item.leafPressedColor'
    | 'megamenu.item.padding'
    | 'megamenu.item.rootHoverBackground'
    | 'megamenu.item.rootPressedBackground'
    | 'megamenu.item.rootPressedColor'
    | 'megamenu.item.transitionDuration'
    | 'megamenu.label.color'
    | 'megamenu.mobileMenu.background'
    | 'megamenu.mobileMenu.borderColor'
    | 'megamenu.mobileMenu.borderRadius'
    | 'megamenu.mobileMenu.color'
    | 'megamenu.mobileMenu.padding'
    | 'megamenu.mobileMenu.shadow'
    | 'megamenu.panel.background'
    | 'megamenu.panel.borderColor'
    | 'megamenu.panel.borderRadius'
    | 'megamenu.panel.color'
    | 'megamenu.panel.padding'
    | 'megamenu.panel.shadow'
    | 'megamenu.root.background'
    | 'megamenu.root.borderColor'
    | 'megamenu.root.borderRadius'
    | 'megamenu.root.color'
    | 'megamenu.root.padding'
    | 'megamenu.root.shadow'
    | 'megamenu.separator.borderColor'
    | 'megamenu.separator.margin'
    | 'megamenu.start.color'
    | 'megamenu.submenu.padding'
    | 'megamenu.submenu.width'
    | 'megamenu.submenuHeader.background'
    | 'megamenu.submenuHeader.color'
    | 'megamenu.submenuHeader.fontWeight'
    | 'megamenu.submenuHeader.padding'
    | 'megamenu.submenuIcon.activeColor'
    | 'megamenu.submenuIcon.color'
    | 'megamenu.submenuIcon.focusColor'
    | 'megamenu.submenuIcon.hoverColor'
    | 'megamenu.submenuIcon.size'
    | 'mention.input.background'
    | 'mention.input.borderColor'
    | 'mention.input.borderRadius'
    | 'mention.input.borderStyle'
    | 'mention.input.borderWidth'
    | 'mention.input.color'
    | 'mention.input.disabledOpacity'
    | 'mention.input.filledBackground'
    | 'mention.input.focusBorderColor'
    | 'mention.input.focusShadow'
    | 'mention.input.hoverBorderColor'
    | 'mention.input.invalidBorderColor'
    | 'mention.input.invalidFocusShadow'
    | 'mention.input.paddingX'
    | 'mention.input.paddingY'
    | 'mention.input.placeholderColor'
    | 'mention.input.placeholderOpacity'
    | 'mention.input.transitionDuration'
    | 'mention.option.background'
    | 'mention.option.borderRadius'
    | 'mention.option.color'
    | 'mention.option.disabledOpacity'
    | 'mention.option.focusBackground'
    | 'mention.option.hoverBackground'
    | 'mention.option.paddingX'
    | 'mention.option.paddingY'
    | 'mention.option.selectedBackground'
    | 'mention.option.selectedColor'
    | 'mention.option.selectedFocusBackground'
    | 'mention.panel.background'
    | 'mention.panel.borderColor'
    | 'mention.panel.borderRadius'
    | 'mention.panel.color'
    | 'mention.panel.padding'
    | 'mention.panel.shadow'
    | 'mention.root.disabledOpacity'
    | 'mention.root.invalidBorderColor'
    | 'menu.icon.activeColor'
    | 'menu.icon.color'
    | 'menu.icon.focusColor'
    | 'menu.icon.hoverColor'
    | 'menu.icon.size'
    | 'menu.item.activeBackground'
    | 'menu.item.activeColor'
    | 'menu.item.background'
    | 'menu.item.borderRadius'
    | 'menu.item.color'
    | 'menu.item.disabledOpacity'
    | 'menu.item.focusBackground'
    | 'menu.item.focusColor'
    | 'menu.item.focusRing.color'
    | 'menu.item.focusRing.offset'
    | 'menu.item.focusRing.style'
    | 'menu.item.focusRing.width'
    | 'menu.item.gap'
    | 'menu.item.hoverBackground'
    | 'menu.item.hoverColor'
    | 'menu.item.padding'
    | 'menu.item.transitionDuration'
    | 'menu.label.color'
    | 'menu.root.background'
    | 'menu.root.borderColor'
    | 'menu.root.borderRadius'
    | 'menu.root.color'
    | 'menu.root.padding'
    | 'menu.root.shadow'
    | 'menu.separator.borderColor'
    | 'menu.separator.margin'
    | 'menu.submenuHeader.background'
    | 'menu.submenuHeader.color'
    | 'menu.submenuHeader.fontWeight'
    | 'menu.submenuHeader.padding'
    | 'menubar.button.activeBackground'
    | 'menubar.button.activeColor'
    | 'menubar.button.background'
    | 'menubar.button.borderRadius'
    | 'menubar.button.color'
    | 'menubar.button.disabledOpacity'
    | 'menubar.button.focusBackground'
    | 'menubar.button.focusColor'
    | 'menubar.button.focusRing.color'
    | 'menubar.button.focusRing.offset'
    | 'menubar.button.focusRing.style'
    | 'menubar.button.focusRing.width'
    | 'menubar.button.gap'
    | 'menubar.button.hoverBackground'
    | 'menubar.button.hoverColor'
    | 'menubar.button.padding'
    | 'menubar.button.size'
    | 'menubar.button.transitionDuration'
    | 'menubar.buttonIcon.color'
    | 'menubar.buttonIcon.size'
    | 'menubar.end.color'
    | 'menubar.icon.activeColor'
    | 'menubar.icon.color'
    | 'menubar.icon.focusColor'
    | 'menubar.icon.hoverColor'
    | 'menubar.icon.size'
    | 'menubar.item.activeBackground'
    | 'menubar.item.activeColor'
    | 'menubar.item.background'
    | 'menubar.item.borderRadius'
    | 'menubar.item.color'
    | 'menubar.item.disabledOpacity'
    | 'menubar.item.focusBackground'
    | 'menubar.item.focusColor'
    | 'menubar.item.focusRing.color'
    | 'menubar.item.focusRing.offset'
    | 'menubar.item.focusRing.style'
    | 'menubar.item.focusRing.width'
    | 'menubar.item.gap'
    | 'menubar.item.hoverBackground'
    | 'menubar.item.hoverColor'
    | 'menubar.item.padding'
    | 'menubar.item.transitionDuration'
    | 'menubar.label.color'
    | 'menubar.mobileMenu.background'
    | 'menubar.mobileMenu.borderColor'
    | 'menubar.mobileMenu.borderRadius'
    | 'menubar.mobileMenu.color'
    | 'menubar.mobileMenu.padding'
    | 'menubar.mobileMenu.shadow'
    | 'menubar.root.background'
    | 'menubar.root.borderColor'
    | 'menubar.root.borderRadius'
    | 'menubar.root.color'
    | 'menubar.root.padding'
    | 'menubar.root.shadow'
    | 'menubar.separator.borderColor'
    | 'menubar.separator.margin'
    | 'menubar.start.color'
    | 'menubar.submenu.background'
    | 'menubar.submenu.borderColor'
    | 'menubar.submenu.borderRadius'
    | 'menubar.submenu.color'
    | 'menubar.submenu.padding'
    | 'menubar.submenu.shadow'
    | 'menubar.submenuIcon.activeColor'
    | 'menubar.submenuIcon.color'
    | 'menubar.submenuIcon.focusColor'
    | 'menubar.submenuIcon.hoverColor'
    | 'menubar.submenuIcon.size'
    | 'message.contrast.background'
    | 'message.contrast.borderColor'
    | 'message.contrast.color'
    | 'message.error.background'
    | 'message.error.borderColor'
    | 'message.error.color'
    | 'message.icon.color'
    | 'message.icon.size'
    | 'message.info.background'
    | 'message.info.borderColor'
    | 'message.info.color'
    | 'message.root.borderRadius'
    | 'message.root.borderWidth'
    | 'message.root.gap'
    | 'message.root.padding'
    | 'message.secondary.background'
    | 'message.secondary.borderColor'
    | 'message.secondary.color'
    | 'message.success.background'
    | 'message.success.borderColor'
    | 'message.success.color'
    | 'message.text.color'
    | 'message.text.fontSize'
    | 'message.text.fontWeight'
    | 'message.warn.background'
    | 'message.warn.borderColor'
    | 'message.warn.color'
    | 'messages.closeButton.activeBackground'
    | 'messages.closeButton.activeColor'
    | 'messages.closeButton.background'
    | 'messages.closeButton.borderRadius'
    | 'messages.closeButton.color'
    | 'messages.closeButton.disabledOpacity'
    | 'messages.closeButton.focusRing.color'
    | 'messages.closeButton.focusRing.offset'
    | 'messages.closeButton.focusRing.style'
    | 'messages.closeButton.focusRing.width'
    | 'messages.closeButton.hoverBackground'
    | 'messages.closeButton.hoverColor'
    | 'messages.closeButton.size'
    | 'messages.closeButton.transitionDuration'
    | 'messages.closeIcon.color'
    | 'messages.closeIcon.size'
    | 'messages.contrast.background'
    | 'messages.contrast.borderColor'
    | 'messages.contrast.closeButton.activeBackground'
    | 'messages.contrast.closeButton.hoverBackground'
    | 'messages.contrast.color'
    | 'messages.detail.color'
    | 'messages.detail.fontSize'
    | 'messages.error.background'
    | 'messages.error.borderColor'
    | 'messages.error.closeButton.activeBackground'
    | 'messages.error.closeButton.hoverBackground'
    | 'messages.error.color'
    | 'messages.icon.color'
    | 'messages.icon.size'
    | 'messages.info.background'
    | 'messages.info.borderColor'
    | 'messages.info.closeButton.activeBackground'
    | 'messages.info.closeButton.hoverBackground'
    | 'messages.info.color'
    | 'messages.root.borderRadius'
    | 'messages.root.borderWidth'
    | 'messages.root.margin'
    | 'messages.secondary.background'
    | 'messages.secondary.borderColor'
    | 'messages.secondary.closeButton.activeBackground'
    | 'messages.secondary.closeButton.hoverBackground'
    | 'messages.secondary.color'
    | 'messages.success.background'
    | 'messages.success.borderColor'
    | 'messages.success.closeButton.activeBackground'
    | 'messages.success.closeButton.hoverBackground'
    | 'messages.success.color'
    | 'messages.summary.color'
    | 'messages.summary.fontSize'
    | 'messages.summary.fontWeight'
    | 'messages.warn.background'
    | 'messages.warn.borderColor'
    | 'messages.warn.closeButton.activeBackground'
    | 'messages.warn.closeButton.hoverBackground'
    | 'messages.warn.color'
    | 'messages.wrapper.gap'
    | 'messages.wrapper.padding'
    | 'metergroup.label.color'
    | 'metergroup.label.gap'
    | 'metergroup.label.lineHeight'
    | 'metergroup.labelIcon.color'
    | 'metergroup.labelIcon.size'
    | 'metergroup.labelList.gap'
    | 'metergroup.labelMarker.borderRadius'
    | 'metergroup.labelMarker.color'
    | 'metergroup.labelMarker.size'
    | 'metergroup.meter.background'
    | 'metergroup.meterContainer.background'
    | 'metergroup.meterContainer.borderRadius'
    | 'metergroup.meterContainer.size'
    | 'metergroup.root.color'
    | 'metergroup.root.gap'
    | 'mobilenav.groupLabel.color'
    | 'mobilenav.icon.activeColor'
    | 'mobilenav.icon.borderColor'
    | 'mobilenav.icon.borderRadius'
    | 'mobilenav.icon.color'
    | 'mobilenav.icon.focusColor'
    | 'mobilenav.icon.hoverColor'
    | 'mobilenav.item.activeBackground'
    | 'mobilenav.item.activeColor'
    | 'mobilenav.item.background'
    | 'mobilenav.item.borderRadius'
    | 'mobilenav.item.color'
    | 'mobilenav.item.disabledOpacity'
    | 'mobilenav.item.focusBackground'
    | 'mobilenav.item.focusColor'
    | 'mobilenav.item.focusRing.color'
    | 'mobilenav.item.focusRing.offset'
    | 'mobilenav.item.focusRing.style'
    | 'mobilenav.item.focusRing.width'
    | 'mobilenav.item.hoverBackground'
    | 'mobilenav.item.hoverColor'
    | 'mobilenav.item.transitionDuration'
    | 'mobilenav.label.color'
    | 'mobilenav.mask.background'
    | 'mobilenav.mask.color'
    | 'mobilenav.mask.transitionDuration'
    | 'mobilenav.mask.unstyledBackground'
    | 'mobilenav.root.background'
    | 'mobilenav.root.borderRadius'
    | 'mobilenav.root.color'
    | 'mobilenav.separator.background'
    | 'mobilenav.submenu.activeBorderColor'
    | 'mobilenav.submenu.borderColor'
    | 'mobilenav.submenu.color'
    | 'mobilenav.submenu.hoverBorderColor'
    | 'mobilenav.submenuIcon.activeColor'
    | 'mobilenav.submenuIcon.color'
    | 'mobilenav.submenuIcon.focusColor'
    | 'mobilenav.submenuIcon.hoverColor'
    | 'multiselect.checkbox.background'
    | 'multiselect.checkbox.borderColor'
    | 'multiselect.checkbox.borderRadius'
    | 'multiselect.checkbox.checkedBackground'
    | 'multiselect.checkbox.checkedBorderColor'
    | 'multiselect.checkbox.checkedColor'
    | 'multiselect.checkbox.checkedHoverBackground'
    | 'multiselect.checkbox.checkedHoverBorderColor'
    | 'multiselect.checkbox.color'
    | 'multiselect.checkbox.disabledOpacity'
    | 'multiselect.checkbox.filledBackground'
    | 'multiselect.checkbox.focusBorderColor'
    | 'multiselect.checkbox.focusRing.color'
    | 'multiselect.checkbox.focusRing.offset'
    | 'multiselect.checkbox.focusRing.style'
    | 'multiselect.checkbox.focusRing.width'
    | 'multiselect.checkbox.height'
    | 'multiselect.checkbox.hoverBorderColor'
    | 'multiselect.checkbox.invalidBorderColor'
    | 'multiselect.checkbox.transitionDuration'
    | 'multiselect.checkbox.width'
    | 'multiselect.closeButton.borderRadius'
    | 'multiselect.closeButton.color'
    | 'multiselect.closeButton.focusRing.color'
    | 'multiselect.closeButton.focusRing.offset'
    | 'multiselect.closeButton.focusRing.style'
    | 'multiselect.closeButton.focusRing.width'
    | 'multiselect.closeButton.hoverBackground'
    | 'multiselect.closeButton.hoverColor'
    | 'multiselect.closeButton.size'
    | 'multiselect.emptyMessage.color'
    | 'multiselect.emptyMessage.paddingX'
    | 'multiselect.emptyMessage.paddingY'
    | 'multiselect.filter.background'
    | 'multiselect.filter.borderColor'
    | 'multiselect.filter.borderRadius'
    | 'multiselect.filter.color'
    | 'multiselect.filter.disabledOpacity'
    | 'multiselect.filter.filledBackground'
    | 'multiselect.filter.focusBorderColor'
    | 'multiselect.filter.focusRing.color'
    | 'multiselect.filter.focusRing.offset'
    | 'multiselect.filter.focusRing.style'
    | 'multiselect.filter.focusRing.width'
    | 'multiselect.filter.hoverBorderColor'
    | 'multiselect.filter.iconColor'
    | 'multiselect.filter.invalidBorderColor'
    | 'multiselect.filter.paddingX'
    | 'multiselect.filter.paddingY'
    | 'multiselect.filter.placeholderColor'
    | 'multiselect.filter.transitionDuration'
    | 'multiselect.header.background'
    | 'multiselect.header.borderColor'
    | 'multiselect.header.color'
    | 'multiselect.header.gap'
    | 'multiselect.header.padding'
    | 'multiselect.label.color'
    | 'multiselect.label.paddingX'
    | 'multiselect.label.paddingY'
    | 'multiselect.label.placeholderColor'
    | 'multiselect.list.padding'
    | 'multiselect.option.background'
    | 'multiselect.option.borderRadius'
    | 'multiselect.option.color'
    | 'multiselect.option.disabledOpacity'
    | 'multiselect.option.focusBackground'
    | 'multiselect.option.focusColor'
    | 'multiselect.option.hoverBackground'
    | 'multiselect.option.hoverColor'
    | 'multiselect.option.paddingX'
    | 'multiselect.option.paddingY'
    | 'multiselect.option.selectedBackground'
    | 'multiselect.option.selectedColor'
    | 'multiselect.option.selectedFocusBackground'
    | 'multiselect.option.selectedHoverBackground'
    | 'multiselect.optionGroup.background'
    | 'multiselect.optionGroup.color'
    | 'multiselect.optionGroup.fontWeight'
    | 'multiselect.optionGroup.paddingX'
    | 'multiselect.optionGroup.paddingY'
    | 'multiselect.panel.background'
    | 'multiselect.panel.borderColor'
    | 'multiselect.panel.borderRadius'
    | 'multiselect.panel.color'
    | 'multiselect.panel.padding'
    | 'multiselect.panel.shadow'
    | 'multiselect.root.background'
    | 'multiselect.root.borderColor'
    | 'multiselect.root.borderRadius'
    | 'multiselect.root.color'
    | 'multiselect.root.disabledOpacity'
    | 'multiselect.root.filledBackground'
    | 'multiselect.root.filledInvalidFocusShadow'
    | 'multiselect.root.filledInvalidKeyboardOutline'
    | 'multiselect.root.focusBorderColor'
    | 'multiselect.root.focusRing.color'
    | 'multiselect.root.focusRing.offset'
    | 'multiselect.root.focusRing.style'
    | 'multiselect.root.focusRing.width'
    | 'multiselect.root.focusShadow'
    | 'multiselect.root.hoverBorderColor'
    | 'multiselect.root.invalidBorderColor'
    | 'multiselect.root.invalidFocusShadow'
    | 'multiselect.root.invalidKeyboardOutline'
    | 'multiselect.root.transitionDuration'
    | 'multiselect.token.background'
    | 'multiselect.token.borderRadius'
    | 'multiselect.token.color'
    | 'multiselect.token.gap'
    | 'multiselect.token.margin'
    | 'multiselect.token.paddingX'
    | 'multiselect.token.paddingY'
    | 'multiselect.token.removeIconColor'
    | 'multiselect.token.removeIconHoverColor'
    | 'multiselect.trigger.color'
    | 'multiselect.trigger.width'
    | 'multistatecheckbox.icon.customSelectedColor'
    | 'multistatecheckbox.icon.size'
    | 'multistatecheckbox.root.background'
    | 'multistatecheckbox.root.borderColor'
    | 'multistatecheckbox.root.borderRadius'
    | 'multistatecheckbox.root.checkedBackground'
    | 'multistatecheckbox.root.checkedBorderColor'
    | 'multistatecheckbox.root.checkedColor'
    | 'multistatecheckbox.root.checkedHoverBackground'
    | 'multistatecheckbox.root.checkedHoverBorderColor'
    | 'multistatecheckbox.root.color'
    | 'multistatecheckbox.root.disabledOpacity'
    | 'multistatecheckbox.root.filledBackground'
    | 'multistatecheckbox.root.focusBorderColor'
    | 'multistatecheckbox.root.focusRing.color'
    | 'multistatecheckbox.root.focusRing.offset'
    | 'multistatecheckbox.root.focusRing.style'
    | 'multistatecheckbox.root.focusRing.width'
    | 'multistatecheckbox.root.height'
    | 'multistatecheckbox.root.hoverBorderColor'
    | 'multistatecheckbox.root.invalidBorderColor'
    | 'multistatecheckbox.root.transitionDuration'
    | 'multistatecheckbox.root.width'
    | 'orange.500'
    | 'orange.600'
    | 'orange.700'
    | 'orange.800'
    | 'orange.950'
    | 'orderlist.button.activeBackground'
    | 'orderlist.button.activeBorderColor'
    | 'orderlist.button.background'
    | 'orderlist.button.borderColor'
    | 'orderlist.button.borderRadius'
    | 'orderlist.button.color'
    | 'orderlist.button.disabledOpacity'
    | 'orderlist.button.focusRing.color'
    | 'orderlist.button.focusRing.offset'
    | 'orderlist.button.focusRing.style'
    | 'orderlist.button.focusRing.width'
    | 'orderlist.button.hoverBackground'
    | 'orderlist.button.hoverBorderColor'
    | 'orderlist.button.padding'
    | 'orderlist.button.size'
    | 'orderlist.controls.gap'
    | 'orderlist.droppoint.activeBackground'
    | 'orderlist.droppoint.background'
    | 'orderlist.droppoint.size'
    | 'orderlist.filter.background'
    | 'orderlist.filter.borderColor'
    | 'orderlist.filter.borderRadius'
    | 'orderlist.filter.color'
    | 'orderlist.filter.disabledOpacity'
    | 'orderlist.filter.focusBorderColor'
    | 'orderlist.filter.focusRing.color'
    | 'orderlist.filter.focusRing.offset'
    | 'orderlist.filter.focusRing.style'
    | 'orderlist.filter.focusRing.width'
    | 'orderlist.filter.hoverBorderColor'
    | 'orderlist.filter.iconColor'
    | 'orderlist.filter.paddingX'
    | 'orderlist.filter.paddingY'
    | 'orderlist.filter.placeholderColor'
    | 'orderlist.filterContainer.background'
    | 'orderlist.filterContainer.borderColor'
    | 'orderlist.filterContainer.padding'
    | 'orderlist.header.background'
    | 'orderlist.header.borderColor'
    | 'orderlist.header.borderRadius'
    | 'orderlist.header.color'
    | 'orderlist.header.fontWeight'
    | 'orderlist.header.paddingX'
    | 'orderlist.header.paddingY'
    | 'orderlist.item.background'
    | 'orderlist.item.borderRadius'
    | 'orderlist.item.color'
    | 'orderlist.item.focusBackground'
    | 'orderlist.item.focusColor'
    | 'orderlist.item.focusRing.color'
    | 'orderlist.item.focusRing.offset'
    | 'orderlist.item.focusRing.style'
    | 'orderlist.item.focusRing.width'
    | 'orderlist.item.hoverBackground'
    | 'orderlist.item.hoverColor'
    | 'orderlist.item.paddingX'
    | 'orderlist.item.paddingY'
    | 'orderlist.item.selectedBackground'
    | 'orderlist.item.selectedColor'
    | 'orderlist.item.selectedFocusBackground'
    | 'orderlist.item.selectedHoverBackground'
    | 'orderlist.list.background'
    | 'orderlist.list.borderColor'
    | 'orderlist.list.borderRadius'
    | 'orderlist.list.color'
    | 'orderlist.list.focusRing.color'
    | 'orderlist.list.focusRing.offset'
    | 'orderlist.list.focusRing.style'
    | 'orderlist.list.focusRing.width'
    | 'orderlist.list.padding'
    | 'orderlist.root.gap'
    | 'organizationchart.cell.padding'
    | 'organizationchart.connector.color'
    | 'organizationchart.connector.height'
    | 'organizationchart.connector.width'
    | 'organizationchart.node.background'
    | 'organizationchart.node.borderColor'
    | 'organizationchart.node.borderRadius'
    | 'organizationchart.node.color'
    | 'organizationchart.node.focusRing.color'
    | 'organizationchart.node.focusRing.offset'
    | 'organizationchart.node.focusRing.style'
    | 'organizationchart.node.focusRing.width'
    | 'organizationchart.node.hoverBackground'
    | 'organizationchart.node.hoverColor'
    | 'organizationchart.node.padding'
    | 'organizationchart.node.selectedBackground'
    | 'organizationchart.node.selectedBorderColor'
    | 'organizationchart.node.selectedColor'
    | 'organizationchart.node.transitionDuration'
    | 'organizationchart.root.color'
    | 'organizationchart.toggler.activeBackground'
    | 'organizationchart.toggler.activeColor'
    | 'organizationchart.toggler.background'
    | 'organizationchart.toggler.borderRadius'
    | 'organizationchart.toggler.color'
    | 'organizationchart.toggler.focusRing.color'
    | 'organizationchart.toggler.focusRing.offset'
    | 'organizationchart.toggler.focusRing.style'
    | 'organizationchart.toggler.focusRing.width'
    | 'organizationchart.toggler.hoverBackground'
    | 'organizationchart.toggler.hoverColor'
    | 'organizationchart.toggler.size'
    | 'organizationchart.toggler.transitionDuration'
    | 'organizationchart.togglerIcon.color'
    | 'organizationchart.togglerIcon.selectedColor'
    | 'organizationchart.togglerIcon.size'
    | 'overlay.background'
    | 'overlay.borderColor'
    | 'overlay.color'
    | 'overlay.root.background'
    | 'overlay.root.borderColor'
    | 'overlay.root.borderRadius'
    | 'overlay.root.color'
    | 'overlay.root.shadow'
    | 'overlaypanel.arrow.borderColor'
    | 'overlaypanel.arrow.color'
    | 'overlaypanel.arrow.gap'
    | 'overlaypanel.arrow.inset'
    | 'overlaypanel.arrow.outerSize'
    | 'overlaypanel.arrow.size'
    | 'overlaypanel.closeButton.activeBackground'
    | 'overlaypanel.closeButton.activeColor'
    | 'overlaypanel.closeButton.background'
    | 'overlaypanel.closeButton.borderRadius'
    | 'overlaypanel.closeButton.color'
    | 'overlaypanel.closeButton.disabledOpacity'
    | 'overlaypanel.closeButton.focusRing.color'
    | 'overlaypanel.closeButton.focusRing.offset'
    | 'overlaypanel.closeButton.focusRing.style'
    | 'overlaypanel.closeButton.focusRing.width'
    | 'overlaypanel.closeButton.hoverBackground'
    | 'overlaypanel.closeButton.hoverColor'
    | 'overlaypanel.closeButton.size'
    | 'overlaypanel.closeButton.transitionDuration'
    | 'overlaypanel.closeIcon.color'
    | 'overlaypanel.closeIcon.size'
    | 'overlaypanel.content.background'
    | 'overlaypanel.content.color'
    | 'overlaypanel.content.padding'
    | 'overlaypanel.root.background'
    | 'overlaypanel.root.borderColor'
    | 'overlaypanel.root.borderRadius'
    | 'overlaypanel.root.color'
    | 'overlaypanel.root.shadow'
    | 'paginator.current.color'
    | 'paginator.current.paddingX'
    | 'paginator.current.paddingY'
    | 'paginator.dropdown.background'
    | 'paginator.dropdown.borderColor'
    | 'paginator.dropdown.borderRadius'
    | 'paginator.dropdown.color'
    | 'paginator.dropdown.disabledOpacity'
    | 'paginator.dropdown.focusBorderColor'
    | 'paginator.dropdown.focusRing.color'
    | 'paginator.dropdown.focusRing.offset'
    | 'paginator.dropdown.focusRing.style'
    | 'paginator.dropdown.focusRing.width'
    | 'paginator.dropdown.hoverBorderColor'
    | 'paginator.dropdown.iconColor'
    | 'paginator.dropdown.paddingX'
    | 'paginator.dropdown.paddingY'
    | 'paginator.dropdown.placeholderColor'
    | 'paginator.dropdown.triggerWidth'
    | 'paginator.icon.color'
    | 'paginator.icon.hoverColor'
    | 'paginator.icon.size'
    | 'paginator.navigationButton.background'
    | 'paginator.navigationButton.borderColor'
    | 'paginator.navigationButton.borderRadius'
    | 'paginator.navigationButton.color'
    | 'paginator.navigationButton.disabledOpacity'
    | 'paginator.navigationButton.focusRing.color'
    | 'paginator.navigationButton.focusRing.offset'
    | 'paginator.navigationButton.focusRing.style'
    | 'paginator.navigationButton.focusRing.width'
    | 'paginator.navigationButton.height'
    | 'paginator.navigationButton.hoverBackground'
    | 'paginator.navigationButton.hoverBorderColor'
    | 'paginator.navigationButton.hoverColor'
    | 'paginator.navigationButton.width'
    | 'paginator.pageButton.background'
    | 'paginator.pageButton.borderColor'
    | 'paginator.pageButton.borderRadius'
    | 'paginator.pageButton.color'
    | 'paginator.pageButton.disabledOpacity'
    | 'paginator.pageButton.focusRing.color'
    | 'paginator.pageButton.focusRing.offset'
    | 'paginator.pageButton.focusRing.style'
    | 'paginator.pageButton.focusRing.width'
    | 'paginator.pageButton.height'
    | 'paginator.pageButton.hoverBackground'
    | 'paginator.pageButton.hoverBorderColor'
    | 'paginator.pageButton.hoverColor'
    | 'paginator.pageButton.selectedBackground'
    | 'paginator.pageButton.selectedBorderColor'
    | 'paginator.pageButton.selectedColor'
    | 'paginator.pageButton.selectedHoverBackground'
    | 'paginator.pageButton.selectedHoverColor'
    | 'paginator.pageButton.width'
    | 'paginator.pageInput.background'
    | 'paginator.pageInput.borderColor'
    | 'paginator.pageInput.borderRadius'
    | 'paginator.pageInput.color'
    | 'paginator.pageInput.disabledOpacity'
    | 'paginator.pageInput.focusBorderColor'
    | 'paginator.pageInput.focusRing.color'
    | 'paginator.pageInput.focusRing.offset'
    | 'paginator.pageInput.focusRing.style'
    | 'paginator.pageInput.focusRing.width'
    | 'paginator.pageInput.hoverBorderColor'
    | 'paginator.pageInput.paddingX'
    | 'paginator.pageInput.paddingY'
    | 'paginator.pageInput.placeholderColor'
    | 'paginator.pages.gap'
    | 'paginator.root.background'
    | 'paginator.root.borderColor'
    | 'paginator.root.borderRadius'
    | 'paginator.root.borderWidth'
    | 'paginator.root.color'
    | 'paginator.root.gap'
    | 'paginator.root.paddingX'
    | 'paginator.root.paddingY'
    | 'panel.content.background'
    | 'panel.content.color'
    | 'panel.content.padding'
    | 'panel.footer.background'
    | 'panel.footer.borderColor'
    | 'panel.footer.color'
    | 'panel.footer.padding'
    | 'panel.header.background'
    | 'panel.header.borderColor'
    | 'panel.header.borderRadius'
    | 'panel.header.color'
    | 'panel.header.gap'
    | 'panel.header.padding'
    | 'panel.icons.gap'
    | 'panel.root.background'
    | 'panel.root.borderColor'
    | 'panel.root.borderRadius'
    | 'panel.root.borderWidth'
    | 'panel.root.color'
    | 'panel.title.color'
    | 'panel.title.fontWeight'
    | 'panel.toggler.background'
    | 'panel.toggler.borderRadius'
    | 'panel.toggler.color'
    | 'panel.toggler.disabledOpacity'
    | 'panel.toggler.expandedColor'
    | 'panel.toggler.focusShadow'
    | 'panel.toggler.hoverBackground'
    | 'panel.toggler.hoverColor'
    | 'panel.toggler.size'
    | 'panel.toggler.transitionDuration'
    | 'panelmenu.content.background'
    | 'panelmenu.content.borderColor'
    | 'panelmenu.content.borderRadius'
    | 'panelmenu.content.color'
    | 'panelmenu.content.padding'
    | 'panelmenu.header.activeBackground'
    | 'panelmenu.header.activeColor'
    | 'panelmenu.header.background'
    | 'panelmenu.header.borderColor'
    | 'panelmenu.header.borderRadius'
    | 'panelmenu.header.color'
    | 'panelmenu.header.disabledOpacity'
    | 'panelmenu.header.focusBackground'
    | 'panelmenu.header.focusColor'
    | 'panelmenu.header.focusRing.color'
    | 'panelmenu.header.focusRing.offset'
    | 'panelmenu.header.focusRing.style'
    | 'panelmenu.header.focusRing.width'
    | 'panelmenu.header.fontWeight'
    | 'panelmenu.header.gap'
    | 'panelmenu.header.hoverBackground'
    | 'panelmenu.header.hoverColor'
    | 'panelmenu.header.padding'
    | 'panelmenu.header.transitionDuration'
    | 'panelmenu.headerIcon.activeColor'
    | 'panelmenu.headerIcon.color'
    | 'panelmenu.headerIcon.focusColor'
    | 'panelmenu.headerIcon.hoverColor'
    | 'panelmenu.headerIcon.size'
    | 'panelmenu.headerLabel.color'
    | 'panelmenu.headerSubmenuIcon.activeColor'
    | 'panelmenu.headerSubmenuIcon.color'
    | 'panelmenu.headerSubmenuIcon.focusColor'
    | 'panelmenu.headerSubmenuIcon.hoverColor'
    | 'panelmenu.headerSubmenuIcon.size'
    | 'panelmenu.icon.activeColor'
    | 'panelmenu.icon.color'
    | 'panelmenu.icon.focusColor'
    | 'panelmenu.icon.hoverColor'
    | 'panelmenu.icon.size'
    | 'panelmenu.item.activeBackground'
    | 'panelmenu.item.activeColor'
    | 'panelmenu.item.background'
    | 'panelmenu.item.borderRadius'
    | 'panelmenu.item.color'
    | 'panelmenu.item.disabledOpacity'
    | 'panelmenu.item.focusBackground'
    | 'panelmenu.item.focusColor'
    | 'panelmenu.item.focusRing.color'
    | 'panelmenu.item.focusRing.offset'
    | 'panelmenu.item.focusRing.style'
    | 'panelmenu.item.focusRing.width'
    | 'panelmenu.item.gap'
    | 'panelmenu.item.hoverBackground'
    | 'panelmenu.item.hoverColor'
    | 'panelmenu.item.padding'
    | 'panelmenu.item.transitionDuration'
    | 'panelmenu.label.color'
    | 'panelmenu.panel.margin'
    | 'panelmenu.root.color'
    | 'panelmenu.separator.borderColor'
    | 'panelmenu.separator.margin'
    | 'panelmenu.submenu.indent'
    | 'panelmenu.submenuIcon.activeColor'
    | 'panelmenu.submenuIcon.color'
    | 'panelmenu.submenuIcon.focusColor'
    | 'panelmenu.submenuIcon.hoverColor'
    | 'panelmenu.submenuIcon.size'
    | 'password.icon.color'
    | 'password.icon.focusShadow'
    | 'password.icon.hoverColor'
    | 'password.info.color'
    | 'password.info.mediumColor'
    | 'password.info.strongColor'
    | 'password.info.weakColor'
    | 'password.input.background'
    | 'password.input.borderColor'
    | 'password.input.borderRadius'
    | 'password.input.borderStyle'
    | 'password.input.borderWidth'
    | 'password.input.color'
    | 'password.input.disabledOpacity'
    | 'password.input.filledBackground'
    | 'password.input.focusBorderColor'
    | 'password.input.focusShadow'
    | 'password.input.hoverBorderColor'
    | 'password.input.iconPadding'
    | 'password.input.invalidBorderColor'
    | 'password.input.invalidFocusShadow'
    | 'password.input.paddingX'
    | 'password.input.paddingY'
    | 'password.input.placeholderColor'
    | 'password.input.placeholderOpacity'
    | 'password.input.transitionDuration'
    | 'password.meter.background'
    | 'password.meter.borderRadius'
    | 'password.meter.height'
    | 'password.meter.marginBottom'
    | 'password.meter.mediumBackground'
    | 'password.meter.strongBackground'
    | 'password.meter.transitionDuration'
    | 'password.meter.weakBackground'
    | 'password.panel.background'
    | 'password.panel.borderColor'
    | 'password.panel.borderRadius'
    | 'password.panel.color'
    | 'password.panel.padding'
    | 'password.panel.shadow'
    | 'password.root.disabledOpacity'
    | 'picklist.button.activeBackground'
    | 'picklist.button.activeBorderColor'
    | 'picklist.button.background'
    | 'picklist.button.borderColor'
    | 'picklist.button.borderRadius'
    | 'picklist.button.color'
    | 'picklist.button.disabledOpacity'
    | 'picklist.button.focusRing.color'
    | 'picklist.button.focusRing.offset'
    | 'picklist.button.focusRing.style'
    | 'picklist.button.focusRing.width'
    | 'picklist.button.hoverBackground'
    | 'picklist.button.hoverBorderColor'
    | 'picklist.button.padding'
    | 'picklist.button.size'
    | 'picklist.controls.gap'
    | 'picklist.filter.background'
    | 'picklist.filter.borderColor'
    | 'picklist.filter.borderRadius'
    | 'picklist.filter.color'
    | 'picklist.filter.disabledOpacity'
    | 'picklist.filter.focusBorderColor'
    | 'picklist.filter.focusRing.color'
    | 'picklist.filter.focusRing.offset'
    | 'picklist.filter.focusRing.style'
    | 'picklist.filter.focusRing.width'
    | 'picklist.filter.hoverBorderColor'
    | 'picklist.filter.iconColor'
    | 'picklist.filter.paddingX'
    | 'picklist.filter.paddingY'
    | 'picklist.filter.placeholderColor'
    | 'picklist.filterContainer.background'
    | 'picklist.filterContainer.borderColor'
    | 'picklist.filterContainer.padding'
    | 'picklist.header.background'
    | 'picklist.header.borderColor'
    | 'picklist.header.borderRadius'
    | 'picklist.header.color'
    | 'picklist.header.fontWeight'
    | 'picklist.header.paddingX'
    | 'picklist.header.paddingY'
    | 'picklist.item.background'
    | 'picklist.item.borderRadius'
    | 'picklist.item.color'
    | 'picklist.item.focusBackground'
    | 'picklist.item.focusColor'
    | 'picklist.item.focusRing.color'
    | 'picklist.item.focusRing.offset'
    | 'picklist.item.focusRing.style'
    | 'picklist.item.focusRing.width'
    | 'picklist.item.hoverBackground'
    | 'picklist.item.hoverColor'
    | 'picklist.item.paddingX'
    | 'picklist.item.paddingY'
    | 'picklist.item.selectedBackground'
    | 'picklist.item.selectedColor'
    | 'picklist.item.selectedFocusBackground'
    | 'picklist.item.selectedHoverBackground'
    | 'picklist.list.background'
    | 'picklist.list.borderColor'
    | 'picklist.list.borderRadius'
    | 'picklist.list.color'
    | 'picklist.list.focusRing.color'
    | 'picklist.list.focusRing.offset'
    | 'picklist.list.focusRing.style'
    | 'picklist.list.focusRing.width'
    | 'picklist.list.padding'
    | 'picklist.root.gap'
    | 'picklist.source.headerBackground'
    | 'picklist.source.headerColor'
    | 'picklist.source.listBackground'
    | 'picklist.source.listBorderColor'
    | 'picklist.source.listColor'
    | 'picklist.target.headerBackground'
    | 'picklist.target.headerColor'
    | 'picklist.target.listBackground'
    | 'picklist.target.listBorderColor'
    | 'picklist.target.listColor'
    | 'primary.100'
    | 'primary.200'
    | 'primary.300'
    | 'primary.400'
    | 'primary.50'
    | 'primary.500'
    | 'primary.600'
    | 'primary.700'
    | 'primary.800'
    | 'primary.900'
    | 'primary.950'
    | 'primary.activeColor'
    | 'primary.color'
    | 'primary.contrastColor'
    | 'primary.hoverColor'
    | 'progressbar.label.color'
    | 'progressbar.label.fontSize'
    | 'progressbar.label.fontWeight'
    | 'progressbar.root.background'
    | 'progressbar.root.borderRadius'
    | 'progressbar.root.height'
    | 'progressbar.value.background'
    | 'progressbar.value.borderRadius'
    | 'progressbar.value.indeterminateBackground'
    | 'progressspinner.circle.animationName'
    | 'progressspinner.circle.color'
    | 'progressspinner.circle.cycleAmber'
    | 'progressspinner.circle.cycleBlue'
    | 'progressspinner.circle.cycleGreen'
    | 'progressspinner.circle.cycleRed'
    | 'progressspinner.root.margin'
    | 'progressspinner.root.size'
    | 'purple.500'
    | 'purple.600'
    | 'purple.700'
    | 'purple.800'
    | 'purple.950'
    | 'radiobutton.icon.borderRadius'
    | 'radiobutton.icon.color'
    | 'radiobutton.icon.size'
    | 'radiobutton.root.background'
    | 'radiobutton.root.borderColor'
    | 'radiobutton.root.borderRadius'
    | 'radiobutton.root.checkedBackground'
    | 'radiobutton.root.checkedBorderColor'
    | 'radiobutton.root.checkedColor'
    | 'radiobutton.root.checkedHoverBackground'
    | 'radiobutton.root.checkedHoverBorderColor'
    | 'radiobutton.root.color'
    | 'radiobutton.root.disabledOpacity'
    | 'radiobutton.root.filledBackground'
    | 'radiobutton.root.focusBorderColor'
    | 'radiobutton.root.focusRing.color'
    | 'radiobutton.root.focusRing.offset'
    | 'radiobutton.root.focusRing.style'
    | 'radiobutton.root.focusRing.width'
    | 'radiobutton.root.height'
    | 'radiobutton.root.hoverBorderColor'
    | 'radiobutton.root.invalidBorderColor'
    | 'radiobutton.root.width'
    | 'rating.cancelIcon.color'
    | 'rating.cancelIcon.hoverColor'
    | 'rating.icon.activeColor'
    | 'rating.icon.activeHoverColor'
    | 'rating.icon.color'
    | 'rating.icon.hoverColor'
    | 'rating.icon.size'
    | 'rating.item.borderRadius'
    | 'rating.item.focusRing.color'
    | 'rating.item.focusRing.offset'
    | 'rating.item.focusRing.style'
    | 'rating.item.focusRing.width'
    | 'rating.root.disabledOpacity'
    | 'rating.root.gap'
    | 'red.500'
    | 'red.600'
    | 'red.700'
    | 'red.800'
    | 'red.950'
    | 'scrollpanel.bar.activeBackground'
    | 'scrollpanel.bar.activeOpacity'
    | 'scrollpanel.bar.background'
    | 'scrollpanel.bar.borderRadius'
    | 'scrollpanel.bar.focusShadow'
    | 'scrollpanel.bar.hoverBackground'
    | 'scrollpanel.bar.hoverOpacity'
    | 'scrollpanel.bar.opacity'
    | 'scrollpanel.bar.transitionDuration'
    | 'scrollpanel.content.color'
    | 'scrollpanel.root.background'
    | 'scrollpanel.root.borderRadius'
    | 'scrollpanel.root.color'
    | 'scrollpanel.wrapper.borderRadius'
    | 'scrolltop.icon.color'
    | 'scrolltop.icon.size'
    | 'scrolltop.root.activeBackground'
    | 'scrolltop.root.activeColor'
    | 'scrolltop.root.background'
    | 'scrolltop.root.borderRadius'
    | 'scrolltop.root.bottom'
    | 'scrolltop.root.color'
    | 'scrolltop.root.disabledOpacity'
    | 'scrolltop.root.focusRing.color'
    | 'scrolltop.root.focusRing.offset'
    | 'scrolltop.root.focusRing.style'
    | 'scrolltop.root.focusRing.width'
    | 'scrolltop.root.hoverBackground'
    | 'scrolltop.root.hoverColor'
    | 'scrolltop.root.motionDuration'
    | 'scrolltop.root.right'
    | 'scrolltop.root.shadow'
    | 'scrolltop.root.size'
    | 'scrolltop.root.transitionDuration'
    | 'selectButton.button.background'
    | 'selectButton.button.borderColor'
    | 'selectButton.button.borderRadius'
    | 'selectButton.button.color'
    | 'selectButton.button.disabledOpacity'
    | 'selectButton.button.focusBorderColor'
    | 'selectButton.button.focusRing.color'
    | 'selectButton.button.focusRing.offset'
    | 'selectButton.button.focusRing.style'
    | 'selectButton.button.focusRing.width'
    | 'selectButton.button.hoverBackground'
    | 'selectButton.button.hoverBorderColor'
    | 'selectButton.button.invalidBorderColor'
    | 'selectButton.button.paddingX'
    | 'selectButton.button.paddingY'
    | 'selectButton.button.selectedBackground'
    | 'selectButton.button.selectedBorderColor'
    | 'selectButton.button.selectedColor'
    | 'selectButton.button.selectedHoverBackground'
    | 'selectButton.button.selectedHoverBorderColor'
    | 'selectButton.label.color'
    | 'selectButton.label.fontWeight'
    | 'selectButton.label.hoverColor'
    | 'selectButton.label.selectedColor'
    | 'selectButton.label.selectedHoverColor'
    | 'selectButton.root.gap'
    | 'selectionSurface.active'
    | 'selectionSurface.filled'
    | 'selectionSurface.hover'
    | 'selectionSurface.onAccent'
    | 'selectionSurface.selectedText'
    | 'selectionSurface.subtle'
    | 'sidebar.closeButton.activeBackground'
    | 'sidebar.closeButton.activeColor'
    | 'sidebar.closeButton.background'
    | 'sidebar.closeButton.borderRadius'
    | 'sidebar.closeButton.color'
    | 'sidebar.closeButton.disabledOpacity'
    | 'sidebar.closeButton.focusRing.color'
    | 'sidebar.closeButton.focusRing.offset'
    | 'sidebar.closeButton.focusRing.style'
    | 'sidebar.closeButton.focusRing.width'
    | 'sidebar.closeButton.hoverBackground'
    | 'sidebar.closeButton.hoverColor'
    | 'sidebar.closeButton.size'
    | 'sidebar.closeButton.transitionDuration'
    | 'sidebar.closeIcon.color'
    | 'sidebar.closeIcon.size'
    | 'sidebar.content.background'
    | 'sidebar.content.color'
    | 'sidebar.content.padding'
    | 'sidebar.header.background'
    | 'sidebar.header.color'
    | 'sidebar.header.gap'
    | 'sidebar.header.padding'
    | 'sidebar.mask.background'
    | 'sidebar.mask.color'
    | 'sidebar.mask.transitionDuration'
    | 'sidebar.root.background'
    | 'sidebar.root.borderColor'
    | 'sidebar.root.borderRadius'
    | 'sidebar.root.color'
    | 'sidebar.root.shadow'
    | 'skeleton.circle.borderRadius'
    | 'skeleton.root.background'
    | 'skeleton.root.borderRadius'
    | 'skeleton.wave.background'
    | 'sky.500'
    | 'sky.600'
    | 'sky.700'
    | 'sky.800'
    | 'sky.950'
    | 'slate.0'
    | 'slate.100'
    | 'slate.200'
    | 'slate.300'
    | 'slate.400'
    | 'slate.50'
    | 'slate.500'
    | 'slate.600'
    | 'slate.700'
    | 'slate.800'
    | 'slate.900'
    | 'slate.950'
    | 'slidemenu.backward.activeBackground'
    | 'slidemenu.backward.activeColor'
    | 'slidemenu.backward.background'
    | 'slidemenu.backward.borderColor'
    | 'slidemenu.backward.color'
    | 'slidemenu.backward.focusRing.color'
    | 'slidemenu.backward.focusRing.offset'
    | 'slidemenu.backward.focusRing.style'
    | 'slidemenu.backward.focusRing.width'
    | 'slidemenu.backward.hoverBackground'
    | 'slidemenu.backward.hoverColor'
    | 'slidemenu.backward.padding'
    | 'slidemenu.backward.transitionDuration'
    | 'slidemenu.backwardIcon.color'
    | 'slidemenu.backwardIcon.margin'
    | 'slidemenu.backwardIcon.size'
    | 'slidemenu.icon.activeColor'
    | 'slidemenu.icon.color'
    | 'slidemenu.icon.focusColor'
    | 'slidemenu.icon.hoverColor'
    | 'slidemenu.icon.size'
    | 'slidemenu.item.activeBackground'
    | 'slidemenu.item.activeColor'
    | 'slidemenu.item.background'
    | 'slidemenu.item.borderRadius'
    | 'slidemenu.item.color'
    | 'slidemenu.item.disabledOpacity'
    | 'slidemenu.item.focusBackground'
    | 'slidemenu.item.focusColor'
    | 'slidemenu.item.focusRing.color'
    | 'slidemenu.item.focusRing.offset'
    | 'slidemenu.item.focusRing.style'
    | 'slidemenu.item.focusRing.width'
    | 'slidemenu.item.gap'
    | 'slidemenu.item.hoverBackground'
    | 'slidemenu.item.hoverColor'
    | 'slidemenu.item.padding'
    | 'slidemenu.item.transitionDuration'
    | 'slidemenu.label.color'
    | 'slidemenu.root.background'
    | 'slidemenu.root.borderColor'
    | 'slidemenu.root.borderRadius'
    | 'slidemenu.root.color'
    | 'slidemenu.root.padding'
    | 'slidemenu.root.shadow'
    | 'slidemenu.separator.borderColor'
    | 'slidemenu.separator.margin'
    | 'slidemenu.submenu.background'
    | 'slidemenu.submenu.borderColor'
    | 'slidemenu.submenu.borderRadius'
    | 'slidemenu.submenu.color'
    | 'slidemenu.submenu.padding'
    | 'slidemenu.submenu.shadow'
    | 'slidemenu.submenuIcon.activeColor'
    | 'slidemenu.submenuIcon.color'
    | 'slidemenu.submenuIcon.focusColor'
    | 'slidemenu.submenuIcon.hoverColor'
    | 'slidemenu.submenuIcon.size'
    | 'slider.handle.activeBackground'
    | 'slider.handle.activeBorderColor'
    | 'slider.handle.background'
    | 'slider.handle.borderColor'
    | 'slider.handle.borderRadius'
    | 'slider.handle.focusRing.color'
    | 'slider.handle.focusRing.offset'
    | 'slider.handle.focusRing.style'
    | 'slider.handle.focusRing.width'
    | 'slider.handle.focusShadow'
    | 'slider.handle.height'
    | 'slider.handle.hoverBackground'
    | 'slider.handle.hoverBorderColor'
    | 'slider.handle.width'
    | 'slider.range.background'
    | 'slider.range.hoverBackground'
    | 'slider.root.background'
    | 'slider.root.borderRadius'
    | 'slider.root.disabledOpacity'
    | 'slider.root.hoverBackground'
    | 'slider.root.size'
    | 'slider.root.transitionDuration'
    | 'spacing.content'
    | 'spacing.inline'
    | 'speeddial.action.activeBackground'
    | 'speeddial.action.activeColor'
    | 'speeddial.action.background'
    | 'speeddial.action.borderRadius'
    | 'speeddial.action.color'
    | 'speeddial.action.disabledOpacity'
    | 'speeddial.action.focusBackground'
    | 'speeddial.action.focusColor'
    | 'speeddial.action.focusRing.color'
    | 'speeddial.action.focusRing.offset'
    | 'speeddial.action.focusRing.style'
    | 'speeddial.action.focusRing.width'
    | 'speeddial.action.hoverBackground'
    | 'speeddial.action.hoverColor'
    | 'speeddial.action.size'
    | 'speeddial.action.transitionDuration'
    | 'speeddial.actionIcon.color'
    | 'speeddial.actionIcon.size'
    | 'speeddial.button.activeBackground'
    | 'speeddial.button.activeColor'
    | 'speeddial.button.background'
    | 'speeddial.button.borderRadius'
    | 'speeddial.button.color'
    | 'speeddial.button.focusRing.color'
    | 'speeddial.button.focusRing.offset'
    | 'speeddial.button.focusRing.style'
    | 'speeddial.button.focusRing.width'
    | 'speeddial.button.hoverBackground'
    | 'speeddial.button.hoverColor'
    | 'speeddial.button.iconSize'
    | 'speeddial.button.openedBackground'
    | 'speeddial.button.openedColor'
    | 'speeddial.button.size'
    | 'speeddial.button.transitionDuration'
    | 'speeddial.item.opacityDuration'
    | 'speeddial.item.transformDuration'
    | 'speeddial.mask.background'
    | 'speeddial.mask.borderRadius'
    | 'speeddial.menu.gap'
    | 'speeddial.root.disabledOpacity'
    | 'speeddial.root.gap'
    | 'splitbutton.button.activeBackground'
    | 'splitbutton.button.activeColor'
    | 'splitbutton.button.background'
    | 'splitbutton.button.color'
    | 'splitbutton.button.hoverBackground'
    | 'splitbutton.menuButton.width'
    | 'splitbutton.panel.background'
    | 'splitbutton.panel.borderColor'
    | 'splitbutton.panel.borderRadius'
    | 'splitbutton.panel.color'
    | 'splitbutton.panel.padding'
    | 'splitbutton.panel.shadow'
    | 'splitbutton.root.borderRadius'
    | 'splitbutton.root.disabledOpacity'
    | 'splitter.gutter.activeBackground'
    | 'splitter.gutter.background'
    | 'splitter.gutter.hoverBackground'
    | 'splitter.gutter.transitionDuration'
    | 'splitter.handle.activeBackground'
    | 'splitter.handle.background'
    | 'splitter.handle.borderRadius'
    | 'splitter.handle.focusBackground'
    | 'splitter.handle.focusShadow'
    | 'splitter.handle.hoverBackground'
    | 'splitter.handle.length'
    | 'splitter.panel.background'
    | 'splitter.panel.color'
    | 'splitter.root.background'
    | 'splitter.root.borderColor'
    | 'splitter.root.borderRadius'
    | 'splitter.root.borderWidth'
    | 'splitter.root.color'
    | 'stepper.action.background'
    | 'stepper.action.borderRadius'
    | 'stepper.action.color'
    | 'stepper.action.focusRing.color'
    | 'stepper.action.focusRing.offset'
    | 'stepper.action.focusRing.style'
    | 'stepper.action.focusRing.width'
    | 'stepper.action.gap'
    | 'stepper.action.hoverBackground'
    | 'stepper.action.hoverColor'
    | 'stepper.action.padding'
    | 'stepper.action.transitionDuration'
    | 'stepper.content.background'
    | 'stepper.content.color'
    | 'stepper.content.lastVerticalPadding'
    | 'stepper.content.padding'
    | 'stepper.content.verticalPadding'
    | 'stepper.end.color'
    | 'stepper.end.padding'
    | 'stepper.header.disabledOpacity'
    | 'stepper.header.padding'
    | 'stepper.nav.gap'
    | 'stepper.nav.padding'
    | 'stepper.number.activeBackground'
    | 'stepper.number.activeBorderColor'
    | 'stepper.number.activeColor'
    | 'stepper.number.background'
    | 'stepper.number.borderColor'
    | 'stepper.number.borderRadius'
    | 'stepper.number.borderWidth'
    | 'stepper.number.color'
    | 'stepper.number.completedBackground'
    | 'stepper.number.completedBorderColor'
    | 'stepper.number.completedColor'
    | 'stepper.number.fontSize'
    | 'stepper.number.fontWeight'
    | 'stepper.number.size'
    | 'stepper.panels.background'
    | 'stepper.panels.borderRadius'
    | 'stepper.panels.color'
    | 'stepper.panels.padding'
    | 'stepper.root.color'
    | 'stepper.separator.color'
    | 'stepper.separator.completedColor'
    | 'stepper.separator.horizontalMargin'
    | 'stepper.separator.size'
    | 'stepper.separator.verticalMargin'
    | 'stepper.start.color'
    | 'stepper.start.padding'
    | 'stepper.title.activeColor'
    | 'stepper.title.color'
    | 'stepper.title.completedColor'
    | 'stepper.title.fontSize'
    | 'stepper.title.fontWeight'
    | 'stepper.title.hoverColor'
    | 'steps.connector.color'
    | 'steps.connector.offset'
    | 'steps.connector.width'
    | 'steps.icon.activeColor'
    | 'steps.icon.color'
    | 'steps.icon.focusColor'
    | 'steps.icon.hoverColor'
    | 'steps.icon.size'
    | 'steps.item.activeBackground'
    | 'steps.item.activeColor'
    | 'steps.item.background'
    | 'steps.item.borderRadius'
    | 'steps.item.color'
    | 'steps.item.disabledOpacity'
    | 'steps.item.focusBackground'
    | 'steps.item.focusColor'
    | 'steps.item.focusRing.color'
    | 'steps.item.focusRing.offset'
    | 'steps.item.focusRing.style'
    | 'steps.item.focusRing.width'
    | 'steps.item.gap'
    | 'steps.item.hoverBackground'
    | 'steps.item.hoverColor'
    | 'steps.item.padding'
    | 'steps.item.transitionDuration'
    | 'steps.label.activeColor'
    | 'steps.label.activeFontWeight'
    | 'steps.label.color'
    | 'steps.label.fontWeight'
    | 'steps.label.marginTop'
    | 'steps.number.activeBackground'
    | 'steps.number.activeBorderColor'
    | 'steps.number.activeColor'
    | 'steps.number.background'
    | 'steps.number.borderColor'
    | 'steps.number.borderRadius'
    | 'steps.number.color'
    | 'steps.number.fontSize'
    | 'steps.number.hoverBackground'
    | 'steps.number.hoverBorderColor'
    | 'steps.number.hoverColor'
    | 'steps.number.size'
    | 'steps.root.background'
    | 'steps.root.color'
    | 'steps.root.padding'
    | 'surface.0'
    | 'surface.100'
    | 'surface.200'
    | 'surface.300'
    | 'surface.400'
    | 'surface.50'
    | 'surface.500'
    | 'surface.600'
    | 'surface.700'
    | 'surface.800'
    | 'surface.900'
    | 'surface.950'
    | 'surface.border'
    | 'surface.card'
    | 'surface.ground'
    | 'surface.overlay'
    | 'tabmenu.icon.activeColor'
    | 'tabmenu.icon.color'
    | 'tabmenu.icon.focusColor'
    | 'tabmenu.icon.hoverColor'
    | 'tabmenu.icon.size'
    | 'tabmenu.inkbar.background'
    | 'tabmenu.inkbar.borderRadius'
    | 'tabmenu.inkbar.height'
    | 'tabmenu.inkbar.transitionDuration'
    | 'tabmenu.item.activeBackground'
    | 'tabmenu.item.activeBorderColor'
    | 'tabmenu.item.activeColor'
    | 'tabmenu.item.background'
    | 'tabmenu.item.borderColor'
    | 'tabmenu.item.borderRadius'
    | 'tabmenu.item.color'
    | 'tabmenu.item.disabledOpacity'
    | 'tabmenu.item.focusBackground'
    | 'tabmenu.item.focusColor'
    | 'tabmenu.item.focusRing.color'
    | 'tabmenu.item.focusRing.offset'
    | 'tabmenu.item.focusRing.style'
    | 'tabmenu.item.focusRing.width'
    | 'tabmenu.item.fontWeight'
    | 'tabmenu.item.gap'
    | 'tabmenu.item.hoverBackground'
    | 'tabmenu.item.hoverBorderColor'
    | 'tabmenu.item.hoverColor'
    | 'tabmenu.item.padding'
    | 'tabmenu.item.pressedBackground'
    | 'tabmenu.item.pressedColor'
    | 'tabmenu.item.transitionDuration'
    | 'tabmenu.label.color'
    | 'tabmenu.root.background'
    | 'tabmenu.root.borderColor'
    | 'tabmenu.root.borderWidth'
    | 'tabmenu.root.color'
    | 'tabview.closeIcon.color'
    | 'tabview.closeIcon.focusShadow'
    | 'tabview.closeIcon.hoverColor'
    | 'tabview.header.background'
    | 'tabview.header.borderColor'
    | 'tabview.header.borderRadius'
    | 'tabview.header.color'
    | 'tabview.header.disabledOpacity'
    | 'tabview.header.focusShadow'
    | 'tabview.header.fontWeight'
    | 'tabview.header.gap'
    | 'tabview.header.hoverBackground'
    | 'tabview.header.hoverColor'
    | 'tabview.header.padding'
    | 'tabview.header.selectedBackground'
    | 'tabview.header.selectedBorderColor'
    | 'tabview.header.selectedColor'
    | 'tabview.header.transitionDuration'
    | 'tabview.inkbar.background'
    | 'tabview.inkbar.height'
    | 'tabview.inkbar.transitionDuration'
    | 'tabview.nav.background'
    | 'tabview.nav.borderColor'
    | 'tabview.nav.borderWidth'
    | 'tabview.nav.gap'
    | 'tabview.nav.padding'
    | 'tabview.navButton.background'
    | 'tabview.navButton.color'
    | 'tabview.navButton.focusShadow'
    | 'tabview.navButton.hoverBackground'
    | 'tabview.navButton.hoverColor'
    | 'tabview.navButton.width'
    | 'tabview.panels.background'
    | 'tabview.panels.borderRadius'
    | 'tabview.panels.color'
    | 'tabview.panels.padding'
    | 'tabview.root.borderRadius'
    | 'tabview.root.color'
    | 'tag.contrast.background'
    | 'tag.contrast.color'
    | 'tag.danger.background'
    | 'tag.danger.color'
    | 'tag.icon.color'
    | 'tag.icon.size'
    | 'tag.info.background'
    | 'tag.info.color'
    | 'tag.label.color'
    | 'tag.root.background'
    | 'tag.root.borderRadius'
    | 'tag.root.color'
    | 'tag.root.fontSize'
    | 'tag.root.fontWeight'
    | 'tag.root.gap'
    | 'tag.root.padding'
    | 'tag.root.roundedBorderRadius'
    | 'tag.secondary.background'
    | 'tag.secondary.color'
    | 'tag.success.background'
    | 'tag.success.color'
    | 'tag.warning.background'
    | 'tag.warning.color'
    | 'terminal.command.color'
    | 'terminal.content.color'
    | 'terminal.content.margin'
    | 'terminal.input.background'
    | 'terminal.input.caretColor'
    | 'terminal.input.color'
    | 'terminal.input.padding'
    | 'terminal.input.placeholderColor'
    | 'terminal.prompt.color'
    | 'terminal.prompt.fontWeight'
    | 'terminal.response.color'
    | 'terminal.response.margin'
    | 'terminal.root.background'
    | 'terminal.root.borderColor'
    | 'terminal.root.borderRadius'
    | 'terminal.root.color'
    | 'terminal.root.focusBorderColor'
    | 'terminal.root.focusRing.color'
    | 'terminal.root.focusRing.offset'
    | 'terminal.root.focusRing.style'
    | 'terminal.root.focusRing.width'
    | 'terminal.root.fontFamily'
    | 'terminal.root.fontSize'
    | 'terminal.root.lineHeight'
    | 'terminal.root.padding'
    | 'terminal.root.transitionDuration'
    | 'terminal.welcomeMessage.color'
    | 'terminal.welcomeMessage.margin'
    | 'text.color'
    | 'text.mutedColor'
    | 'tieredmenu.icon.activeColor'
    | 'tieredmenu.icon.color'
    | 'tieredmenu.icon.focusColor'
    | 'tieredmenu.icon.hoverColor'
    | 'tieredmenu.icon.size'
    | 'tieredmenu.item.activeBackground'
    | 'tieredmenu.item.activeColor'
    | 'tieredmenu.item.background'
    | 'tieredmenu.item.borderRadius'
    | 'tieredmenu.item.color'
    | 'tieredmenu.item.disabledOpacity'
    | 'tieredmenu.item.focusBackground'
    | 'tieredmenu.item.focusColor'
    | 'tieredmenu.item.focusRing.color'
    | 'tieredmenu.item.focusRing.offset'
    | 'tieredmenu.item.focusRing.style'
    | 'tieredmenu.item.focusRing.width'
    | 'tieredmenu.item.gap'
    | 'tieredmenu.item.hoverBackground'
    | 'tieredmenu.item.hoverColor'
    | 'tieredmenu.item.padding'
    | 'tieredmenu.item.transitionDuration'
    | 'tieredmenu.label.color'
    | 'tieredmenu.root.background'
    | 'tieredmenu.root.borderColor'
    | 'tieredmenu.root.borderRadius'
    | 'tieredmenu.root.color'
    | 'tieredmenu.root.padding'
    | 'tieredmenu.root.shadow'
    | 'tieredmenu.root.width'
    | 'tieredmenu.separator.borderColor'
    | 'tieredmenu.separator.margin'
    | 'tieredmenu.submenu.background'
    | 'tieredmenu.submenu.borderColor'
    | 'tieredmenu.submenu.borderRadius'
    | 'tieredmenu.submenu.color'
    | 'tieredmenu.submenu.padding'
    | 'tieredmenu.submenu.shadow'
    | 'tieredmenu.submenuIcon.activeColor'
    | 'tieredmenu.submenuIcon.color'
    | 'tieredmenu.submenuIcon.focusColor'
    | 'tieredmenu.submenuIcon.hoverColor'
    | 'tieredmenu.submenuIcon.size'
    | 'timeline.connector.color'
    | 'timeline.connector.size'
    | 'timeline.content.color'
    | 'timeline.content.horizontalPadding'
    | 'timeline.content.padding'
    | 'timeline.event.minHeight'
    | 'timeline.marker.background'
    | 'timeline.marker.borderColor'
    | 'timeline.marker.borderRadius'
    | 'timeline.marker.borderWidth'
    | 'timeline.marker.color'
    | 'timeline.marker.size'
    | 'timeline.opposite.color'
    | 'timeline.opposite.horizontalPadding'
    | 'timeline.opposite.padding'
    | 'timeline.root.color'
    | 'toast.closeButton.activeBackground'
    | 'toast.closeButton.activeColor'
    | 'toast.closeButton.background'
    | 'toast.closeButton.borderRadius'
    | 'toast.closeButton.color'
    | 'toast.closeButton.disabledOpacity'
    | 'toast.closeButton.focusRing.color'
    | 'toast.closeButton.focusRing.offset'
    | 'toast.closeButton.focusRing.style'
    | 'toast.closeButton.focusRing.width'
    | 'toast.closeButton.hoverBackground'
    | 'toast.closeButton.hoverColor'
    | 'toast.closeButton.size'
    | 'toast.closeButton.transitionDuration'
    | 'toast.closeIcon.color'
    | 'toast.closeIcon.size'
    | 'toast.content.gap'
    | 'toast.content.padding'
    | 'toast.contrast.background'
    | 'toast.contrast.borderColor'
    | 'toast.contrast.closeButton.activeBackground'
    | 'toast.contrast.closeButton.hoverBackground'
    | 'toast.contrast.color'
    | 'toast.detail.color'
    | 'toast.detail.fontSize'
    | 'toast.detail.margin'
    | 'toast.error.background'
    | 'toast.error.borderColor'
    | 'toast.error.closeButton.activeBackground'
    | 'toast.error.closeButton.hoverBackground'
    | 'toast.error.color'
    | 'toast.icon.color'
    | 'toast.icon.size'
    | 'toast.info.background'
    | 'toast.info.borderColor'
    | 'toast.info.closeButton.activeBackground'
    | 'toast.info.closeButton.hoverBackground'
    | 'toast.info.color'
    | 'toast.message.borderRadius'
    | 'toast.message.borderWidth'
    | 'toast.message.margin'
    | 'toast.message.shadow'
    | 'toast.root.maxWidth'
    | 'toast.secondary.background'
    | 'toast.secondary.borderColor'
    | 'toast.secondary.closeButton.activeBackground'
    | 'toast.secondary.closeButton.hoverBackground'
    | 'toast.secondary.color'
    | 'toast.success.background'
    | 'toast.success.borderColor'
    | 'toast.success.closeButton.activeBackground'
    | 'toast.success.closeButton.hoverBackground'
    | 'toast.success.color'
    | 'toast.summary.color'
    | 'toast.summary.fontSize'
    | 'toast.summary.fontWeight'
    | 'toast.warn.background'
    | 'toast.warn.borderColor'
    | 'toast.warn.closeButton.activeBackground'
    | 'toast.warn.closeButton.hoverBackground'
    | 'toast.warn.color'
    | 'toggleButton.icon.color'
    | 'toggleButton.icon.gap'
    | 'toggleButton.icon.selectedColor'
    | 'toggleButton.icon.selectedHoverColor'
    | 'toggleButton.icon.size'
    | 'toggleButton.label.color'
    | 'toggleButton.label.fontWeight'
    | 'toggleButton.label.hoverColor'
    | 'toggleButton.label.selectedColor'
    | 'toggleButton.label.selectedHoverColor'
    | 'toggleButton.root.background'
    | 'toggleButton.root.borderColor'
    | 'toggleButton.root.borderRadius'
    | 'toggleButton.root.color'
    | 'toggleButton.root.disabledOpacity'
    | 'toggleButton.root.focusBorderColor'
    | 'toggleButton.root.focusRing.color'
    | 'toggleButton.root.focusRing.offset'
    | 'toggleButton.root.focusRing.style'
    | 'toggleButton.root.focusRing.width'
    | 'toggleButton.root.hoverBackground'
    | 'toggleButton.root.hoverBorderColor'
    | 'toggleButton.root.invalidBorderColor'
    | 'toggleButton.root.paddingX'
    | 'toggleButton.root.paddingY'
    | 'toggleButton.root.selectedBackground'
    | 'toggleButton.root.selectedBorderColor'
    | 'toggleButton.root.selectedColor'
    | 'toggleButton.root.selectedHoverBackground'
    | 'toggleButton.root.selectedHoverBorderColor'
    | 'toggleButton.root.selectedHoverColor'
    | 'toolbar.center.gap'
    | 'toolbar.end.gap'
    | 'toolbar.root.background'
    | 'toolbar.root.borderColor'
    | 'toolbar.root.borderRadius'
    | 'toolbar.root.borderWidth'
    | 'toolbar.root.color'
    | 'toolbar.root.gap'
    | 'toolbar.root.padding'
    | 'toolbar.start.gap'
    | 'tooltip.arrow.color'
    | 'tooltip.arrow.depth'
    | 'tooltip.arrow.display'
    | 'tooltip.arrow.offset'
    | 'tooltip.arrow.thickness'
    | 'tooltip.root.background'
    | 'tooltip.root.borderColor'
    | 'tooltip.root.borderRadius'
    | 'tooltip.root.borderWidth'
    | 'tooltip.root.color'
    | 'tooltip.root.shadow'
    | 'tooltip.text.fontSize'
    | 'tooltip.text.padding'
    | 'transitionDuration'
    | 'tree.checkbox.background'
    | 'tree.checkbox.borderColor'
    | 'tree.checkbox.borderRadius'
    | 'tree.checkbox.checkedBackground'
    | 'tree.checkbox.checkedBorderColor'
    | 'tree.checkbox.checkedColor'
    | 'tree.checkbox.checkedHoverBackground'
    | 'tree.checkbox.checkedHoverBorderColor'
    | 'tree.checkbox.color'
    | 'tree.checkbox.disabledOpacity'
    | 'tree.checkbox.focusRing.color'
    | 'tree.checkbox.focusRing.offset'
    | 'tree.checkbox.focusRing.style'
    | 'tree.checkbox.focusRing.width'
    | 'tree.checkbox.hoverBorderColor'
    | 'tree.checkbox.iconSize'
    | 'tree.checkbox.size'
    | 'tree.children.indent'
    | 'tree.droppoint.activeBackground'
    | 'tree.droppoint.background'
    | 'tree.droppoint.size'
    | 'tree.emptyMessage.color'
    | 'tree.emptyMessage.paddingX'
    | 'tree.emptyMessage.paddingY'
    | 'tree.filter.background'
    | 'tree.filter.borderColor'
    | 'tree.filter.borderRadius'
    | 'tree.filter.color'
    | 'tree.filter.disabledOpacity'
    | 'tree.filter.focusBorderColor'
    | 'tree.filter.focusRing.color'
    | 'tree.filter.focusRing.offset'
    | 'tree.filter.focusRing.style'
    | 'tree.filter.focusRing.width'
    | 'tree.filter.hoverBorderColor'
    | 'tree.filter.iconColor'
    | 'tree.filter.paddingX'
    | 'tree.filter.paddingY'
    | 'tree.filter.placeholderColor'
    | 'tree.filterContainer.marginBottom'
    | 'tree.footer.background'
    | 'tree.footer.borderColor'
    | 'tree.footer.color'
    | 'tree.footer.fontWeight'
    | 'tree.footer.paddingX'
    | 'tree.footer.paddingY'
    | 'tree.header.background'
    | 'tree.header.borderColor'
    | 'tree.header.color'
    | 'tree.header.fontWeight'
    | 'tree.header.paddingX'
    | 'tree.header.paddingY'
    | 'tree.loading.background'
    | 'tree.loading.color'
    | 'tree.loading.iconSize'
    | 'tree.node.background'
    | 'tree.node.borderRadius'
    | 'tree.node.color'
    | 'tree.node.disabledColor'
    | 'tree.node.dragoverBackground'
    | 'tree.node.dragoverColor'
    | 'tree.node.focusBackground'
    | 'tree.node.focusColor'
    | 'tree.node.focusRing.color'
    | 'tree.node.focusRing.offset'
    | 'tree.node.focusRing.style'
    | 'tree.node.focusRing.width'
    | 'tree.node.gap'
    | 'tree.node.hoverBackground'
    | 'tree.node.hoverColor'
    | 'tree.node.paddingX'
    | 'tree.node.paddingY'
    | 'tree.node.selectedBackground'
    | 'tree.node.selectedColor'
    | 'tree.node.selectedFocusBackground'
    | 'tree.node.selectedHoverBackground'
    | 'tree.nodeIcon.color'
    | 'tree.nodeIcon.selectedColor'
    | 'tree.nodeIcon.size'
    | 'tree.partialCheckbox.background'
    | 'tree.partialCheckbox.borderColor'
    | 'tree.partialCheckbox.color'
    | 'tree.root.background'
    | 'tree.root.borderColor'
    | 'tree.root.borderRadius'
    | 'tree.root.borderWidth'
    | 'tree.root.color'
    | 'tree.root.disabledOpacity'
    | 'tree.root.emptySectionScale'
    | 'tree.root.padding'
    | 'tree.toggler.background'
    | 'tree.toggler.borderRadius'
    | 'tree.toggler.color'
    | 'tree.toggler.focusRing.color'
    | 'tree.toggler.focusRing.offset'
    | 'tree.toggler.focusRing.style'
    | 'tree.toggler.focusRing.width'
    | 'tree.toggler.hoverBackground'
    | 'tree.toggler.hoverColor'
    | 'tree.toggler.size'
    | 'treeselect.checkbox.background'
    | 'treeselect.checkbox.borderColor'
    | 'treeselect.checkbox.borderRadius'
    | 'treeselect.checkbox.checkedBackground'
    | 'treeselect.checkbox.checkedBorderColor'
    | 'treeselect.checkbox.checkedColor'
    | 'treeselect.checkbox.checkedHoverBackground'
    | 'treeselect.checkbox.checkedHoverBorderColor'
    | 'treeselect.checkbox.color'
    | 'treeselect.checkbox.disabledOpacity'
    | 'treeselect.checkbox.filledBackground'
    | 'treeselect.checkbox.focusBorderColor'
    | 'treeselect.checkbox.focusRing.color'
    | 'treeselect.checkbox.focusRing.offset'
    | 'treeselect.checkbox.focusRing.style'
    | 'treeselect.checkbox.focusRing.width'
    | 'treeselect.checkbox.height'
    | 'treeselect.checkbox.hoverBorderColor'
    | 'treeselect.checkbox.invalidBorderColor'
    | 'treeselect.checkbox.transitionDuration'
    | 'treeselect.checkbox.width'
    | 'treeselect.closeButton.borderRadius'
    | 'treeselect.closeButton.color'
    | 'treeselect.closeButton.focusRing.color'
    | 'treeselect.closeButton.focusRing.offset'
    | 'treeselect.closeButton.focusRing.style'
    | 'treeselect.closeButton.focusRing.width'
    | 'treeselect.closeButton.hoverBackground'
    | 'treeselect.closeButton.hoverColor'
    | 'treeselect.closeButton.size'
    | 'treeselect.emptyMessage.color'
    | 'treeselect.emptyMessage.paddingX'
    | 'treeselect.emptyMessage.paddingY'
    | 'treeselect.filter.background'
    | 'treeselect.filter.borderColor'
    | 'treeselect.filter.borderRadius'
    | 'treeselect.filter.color'
    | 'treeselect.filter.disabledOpacity'
    | 'treeselect.filter.filledBackground'
    | 'treeselect.filter.focusBorderColor'
    | 'treeselect.filter.focusRing.color'
    | 'treeselect.filter.focusRing.offset'
    | 'treeselect.filter.focusRing.style'
    | 'treeselect.filter.focusRing.width'
    | 'treeselect.filter.hoverBorderColor'
    | 'treeselect.filter.iconColor'
    | 'treeselect.filter.invalidBorderColor'
    | 'treeselect.filter.paddingX'
    | 'treeselect.filter.paddingY'
    | 'treeselect.filter.placeholderColor'
    | 'treeselect.filter.transitionDuration'
    | 'treeselect.header.background'
    | 'treeselect.header.borderColor'
    | 'treeselect.header.color'
    | 'treeselect.header.gap'
    | 'treeselect.header.padding'
    | 'treeselect.label.clearance'
    | 'treeselect.label.color'
    | 'treeselect.label.paddingX'
    | 'treeselect.label.paddingY'
    | 'treeselect.label.placeholderColor'
    | 'treeselect.node.background'
    | 'treeselect.node.borderRadius'
    | 'treeselect.node.color'
    | 'treeselect.node.disabledOpacity'
    | 'treeselect.node.focusBackground'
    | 'treeselect.node.focusColor'
    | 'treeselect.node.gap'
    | 'treeselect.node.hoverBackground'
    | 'treeselect.node.hoverColor'
    | 'treeselect.node.legacyFocusShadow'
    | 'treeselect.node.paddingX'
    | 'treeselect.node.paddingY'
    | 'treeselect.node.selectedBackground'
    | 'treeselect.node.selectedColor'
    | 'treeselect.node.selectedFocusBackground'
    | 'treeselect.node.selectedFocusColor'
    | 'treeselect.node.selectedHoverBackground'
    | 'treeselect.node.selectedHoverColor'
    | 'treeselect.nodeIcon.color'
    | 'treeselect.nodeIcon.selectedColor'
    | 'treeselect.panel.background'
    | 'treeselect.panel.borderColor'
    | 'treeselect.panel.borderRadius'
    | 'treeselect.panel.color'
    | 'treeselect.panel.padding'
    | 'treeselect.panel.shadow'
    | 'treeselect.root.background'
    | 'treeselect.root.borderColor'
    | 'treeselect.root.borderRadius'
    | 'treeselect.root.color'
    | 'treeselect.root.disabledOpacity'
    | 'treeselect.root.filledBackground'
    | 'treeselect.root.filledFocusBackground'
    | 'treeselect.root.filledInvalidFocusShadow'
    | 'treeselect.root.filledInvalidKeyboardOutline'
    | 'treeselect.root.focusBorderColor'
    | 'treeselect.root.focusRing.color'
    | 'treeselect.root.focusRing.offset'
    | 'treeselect.root.focusRing.style'
    | 'treeselect.root.focusRing.width'
    | 'treeselect.root.focusShadow'
    | 'treeselect.root.hoverBorderColor'
    | 'treeselect.root.invalidBorderColor'
    | 'treeselect.root.invalidFocusShadow'
    | 'treeselect.root.invalidKeyboardOutline'
    | 'treeselect.root.transitionDuration'
    | 'treeselect.toggler.borderRadius'
    | 'treeselect.toggler.color'
    | 'treeselect.toggler.focusRing.color'
    | 'treeselect.toggler.focusRing.offset'
    | 'treeselect.toggler.focusRing.style'
    | 'treeselect.toggler.focusRing.width'
    | 'treeselect.toggler.hoverBackground'
    | 'treeselect.toggler.hoverColor'
    | 'treeselect.toggler.size'
    | 'treeselect.token.background'
    | 'treeselect.token.borderRadius'
    | 'treeselect.token.color'
    | 'treeselect.token.gap'
    | 'treeselect.token.margin'
    | 'treeselect.token.paddingX'
    | 'treeselect.token.paddingY'
    | 'treeselect.tree.indent'
    | 'treeselect.tree.padding'
    | 'treeselect.trigger.color'
    | 'treeselect.trigger.width'
    | 'treetable.cell.borderColor'
    | 'treetable.cell.borderWidth'
    | 'treetable.cell.editingBackground'
    | 'treetable.cell.focusRing.color'
    | 'treetable.cell.focusRing.offset'
    | 'treetable.cell.focusRing.style'
    | 'treetable.cell.focusRing.width'
    | 'treetable.cell.hoverBackground'
    | 'treetable.cell.hoverColor'
    | 'treetable.cell.paddingX'
    | 'treetable.cell.paddingY'
    | 'treetable.checkbox.background'
    | 'treetable.checkbox.borderColor'
    | 'treetable.checkbox.borderRadius'
    | 'treetable.checkbox.checkedBackground'
    | 'treetable.checkbox.checkedBorderColor'
    | 'treetable.checkbox.checkedColor'
    | 'treetable.checkbox.checkedHoverBackground'
    | 'treetable.checkbox.checkedHoverBorderColor'
    | 'treetable.checkbox.color'
    | 'treetable.checkbox.disabledOpacity'
    | 'treetable.checkbox.focusRing.color'
    | 'treetable.checkbox.focusRing.offset'
    | 'treetable.checkbox.focusRing.style'
    | 'treetable.checkbox.focusRing.width'
    | 'treetable.checkbox.hoverBorderColor'
    | 'treetable.checkbox.iconSize'
    | 'treetable.checkbox.size'
    | 'treetable.columnHeader.background'
    | 'treetable.columnHeader.borderColor'
    | 'treetable.columnHeader.color'
    | 'treetable.columnHeader.focusRing.color'
    | 'treetable.columnHeader.focusRing.offset'
    | 'treetable.columnHeader.focusRing.style'
    | 'treetable.columnHeader.focusRing.width'
    | 'treetable.columnHeader.fontWeight'
    | 'treetable.columnHeader.gap'
    | 'treetable.columnHeader.hoverBackground'
    | 'treetable.columnHeader.hoverColor'
    | 'treetable.columnHeader.paddingX'
    | 'treetable.columnHeader.paddingY'
    | 'treetable.columnHeader.selectedBackground'
    | 'treetable.columnHeader.selectedColor'
    | 'treetable.columnHeader.selectedHoverBackground'
    | 'treetable.columnResize.color'
    | 'treetable.emptyMessage.color'
    | 'treetable.emptyMessage.paddingX'
    | 'treetable.emptyMessage.paddingY'
    | 'treetable.filter.background'
    | 'treetable.filter.borderColor'
    | 'treetable.filter.borderRadius'
    | 'treetable.filter.color'
    | 'treetable.filter.disabledOpacity'
    | 'treetable.filter.focusBorderColor'
    | 'treetable.filter.focusRing.color'
    | 'treetable.filter.focusRing.offset'
    | 'treetable.filter.focusRing.style'
    | 'treetable.filter.focusRing.width'
    | 'treetable.filter.hoverBorderColor'
    | 'treetable.filter.paddingX'
    | 'treetable.filter.paddingY'
    | 'treetable.filter.placeholderColor'
    | 'treetable.footer.background'
    | 'treetable.footer.borderColor'
    | 'treetable.footer.color'
    | 'treetable.footer.fontWeight'
    | 'treetable.footer.paddingX'
    | 'treetable.footer.paddingY'
    | 'treetable.header.background'
    | 'treetable.header.borderColor'
    | 'treetable.header.color'
    | 'treetable.header.fontWeight'
    | 'treetable.header.paddingX'
    | 'treetable.header.paddingY'
    | 'treetable.loading.background'
    | 'treetable.loading.color'
    | 'treetable.loading.iconSize'
    | 'treetable.partialCheckbox.background'
    | 'treetable.partialCheckbox.borderColor'
    | 'treetable.partialCheckbox.color'
    | 'treetable.reorderIndicator.color'
    | 'treetable.root.background'
    | 'treetable.root.borderColor'
    | 'treetable.root.borderRadius'
    | 'treetable.root.borderWidth'
    | 'treetable.root.color'
    | 'treetable.row.background'
    | 'treetable.row.borderColor'
    | 'treetable.row.color'
    | 'treetable.row.focusBackground'
    | 'treetable.row.focusRing.color'
    | 'treetable.row.focusRing.offset'
    | 'treetable.row.focusRing.style'
    | 'treetable.row.focusRing.width'
    | 'treetable.row.hoverBackground'
    | 'treetable.row.hoverColor'
    | 'treetable.row.selectedBackground'
    | 'treetable.row.selectedColor'
    | 'treetable.row.selectedFocusBackground'
    | 'treetable.row.selectedHoverBackground'
    | 'treetable.row.stripedBackground'
    | 'treetable.sortBadge.background'
    | 'treetable.sortBadge.borderRadius'
    | 'treetable.sortBadge.color'
    | 'treetable.sortBadge.size'
    | 'treetable.sortIcon.color'
    | 'treetable.sortIcon.selectedColor'
    | 'treetable.sortIcon.size'
    | 'treetable.toggler.background'
    | 'treetable.toggler.borderRadius'
    | 'treetable.toggler.color'
    | 'treetable.toggler.focusRing.color'
    | 'treetable.toggler.focusRing.offset'
    | 'treetable.toggler.focusRing.style'
    | 'treetable.toggler.focusRing.width'
    | 'treetable.toggler.hoverBackground'
    | 'treetable.toggler.hoverColor'
    | 'treetable.toggler.size'
    | 'tristatecheckbox.icon.customSelectedColor'
    | 'tristatecheckbox.icon.size'
    | 'tristatecheckbox.root.background'
    | 'tristatecheckbox.root.borderColor'
    | 'tristatecheckbox.root.borderRadius'
    | 'tristatecheckbox.root.checkedBackground'
    | 'tristatecheckbox.root.checkedBorderColor'
    | 'tristatecheckbox.root.checkedColor'
    | 'tristatecheckbox.root.checkedHoverBackground'
    | 'tristatecheckbox.root.checkedHoverBorderColor'
    | 'tristatecheckbox.root.color'
    | 'tristatecheckbox.root.disabledOpacity'
    | 'tristatecheckbox.root.filledBackground'
    | 'tristatecheckbox.root.focusBorderColor'
    | 'tristatecheckbox.root.focusRing.color'
    | 'tristatecheckbox.root.focusRing.offset'
    | 'tristatecheckbox.root.focusRing.style'
    | 'tristatecheckbox.root.focusRing.width'
    | 'tristatecheckbox.root.height'
    | 'tristatecheckbox.root.hoverBorderColor'
    | 'tristatecheckbox.root.invalidBorderColor'
    | 'tristatecheckbox.root.transitionDuration'
    | 'tristatecheckbox.root.width'
    | 'tristatecheckbox.unchecked.background'
    | 'tristatecheckbox.unchecked.borderColor'
    | 'tristatecheckbox.unchecked.color'
    | 'tristatecheckbox.unchecked.hoverBackground'
    | 'tristatecheckbox.unchecked.hoverBorderColor'
    | 'typography.componentFontSize'
    | 'typography.featureSettings'
    | 'typography.fontFamily'
    | 'typography.fontSize'
    | 'typography.variationSettings'
    | 'virtualscroller.content.background'
    | 'virtualscroller.content.color'
    | 'virtualscroller.loading.background'
    | 'virtualscroller.loading.color'
    | 'virtualscroller.loading.iconSize'
    | 'virtualscroller.root.background'
    | 'virtualscroller.root.borderColor'
    | 'virtualscroller.root.borderRadius'
    | 'virtualscroller.root.borderWidth'
    | 'virtualscroller.root.color'
    | 'virtualscroller.root.focusRing.color'
    | 'virtualscroller.root.focusRing.offset'
    | 'virtualscroller.root.focusRing.style'
    | 'virtualscroller.root.focusRing.width'
    | 'zinc.0'
    | 'zinc.100'
    | 'zinc.200'
    | 'zinc.300'
    | 'zinc.400'
    | 'zinc.50'
    | 'zinc.500'
    | 'zinc.600'
    | 'zinc.700'
    | 'zinc.800'
    | 'zinc.900'
    | 'zinc.950';
