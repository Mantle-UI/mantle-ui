// Generated with scripts/generate-legacy-presets.mjs. Do not edit directly.
const legacyPresetOverrides = {
    colorScheme: 'light',
    tokens: {
        components: {
            button: {
                root: {
                    borderRadius: '3px',
                    fontSize: '1rem',
                    iconGap: '0.5rem',
                    roundedRadius: '2rem',
                    raisedShadow: '0 3px 1px -2px rgba(0, 0, 0, 0.2), 0 2px 2px 0 rgba(0, 0, 0, 0.14), 0 1px 5px 0 rgba(0, 0, 0, 0.12)',
                    paddingX: '1rem',
                    paddingY: '0.5rem',
                    background: '{primary.color}',
                    borderWidth: '1px',
                    borderStyle: 'solid',
                    borderColor: '#ffc107',
                    color: '{primary.contrastColor}',
                    hoverBackground: '{primary.hoverColor}',
                    hoverColor: '#212529',
                    activeBackground: '{primary.activeColor}',
                    activeColor: '#212529',
                    fontWeight: 'normal',
                    gap: '0px',
                    iconOnlyWidth: '2.357rem',
                    iconOnlyPadding: '0.5rem 0',
                    focusShadow: '0 0 0 0.2rem #ffe69c',
                    focusOutline: '0 none'
                },
                small: { fontSize: '0.875rem', paddingX: '0.875rem', paddingY: '0.4375rem' },
                large: { fontSize: '1.25rem', paddingX: '1.25rem', paddingY: '0.625rem' },
                outlined: { background: 'transparent' },
                quiet: { color: '#ffc107', hoverBackground: 'rgba(255, 193, 7, 0.04)', hoverBorderColor: 'transparent' },
                text: { background: 'transparent', borderColor: 'transparent' },
                secondary: { quietHoverBackground: 'rgba(96, 125, 139, 0.04)', background: '#607d8b', color: '#ffffff', hoverBackground: '#56717d', hoverColor: '#ffffff', activeBackground: '#4d646f', activeColor: '#ffffff', quietColor: '#607d8b' },
                success: { quietHoverBackground: 'rgba(104, 159, 56, 0.04)', background: '#689f38', color: '#ffffff', hoverBackground: '#5e8f32', hoverColor: '#ffffff', activeBackground: '#537f2d', activeColor: '#ffffff', quietColor: '#689f38' },
                info: { quietHoverBackground: 'rgba(2, 136, 209, 0.04)', background: '#0288d1', color: '#ffffff', hoverBackground: '#027abc', hoverColor: '#ffffff', activeBackground: '#026da7', activeColor: '#ffffff', quietColor: '#0288d1' },
                warning: { quietHoverBackground: 'rgba(251, 192, 45, 0.04)', background: '#fbc02d', color: '#212529', hoverBackground: '#fab710', hoverColor: '#212529', activeBackground: '#e8a704', activeColor: '#212529', quietColor: '#fbc02d' },
                danger: { quietHoverBackground: 'rgba(211, 47, 47, 0.04)', background: '#d32f2f', color: '#ffffff', hoverBackground: '#c02929', hoverColor: '#ffffff', activeBackground: '#aa2424', activeColor: '#ffffff', quietColor: '#d32f2f' },
                help: { quietHoverBackground: 'rgba(156, 39, 176, 0.04)', background: '#9c27b0', color: '#ffffff', hoverBackground: '#8c239e', hoverColor: '#ffffff', activeBackground: '#7d1f8d', activeColor: '#ffffff', quietColor: '#9c27b0' },
                link: {
                    color: '#d29d00',
                    background: 'transparent',
                    borderColor: 'transparent',
                    hoverColor: '#d29d00',
                    hoverBackground: 'transparent',
                    hoverBorderColor: 'transparent',
                    activeColor: '#d29d00',
                    activeBackground: 'transparent',
                    activeBorderColor: 'transparent'
                }
            },
            selectButton: { button: { invalidBorderColor: '#f44336' } },
            toggleButton: { root: { invalidBorderColor: '#f44336' } },
            inputtext: {
                root: {
                    background: '#ffffff',
                    borderRadius: '3px',
                    color: '#495057',
                    hoverBorderColor: '#ffc107',
                    focusBorderColor: '#ffc107',
                    focusShadow: '0 0 0 0.2rem #ffe69c',
                    filledBackground: '#f8f9fa',
                    invalidBorderColor: '#f44336',
                    invalidFocusShadow: '0 0 0 0.2rem #ffe69c',
                    placeholderColor: '#6c757d'
                },
                small: { paddingX: '0.4375rem', paddingY: '0.4375rem', fontSize: '0.875rem' },
                large: { paddingX: '0.625rem', paddingY: '0.625rem', fontSize: '1.25rem' }
            },
            dropdown: {
                root: {
                    background: '#ffffff',
                    borderRadius: '3px',
                    hoverBorderColor: '#ffc107',
                    focusBorderColor: '#ffc107',
                    filledBackground: '#f8f9fa',
                    focusShadow: '0 0 0 0.2rem #ffe69c',
                    invalidBorderColor: '#f44336',
                    invalidFocusShadow: '0 0 0 0.2rem #ffe69c'
                },
                label: { placeholderColor: '#6c757d', clearPadding: '1.5rem' },
                trigger: { color: '#6c757d', width: '2.357rem' },
                panel: { color: '#495057', borderRadius: '3px', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', listPadding: '0.5rem 0' },
                header: { padding: '0.5rem 1rem', borderWidth: '0', filterPadding: '1.5rem', filterIconOffset: '0.5rem' },
                option: { color: '#495057', padding: '0.5rem 1rem', focusBackground: '#e9ecef', selectedBackground: '#fff3e0', selectedFocusBackground: 'rgba(255, 193, 7, 0.24)' },
                optionGroup: { padding: '0.75rem 1rem', color: '#495057', background: '#ffffff', fontWeight: '600' }
            },
            autocomplete: {
                panel: { background: '#ffffff', borderRadius: '3px', color: '#495057', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)' },
                option: { color: '#495057', background: 'transparent', borderRadius: '0', groupColor: '#495057', groupBackground: '#ffffff', selectedBackground: '#fff3e0', selectedColor: '#495057' },
                multipleContainer: {
                    gap: '0.5rem',
                    hoverBorderColor: '#ffc107',
                    focusBorderColor: '#ffc107',
                    focusShadow: '0 0 0 0.2rem #ffe69c',
                    invalidBorderColor: '#f44336',
                    invalidFocusShadow: '0 0 0 0.2rem #ffe69c',
                    joinedInvalidFocusShadow: '{autocomplete.multipleContainer.invalidFocusShadow}'
                },
                multipleInput: { color: '#495057' },
                token: { background: '#fff3e0', borderRadius: '3px', color: '#495057' },
                input: {
                    focusShadow: '0 0 0 0.2rem #ffe69c',
                    invalidBorderColor: '#f44336',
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
                    background: '#ffffff',
                    color: '#495057',
                    height: '20px',
                    width: '20px',
                    borderRadius: '3px',
                    checkedBackground: '#ffc107',
                    checkedBorderColor: '#ffc107',
                    checkedHoverBackground: '#d29d00',
                    checkedHoverBorderColor: '#d29d00',
                    focusBorderColor: '#ffc107',
                    invalidBorderColor: '#f44336',
                    invalidHoverBorderColor: 'color-mix(in srgb, {checkbox.root.invalidBorderColor} 92%, black)',
                    invalidCheckedHoverBackground: '{checkbox.root.invalidHoverBorderColor}'
                }
            },
            radiobutton: {
                root: {
                    background: '#ffffff',
                    color: '#495057',
                    borderRadius: '50%',
                    height: '20px',
                    width: '20px',
                    checkedBackground: '#ffc107',
                    checkedBorderColor: '#ffc107',
                    checkedHoverBackground: '#d29d00',
                    checkedHoverBorderColor: '#d29d00',
                    focusBorderColor: '#ffc107',
                    invalidBorderColor: '#f44336'
                },
                icon: { size: '12px' }
            },
            inputswitch: {
                root: {
                    height: '1.75rem',
                    width: '3rem',
                    background: '#ced4da',
                    borderRadius: '30px',
                    handleBackground: '#ffffff',
                    checkedBackground: '#ffc107',
                    checkedHandleBackground: '#ffffff',
                    checkedHoverBackground: '#ecb100',
                    invalidBorderColor: '#f44336'
                },
                handle: { size: '1.25rem', offset: '0.25rem', borderRadius: '50%', transitionDuration: '0.2s' }
            },
            dialog: {
                root: {
                    borderRadius: '3px',
                    shadow: '0px 11px 15px -7px rgba(0, 0, 0, 0.2), 0px 24px 38px 3px rgba(0, 0, 0, 0.14), 0px 9px 46px 8px rgba(0, 0, 0, 0.12)',
                    borderWidth: '0',
                    borderStyle: 'none',
                    borderColor: 'currentColor',
                    background: '#ffffff',
                    color: '#495057'
                },
                header: { background: '#ffffff', color: '#495057', padding: '1.5rem' },
                content: { background: '#ffffff', color: '#495057', padding: '0 1.5rem 2rem 1.5rem' },
                footer: { background: '#ffffff', color: '#495057', padding: '0 1.5rem 1.5rem 1.5rem' },
                title: { fontSize: '1.25rem', fontWeight: '600' },
                closeButton: { background: 'transparent', color: '#6c757d', borderRadius: '50%', size: '2rem', hoverBackground: '#e9ecef', hoverColor: '#495057' },
                mask: { background: 'rgba(0, 0, 0, 0.4)' }
            },
            sidebar: {
                root: { background: '#ffffff', shadow: '0px 11px 15px -7px rgba(0, 0, 0, 0.2), 0px 24px 38px 3px rgba(0, 0, 0, 0.14), 0px 9px 46px 8px rgba(0, 0, 0, 0.12)', color: '#495057', borderRadius: '0' },
                header: { padding: '1rem' },
                content: { padding: '0 1rem 1rem' }
            },
            overlaypanel: {
                root: { background: '#ffffff', borderRadius: '3px', shadow: '0px 11px 15px -7px rgba(0, 0, 0, 0.2), 0px 24px 38px 3px rgba(0, 0, 0, 0.14), 0px 9px 46px 8px rgba(0, 0, 0, 0.12)', color: '#495057' },
                content: { padding: '1rem' },
                closeButton: { background: '#ffc107', borderRadius: '50%', color: '#212529', size: '2rem', hoverBackground: '#ecb100', hoverColor: '#212529' },
                arrow: { color: '#ffffff' }
            },
            menu: {
                root: { background: '#ffffff', borderRadius: '3px', color: '#495057', padding: '0.25rem 0' },
                item: { color: '#495057', borderRadius: '0', activeColor: 'rgb(73, 80, 87)', activeBackground: 'rgb(233, 236, 239)' },
                separator: { margin: '0.25rem 0' },
                submenuHeader: { background: '#ffffff', color: '#495057', padding: '0.75rem 1rem', fontWeight: '600' },
                icon: { activeColor: 'rgb(108, 117, 125)' }
            },
            tieredmenu: {
                root: { background: '#ffffff', borderRadius: '3px', color: '#495057', padding: '0.25rem 0', width: '12.5rem' },
                item: { color: '#495057', borderRadius: '0', activeColor: '#495057' },
                submenu: { background: '#ffffff', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', padding: '0.25rem 0' },
                submenuIcon: { size: '0.875rem' },
                separator: { margin: '0.25rem 0' }
            },
            contextmenu: {
                root: { background: '#ffffff', borderRadius: '3px', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', color: '#495057', padding: '0.25rem 0' },
                item: { color: '#495057', borderRadius: '0', stockActiveColor: '{primary.color}', activeColor: 'initial', expandedColor: '{contextmenu.item.color}' },
                submenu: { background: '#ffffff', borderRadius: '3px', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', padding: '0.25rem 0' },
                submenuIcon: { size: '0.875rem' },
                separator: { margin: '0.25rem 0' }
            },
            megamenu: {
                root: { background: '#f8f9fa', borderRadius: '3px', color: '#495057', padding: '0.5rem' },
                item: {
                    color: '#495057',
                    borderRadius: '0',
                    rootPressedColor: 'rgb(73, 80, 87)',
                    rootPressedBackground: 'rgb(233, 236, 239)',
                    activeColor: 'rgb(73, 80, 87)',
                    activeBackground: 'rgb(233, 236, 239)',
                    leafPressedColor: 'rgb(73, 80, 87)',
                    leafPressedBackground: 'rgb(233, 236, 239)'
                },
                button: { color: '#6c757d', borderRadius: '50%', size: '2rem' },
                panel: { background: '#ffffff', color: '#495057', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)' }
            },
            listbox: {
                root: { background: '#ffffff', borderRadius: '3px', color: '#495057', invalidBorderColor: '#f44336' },
                option: { hoverBackground: '#e9ecef', hoverColor: '#495057' },
                list: { padding: '0.5rem 0' },
                header: { background: '#f8f9fa', color: '#495057', padding: '0.5rem 1rem' }
            },
            multiselect: {
                panel: { background: '#ffffff', borderRadius: '3px', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', color: '#495057' },
                root: { background: '#ffffff', borderRadius: '3px', filledBackground: '#f8f9fa', invalidBorderColor: '#f44336', focusShadow: '0 0 0 0.2rem #ffe69c', focusRing: { width: '0px', offset: '0px' } },
                label: { placeholderColor: '#6c757d' },
                trigger: { color: '#6c757d', width: '2.357rem' },
                list: { padding: '0.5rem 0' },
                header: { background: '#f8f9fa', color: '#495057', padding: '0.5rem 1rem' }
            },
            calendar: {
                panel: { background: '#ffffff', borderRadius: '3px', color: '#495057', padding: '0.5rem' },
                header: { background: '#ffffff', color: '#495057', padding: '0.5rem', fontWeight: '600' },
                navigationButton: {
                    color: '#6c757d',
                    size: '2rem',
                    borderRadius: '50%',
                    hoverColor: '#495057',
                    hoverBackground: '#e9ecef',
                    overlayActiveColor: '{calendar.navigationButton.hoverColor}',
                    overlayActiveBackground: '{calendar.navigationButton.hoverBackground}'
                },
                grid: { headerPadding: '0.5rem', cellPadding: '0.5rem', compactHeaderPadding: '0', compactCellPadding: '0' },
                day: { size: '2.5rem', borderRadius: '50%', selectedBackground: '#fff3e0', selectedColor: '#495057', hoverBackground: '#e9ecef', hoverColor: '{calendar.day.color}', todayHoverColor: '#495057' },
                timePicker: { padding: '0.5rem' },
                buttonbar: { padding: '1rem 0' },
                input: {
                    focusShadow: '0 0 0 0.2rem #ffe69c',
                    focusBorderColor: '#ffc107',
                    invalidBorderColor: '#f44336',
                    invalidOpenFocusShadow: '0 0 0 0.2rem #ffe69c',
                    invalidOpenFocusBorderColor: '#ffc107',
                    joinedFrameWidth: '0px',
                    joinedFrameFocusShadow: 'none',
                    joinedFrameInvalidFocusShadow: 'none',
                    joinedBorderWidth: '1px',
                    joinedFocusShadow: '{calendar.input.focusShadow}',
                    joinedOpenFocusShadow: '{calendar.input.openFocusShadow}',
                    joinedInvalidOpenFocusShadow: '{calendar.input.openFocusShadow}',
                    joinedInvalidFocusBorderColor: '#ffc107',
                    joinedInvalidFocusShadow: '{calendar.input.invalidOpenFocusShadow}'
                },
                dropdown: { joinedBorderWidth: '1px' }
            },
            card: {
                root: { background: '#ffffff', color: '#495057', borderRadius: '3px', shadow: '0 2px 1px -1px rgba(0, 0, 0, 0.2), 0 1px 1px 0 rgba(0, 0, 0, 0.14), 0 1px 3px 0 rgba(0, 0, 0, 0.12)', borderWidth: '0px' },
                body: { padding: '1rem' },
                title: { fontSize: '1.5rem', fontWeight: '700', marginBottom: '0.5rem' },
                subtitle: { fontSize: '1em', fontWeight: '400', marginBottom: '0.5rem' },
                content: { paddingY: '1rem' },
                footer: { paddingTop: '1rem' }
            },
            panel: { root: { color: '#495057' } },
            paginator: { root: { background: '#ffffff', color: '#6c757d', borderRadius: '3px' }, current: { color: '#6c757d' } },
            datatable: {
                columnHeader: { background: '#f8f9fa', color: '#495057', fontWeight: '600' },
                cell: { borderWidth: '0 0 1px 0', selectedBackground: '#fff3e0', selectedColor: '#495057' },
                header: { background: '#f8f9fa', color: '#495057', fontWeight: '600' },
                footer: { background: '#f8f9fa', color: '#495057', fontWeight: '600' },
                row: { background: '#ffffff', color: '#495057', selectedBackground: '#fff3e0', selectedColor: '#495057' },
                sortIcon: { selectedColor: '#ffc107' },
                loading: { iconSize: '2rem' },
                columnResize: { color: '#ffc107' },
                filterPanel: { background: '#ffffff', color: '#495057', borderRadius: '3px', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)' },
                dragSelection: { background: 'rgba(255, 193, 7, 0.16)' }
            },
            chips: {
                multipleContainer: { focusBorderColor: '#ffc107', focusShadow: '0 0 0 0.2rem #ffe69c', invalidBorderColor: '#f44336', invalidFocusShadow: '0 0 0 0.2rem #ffe69c', minHeight: 'calc(33rem / 14 + 2px)' },
                input: { color: '#495057', placeholderColor: '#6c757d' },
                token: { background: '#dee2e6', borderRadius: '16px', color: '#495057' }
            },
            inputotp: { root: { gap: '0.5rem' }, input: { focusShadow: '0 0 0 0.2rem #ffe69c', invalidBorderColor: '#f44336', invalidFocusShadow: '0 0 0 0.2rem #ffe69c' } },
            password: {
                panel: { background: '#ffffff', borderRadius: '3px', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', color: '#495057', padding: '1rem' },
                meter: { background: '#dee2e6', marginBottom: '0.5rem', weakBackground: '#d32f2f' },
                input: { focusShadow: '0 0 0 0.2rem #ffe69c', invalidBorderColor: '#f44336', invalidFocusShadow: '0 0 0 0.2rem #ffe69c' },
                info: { weakColor: 'currentColor', mediumColor: 'currentColor', strongColor: 'currentColor' }
            },
            mention: {
                panel: { background: '#ffffff', borderRadius: '3px', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', color: '#495057' },
                option: { background: 'transparent', borderRadius: '0', color: '#495057', selectedBackground: '#fff3e0', selectedColor: '#495057' },
                input: { focusShadow: '0 0 0 0.2rem #ffe69c', invalidFocusShadow: '0 0 0 0.2rem #ffe69c' },
                root: { invalidBorderColor: '#f44336' }
            },
            treeselect: {
                root: { background: '#ffffff', borderRadius: '3px', filledBackground: '#f8f9fa', filledFocusBackground: '#ffffff', invalidBorderColor: '#f44336', focusShadow: '0 0 0 0.2rem #ffe69c', focusRing: { width: '0px', offset: '0px' } },
                label: { placeholderColor: '#6c757d', clearance: '1rem' },
                trigger: { color: '#6c757d', width: '2.357rem' },
                panel: { background: '#ffffff', borderRadius: '3px', color: '#495057', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)' },
                header: { background: '#f8f9fa', color: '#495057', padding: '0.5rem 1rem' }
            },
            cascadeselect: {
                root: { background: '#ffffff', borderRadius: '3px', filledBackground: '#f8f9fa', focusShadow: '0 0 0 0.2rem #ffe69c', focusRing: { width: '0px', offset: '0px' }, invalidBorderColor: '#f44336' },
                label: { placeholderColor: '#6c757d' },
                trigger: { color: '#6c757d', width: '2.357rem' },
                panel: { borderWidth: '0px' }
            },
            slider: {
                root: { background: '#dee2e6', borderRadius: '3px', size: '0.286rem' },
                range: { background: '#ffc107' },
                handle: { background: '#ffffff', borderRadius: '50%', width: '1.143rem', height: '1.143rem', hoverBackground: '#ffc107', hoverBorderColor: '#ffc107' }
            },
            rating: { root: { gap: '0.5rem' }, item: { borderRadius: '50%' }, icon: { activeColor: '#ffc107', hoverColor: '#ffc107' } },
            tooltip: {
                root: { background: '#495057', borderRadius: '3px', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', color: '#ffffff' },
                text: { padding: '0.5rem 0.5rem' },
                arrow: { color: '#495057' }
            },
            confirmpopup: {
                root: { background: '#ffffff', borderRadius: '3px', shadow: '0px 11px 15px -7px rgba(0, 0, 0, 0.2), 0px 24px 38px 3px rgba(0, 0, 0, 0.14), 0px 9px 46px 8px rgba(0, 0, 0, 0.12)', color: '#495057' },
                content: { padding: '1rem' },
                footer: { padding: '0 1rem 1rem 1rem' },
                icon: { size: '1.5rem' },
                arrow: { color: '#ffffff' }
            },
            slidemenu: { root: { background: '#ffffff', borderRadius: '3px', color: '#495057', padding: '0.25rem 0' }, backward: { color: '#495057', padding: '0.75rem 1rem' }, item: { activeColor: '{slidemenu.item.color}' } },
            divider: { root: { horizontalMargin: '1rem 0', verticalMargin: '0 1rem' } },
            fieldset: { root: { background: '#ffffff', borderRadius: '3px', color: '#495057' } },
            splitter: { root: { background: '#ffffff', borderRadius: '3px', color: '#495057' } },
            tabview: { nav: { background: '#ffffff' } },
            toolbar: { root: { background: '#f8f9fa', borderRadius: '3px', gap: '0.5rem', padding: '1rem' } },
            treetable: {
                header: { background: '#f8f9fa', color: '#495057', fontWeight: '600' },
                footer: { background: '#f8f9fa', color: '#495057', fontWeight: '600' },
                columnHeader: { background: '#f8f9fa', color: '#495057', fontWeight: '600' },
                row: { background: '#ffffff', color: '#495057', selectedBackground: '#fff3e0', selectedColor: '#495057' },
                cell: { borderWidth: '0 0 1px 0' },
                sortIcon: { selectedColor: '#ffc107' },
                loading: { iconSize: '2rem' },
                columnResize: { color: '#ffc107' }
            },
            dataview: {
                header: { background: '#f8f9fa', color: '#495057', fontWeight: '600' },
                footer: { background: '#f8f9fa', color: '#495057', fontWeight: '600' },
                content: { background: '#ffffff', color: '#495057' },
                loading: { iconSize: '2rem' }
            },
            datascroller: { header: { background: '#f8f9fa', color: '#495057', fontWeight: '600' }, footer: { background: '#f8f9fa', color: '#495057', fontWeight: '600' }, content: { background: '#ffffff', color: '#495057' } },
            tree: { root: { background: '#ffffff', color: '#495057', borderRadius: '3px', padding: '1rem' }, loading: { iconSize: '2rem' }, node: { dragoverColor: '#495057', dragoverBackground: '#e9ecef' } },
            orderlist: {
                header: { background: '#f8f9fa', color: '#495057', fontWeight: '600', borderRadius: '3px' },
                list: { background: '#ffffff', color: '#495057', padding: '0.5rem 0' },
                filterContainer: { background: '#ffffff', padding: '1rem' }
            },
            picklist: {
                header: { background: '#f8f9fa', color: '#495057', fontWeight: '600', borderRadius: '3px' },
                list: { background: '#ffffff', color: '#495057', padding: '0.5rem 0' },
                filterContainer: { background: '#ffffff', padding: '1rem' }
            },
            breadcrumb: { root: { background: '#ffffff', borderRadius: '3px', padding: '1rem' }, item: { activeColor: '#495057' } },
            dock: { container: { background: 'rgba(255, 255, 255, 0.1)', borderRadius: '0.5rem', padding: '0.5rem 0.5rem' }, item: { activeColor: '{dock.icon.hoverColor}' } },
            menubar: {
                root: { background: '#f8f9fa', color: '#495057', borderRadius: '3px', padding: '0.5rem' },
                item: { color: '#495057', borderRadius: '0', activeColor: '{menubar.item.color}' },
                submenu: { background: '#ffffff', padding: '0.25rem 0', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)' }
            },
            panelmenu: { content: { background: '#ffffff', color: '#495057', padding: '0.25rem 0' }, header: { activeColor: '#495057', activeBackground: '#f8f9fa' }, item: { activeColor: '#495057' } },
            steps: { connector: { offset: '50%' } },
            badge: {
                root: { background: '#ffc107', color: '#212529', fontSize: '0.75rem', fontWeight: '700', size: '1.5rem' },
                large: { fontSize: '1.125rem', size: '2.25rem' },
                xlarge: { fontSize: '1.5rem', size: '3rem' },
                success: { background: '#689f38', color: '#292929' },
                info: { background: '#0288d1', color: '#171717' },
                warning: { background: '#fbc02d', color: '#212529' },
                danger: { background: '#d32f2f', color: '#ffffff' },
                secondary: { background: '#607d8b', color: '#080808' }
            },
            chip: { root: { background: '#dee2e6', color: '#495057', borderRadius: '16px' }, label: { lineHeight: '1.5' }, image: { size: '2rem' }, removeIcon: { borderRadius: '3px', focusRing: { offset: '0' } } },
            message: {
                root: { borderRadius: '3px', padding: '0.5rem 0.5rem', borderWidth: '0px' },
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
                message: { borderRadius: '3px', margin: '0 0 1rem 0', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)' },
                success: { background: '#c8e6c9', color: '#224a23' },
                info: { background: '#b3e5fc', color: '#044868' },
                warn: { background: '#ffecb3', color: '#6d5100' },
                error: { background: '#ffcdd2', color: '#73000c' }
            },
            progressbar: { root: { background: '#dee2e6', borderRadius: '3px', height: '1.5rem' }, value: { background: '#ffc107' }, label: { color: '#212529' } },
            skeleton: { root: { background: '#e9ecef', borderRadius: '3px' }, wave: { background: 'linear-gradient(90deg, rgba(255, 255, 255, 0), rgba(255, 255, 255, 0.4), rgba(255, 255, 255, 0))' } },
            tag: {
                root: { background: '#ffc107', color: '#212529', borderRadius: '3px', fontSize: '0.75rem', fontWeight: '700', padding: '0.25rem 0.4rem' },
                icon: { size: '0.75rem' },
                success: { background: '#689f38', color: '#ffffff' },
                info: { background: '#0288d1', color: '#ffffff' },
                warning: { background: '#fbc02d', color: '#212529' },
                danger: { background: '#d32f2f', color: '#ffffff' }
            },
            avatar: { root: { background: '#dee2e6', borderRadius: '3px' }, large: { width: '3rem', height: '3rem', fontSize: '1.5rem', iconSize: '1.5rem' }, xlarge: { width: '4rem', height: '4rem', fontSize: '2rem', iconSize: '2rem' } },
            carousel: { indicators: { padding: '1rem' }, navigator: { hoverColor: '#495057', hoverBackground: '#e9ecef', activeColor: '#495057', activeBackground: '#e9ecef' } },
            galleria: {
                closeButton: { background: 'transparent', color: '#f8f9fa', borderRadius: '50%', size: '4rem' },
                caption: { background: 'rgba(0, 0, 0, 0.5)', color: '#f8f9fa', padding: '1rem' },
                thumbnailContainer: { background: 'rgba(0, 0, 0, 0.9)', padding: '1rem 0.25rem' },
                indicators: { padding: '1rem', onItemBackground: 'rgba(0, 0, 0, 0.5)' },
                mask: { background: 'rgba(0, 0, 0, 0.9)' }
            },
            timeline: {
                marker: { background: '#ffffff', borderRadius: '50%', size: '1rem' },
                connector: { color: '#dee2e6', size: '2px' },
                content: { horizontalPadding: '1rem 0' },
                opposite: { horizontalPadding: '1rem 0', color: '{timeline.root.color}' }
            },
            inplace: { display: { borderRadius: '3px', padding: '0.5rem 0.5rem', hoverBackground: '#e9ecef', hoverColor: '#495057' } },
            terminal: { root: { background: '#ffffff', color: '#495057', padding: '1rem' }, prompt: { color: '{terminal.root.color}' } },
            metergroup: { meterContainer: { background: '#dee2e6', borderRadius: '3px', size: '0.5rem' }, meter: { background: '#ffc107' }, root: { gap: '1rem' } },
            organizationchart: {
                node: { background: '#ffffff', color: '#495057', padding: '1rem', selectedBackground: '#fff3e0', selectedColor: '#495057' },
                connector: { color: '#dee2e6' },
                toggler: { background: 'inherit', color: 'inherit', borderRadius: '50%' }
            },
            scrolltop: {
                root: { background: 'rgba(0, 0, 0, 0.7)', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', hoverBackground: 'rgba(0, 0, 0, 0.8)', activeBackground: 'rgba(0, 0, 0, 0.7)' },
                icon: { color: '#f8f9fa', size: '1.5rem' }
            },
            speeddial: { mask: { background: 'rgba(0, 0, 0, 0.4)', borderRadius: '3px' } },
            stepper: {
                nav: { padding: '0' },
                header: { padding: '0.5rem' },
                action: { background: '#ffffff', borderRadius: '3px' },
                number: { activeBackground: '#fff3e0', activeColor: '#495057', completedColor: 'rgb(73, 80, 87)' },
                title: { activeColor: '#495057', completedColor: 'rgb(108, 117, 125)', hoverColor: 'rgb(103, 111, 119)' },
                separator: { color: '#dee2e6', size: '2px', horizontalMargin: '1rem', completedColor: '#ffc107', verticalMargin: 'calc(1.75rem + 2px)' },
                panels: { background: '#ffffff', color: '#495057', padding: '1rem' },
                content: { background: '#ffffff', color: '#495057' }
            },
            floatlabel: { label: { color: '#6c757d', offsetX: '0.5rem', transitionDuration: '0.2s', invalidColor: '#f44336', activeColor: '{floatlabel.label.color}', activeFontSize: '12px' } },
            iconfield: { root: { iconOffset: '0.5rem', inputPadding: '2rem' } },
            colorpicker: { panel: { background: '#323232' }, handle: { borderColor: '#ffffff' }, alpha: { color: '#fff' } },
            fileupload: { buttonbar: { background: '#f8f9fa', color: '#495057', padding: '1rem', gap: '0.5rem' }, content: { background: '#ffffff', color: '#495057', padding: '2rem 1rem' } },
            inputmask: { root: { focusShadow: '0 0 0 0.2rem #ffe69c', invalidBorderColor: '#f44336', invalidFocusShadow: '0 0 0 0.2rem #ffe69c', placeholderColor: '#6c757d', filledFocusBackground: '#ffffff' } },
            inputtextarea: { root: { focusShadow: '0 0 0 0.2rem #ffe69c', invalidBorderColor: '#f44336', invalidFocusShadow: '0 0 0 0.2rem #ffe69c' } },
            inputnumber: { input: { focusShadow: '0 0 0 0.2rem #ffe69c', invalidBorderColor: '#f44336', invalidFocusShadow: '0 0 0 0.2rem #ffe69c', filledFocusBackground: '#ffffff', placeholderColor: '#6c757d' } },
            inputgroup: { addon: { minWidth: '2.357rem', paddingX: '0.5rem', paddingY: '0.5rem' } },
            multistatecheckbox: { root: { invalidBorderColor: '#f44336' } },
            tristatecheckbox: { root: { invalidBorderColor: '#f44336' } },
            mobilenav: { mask: { unstyledBackground: 'rgba(0, 0, 0, 0.4)' } },
            tabmenu: {
                item: { hoverColor: 'rgb(108, 117, 125)', hoverBackground: 'rgb(255, 255, 255)', focusColor: 'rgb(108, 117, 125)', focusBackground: 'rgb(255, 255, 255)', pressedColor: 'rgb(108, 117, 125)', pressedBackground: 'rgb(255, 255, 255)' }
            },
            accordion: { header: { focusShadow: 'inset 0 0 0 2px {accordion.header.color}' } }
        },
        semantic: {
            colorSchemeValue: 'light',
            typography: { fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol"', fontSize: '1rem', componentFontSize: '1rem' },
            spacing: { inline: '0.5rem', content: '1rem' },
            disabledOpacity: '0.6',
            primary: {
                50: '#fff8f2',
                100: '#fde0c2',
                200: '#fbc791',
                300: '#f9ae61',
                400: '#f79530',
                500: '#f57c00',
                600: '#d06900',
                700: '#ac5700',
                800: '#874400',
                900: '#623200',
                950: '#623200',
                color: '#ffc107',
                contrastColor: '#212529',
                hoverColor: '#ecb100',
                activeColor: '#d29d00'
            },
            buttonPalette: { primary: '#212529', primaryActive: '#212529', primaryQuiet: '#ffc107' },
            text: { color: '#495057', mutedColor: '#6c757d' },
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
                ground: '#f8f9fa',
                section: '#ffffff',
                card: '#ffffff',
                overlay: '#ffffff',
                border: '#dee2e6'
            },
            overlay: { background: '#ffffff', color: '#495057', borderColor: '#dee2e6' },
            selectionSurface: { subtle: '#f8f9fa', filled: '#e9ecef', hover: '#e9ecef', active: '#dee2e6', selectedText: '#495057', selectedBackground: '#fff3e0' },
            focusRing: { width: '0.2rem', color: '#ffe69c', shadow: '0 0 0 0.2rem #ffe69c' },
            formField: {
                paddingX: '0.5rem',
                paddingY: '0.5rem',
                borderWidth: '1px',
                borderStyle: 'solid',
                borderColor: '#ced4da',
                color: '#495057',
                background: '#ffffff',
                borderRadius: '3px',
                hoverBorderColor: '#ffc107',
                focusBorderColor: '#ffc107',
                filledBackground: '#f8f9fa'
            }
        },
        primitive: { borderRadius: { sm: '3px', md: '3px', lg: '3px', xl: '3px' } },
        extend: {
            legacyFlex: {
                gray: { 50: '#fafafa', 100: '#f5f5f5', 200: '#eeeeee', 300: '#e0e0e0', 400: '#bdbdbd', 500: '#9e9e9e', 600: '#757575', 700: '#616161', 800: '#424242', 900: '#212121' },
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
                surfaceHover: '#e9ecef'
            }
        }
    }
};

export default legacyPresetOverrides;
