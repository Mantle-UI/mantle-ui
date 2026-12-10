// Generated with scripts/generate-legacy-presets.mjs. Do not edit directly.
const legacyPresetOverrides = {
    colorScheme: 'light',
    tokens: {
        components: {
            button: {
                root: {
                    borderRadius: '4px',
                    fontSize: '1rem',
                    fontWeight: '500',
                    iconGap: '0.5rem',
                    disabledOpacity: '1',
                    roundedRadius: '2rem',
                    raisedShadow: '0 3px 1px -2px rgba(0, 0, 0, 0.2), 0 2px 2px 0 rgba(0, 0, 0, 0.14), 0 1px 5px 0 rgba(0, 0, 0, 0.12)',
                    paddingX: '0.75rem',
                    paddingY: '0.571rem',
                    background: '{primary.color}',
                    borderWidth: '0',
                    borderStyle: 'none',
                    borderColor: 'currentColor',
                    color: '{primary.contrastColor}',
                    hoverBackground: '{primary.hoverColor}',
                    hoverColor: '#ffffff',
                    activeBackground: '{primary.activeColor}',
                    activeColor: '#ffffff',
                    gap: '0px',
                    iconOnlyWidth: '2.25rem',
                    iconOnlyPadding: '0.571rem',
                    focusShadow: 'none',
                    focusOutline: '2px solid {text.color}',
                    focusBackground: 'rgba(63, 81, 181, 0.76)'
                },
                small: { fontSize: '0.875rem', paddingX: '0.65625rem', paddingY: '0.499625rem' },
                large: { fontSize: '1.25rem', paddingX: '0.9375rem', paddingY: '0.71375rem' },
                outlined: { background: 'transparent' },
                quiet: { color: '#3F51B5', hoverBackground: 'rgba(63, 81, 181, 0.04)', hoverBorderColor: 'transparent' },
                text: { background: 'transparent', borderColor: 'transparent' },
                secondary: {
                    quietHoverBackground: 'rgba(255, 64, 129, 0.04)',
                    background: '#ff4081',
                    color: '#ffffff',
                    hoverBackground: 'rgba(255, 64, 129, 0.92)',
                    hoverColor: '#ffffff',
                    activeBackground: 'rgba(255, 64, 129, 0.68)',
                    activeColor: '#ffffff',
                    quietColor: '#ff4081'
                },
                success: {
                    quietHoverBackground: 'rgba(104, 159, 56, 0.04)',
                    background: '#689f38',
                    color: '#ffffff',
                    hoverBackground: 'rgba(104, 159, 56, 0.92)',
                    hoverColor: '#ffffff',
                    activeBackground: 'rgba(104, 159, 56, 0.68)',
                    activeColor: '#ffffff',
                    quietColor: '#689f38'
                },
                info: {
                    quietHoverBackground: 'rgba(33, 150, 243, 0.04)',
                    background: '#2196f3',
                    color: '#ffffff',
                    hoverBackground: 'rgba(33, 150, 243, 0.92)',
                    hoverColor: '#ffffff',
                    activeBackground: 'rgba(33, 150, 243, 0.68)',
                    activeColor: '#ffffff',
                    quietColor: '#2196f3'
                },
                warning: {
                    quietHoverBackground: 'rgba(251, 192, 45, 0.04)',
                    background: '#fbc02d',
                    color: '#212529',
                    hoverBackground: 'rgba(251, 192, 45, 0.92)',
                    hoverColor: '#212529',
                    activeBackground: 'rgba(251, 192, 45, 0.68)',
                    activeColor: '#212529',
                    quietColor: '#fbc02d'
                },
                danger: {
                    quietHoverBackground: 'rgba(211, 47, 47, 0.04)',
                    background: '#d32f2f',
                    color: '#ffffff',
                    hoverBackground: 'rgba(211, 47, 47, 0.92)',
                    hoverColor: '#ffffff',
                    activeBackground: 'rgba(211, 47, 47, 0.68)',
                    activeColor: '#ffffff',
                    quietColor: '#d32f2f'
                },
                help: {
                    quietHoverBackground: 'rgba(156, 39, 176, 0.04)',
                    background: '#9c27b0',
                    color: '#ffffff',
                    hoverBackground: 'rgba(156, 39, 176, 0.92)',
                    hoverColor: '#ffffff',
                    activeBackground: 'rgba(156, 39, 176, 0.68)',
                    activeColor: '#ffffff',
                    quietColor: '#9c27b0'
                },
                contrast: {
                    background: '#212121',
                    color: '#ffffff',
                    hoverBackground: '#424242',
                    hoverColor: '#ffffff',
                    activeBackground: 'rgba(33, 33, 33, 0.68)',
                    activeColor: '#ffffff',
                    quietColor: '#212121',
                    quietHoverBackground: 'rgba(33, 33, 33, 0.04)'
                },
                link: {
                    color: '#3F51B5',
                    background: 'transparent',
                    borderColor: 'transparent',
                    hoverColor: '#3F51B5',
                    hoverBackground: 'transparent',
                    hoverBorderColor: 'transparent',
                    activeColor: '#3F51B5',
                    activeBackground: 'transparent',
                    activeBorderColor: 'transparent',
                    focusOutline: '2px solid {button.link.color}'
                }
            },
            selectButton: {
                button: {
                    invalidBorderColor: '#b00020',
                    focusRing: { width: '2px', style: 'solid', color: '{selectButton.button.color}', offset: '2px' },
                    selectedBackground: '#e0e0e1',
                    selectedBorderColor: '#e0e0e1',
                    selectedColor: 'rgba(0, 0, 0, 0.87)',
                    selectedHoverBackground: '#d9d8d9',
                    selectedHoverBorderColor: '#d9d8d9'
                },
                label: { selectedHoverColor: 'rgba(0, 0, 0, 0.87)' }
            },
            toggleButton: {
                root: {
                    invalidBorderColor: '#b00020',
                    selectedBackground: '#e0e0e1',
                    selectedBorderColor: '#e0e0e1',
                    selectedColor: 'rgba(0, 0, 0, 0.87)',
                    selectedHoverBackground: '#d9d8d9',
                    selectedHoverBorderColor: '#d9d8d9',
                    selectedHoverColor: 'rgba(0, 0, 0, 0.87)'
                },
                icon: { selectedColor: 'rgba(0, 0, 0, 0.6)', selectedHoverColor: 'rgba(0, 0, 0, 0.6)' }
            },
            inputtext: {
                root: {
                    background: '#ffffff',
                    borderRadius: '4px',
                    color: 'rgba(0, 0, 0, 0.87)',
                    hoverBorderColor: 'rgba(0, 0, 0, 0.87)',
                    focusBorderColor: '#3F51B5',
                    focusShadow: 'inset 0 0 0 1px #3F51B5, inset 0 0 0 1px #3F51B5, inset 0 0 0 1px #3F51B5, inset 0 0 0 1px #3F51B5',
                    filledBackground: '#f5f5f5',
                    invalidBorderColor: '#b00020',
                    invalidFocusShadow: 'inset 0 0 0 1px #b00020, inset 0 0 0 1px #b00020, inset 0 0 0 1px #b00020, inset 0 0 0 1px #b00020',
                    placeholderColor: 'rgba(0, 0, 0, 0.6)'
                },
                small: { paddingX: '0.65625rem', paddingY: '0.65625rem', fontSize: '0.875rem' },
                large: { paddingX: '0.9375rem', paddingY: '0.9375rem', fontSize: '1.25rem' }
            },
            dropdown: {
                root: {
                    background: '#ffffff',
                    borderRadius: '4px',
                    hoverBorderColor: 'rgba(0, 0, 0, 0.87)',
                    focusBorderColor: '#3F51B5',
                    filledBackground: '#f5f5f5',
                    focusShadow: 'inset 0 0 0 1px #3F51B5, inset 0 0 0 1px #3F51B5, inset 0 0 0 1px #3F51B5, inset 0 0 0 1px #3F51B5',
                    invalidBorderColor: '#b00020',
                    invalidFocusShadow: 'inset 0 0 0 1px #b00020, inset 0 0 0 1px #b00020, inset 0 0 0 1px #b00020, inset 0 0 0 1px #b00020',
                    filledInvalidFocusShadow: 'none',
                    filledInvalidKeyboardOutline: '2px solid {formField.focusBorderColor}'
                },
                label: { placeholderColor: 'rgba(0, 0, 0, 0.6)' },
                trigger: { color: 'rgba(0, 0, 0, 0.6)', width: '2.357rem' },
                panel: { background: '#ffffff', color: 'rgba(0, 0, 0, 0.87)', borderRadius: '4px', shadow: '0 5px 5px -3px rgba(0, 0, 0, 0.2), 0 8px 10px 1px rgba(0, 0, 0, 0.14), 0 3px 14px 2px rgba(0, 0, 0, 0.12)', listPadding: '0' },
                header: { padding: '0.75rem' },
                option: { color: 'rgba(0, 0, 0, 0.87)', padding: '0.75rem 0.75rem', focusBackground: 'rgba(0, 0, 0, 0.04)', selectedBackground: 'rgba(63, 81, 181, 0.12)', selectedFocusBackground: 'rgba(63, 81, 181, 0.24)' },
                optionGroup: { padding: '0.75rem', color: 'rgba(0, 0, 0, 0.6)', background: '#ffffff', fontWeight: '400' }
            },
            autocomplete: {
                panel: { background: '#ffffff', borderRadius: '4px', color: 'rgba(0, 0, 0, 0.87)', shadow: '0 5px 5px -3px rgba(0, 0, 0, 0.2), 0 8px 10px 1px rgba(0, 0, 0, 0.14), 0 3px 14px 2px rgba(0, 0, 0, 0.12)' },
                option: { color: 'rgba(0, 0, 0, 0.87)', background: 'transparent', borderRadius: '0', groupColor: 'rgba(0, 0, 0, 0.6)', groupBackground: '#ffffff', selectedBackground: 'rgba(63, 81, 181, 0.12)', selectedColor: '#3F51B5' },
                multipleContainer: {
                    gap: '0.5rem',
                    hoverBorderColor: 'rgba(0, 0, 0, 0.87)',
                    focusBorderColor: '#3F51B5',
                    focusShadow: 'inset 0 0 0 1px #3F51B5, inset 0 0 0 1px #3F51B5, inset 0 0 0 1px #3F51B5, inset 0 0 0 1px #3F51B5',
                    invalidBorderColor: '#b00020',
                    invalidFocusShadow: 'inset 0 0 0 1px #b00020, inset 0 0 0 1px #b00020, inset 0 0 0 1px #b00020, inset 0 0 0 1px #b00020',
                    joinedInvalidFocusShadow: '{autocomplete.multipleContainer.invalidFocusShadow}'
                },
                multipleInput: { color: 'rgba(0, 0, 0, 0.87)' },
                token: { background: 'rgba(63, 81, 181, 0.12)', borderRadius: '4px', color: '#3F51B5' },
                input: {
                    focusShadow: 'inset 0 0 0 1px #3F51B5, inset 0 0 0 1px #3F51B5, inset 0 0 0 1px #3F51B5, inset 0 0 0 1px #3F51B5',
                    invalidBorderColor: '#b00020',
                    invalidFocusShadow: 'inset 0 0 0 1px #b00020, inset 0 0 0 1px #b00020, inset 0 0 0 1px #b00020, inset 0 0 0 1px #b00020',
                    joinedBorderWidth: '{autocomplete.input.borderWidth}',
                    joinedFocusShadow: '{autocomplete.input.focusShadow}',
                    joinedInvalidFocusShadow: '{autocomplete.input.invalidFocusShadow}'
                },
                root: { joinedBorderWidth: '0px', joinedFocusShadow: 'none' }
            },
            checkbox: {
                root: {
                    background: '#ffffff',
                    color: 'rgba(0, 0, 0, 0.87)',
                    height: '18px',
                    width: '18px',
                    borderRadius: '2px',
                    checkedBackground: '#3F51B5',
                    checkedBorderColor: '#3F51B5',
                    checkedHoverBackground: '#3F51B5',
                    checkedHoverBorderColor: '#3F51B5',
                    focusBorderColor: '#757575',
                    invalidBorderColor: '#b00020',
                    invalidHoverBorderColor: 'color-mix(in srgb, {checkbox.root.invalidBorderColor} 92%, black)',
                    invalidCheckedHoverBackground: '{checkbox.root.invalidHoverBorderColor}'
                }
            },
            radiobutton: {
                root: {
                    background: '#ffffff',
                    color: 'rgba(0, 0, 0, 0.87)',
                    borderRadius: '50%',
                    height: '20px',
                    width: '20px',
                    checkedBackground: '#ffffff',
                    checkedBorderColor: '#3F51B5',
                    checkedHoverBackground: '#ffffff',
                    checkedHoverBorderColor: '#3F51B5',
                    focusBorderColor: '#3F51B5',
                    invalidBorderColor: '#b00020'
                },
                icon: { size: '10px', color: '#3F51B5' }
            },
            inputswitch: {
                root: {
                    height: '1rem',
                    width: '2.75rem',
                    background: 'rgba(0, 0, 0, 0.38)',
                    borderRadius: '0.5rem',
                    handleBackground: '#ffffff',
                    checkedBackground: 'rgba(63, 81, 181, 0.5)',
                    checkedHandleBackground: '#3F51B5',
                    checkedHoverBackground: 'rgba(63, 81, 181, 0.5)',
                    invalidBorderColor: '#b00020'
                },
                handle: { size: '1.5rem', offset: '-1px', borderRadius: '50%', transitionDuration: '0.2s', checkedTravelAdjustment: 'calc(0.25rem - 2px)' }
            },
            dialog: {
                root: {
                    borderRadius: '4px',
                    shadow: '0 11px 15px -7px rgba(0, 0, 0, 0.2), 0 24px 38px 3px rgba(0, 0, 0, 0.14), 0 9px 46px 8px rgba(0, 0, 0, 0.12)',
                    borderWidth: '0',
                    borderStyle: 'none',
                    borderColor: 'currentColor',
                    background: '#ffffff',
                    color: 'rgba(0, 0, 0, 0.87)'
                },
                header: { background: '#ffffff', color: 'rgba(0, 0, 0, 0.87)', padding: '1.25rem' },
                content: { background: '#ffffff', color: 'rgba(0, 0, 0, 0.87)', padding: '0 1.25rem 1.25rem 1.25rem' },
                footer: { background: '#ffffff', color: 'rgba(0, 0, 0, 0.87)', padding: '0.75rem 1.25rem' },
                title: { fontSize: '1.25rem', fontWeight: '500' },
                closeButton: { background: 'transparent', color: 'rgba(0, 0, 0, 0.6)', borderRadius: '50%', size: '2rem', hoverBackground: 'rgba(0, 0, 0, 0.04)', hoverColor: 'rgba(0, 0, 0, 0.6)' },
                mask: { background: 'rgba(0, 0, 0, 0.32)' }
            },
            sidebar: {
                root: { background: '#ffffff', shadow: '0 11px 15px -7px rgba(0, 0, 0, 0.2), 0 24px 38px 3px rgba(0, 0, 0, 0.14), 0 9px 46px 8px rgba(0, 0, 0, 0.12)', color: 'rgba(0, 0, 0, 0.87)', borderRadius: '0' },
                header: { padding: '0.75rem' },
                content: { padding: '0 0.75rem 0.75rem' },
                mask: { background: 'rgba(0, 0, 0, 0.32)' }
            },
            overlaypanel: {
                root: { background: '#ffffff', borderRadius: '4px', shadow: '0 11px 15px -7px rgba(0, 0, 0, 0.2), 0 24px 38px 3px rgba(0, 0, 0, 0.14), 0 9px 46px 8px rgba(0, 0, 0, 0.12)', color: 'rgba(0, 0, 0, 0.87)' },
                content: { padding: '1.5rem' },
                closeButton: { background: '#3F51B5', borderRadius: '50%', color: '#ffffff', size: '2rem', hoverBackground: 'rgba(63, 81, 181, 0.92)', hoverColor: '#ffffff' },
                arrow: { color: '#ffffff' }
            },
            menu: {
                root: { background: '#ffffff', borderRadius: '4px', color: 'rgba(0, 0, 0, 0.87)', padding: '0.5rem 0' },
                item: { color: 'rgba(0, 0, 0, 0.87)', borderRadius: '0' },
                separator: { margin: '0.5rem 0' },
                submenuHeader: { background: '#ffffff', color: 'rgba(0, 0, 0, 0.6)', padding: '0.75rem', fontWeight: '400' }
            },
            tieredmenu: {
                root: { background: '#ffffff', borderRadius: '4px', color: 'rgba(0, 0, 0, 0.87)', padding: '0.5rem 0', width: '12.5rem' },
                item: { color: 'rgba(0, 0, 0, 0.87)', borderRadius: '0' },
                submenu: { background: '#ffffff', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', padding: '0.5rem 0' },
                submenuIcon: { size: '0.875rem' },
                separator: { margin: '0.5rem 0' }
            },
            contextmenu: {
                root: { background: '#ffffff', borderRadius: '4px', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', color: 'rgba(0, 0, 0, 0.87)', padding: '0.5rem 0' },
                item: { color: 'rgba(0, 0, 0, 0.87)', borderRadius: '0' },
                submenu: { background: '#ffffff', borderRadius: '4px', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', padding: '0.5rem 0' },
                submenuIcon: { size: '0.875rem' },
                separator: { margin: '0.5rem 0' }
            },
            megamenu: {
                root: { background: 'transparent', borderRadius: '4px', color: 'rgba(0, 0, 0, 0.87)', padding: '0.75rem' },
                item: { color: 'rgba(0, 0, 0, 0.87)', borderRadius: '0' },
                button: { color: 'rgba(0, 0, 0, 0.6)', borderRadius: '50%', size: '2rem' },
                panel: { background: '#ffffff', color: 'rgba(0, 0, 0, 0.87)', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)' }
            },
            listbox: {
                root: { background: '#ffffff', borderRadius: '4px', color: 'rgba(0, 0, 0, 0.87)', invalidBorderColor: '#b00020' },
                option: { hoverBackground: 'rgba(0, 0, 0, 0.04)', hoverColor: 'rgba(0, 0, 0, 0.87)', selectedFocusBackground: 'rgba(63, 81, 181, 0.24)' },
                list: { padding: '0' },
                header: { background: '#ffffff', color: 'rgba(0, 0, 0, 0.87)', padding: '0.75rem' }
            },
            multiselect: {
                panel: { background: '#ffffff', borderRadius: '4px', shadow: '0 5px 5px -3px rgba(0, 0, 0, 0.2), 0 8px 10px 1px rgba(0, 0, 0, 0.14), 0 3px 14px 2px rgba(0, 0, 0, 0.12)', color: 'rgba(0, 0, 0, 0.87)' },
                root: {
                    background: '#ffffff',
                    borderRadius: '4px',
                    filledBackground: '#f5f5f5',
                    invalidBorderColor: '#b00020',
                    invalidFocusShadow: 'inset 0 0 0 1px #b00020, inset 0 0 0 1px #b00020, inset 0 0 0 1px #b00020, inset 0 0 0 1px #b00020',
                    filledInvalidFocusShadow: 'none',
                    filledInvalidKeyboardOutline: '2px solid {formField.focusBorderColor}',
                    focusShadow: 'inset 0 0 0 1px #3F51B5, inset 0 0 0 1px #3F51B5, inset 0 0 0 1px #3F51B5, inset 0 0 0 1px #3F51B5',
                    focusRing: { width: '0px', offset: '0px' }
                },
                label: { placeholderColor: 'rgba(0, 0, 0, 0.6)' },
                trigger: { color: 'rgba(0, 0, 0, 0.6)', width: '2.357rem' },
                list: { padding: '0' },
                header: { background: '#ffffff', color: 'rgba(0, 0, 0, 0.87)', padding: '0.75rem' },
                option: { selectedFocusBackground: 'rgba(63, 81, 181, 0.24)' }
            },
            calendar: {
                panel: { background: '#ffffff', borderRadius: '4px', color: 'rgba(0, 0, 0, 0.87)', padding: '0.5rem' },
                header: { background: '#ffffff', color: 'rgba(0, 0, 0, 0.87)', padding: '0.5rem', fontWeight: '500' },
                navigationButton: {
                    color: 'rgba(0, 0, 0, 0.6)',
                    size: '2rem',
                    borderRadius: '50%',
                    hoverColor: 'rgba(0, 0, 0, 0.6)',
                    hoverBackground: 'rgba(0, 0, 0, 0.04)',
                    overlayActiveColor: '{calendar.navigationButton.hoverColor}',
                    overlayActiveBackground: '{calendar.navigationButton.hoverBackground}'
                },
                grid: { headerPadding: '0.5rem', cellPadding: '0.5rem', compactHeaderPadding: '0', compactCellPadding: '0' },
                day: {
                    size: '2.25rem',
                    borderRadius: '50%',
                    todayShadow: '0 0 0 1px rgba(0, 0, 0, 0.38)',
                    selectedBackground: 'rgba(63, 81, 181, 0.12)',
                    selectedColor: '#3F51B5',
                    hoverBackground: 'rgba(0, 0, 0, 0.04)',
                    hoverColor: '{calendar.day.color}',
                    todayHoverColor: 'rgba(0, 0, 0, 0.87)'
                },
                timePicker: { padding: '0.5rem' },
                buttonbar: { padding: '0.75rem 0' },
                input: {
                    focusShadow: 'none',
                    focusBorderColor: '#3F51B5',
                    invalidBorderColor: '#b00020',
                    invalidOpenFocusShadow: 'none',
                    invalidFocusShadow: 'inset 0 0 0 1px #b00020, inset 0 0 0 1px #b00020, inset 0 0 0 1px #b00020, inset 0 0 0 1px #b00020',
                    invalidOpenFocusBorderColor: '#3F51B5',
                    joinedFrameFocusShadow: 'inset 0 0 0 1px #3F51B5, inset 0 0 0 1px #3F51B5, inset 0 0 0 1px #3F51B5, inset 0 0 0 1px #3F51B5',
                    joinedFrameOpenFocusShadow: 'none',
                    joinedFrameInvalidFocusShadow: 'inset 0 0 0 1px #b00020, inset 0 0 0 1px #b00020, inset 0 0 0 1px #b00020, inset 0 0 0 1px #b00020',
                    joinedFrameInvalidOpenFocusShadow: 'none',
                    joinedInvalidFocusBorderColor: '#3F51B5',
                    joinedFrameOpenFocusBorderColor: 'rgba(0, 0, 0, 0.38)',
                    joinedFrameOpenFocusHoverBorderColor: 'rgba(0, 0, 0, 0.87)'
                }
            },
            panel: { root: { borderRadius: '4px', background: '#ffffff', color: 'rgba(0, 0, 0, 0.87)' }, toggler: { focusShadow: 'inset 0 0 0 999px rgba(0, 0, 0, 0.12)' } },
            card: {
                root: { background: '#ffffff', color: 'rgba(0, 0, 0, 0.87)', borderRadius: '4px', shadow: '0 2px 1px -1px rgba(0, 0, 0, 0.2), 0 1px 1px 0 rgba(0, 0, 0, 0.14), 0 1px 3px 0 rgba(0, 0, 0, 0.12)', borderWidth: '0px' },
                body: { padding: '0.75rem' },
                title: { fontSize: '1.5rem', fontWeight: '700', marginBottom: '0.5rem' },
                subtitle: { fontSize: '1em', fontWeight: '400', marginBottom: '0.5rem' },
                content: { paddingY: '0.75rem' },
                footer: { paddingTop: '0.75rem' }
            },
            paginator: { root: { background: '#ffffff', color: 'rgba(0, 0, 0, 0.87)', borderRadius: '4px' }, current: { color: 'rgba(0, 0, 0, 0.6)' } },
            datatable: {
                columnHeader: { background: '#ffffff', color: 'rgba(0, 0, 0, 0.87)', fontWeight: '500' },
                cell: { borderWidth: '0 0 1px 0', selectedBackground: 'rgba(63, 81, 181, 0.12)', selectedColor: '#3F51B5' },
                header: { background: '#ffffff', color: 'rgba(0, 0, 0, 0.87)', fontWeight: '500' },
                footer: { background: '#ffffff', color: 'rgba(0, 0, 0, 0.87)', fontWeight: '500' },
                row: { background: '#ffffff', color: 'rgba(0, 0, 0, 0.87)', selectedBackground: 'rgba(63, 81, 181, 0.12)', selectedColor: '#3F51B5' },
                sortIcon: { selectedColor: 'rgba(0, 0, 0, 0.87)' },
                loading: { iconSize: '2rem' },
                columnResize: { color: '#3F51B5' },
                filterPanel: { background: '#ffffff', color: 'rgba(0, 0, 0, 0.87)', borderRadius: '4px', shadow: '0 5px 5px -3px rgba(0, 0, 0, 0.2), 0 8px 10px 1px rgba(0, 0, 0, 0.14), 0 3px 14px 2px rgba(0, 0, 0, 0.12)' },
                dragSelection: { background: 'rgba(63, 81, 181, 0.16)' }
            },
            chips: {
                multipleContainer: { focusBorderColor: '#3F51B5', focusShadow: 'none', invalidBorderColor: '#b00020', invalidFocusShadow: 'none', minHeight: 'calc(38rem / 14 + 2px)' },
                input: { color: 'rgba(0, 0, 0, 0.87)', placeholderColor: 'rgba(0, 0, 0, 0.6)' },
                token: { background: 'rgba(0, 0, 0, 0.12)', borderRadius: '16px', color: 'rgba(0, 0, 0, 0.87)' }
            },
            inputotp: {
                root: { gap: '0.5rem' },
                input: {
                    focusShadow: 'inset 0 0 0 1px #3F51B5, inset 0 0 0 1px #3F51B5, inset 0 0 0 1px #3F51B5, inset 0 0 0 1px #3F51B5',
                    invalidBorderColor: '#b00020',
                    invalidFocusShadow: 'inset 0 0 0 1px #b00020, inset 0 0 0 1px #b00020, inset 0 0 0 1px #b00020, inset 0 0 0 1px #b00020'
                }
            },
            password: {
                panel: { background: '#ffffff', borderRadius: '4px', shadow: '0 5px 5px -3px rgba(0, 0, 0, 0.2), 0 8px 10px 1px rgba(0, 0, 0, 0.14), 0 3px 14px 2px rgba(0, 0, 0, 0.12)', color: 'rgba(0, 0, 0, 0.87)', padding: '0.75rem' },
                meter: { background: 'rgba(63, 81, 181, 0.32)', marginBottom: '0.5rem' },
                input: {
                    focusShadow: 'inset 0 0 0 1px #3F51B5, inset 0 0 0 1px #3F51B5, inset 0 0 0 1px #3F51B5, inset 0 0 0 1px #3F51B5',
                    invalidBorderColor: '#b00020',
                    invalidFocusShadow: 'inset 0 0 0 1px #b00020, inset 0 0 0 1px #b00020, inset 0 0 0 1px #b00020, inset 0 0 0 1px #b00020'
                },
                info: { weakColor: 'currentColor', mediumColor: 'currentColor' }
            },
            mention: {
                panel: { background: '#ffffff', borderRadius: '4px', shadow: '0 5px 5px -3px rgba(0, 0, 0, 0.2), 0 8px 10px 1px rgba(0, 0, 0, 0.14), 0 3px 14px 2px rgba(0, 0, 0, 0.12)', color: 'rgba(0, 0, 0, 0.87)' },
                option: { background: 'transparent', borderRadius: '0', color: 'rgba(0, 0, 0, 0.87)', selectedBackground: 'rgba(63, 81, 181, 0.12)', selectedColor: '#3F51B5' },
                input: {
                    focusShadow: 'inset 0 0 0 1px #3F51B5, inset 0 0 0 1px #3F51B5, inset 0 0 0 1px #3F51B5, inset 0 0 0 1px #3F51B5',
                    invalidFocusShadow: 'inset 0 0 0 1px #b00020, inset 0 0 0 1px #b00020, inset 0 0 0 1px #b00020, inset 0 0 0 1px #b00020'
                },
                root: { invalidBorderColor: '#b00020' }
            },
            treeselect: {
                root: {
                    background: '#ffffff',
                    borderRadius: '4px',
                    filledBackground: '#f5f5f5',
                    invalidBorderColor: '#b00020',
                    invalidFocusShadow: 'inset 0 0 0 1px #b00020, inset 0 0 0 1px #b00020, inset 0 0 0 1px #b00020, inset 0 0 0 1px #b00020',
                    filledInvalidFocusShadow: 'none',
                    filledInvalidKeyboardOutline: '2px solid {formField.focusBorderColor}',
                    focusShadow: 'inset 0 0 0 1px #3F51B5, inset 0 0 0 1px #3F51B5, inset 0 0 0 1px #3F51B5, inset 0 0 0 1px #3F51B5',
                    focusRing: { width: '0px', offset: '0px' }
                },
                label: { placeholderColor: 'rgba(0, 0, 0, 0.6)', clearance: '1rem' },
                trigger: { color: 'rgba(0, 0, 0, 0.6)', width: '2.357rem' },
                panel: { background: '#ffffff', borderRadius: '4px', color: 'rgba(0, 0, 0, 0.87)', shadow: '0 5px 5px -3px rgba(0, 0, 0, 0.2), 0 8px 10px 1px rgba(0, 0, 0, 0.14), 0 3px 14px 2px rgba(0, 0, 0, 0.12)' },
                header: { background: '#ffffff', color: 'rgba(0, 0, 0, 0.87)', padding: '0.75rem' }
            },
            cascadeselect: {
                root: {
                    background: '#ffffff',
                    borderRadius: '4px',
                    filledBackground: '#f5f5f5',
                    focusShadow: 'inset 0 0 0 1px #3F51B5, inset 0 0 0 1px #3F51B5, inset 0 0 0 1px #3F51B5, inset 0 0 0 1px #3F51B5',
                    focusRing: { width: '0px', offset: '0px' },
                    invalidBorderColor: '#b00020',
                    invalidFocusShadow: 'inset 0 0 0 1px #b00020, inset 0 0 0 1px #b00020, inset 0 0 0 1px #b00020, inset 0 0 0 1px #b00020',
                    filledInvalidFocusShadow: 'none',
                    filledInvalidKeyboardOutline: '2px solid {formField.focusBorderColor}'
                },
                label: { placeholderColor: 'rgba(0, 0, 0, 0.6)' },
                trigger: { color: 'rgba(0, 0, 0, 0.6)', width: '2.357rem' },
                panel: { borderWidth: '0px' },
                option: { selectedColor: '{cascadeselect.option.color}' }
            },
            slider: {
                root: { background: '#c1c1c1', borderRadius: '4px', size: '2px' },
                range: { background: '#3F51B5' },
                handle: { background: '#3F51B5', borderRadius: '50%', width: '20px', height: '20px', hoverBackground: '#3F51B5', hoverBorderColor: '0 none', focusShadow: '0 0 1px 10px rgba(255, 64, 129, 0.2)' }
            },
            rating: { root: { gap: '0' }, item: { borderRadius: '50%' }, icon: { activeColor: '#3F51B5', hoverColor: '#3F51B5' } },
            tooltip: { root: { background: 'rgba(97, 97, 97, 0.9)', borderRadius: '4px', shadow: 'none', color: '#ffffff' }, text: { padding: '0.5rem', fontSize: '0.875rem' }, arrow: { display: 'none', color: 'rgba(97, 97, 97, 0.9)' } },
            confirmpopup: {
                root: { background: '#ffffff', borderRadius: '4px', shadow: '0 11px 15px -7px rgba(0, 0, 0, 0.2), 0 24px 38px 3px rgba(0, 0, 0, 0.14), 0 9px 46px 8px rgba(0, 0, 0, 0.12)', color: 'rgba(0, 0, 0, 0.87)' },
                content: { padding: '1.25rem' },
                footer: { padding: '0 1.25rem 0.75rem 1.25rem' },
                icon: { size: '1.5rem' },
                arrow: { color: '#ffffff' }
            },
            slidemenu: { root: { background: '#ffffff', borderRadius: '4px', color: 'rgba(0, 0, 0, 0.87)', padding: '0.5rem 0' }, backward: { color: 'rgba(0, 0, 0, 0.87)', padding: '0.75rem 0.75rem' } },
            divider: { root: { horizontalMargin: '1.25rem 0', verticalMargin: '0 1.25rem' } },
            fieldset: { root: { background: '#ffffff', borderRadius: '4px', color: 'rgba(0, 0, 0, 0.87)' } },
            splitter: { root: { background: '#ffffff', borderRadius: '4px', color: 'rgba(0, 0, 0, 0.87)' } },
            tabview: { nav: { background: '#ffffff' } },
            toolbar: { root: { background: '#ffffff', borderRadius: '4px', gap: '0.5rem', padding: '0.75rem' } },
            treetable: {
                header: { background: '#ffffff', color: 'rgba(0, 0, 0, 0.87)', fontWeight: '500' },
                footer: { background: '#ffffff', color: 'rgba(0, 0, 0, 0.87)', fontWeight: '500' },
                columnHeader: { background: '#ffffff', color: 'rgba(0, 0, 0, 0.87)', fontWeight: '500' },
                row: { background: '#ffffff', color: 'rgba(0, 0, 0, 0.87)', selectedBackground: 'rgba(63, 81, 181, 0.12)', selectedColor: '#3F51B5' },
                cell: { borderWidth: '0 0 1px 0' },
                sortIcon: { selectedColor: 'rgba(0, 0, 0, 0.87)' },
                loading: { iconSize: '2rem' },
                columnResize: { color: '#3F51B5' }
            },
            dataview: {
                header: { background: '#ffffff', color: 'rgba(0, 0, 0, 0.87)', fontWeight: '500' },
                footer: { background: '#ffffff', color: 'rgba(0, 0, 0, 0.87)', fontWeight: '500' },
                content: { background: '#ffffff', color: 'rgba(0, 0, 0, 0.87)' },
                loading: { iconSize: '2rem' }
            },
            datascroller: {
                header: { background: '#ffffff', color: 'rgba(0, 0, 0, 0.87)', fontWeight: '500' },
                footer: { background: '#ffffff', color: 'rgba(0, 0, 0, 0.87)', fontWeight: '500' },
                content: { background: '#ffffff', color: 'rgba(0, 0, 0, 0.87)' }
            },
            tree: { root: { background: '#ffffff', color: 'rgba(0, 0, 0, 0.87)', borderRadius: '4px', padding: '0.75rem' }, loading: { iconSize: '2rem' } },
            orderlist: {
                header: { background: '#ffffff', color: 'rgba(0, 0, 0, 0.87)', fontWeight: '500', borderRadius: '4px' },
                list: { background: '#ffffff', color: 'rgba(0, 0, 0, 0.87)', padding: '0' },
                filterContainer: { background: '#ffffff', padding: '0.75rem' }
            },
            picklist: {
                header: { background: '#ffffff', color: 'rgba(0, 0, 0, 0.87)', fontWeight: '500', borderRadius: '4px' },
                list: { background: '#ffffff', color: 'rgba(0, 0, 0, 0.87)', padding: '0' },
                filterContainer: { background: '#ffffff', padding: '0.75rem' }
            },
            breadcrumb: { root: { background: '#ffffff', borderRadius: '4px', padding: '0.75rem' }, item: { focusBackground: 'rgba(0, 0, 0, 0.12)' } },
            dock: { container: { background: 'rgba(255, 255, 255, 0.1)', borderRadius: '0.5rem', padding: '0.5rem 0.5rem' } },
            menubar: {
                root: { background: 'transparent', color: 'rgba(0, 0, 0, 0.87)', borderRadius: '4px', padding: '0.75rem' },
                item: { color: 'rgba(0, 0, 0, 0.87)', borderRadius: '0' },
                submenu: { background: '#ffffff', padding: '0.5rem 0', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)' }
            },
            panelmenu: { content: { background: '#ffffff', color: 'rgba(0, 0, 0, 0.87)', padding: '0.5rem 0' } },
            steps: { root: { padding: '1rem 0' }, connector: { offset: 'auto' } },
            badge: {
                root: { background: '#3F51B5', color: '#ffffff', fontSize: '0.75rem', fontWeight: '700', size: '1.5rem' },
                large: { fontSize: '1.125rem', size: '2.25rem' },
                xlarge: { fontSize: '1.5rem', size: '3rem' },
                success: { background: '#689f38', color: '#292929' },
                info: { background: '#2196f3', color: '#292929' },
                warning: { background: '#fbc02d', color: '#212529' },
                danger: { background: '#d32f2f', color: '#ffffff' },
                secondary: { background: '#ff4081', color: '#242424' }
            },
            chip: { root: { background: 'rgba(0, 0, 0, 0.12)', color: 'rgba(0, 0, 0, 0.87)', borderRadius: '16px' }, label: { lineHeight: '1.5' }, image: { size: '2.25rem' }, removeIcon: { borderRadius: '4px', focusRing: { offset: '0' } } },
            message: {
                root: { borderRadius: '4px', padding: '0.75rem 0.75rem', borderWidth: '1px' },
                icon: { size: '1rem' },
                text: { fontSize: '1rem' },
                success: { background: '#c8e6c9', color: '#1b5e20', borderColor: 'transparent' },
                info: { background: '#b3e5fc', color: '#01579b', borderColor: 'transparent' },
                warn: { background: '#ffecb3', color: '#7f6003', borderColor: 'transparent' },
                error: { background: '#ffcdd2', color: '#b71c1c', borderColor: 'transparent' }
            },
            messages: {
                root: { borderRadius: '4px', margin: '0.75rem 0' },
                wrapper: { padding: '1rem 1.25rem' },
                icon: { size: '1.5rem' },
                summary: { fontWeight: '700' },
                closeButton: { background: 'transparent', borderRadius: '50%', size: '2rem' },
                success: { background: '#c8e6c9', color: '#1b5e20' },
                info: { background: '#b3e5fc', color: '#01579b' },
                warn: { background: '#ffecb3', color: '#7f6003' },
                error: { background: '#ffcdd2', color: '#b71c1c' }
            },
            toast: {
                message: { borderRadius: '4px', margin: '0 0 1rem 0', shadow: '0 5px 5px -3px rgba(0, 0, 0, 0.2), 0 8px 10px 1px rgba(0, 0, 0, 0.14), 0 3px 14px 2px rgba(0, 0, 0, 0.12)' },
                success: { background: '#c8e6c9', color: '#1b5e20' },
                info: { background: '#b3e5fc', color: '#01579b' },
                warn: { background: '#ffecb3', color: '#7f6003' },
                error: { background: '#ffcdd2', color: '#b71c1c' }
            },
            progressbar: { root: { background: 'rgba(63, 81, 181, 0.32)', borderRadius: '0', height: '4px' }, value: { background: '#3F51B5' }, label: { color: '#ffffff' } },
            skeleton: { root: { background: 'rgba(0, 0, 0, 0.08)', borderRadius: '4px' }, wave: { background: 'linear-gradient(90deg, rgba(255, 255, 255, 0), rgba(255, 255, 255, 0.4), rgba(255, 255, 255, 0))' } },
            tag: {
                root: { background: '#3F51B5', color: '#ffffff', borderRadius: '4px', fontSize: '0.75rem', fontWeight: '700', padding: '0.25rem 0.4rem' },
                icon: { size: '0.75rem' },
                success: { background: '#689f38', color: '#ffffff' },
                info: { background: '#2196f3', color: '#ffffff' },
                warning: { background: '#fbc02d', color: '#212529' },
                danger: { background: '#d32f2f', color: '#ffffff' }
            },
            avatar: {
                root: { background: 'rgba(0, 0, 0, 0.12)', borderRadius: '4px', focusRing: { width: '2px', style: 'solid', color: '{avatar.root.color}', offset: '2px' } },
                large: { width: '3rem', height: '3rem', fontSize: '1.5rem', iconSize: '1.5rem' },
                xlarge: { width: '4rem', height: '4rem', fontSize: '2rem', iconSize: '2rem' }
            },
            carousel: { indicators: { padding: '1rem' } },
            galleria: {
                closeButton: { background: 'transparent', color: 'rgba(255, 255, 255, 0.87)', borderRadius: '50%', size: '4rem' },
                caption: { background: 'rgba(0, 0, 0, 0.5)', color: 'rgba(255, 255, 255, 0.87)', padding: '1rem' },
                thumbnailContainer: { background: 'rgba(0, 0, 0, 0.9)', padding: '1rem 0.25rem' },
                indicators: { padding: '1rem', onItemBackground: 'rgba(0, 0, 0, 0.5)' },
                mask: { background: 'rgba(0, 0, 0, 0.9)' }
            },
            timeline: { marker: { background: '#bdbdbd', borderRadius: '50%', size: '1rem' }, connector: { color: '#bdbdbd', size: '2px' }, content: { horizontalPadding: '1rem 0' }, opposite: { horizontalPadding: '1rem 0' } },
            inplace: { display: { borderRadius: '4px', padding: '1rem 1rem', hoverBackground: 'rgba(0, 0, 0, 0.04)', hoverColor: 'rgba(0, 0, 0, 0.87)' } },
            terminal: { root: { background: '#ffffff', color: 'rgba(0, 0, 0, 0.87)', padding: '0.75rem' } },
            metergroup: { meterContainer: { background: 'rgba(63, 81, 181, 0.32)', borderRadius: '4px', size: '0.5rem' }, meter: { background: '#3F51B5' }, root: { gap: '1rem' } },
            organizationchart: {
                node: { background: '#ffffff', color: 'rgba(0, 0, 0, 0.87)', padding: '0.75rem', selectedBackground: 'rgba(63, 81, 181, 0.12)', selectedColor: '#3F51B5' },
                connector: { color: 'rgba(0, 0, 0, 0.12)' },
                toggler: { background: 'inherit', color: 'inherit', borderRadius: '50%' }
            },
            scrolltop: { root: { background: '#ff4081', shadow: '0 5px 5px -3px rgba(0, 0, 0, 0.2), 0 8px 10px 1px rgba(0, 0, 0, 0.14), 0 3px 14px 2px rgba(0, 0, 0, 0.12)' }, icon: { color: '#ffffff', size: '1.5rem' } },
            speeddial: { mask: { background: 'rgba(0, 0, 0, 0.32)', borderRadius: '4px' } },
            stepper: {
                nav: { padding: '0' },
                header: { padding: '0.5rem' },
                action: { background: 'transparent', borderRadius: '4px' },
                number: { activeBackground: 'rgba(63, 81, 181, 0.12)', activeColor: '#3F51B5' },
                title: { activeColor: 'rgba(0, 0, 0, 0.87)' },
                separator: { color: '#bdbdbd', size: '2px', horizontalMargin: '1rem', completedColor: '#3F51B5', verticalMargin: '1.75rem' },
                panels: { background: '#ffffff', color: 'rgba(0, 0, 0, 0.87)', padding: '0.75rem' },
                content: { background: '#ffffff', color: 'rgba(0, 0, 0, 0.87)' }
            },
            floatlabel: {
                label: {
                    color: 'rgba(0, 0, 0, 0.6)',
                    offsetX: '0.75rem',
                    transitionDuration: '0.2s',
                    invalidColor: '#b00020',
                    invalidFocusColor: '{floatlabel.label.activeColor}',
                    activeTextareaColor: '{floatlabel.label.color}',
                    activeFontSize: '12px'
                }
            },
            iconfield: { root: { iconOffset: '0.75rem', inputPadding: '2.5rem' } },
            colorpicker: { panel: { background: '#323232' }, handle: { borderColor: '#ffffff' }, alpha: { color: '#fff' } },
            fileupload: { buttonbar: { background: '#ffffff', color: 'rgba(0, 0, 0, 0.87)', padding: '0.75rem', gap: '0.5rem' }, content: { background: '#ffffff', color: 'rgba(0, 0, 0, 0.87)', padding: '2rem 1rem' } },
            inputmask: {
                root: {
                    focusShadow: 'inset 0 0 0 1px #3F51B5, inset 0 0 0 1px #3F51B5, inset 0 0 0 1px #3F51B5, inset 0 0 0 1px #3F51B5',
                    invalidBorderColor: '#b00020',
                    invalidFocusShadow: 'inset 0 0 0 1px #b00020, inset 0 0 0 1px #b00020, inset 0 0 0 1px #b00020, inset 0 0 0 1px #b00020',
                    placeholderColor: 'rgba(0, 0, 0, 0.6)'
                }
            },
            inputtextarea: {
                root: {
                    focusShadow: 'inset 0 0 0 1px #3F51B5, inset 0 0 0 1px #3F51B5, inset 0 0 0 1px #3F51B5, inset 0 0 0 1px #3F51B5',
                    invalidBorderColor: '#b00020',
                    invalidFocusShadow: 'inset 0 0 0 1px #b00020, inset 0 0 0 1px #b00020, inset 0 0 0 1px #b00020, inset 0 0 0 1px #b00020'
                }
            },
            inputnumber: {
                input: {
                    focusShadow: 'inset 0 0 0 1px #3F51B5, inset 0 0 0 1px #3F51B5, inset 0 0 0 1px #3F51B5, inset 0 0 0 1px #3F51B5',
                    invalidBorderColor: '#b00020',
                    invalidFocusShadow: 'inset 0 0 0 1px #b00020, inset 0 0 0 1px #b00020, inset 0 0 0 1px #b00020, inset 0 0 0 1px #b00020',
                    filledFocusBackground: '#dcdcdc',
                    placeholderColor: 'rgba(0, 0, 0, 0.6)'
                }
            },
            inputgroup: { addon: { minWidth: '2.357rem', paddingX: '0.75rem', paddingY: '0.75rem' } },
            multistatecheckbox: { root: { invalidBorderColor: '#b00020' } },
            tristatecheckbox: { root: { invalidBorderColor: '#b00020' } },
            accordion: { header: { focusShadow: 'inset 0 0 0 2px {accordion.header.color}' } },
            knob: { root: { focusRing: { width: '2px', style: 'solid', color: '{text.color}', offset: '2px' } } },
            tabmenu: { item: { focusRing: { width: '2px', style: 'solid', color: '{tabmenu.root.color}', offset: '-3px' } } },
            mobilenav: { mask: { unstyledBackground: 'rgba(0, 0, 0, 0.4)' } }
        },
        semantic: {
            colorSchemeValue: 'light',
            typography: { fontFamily: 'Roboto, "Helvetica Neue Light", "Helvetica Neue", Helvetica, Arial, "Lucida Grande", sans-serif', fontSize: '1rem', componentFontSize: '1rem' },
            spacing: { inline: '0.5rem', content: '1rem' },
            disabledOpacity: '0.38',
            primary: {
                50: '#f6f7fc',
                100: '#d5d9ef',
                200: '#b3bae2',
                300: '#919cd5',
                400: '#707dc8',
                500: '#4e5fbb',
                600: '#42519f',
                700: '#374383',
                800: '#2b3467',
                900: '#1f264b',
                950: '#1f264b',
                color: '#3F51B5',
                contrastColor: '#ffffff',
                hoverColor: 'rgba(63, 81, 181, 0.92)',
                activeColor: 'rgba(63, 81, 181, 0.68)'
            },
            buttonPalette: { primary: '#ffffff', primaryActive: '#ffffff', primaryQuiet: '#3F51B5' },
            text: { color: 'rgba(0, 0, 0, 0.87)', mutedColor: 'rgba(0, 0, 0, 0.6)' },
            surface: {
                0: '#ffffff',
                50: '#fafafa',
                100: '#f5f5f5',
                200: '#eeeeee',
                300: '#e0e0e0',
                400: '#bdbdbd',
                500: '#9e9e9e',
                600: '#757575',
                700: '#616161',
                800: '#424242',
                900: '#212121',
                950: '#212121',
                ground: '#fafafa',
                section: '#ffffff',
                card: '#ffffff',
                overlay: '#ffffff',
                border: 'rgba(0, 0, 0, 0.12)'
            },
            overlay: { background: '#ffffff', color: 'rgba(0, 0, 0, 0.87)', borderColor: 'rgba(0, 0, 0, 0.12)' },
            selectionSurface: { subtle: '#fafafa', filled: 'rgba(0, 0, 0, 0.04)', hover: 'rgba(0, 0, 0, 0.04)', active: 'rgba(0, 0, 0, 0.12)', selectedText: '#3F51B5', selectedBackground: 'rgba(63, 81, 181, 0.12)' },
            focusRing: { color: 'none', shadow: 'none' },
            formField: {
                paddingX: '0.75rem',
                paddingY: '0.75rem',
                borderWidth: '1px',
                borderStyle: 'solid',
                borderColor: 'rgba(0, 0, 0, 0.38)',
                color: 'rgba(0, 0, 0, 0.87)',
                background: '#ffffff',
                borderRadius: '4px',
                hoverBorderColor: 'rgba(0, 0, 0, 0.87)',
                focusBorderColor: '#3F51B5',
                filledBackground: '#f5f5f5'
            }
        },
        primitive: { borderRadius: { sm: '4px', md: '4px', lg: '4px', xl: '4px' } },
        extend: {
            legacyFlex: {
                gray: { 50: '#fafafa', 100: '#f5f5f5', 200: '#eeeeee', 300: '#e0e0e0', 400: '#bdbdbd', 500: '#9e9e9e', 600: '#757575', 700: '#616161', 800: '#424242', 900: '#212121' },
                blue: { 50: '#f4fafe', 100: '#cae6fc', 200: '#a0d2fa', 300: '#75bef8', 400: '#4baaf5', 500: '#2196f3', 600: '#1c80cf', 700: '#1769aa', 800: '#125386', 900: '#0d3c61' },
                green: { 50: '#f7faf5', 100: '#dbe8cf', 200: '#bed6a9', 300: '#a1c384', 400: '#85b15e', 500: '#689f38', 600: '#588730', 700: '#496f27', 800: '#39571f', 900: '#2a4016' },
                yellow: { 50: '#fffcf5', 100: '#fef0cd', 200: '#fde4a5', 300: '#fdd87d', 400: '#fccc55', 500: '#fbc02d', 600: '#d5a326', 700: '#b08620', 800: '#8a6a19', 900: '#644d12' },
                cyan: { 50: '#f2fcfd', 100: '#c2eff5', 200: '#91e2ed', 300: '#61d5e4', 400: '#30c9dc', 500: '#00bcd4', 600: '#00a0b4', 700: '#008494', 800: '#006775', 900: '#004b55' },
                pink: { 50: '#fef4f7', 100: '#fac9da', 200: '#f69ebc', 300: '#f1749e', 400: '#ed4981', 500: '#e91e63', 600: '#c61a54', 700: '#a31545', 800: '#801136', 900: '#5d0c28' },
                indigo: { 50: '#f6f7fc', 100: '#d5d9ef', 200: '#b3bae2', 300: '#919cd5', 400: '#707dc8', 500: '#4e5fbb', 600: '#42519f', 700: '#374383', 800: '#2b3467', 900: '#1f264b' },
                teal: { 50: '#f2faf9', 100: '#c2e6e2', 200: '#91d2cc', 300: '#61beb5', 400: '#30aa9f', 500: '#009688', 600: '#008074', 700: '#00695f', 800: '#00534b', 900: '#003c36' },
                orange: { 50: '#fffaf2', 100: '#ffe6c2', 200: '#ffd391', 300: '#ffbf61', 400: '#ffac30', 500: '#ff9800', 600: '#d98100', 700: '#b36a00', 800: '#8c5400', 900: '#663d00' },
                bluegray: { 50: '#f7f9f9', 100: '#d9e0e3', 200: '#bbc7cd', 300: '#9caeb7', 400: '#7e96a1', 500: '#607d8b', 600: '#526a76', 700: '#435861', 800: '#35454c', 900: '#263238' },
                purple: { 50: '#faf4fb', 100: '#e7cbec', 200: '#d4a2dd', 300: '#c279ce', 400: '#af50bf', 500: '#9c27b0', 600: '#852196', 700: '#6d1b7b', 800: '#561561', 900: '#3e1046' },
                red: { 50: '#fef6f5', 100: '#fcd2cf', 200: '#faaea9', 300: '#f88a82', 400: '#f6675c', 500: '#f44336', 600: '#cf392e', 700: '#ab2f26', 800: '#86251e', 900: '#621b16' },
                surfaceHover: 'rgba(0, 0, 0, 0.04)'
            }
        }
    }
};

export default legacyPresetOverrides;
