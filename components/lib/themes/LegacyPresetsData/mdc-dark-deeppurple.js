// Generated with scripts/generate-legacy-presets.mjs. Do not edit directly.
const legacyPresetOverrides = {
    colorScheme: 'dark',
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
                    hoverColor: '#121212',
                    activeBackground: '{primary.activeColor}',
                    activeColor: '#121212',
                    gap: '0px',
                    iconOnlyWidth: '2.25rem',
                    iconOnlyPadding: '0.571rem',
                    focusShadow: 'none',
                    focusOutline: '2px solid {text.color}',
                    focusBackground: 'rgba(206, 147, 216, 0.76)'
                },
                small: { fontSize: '0.875rem', paddingX: '0.65625rem', paddingY: '0.499625rem' },
                large: { fontSize: '1.25rem', paddingX: '0.9375rem', paddingY: '0.71375rem' },
                outlined: { background: 'transparent' },
                quiet: { color: '#CE93D8', hoverBackground: 'rgba(206, 147, 216, 0.04)', hoverBorderColor: 'transparent' },
                text: { background: 'transparent', borderColor: 'transparent' },
                secondary: {
                    quietHoverBackground: 'rgba(165, 214, 167, 0.04)',
                    background: '#A5D6A7',
                    color: '#121212',
                    hoverBackground: 'rgba(165, 214, 167, 0.92)',
                    hoverColor: '#121212',
                    activeBackground: 'rgba(165, 214, 167, 0.68)',
                    activeColor: '#121212',
                    quietColor: '#A5D6A7'
                },
                success: {
                    quietHoverBackground: 'rgba(197, 225, 165, 0.04)',
                    background: '#c5e1a5',
                    color: '#212121',
                    hoverBackground: 'rgba(197, 225, 165, 0.92)',
                    hoverColor: '#212121',
                    activeBackground: 'rgba(197, 225, 165, 0.68)',
                    activeColor: '#212121',
                    quietColor: '#c5e1a5'
                },
                info: {
                    quietHoverBackground: 'rgba(144, 202, 249, 0.04)',
                    background: '#90caf9',
                    color: '#212121',
                    hoverBackground: 'rgba(144, 202, 249, 0.92)',
                    hoverColor: '#212121',
                    activeBackground: 'rgba(144, 202, 249, 0.68)',
                    activeColor: '#212121',
                    quietColor: '#90caf9'
                },
                warning: {
                    quietHoverBackground: 'rgba(255, 245, 157, 0.04)',
                    background: '#fff59d',
                    color: '#212121',
                    hoverBackground: 'rgba(255, 245, 157, 0.92)',
                    hoverColor: '#212121',
                    activeBackground: 'rgba(255, 245, 157, 0.68)',
                    activeColor: '#212121',
                    quietColor: '#fff59d'
                },
                danger: {
                    quietHoverBackground: 'rgba(239, 154, 154, 0.04)',
                    background: '#ef9a9a',
                    color: '#212121',
                    hoverBackground: 'rgba(239, 154, 154, 0.92)',
                    hoverColor: '#212121',
                    activeBackground: 'rgba(239, 154, 154, 0.68)',
                    activeColor: '#212121',
                    quietColor: '#ef9a9a'
                },
                help: {
                    quietHoverBackground: 'rgba(206, 147, 216, 0.04)',
                    background: '#ce93d8',
                    color: '#212121',
                    hoverBackground: 'rgba(206, 147, 216, 0.92)',
                    hoverColor: '#212121',
                    activeBackground: 'rgba(206, 147, 216, 0.68)',
                    activeColor: '#212121',
                    quietColor: '#ce93d8'
                },
                contrast: {
                    background: '#ffffff',
                    color: '#121212',
                    hoverBackground: '#d0d0d0',
                    hoverColor: '#121212',
                    activeBackground: 'rgba(255, 255, 255, 0.68)',
                    activeColor: '#121212',
                    quietColor: '#ffffff',
                    quietHoverBackground: 'rgba(255, 255, 255, 0.04)'
                }
            },
            selectButton: { button: { invalidBorderColor: '#f44435', focusRing: { width: '2px', style: 'solid', color: '{selectButton.button.color}', offset: '2px' } } },
            toggleButton: { root: { invalidBorderColor: '#f44435' } },
            inputtext: {
                root: {
                    background: '#1e1e1e',
                    borderRadius: '4px',
                    color: 'rgba(255, 255, 255, 0.87)',
                    hoverBorderColor: 'rgba(255, 255, 255, 0.6)',
                    focusBorderColor: '#CE93D8',
                    focusShadow: 'inset 0 0 0 1px #CE93D8, inset 0 0 0 1px #CE93D8, inset 0 0 0 1px #CE93D8, inset 0 0 0 1px #CE93D8',
                    filledBackground: 'hsla(0, 0%, 100%, 0.06)',
                    invalidBorderColor: '#f44435',
                    invalidFocusShadow: 'inset 0 0 0 1px #f44435, inset 0 0 0 1px #f44435, inset 0 0 0 1px #f44435, inset 0 0 0 1px #f44435'
                },
                small: { paddingX: '0.65625rem', paddingY: '0.65625rem', fontSize: '0.875rem' },
                large: { paddingX: '0.9375rem', paddingY: '0.9375rem', fontSize: '1.25rem' }
            },
            dropdown: {
                root: {
                    background: '#1e1e1e',
                    borderRadius: '4px',
                    hoverBorderColor: 'rgba(255, 255, 255, 0.6)',
                    focusBorderColor: '#CE93D8',
                    filledBackground: 'hsla(0, 0%, 100%, 0.06)',
                    focusShadow: 'inset 0 0 0 1px #CE93D8, inset 0 0 0 1px #CE93D8, inset 0 0 0 1px #CE93D8, inset 0 0 0 1px #CE93D8',
                    invalidBorderColor: '#f44435',
                    invalidFocusShadow: 'inset 0 0 0 1px #f44435, inset 0 0 0 1px #f44435, inset 0 0 0 1px #f44435, inset 0 0 0 1px #f44435',
                    filledInvalidFocusShadow: 'none',
                    filledInvalidKeyboardOutline: '2px solid {formField.focusBorderColor}'
                },
                label: { placeholderColor: 'rgba(255, 255, 255, 0.6)' },
                trigger: { color: 'rgba(255, 255, 255, 0.6)', width: '2.357rem' },
                panel: { background: '#2b2b2b', color: 'rgba(255, 255, 255, 0.87)', borderRadius: '4px', shadow: '0 5px 5px -3px rgba(0, 0, 0, 0.2), 0 8px 10px 1px rgba(0, 0, 0, 0.14), 0 3px 14px 2px rgba(0, 0, 0, 0.12)', listPadding: '0' },
                header: { padding: '0.75rem' },
                option: { color: 'rgba(255, 255, 255, 0.87)', padding: '0.75rem 0.75rem', focusBackground: 'hsla(0, 0%, 100%, 0.04)', selectedBackground: 'rgba(206, 147, 216, 0.16)', selectedFocusBackground: 'rgba(206, 147, 216, 0.24)' },
                optionGroup: { padding: '0.75rem', color: 'rgba(255, 255, 255, 0.6)', background: 'transparent', fontWeight: '400' }
            },
            autocomplete: {
                panel: { background: '#2b2b2b', borderRadius: '4px', color: 'rgba(255, 255, 255, 0.87)', shadow: '0 5px 5px -3px rgba(0, 0, 0, 0.2), 0 8px 10px 1px rgba(0, 0, 0, 0.14), 0 3px 14px 2px rgba(0, 0, 0, 0.12)' },
                option: {
                    color: 'rgba(255, 255, 255, 0.87)',
                    background: 'transparent',
                    borderRadius: '0',
                    groupColor: 'rgba(255, 255, 255, 0.6)',
                    groupBackground: 'transparent',
                    selectedBackground: 'rgba(206, 147, 216, 0.16)',
                    selectedColor: '#CE93D8'
                },
                multipleContainer: {
                    gap: '0.5rem',
                    hoverBorderColor: 'rgba(255, 255, 255, 0.6)',
                    focusBorderColor: '#CE93D8',
                    focusShadow: 'inset 0 0 0 1px #CE93D8, inset 0 0 0 1px #CE93D8, inset 0 0 0 1px #CE93D8, inset 0 0 0 1px #CE93D8',
                    invalidBorderColor: '#f44435',
                    invalidFocusShadow: 'inset 0 0 0 1px #f44435, inset 0 0 0 1px #f44435, inset 0 0 0 1px #f44435, inset 0 0 0 1px #f44435',
                    joinedInvalidFocusShadow: '{autocomplete.multipleContainer.invalidFocusShadow}'
                },
                multipleInput: { color: 'rgba(255, 255, 255, 0.87)' },
                token: { background: 'rgba(206, 147, 216, 0.16)', borderRadius: '4px', color: '#CE93D8' },
                input: {
                    focusShadow: 'inset 0 0 0 1px #CE93D8, inset 0 0 0 1px #CE93D8, inset 0 0 0 1px #CE93D8, inset 0 0 0 1px #CE93D8',
                    invalidBorderColor: '#f44435',
                    invalidFocusShadow: 'inset 0 0 0 1px #f44435, inset 0 0 0 1px #f44435, inset 0 0 0 1px #f44435, inset 0 0 0 1px #f44435',
                    joinedBorderWidth: '{autocomplete.input.borderWidth}',
                    joinedFocusShadow: '{autocomplete.input.focusShadow}',
                    joinedInvalidFocusShadow: '{autocomplete.input.invalidFocusShadow}'
                },
                root: { joinedBorderWidth: '0px', joinedFocusShadow: 'none' }
            },
            checkbox: {
                root: {
                    background: '#1e1e1e',
                    color: 'rgba(255, 255, 255, 0.87)',
                    height: '18px',
                    width: '18px',
                    borderRadius: '2px',
                    checkedBackground: '#CE93D8',
                    checkedBorderColor: '#CE93D8',
                    checkedHoverBackground: '#CE93D8',
                    checkedHoverBorderColor: '#CE93D8',
                    focusBorderColor: 'hsla(0, 0%, 100%, 0.7)',
                    invalidBorderColor: '#f44435',
                    invalidHoverBorderColor: 'color-mix(in srgb, {checkbox.root.invalidBorderColor} 92%, black)',
                    invalidCheckedHoverBackground: '{checkbox.root.invalidHoverBorderColor}'
                }
            },
            radiobutton: {
                root: {
                    background: '#1e1e1e',
                    color: 'rgba(255, 255, 255, 0.87)',
                    borderRadius: '50%',
                    height: '20px',
                    width: '20px',
                    checkedBackground: '#121212',
                    checkedBorderColor: '#CE93D8',
                    checkedHoverBackground: '#121212',
                    checkedHoverBorderColor: '#CE93D8',
                    focusBorderColor: '#CE93D8',
                    invalidBorderColor: '#f44435'
                },
                icon: { size: '10px', color: '#CE93D8' }
            },
            inputswitch: {
                root: {
                    height: '1rem',
                    width: '2.75rem',
                    background: 'hsla(0, 0%, 100%, 0.3)',
                    borderRadius: '0.5rem',
                    handleBackground: '#bdbdbd',
                    checkedBackground: 'rgba(206, 147, 216, 0.5)',
                    checkedHandleBackground: '#CE93D8',
                    checkedHoverBackground: 'rgba(206, 147, 216, 0.5)',
                    invalidBorderColor: '#f44435',
                    hoverBackground: 'hsla(0, 0%, 100%, 0.3)'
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
                    background: '#262626',
                    color: 'rgba(255, 255, 255, 0.87)'
                },
                header: { background: '#262626', color: 'rgba(255, 255, 255, 0.87)', padding: '1.25rem' },
                content: { background: '#262626', color: 'rgba(255, 255, 255, 0.87)', padding: '0 1.25rem 1.25rem 1.25rem' },
                footer: { background: '#262626', color: 'rgba(255, 255, 255, 0.87)', padding: '0.75rem 1.25rem' },
                title: { fontSize: '1.25rem', fontWeight: '500' },
                closeButton: { background: 'transparent', color: 'rgba(255, 255, 255, 0.6)', borderRadius: '50%', size: '2rem', hoverBackground: 'rgba(255, 255, 255, 0.04)', hoverColor: 'rgba(255, 255, 255, 0.6)' },
                mask: { background: 'rgba(0, 0, 0, 0.32)' }
            },
            sidebar: {
                root: { background: '#262626', shadow: '0 11px 15px -7px rgba(0, 0, 0, 0.2), 0 24px 38px 3px rgba(0, 0, 0, 0.14), 0 9px 46px 8px rgba(0, 0, 0, 0.12)', color: 'rgba(255, 255, 255, 0.87)', borderRadius: '0' },
                header: { padding: '0.75rem' },
                content: { padding: '0 0.75rem 0.75rem' },
                mask: { background: 'rgba(0, 0, 0, 0.32)' }
            },
            overlaypanel: {
                root: { background: '#262626', borderRadius: '4px', shadow: '0 11px 15px -7px rgba(0, 0, 0, 0.2), 0 24px 38px 3px rgba(0, 0, 0, 0.14), 0 9px 46px 8px rgba(0, 0, 0, 0.12)', color: 'rgba(255, 255, 255, 0.87)' },
                content: { padding: '1.5rem' },
                closeButton: { background: '#CE93D8', borderRadius: '50%', color: '#121212', size: '2rem', hoverBackground: 'rgba(206, 147, 216, 0.92)', hoverColor: '#121212' },
                arrow: { color: '#262626' }
            },
            menu: {
                root: { background: '#1e1e1e', borderRadius: '4px', color: 'rgba(255, 255, 255, 0.87)', padding: '0.5rem 0' },
                item: { color: 'rgba(255, 255, 255, 0.87)', borderRadius: '0' },
                separator: { margin: '0.5rem 0' },
                submenuHeader: { background: 'transparent', color: 'rgba(255, 255, 255, 0.6)', padding: '0.75rem', fontWeight: '400' }
            },
            tieredmenu: {
                root: { background: '#1e1e1e', borderRadius: '4px', color: 'rgba(255, 255, 255, 0.87)', padding: '0.5rem 0', width: '12.5rem' },
                item: { color: 'rgba(255, 255, 255, 0.87)', borderRadius: '0' },
                submenu: { background: '#2b2b2b', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', padding: '0.5rem 0' },
                submenuIcon: { size: '0.875rem' },
                separator: { margin: '0.5rem 0' }
            },
            contextmenu: {
                root: { background: '#2b2b2b', borderRadius: '4px', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', color: 'rgba(255, 255, 255, 0.87)', padding: '0.5rem 0' },
                item: { color: 'rgba(255, 255, 255, 0.87)', borderRadius: '0', stockActiveColor: '{primary.color}', activeColor: 'initial', expandedColor: '{contextmenu.item.color}' },
                submenu: { background: '#2b2b2b', borderRadius: '4px', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', padding: '0.5rem 0' },
                submenuIcon: { size: '0.875rem' },
                separator: { margin: '0.5rem 0' }
            },
            megamenu: {
                root: { background: '#1e1e1e', borderRadius: '4px', color: 'rgba(255, 255, 255, 0.87)', padding: '0.75rem' },
                item: { color: 'rgba(255, 255, 255, 0.87)', borderRadius: '0', leafPressedColor: 'rgba(255, 255, 255, 0.87)', leafPressedBackground: 'rgb(76, 76, 76)' },
                button: { color: 'rgba(255, 255, 255, 0.6)', borderRadius: '50%', size: '2rem' },
                panel: { background: '#2b2b2b', color: 'rgba(255, 255, 255, 0.87)', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)' }
            },
            listbox: {
                root: { background: '#1e1e1e', borderRadius: '4px', color: 'rgba(255, 255, 255, 0.87)', invalidBorderColor: '#f44435' },
                option: { hoverBackground: 'hsla(0, 0%, 100%, 0.04)', hoverColor: 'rgba(255, 255, 255, 0.87)' },
                list: { padding: '0' },
                header: { background: '#1e1e1e', color: 'rgba(255, 255, 255, 0.87)', padding: '0.75rem' }
            },
            multiselect: {
                panel: { background: '#2b2b2b', borderRadius: '4px', shadow: '0 5px 5px -3px rgba(0, 0, 0, 0.2), 0 8px 10px 1px rgba(0, 0, 0, 0.14), 0 3px 14px 2px rgba(0, 0, 0, 0.12)', color: 'rgba(255, 255, 255, 0.87)' },
                root: {
                    background: '#1e1e1e',
                    borderRadius: '4px',
                    filledBackground: 'hsla(0, 0%, 100%, 0.06)',
                    invalidBorderColor: '#f44435',
                    invalidFocusShadow: 'inset 0 0 0 1px #f44435, inset 0 0 0 1px #f44435, inset 0 0 0 1px #f44435, inset 0 0 0 1px #f44435',
                    filledInvalidFocusShadow: 'none',
                    filledInvalidKeyboardOutline: '2px solid {formField.focusBorderColor}',
                    focusShadow: 'inset 0 0 0 1px #CE93D8, inset 0 0 0 1px #CE93D8, inset 0 0 0 1px #CE93D8, inset 0 0 0 1px #CE93D8',
                    focusRing: { width: '0px', offset: '0px' }
                },
                label: { placeholderColor: 'rgba(255, 255, 255, 0.6)' },
                trigger: { color: 'rgba(255, 255, 255, 0.6)', width: '2.357rem' },
                list: { padding: '0' },
                header: { background: '#2b2b2b', color: 'rgba(255, 255, 255, 0.87)', padding: '0.75rem' }
            },
            calendar: {
                panel: { background: '#1e1e1e', borderRadius: '4px', color: 'rgba(255, 255, 255, 0.87)', padding: '0.5rem' },
                header: { background: '#1e1e1e', color: 'rgba(255, 255, 255, 0.87)', padding: '0.5rem', fontWeight: '500' },
                navigationButton: {
                    color: 'rgba(255, 255, 255, 0.6)',
                    size: '2rem',
                    borderRadius: '50%',
                    hoverColor: 'rgba(255, 255, 255, 0.6)',
                    hoverBackground: 'rgba(255, 255, 255, 0.04)',
                    overlayActiveColor: '{calendar.navigationButton.hoverColor}',
                    overlayActiveBackground: '{calendar.navigationButton.hoverBackground}'
                },
                grid: { headerPadding: '0.5rem', cellPadding: '0.5rem', compactHeaderPadding: '0', compactCellPadding: '0' },
                day: {
                    size: '2.25rem',
                    borderRadius: '50%',
                    todayShadow: '0 0 0 1px rgba(255, 255, 255, 0.38)',
                    selectedBackground: 'rgba(206, 147, 216, 0.16)',
                    selectedColor: '#CE93D8',
                    hoverBackground: 'rgba(255, 255, 255, 0.04)',
                    hoverColor: '{calendar.day.color}',
                    todayHoverColor: 'rgba(255, 255, 255, 0.87)',
                    todayBackground: 'transparent',
                    todayColor: 'rgba(255, 255, 255, 0.87)'
                },
                timePicker: { padding: '0.5rem' },
                buttonbar: { padding: '0.75rem 0' },
                input: {
                    focusShadow: 'none',
                    focusBorderColor: '#CE93D8',
                    invalidBorderColor: '#f44435',
                    invalidOpenFocusShadow: 'none',
                    invalidFocusShadow: 'inset 0 0 0 1px #f44435, inset 0 0 0 1px #f44435, inset 0 0 0 1px #f44435, inset 0 0 0 1px #f44435',
                    invalidOpenFocusBorderColor: '#CE93D8',
                    joinedFrameFocusShadow: 'inset 0 0 0 1px #CE93D8, inset 0 0 0 1px #CE93D8, inset 0 0 0 1px #CE93D8, inset 0 0 0 1px #CE93D8',
                    joinedFrameOpenFocusShadow: 'none',
                    joinedFrameInvalidFocusShadow: 'inset 0 0 0 1px #f44435, inset 0 0 0 1px #f44435, inset 0 0 0 1px #f44435, inset 0 0 0 1px #f44435',
                    joinedFrameInvalidOpenFocusShadow: 'none',
                    joinedInvalidFocusBorderColor: '#CE93D8',
                    joinedFrameOpenFocusBorderColor: 'hsla(0, 0%, 100%, 0.3)',
                    joinedFrameOpenFocusHoverBorderColor: 'rgba(255, 255, 255, 0.6)'
                }
            },
            panel: { root: { borderRadius: '4px', color: 'rgba(255, 255, 255, 0.87)' }, toggler: { focusShadow: 'inset 0 0 0 999px rgba(255, 255, 255, 0.12)' } },
            card: {
                root: { background: '#1e1e1e', color: 'rgba(255, 255, 255, 0.87)', borderRadius: '4px', shadow: '0 2px 1px -1px rgba(0, 0, 0, 0.2), 0 1px 1px 0 rgba(0, 0, 0, 0.14), 0 1px 3px 0 rgba(0, 0, 0, 0.12)', borderWidth: '0px' },
                body: { padding: '0.75rem' },
                title: { fontSize: '1.5rem', fontWeight: '700', marginBottom: '0.5rem' },
                subtitle: { fontSize: '1em', fontWeight: '400', marginBottom: '0.5rem' },
                content: { paddingY: '0.75rem' },
                footer: { paddingTop: '0.75rem' }
            },
            paginator: {
                root: { background: '#1e1e1e', color: 'rgba(255, 255, 255, 0.87)', borderRadius: '4px' },
                current: { color: 'rgba(255, 255, 255, 0.6)' },
                pageButton: { selectedHoverColor: 'rgb(213, 163, 222)', selectedHoverBackground: 'rgba(206, 147, 216, 0.16)' }
            },
            datatable: {
                columnHeader: { background: '#1e1e1e', color: 'rgba(255, 255, 255, 0.87)', fontWeight: '500' },
                cell: { borderWidth: '0 0 1px 0', selectedBackground: 'rgba(206, 147, 216, 0.16)', selectedColor: '#CE93D8' },
                header: { background: '#1e1e1e', color: 'rgba(255, 255, 255, 0.87)', fontWeight: '500' },
                footer: { background: '#1e1e1e', color: 'rgba(255, 255, 255, 0.87)', fontWeight: '500' },
                row: { background: '#1e1e1e', color: 'rgba(255, 255, 255, 0.87)', selectedBackground: 'rgba(206, 147, 216, 0.16)', selectedColor: '#CE93D8' },
                sortIcon: { selectedColor: 'rgba(255, 255, 255, 0.87)' },
                loading: { iconSize: '2rem' },
                columnResize: { color: '#CE93D8' },
                filterPanel: { background: '#2b2b2b', color: 'rgba(255, 255, 255, 0.87)', borderRadius: '4px', shadow: '0 5px 5px -3px rgba(0, 0, 0, 0.2), 0 8px 10px 1px rgba(0, 0, 0, 0.14), 0 3px 14px 2px rgba(0, 0, 0, 0.12)' },
                dragSelection: { background: 'rgba(206, 147, 216, 0.16)' }
            },
            chips: {
                multipleContainer: { focusBorderColor: '#CE93D8', focusShadow: 'none', invalidBorderColor: '#f44435', invalidFocusShadow: 'none', minHeight: 'calc(38rem / 14 + 2px)' },
                input: { color: 'rgba(255, 255, 255, 0.87)' },
                token: { background: 'hsla(0, 0%, 100%, 0.12)', borderRadius: '16px', color: 'rgba(255, 255, 255, 0.87)' }
            },
            inputotp: {
                root: { gap: '0.5rem' },
                input: {
                    focusShadow: 'inset 0 0 0 1px #CE93D8, inset 0 0 0 1px #CE93D8, inset 0 0 0 1px #CE93D8, inset 0 0 0 1px #CE93D8',
                    invalidBorderColor: '#f44435',
                    invalidFocusShadow: 'inset 0 0 0 1px #f44435, inset 0 0 0 1px #f44435, inset 0 0 0 1px #f44435, inset 0 0 0 1px #f44435'
                }
            },
            password: {
                panel: { background: '#1e1e1e', borderRadius: '4px', shadow: '0 5px 5px -3px rgba(0, 0, 0, 0.2), 0 8px 10px 1px rgba(0, 0, 0, 0.14), 0 3px 14px 2px rgba(0, 0, 0, 0.12)', color: 'rgba(255, 255, 255, 0.87)', padding: '0.75rem' },
                meter: { background: 'rgba(206, 147, 216, 0.32)', marginBottom: '0.5rem', weakBackground: '#ef9a9a' },
                input: {
                    focusShadow: 'inset 0 0 0 1px #CE93D8, inset 0 0 0 1px #CE93D8, inset 0 0 0 1px #CE93D8, inset 0 0 0 1px #CE93D8',
                    invalidBorderColor: '#f44435',
                    invalidFocusShadow: 'inset 0 0 0 1px #f44435, inset 0 0 0 1px #f44435, inset 0 0 0 1px #f44435, inset 0 0 0 1px #f44435'
                },
                info: { weakColor: 'currentColor' }
            },
            mention: {
                panel: { background: '#2b2b2b', borderRadius: '4px', shadow: '0 5px 5px -3px rgba(0, 0, 0, 0.2), 0 8px 10px 1px rgba(0, 0, 0, 0.14), 0 3px 14px 2px rgba(0, 0, 0, 0.12)', color: 'rgba(255, 255, 255, 0.87)' },
                option: { background: 'transparent', borderRadius: '0', color: 'rgba(255, 255, 255, 0.87)', selectedBackground: 'rgba(206, 147, 216, 0.16)', selectedColor: '#CE93D8' },
                input: {
                    focusShadow: 'inset 0 0 0 1px #CE93D8, inset 0 0 0 1px #CE93D8, inset 0 0 0 1px #CE93D8, inset 0 0 0 1px #CE93D8',
                    invalidFocusShadow: 'inset 0 0 0 1px #f44435, inset 0 0 0 1px #f44435, inset 0 0 0 1px #f44435, inset 0 0 0 1px #f44435'
                },
                root: { invalidBorderColor: '#f44435' }
            },
            treeselect: {
                root: {
                    background: '#1e1e1e',
                    borderRadius: '4px',
                    filledBackground: 'hsla(0, 0%, 100%, 0.06)',
                    invalidBorderColor: '#f44435',
                    invalidFocusShadow: 'inset 0 0 0 1px #f44435, inset 0 0 0 1px #f44435, inset 0 0 0 1px #f44435, inset 0 0 0 1px #f44435',
                    filledInvalidFocusShadow: 'none',
                    filledInvalidKeyboardOutline: '2px solid {formField.focusBorderColor}',
                    focusShadow: 'inset 0 0 0 1px #CE93D8, inset 0 0 0 1px #CE93D8, inset 0 0 0 1px #CE93D8, inset 0 0 0 1px #CE93D8',
                    focusRing: { width: '0px', offset: '0px' }
                },
                label: { placeholderColor: 'rgba(255, 255, 255, 0.6)', clearance: '1rem' },
                trigger: { color: 'rgba(255, 255, 255, 0.6)', width: '2.357rem' },
                panel: { background: '#2b2b2b', borderRadius: '4px', color: 'rgba(255, 255, 255, 0.87)', shadow: '0 5px 5px -3px rgba(0, 0, 0, 0.2), 0 8px 10px 1px rgba(0, 0, 0, 0.14), 0 3px 14px 2px rgba(0, 0, 0, 0.12)' },
                header: { background: '#2b2b2b', color: 'rgba(255, 255, 255, 0.87)', padding: '0.75rem' },
                node: { selectedHoverBackground: 'rgba(206, 147, 216, 0.16)', selectedFocusBackground: 'rgba(206, 147, 216, 0.16)', selectedHoverColor: '#cf96d9', selectedFocusColor: '#cf96d9' }
            },
            cascadeselect: {
                root: {
                    background: '#1e1e1e',
                    borderRadius: '4px',
                    filledBackground: 'hsla(0, 0%, 100%, 0.06)',
                    focusShadow: 'inset 0 0 0 1px #CE93D8, inset 0 0 0 1px #CE93D8, inset 0 0 0 1px #CE93D8, inset 0 0 0 1px #CE93D8',
                    focusRing: { width: '0px', offset: '0px' },
                    invalidBorderColor: '#f44435',
                    invalidFocusShadow: 'inset 0 0 0 1px #f44435, inset 0 0 0 1px #f44435, inset 0 0 0 1px #f44435, inset 0 0 0 1px #f44435',
                    filledInvalidFocusShadow: 'none',
                    filledInvalidKeyboardOutline: '2px solid {formField.focusBorderColor}'
                },
                label: { placeholderColor: 'rgba(255, 255, 255, 0.6)' },
                trigger: { color: 'rgba(255, 255, 255, 0.6)', width: '2.357rem' },
                panel: { borderWidth: '0px' },
                option: { selectedColor: '{cascadeselect.option.color}' }
            },
            slider: {
                root: { background: 'hsla(0, 0%, 100%, 0.3)', borderRadius: '4px', size: '2px' },
                range: { background: '#CE93D8' },
                handle: { background: '#CE93D8', borderRadius: '50%', width: '20px', height: '20px', hoverBackground: '#CE93D8', hoverBorderColor: '0 none', focusShadow: '0 0 1px 10px rgba(165, 214, 167, 0.2)' }
            },
            rating: { root: { gap: '0' }, item: { borderRadius: '50%' }, icon: { activeColor: '#CE93D8', hoverColor: '#CE93D8' } },
            tooltip: { root: { background: '#444444', borderRadius: '4px', shadow: 'none', color: 'rgba(255, 255, 255, 0.87)' }, text: { padding: '0.5rem', fontSize: '0.875rem' }, arrow: { display: 'none', color: '#444444' } },
            confirmpopup: {
                root: { background: '#262626', borderRadius: '4px', shadow: '0 11px 15px -7px rgba(0, 0, 0, 0.2), 0 24px 38px 3px rgba(0, 0, 0, 0.14), 0 9px 46px 8px rgba(0, 0, 0, 0.12)', color: 'rgba(255, 255, 255, 0.87)' },
                content: { padding: '1.25rem' },
                footer: { padding: '0 1.25rem 0.75rem 1.25rem' },
                icon: { size: '1.5rem' },
                arrow: { color: '#262626' }
            },
            slidemenu: { root: { background: '#1e1e1e', borderRadius: '4px', color: 'rgba(255, 255, 255, 0.87)', padding: '0.5rem 0' }, backward: { color: 'rgba(255, 255, 255, 0.87)', padding: '0.75rem 0.75rem' } },
            divider: { root: { horizontalMargin: '1.25rem 0', verticalMargin: '0 1.25rem' } },
            fieldset: { root: { background: '#1e1e1e', borderRadius: '4px', color: 'rgba(255, 255, 255, 0.87)' } },
            splitter: { root: { background: '#1e1e1e', borderRadius: '4px', color: 'rgba(255, 255, 255, 0.87)' } },
            tabview: { nav: { background: 'transparent' } },
            toolbar: { root: { background: '#1e1e1e', borderRadius: '4px', gap: '0.5rem', padding: '0.75rem' } },
            treetable: {
                header: { background: '#1e1e1e', color: 'rgba(255, 255, 255, 0.87)', fontWeight: '500' },
                footer: { background: '#1e1e1e', color: 'rgba(255, 255, 255, 0.87)', fontWeight: '500' },
                columnHeader: { background: '#1e1e1e', color: 'rgba(255, 255, 255, 0.87)', fontWeight: '500' },
                row: { background: '#1e1e1e', color: 'rgba(255, 255, 255, 0.87)', selectedBackground: 'rgba(206, 147, 216, 0.16)', selectedColor: '#CE93D8' },
                cell: { borderWidth: '0 0 1px 0' },
                sortIcon: { selectedColor: 'rgba(255, 255, 255, 0.87)' },
                loading: { iconSize: '2rem' },
                columnResize: { color: '#CE93D8' }
            },
            dataview: {
                header: { background: '#1e1e1e', color: 'rgba(255, 255, 255, 0.87)', fontWeight: '500' },
                footer: { background: '#1e1e1e', color: 'rgba(255, 255, 255, 0.87)', fontWeight: '500' },
                content: { background: '#1e1e1e', color: 'rgba(255, 255, 255, 0.87)' },
                loading: { iconSize: '2rem' }
            },
            datascroller: {
                header: { background: '#1e1e1e', color: 'rgba(255, 255, 255, 0.87)', fontWeight: '500' },
                footer: { background: '#1e1e1e', color: 'rgba(255, 255, 255, 0.87)', fontWeight: '500' },
                content: { background: '#1e1e1e', color: 'rgba(255, 255, 255, 0.87)' }
            },
            tree: {
                root: { background: '#1e1e1e', color: 'rgba(255, 255, 255, 0.87)', borderRadius: '4px', padding: '0.75rem' },
                loading: { iconSize: '2rem' },
                node: { dragoverColor: 'rgba(255, 255, 255, 0.87)', dragoverBackground: 'hsla(0, 0%, 100%, 0.04)' }
            },
            orderlist: {
                header: { background: '#1e1e1e', color: 'rgba(255, 255, 255, 0.87)', fontWeight: '500', borderRadius: '4px' },
                list: { background: '#1e1e1e', color: 'rgba(255, 255, 255, 0.87)', padding: '0' },
                filterContainer: { background: '#1e1e1e', padding: '0.75rem' }
            },
            picklist: {
                header: { background: '#1e1e1e', color: 'rgba(255, 255, 255, 0.87)', fontWeight: '500', borderRadius: '4px' },
                list: { background: '#1e1e1e', color: 'rgba(255, 255, 255, 0.87)', padding: '0' },
                filterContainer: { background: '#1e1e1e', padding: '0.75rem' }
            },
            breadcrumb: { root: { background: '#1e1e1e', borderRadius: '4px', padding: '0.75rem' }, item: { focusBackground: 'rgba(255, 255, 255, 0.12)' } },
            dock: { container: { background: 'rgba(255, 255, 255, 0.1)', borderRadius: '0.5rem', padding: '0.5rem 0.5rem' } },
            menubar: {
                root: { background: '#1e1e1e', color: 'rgba(255, 255, 255, 0.87)', borderRadius: '4px', padding: '0.75rem' },
                item: { color: 'rgba(255, 255, 255, 0.87)', borderRadius: '0' },
                submenu: { background: '#2b2b2b', padding: '0.5rem 0', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)' }
            },
            panelmenu: { content: { background: '#1e1e1e', color: 'rgba(255, 255, 255, 0.87)', padding: '0.5rem 0' }, header: { activeColor: '{primary.color}', activeBackground: '{panelmenu.header.background}' } },
            steps: { root: { padding: '1rem 0' }, connector: { offset: 'auto' } },
            badge: {
                root: { background: '#CE93D8', color: '#121212', fontSize: '0.75rem', fontWeight: '700', size: '1.5rem' },
                large: { fontSize: '1.125rem', size: '2.25rem' },
                xlarge: { fontSize: '1.5rem', size: '3rem' },
                success: { background: '#c5e1a5', color: '#212121' },
                info: { background: '#90caf9', color: '#212121' },
                warning: { background: '#fff59d', color: '#212121' },
                danger: { background: '#ef9a9a', color: '#212121' },
                secondary: { background: '#A5D6A7', color: '#121212' }
            },
            chip: {
                root: { background: 'hsla(0, 0%, 100%, 0.12)', color: 'rgba(255, 255, 255, 0.87)', borderRadius: '16px' },
                label: { lineHeight: '1.5' },
                image: { size: '2.25rem' },
                removeIcon: { borderRadius: '4px', focusRing: { offset: '0' } }
            },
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
            progressbar: { root: { background: 'rgba(206, 147, 216, 0.32)', borderRadius: '0', height: '4px' }, value: { background: '#CE93D8' }, label: { color: '#121212' } },
            skeleton: { root: { background: 'rgba(255, 255, 255, 0.06)', borderRadius: '4px' }, wave: { background: 'linear-gradient(90deg, rgba(255, 255, 255, 0), rgba(255, 255, 255, 0.04), rgba(255, 255, 255, 0))' } },
            tag: {
                root: { background: '#CE93D8', color: '#121212', borderRadius: '4px', fontSize: '0.75rem', fontWeight: '700', padding: '0.25rem 0.4rem' },
                icon: { size: '0.75rem' },
                success: { background: '#c5e1a5', color: '#212121' },
                info: { background: '#90caf9', color: '#212121' },
                warning: { background: '#fff59d', color: '#212121' },
                danger: { background: '#ef9a9a', color: '#212121' }
            },
            avatar: {
                root: { background: 'hsla(0, 0%, 100%, 0.12)', borderRadius: '4px', focusRing: { width: '2px', style: 'solid', color: '{avatar.root.color}', offset: '2px' } },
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
            inplace: { display: { borderRadius: '4px', padding: '1rem 1rem', hoverBackground: 'rgba(255, 255, 255, 0.04)', hoverColor: 'rgba(255, 255, 255, 0.87)' } },
            terminal: { root: { background: '#1e1e1e', color: 'rgba(255, 255, 255, 0.87)', padding: '0.75rem' } },
            metergroup: { meterContainer: { background: 'rgba(206, 147, 216, 0.32)', borderRadius: '4px', size: '0.5rem' }, meter: { background: '#CE93D8' }, root: { gap: '1rem' } },
            organizationchart: {
                node: { background: '#1e1e1e', color: 'rgba(255, 255, 255, 0.87)', padding: '0.75rem', selectedBackground: 'rgba(206, 147, 216, 0.16)', selectedColor: '#CE93D8' },
                connector: { color: 'rgba(255, 255, 255, 0.12)' },
                toggler: { background: 'inherit', color: 'inherit', borderRadius: '50%' }
            },
            scrolltop: { root: { background: '#A5D6A7', shadow: '0 5px 5px -3px rgba(0, 0, 0, 0.2), 0 8px 10px 1px rgba(0, 0, 0, 0.14), 0 3px 14px 2px rgba(0, 0, 0, 0.12)' }, icon: { color: '#121212', size: '1.5rem' } },
            speeddial: { mask: { background: 'rgba(0, 0, 0, 0.32)', borderRadius: '4px' } },
            stepper: {
                nav: { padding: '0' },
                header: { padding: '0.5rem' },
                action: { background: 'transparent', borderRadius: '4px' },
                number: { activeBackground: 'rgba(206, 147, 216, 0.16)', activeColor: '#CE93D8' },
                title: { activeColor: 'rgba(255, 255, 255, 0.87)' },
                separator: { color: '#bdbdbd', size: '2px', horizontalMargin: '1rem', completedColor: '#CE93D8', verticalMargin: '1.75rem' },
                panels: { background: 'transparent', color: 'rgba(255, 255, 255, 0.87)', padding: '0.75rem' },
                content: { background: 'transparent', color: 'rgba(255, 255, 255, 0.87)' }
            },
            floatlabel: {
                label: {
                    color: 'rgba(255, 255, 255, 0.6)',
                    offsetX: '0.75rem',
                    transitionDuration: '0.2s',
                    invalidColor: '#f44435',
                    invalidFocusColor: '{floatlabel.label.activeColor}',
                    activeTextareaColor: '{floatlabel.label.color}',
                    activeFontSize: '12px'
                }
            },
            iconfield: { root: { iconOffset: '0.75rem', inputPadding: '2.5rem' } },
            colorpicker: { panel: { background: '#2b2b2b' }, handle: { borderColor: '#ffffff' } },
            fileupload: { buttonbar: { background: '#1e1e1e', color: 'rgba(255, 255, 255, 0.87)', padding: '0.75rem', gap: '0.5rem' }, content: { background: '#1e1e1e', color: 'rgba(255, 255, 255, 0.87)', padding: '2rem 1rem' } },
            inputmask: {
                root: {
                    focusShadow: 'inset 0 0 0 1px #CE93D8, inset 0 0 0 1px #CE93D8, inset 0 0 0 1px #CE93D8, inset 0 0 0 1px #CE93D8',
                    invalidBorderColor: '#f44435',
                    invalidFocusShadow: 'inset 0 0 0 1px #f44435, inset 0 0 0 1px #f44435, inset 0 0 0 1px #f44435, inset 0 0 0 1px #f44435',
                    placeholderColor: 'rgba(255, 255, 255, 0.6)'
                }
            },
            inputtextarea: {
                root: {
                    focusShadow: 'inset 0 0 0 1px #CE93D8, inset 0 0 0 1px #CE93D8, inset 0 0 0 1px #CE93D8, inset 0 0 0 1px #CE93D8',
                    invalidBorderColor: '#f44435',
                    invalidFocusShadow: 'inset 0 0 0 1px #f44435, inset 0 0 0 1px #f44435, inset 0 0 0 1px #f44435, inset 0 0 0 1px #f44435'
                }
            },
            inputnumber: {
                input: {
                    focusShadow: 'inset 0 0 0 1px #CE93D8, inset 0 0 0 1px #CE93D8, inset 0 0 0 1px #CE93D8, inset 0 0 0 1px #CE93D8',
                    invalidBorderColor: '#f44435',
                    invalidFocusShadow: 'inset 0 0 0 1px #f44435, inset 0 0 0 1px #f44435, inset 0 0 0 1px #f44435, inset 0 0 0 1px #f44435',
                    filledFocusBackground: 'hsla(0, 0%, 100%, 0.1)',
                    placeholderColor: 'rgba(255, 255, 255, 0.6)'
                }
            },
            inputgroup: { addon: { minWidth: '2.357rem', paddingX: '0.75rem', paddingY: '0.75rem' } },
            multistatecheckbox: { root: { invalidBorderColor: '#f44435' } },
            tristatecheckbox: { root: { invalidBorderColor: '#f44435' } },
            image: { indicator: { color: '#f8f9fa' }, action: { color: '#f8f9fa', hoverColor: '#f8f9fa', activeColor: '#f8f9fa' }, mask: { color: '#fff' } },
            accordion: { header: { focusShadow: 'inset 0 0 0 2px {accordion.header.color}' } },
            knob: { root: { focusRing: { width: '2px', style: 'solid', color: '{text.color}', offset: '2px' } } },
            tabmenu: { item: { focusRing: { width: '2px', style: 'solid', color: '{tabmenu.root.color}', offset: '-3px' } } },
            mobilenav: { mask: { background: 'rgba(0, 0, 0, 0.4)', unstyledBackground: 'rgba(0, 0, 0, 0.4)' } }
        },
        semantic: {
            colorSchemeValue: 'dark',
            typography: { fontFamily: 'Roboto, "Helvetica Neue Light", "Helvetica Neue", Helvetica, Arial, "Lucida Grande", sans-serif', fontSize: '1rem', componentFontSize: '1rem' },
            spacing: { inline: '0.5rem', content: '1rem' },
            disabledOpacity: '0.38',
            primary: { 500: '#CE93D8', color: '#CE93D8', contrastColor: '#121212', hoverColor: 'rgba(206, 147, 216, 0.92)', activeColor: 'rgba(206, 147, 216, 0.68)' },
            buttonPalette: { primary: '#121212', primaryActive: '#121212', primaryQuiet: '#CE93D8' },
            text: { color: 'rgba(255, 255, 255, 0.87)', mutedColor: 'rgba(255, 255, 255, 0.6)' },
            surface: {
                0: '#121212',
                50: '#2a2a2a',
                100: '#414141',
                200: '#595959',
                300: '#717171',
                400: '#898989',
                500: '#a0a0a0',
                600: '#b8b8b8',
                700: '#d0d0d0',
                800: '#e7e7e7',
                900: '#ffffff',
                950: '#ffffff',
                ground: '#121212',
                section: '#121212',
                card: '#1e1e1e',
                overlay: '#262626',
                border: 'hsla(0, 0%, 100%, 0.12)'
            },
            overlay: { background: '#262626', color: 'rgba(255, 255, 255, 0.87)', borderColor: 'hsla(0, 0%, 100%, 0.12)' },
            selectionSurface: { subtle: '#121212', filled: 'hsla(0, 0%, 100%, 0.04)', hover: 'hsla(0, 0%, 100%, 0.04)', active: 'hsla(0, 0%, 100%, 0.12)', selectedText: '#CE93D8', selectedBackground: 'rgba(206, 147, 216, 0.16)' },
            focusRing: { color: 'none', shadow: 'none' },
            formField: {
                paddingX: '0.75rem',
                paddingY: '0.75rem',
                borderWidth: '1px',
                borderStyle: 'solid',
                borderColor: 'hsla(0, 0%, 100%, 0.3)',
                color: 'rgba(255, 255, 255, 0.87)',
                background: '#1e1e1e',
                borderRadius: '4px',
                hoverBorderColor: 'rgba(255, 255, 255, 0.6)',
                focusBorderColor: '#CE93D8',
                filledBackground: 'hsla(0, 0%, 100%, 0.06)'
            }
        },
        primitive: { borderRadius: { sm: '4px', md: '4px', lg: '4px', xl: '4px' } },
        extend: {
            legacyFlex: {
                gray: { 50: '#e7e7e7', 100: '#d0d0d0', 200: '#b8b8b8', 300: '#a0a0a0', 400: '#898989', 500: '#717171', 600: '#595959', 700: '#414141', 800: '#2a2a2a', 900: '#121212' },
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
                surfaceSection: '#121212',
                surfaceHover: 'hsla(0, 0%, 100%, 0.04)'
            }
        }
    }
};

export default legacyPresetOverrides;
