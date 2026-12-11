// Generated with scripts/generate-legacy-presets.mjs. Do not edit directly.
const legacyPresetOverrides = {
    colorScheme: 'dark',
    tokens: {
        components: {
            button: {
                root: {
                    borderRadius: '3px',
                    fontSize: '1rem',
                    iconGap: '0.5rem',
                    roundedRadius: '2rem',
                    raisedShadow: '0px 3px 1px -2px rgba(0, 0, 0, 0.2), 0px 2px 2px 0px rgba(0, 0, 0, 0.14), 0px 1px 5px 0px rgba(0, 0, 0, 0.12)',
                    paddingX: '1rem',
                    paddingY: '0.5rem',
                    background: '{primary.color}',
                    borderWidth: '1px',
                    borderStyle: 'solid',
                    borderColor: '#ba68c8',
                    color: '{primary.contrastColor}',
                    hoverBackground: '{primary.hoverColor}',
                    hoverColor: '#ffffff',
                    activeBackground: '{primary.activeColor}',
                    activeColor: '#ffffff',
                    fontWeight: 'normal',
                    gap: '0px',
                    iconOnlyWidth: '2.357rem',
                    iconOnlyPadding: '0.5rem 0',
                    focusShadow: '0 0 0 1px #cf95d9',
                    focusOutline: '0 none'
                },
                small: { fontSize: '0.875rem', paddingX: '0.875rem', paddingY: '0.4375rem' },
                large: { fontSize: '1.25rem', paddingX: '1.25rem', paddingY: '0.625rem' },
                outlined: { background: 'transparent' },
                quiet: { color: '#ba68c8', hoverBackground: 'rgba(186, 104, 200, 0.04)', hoverBorderColor: 'transparent' },
                text: { background: 'transparent', borderColor: 'transparent' },
                secondary: { quietHoverBackground: 'rgba(120, 144, 156, 0.04)', background: '#78909c', color: '#ffffff', hoverBackground: '#69838f', hoverColor: '#ffffff', activeBackground: '#5d747f', activeColor: '#ffffff', quietColor: '#78909c' },
                success: { quietHoverBackground: 'rgba(197, 225, 165, 0.04)', background: '#c5e1a5', color: '#121212', hoverBackground: '#b2d788', hoverColor: '#121212', activeBackground: '#9fce6b', activeColor: '#121212', quietColor: '#c5e1a5' },
                info: { quietHoverBackground: 'rgba(129, 212, 250, 0.04)', background: '#81d4fa', color: '#121212', hoverBackground: '#5dc8f9', hoverColor: '#121212', activeBackground: '#38bbf7', activeColor: '#121212', quietColor: '#81d4fa' },
                warning: { quietHoverBackground: 'rgba(255, 224, 130, 0.04)', background: '#ffe082', color: '#121212', hoverBackground: '#ffd65c', hoverColor: '#121212', activeBackground: '#ffcd35', activeColor: '#121212', quietColor: '#ffe082' },
                danger: { quietHoverBackground: 'rgba(244, 143, 177, 0.04)', background: '#f48fb1', color: '#121212', hoverBackground: '#f16c98', hoverColor: '#121212', activeBackground: '#ed4980', activeColor: '#121212', quietColor: '#f48fb1' },
                help: { quietHoverBackground: 'rgba(206, 147, 216, 0.04)', background: '#ce93d8', color: '#121212', hoverBackground: '#c278ce', hoverColor: '#121212', activeBackground: '#b65ec5', activeColor: '#121212', quietColor: '#ce93d8' },
                contrast: { quietColor: '{text.color}' }
            },
            selectButton: { button: { invalidBorderColor: '#ef9a9a' } },
            toggleButton: { root: { invalidBorderColor: '#ef9a9a' } },
            inputtext: {
                root: {
                    background: '#17212f',
                    borderRadius: '3px',
                    color: 'rgba(255, 255, 255, 0.87)',
                    hoverBorderColor: '#ba68c8',
                    focusBorderColor: '#ba68c8',
                    focusShadow: '0 0 0 1px #cf95d9',
                    filledBackground: '#304562',
                    invalidBorderColor: '#ef9a9a',
                    invalidFocusShadow: '0 0 0 1px #cf95d9',
                    placeholderColor: 'rgba(255, 255, 255, 0.6)'
                },
                small: { paddingX: '0.4375rem', paddingY: '0.4375rem', fontSize: '0.875rem' },
                large: { paddingX: '0.625rem', paddingY: '0.625rem', fontSize: '1.25rem' }
            },
            dropdown: {
                root: {
                    background: '#17212f',
                    borderRadius: '3px',
                    hoverBorderColor: '#ba68c8',
                    focusBorderColor: '#ba68c8',
                    filledBackground: '#304562',
                    focusShadow: '0 0 0 1px #cf95d9',
                    invalidBorderColor: '#ef9a9a',
                    invalidFocusShadow: '0 0 0 1px #cf95d9'
                },
                label: { placeholderColor: 'rgba(255, 255, 255, 0.6)', clearPadding: '1.5rem' },
                trigger: { color: 'rgba(255, 255, 255, 0.6)', width: '2.357rem' },
                panel: {
                    background: '#1f2d40',
                    color: 'rgba(255, 255, 255, 0.87)',
                    borderRadius: '3px',
                    shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)',
                    listPadding: '0.5rem 0',
                    borderWidth: '1px',
                    borderColor: '#304562'
                },
                header: { padding: '0.5rem 1rem', borderWidth: '0', filterPadding: '1.5rem', filterIconOffset: '0.5rem' },
                option: { color: 'rgba(255, 255, 255, 0.87)', padding: '0.5rem 1rem', focusBackground: 'rgba(255, 255, 255, 0.03)', selectedBackground: 'rgba(186, 104, 200, 0.16)', selectedFocusBackground: 'rgba(186, 104, 200, 0.24)' },
                optionGroup: { padding: '0.75rem 1rem', color: 'rgba(255, 255, 255, 0.87)', background: '#1f2d40', fontWeight: '600' }
            },
            autocomplete: {
                panel: { background: '#1f2d40', borderRadius: '3px', color: 'rgba(255, 255, 255, 0.87)', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)' },
                option: {
                    color: 'rgba(255, 255, 255, 0.87)',
                    background: 'transparent',
                    borderRadius: '0',
                    groupColor: 'rgba(255, 255, 255, 0.87)',
                    groupBackground: '#1f2d40',
                    selectedBackground: 'rgba(186, 104, 200, 0.16)',
                    selectedColor: 'rgba(255, 255, 255, 0.87)'
                },
                multipleContainer: {
                    gap: '0.5rem',
                    hoverBorderColor: '#ba68c8',
                    focusBorderColor: '#ba68c8',
                    focusShadow: '0 0 0 1px #cf95d9',
                    invalidBorderColor: '#ef9a9a',
                    invalidFocusShadow: '0 0 0 1px #cf95d9',
                    joinedInvalidFocusShadow: '{autocomplete.multipleContainer.invalidFocusShadow}'
                },
                multipleInput: { color: 'rgba(255, 255, 255, 0.87)' },
                token: { background: 'rgba(186, 104, 200, 0.16)', borderRadius: '3px', color: 'rgba(255, 255, 255, 0.87)' },
                input: {
                    focusShadow: '0 0 0 1px #cf95d9',
                    invalidBorderColor: '#ef9a9a',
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
                    background: '#17212f',
                    color: 'rgba(255, 255, 255, 0.87)',
                    height: '20px',
                    width: '20px',
                    borderRadius: '3px',
                    checkedBackground: '#ba68c8',
                    checkedBorderColor: '#ba68c8',
                    checkedHoverBackground: '#a241b2',
                    checkedHoverBorderColor: '#a241b2',
                    focusBorderColor: '#ba68c8',
                    invalidBorderColor: '#ef9a9a',
                    invalidHoverBorderColor: 'color-mix(in srgb, {checkbox.root.invalidBorderColor} 92%, black)',
                    invalidCheckedHoverBackground: '{checkbox.root.invalidHoverBorderColor}'
                }
            },
            radiobutton: {
                root: {
                    background: '#17212f',
                    color: 'rgba(255, 255, 255, 0.87)',
                    borderRadius: '50%',
                    height: '20px',
                    width: '20px',
                    checkedBackground: '#ba68c8',
                    checkedBorderColor: '#ba68c8',
                    checkedHoverBackground: '#a241b2',
                    checkedHoverBorderColor: '#a241b2',
                    focusBorderColor: '#ba68c8',
                    invalidBorderColor: '#ef9a9a'
                },
                icon: { size: '12px' }
            },
            inputswitch: {
                root: {
                    height: '1.75rem',
                    width: '3rem',
                    background: '#304562',
                    borderRadius: '30px',
                    handleBackground: 'rgba(255, 255, 255, 0.6)',
                    checkedBackground: '#ba68c8',
                    checkedHandleBackground: 'rgba(255, 255, 255, 0.87)',
                    checkedHoverBackground: '#b052c0',
                    invalidBorderColor: '#ef9a9a'
                },
                handle: { size: '1.25rem', offset: '0.25rem', borderRadius: '50%', transitionDuration: '0.2s' }
            },
            dialog: {
                root: {
                    borderRadius: '3px',
                    shadow: '0px 11px 15px -7px rgba(0, 0, 0, 0.2), 0px 24px 38px 3px rgba(0, 0, 0, 0.14), 0px 9px 46px 8px rgba(0, 0, 0, 0.12)',
                    borderWidth: '1px',
                    borderStyle: 'solid',
                    borderColor: '#304562',
                    background: '#1f2d40',
                    color: 'rgba(255, 255, 255, 0.87)'
                },
                header: { background: '#1f2d40', color: 'rgba(255, 255, 255, 0.87)', padding: '1.5rem' },
                content: { background: '#1f2d40', color: 'rgba(255, 255, 255, 0.87)', padding: '0 1.5rem 2rem 1.5rem' },
                footer: { background: '#1f2d40', color: 'rgba(255, 255, 255, 0.87)', padding: '0 1.5rem 1.5rem 1.5rem' },
                title: { fontSize: '1.25rem', fontWeight: '600' },
                closeButton: { background: 'transparent', color: 'rgba(255, 255, 255, 0.6)', borderRadius: '50%', size: '2rem', hoverBackground: 'rgba(255, 255, 255, 0.03)', hoverColor: 'rgba(255, 255, 255, 0.87)' },
                mask: { background: 'rgba(0, 0, 0, 0.4)' }
            },
            sidebar: {
                root: { background: '#1f2d40', shadow: '0px 11px 15px -7px rgba(0, 0, 0, 0.2), 0px 24px 38px 3px rgba(0, 0, 0, 0.14), 0px 9px 46px 8px rgba(0, 0, 0, 0.12)', color: 'rgba(255, 255, 255, 0.87)', borderRadius: '0' },
                header: { padding: '1rem' },
                content: { padding: '0 1rem 1rem' }
            },
            overlaypanel: {
                root: { background: '#1f2d40', borderRadius: '3px', shadow: '0px 11px 15px -7px rgba(0, 0, 0, 0.2), 0px 24px 38px 3px rgba(0, 0, 0, 0.14), 0px 9px 46px 8px rgba(0, 0, 0, 0.12)', color: 'rgba(255, 255, 255, 0.87)' },
                content: { padding: '1rem' },
                closeButton: { background: '#ba68c8', borderRadius: '50%', color: '#ffffff', size: '2rem', hoverBackground: '#b052c0', hoverColor: '#ffffff' },
                arrow: { color: '#1f2d40' }
            },
            menu: {
                root: { background: '#1f2d40', borderRadius: '3px', color: 'rgba(255, 255, 255, 0.87)', padding: '0.25rem 0' },
                item: { color: 'rgba(255, 255, 255, 0.87)', borderRadius: '0', activeColor: 'rgba(255, 255, 255, 0.87)', activeBackground: 'rgb(38, 51, 70)' },
                separator: { margin: '0.25rem 0' },
                submenuHeader: { background: '#1f2d40', color: 'rgba(255, 255, 255, 0.87)', padding: '0.75rem 1rem', fontWeight: '600' },
                icon: { activeColor: 'rgba(255, 255, 255, 0.87)' }
            },
            tieredmenu: {
                root: { background: '#1f2d40', borderRadius: '3px', color: 'rgba(255, 255, 255, 0.87)', padding: '0.25rem 0', width: '12.5rem' },
                item: { color: 'rgba(255, 255, 255, 0.87)', borderRadius: '0', activeColor: 'rgba(255, 255, 255, 0.87)' },
                submenu: { background: '#1f2d40', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', padding: '0.25rem 0' },
                submenuIcon: { size: '0.875rem' },
                separator: { margin: '0.25rem 0' }
            },
            contextmenu: {
                root: { background: '#1f2d40', borderRadius: '3px', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', color: 'rgba(255, 255, 255, 0.87)', padding: '0.25rem 0' },
                item: { color: 'rgba(255, 255, 255, 0.87)', borderRadius: '0', stockActiveColor: '{primary.color}', activeColor: 'initial', expandedColor: '{contextmenu.item.color}' },
                submenu: { background: '#1f2d40', borderRadius: '3px', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', padding: '0.25rem 0' },
                submenuIcon: { size: '0.875rem' },
                separator: { margin: '0.25rem 0' }
            },
            megamenu: {
                root: { background: '#1f2d40', borderRadius: '3px', color: 'rgba(255, 255, 255, 0.87)', padding: '0.5rem' },
                item: {
                    color: 'rgba(255, 255, 255, 0.87)',
                    borderRadius: '0',
                    rootPressedColor: 'rgba(255, 255, 255, 0.87)',
                    rootPressedBackground: 'rgb(38, 51, 70)',
                    activeColor: 'rgba(255, 255, 255, 0.87)',
                    activeBackground: 'rgb(23, 33, 47)',
                    leafPressedColor: 'rgba(255, 255, 255, 0.87)',
                    leafPressedBackground: 'rgb(38, 51, 70)'
                },
                button: { color: 'rgba(255, 255, 255, 0.6)', borderRadius: '50%', size: '2rem' },
                panel: { background: '#1f2d40', color: 'rgba(255, 255, 255, 0.87)', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)' }
            },
            listbox: {
                root: { background: '#1f2d40', borderRadius: '3px', color: 'rgba(255, 255, 255, 0.87)', invalidBorderColor: '#ef9a9a' },
                option: { hoverBackground: 'rgba(255, 255, 255, 0.03)', hoverColor: 'rgba(255, 255, 255, 0.87)' },
                list: { padding: '0.5rem 0' },
                header: { background: '#1f2d40', color: 'rgba(255, 255, 255, 0.87)', padding: '0.5rem 1rem' }
            },
            multiselect: {
                panel: { background: '#1f2d40', borderRadius: '3px', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', color: 'rgba(255, 255, 255, 0.87)' },
                root: { background: '#17212f', borderRadius: '3px', filledBackground: '#304562', invalidBorderColor: '#ef9a9a', focusShadow: '0 0 0 1px #cf95d9', focusRing: { width: '0px', offset: '0px' } },
                label: { placeholderColor: 'rgba(255, 255, 255, 0.6)' },
                trigger: { color: 'rgba(255, 255, 255, 0.6)', width: '2.357rem' },
                list: { padding: '0.5rem 0' },
                header: { background: '#1f2d40', color: 'rgba(255, 255, 255, 0.87)', padding: '0.5rem 1rem' }
            },
            calendar: {
                panel: { background: '#1f2d40', borderRadius: '3px', color: 'rgba(255, 255, 255, 0.87)', padding: '0.5rem' },
                header: { background: '#1f2d40', color: 'rgba(255, 255, 255, 0.87)', padding: '0.5rem', fontWeight: '600' },
                navigationButton: {
                    color: 'rgba(255, 255, 255, 0.6)',
                    size: '2rem',
                    borderRadius: '50%',
                    hoverColor: 'rgba(255, 255, 255, 0.87)',
                    hoverBackground: 'rgba(255, 255, 255, 0.03)',
                    overlayActiveColor: '{calendar.navigationButton.hoverColor}',
                    overlayActiveBackground: '{calendar.navigationButton.hoverBackground}'
                },
                grid: { headerPadding: '0.5rem', cellPadding: '0.5rem', compactHeaderPadding: '0', compactCellPadding: '0' },
                day: {
                    size: '2.5rem',
                    borderRadius: '50%',
                    selectedBackground: 'rgba(186, 104, 200, 0.16)',
                    selectedColor: 'rgba(255, 255, 255, 0.87)',
                    hoverBackground: 'rgba(255, 255, 255, 0.03)',
                    hoverColor: '{calendar.day.color}',
                    todayHoverColor: '#ba68c8',
                    todayBackground: 'transparent',
                    todayColor: '#ba68c8'
                },
                timePicker: { padding: '0.5rem' },
                buttonbar: { padding: '1rem 0' },
                input: {
                    focusShadow: '0 0 0 1px #cf95d9',
                    focusBorderColor: '#ba68c8',
                    invalidBorderColor: '#ef9a9a',
                    invalidOpenFocusShadow: '0 0 0 1px #cf95d9',
                    invalidOpenFocusBorderColor: '#ba68c8',
                    joinedFrameWidth: '0px',
                    joinedFrameFocusShadow: 'none',
                    joinedFrameInvalidFocusShadow: 'none',
                    joinedBorderWidth: '1px',
                    joinedFocusShadow: '{calendar.input.focusShadow}',
                    joinedOpenFocusShadow: '{calendar.input.openFocusShadow}',
                    joinedInvalidOpenFocusShadow: '{calendar.input.openFocusShadow}',
                    joinedInvalidFocusBorderColor: '#ba68c8',
                    joinedInvalidFocusShadow: '{calendar.input.invalidOpenFocusShadow}'
                },
                dropdown: { joinedBorderWidth: '1px' }
            },
            card: {
                root: { background: '#1f2d40', color: 'rgba(255, 255, 255, 0.87)', borderRadius: '3px', shadow: '0 2px 1px -1px rgba(0, 0, 0, 0.2), 0 1px 1px 0 rgba(0, 0, 0, 0.14), 0 1px 3px 0 rgba(0, 0, 0, 0.12)', borderWidth: '0px' },
                body: { padding: '1rem' },
                title: { fontSize: '1.5rem', fontWeight: '700', marginBottom: '0.5rem' },
                subtitle: { fontSize: '1em', fontWeight: '700', marginBottom: '0.5rem' },
                content: { paddingY: '1rem' },
                footer: { paddingTop: '1rem' }
            },
            panel: { root: { background: '#1f2d40', color: 'rgba(255, 255, 255, 0.87)' } },
            paginator: { root: { background: '#1f2d40', color: 'rgba(255, 255, 255, 0.6)', borderRadius: '3px' }, current: { color: 'rgba(255, 255, 255, 0.6)' } },
            datatable: {
                columnHeader: { background: '#1f2d40', color: 'rgba(255, 255, 255, 0.87)', fontWeight: '600' },
                cell: { borderWidth: '0 0 1px 0', selectedBackground: 'rgba(186, 104, 200, 0.16)', selectedColor: 'rgba(255, 255, 255, 0.87)' },
                header: { background: '#1f2d40', color: 'rgba(255, 255, 255, 0.6)', fontWeight: '600' },
                footer: { background: '#1f2d40', color: 'rgba(255, 255, 255, 0.87)', fontWeight: '600' },
                row: { background: '#1f2d40', color: 'rgba(255, 255, 255, 0.87)', selectedBackground: 'rgba(186, 104, 200, 0.16)', selectedColor: 'rgba(255, 255, 255, 0.87)' },
                sortIcon: { selectedColor: '#ba68c8' },
                loading: { iconSize: '2rem' },
                columnResize: { color: '#ba68c8' },
                filterPanel: { background: '#1f2d40', color: 'rgba(255, 255, 255, 0.87)', borderRadius: '3px', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)' },
                dragSelection: { background: 'rgba(186, 104, 200, 0.16)' }
            },
            chips: {
                multipleContainer: { focusBorderColor: '#ba68c8', focusShadow: '0 0 0 1px #cf95d9', invalidBorderColor: '#ef9a9a', invalidFocusShadow: '0 0 0 1px #cf95d9', minHeight: 'calc(33rem / 14 + 2px)' },
                input: { color: 'rgba(255, 255, 255, 0.87)' },
                token: { background: '#304562', borderRadius: '16px', color: 'rgba(255, 255, 255, 0.87)' }
            },
            inputotp: { root: { gap: '0.5rem' }, input: { focusShadow: '0 0 0 1px #cf95d9', invalidBorderColor: '#ef9a9a', invalidFocusShadow: '0 0 0 1px #cf95d9' } },
            password: {
                panel: { background: '#1f2d40', borderRadius: '3px', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', color: 'rgba(255, 255, 255, 0.87)', padding: '1rem' },
                meter: { background: '#304562', marginBottom: '0.5rem', weakBackground: '#f48fb1', strongBackground: '#c5e1a5' },
                input: { focusShadow: '0 0 0 1px #cf95d9', invalidBorderColor: '#ef9a9a', invalidFocusShadow: '0 0 0 1px #cf95d9' },
                info: { weakColor: 'currentColor', strongColor: 'currentColor' }
            },
            mention: {
                panel: { background: '#1f2d40', borderRadius: '3px', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', color: 'rgba(255, 255, 255, 0.87)' },
                option: { background: 'transparent', borderRadius: '0', color: 'rgba(255, 255, 255, 0.87)', selectedBackground: 'rgba(186, 104, 200, 0.16)', selectedColor: 'rgba(255, 255, 255, 0.87)' },
                input: { focusShadow: '0 0 0 1px #cf95d9', invalidFocusShadow: '0 0 0 1px #cf95d9' },
                root: { invalidBorderColor: '#ef9a9a' }
            },
            treeselect: {
                root: { background: '#17212f', borderRadius: '3px', filledBackground: '#304562', invalidBorderColor: '#ef9a9a', focusShadow: '0 0 0 1px #cf95d9', focusRing: { width: '0px', offset: '0px' } },
                label: { placeholderColor: 'rgba(255, 255, 255, 0.6)', clearance: '1rem' },
                trigger: { color: 'rgba(255, 255, 255, 0.6)', width: '2.357rem' },
                panel: { background: '#1f2d40', borderRadius: '3px', color: 'rgba(255, 255, 255, 0.87)', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)' },
                header: { background: '#1f2d40', color: 'rgba(255, 255, 255, 0.87)', padding: '0.5rem 1rem' }
            },
            cascadeselect: {
                root: { background: '#17212f', borderRadius: '3px', filledBackground: '#304562', focusShadow: '0 0 0 1px #cf95d9', focusRing: { width: '0px', offset: '0px' }, invalidBorderColor: '#ef9a9a' },
                label: { placeholderColor: 'rgba(255, 255, 255, 0.6)' },
                trigger: { color: 'rgba(255, 255, 255, 0.6)', width: '2.357rem' },
                panel: { borderWidth: '1px', borderColor: '#304562' }
            },
            slider: {
                root: { background: '#304562', borderRadius: '3px', size: '0.286rem' },
                range: { background: '#ba68c8' },
                handle: { background: '#304562', borderRadius: '50%', width: '1.143rem', height: '1.143rem', hoverBackground: '#ba68c8', hoverBorderColor: '#ba68c8' }
            },
            rating: { root: { gap: '0.5rem' }, item: { borderRadius: '50%' }, icon: { activeColor: '#ba68c8', hoverColor: '#ba68c8' } },
            tooltip: {
                root: { background: '#304562', borderRadius: '3px', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', color: 'rgba(255, 255, 255, 0.87)' },
                text: { padding: '0.5rem 0.5rem' },
                arrow: { color: '#304562' }
            },
            confirmpopup: {
                root: { background: '#1f2d40', borderRadius: '3px', shadow: '0px 11px 15px -7px rgba(0, 0, 0, 0.2), 0px 24px 38px 3px rgba(0, 0, 0, 0.14), 0px 9px 46px 8px rgba(0, 0, 0, 0.12)', color: 'rgba(255, 255, 255, 0.87)' },
                content: { padding: '1rem' },
                footer: { padding: '0 1rem 1rem 1rem' },
                icon: { size: '1.5rem' },
                arrow: { color: '#1f2d40' }
            },
            slidemenu: {
                root: { background: '#1f2d40', borderRadius: '3px', color: 'rgba(255, 255, 255, 0.87)', padding: '0.25rem 0' },
                backward: { color: 'rgba(255, 255, 255, 0.87)', padding: '0.75rem 1rem' },
                item: { activeColor: '{slidemenu.item.color}' }
            },
            divider: { root: { horizontalMargin: '1rem 0', verticalMargin: '0 1rem' } },
            fieldset: { root: { background: '#1f2d40', borderRadius: '3px', color: 'rgba(255, 255, 255, 0.87)' } },
            splitter: { root: { background: '#1f2d40', borderRadius: '3px', color: 'rgba(255, 255, 255, 0.87)' } },
            tabview: { nav: { background: 'transparent' } },
            toolbar: { root: { background: '#1f2d40', borderRadius: '3px', gap: '0.5rem', padding: '1rem' } },
            treetable: {
                header: { background: '#1f2d40', color: 'rgba(255, 255, 255, 0.6)', fontWeight: '600' },
                footer: { background: '#1f2d40', color: 'rgba(255, 255, 255, 0.87)', fontWeight: '600' },
                columnHeader: { background: '#1f2d40', color: 'rgba(255, 255, 255, 0.87)', fontWeight: '600' },
                row: { background: '#1f2d40', color: 'rgba(255, 255, 255, 0.87)', selectedBackground: 'rgba(186, 104, 200, 0.16)', selectedColor: 'rgba(255, 255, 255, 0.87)' },
                cell: { borderWidth: '0 0 1px 0' },
                sortIcon: { selectedColor: '#ba68c8' },
                loading: { iconSize: '2rem' },
                columnResize: { color: '#ba68c8' }
            },
            dataview: {
                header: { background: '#1f2d40', color: 'rgba(255, 255, 255, 0.6)', fontWeight: '600' },
                footer: { background: '#1f2d40', color: 'rgba(255, 255, 255, 0.87)', fontWeight: '600' },
                content: { background: '#1f2d40', color: 'rgba(255, 255, 255, 0.87)' },
                loading: { iconSize: '2rem' }
            },
            datascroller: {
                header: { background: '#1f2d40', color: 'rgba(255, 255, 255, 0.6)', fontWeight: '600' },
                footer: { background: '#1f2d40', color: 'rgba(255, 255, 255, 0.87)', fontWeight: '600' },
                content: { background: '#1f2d40', color: 'rgba(255, 255, 255, 0.87)' }
            },
            tree: {
                root: { background: '#1f2d40', color: 'rgba(255, 255, 255, 0.87)', borderRadius: '3px', padding: '1rem' },
                loading: { iconSize: '2rem' },
                node: { dragoverColor: 'rgba(255, 255, 255, 0.87)', dragoverBackground: 'rgba(255, 255, 255, 0.03)' }
            },
            orderlist: {
                header: { background: '#1f2d40', color: 'rgba(255, 255, 255, 0.87)', fontWeight: '600', borderRadius: '3px' },
                list: { background: '#1f2d40', color: 'rgba(255, 255, 255, 0.87)', padding: '0.5rem 0' },
                filterContainer: { background: '#1f2d40', padding: '1rem' }
            },
            picklist: {
                header: { background: '#1f2d40', color: 'rgba(255, 255, 255, 0.87)', fontWeight: '600', borderRadius: '3px' },
                list: { background: '#1f2d40', color: 'rgba(255, 255, 255, 0.87)', padding: '0.5rem 0' },
                filterContainer: { background: '#1f2d40', padding: '1rem' }
            },
            breadcrumb: { root: { background: '#1f2d40', borderRadius: '3px', padding: '1rem' }, item: { activeColor: 'rgba(255, 255, 255, 0.87)' } },
            dock: { container: { background: 'rgba(255, 255, 255, 0.1)', borderRadius: '0.5rem', padding: '0.5rem 0.5rem' }, item: { activeColor: '{dock.icon.hoverColor}' } },
            menubar: {
                root: { background: '#1f2d40', color: 'rgba(255, 255, 255, 0.87)', borderRadius: '3px', padding: '0.5rem' },
                item: { color: 'rgba(255, 255, 255, 0.87)', borderRadius: '0', activeColor: '{menubar.item.color}' },
                submenu: { background: '#1f2d40', padding: '0.25rem 0', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)' }
            },
            panelmenu: {
                content: { background: '#1f2d40', color: 'rgba(255, 255, 255, 0.87)', padding: '0.25rem 0' },
                header: { activeColor: 'rgba(255, 255, 255, 0.87)', activeBackground: '{panelmenu.header.background}' },
                item: { activeColor: 'rgba(255, 255, 255, 0.87)' }
            },
            steps: { connector: { offset: '50%' } },
            badge: {
                root: { background: '#ba68c8', color: '#1f1f1f', fontSize: '0.75rem', fontWeight: '700', size: '1.5rem' },
                large: { fontSize: '1.125rem', size: '2.25rem' },
                xlarge: { fontSize: '1.5rem', size: '3rem' },
                success: { background: '#c5e1a5', color: '#121212' },
                info: { background: '#81d4fa', color: '#121212' },
                warning: { background: '#ffe082', color: '#121212' },
                danger: { background: '#f48fb1', color: '#121212' },
                secondary: { background: '#78909c', color: '#242424' }
            },
            chip: { root: { background: '#304562', color: 'rgba(255, 255, 255, 0.87)', borderRadius: '16px' }, label: { lineHeight: '1.5' }, image: { size: '2rem' }, removeIcon: { borderRadius: '3px', focusRing: { offset: '0' } } },
            message: {
                root: { borderRadius: '3px', padding: '0.5rem 0.5rem', borderWidth: '1px' },
                icon: { size: '1rem' },
                text: { fontSize: '1rem' },
                success: { background: '#c8e6c9', color: '#224a23', borderColor: '#439446' },
                info: { background: '#b3e5fc', color: '#044868', borderColor: '#0891cf' },
                warn: { background: '#ffecb3', color: '#6d5100', borderColor: '#d9a300' },
                error: { background: '#ffcdd2', color: '#73000c', borderColor: '#e60017' }
            },
            messages: {
                root: { borderRadius: '3px', margin: '1rem 0' },
                wrapper: { padding: '1rem 1.5rem' },
                icon: { size: '1.5rem' },
                summary: { fontWeight: '700' },
                closeButton: { background: 'transparent', borderRadius: '50%', size: '2rem' },
                success: { background: '#c8e6c9', color: '#224a23' },
                info: { background: '#b3e5fc', color: '#044868' },
                warn: { background: '#ffecb3', color: '#6d5100' },
                error: { background: '#ffcdd2', color: '#73000c' }
            },
            toast: {
                message: { borderRadius: '3px', margin: '0 0 1rem 0', shadow: 'none' },
                success: { background: '#c8e6c9', color: '#224a23' },
                info: { background: '#b3e5fc', color: '#044868' },
                warn: { background: '#ffecb3', color: '#6d5100' },
                error: { background: '#ffcdd2', color: '#73000c' }
            },
            progressbar: { root: { background: '#304562', borderRadius: '3px', height: '1.5rem' }, value: { background: '#ba68c8' }, label: { color: '#000000' } },
            skeleton: { root: { background: 'rgba(255, 255, 255, 0.06)', borderRadius: '3px' }, wave: { background: 'linear-gradient(90deg, rgba(255, 255, 255, 0), rgba(255, 255, 255, 0.04), rgba(255, 255, 255, 0))' } },
            tag: {
                root: { background: '#ba68c8', color: '#ffffff', borderRadius: '3px', fontSize: '0.75rem', fontWeight: '700', padding: '0.25rem 0.4rem' },
                icon: { size: '0.75rem' },
                success: { background: '#c5e1a5', color: '#121212' },
                info: { background: '#81d4fa', color: '#121212' },
                warning: { background: '#ffe082', color: '#121212' },
                danger: { background: '#f48fb1', color: '#121212' }
            },
            avatar: { root: { background: '#304562', borderRadius: '3px' }, large: { width: '3rem', height: '3rem', fontSize: '1.5rem', iconSize: '1.5rem' }, xlarge: { width: '4rem', height: '4rem', fontSize: '2rem', iconSize: '2rem' } },
            carousel: { indicators: { padding: '1rem' } },
            galleria: {
                closeButton: { background: 'transparent', color: '#f8f9fa', borderRadius: '50%', size: '4rem' },
                caption: { background: 'rgba(0, 0, 0, 0.5)', color: '#f8f9fa', padding: '1rem' },
                thumbnailContainer: { background: 'rgba(0, 0, 0, 0.9)', padding: '1rem 0.25rem' },
                indicators: { padding: '1rem', onItemBackground: 'rgba(0, 0, 0, 0.5)' },
                mask: { background: 'rgba(0, 0, 0, 0.9)' }
            },
            timeline: { marker: { background: '#1f2d40', borderRadius: '50%', size: '1rem' }, connector: { color: '#304562', size: '2px' }, content: { horizontalPadding: '1rem 0' }, opposite: { horizontalPadding: '1rem 0' } },
            inplace: { display: { borderRadius: '3px', padding: '0.5rem 0.5rem', hoverBackground: 'rgba(255, 255, 255, 0.03)', hoverColor: 'rgba(255, 255, 255, 0.87)' } },
            terminal: { root: { background: '#1f2d40', color: 'rgba(255, 255, 255, 0.87)', padding: '1rem' }, prompt: { color: '{terminal.root.color}' } },
            metergroup: { meterContainer: { background: '#304562', borderRadius: '3px', size: '0.5rem' }, meter: { background: '#ba68c8' }, root: { gap: '1rem' } },
            organizationchart: {
                node: { background: '#1f2d40', color: 'rgba(255, 255, 255, 0.87)', padding: '1rem', selectedBackground: 'rgba(186, 104, 200, 0.16)', selectedColor: 'rgba(255, 255, 255, 0.87)' },
                connector: { color: 'rgba(255, 255, 255, 0.6)' },
                toggler: { background: 'inherit', color: 'inherit', borderRadius: '50%' }
            },
            scrolltop: {
                root: { background: 'rgba(186, 104, 200, 0.16)', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)' },
                icon: { color: 'rgba(255, 255, 255, 0.87)', size: '1.5rem' }
            },
            speeddial: { mask: { background: 'rgba(0, 0, 0, 0.4)', borderRadius: '3px' } },
            stepper: {
                nav: { padding: '0' },
                header: { padding: '0.5rem' },
                action: { background: 'transparent', borderRadius: '3px' },
                number: { activeBackground: 'rgba(186, 104, 200, 0.16)', activeColor: 'rgba(255, 255, 255, 0.87)', completedColor: 'rgba(255, 255, 255, 0.87)' },
                title: { activeColor: 'rgba(255, 255, 255, 0.87)', hoverColor: 'rgba(255, 255, 255, 0.6)' },
                separator: { color: '#304562', size: '2px', horizontalMargin: '1rem', completedColor: '#ba68c8', verticalMargin: 'calc(1.75rem + 2px)' },
                panels: { background: '#1f2d40', color: 'rgba(255, 255, 255, 0.87)', padding: '1rem' },
                content: { background: '#1f2d40', color: 'rgba(255, 255, 255, 0.87)' }
            },
            floatlabel: { label: { color: 'rgba(255, 255, 255, 0.6)', offsetX: '0.5rem', transitionDuration: '0.2s', invalidColor: '#ef9a9a', activeColor: '{floatlabel.label.color}', activeFontSize: '12px' } },
            iconfield: { root: { iconOffset: '0.5rem', inputPadding: '2rem' } },
            colorpicker: { panel: { background: '#1f2d40' }, handle: { borderColor: '#ffffff' } },
            fileupload: { buttonbar: { background: '#1f2d40', color: 'rgba(255, 255, 255, 0.87)', padding: '1rem', gap: '0.5rem' }, content: { background: '#1f2d40', color: 'rgba(255, 255, 255, 0.87)', padding: '2rem 1rem' } },
            inputmask: { root: { focusShadow: '0 0 0 1px #cf95d9', invalidBorderColor: '#ef9a9a', invalidFocusShadow: '0 0 0 1px #cf95d9', placeholderColor: 'rgba(255, 255, 255, 0.6)' } },
            inputtextarea: { root: { focusShadow: '0 0 0 1px #cf95d9', invalidBorderColor: '#ef9a9a', invalidFocusShadow: '0 0 0 1px #cf95d9' } },
            inputnumber: { input: { focusShadow: '0 0 0 1px #cf95d9', invalidBorderColor: '#ef9a9a', invalidFocusShadow: '0 0 0 1px #cf95d9', placeholderColor: 'rgba(255, 255, 255, 0.6)' } },
            inputgroup: { addon: { minWidth: '2.357rem', paddingX: '0.5rem', paddingY: '0.5rem' } },
            multistatecheckbox: { root: { invalidBorderColor: '#ef9a9a' } },
            tristatecheckbox: { root: { invalidBorderColor: '#ef9a9a' } },
            image: { indicator: { color: '#f8f9fa' }, action: { color: '#f8f9fa', hoverColor: '#f8f9fa', activeColor: '#f8f9fa' }, mask: { color: 'light-dark(#000, #fff)' } },
            mobilenav: { mask: { unstyledBackground: 'rgba(0, 0, 0, 0.4)' } },
            tabmenu: { item: { pressedColor: 'rgba(255, 255, 255, 0.87)', pressedBackground: 'rgb(31, 45, 64)' } }
        },
        semantic: {
            colorSchemeValue: 'light dark',
            typography: { fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol"', fontSize: '1rem', componentFontSize: '1rem' },
            spacing: { inline: '0.5rem', content: '1rem' },
            disabledOpacity: '0.4',
            primary: {
                50: '#faf4fb',
                100: '#e7cbec',
                200: '#d4a2dd',
                300: '#c279ce',
                400: '#af50bf',
                500: '#9c27b0',
                600: '#852196',
                700: '#6d1b7b',
                800: '#561561',
                900: '#3e1046',
                950: '#3e1046',
                color: '#ba68c8',
                contrastColor: '#ffffff',
                hoverColor: '#b052c0',
                activeColor: '#a241b2'
            },
            buttonPalette: { primary: '#ffffff', primaryActive: '#ffffff', primaryQuiet: '#ba68c8' },
            text: { color: 'rgba(255, 255, 255, 0.87)', mutedColor: 'rgba(255, 255, 255, 0.6)' },
            surface: {
                0: '#17212f',
                50: '#2e3744',
                100: '#454d59',
                200: '#5d646d',
                300: '#747a82',
                400: '#8b9097',
                500: '#a2a6ac',
                600: '#b9bcc1',
                700: '#d1d3d5',
                800: '#e8e9ea',
                900: '#ffffff',
                950: '#ffffff',
                ground: '#17212f',
                section: '#17212f',
                card: '#1f2d40',
                overlay: '#1f2d40',
                border: '#304562'
            },
            overlay: { background: '#1f2d40', color: 'rgba(255, 255, 255, 0.87)', borderColor: '#304562' },
            selectionSurface: { subtle: '#17212f', filled: 'rgba(255, 255, 255, 0.03)', hover: 'rgba(255, 255, 255, 0.03)', active: '#304562', selectedText: 'rgba(255, 255, 255, 0.87)', selectedBackground: 'rgba(186, 104, 200, 0.16)' },
            focusRing: { width: '1px', color: '#cf95d9', shadow: '0 0 0 1px #cf95d9' },
            formField: {
                paddingX: '0.5rem',
                paddingY: '0.5rem',
                borderWidth: '1px',
                borderStyle: 'solid',
                borderColor: '#304562',
                color: 'rgba(255, 255, 255, 0.87)',
                background: '#17212f',
                borderRadius: '3px',
                hoverBorderColor: '#ba68c8',
                focusBorderColor: '#ba68c8',
                filledBackground: '#304562'
            }
        },
        primitive: { borderRadius: { sm: '3px', md: '3px', lg: '3px', xl: '3px' } },
        extend: {
            legacyFlex: {
                gray: { 50: '#e8e9ea', 100: '#d1d3d5', 200: '#b9bcc1', 300: '#a2a6ac', 400: '#8b9097', 500: '#747a82', 600: '#5d646d', 700: '#454d59', 800: '#2e3744', 900: '#17212f' },
                blue: { 50: '#f4fafe', 100: '#cae6fc', 200: '#a0d2fa', 300: '#75bef8', 400: '#4baaf5', 500: '#2196f3', 600: '#1c80cf', 700: '#1769aa', 800: '#125386', 900: '#0d3c61' },
                green: { 50: '#f6fbf6', 100: '#d4ecd5', 200: '#b2ddb4', 300: '#90cd93', 400: '#6ebe71', 500: '#4caf50', 600: '#419544', 700: '#357b38', 800: '#2a602c', 900: '#1e4620' },
                yellow: { 50: '#fffcf5', 100: '#fef0cd', 200: '#fde4a5', 300: '#fdd87d', 400: '#fccc55', 500: '#fbc02d', 600: '#d5a326', 700: '#b08620', 800: '#8a6a19', 900: '#644d12' },
                cyan: { 50: '#f2fcfd', 100: '#c2eff5', 200: '#91e2ed', 300: '#61d5e4', 400: '#30c9dc', 500: '#00bcd4', 600: '#00a0b4', 700: '#008494', 800: '#006775', 900: '#004b55' },
                pink: { 50: '#fef4f7', 100: '#fac9da', 200: '#f69ebc', 300: '#f1749e', 400: '#ed4981', 500: '#e91e63', 600: '#c61a54', 700: '#a31545', 800: '#801136', 900: '#5d0c28' },
                indigo: { 50: '#f5f6fb', 100: '#d1d5ed', 200: '#acb4df', 300: '#8893d1', 400: '#6372c3', 500: '#3f51b5', 600: '#36459a', 700: '#2c397f', 800: '#232d64', 900: '#192048' },
                teal: { 50: '#f2faf9', 100: '#c2e6e2', 200: '#91d2cc', 300: '#61beb5', 400: '#30aa9f', 500: '#009688', 600: '#008074', 700: '#00695f', 800: '#00534b', 900: '#003c36' },
                orange: { 50: '#fff8f2', 100: '#fde0c2', 200: '#fbc791', 300: '#f9ae61', 400: '#f79530', 500: '#f57c00', 600: '#d06900', 700: '#ac5700', 800: '#874400', 900: '#623200' },
                bluegray: { 50: '#f7f9f9', 100: '#d9e0e3', 200: '#bbc7cd', 300: '#9caeb7', 400: '#7e96a1', 500: '#607d8b', 600: '#526a76', 700: '#435861', 800: '#35454c', 900: '#263238' },
                purple: { 50: '#faf4fb', 100: '#e7cbec', 200: '#d4a2dd', 300: '#c279ce', 400: '#af50bf', 500: '#9c27b0', 600: '#852196', 700: '#6d1b7b', 800: '#561561', 900: '#3e1046' },
                red: { 100: '#ffd1ce', 200: '#ffada7', 300: '#ff8980', 400: '#ff6459', 500: '#ff4032', 600: '#d9362b', 700: '#b32d23', 800: '#8c231c', 900: '#661a14' },
                surfaceSection: '#17212f'
            }
        }
    }
};

export default legacyPresetOverrides;
