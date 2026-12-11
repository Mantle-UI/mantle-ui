// Generated with scripts/generate-legacy-presets.mjs. Do not edit directly.
const legacyPresetOverrides = {
    colorScheme: 'dark',
    tokens: {
        components: {
            button: {
                root: {
                    borderRadius: '4px',
                    fontSize: '1rem',
                    iconGap: '0.5rem',
                    roundedRadius: '2rem',
                    raisedShadow: '0 3px 1px -2px rgba(0, 0, 0, 0.2), 0 2px 2px 0 rgba(0, 0, 0, 0.14), 0 1px 5px 0 rgba(0, 0, 0, 0.12)',
                    paddingX: '0.75rem',
                    paddingY: '0.5rem',
                    background: '{primary.color}',
                    borderWidth: '1px',
                    borderStyle: 'solid',
                    borderColor: '#c298d8',
                    color: '{primary.contrastColor}',
                    hoverBackground: '{primary.hoverColor}',
                    hoverColor: '#151515',
                    activeBackground: '{primary.activeColor}',
                    activeColor: '#151515',
                    fontWeight: 'normal',
                    gap: '0px',
                    iconOnlyWidth: '2.357rem',
                    iconOnlyPadding: '0.5rem 0',
                    focusShadow: '0 0 0 1px #f0e6f5',
                    focusOutline: '0 none'
                },
                small: { fontSize: '0.875rem', paddingX: '0.65625rem', paddingY: '0.4375rem' },
                large: { fontSize: '1.25rem', paddingX: '0.9375rem', paddingY: '0.625rem' },
                outlined: { background: 'transparent' },
                quiet: { color: '#c298d8', hoverBackground: 'rgba(194, 152, 216, 0.04)', hoverBorderColor: 'transparent' },
                text: { background: 'transparent', borderColor: 'transparent' },
                secondary: { quietHoverBackground: 'rgba(108, 117, 125, 0.04)', background: '#6c757d', color: '#ffffff', hoverBackground: '#5a6268', hoverColor: '#ffffff', activeBackground: '#545b62', activeColor: '#ffffff', quietColor: '#6c757d' },
                success: { quietHoverBackground: 'rgba(159, 218, 168, 0.04)', background: '#9fdaa8', color: '#151515', hoverBackground: '#78cc86', hoverColor: '#151515', activeBackground: '#5ac06c', activeColor: '#151515', quietColor: '#9fdaa8' },
                info: { quietHoverBackground: 'rgba(127, 216, 230, 0.04)', background: '#7fd8e6', color: '#151515', hoverBackground: '#4cc8db', hoverColor: '#151515', activeBackground: '#26bdd3', activeColor: '#151515', quietColor: '#7fd8e6' },
                warning: { quietHoverBackground: 'rgba(255, 224, 130, 0.04)', background: '#ffe082', color: '#151515', hoverBackground: '#ffd54f', hoverColor: '#151515', activeBackground: '#ffca28', activeColor: '#151515', quietColor: '#ffe082' },
                danger: { quietHoverBackground: 'rgba(241, 158, 166, 0.04)', background: '#f19ea6', color: '#151515', hoverBackground: '#e97984', hoverColor: '#151515', activeBackground: '#f75965', activeColor: '#151515', quietColor: '#f19ea6' },
                help: { quietHoverBackground: 'rgba(183, 162, 224, 0.04)', background: '#b7a2e0', color: '#151515', hoverBackground: '#9a7cd4', hoverColor: '#151515', activeBackground: '#845fca', activeColor: '#151515', quietColor: '#b7a2e0' },
                contrast: { background: '#ffffff', color: '#20262e', hoverBackground: '#d2d4d5', hoverColor: '#20262e', activeBackground: '#bcbec0', activeColor: '#20262e', quietColor: '#ffffff', quietHoverBackground: 'rgba(255, 255, 255, 0.04)' }
            },
            selectButton: { button: { invalidBorderColor: '#f19ea6' } },
            toggleButton: { root: { invalidBorderColor: '#f19ea6' } },
            inputtext: {
                root: {
                    background: '#20262e',
                    borderRadius: '4px',
                    color: 'rgba(255, 255, 255, 0.87)',
                    hoverBorderColor: '#3f4b5b',
                    focusBorderColor: '#c298d8',
                    focusShadow: '0 0 0 1px #f0e6f5',
                    filledBackground: '#3f4b5b',
                    invalidBorderColor: '#f19ea6',
                    invalidFocusShadow: '0 0 0 1px #f0e6f5',
                    placeholderColor: 'rgba(255, 255, 255, 0.6)'
                },
                small: { paddingX: '0.65625rem', paddingY: '0.4375rem', fontSize: '0.875rem' },
                large: { paddingX: '0.9375rem', paddingY: '0.625rem', fontSize: '1.25rem' }
            },
            dropdown: {
                root: {
                    background: '#20262e',
                    borderRadius: '4px',
                    hoverBorderColor: '#3f4b5b',
                    focusBorderColor: '#c298d8',
                    filledBackground: '#3f4b5b',
                    focusShadow: '0 0 0 1px #f0e6f5',
                    invalidBorderColor: '#f19ea6',
                    invalidFocusShadow: '0 0 0 1px #f0e6f5'
                },
                label: { placeholderColor: 'rgba(255, 255, 255, 0.6)' },
                trigger: { color: 'rgba(255, 255, 255, 0.6)', width: '2.357rem' },
                panel: { background: '#2a323d', color: 'rgba(255, 255, 255, 0.87)', borderRadius: '4px', shadow: 'none', listPadding: '0.5rem 0', borderWidth: '1px', borderColor: '#3f4b5b' },
                header: { padding: '0.75rem 1.5rem' },
                option: {
                    color: 'rgba(255, 255, 255, 0.87)',
                    padding: '0.5rem 1.5rem',
                    focusBackground: 'rgba(255, 255, 255, 0.04)',
                    selectedBackground: '#c298d8',
                    selectedFocusBackground: '#b07acd',
                    selectedColor: '#151515',
                    selectedFocusColor: '#151515'
                },
                optionGroup: { padding: '0.75rem 1rem', color: 'rgba(255, 255, 255, 0.87)', background: '#2a323d', fontWeight: '600' }
            },
            autocomplete: {
                panel: { background: '#2a323d', borderRadius: '4px', color: 'rgba(255, 255, 255, 0.87)', shadow: 'none' },
                option: { color: 'rgba(255, 255, 255, 0.87)', background: 'transparent', borderRadius: '0', groupColor: 'rgba(255, 255, 255, 0.87)', groupBackground: '#2a323d', selectedBackground: '#c298d8', selectedColor: '#151515' },
                multipleContainer: {
                    gap: '0.5rem',
                    hoverBorderColor: '#3f4b5b',
                    focusBorderColor: '#c298d8',
                    focusShadow: '0 0 0 1px #f0e6f5',
                    invalidBorderColor: '#f19ea6',
                    invalidFocusShadow: '0 0 0 1px #f0e6f5',
                    joinedInvalidFocusShadow: '{autocomplete.multipleContainer.invalidFocusShadow}'
                },
                multipleInput: { color: 'rgba(255, 255, 255, 0.87)' },
                token: { background: '#c298d8', borderRadius: '4px', color: '#151515' },
                input: {
                    focusShadow: '0 0 0 1px #f0e6f5',
                    invalidBorderColor: '#f19ea6',
                    invalidFocusShadow: '{autocomplete.input.focusShadow}',
                    joinedBorderWidth: '{autocomplete.input.borderWidth}',
                    joinedFocusShadow: '{autocomplete.input.focusShadow}',
                    joinedInvalidFocusShadow: '{autocomplete.input.invalidFocusShadow}'
                },
                root: { joinedBorderWidth: '0px', joinedFocusShadow: 'none' },
                dropdown: { joinedBorderWidth: '1px' }
            },
            checkbox: {
                root: {
                    background: '#20262e',
                    color: 'rgba(255, 255, 255, 0.87)',
                    height: '20px',
                    width: '20px',
                    borderRadius: '4px',
                    checkedBackground: '#c298d8',
                    checkedBorderColor: '#c298d8',
                    checkedHoverBackground: '#9954bb',
                    checkedHoverBorderColor: '#9954bb',
                    focusBorderColor: '#c298d8',
                    invalidBorderColor: '#f19ea6',
                    invalidHoverBorderColor: 'color-mix(in srgb, {checkbox.root.invalidBorderColor} 92%, black)',
                    invalidCheckedHoverBackground: '{checkbox.root.invalidHoverBorderColor}'
                }
            },
            radiobutton: {
                root: {
                    background: '#20262e',
                    color: 'rgba(255, 255, 255, 0.87)',
                    borderRadius: '50%',
                    height: '20px',
                    width: '20px',
                    checkedBackground: '#c298d8',
                    checkedBorderColor: '#c298d8',
                    checkedHoverBackground: '#9954bb',
                    checkedHoverBorderColor: '#9954bb',
                    focusBorderColor: '#c298d8',
                    invalidBorderColor: '#f19ea6'
                },
                icon: { size: '12px' }
            },
            inputswitch: {
                root: {
                    height: '1.75rem',
                    width: '3rem',
                    background: '#3f4b5b',
                    borderRadius: '4px',
                    handleBackground: 'rgba(255, 255, 255, 0.6)',
                    checkedBackground: '#c298d8',
                    checkedHandleBackground: '#151515',
                    checkedHoverBackground: '#c298d8',
                    invalidBorderColor: '#f19ea6'
                },
                handle: { size: '1.25rem', offset: '0.25rem', borderRadius: '4px', transitionDuration: '0.15s' }
            },
            dialog: {
                root: { borderRadius: '4px', shadow: 'none', borderWidth: '1px', borderStyle: 'solid', borderColor: '#3f4b5b', background: '#2a323d', color: 'rgba(255, 255, 255, 0.87)' },
                header: { background: '#2a323d', color: 'rgba(255, 255, 255, 0.87)', padding: '1rem' },
                content: { background: '#2a323d', color: 'rgba(255, 255, 255, 0.87)', padding: '1rem' },
                footer: { background: '#2a323d', color: 'rgba(255, 255, 255, 0.87)', padding: '1rem' },
                title: { fontSize: '1.25rem', fontWeight: '600' },
                closeButton: { background: 'transparent', color: 'rgba(255, 255, 255, 0.6)', borderRadius: '50%', size: '2rem', hoverBackground: 'transparent', hoverColor: 'rgba(255, 255, 255, 0.87)' },
                mask: { background: 'rgba(0, 0, 0, 0.4)' }
            },
            sidebar: { root: { background: '#2a323d', shadow: 'none', color: 'rgba(255, 255, 255, 0.87)', borderRadius: '0' }, header: { padding: '1rem 1.25rem' }, content: { padding: '0 1.25rem 1.25rem' } },
            overlaypanel: {
                root: { background: '#2a323d', borderRadius: '4px', shadow: 'none', color: 'rgba(255, 255, 255, 0.87)' },
                content: { padding: '1.25rem' },
                closeButton: { background: '#c298d8', borderRadius: '50%', color: '#151515', size: '2rem', hoverBackground: '#aa70c7', hoverColor: '#151515' },
                arrow: { color: '#2a323d' }
            },
            menu: {
                root: { background: '#2a323d', borderRadius: '4px', color: 'rgba(255, 255, 255, 0.87)', padding: '0.5rem 0' },
                item: { color: 'rgba(255, 255, 255, 0.87)', borderRadius: '0', activeColor: 'rgba(255, 255, 255, 0.87)', activeBackground: 'rgb(51, 58, 69)' },
                separator: { margin: '0.5rem 0' },
                submenuHeader: { background: '#2a323d', color: 'rgba(255, 255, 255, 0.87)', padding: '0.75rem 1rem', fontWeight: '600' },
                icon: { activeColor: 'rgba(255, 255, 255, 0.87)' }
            },
            tieredmenu: {
                root: { background: '#2a323d', borderRadius: '4px', color: 'rgba(255, 255, 255, 0.87)', padding: '0.5rem 0', width: '12.5rem' },
                item: { color: 'rgba(255, 255, 255, 0.87)', borderRadius: '0', activeColor: 'rgba(255, 255, 255, 0.87)' },
                submenu: { background: '#2a323d', shadow: 'none', padding: '0.5rem 0' },
                submenuIcon: { size: '0.875rem' },
                separator: { margin: '0.5rem 0' }
            },
            contextmenu: {
                root: { background: '#2a323d', borderRadius: '4px', shadow: 'none', color: 'rgba(255, 255, 255, 0.87)', padding: '0.5rem 0' },
                item: { color: 'rgba(255, 255, 255, 0.87)', borderRadius: '0', stockActiveColor: '{primary.color}', activeColor: 'initial', expandedColor: '{contextmenu.item.color}' },
                submenu: { background: '#2a323d', borderRadius: '4px', shadow: 'none', padding: '0.5rem 0' },
                submenuIcon: { size: '0.875rem' },
                separator: { margin: '0.5rem 0' }
            },
            megamenu: {
                root: { background: '#343e4d', borderRadius: '4px', color: 'rgba(255, 255, 255, 0.6)', padding: '0.5rem 1rem' },
                item: {
                    color: 'rgba(255, 255, 255, 0.87)',
                    borderRadius: '0',
                    rootPressedColor: 'rgba(255, 255, 255, 0.87)',
                    rootPressedBackground: 'rgb(52, 62, 77)',
                    activeColor: 'rgba(255, 255, 255, 0.6)',
                    activeBackground: 'rgb(32, 38, 46)',
                    leafPressedColor: 'rgba(255, 255, 255, 0.87)',
                    leafPressedBackground: 'rgb(51, 58, 69)'
                },
                button: { color: 'rgba(255, 255, 255, 0.6)', borderRadius: '50%', size: '2rem' },
                panel: { background: '#2a323d', color: 'rgba(255, 255, 255, 0.87)', shadow: 'none' }
            },
            listbox: {
                root: { background: '#2a323d', borderRadius: '4px', color: 'rgba(255, 255, 255, 0.87)', invalidBorderColor: '#f19ea6' },
                option: { hoverBackground: 'rgba(255, 255, 255, 0.04)', hoverColor: 'rgba(255, 255, 255, 0.87)', selectedBackground: '#c298d8', selectedHoverBackground: '#c298d8', selectedFocusBackground: '#b07acd' },
                list: { padding: '0.5rem 0' },
                header: { background: '#2a323d', color: 'rgba(255, 255, 255, 0.87)', padding: '0.75rem 1.5rem' }
            },
            multiselect: {
                panel: { background: '#2a323d', borderRadius: '4px', shadow: 'none', color: 'rgba(255, 255, 255, 0.87)' },
                root: { background: '#20262e', borderRadius: '4px', filledBackground: '#3f4b5b', invalidBorderColor: '#f19ea6', focusShadow: '0 0 0 1px #f0e6f5', focusRing: { width: '0px', offset: '0px' } },
                label: { placeholderColor: 'rgba(255, 255, 255, 0.6)' },
                trigger: { color: 'rgba(255, 255, 255, 0.6)', width: '2.357rem' },
                list: { padding: '0.5rem 0' },
                header: { background: '#2a323d', color: 'rgba(255, 255, 255, 0.87)', padding: '0.75rem 1.5rem' },
                option: { selectedBackground: '#c298d8', selectedHoverBackground: '#c298d8', selectedFocusBackground: '#b07acd' }
            },
            calendar: {
                panel: { background: '#2a323d', borderRadius: '4px', color: 'rgba(255, 255, 255, 0.87)', padding: '0' },
                header: { background: '#2a323d', color: 'rgba(255, 255, 255, 0.87)', padding: '0.5rem', fontWeight: '600' },
                navigationButton: {
                    color: 'rgba(255, 255, 255, 0.6)',
                    size: '2rem',
                    borderRadius: '50%',
                    hoverColor: 'rgba(255, 255, 255, 0.87)',
                    hoverBackground: 'transparent',
                    overlayActiveColor: '{calendar.navigationButton.hoverColor}',
                    overlayActiveBackground: '{calendar.navigationButton.hoverBackground}'
                },
                grid: { headerPadding: '0.5rem', cellPadding: '0.5rem', compactHeaderPadding: '0', compactCellPadding: '0' },
                day: {
                    size: '2.5rem',
                    borderRadius: '4px',
                    selectedBackground: '#c298d8',
                    selectedColor: '#151515',
                    hoverBackground: 'rgba(255, 255, 255, 0.04)',
                    hoverColor: '{calendar.day.color}',
                    todayHoverColor: '#c298d8',
                    todayBackground: 'transparent',
                    todayColor: '#c298d8'
                },
                timePicker: { padding: '0.5rem' },
                buttonbar: { padding: '1rem 0' },
                input: {
                    focusShadow: '0 0 0 1px #f0e6f5',
                    focusBorderColor: '#c298d8',
                    invalidBorderColor: '#f19ea6',
                    invalidOpenFocusShadow: '0 0 0 1px #f0e6f5',
                    invalidOpenFocusBorderColor: '#c298d8',
                    joinedFrameWidth: '0px',
                    joinedFrameFocusShadow: 'none',
                    joinedFrameInvalidFocusShadow: 'none',
                    joinedBorderWidth: '1px',
                    joinedFocusShadow: '{calendar.input.focusShadow}',
                    joinedOpenFocusShadow: '{calendar.input.openFocusShadow}',
                    joinedInvalidOpenFocusShadow: '{calendar.input.openFocusShadow}',
                    joinedInvalidFocusBorderColor: '#c298d8',
                    joinedInvalidFocusShadow: '{calendar.input.invalidOpenFocusShadow}'
                },
                dropdown: { joinedBorderWidth: '1px' }
            },
            card: {
                root: { background: '#2a323d', color: 'rgba(255, 255, 255, 0.87)', borderRadius: '4px', shadow: '0 2px 1px -1px rgba(0, 0, 0, 0.2), 0 1px 1px 0 rgba(0, 0, 0, 0.14), 0 1px 3px 0 rgba(0, 0, 0, 0.12)', borderWidth: '0px' },
                body: { padding: '1.5rem' },
                title: { fontSize: '1.5rem', fontWeight: '700', marginBottom: '0.5rem' },
                subtitle: { fontSize: '1em', fontWeight: '400', marginBottom: '0.5rem' },
                content: { paddingY: '1rem' },
                footer: { paddingTop: '1rem' }
            },
            panel: { root: { background: '#2a323d', color: 'rgba(255, 255, 255, 0.87)' } },
            paginator: { root: { background: '#2a323d', color: '#c298d8', borderRadius: '4px' }, current: { color: '#c298d8' }, pageButton: { selectedBackground: 'rgb(194, 152, 216)', selectedHoverBackground: 'rgb(194, 152, 216)' } },
            datatable: {
                columnHeader: { background: '#2a323d', color: 'rgba(255, 255, 255, 0.87)', fontWeight: '600' },
                cell: { borderWidth: '1px 0 0 0', selectedBackground: '#c298d8', selectedColor: '#151515' },
                header: { background: '#2a323d', color: 'rgba(255, 255, 255, 0.6)', fontWeight: '600' },
                footer: { background: '#2a323d', color: 'rgba(255, 255, 255, 0.87)', fontWeight: '600' },
                row: { background: '#2a323d', color: 'rgba(255, 255, 255, 0.87)', selectedBackground: '#c298d8', selectedColor: '#151515' },
                sortIcon: { selectedColor: '#c298d8' },
                loading: { iconSize: '2rem' },
                columnResize: { color: '#c298d8' },
                filterPanel: { background: '#2a323d', color: 'rgba(255, 255, 255, 0.87)', borderRadius: '4px', shadow: 'none' },
                dragSelection: { background: 'rgba(194, 152, 216, 0.16)' }
            },
            chips: {
                multipleContainer: { focusBorderColor: '#c298d8', focusShadow: '0 0 0 1px #f0e6f5', invalidBorderColor: '#f19ea6', invalidFocusShadow: '0 0 0 1px #f0e6f5', minHeight: 'calc(33rem / 14 + 2px)' },
                input: { color: 'rgba(255, 255, 255, 0.87)' },
                token: { background: '#3f4b5b', borderRadius: '16px', color: 'rgba(255, 255, 255, 0.87)' }
            },
            inputotp: { root: { gap: '0.5rem' }, input: { focusShadow: '0 0 0 1px #f0e6f5', invalidBorderColor: '#f19ea6', invalidFocusShadow: '0 0 0 1px #f0e6f5' } },
            password: {
                panel: { background: '#2a323d', borderRadius: '4px', shadow: 'none', color: 'rgba(255, 255, 255, 0.87)', padding: '1.25rem' },
                meter: { background: '#3f4b5b', marginBottom: '0.5rem', weakBackground: '#f19ea6' },
                input: { focusShadow: '0 0 0 1px #f0e6f5', invalidBorderColor: '#f19ea6', invalidFocusShadow: '0 0 0 1px #f0e6f5' },
                info: { weakColor: 'currentColor' }
            },
            mention: {
                panel: { background: '#2a323d', borderRadius: '4px', shadow: 'none', color: 'rgba(255, 255, 255, 0.87)' },
                option: { background: 'transparent', borderRadius: '0', color: 'rgba(255, 255, 255, 0.87)', selectedBackground: '#c298d8', selectedColor: '#151515' },
                input: { focusShadow: '0 0 0 1px #f0e6f5', invalidFocusShadow: '0 0 0 1px #f0e6f5' },
                root: { invalidBorderColor: '#f19ea6' }
            },
            treeselect: {
                root: { background: '#20262e', borderRadius: '4px', filledBackground: '#3f4b5b', invalidBorderColor: '#f19ea6', focusShadow: '0 0 0 1px #f0e6f5', focusRing: { width: '0px', offset: '0px' } },
                label: { placeholderColor: 'rgba(255, 255, 255, 0.6)', clearance: '1rem' },
                trigger: { color: 'rgba(255, 255, 255, 0.6)', width: '2.357rem' },
                panel: { background: '#2a323d', borderRadius: '4px', color: 'rgba(255, 255, 255, 0.87)', shadow: 'none' },
                header: { background: '#2a323d', color: 'rgba(255, 255, 255, 0.87)', padding: '0.75rem 1.5rem' },
                node: { selectedBackground: '#c298d8', selectedHoverBackground: '#c298d8', selectedFocusBackground: '#c298d8', legacyFocusShadow: 'inset 0 0 0 0.15rem #f0e6f5' }
            },
            cascadeselect: {
                root: { background: '#20262e', borderRadius: '4px', filledBackground: '#3f4b5b', focusShadow: '0 0 0 1px #f0e6f5', focusRing: { width: '0px', offset: '0px' }, invalidBorderColor: '#f19ea6' },
                label: { placeholderColor: 'rgba(255, 255, 255, 0.6)' },
                trigger: { color: 'rgba(255, 255, 255, 0.6)', width: '2.357rem' },
                panel: { borderWidth: '1px', borderColor: '#3f4b5b' },
                option: { selectedColor: '{cascadeselect.option.color}' }
            },
            slider: {
                root: { background: '#3f4b5b', borderRadius: '4px', size: '0.286rem' },
                range: { background: '#c298d8' },
                handle: { background: '#c298d8', borderRadius: '4px', width: '1.143rem', height: '1.143rem', hoverBackground: '#aa70c7', hoverBorderColor: '#aa70c7' }
            },
            rating: { root: { gap: '0.5rem' }, item: { borderRadius: '50%' }, icon: { activeColor: '#c298d8', hoverColor: '#c298d8' } },
            tooltip: { root: { background: '#3f4b5b', borderRadius: '4px', shadow: 'none', color: 'rgba(255, 255, 255, 0.87)' }, text: { padding: '0.5rem 0.75rem' }, arrow: { color: '#3f4b5b' } },
            confirmpopup: {
                root: { background: '#2a323d', borderRadius: '4px', shadow: 'none', color: 'rgba(255, 255, 255, 0.87)' },
                content: { padding: '1.25rem' },
                footer: { padding: '0 1.25rem 1.25rem 1.25rem' },
                icon: { size: '1.5rem' },
                arrow: { color: '#2a323d' }
            },
            slidemenu: {
                root: { background: '#2a323d', borderRadius: '4px', color: 'rgba(255, 255, 255, 0.87)', padding: '0.5rem 0' },
                backward: { color: 'rgba(255, 255, 255, 0.87)', padding: '0.75rem 1rem' },
                item: { activeColor: '{slidemenu.item.color}' }
            },
            divider: { root: { horizontalMargin: '1rem 0', verticalMargin: '0 1rem' } },
            fieldset: { root: { background: '#2a323d', borderRadius: '4px', color: 'rgba(255, 255, 255, 0.87)' } },
            splitter: { root: { background: '#2a323d', borderRadius: '4px', color: 'rgba(255, 255, 255, 0.87)' } },
            tabview: { nav: { background: 'transparent' } },
            toolbar: { root: { background: '#2a323d', borderRadius: '4px', gap: '0.5rem', padding: '1rem 1.25rem' } },
            treetable: {
                header: { background: '#2a323d', color: 'rgba(255, 255, 255, 0.6)', fontWeight: '600' },
                footer: { background: '#2a323d', color: 'rgba(255, 255, 255, 0.87)', fontWeight: '600' },
                columnHeader: { background: '#2a323d', color: 'rgba(255, 255, 255, 0.87)', fontWeight: '600', selectedHoverBackground: 'rgb(42, 50, 61)', selectedColor: 'rgb(194, 152, 216)' },
                row: { background: '#2a323d', color: 'rgba(255, 255, 255, 0.87)', selectedBackground: '#c298d8', selectedColor: '#151515' },
                cell: { borderWidth: '1px 0 0 0' },
                sortIcon: { selectedColor: '#c298d8' },
                loading: { iconSize: '2rem' },
                columnResize: { color: '#c298d8' }
            },
            dataview: {
                header: { background: '#2a323d', color: 'rgba(255, 255, 255, 0.6)', fontWeight: '600' },
                footer: { background: '#2a323d', color: 'rgba(255, 255, 255, 0.87)', fontWeight: '600' },
                content: { background: '#2a323d', color: 'rgba(255, 255, 255, 0.87)' },
                loading: { iconSize: '2rem' }
            },
            datascroller: {
                header: { background: '#2a323d', color: 'rgba(255, 255, 255, 0.6)', fontWeight: '600' },
                footer: { background: '#2a323d', color: 'rgba(255, 255, 255, 0.87)', fontWeight: '600' },
                content: { background: '#2a323d', color: 'rgba(255, 255, 255, 0.87)' }
            },
            tree: {
                root: { background: '#2a323d', color: 'rgba(255, 255, 255, 0.87)', borderRadius: '4px', padding: '1.25rem' },
                loading: { iconSize: '2rem' },
                node: { dragoverColor: 'rgba(255, 255, 255, 0.87)', dragoverBackground: 'rgba(255, 255, 255, 0.04)' }
            },
            orderlist: {
                header: { background: '#2a323d', color: 'rgba(255, 255, 255, 0.87)', fontWeight: '600', borderRadius: '4px' },
                list: { background: '#2a323d', color: 'rgba(255, 255, 255, 0.87)', padding: '0.5rem 0' },
                filterContainer: { background: '#2a323d', padding: '1rem 1.25rem' }
            },
            picklist: {
                header: { background: '#2a323d', color: 'rgba(255, 255, 255, 0.87)', fontWeight: '600', borderRadius: '4px' },
                list: { background: '#2a323d', color: 'rgba(255, 255, 255, 0.87)', padding: '0.5rem 0' },
                filterContainer: { background: '#2a323d', padding: '1rem 1.25rem' }
            },
            breadcrumb: { root: { background: '#343e4d', borderRadius: '4px', padding: '1rem' }, item: { activeColor: 'rgba(255, 255, 255, 0.87)' } },
            dock: { container: { background: 'rgba(255, 255, 255, 0.1)', borderRadius: '0.5rem', padding: '0.5rem 0.5rem' } },
            menubar: {
                root: { background: '#343e4d', color: 'rgba(255, 255, 255, 0.6)', borderRadius: '4px', padding: '0.5rem 1rem' },
                item: { color: 'rgba(255, 255, 255, 0.87)', borderRadius: '0', activeColor: '{menubar.item.color}' },
                submenu: { background: '#2a323d', padding: '0.5rem 0', shadow: 'none' }
            },
            panelmenu: {
                content: { background: '#2a323d', color: 'rgba(255, 255, 255, 0.87)', padding: '0.5rem 0' },
                header: { activeColor: '{primary.color}', activeBackground: '{panelmenu.header.background}' },
                item: { activeColor: 'rgba(255, 255, 255, 0.87)' }
            },
            steps: { connector: { offset: '50%' } },
            badge: {
                root: { background: '#c298d8', color: '#151515', fontSize: '0.75rem', fontWeight: '700', size: '1.5rem' },
                large: { fontSize: '1.125rem', size: '2.25rem' },
                xlarge: { fontSize: '1.5rem', size: '3rem' },
                success: { background: '#9fdaa8', color: '#151515' },
                info: { background: '#7fd8e6', color: '#151515' },
                warning: { background: '#ffe082', color: '#151515' },
                danger: { background: '#f19ea6', color: '#151515' },
                secondary: { background: '#6c757d', color: '#ffffff' }
            },
            chip: { root: { background: '#3f4b5b', color: 'rgba(255, 255, 255, 0.87)', borderRadius: '16px' }, label: { lineHeight: '1.5' }, image: { size: '2rem' }, removeIcon: { borderRadius: '4px', focusRing: { offset: '0' } } },
            message: {
                root: { borderRadius: '4px', padding: '0.5rem 0.75rem', borderWidth: '0px' },
                icon: { size: '1rem' },
                text: { fontSize: '1rem' },
                success: { background: '#d4edda', color: '#155724', borderColor: '#c3e6cb' },
                info: { background: '#cce5ff', color: '#004085', borderColor: '#b8daff' },
                warn: { background: '#fff3cd', color: '#856404', borderColor: '#ffeeba' },
                error: { background: '#f8d7da', color: '#721c24', borderColor: '#f5c6cb' }
            },
            messages: {
                root: { borderRadius: '4px', margin: '1rem 0' },
                wrapper: { padding: '1rem 1.25rem' },
                icon: { size: '1.5rem' },
                summary: { fontWeight: '700' },
                closeButton: { background: 'transparent', borderRadius: '50%', size: '2rem' },
                success: { background: '#d4edda', color: '#155724' },
                info: { background: '#cce5ff', color: '#004085' },
                warn: { background: '#fff3cd', color: '#856404' },
                error: { background: '#f8d7da', color: '#721c24' }
            },
            toast: {
                message: { borderRadius: '4px', margin: '0 0 1rem 0', shadow: '0 0.25rem 0.75rem rgba(0, 0, 0, 0.1)' },
                success: { background: '#d4edda', color: '#155724' },
                info: { background: '#cce5ff', color: '#004085' },
                warn: { background: '#fff3cd', color: '#856404' },
                error: { background: '#f8d7da', color: '#721c24' }
            },
            progressbar: { root: { background: '#3f4b5b', borderRadius: '4px', height: '1.5rem' }, value: { background: '#c298d8' }, label: { color: '#151515' } },
            skeleton: { root: { background: 'rgba(255, 255, 255, 0.06)', borderRadius: '4px' }, wave: { background: 'linear-gradient(90deg, rgba(255, 255, 255, 0), rgba(255, 255, 255, 0.04), rgba(255, 255, 255, 0))' } },
            tag: {
                root: { background: '#c298d8', color: '#151515', borderRadius: '4px', fontSize: '0.75rem', fontWeight: '700', padding: '0.25rem 0.4rem' },
                icon: { size: '0.75rem' },
                success: { background: '#9fdaa8', color: '#151515' },
                info: { background: '#7fd8e6', color: '#151515' },
                warning: { background: '#ffe082', color: '#151515' },
                danger: { background: '#f19ea6', color: '#151515' }
            },
            avatar: { root: { background: '#3f4b5b', borderRadius: '4px' }, large: { width: '3rem', height: '3rem', fontSize: '1.5rem', iconSize: '1.5rem' }, xlarge: { width: '4rem', height: '4rem', fontSize: '2rem', iconSize: '2rem' } },
            carousel: { indicators: { padding: '1rem' } },
            galleria: {
                closeButton: { background: 'transparent', color: 'rgba(255, 255, 255, 0.6)', borderRadius: '4px', size: '4rem' },
                caption: { background: 'rgba(0, 0, 0, 0.5)', color: 'rgba(255, 255, 255, 0.6)', padding: '1rem' },
                thumbnailContainer: { background: 'rgba(0, 0, 0, 0.9)', padding: '1rem 0.25rem' },
                indicators: { padding: '1rem', onItemBackground: 'rgba(0, 0, 0, 0.5)' },
                mask: { background: 'rgba(0, 0, 0, 0.9)' }
            },
            timeline: { marker: { background: '#c298d8', borderRadius: '50%', size: '1rem' }, connector: { color: '#3f4b5b', size: '2px' }, content: { horizontalPadding: '1rem 0' }, opposite: { horizontalPadding: '1rem 0' } },
            inplace: { display: { borderRadius: '4px', padding: '0.5rem 0.75rem', hoverBackground: 'rgba(255, 255, 255, 0.04)', hoverColor: 'rgba(255, 255, 255, 0.87)' } },
            terminal: { root: { background: '#2a323d', color: 'rgba(255, 255, 255, 0.87)', padding: '1.25rem' } },
            metergroup: { meterContainer: { background: '#3f4b5b', borderRadius: '4px', size: '0.5rem' }, meter: { background: '#c298d8' }, root: { gap: '1rem' } },
            organizationchart: {
                node: { background: '#2a323d', color: 'rgba(255, 255, 255, 0.87)', padding: '1.25rem', selectedBackground: '#c298d8', selectedColor: '#151515' },
                connector: { color: '#3f4b5b' },
                toggler: { background: 'inherit', color: 'inherit', borderRadius: '50%' }
            },
            scrolltop: { root: { background: '#c298d8', shadow: 'none' }, icon: { color: '#151515', size: '1.5rem' } },
            speeddial: { mask: { background: 'rgba(0, 0, 0, 0.4)', borderRadius: '4px' } },
            stepper: {
                nav: { padding: '0' },
                header: { padding: '0.5rem' },
                action: { background: 'transparent', borderRadius: '4px' },
                number: { activeBackground: '#c298d8', activeColor: '#151515' },
                title: { activeColor: 'rgba(255, 255, 255, 0.87)' },
                separator: { color: '#3f4b5b', size: '2px', horizontalMargin: '1rem', completedColor: '#c298d8', verticalMargin: 'calc(1.75rem + 2px)' },
                panels: { background: '#2a323d', color: 'rgba(255, 255, 255, 0.87)', padding: '1.25rem' },
                content: { background: '#2a323d', color: 'rgba(255, 255, 255, 0.87)' }
            },
            floatlabel: { label: { color: 'rgba(255, 255, 255, 0.6)', offsetX: '0.75rem', transitionDuration: '0.15s', invalidColor: '#f19ea6', activeColor: '{floatlabel.label.color}', activeFontSize: '12px' } },
            iconfield: { root: { iconOffset: '0.75rem', inputPadding: '2.5rem' } },
            colorpicker: { panel: { background: '#2a323d' }, handle: { borderColor: 'rgba(255, 255, 255, 0.87)' } },
            fileupload: { buttonbar: { background: '#2a323d', color: 'rgba(255, 255, 255, 0.87)', padding: '1rem 1.25rem', gap: '0.5rem' }, content: { background: '#2a323d', color: 'rgba(255, 255, 255, 0.87)', padding: '2rem 1rem' } },
            inputmask: { root: { focusShadow: '0 0 0 1px #f0e6f5', invalidBorderColor: '#f19ea6', invalidFocusShadow: '0 0 0 1px #f0e6f5', placeholderColor: 'rgba(255, 255, 255, 0.6)' } },
            inputtextarea: { root: { focusShadow: '0 0 0 1px #f0e6f5', invalidBorderColor: '#f19ea6', invalidFocusShadow: '0 0 0 1px #f0e6f5' } },
            inputnumber: { input: { focusShadow: '0 0 0 1px #f0e6f5', invalidBorderColor: '#f19ea6', invalidFocusShadow: '0 0 0 1px #f0e6f5', placeholderColor: 'rgba(255, 255, 255, 0.6)' } },
            inputgroup: { addon: { minWidth: '2.357rem', paddingX: '0.75rem', paddingY: '0.5rem' } },
            multistatecheckbox: { root: { invalidBorderColor: '#f19ea6' } },
            tristatecheckbox: { root: { invalidBorderColor: '#f19ea6' } },
            image: { indicator: { color: '#f8f9fa' }, action: { color: '#f8f9fa', hoverColor: '#f8f9fa', activeColor: '#f8f9fa' }, mask: { color: '#fff' } },
            mobilenav: { mask: { background: 'rgba(0, 0, 0, 0.4)', unstyledBackground: 'rgba(0, 0, 0, 0.4)' } }
        },
        semantic: {
            colorSchemeValue: 'dark',
            typography: { fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol"', fontSize: '1rem', componentFontSize: '1rem' },
            spacing: { inline: '0.5rem', content: '1.25rem' },
            disabledOpacity: '0.65',
            primary: {
                50: '#f8f6fc',
                100: '#dcd2f0',
                200: '#c1aee4',
                300: '#a68ad9',
                400: '#8a66cd',
                500: '#6f42c1',
                600: '#5e38a4',
                700: '#4e2e87',
                800: '#3d246a',
                900: '#2c1a4d',
                950: '#2c1a4d',
                color: '#c298d8',
                contrastColor: '#151515',
                hoverColor: '#aa70c7',
                activeColor: '#9954bb'
            },
            buttonPalette: { primary: '#151515', primaryActive: '#151515', primaryQuiet: '#c298d8' },
            text: { color: 'rgba(255, 255, 255, 0.87)', mutedColor: 'rgba(255, 255, 255, 0.6)' },
            surface: {
                0: '#20262e',
                50: '#363c43',
                100: '#4d5158',
                200: '#63676d',
                300: '#797d82',
                400: '#909397',
                500: '#a6a8ab',
                600: '#bcbec0',
                700: '#d2d4d5',
                800: '#e9e9ea',
                900: '#ffffff',
                950: '#ffffff',
                ground: '#20262e',
                section: '#20262e',
                card: '#2a323d',
                overlay: '#2a323d',
                border: '#3f4b5b'
            },
            overlay: { background: '#2a323d', color: 'rgba(255, 255, 255, 0.87)', borderColor: '#3f4b5b' },
            selectionSurface: { subtle: '#20262e', filled: 'rgba(255, 255, 255, 0.04)', hover: 'rgba(255, 255, 255, 0.04)', active: '#3f4b5b', selectedText: '#151515', selectedBackground: '#c298d8' },
            focusRing: { width: '1px', color: '#f0e6f5', shadow: '0 0 0 1px #f0e6f5' },
            formField: {
                paddingX: '0.75rem',
                paddingY: '0.5rem',
                borderWidth: '1px',
                borderStyle: 'solid',
                borderColor: '#3f4b5b',
                color: 'rgba(255, 255, 255, 0.87)',
                background: '#20262e',
                borderRadius: '4px',
                hoverBorderColor: '#3f4b5b',
                focusBorderColor: '#c298d8',
                filledBackground: '#3f4b5b'
            }
        },
        primitive: { borderRadius: { sm: '4px', md: '4px', lg: '4px', xl: '4px' } },
        extend: {
            legacyFlex: {
                gray: { 50: '#e9e9ea', 100: '#d2d4d5', 200: '#bcbec0', 300: '#a6a8ab', 400: '#909397', 500: '#797d82', 600: '#63676d', 700: '#4d5158', 800: '#363c43', 900: '#20262e' },
                blue: { 50: '#f3f8ff', 100: '#c5dcff', 200: '#97c1fe', 300: '#69a5fe', 400: '#3b8afd', 500: '#0d6efd', 600: '#0b5ed7', 700: '#094db1', 800: '#073d8b', 900: '#052c65' },
                green: { 50: '#f4f9f6', 100: '#c8e2d6', 200: '#9ccbb5', 300: '#70b595', 400: '#459e74', 500: '#198754', 600: '#157347', 700: '#125f3b', 800: '#0e4a2e', 900: '#0a3622' },
                yellow: { 50: '#fffcf3', 100: '#fff0c3', 200: '#ffe494', 300: '#ffd965', 400: '#ffcd36', 500: '#ffc107', 600: '#d9a406', 700: '#b38705', 800: '#8c6a04', 900: '#664d03' },
                cyan: { 50: '#f3fcfe', 100: '#c5f2fb', 200: '#97e8f9', 300: '#69def6', 400: '#3bd4f3', 500: '#0dcaf0', 600: '#0baccc', 700: '#098da8', 800: '#076f84', 900: '#055160' },
                pink: { 50: '#fdf5f9', 100: '#f5cee1', 200: '#eda7ca', 300: '#e681b3', 400: '#de5a9b', 500: '#d63384', 600: '#b62b70', 700: '#96245c', 800: '#761c49', 900: '#561435' },
                indigo: { 50: '#f7f3fe', 100: '#dac6fc', 200: '#bd98f9', 300: '#a06bf7', 400: '#833df4', 500: '#6610f2', 600: '#570ece', 700: '#470ba9', 800: '#380985', 900: '#290661' },
                teal: { 50: '#f4fcfa', 100: '#c9f2e6', 200: '#9fe8d2', 300: '#75debf', 400: '#4ad3ab', 500: '#20c997', 600: '#1bab80', 700: '#168d6a', 800: '#126f53', 900: '#0d503c' },
                orange: { 50: '#fff9f3', 100: '#ffe0c7', 200: '#fec89a', 300: '#feaf6d', 400: '#fd9741', 500: '#fd7e14', 600: '#d76b11', 700: '#b1580e', 800: '#8b450b', 900: '#653208' },
                bluegray: { 50: '#f8f9fb', 100: '#e0e4ea', 200: '#c7ced9', 300: '#aeb9c8', 400: '#95a3b8', 500: '#7c8ea7', 600: '#69798e', 700: '#576375', 800: '#444e5c', 900: '#323943' },
                purple: { 50: '#f8f6fc', 100: '#dcd2f0', 200: '#c1aee4', 300: '#a68ad9', 400: '#8a66cd', 500: '#6f42c1', 600: '#5e38a4', 700: '#4e2e87', 800: '#3d246a', 900: '#2c1a4d' },
                red: { 50: '#fdf5f6', 100: '#f7cfd2', 200: '#f0a8af', 300: '#e9828c', 400: '#e35b68', 500: '#dc3545', 600: '#bb2d3b', 700: '#9a2530', 800: '#791d26', 900: '#58151c' },
                surfaceSection: '#20262e',
                surfaceHover: 'rgba(255, 255, 255, 0.04)'
            }
        }
    }
};

export default legacyPresetOverrides;
