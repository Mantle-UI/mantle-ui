// Generated with scripts/generate-legacy-presets.mjs. Do not edit directly.
const legacyPresetOverrides = {
    colorScheme: 'light',
    tokens: {
        components: {
            button: {
                root: {
                    borderRadius: '6px',
                    fontSize: '1rem',
                    iconGap: '0.5rem',
                    roundedRadius: '2rem',
                    raisedShadow: '0 3px 1px -2px rgba(0, 0, 0, 0.2), 0 2px 2px 0 rgba(0, 0, 0, 0.14), 0 1px 5px 0 rgba(0, 0, 0, 0.12)',
                    paddingX: '1rem',
                    paddingY: '0.5rem',
                    background: '{primary.color}',
                    borderWidth: '2px',
                    borderStyle: 'solid',
                    borderColor: '#5472d4',
                    color: '{primary.contrastColor}',
                    hoverBackground: '{primary.hoverColor}',
                    hoverColor: '#ffffff',
                    activeBackground: '{primary.activeColor}',
                    activeColor: '#ffffff',
                    fontWeight: '600',
                    gap: '0px',
                    iconOnlyWidth: '2.857rem',
                    iconOnlyPadding: '0.5rem 0',
                    focusShadow: '0 0 0 0.1rem #bbc7ee',
                    focusOutline: '0 none'
                },
                small: { fontSize: '0.875rem', paddingX: '0.875rem', paddingY: '0.4375rem' },
                large: { fontSize: '1.25rem', paddingX: '1.25rem', paddingY: '0.625rem' },
                outlined: { background: 'transparent' },
                quiet: { color: '#5472d4', hoverBackground: 'rgba(84, 114, 212, 0.04)', hoverBorderColor: 'transparent' },
                text: { background: 'transparent', borderColor: 'transparent' },
                secondary: { quietHoverBackground: 'rgba(129, 145, 166, 0.04)', background: '#8191a6', color: '#ffffff', hoverBackground: '#70829a', hoverColor: '#ffffff', activeBackground: '#62738a', activeColor: '#ffffff', quietColor: '#8191a6' },
                success: { quietHoverBackground: 'rgba(139, 174, 44, 0.04)', background: '#8bae2c', color: '#ffffff', hoverBackground: '#7d9d28', hoverColor: '#ffffff', activeBackground: '#6f8b23', activeColor: '#ffffff', quietColor: '#8bae2c' },
                info: { quietHoverBackground: 'rgba(53, 164, 204, 0.04)', background: '#35a4cc', color: '#ffffff', hoverBackground: '#2f94b9', hoverColor: '#ffffff', activeBackground: '#2984a4', activeColor: '#ffffff', quietColor: '#35a4cc' },
                warning: { quietHoverBackground: 'rgba(255, 146, 42, 0.04)', background: '#ff922a', color: '#ffffff', hoverBackground: '#ff830c', hoverColor: '#ffffff', activeBackground: '#ee7400', activeColor: '#ffffff', quietColor: '#ff922a' },
                danger: { quietHoverBackground: 'rgba(212, 84, 114, 0.04)', background: '#d45472', color: '#ffffff', hoverBackground: '#ce3c5e', hoverColor: '#ffffff', activeBackground: '#bd3051', activeColor: '#ffffff', quietColor: '#d45472' },
                help: { quietHoverBackground: 'rgba(118, 84, 212, 0.04)', background: '#7654d4', color: '#ffffff', hoverBackground: '#633cce', hoverColor: '#ffffff', activeBackground: '#5530bd', activeColor: '#ffffff', quietColor: '#7654d4' },
                contrast: { background: '#3b3b3b', color: '#ffffff', hoverBackground: '#585858', hoverColor: '#ffffff', activeBackground: '#6c6c6c', activeColor: '#ffffff', quietColor: '#3b3b3b', quietHoverBackground: 'rgba(59, 59, 59, 0.04)' },
                link: {
                    color: '#3c5ece',
                    background: 'transparent',
                    borderColor: 'transparent',
                    hoverColor: '#3c5ece',
                    hoverBackground: 'transparent',
                    hoverBorderColor: 'transparent',
                    activeColor: '#3c5ece',
                    activeBackground: 'transparent',
                    activeBorderColor: 'transparent'
                }
            },
            selectButton: {
                button: { invalidBorderColor: '#f88c79', selectedBackground: '#ced6f1', selectedBorderColor: '#ced6f1', selectedColor: '#585858', selectedHoverBackground: '#bdc7ec', selectedHoverBorderColor: '#bdc7ec' },
                label: { selectedHoverColor: '#585858' }
            },
            toggleButton: {
                root: { invalidBorderColor: '#f88c79', selectedBackground: '#ced6f1', selectedBorderColor: '#ced6f1', selectedColor: '#585858', selectedHoverBackground: '#bdc7ec', selectedHoverBorderColor: '#bdc7ec', selectedHoverColor: '#585858' },
                icon: { selectedHoverColor: '#585858' }
            },
            inputtext: {
                root: {
                    background: '#ffffff',
                    borderRadius: '6px',
                    color: '#6c6c6c',
                    hoverBorderColor: '#cecece',
                    focusBorderColor: '#91a4e3',
                    focusShadow: 'none',
                    filledBackground: '#f2f2f2',
                    invalidBorderColor: '#f88c79',
                    invalidFocusShadow: 'none'
                },
                small: { paddingX: '0.65625rem', paddingY: '0.4375rem', fontSize: '0.875rem' },
                large: { paddingX: '0.9375rem', paddingY: '0.625rem', fontSize: '1.25rem' }
            },
            dropdown: {
                root: {
                    background: '#ffffff',
                    borderRadius: '6px',
                    hoverBorderColor: '#cecece',
                    focusBorderColor: '#91a4e3',
                    filledBackground: '#f2f2f2',
                    focusShadow: 'none',
                    borderWidth: '2px',
                    invalidBorderColor: '#f88c79',
                    invalidFocusShadow: 'none',
                    invalidKeyboardOutline: '2px solid {formField.focusBorderColor}'
                },
                label: { placeholderColor: '#898989' },
                trigger: { color: '#898989', width: '2.857rem' },
                panel: { background: '#ffffff', color: '#6c6c6c', borderRadius: '6px', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', listPadding: '0.5rem 0.5rem' },
                header: { padding: '0.5rem 1.5rem', borderWidth: '0' },
                option: { color: '#6c6c6c', padding: '0.5rem 1rem', focusBackground: '#edf0fa', selectedBackground: '#ced6f1', selectedFocusBackground: '#aebbe8', selectedColor: '#585858', selectedFocusColor: '#585858' },
                optionGroup: { padding: '0.75rem 1rem', color: '#6c6c6c', background: '#ffffff', fontWeight: '600' }
            },
            autocomplete: {
                panel: { background: '#ffffff', borderRadius: '6px', color: '#6c6c6c', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)' },
                option: { color: '#6c6c6c', background: 'transparent', borderRadius: '6px', groupColor: '#6c6c6c', groupBackground: '#ffffff', selectedBackground: '#ced6f1', selectedColor: '#585858' },
                multipleContainer: {
                    gap: '0.5rem',
                    hoverBorderColor: '#cecece',
                    focusBorderColor: '#91a4e3',
                    focusShadow: '0 0 0 0.1rem #bbc7ee',
                    invalidBorderColor: '#f88c79',
                    invalidFocusShadow: '0 0 0 0.1rem #bbc7ee',
                    joinedInvalidFocusShadow: '{autocomplete.multipleContainer.invalidFocusShadow}'
                },
                multipleInput: { color: '#6c6c6c' },
                token: { background: '#ced6f1', borderRadius: '6px', color: '#585858' },
                input: {
                    focusShadow: 'none',
                    invalidBorderColor: '#f88c79',
                    invalidFocusShadow: '{autocomplete.input.focusShadow}',
                    joinedBorderWidth: '{autocomplete.input.borderWidth}',
                    joinedFocusShadow: '{autocomplete.input.focusShadow}',
                    joinedInvalidFocusShadow: '{autocomplete.input.invalidFocusShadow}'
                },
                root: { joinedBorderWidth: '0px', joinedFocusShadow: 'none' },
                dropdown: { joinedBorderWidth: '2px' }
            },
            checkbox: {
                root: {
                    background: '#ffffff',
                    color: '#6c6c6c',
                    height: '20px',
                    width: '20px',
                    borderRadius: '6px',
                    checkedBackground: '#5472d4',
                    checkedBorderColor: '#5472d4',
                    checkedHoverBackground: '#3c5ece',
                    checkedHoverBorderColor: '#3c5ece',
                    focusBorderColor: '#91a4e3',
                    invalidBorderColor: '#f88c79',
                    invalidHoverBorderColor: 'color-mix(in srgb, {checkbox.root.invalidBorderColor} 92%, black)',
                    invalidCheckedHoverBackground: '{checkbox.root.invalidHoverBorderColor}',
                    invalidCheckedColor: '#18181b'
                }
            },
            radiobutton: {
                root: {
                    background: '#ffffff',
                    color: '#6c6c6c',
                    borderRadius: '50%',
                    height: '20px',
                    width: '20px',
                    checkedBackground: '#5472d4',
                    checkedBorderColor: '#5472d4',
                    checkedHoverBackground: '#3c5ece',
                    checkedHoverBorderColor: '#3c5ece',
                    focusBorderColor: '#91a4e3',
                    invalidBorderColor: '#f88c79'
                },
                icon: { size: '12px' }
            },
            inputswitch: {
                root: {
                    height: '1.75rem',
                    width: '3rem',
                    background: '#cecece',
                    borderRadius: '6px',
                    handleBackground: '#ffffff',
                    checkedBackground: '#5472d4',
                    checkedHandleBackground: '#ffffff',
                    checkedHoverBackground: '#4868d1',
                    invalidBorderColor: '#f88c79'
                },
                handle: { size: '1.25rem', offset: '0.25rem', borderRadius: '6px', transitionDuration: '0.3s' }
            },
            dialog: {
                root: {
                    borderRadius: '6px',
                    shadow: '0px 11px 15px -7px rgba(0, 0, 0, 0.2), 0px 24px 38px 3px rgba(0, 0, 0, 0.14), 0px 9px 46px 8px rgba(0, 0, 0, 0.12)',
                    borderWidth: '0',
                    borderStyle: 'none',
                    borderColor: 'currentColor',
                    background: '#ffffff',
                    color: '#6c6c6c'
                },
                header: { background: '#ffffff', color: '#6c6c6c', padding: '1.5rem' },
                content: { background: '#ffffff', color: '#6c6c6c', padding: '0 1.5rem 2rem 1.5rem' },
                footer: { background: '#ffffff', color: '#6c6c6c', padding: '0 1.5rem 1.5rem 1.5rem' },
                title: { fontSize: '1.25rem', fontWeight: '600' },
                closeButton: { background: 'transparent', color: '#898989', borderRadius: '50%', size: '2rem', hoverBackground: '#edf0fa', hoverColor: '#6c6c6c' },
                mask: { background: 'rgba(0, 0, 0, 0.4)' }
            },
            sidebar: {
                root: { background: '#ffffff', shadow: '0px 11px 15px -7px rgba(0, 0, 0, 0.2), 0px 24px 38px 3px rgba(0, 0, 0, 0.14), 0px 9px 46px 8px rgba(0, 0, 0, 0.12)', color: '#6c6c6c', borderRadius: '0' },
                header: { padding: '1rem' },
                content: { padding: '0 1rem 1rem' }
            },
            overlaypanel: {
                root: { background: '#ffffff', borderRadius: '6px', shadow: '0px 11px 15px -7px rgba(0, 0, 0, 0.2), 0px 24px 38px 3px rgba(0, 0, 0, 0.14), 0px 9px 46px 8px rgba(0, 0, 0, 0.12)', color: '#6c6c6c' },
                content: { padding: '1rem' },
                closeButton: { background: '#5472d4', borderRadius: '50%', color: '#ffffff', size: '2rem', hoverBackground: '#4868d1', hoverColor: '#ffffff' },
                arrow: { color: '#ffffff' }
            },
            menu: {
                root: { background: '#ffffff', borderRadius: '6px', color: '#6c6c6c', padding: '0.5rem 0.5rem' },
                item: { color: '#6c6c6c', borderRadius: '6px', activeColor: 'rgb(108, 108, 108)', activeBackground: 'rgb(237, 240, 250)' },
                separator: { margin: '4px 0' },
                submenuHeader: { background: '#ffffff', color: '#6c6c6c', padding: '0.75rem 1rem', fontWeight: '600' },
                icon: { activeColor: 'rgb(137, 137, 137)' }
            },
            tieredmenu: {
                root: { background: '#ffffff', borderRadius: '6px', color: '#6c6c6c', padding: '0.5rem 0.5rem', width: '12.5rem' },
                item: { color: '#6c6c6c', borderRadius: '6px', activeColor: '{surface.900}' },
                submenu: { background: '#ffffff', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', padding: '0.5rem 0.5rem' },
                submenuIcon: { size: '0.875rem' },
                separator: { margin: '4px 0' }
            },
            contextmenu: {
                root: { background: '#ffffff', borderRadius: '6px', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', color: '#6c6c6c', padding: '0.5rem 0.5rem' },
                item: { color: '#6c6c6c', borderRadius: '6px', stockActiveColor: '{primary.color}', activeColor: 'initial', expandedColor: '{surface.900}' },
                submenu: { background: '#ffffff', borderRadius: '6px', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', padding: '0.5rem 0.5rem' },
                submenuIcon: { size: '0.875rem' },
                separator: { margin: '4px 0' }
            },
            megamenu: {
                root: { background: '#f5f5f5', borderRadius: '6px', color: '#6c6c6c', padding: '0.5rem' },
                item: {
                    color: '#6c6c6c',
                    borderRadius: '6px',
                    rootHoverBackground: 'rgb(237, 240, 250)',
                    rootPressedColor: 'rgb(108, 108, 108)',
                    rootPressedBackground: 'rgb(237, 240, 250)',
                    activeColor: 'rgb(108, 108, 108)',
                    activeBackground: 'rgb(237, 240, 250)',
                    leafPressedColor: 'rgb(108, 108, 108)',
                    leafPressedBackground: 'rgb(237, 240, 250)'
                },
                button: { color: '#898989', borderRadius: '50%', size: '2rem' },
                panel: { background: '#ffffff', color: '#6c6c6c', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)' }
            },
            listbox: {
                root: { background: '#ffffff', borderRadius: '6px', color: '#6c6c6c', invalidBorderColor: '#f88c79' },
                option: { hoverBackground: '#edf0fa', hoverColor: '#6c6c6c' },
                list: { padding: '0.5rem 0.5rem' },
                header: { background: '#ffffff', color: '#6c6c6c', padding: '0.5rem 1.5rem' },
                emptyMessage: { color: '#6c6c6c' }
            },
            multiselect: {
                panel: { background: '#ffffff', borderRadius: '6px', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', color: '#6c6c6c' },
                root: {
                    background: '#ffffff',
                    borderRadius: '6px',
                    filledBackground: '#f2f2f2',
                    invalidBorderColor: '#f88c79',
                    invalidKeyboardOutline: '2px solid {formField.focusBorderColor}',
                    focusShadow: 'none',
                    focusRing: { width: '0px', offset: '0px' }
                },
                label: { placeholderColor: '#898989' },
                trigger: { color: '#898989', width: '2.857rem' },
                list: { padding: '0.5rem 0.5rem' },
                header: { background: '#ffffff', color: '#6c6c6c', padding: '0.5rem 1.5rem' },
                emptyMessage: { color: '#6c6c6c' }
            },
            calendar: {
                panel: { background: '#ffffff', borderRadius: '6px', color: '#6c6c6c', padding: '0.5rem' },
                header: { background: '#ffffff', color: '#6c6c6c', padding: '0.5rem', fontWeight: '600' },
                navigationButton: {
                    color: '#898989',
                    size: '2rem',
                    borderRadius: '50%',
                    hoverColor: '#6c6c6c',
                    hoverBackground: '#edf0fa',
                    overlayActiveColor: '{calendar.navigationButton.hoverColor}',
                    overlayActiveBackground: '{calendar.navigationButton.hoverBackground}'
                },
                grid: { headerPadding: '0.5rem', cellPadding: '0.5rem', compactHeaderPadding: '0', compactCellPadding: '0' },
                day: { size: '2.5rem', borderRadius: '50%', selectedBackground: '#ced6f1', selectedColor: '#585858', hoverBackground: '#edf0fa', hoverColor: '{calendar.day.color}', todayHoverColor: '#6c6c6c' },
                timePicker: { padding: '0.5rem' },
                buttonbar: { padding: '1rem 0' },
                input: {
                    focusShadow: '0 0 0 0.1rem #bbc7ee',
                    focusBorderColor: '#91a4e3',
                    borderWidth: '2px',
                    invalidBorderColor: '#f88c79',
                    invalidOpenFocusShadow: '0 0 0 0.1rem #bbc7ee',
                    invalidOpenFocusBorderColor: '#91a4e3',
                    joinedFrameWidth: '0px',
                    joinedFrameFocusShadow: 'none',
                    joinedFrameInvalidFocusShadow: 'none',
                    joinedBorderWidth: '2px',
                    joinedFocusShadow: '{calendar.input.focusShadow}',
                    joinedOpenFocusShadow: '{calendar.input.openFocusShadow}',
                    joinedInvalidOpenFocusShadow: '{calendar.input.openFocusShadow}',
                    joinedInvalidFocusBorderColor: '#91a4e3',
                    joinedInvalidFocusShadow: '{calendar.input.invalidOpenFocusShadow}'
                },
                dropdown: { joinedBorderWidth: '2px' }
            },
            panel: { root: { borderRadius: '6px', background: '#ffffff', color: '#6c6c6c' } },
            card: {
                root: { background: '#ffffff', color: '#6c6c6c', borderRadius: '6px', shadow: '0 2px 1px -1px rgba(0, 0, 0, 0.2), 0 1px 1px 0 rgba(0, 0, 0, 0.14), 0 1px 3px 0 rgba(0, 0, 0, 0.12)', borderWidth: '0px' },
                body: { padding: '1rem' },
                title: { fontSize: '1.5rem', fontWeight: '600', marginBottom: '0.5rem' },
                subtitle: { fontSize: '1em', fontWeight: '400', marginBottom: '0.5rem' },
                content: { paddingY: '1rem' },
                footer: { paddingTop: '1rem' }
            },
            paginator: { root: { background: '#ffffff', color: '#898989', borderRadius: '6px' }, current: { color: '#898989' } },
            datatable: {
                columnHeader: { background: '#ffffff', color: '#6c6c6c', fontWeight: '600' },
                cell: { borderWidth: '0 0 2px 0', selectedBackground: '#ced6f1', selectedColor: '#585858' },
                header: { background: '#ffffff', color: '#6c6c6c', fontWeight: '600' },
                footer: { background: '#ffffff', color: '#6c6c6c', fontWeight: '600' },
                row: { background: '#ffffff', color: '#6c6c6c', selectedBackground: '#ced6f1', selectedColor: '#585858' },
                sortIcon: { selectedColor: '#5472d4' },
                loading: { iconSize: '2rem' },
                columnResize: { color: '#5472d4' },
                filterPanel: { background: '#ffffff', color: '#6c6c6c', borderRadius: '6px', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)' },
                dragSelection: { background: 'rgba(84, 114, 212, 0.16)' }
            },
            chips: {
                multipleContainer: { focusBorderColor: '#91a4e3', focusShadow: '0 0 0 0.1rem #bbc7ee', invalidBorderColor: '#f88c79', invalidFocusShadow: '0 0 0 0.1rem #bbc7ee', minHeight: 'calc(35rem / 14 + 4px)' },
                input: { color: '#6c6c6c' },
                token: { background: '#ebebeb', borderRadius: '16px', color: '#6c6c6c' }
            },
            inputotp: { root: { gap: '0.5rem' }, input: { focusShadow: 'none', invalidBorderColor: '#f88c79', invalidFocusShadow: 'none' } },
            password: {
                panel: { background: '#ffffff', borderRadius: '6px', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', color: '#6c6c6c', padding: '1rem' },
                meter: { background: '#ebebeb', marginBottom: '0.5rem' },
                input: { focusShadow: 'none', invalidBorderColor: '#f88c79', invalidFocusShadow: 'none' },
                info: { color: 'currentColor', weakColor: 'currentColor', mediumColor: 'currentColor', strongColor: 'currentColor' }
            },
            mention: {
                panel: { background: '#ffffff', borderRadius: '6px', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', color: '#6c6c6c' },
                option: { background: 'transparent', borderRadius: '6px', color: '#6c6c6c', selectedBackground: '#ced6f1', selectedColor: '#585858' },
                input: { focusShadow: 'none', invalidFocusShadow: 'none' },
                root: { invalidBorderColor: '#f88c79' }
            },
            treeselect: {
                root: { background: '#ffffff', borderRadius: '6px', filledBackground: '#f2f2f2', invalidBorderColor: '#f88c79', focusShadow: '0 0 0 0.1rem #bbc7ee', focusRing: { width: '0px', offset: '0px' } },
                label: { placeholderColor: '#898989', clearance: '1rem' },
                trigger: { color: '#898989', width: '2.857rem' },
                panel: { background: '#ffffff', borderRadius: '6px', color: '#6c6c6c', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)' },
                header: { background: '#ffffff', color: '#6c6c6c', padding: '0.5rem 1.5rem' },
                emptyMessage: { color: '#6c6c6c' }
            },
            cascadeselect: {
                root: {
                    background: '#ffffff',
                    borderRadius: '6px',
                    filledBackground: '#f2f2f2',
                    focusShadow: 'none',
                    focusRing: { width: '0px', offset: '0px' },
                    borderWidth: '2px',
                    invalidBorderColor: '#f88c79',
                    invalidKeyboardOutline: '2px solid {formField.focusBorderColor}'
                },
                label: { placeholderColor: '#898989' },
                trigger: { color: '#898989', width: '2.857rem' },
                panel: { borderWidth: '0px' }
            },
            slider: {
                root: { background: '#ebebeb', borderRadius: '6px', size: '0.286rem' },
                range: { background: '#5472d4' },
                handle: { background: '#ffffff', borderRadius: '50%', width: '1.143rem', height: '1.143rem', hoverBackground: '#5472d4', hoverBorderColor: '#5472d4' }
            },
            rating: { root: { gap: '0.5rem' }, item: { borderRadius: '50%' }, icon: { activeColor: '#5472d4', hoverColor: '#5472d4' } },
            tooltip: {
                root: { background: '#585858', borderRadius: '6px', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', color: '#ffffff' },
                text: { padding: '0.5rem 0.75rem' },
                arrow: { color: '#585858' }
            },
            confirmpopup: {
                root: { background: '#ffffff', borderRadius: '6px', shadow: '0px 11px 15px -7px rgba(0, 0, 0, 0.2), 0px 24px 38px 3px rgba(0, 0, 0, 0.14), 0px 9px 46px 8px rgba(0, 0, 0, 0.12)', color: '#6c6c6c' },
                content: { padding: '1rem' },
                footer: { padding: '0 1rem 1rem 1rem' },
                icon: { size: '1.5rem' },
                arrow: { color: '#ffffff' }
            },
            slidemenu: { root: { background: '#ffffff', borderRadius: '6px', color: '#6c6c6c', padding: '0.5rem 0.5rem' }, backward: { color: '#6c6c6c', padding: '0.75rem 1rem' }, item: { activeColor: '#676767' } },
            divider: { root: { horizontalMargin: '1rem 0', verticalMargin: '0 1rem' } },
            fieldset: { root: { background: '#ffffff', borderRadius: '6px', color: '#6c6c6c' } },
            splitter: { root: { background: '#ffffff', borderRadius: '6px', color: '#6c6c6c' } },
            tabview: { nav: { background: '#ffffff' } },
            toolbar: { root: { background: '#ffffff', borderRadius: '6px', gap: '0.5rem', padding: '1rem' } },
            treetable: {
                header: { background: '#ffffff', color: '#6c6c6c', fontWeight: '600' },
                footer: { background: '#ffffff', color: '#6c6c6c', fontWeight: '600' },
                columnHeader: { background: '#ffffff', color: '#6c6c6c', fontWeight: '600' },
                row: { background: '#ffffff', color: '#6c6c6c', selectedBackground: '#ced6f1', selectedColor: '#585858' },
                cell: { borderWidth: '0 0 2px 0' },
                sortIcon: { selectedColor: '#5472d4' },
                loading: { iconSize: '2rem' },
                columnResize: { color: '#5472d4' }
            },
            dataview: {
                header: { background: '#ffffff', color: '#6c6c6c', fontWeight: '600' },
                footer: { background: '#ffffff', color: '#6c6c6c', fontWeight: '600' },
                content: { background: '#ffffff', color: '#6c6c6c' },
                loading: { iconSize: '2rem' },
                layoutButton: { selectedHoverBackground: '#bdc7ec', selectedHoverBorderColor: '#bdc7ec' }
            },
            datascroller: {
                header: { background: '#ffffff', color: '#6c6c6c', fontWeight: '600' },
                footer: { background: '#ffffff', color: '#6c6c6c', fontWeight: '600' },
                content: { background: '#ffffff', color: '#6c6c6c' },
                emptyMessage: { color: '{datascroller.content.color}' }
            },
            tree: {
                root: { background: '#ffffff', color: '#6c6c6c', borderRadius: '6px', padding: '1rem' },
                loading: { iconSize: '2rem' },
                node: { dragoverColor: '#6c6c6c', dragoverBackground: '#edf0fa', selectedColor: '{surface.900}' },
                emptyMessage: { color: '#6c6c6c' }
            },
            orderlist: {
                header: { background: '#ffffff', color: '#6c6c6c', fontWeight: '600', borderRadius: '6px' },
                list: { background: '#ffffff', color: '#6c6c6c', padding: '0.5rem 0.5rem' },
                filterContainer: { background: '#ffffff', padding: '1rem' },
                item: { selectedColor: '{surface.900}' }
            },
            picklist: {
                header: { background: '#ffffff', color: '#6c6c6c', fontWeight: '600', borderRadius: '6px' },
                list: { background: '#ffffff', color: '#6c6c6c', padding: '0.5rem 0.5rem' },
                filterContainer: { background: '#ffffff', padding: '1rem' },
                item: { selectedColor: '{surface.900}' }
            },
            breadcrumb: { root: { background: '#ffffff', borderRadius: '6px', padding: '1rem' }, item: { activeColor: '#6c6c6c', activeBackground: 'transparent' } },
            dock: { container: { background: 'rgba(255, 255, 255, 0.1)', borderRadius: '0.5rem', padding: '0.5rem 0.5rem' } },
            menubar: {
                root: { background: '#f5f5f5', color: '#6c6c6c', borderRadius: '6px', padding: '0.5rem' },
                item: { color: '#6c6c6c', borderRadius: '6px', activeColor: '{surface.900}' },
                submenu: { background: '#ffffff', padding: '0.5rem 0.5rem', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)' }
            },
            panelmenu: { content: { background: '#ffffff', color: '#6c6c6c', padding: '0.5rem 0.5rem' }, header: { activeColor: '#6c6c6c', activeBackground: '{panelmenu.header.background}' }, item: { activeColor: '{surface.900}' } },
            steps: { connector: { offset: '50%' } },
            badge: {
                root: { background: '#5472d4', color: '#050505', fontSize: '0.75rem', fontWeight: '700', size: '1.5rem' },
                large: { fontSize: '1.125rem', size: '2.25rem' },
                xlarge: { fontSize: '1.5rem', size: '3rem' },
                success: { background: '#8bae2c', color: '#383838' },
                info: { background: '#35a4cc', color: '#303030' },
                warning: { background: '#ff922a', color: '#404040' },
                danger: { background: '#d45472', color: '#141414' },
                secondary: { background: '#8191a6', color: '#262626' }
            },
            chip: { root: { background: '#ebebeb', color: '#6c6c6c', borderRadius: '16px' }, label: { lineHeight: '1.5' }, image: { size: '2rem' }, removeIcon: { borderRadius: '6px', focusRing: { offset: '0' } } },
            message: {
                root: { borderRadius: '6px', padding: '0.5rem 0.75rem', borderWidth: '2px' },
                icon: { size: '1rem' },
                text: { fontSize: '1rem' },
                success: { background: '#f2f8e1', borderColor: '#f2f8e1', color: '#585858' },
                info: { background: '#e1f2f7', borderColor: '#e1f2f7', color: '#585858' },
                warn: { background: '#ffecdb', borderColor: '#ffecdb', color: '#585858' },
                error: { background: '#f7e1e6', borderColor: '#f7e1e6', color: '#585858' }
            },
            messages: {
                root: { borderRadius: '6px', margin: '1rem 0' },
                wrapper: { padding: '1rem 1.5rem' },
                icon: { size: '1.5rem' },
                summary: { fontWeight: '700' },
                closeButton: { background: 'transparent', borderRadius: '50%', size: '2rem' },
                success: { background: '#f2f8e1', color: '#585858' },
                info: { background: '#e1f2f7', color: '#585858' },
                warn: { background: '#ffecdb', color: '#585858' },
                error: { background: '#f7e1e6', color: '#585858' }
            },
            toast: {
                message: { borderRadius: '6px', margin: '0 0 1rem 0', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)' },
                success: { background: '#f2f8e1', color: '#585858' },
                info: { background: '#e1f2f7', color: '#585858' },
                warn: { background: '#ffecdb', color: '#585858' },
                error: { background: '#f7e1e6', color: '#585858' }
            },
            progressbar: { root: { background: '#ebebeb', borderRadius: '6px', height: '1.5rem' }, value: { background: '#5472d4' }, label: { color: '#000000' } },
            skeleton: { root: { background: '#ebebeb', borderRadius: '6px' }, wave: { background: 'linear-gradient(90deg, rgba(255, 255, 255, 0), rgba(255, 255, 255, 0.4), rgba(255, 255, 255, 0))' } },
            tag: {
                root: { background: '#5472d4', color: '#ffffff', borderRadius: '6px', fontSize: '0.75rem', fontWeight: '700', padding: '0.25rem 0.4rem' },
                icon: { size: '0.75rem' },
                success: { background: '#8bae2c', color: '#ffffff' },
                info: { background: '#35a4cc', color: '#ffffff' },
                warning: { background: '#ff922a', color: '#ffffff' },
                danger: { background: '#d45472', color: '#ffffff' }
            },
            avatar: { root: { background: '#ebebeb', borderRadius: '6px' }, large: { width: '3rem', height: '3rem', fontSize: '1.5rem', iconSize: '1.5rem' }, xlarge: { width: '4rem', height: '4rem', fontSize: '2rem', iconSize: '2rem' } },
            carousel: { indicators: { padding: '1rem' } },
            galleria: {
                closeButton: { background: 'transparent', color: '#f5f5f5', borderRadius: '50%', size: '4rem' },
                caption: { background: 'rgba(0, 0, 0, 0.5)', color: '#f5f5f5', padding: '1rem' },
                thumbnailContainer: { background: 'rgba(0, 0, 0, 0.9)', padding: '1rem 0.25rem' },
                indicators: { padding: '1rem', onItemBackground: 'rgba(0, 0, 0, 0.5)' },
                mask: { background: 'rgba(0, 0, 0, 0.9)' }
            },
            timeline: {
                marker: { background: '#ffffff', borderRadius: '50%', size: '1rem' },
                connector: { color: '#ebebeb', size: '2px' },
                content: { horizontalPadding: '1rem 0' },
                opposite: { horizontalPadding: '1rem 0', color: '{timeline.root.color}' }
            },
            inplace: { display: { borderRadius: '6px', padding: '0.5rem 0.75rem', hoverBackground: '#edf0fa', hoverColor: '#6c6c6c' } },
            terminal: { root: { background: '#ffffff', color: '#6c6c6c', padding: '1rem' }, prompt: { color: '{terminal.root.color}' }, response: { color: '{terminal.root.color}' } },
            metergroup: { meterContainer: { background: '#ebebeb', borderRadius: '6px', size: '0.5rem' }, meter: { background: '#5472d4' }, root: { gap: '1rem' } },
            organizationchart: {
                node: { background: '#ffffff', color: '#6c6c6c', padding: '1rem', selectedBackground: '#ced6f1', selectedColor: '#585858' },
                connector: { color: '#ebebeb' },
                toggler: { background: 'inherit', color: 'inherit', borderRadius: '50%' }
            },
            scrolltop: { root: { background: 'rgba(0, 0, 0, 0.7)', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)' }, icon: { color: '#f5f5f5', size: '1.5rem' } },
            speeddial: { mask: { background: 'rgba(0, 0, 0, 0.4)', borderRadius: '6px' } },
            stepper: {
                nav: { padding: '0' },
                header: { padding: '0.5rem' },
                action: { background: '#ffffff', borderRadius: '6px' },
                number: { activeBackground: '#ced6f1', activeColor: '#585858', color: 'rgb(108, 108, 108)', completedColor: 'rgb(103, 103, 103)' },
                title: { activeColor: '#6c6c6c' },
                separator: { color: '#ebebeb', size: '2px', horizontalMargin: '1rem', completedColor: '#5472d4', verticalMargin: 'calc(1.75rem + 2px)' },
                panels: { background: '#ffffff', color: '#6c6c6c', padding: '1rem' },
                content: { background: '#ffffff', color: '#6c6c6c' }
            },
            floatlabel: { label: { color: '#898989', offsetX: '0.75rem', transitionDuration: '0.3s', invalidColor: '#f88c79', activeColor: '{floatlabel.label.color}', activeFontSize: '12px' } },
            iconfield: { root: { iconOffset: '0.75rem', inputPadding: '2.5rem' } },
            colorpicker: { panel: { background: '#585858' }, handle: { borderColor: '#ffffff' }, alpha: { color: '#fff' } },
            fileupload: { buttonbar: { background: '#ffffff', color: '#6c6c6c', padding: '1rem', gap: '0.5rem' }, content: { background: '#ffffff', color: '#6c6c6c', padding: '2rem 1rem' } },
            inputmask: { root: { focusShadow: 'none', invalidBorderColor: '#f88c79', invalidFocusShadow: 'none' } },
            inputtextarea: { root: { focusShadow: 'none', invalidBorderColor: '#f88c79', invalidFocusShadow: 'none' } },
            inputnumber: { input: { focusShadow: 'none', invalidBorderColor: '#f88c79', invalidFocusShadow: 'none' } },
            inputgroup: { addon: { minWidth: '2.857rem', paddingX: '0.75rem', paddingY: '0.5rem' } },
            multistatecheckbox: { root: { invalidBorderColor: '#f88c79' } },
            tristatecheckbox: { root: { invalidBorderColor: '#f88c79' } },
            mobilenav: { mask: { unstyledBackground: 'rgba(0, 0, 0, 0.4)' } },
            accordion: { header: { focusShadow: 'inset 0 0 0 2px {accordion.header.color}' } }
        },
        semantic: {
            colorSchemeValue: 'light',
            typography: { fontFamily: 'Poppins, sans-serif', fontSize: '1rem', componentFontSize: '1rem' },
            spacing: { inline: '0.5rem', content: '1rem' },
            disabledOpacity: '0.6',
            primary: {
                50: '#f6f8fd',
                100: '#d6ddf5',
                200: '#b5c2ed',
                300: '#95a8e4',
                400: '#748ddc',
                500: '#5472d4',
                600: '#4761b4',
                700: '#3b5094',
                800: '#2e3f75',
                900: '#222e55',
                950: '#222e55',
                color: '#5472d4',
                contrastColor: '#ffffff',
                hoverColor: '#4868d1',
                activeColor: '#3c5ece'
            },
            buttonPalette: { primary: '#ffffff', primaryActive: '#ffffff', primaryQuiet: '#5472d4' },
            text: { color: '#6c6c6c', mutedColor: '#898989' },
            surface: {
                0: '#ffffff',
                50: '#f1f3f5',
                100: '#e2e6eb',
                200: '#c6cdd7',
                300: '#a9b4c2',
                400: '#8d9bae',
                500: '#70829a',
                600: '#5a687b',
                700: '#434e5c',
                800: '#2d343e',
                900: '#161a1f',
                950: '#161a1f',
                ground: '#f5f5f5',
                section: '#ffffff',
                card: '#ffffff',
                overlay: '#ffffff',
                border: '#ebebeb'
            },
            overlay: { background: '#ffffff', color: '#6c6c6c', borderColor: '#ebebeb' },
            selectionSurface: { subtle: '#f5f5f5', filled: '#edf0fa', hover: '#edf0fa', active: '#ebebeb', selectedText: '#585858', selectedBackground: '#ced6f1' },
            focusRing: { width: '0.1rem', color: '#bbc7ee', shadow: '0 0 0 0.1rem #bbc7ee' },
            formField: {
                paddingX: '0.75rem',
                paddingY: '0.5rem',
                borderWidth: '2px',
                borderStyle: 'solid',
                borderColor: '#e1e1e1',
                color: '#6c6c6c',
                background: '#ffffff',
                borderRadius: '6px',
                hoverBorderColor: '#cecece',
                focusBorderColor: '#91a4e3',
                filledBackground: '#f2f2f2'
            }
        },
        primitive: { borderRadius: { sm: '6px', md: '6px', lg: '6px', xl: '6px' } },
        extend: {
            legacyFlex: {
                gray: { 50: '#f1f3f5', 100: '#e2e6eb', 200: '#c6cdd7', 300: '#a9b4c2', 400: '#8d9bae', 500: '#70829a', 600: '#5a687b', 700: '#434e5c', 800: '#2d343e', 900: '#161a1f' },
                blue: { 50: '#f6fbfd', 100: '#d6eaf5', 200: '#b5d9ed', 300: '#95c8e4', 400: '#74b7dc', 500: '#54a6d4', 600: '#478db4', 700: '#3b7494', 800: '#2e5b75', 900: '#224255' },
                green: { 50: '#f9fbf4', 100: '#e3eccc', 200: '#cddca4', 300: '#b7cd7c', 400: '#a1bd54', 500: '#8bae2c', 600: '#769425', 700: '#617a1f', 800: '#4c6018', 900: '#384612' },
                yellow: { 50: '#fffdf4', 100: '#fff4cc', 200: '#ffeba3', 300: '#ffe27b', 400: '#ffd952', 500: '#ffd02a', 600: '#d9b124', 700: '#b3921d', 800: '#8c7217', 900: '#665311' },
                cyan: { 50: '#f5fafc', 100: '#cfe9f3', 200: '#a8d8e9', 300: '#82c7df', 400: '#5bb5d6', 500: '#35a4cc', 600: '#2d8bad', 700: '#25738f', 800: '#1d5a70', 900: '#154252' },
                pink: { 50: '#fdf6f8', 100: '#f5d6dd', 200: '#edb5c2', 300: '#e495a8', 400: '#dc748d', 500: '#d45472', 600: '#b44761', 700: '#943b50', 800: '#752e3f', 900: '#55222e' },
                indigo: { 50: '#f6f8fd', 100: '#d6ddf5', 200: '#b5c2ed', 300: '#95a8e4', 400: '#748ddc', 500: '#5472d4', 600: '#4761b4', 700: '#3b5094', 800: '#2e3f75', 900: '#222e55' },
                teal: { 50: '#f5fcfa', 100: '#d1f0e8', 200: '#ace3d6', 300: '#88d7c4', 400: '#63cbb2', 500: '#3fbfa0', 600: '#36a288', 700: '#2c8670', 800: '#236958', 900: '#194c40' },
                orange: { 50: '#fffaf4', 100: '#ffe5cc', 200: '#ffd0a3', 300: '#ffbb7b', 400: '#ffa752', 500: '#ff922a', 600: '#d97c24', 700: '#b3661d', 800: '#8c5017', 900: '#663a11' },
                bluegray: { 50: '#f9fafb', 100: '#e1e5ea', 200: '#c9d0d9', 300: '#b1bbc8', 400: '#99a6b7', 500: '#8191a6', 600: '#6e7b8d', 700: '#5a6674', 800: '#47505b', 900: '#343a42' },
                purple: { 50: '#f8f6fd', 100: '#ded6f5', 200: '#c4b5ed', 300: '#aa95e4', 400: '#9074dc', 500: '#7654d4', 600: '#6447b4', 700: '#533b94', 800: '#412e75', 900: '#2f2255' },
                red: { 50: '#fff7f6', 100: '#ffd8d2', 200: '#ffb9af', 300: '#ff9b8b', 400: '#ff7c68', 500: '#ff5d44', 600: '#d94f3a', 700: '#b34130', 800: '#8c3325', 900: '#66251b' },
                surfaceHover: '#edf0fa'
            }
        }
    }
};

export default legacyPresetOverrides;
