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
                    roundedRadius: '2rem',
                    raisedShadow: '0 4px 4px 0px rgba(0, 0, 0, 0.2), 0 12px 10px 0 rgba(0, 0, 0, 0.06)',
                    paddingX: '1rem',
                    paddingY: '0.5rem',
                    background: '{primary.color}',
                    borderWidth: '2px',
                    borderStyle: 'solid',
                    borderColor: '#5e81ac',
                    color: '{primary.contrastColor}',
                    hoverBackground: '{primary.hoverColor}',
                    hoverColor: '#ffffff',
                    activeBackground: '{primary.activeColor}',
                    activeColor: '#ffffff',
                    gap: '0px',
                    iconOnlyWidth: '2.357rem',
                    iconOnlyPadding: '0.5rem 0',
                    focusShadow: '0 0 0 0.2rem #c0d0e0',
                    focusOutline: '0 none'
                },
                small: { fontSize: '0.875rem', paddingX: '0.875rem', paddingY: '0.4375rem' },
                large: { fontSize: '1.25rem', paddingX: '1.25rem', paddingY: '0.625rem' },
                outlined: { background: 'transparent' },
                quiet: { color: '#5e81ac', hoverBackground: 'rgba(94, 129, 172, 0.12)', hoverBorderColor: 'transparent' },
                text: { background: 'transparent', borderColor: 'transparent' },
                secondary: { quietHoverBackground: 'rgba(76, 86, 106, 0.12)', background: '#4c566a', color: '#ffffff', hoverBackground: '#707888', hoverColor: '#ffffff', activeBackground: '#2e3440', activeColor: '#ffffff', quietColor: '#4c566a' },
                success: { quietHoverBackground: 'rgba(127, 163, 102, 0.12)', background: '#7fa366', color: '#ffffff', hoverBackground: '#a3be8c', hoverColor: '#ffffff', activeBackground: '#658450', activeColor: '#ffffff', quietColor: '#7fa366' },
                info: { quietHoverBackground: 'rgba(99, 155, 178, 0.12)', background: '#639bb2', color: '#ffffff', hoverBackground: '#88c0d0', hoverColor: '#ffffff', activeBackground: '#497e94', activeColor: '#ffffff', quietColor: '#639bb2' },
                warning: { quietHoverBackground: 'rgba(208, 135, 112, 0.12)', background: '#d08770', color: '#ffffff', hoverBackground: '#e2ac94', hoverColor: '#ffffff', activeBackground: '#c05f40', activeColor: '#ffffff', quietColor: '#d08770' },
                danger: { quietHoverBackground: 'rgba(191, 97, 106, 0.12)', background: '#bf616a', color: '#ffffff', hoverBackground: '#d88889', hoverColor: '#ffffff', activeBackground: '#a4424c', activeColor: '#ffffff', quietColor: '#bf616a' },
                help: { quietHoverBackground: 'rgba(154, 103, 150, 0.12)', background: '#9a6796', color: '#ffffff', hoverBackground: '#b48ead', hoverColor: '#ffffff', activeBackground: '#7c5278', activeColor: '#ffffff', quietColor: '#9a6796' }
            },
            selectButton: { button: { invalidBorderColor: '#bf616a' } },
            toggleButton: { root: { invalidBorderColor: '#bf616a' } },
            inputtext: {
                root: {
                    background: '#ffffff',
                    borderRadius: '4px',
                    color: '#4c566a',
                    hoverBorderColor: '#81a1c1',
                    focusBorderColor: '#81a1c1',
                    focusShadow: '0 0 0 0.2rem #c0d0e0',
                    filledBackground: '#eceff4',
                    invalidBorderColor: '#bf616a',
                    invalidFocusShadow: '0 0 0 0.2rem #c0d0e0',
                    filledFocusBackground: '#ffffff'
                },
                small: { paddingX: '0.4375rem', paddingY: '0.4375rem', fontSize: '0.875rem' },
                large: { paddingX: '0.625rem', paddingY: '0.625rem', fontSize: '1.25rem' }
            },
            dropdown: {
                root: {
                    background: '#ffffff',
                    borderRadius: '4px',
                    hoverBorderColor: '#81a1c1',
                    focusBorderColor: '#81a1c1',
                    filledBackground: '#eceff4',
                    focusShadow: '0 0 0 0.2rem #c0d0e0',
                    invalidBorderColor: '#bf616a',
                    invalidFocusShadow: '0 0 0 0.2rem #c0d0e0'
                },
                label: { placeholderColor: '#4c566a', clearPadding: '1.5rem' },
                trigger: { color: '#81a1c1', width: '2.357rem' },
                panel: { color: '#4c566a', borderRadius: '4px', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', listPadding: '0.5rem 0' },
                header: { padding: '0.5rem 1rem', borderWidth: '0', filterPadding: '1.5rem', filterIconOffset: '0.5rem' },
                option: { color: '#4c566a', padding: '0.5rem 1rem', focusBackground: 'transparent', selectedBackground: '#d8dee9', selectedFocusBackground: '#bec8da', selectedFocusColor: '#2e3440' },
                optionGroup: { padding: '0.75rem 1rem', color: '#4c566a', background: '#ffffff', fontWeight: '600' }
            },
            autocomplete: {
                panel: { background: '#ffffff', borderRadius: '4px', color: '#4c566a', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)' },
                option: { color: '#4c566a', background: 'transparent', borderRadius: '0', groupColor: '#4c566a', groupBackground: '#ffffff', selectedBackground: '#d8dee9', selectedColor: '#2e3440' },
                multipleContainer: {
                    gap: '0.5rem',
                    hoverBorderColor: '#81a1c1',
                    focusBorderColor: '#81a1c1',
                    focusShadow: '0 0 0 0.2rem #c0d0e0',
                    invalidBorderColor: '#bf616a',
                    invalidFocusShadow: '0 0 0 0.2rem #c0d0e0',
                    joinedInvalidFocusShadow: '{autocomplete.multipleContainer.invalidFocusShadow}'
                },
                multipleInput: { color: '#4c566a' },
                token: { background: '#d8dee9', borderRadius: '4px', color: '#2e3440' },
                input: {
                    focusShadow: '0 0 0 0.2rem #c0d0e0',
                    invalidBorderColor: '#bf616a',
                    invalidFocusShadow: '{autocomplete.input.focusShadow}',
                    joinedBorderWidth: '{autocomplete.input.borderWidth}',
                    joinedFocusShadow: '{autocomplete.input.focusShadow}',
                    joinedInvalidFocusShadow: '{autocomplete.input.invalidFocusShadow}'
                },
                root: { joinedBorderWidth: '0px', joinedFocusShadow: 'none' },
                dropdown: { joinedBorderWidth: '2px', hoverBorderColor: '#51749e', activeBorderColor: '#48678c' }
            },
            checkbox: {
                root: {
                    background: '#ffffff',
                    color: '#4c566a',
                    height: '20px',
                    width: '20px',
                    borderRadius: '4px',
                    checkedBackground: '#5e81ac',
                    checkedBorderColor: '#5e81ac',
                    checkedHoverBackground: '#81a1c1',
                    checkedHoverBorderColor: '#48678c',
                    focusBorderColor: '#81a1c1',
                    invalidBorderColor: '#bf616a',
                    invalidHoverBorderColor: 'color-mix(in srgb, {checkbox.root.invalidBorderColor} 92%, black)',
                    invalidCheckedHoverBackground: '{checkbox.root.invalidHoverBorderColor}'
                }
            },
            radiobutton: {
                root: {
                    background: '#ffffff',
                    color: '#4c566a',
                    borderRadius: '50%',
                    height: '20px',
                    width: '20px',
                    checkedBackground: '#5e81ac',
                    checkedBorderColor: '#5e81ac',
                    checkedHoverBackground: '#81a1c1',
                    checkedHoverBorderColor: '#5e81ac',
                    focusBorderColor: '#81a1c1',
                    invalidBorderColor: '#bf616a'
                },
                icon: { size: '10px' }
            },
            inputswitch: {
                root: {
                    height: '1.75rem',
                    width: '3rem',
                    background: '#d8dee9',
                    borderRadius: '30px',
                    handleBackground: '#5e81ac',
                    checkedBackground: '#5e81ac',
                    checkedHandleBackground: '#ffffff',
                    checkedHoverBackground: '#81a1c1',
                    invalidBorderColor: '#bf616a',
                    hoverBackground: '#eceff4'
                },
                handle: { size: '1.25rem', offset: '0.25rem', borderRadius: '50%', transitionDuration: '0.2s' }
            },
            dialog: {
                root: {
                    borderRadius: '4px',
                    shadow: '0px 11px 15px -7px rgba(0, 0, 0, 0.2), 0px 24px 38px 3px rgba(0, 0, 0, 0.14), 0px 9px 46px 8px rgba(0, 0, 0, 0.12)',
                    borderWidth: '0',
                    borderStyle: 'none',
                    borderColor: 'currentColor',
                    background: '#ffffff',
                    color: '#4c566a'
                },
                header: { background: '#ffffff', color: '#4c566a', padding: '1.5rem' },
                content: { background: '#ffffff', color: '#4c566a', padding: '0 1.5rem 2rem 1.5rem' },
                footer: { background: '#ffffff', color: '#4c566a', padding: '0 1.5rem 1.5rem 1.5rem' },
                title: { fontSize: '1.25rem', fontWeight: '600' },
                closeButton: { background: 'transparent', color: '#81a1c1', borderRadius: '50%', size: '2rem', hoverBackground: '#ffffff', hoverColor: '#4c566a' },
                mask: { background: 'rgba(112, 120, 136, 0.5)' }
            },
            sidebar: {
                root: { background: '#ffffff', shadow: '0px 11px 15px -7px rgba(0, 0, 0, 0.2), 0px 24px 38px 3px rgba(0, 0, 0, 0.14), 0px 9px 46px 8px rgba(0, 0, 0, 0.12)', color: '#4c566a', borderRadius: '0' },
                header: { padding: '1rem' },
                content: { padding: '0 1rem 1rem' },
                mask: { background: 'rgba(112, 120, 136, 0.5)' }
            },
            overlaypanel: {
                root: { background: '#ffffff', borderRadius: '4px', shadow: '0px 11px 15px -7px rgba(0, 0, 0, 0.2), 0px 24px 38px 3px rgba(0, 0, 0, 0.14), 0px 9px 46px 8px rgba(0, 0, 0, 0.12)', color: '#4c566a' },
                content: { padding: '1rem' },
                closeButton: { background: '#5e81ac', borderRadius: '50%', color: '#ffffff', size: '2rem', hoverBackground: '#81a1c1', hoverColor: '#ffffff' },
                arrow: { color: '#ffffff' }
            },
            menu: {
                root: { background: '#ffffff', borderRadius: '4px', color: '#4c566a', padding: '0.25rem 0' },
                item: { color: '#4c566a', borderRadius: '0', activeColor: 'rgb(76, 86, 106)', activeBackground: 'rgb(255, 255, 255)' },
                separator: { margin: '0.25rem 0' },
                submenuHeader: { background: '#ffffff', color: '#4c566a', padding: '0.75rem 1rem', fontWeight: '600' }
            },
            tieredmenu: {
                root: { background: '#ffffff', borderRadius: '4px', color: '#4c566a', padding: '0.25rem 0', width: '12.5rem' },
                item: { color: '#4c566a', borderRadius: '0', activeColor: '#4c566a' },
                submenu: { background: '#ffffff', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', padding: '0.25rem 0' },
                submenuIcon: { size: '0.875rem' },
                separator: { margin: '0.25rem 0' }
            },
            contextmenu: {
                root: { background: '#ffffff', borderRadius: '4px', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', color: '#4c566a', padding: '0.25rem 0' },
                item: { color: '#4c566a', borderRadius: '0', stockActiveColor: '{primary.color}', activeColor: 'initial', expandedColor: '{contextmenu.item.color}' },
                submenu: { background: '#ffffff', borderRadius: '4px', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', padding: '0.25rem 0' },
                submenuIcon: { size: '0.875rem' },
                separator: { margin: '0.25rem 0' }
            },
            megamenu: {
                root: { background: '#eceff4', borderRadius: '4px', color: '#4c566a', padding: '0.5rem' },
                item: {
                    color: '#4c566a',
                    borderRadius: '0',
                    rootPressedColor: 'rgb(76, 86, 106)',
                    rootPressedBackground: 'rgb(255, 255, 255)',
                    activeColor: 'rgb(76, 86, 106)',
                    activeBackground: 'rgb(255, 255, 255)',
                    leafPressedColor: 'rgb(76, 86, 106)',
                    leafPressedBackground: 'rgb(255, 255, 255)'
                },
                button: { color: '#81a1c1', borderRadius: '50%', size: '2rem' },
                panel: { background: '#ffffff', color: '#4c566a', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)' }
            },
            listbox: {
                root: { background: '#ffffff', borderRadius: '4px', color: '#4c566a', invalidBorderColor: '#bf616a' },
                option: { hoverBackground: 'transparent', hoverColor: '#4c566a' },
                list: { padding: '0.5rem 0' },
                header: { background: '#eceff4', color: '#4c566a', padding: '0.5rem 1rem' },
                emptyMessage: { color: '#4c566a' }
            },
            multiselect: {
                panel: { background: '#ffffff', borderRadius: '4px', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', color: '#4c566a' },
                root: { background: '#ffffff', borderRadius: '4px', filledBackground: '#eceff4', invalidBorderColor: '#bf616a', focusShadow: '0 0 0 0.2rem #c0d0e0', focusRing: { width: '0px', offset: '0px' } },
                label: { placeholderColor: '#4c566a' },
                trigger: { color: '#81a1c1', width: '2.357rem' },
                list: { padding: '0.5rem 0' },
                header: { background: '#eceff4', color: '#4c566a', padding: '0.5rem 1rem' },
                emptyMessage: { color: '#4c566a' }
            },
            calendar: {
                panel: { background: '#ffffff', borderRadius: '4px', color: '#4c566a', padding: '0.5rem' },
                header: { background: '#ffffff', color: '#4c566a', padding: '0.5rem', fontWeight: '600' },
                navigationButton: {
                    color: '#81a1c1',
                    size: '2rem',
                    borderRadius: '50%',
                    hoverColor: '#4c566a',
                    hoverBackground: '#ffffff',
                    overlayActiveColor: '{calendar.navigationButton.hoverColor}',
                    overlayActiveBackground: '{calendar.navigationButton.hoverBackground}',
                    overlayBorderWidth: '2px',
                    overlayHoverBorderColor: '#5e81ac'
                },
                grid: { headerPadding: '0.5rem', cellPadding: '0.5rem', compactHeaderPadding: '0', compactCellPadding: '0' },
                day: {
                    size: '2.5rem',
                    borderRadius: '4px',
                    selectedBackground: '#5e81ac',
                    selectedColor: '#ffffff',
                    hoverBackground: '#d8dee9',
                    hoverColor: '{calendar.day.color}',
                    todayHoverColor: '#2e3440',
                    selectedHoverBackground: '#81a1c1',
                    selectedHoverBorder: '2px solid #5e81ac',
                    todaySelectedHoverBackground: '#5e81ac'
                },
                timePicker: { padding: '0.5rem' },
                buttonbar: { padding: '1rem 0' },
                input: {
                    focusShadow: '0 0 0 0.2rem #c0d0e0',
                    focusBorderColor: '#81a1c1',
                    invalidBorderColor: '#bf616a',
                    invalidOpenFocusShadow: '0 0 0 0.2rem #c0d0e0',
                    invalidOpenFocusBorderColor: '#81a1c1',
                    joinedFrameWidth: '0px',
                    joinedFrameFocusShadow: 'none',
                    joinedFrameInvalidFocusShadow: 'none',
                    joinedBorderWidth: '1px',
                    joinedFocusShadow: '{calendar.input.focusShadow}',
                    joinedOpenFocusShadow: '{calendar.input.openFocusShadow}',
                    joinedInvalidOpenFocusShadow: '{calendar.input.openFocusShadow}',
                    joinedInvalidFocusBorderColor: '#81a1c1',
                    joinedInvalidFocusShadow: '{calendar.input.invalidOpenFocusShadow}'
                },
                dropdown: { joinedBorderWidth: '2px' }
            },
            card: {
                root: { background: '#ffffff', color: '#4c566a', borderRadius: '4px', shadow: '0 2px 1px -1px rgba(0, 0, 0, 0.2), 0 1px 1px 0 rgba(0, 0, 0, 0.14), 0 1px 3px 0 rgba(0, 0, 0, 0.12)', borderWidth: '0px' },
                body: { padding: '1rem' },
                title: { fontSize: '1.5rem', fontWeight: '700', marginBottom: '0.5rem' },
                subtitle: { fontSize: '1em', fontWeight: '400', marginBottom: '0.5rem' },
                content: { paddingY: '1rem' },
                footer: { paddingTop: '1rem' }
            },
            panel: { root: { background: '#ffffff', color: '#4c566a' } },
            paginator: { root: { background: '#ffffff', color: '#4c566a', borderRadius: '4px' }, current: { color: '#4c566a' } },
            datatable: {
                columnHeader: { background: '#eceff4', color: '#4c566a', fontWeight: '600' },
                cell: { borderWidth: '0 0 1px 0', selectedBackground: '#d8dee9', selectedColor: '#2e3440' },
                header: { background: '#ffffff', color: '#4c566a', fontWeight: '600' },
                footer: { background: '#eceff4', color: '#4c566a', fontWeight: '600' },
                row: { background: '#ffffff', color: '#4c566a', selectedBackground: '#d8dee9', selectedColor: '#2e3440' },
                sortIcon: { selectedColor: '#4c566a' },
                loading: { iconSize: '2rem' },
                columnResize: { color: '#5e81ac' },
                filterPanel: { background: '#ffffff', color: '#4c566a', borderRadius: '4px', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)' },
                dragSelection: { background: 'rgba(94, 129, 172, 0.16)' }
            },
            chips: {
                multipleContainer: { focusBorderColor: '#81a1c1', focusShadow: '0 0 0 0.2rem #c0d0e0', invalidBorderColor: '#bf616a', invalidFocusShadow: '0 0 0 0.2rem #c0d0e0', minHeight: 'calc(31rem / 14 + 2px)' },
                input: { color: '#4c566a' },
                token: { background: '#e5e9f0', borderRadius: '16px', color: '#4c566a' }
            },
            inputotp: { root: { gap: '0.5rem' }, input: { focusShadow: '0 0 0 0.2rem #c0d0e0', invalidBorderColor: '#bf616a', invalidFocusShadow: '0 0 0 0.2rem #c0d0e0' } },
            password: {
                panel: { background: '#ffffff', borderRadius: '4px', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', color: '#4c566a', padding: '1rem' },
                meter: { background: '#e5e9f0', marginBottom: '0.5rem' },
                input: { focusShadow: '0 0 0 0.2rem #c0d0e0', invalidBorderColor: '#bf616a', invalidFocusShadow: '0 0 0 0.2rem #c0d0e0' },
                info: { color: 'currentColor', weakColor: 'currentColor', mediumColor: 'currentColor', strongColor: 'currentColor' }
            },
            mention: {
                panel: { background: '#ffffff', borderRadius: '4px', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', color: '#4c566a' },
                option: { background: 'transparent', borderRadius: '0', color: '#4c566a', selectedBackground: '#d8dee9', selectedColor: '#2e3440' },
                input: { focusShadow: '0 0 0 0.2rem #c0d0e0', invalidFocusShadow: '0 0 0 0.2rem #c0d0e0' },
                root: { invalidBorderColor: '#bf616a' }
            },
            treeselect: {
                root: { background: '#ffffff', borderRadius: '4px', filledBackground: '#eceff4', filledFocusBackground: '#ffffff', invalidBorderColor: '#bf616a', focusShadow: '0 0 0 0.2rem #c0d0e0', focusRing: { width: '0px', offset: '0px' } },
                label: { placeholderColor: '#4c566a', clearance: '1rem' },
                trigger: { color: '#81a1c1', width: '2.357rem' },
                panel: { background: '#ffffff', borderRadius: '4px', color: '#4c566a', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)' },
                header: { background: '#eceff4', color: '#4c566a', padding: '0.5rem 1rem' },
                emptyMessage: { color: '#4c566a' }
            },
            cascadeselect: {
                root: { background: '#ffffff', borderRadius: '4px', filledBackground: '#eceff4', focusShadow: '0 0 0 0.2rem #c0d0e0', focusRing: { width: '0px', offset: '0px' }, invalidBorderColor: '#bf616a' },
                label: { placeholderColor: '#4c566a' },
                trigger: { color: '#81a1c1', width: '2.357rem' },
                panel: { borderWidth: '0px' }
            },
            slider: {
                root: { background: '#e5e9f0', borderRadius: '4px', size: '0.286rem' },
                range: { background: '#5e81ac' },
                handle: { background: '#ffffff', borderRadius: '50%', width: '1.143rem', height: '1.143rem', hoverBackground: '#5e81ac', hoverBorderColor: '#5e81ac' }
            },
            rating: { root: { gap: '0.5rem' }, item: { borderRadius: '50%' }, icon: { activeColor: '#5e81ac', hoverColor: '#5e81ac', color: '#4c566a' } },
            tooltip: {
                root: { background: '#4c566a', borderRadius: '4px', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', color: '#ffffff' },
                text: { padding: '0.5rem 0.5rem' },
                arrow: { color: '#4c566a' }
            },
            confirmpopup: {
                root: { background: '#ffffff', borderRadius: '4px', shadow: '0px 11px 15px -7px rgba(0, 0, 0, 0.2), 0px 24px 38px 3px rgba(0, 0, 0, 0.14), 0px 9px 46px 8px rgba(0, 0, 0, 0.12)', color: '#4c566a' },
                content: { padding: '1rem' },
                footer: { padding: '0 1rem 1rem 1rem' },
                icon: { size: '1.5rem', color: '{confirmpopup.content.color}' },
                arrow: { color: '#ffffff' }
            },
            slidemenu: {
                root: { background: '#ffffff', borderRadius: '4px', color: '#4c566a', padding: '0.25rem 0' },
                backward: { color: '#4c566a', padding: '0.75rem 1rem' },
                item: { activeColor: '{slidemenu.item.color}' },
                submenuIcon: { color: '{slidemenu.item.color}' }
            },
            divider: { root: { horizontalMargin: '1rem 0', verticalMargin: '0 1rem' } },
            fieldset: { root: { background: '#ffffff', borderRadius: '4px', color: '#4c566a' } },
            splitter: { root: { background: '#ffffff', borderRadius: '4px', color: '#4c566a' } },
            tabview: { nav: { background: '#ffffff' }, header: { background: '#ffffff', color: '#4c566a', selectedBackground: '#ffffff', selectedColor: '#4c566a' } },
            toolbar: { root: { background: '#ffffff', borderRadius: '4px', gap: '0.5rem', padding: '1rem' } },
            treetable: {
                header: { background: '#ffffff', color: '#4c566a', fontWeight: '600' },
                footer: { background: '#eceff4', color: '#4c566a', fontWeight: '600' },
                columnHeader: { background: '#eceff4', color: '#4c566a', fontWeight: '600' },
                row: { background: '#ffffff', color: '#4c566a', selectedBackground: '#d8dee9', selectedColor: '#2e3440' },
                cell: { borderWidth: '0 0 1px 0' },
                sortIcon: { selectedColor: '#4c566a' },
                loading: { iconSize: '2rem' },
                columnResize: { color: '#5e81ac' }
            },
            dataview: {
                header: { background: '#ffffff', color: '#4c566a', fontWeight: '600' },
                footer: { background: '#eceff4', color: '#4c566a', fontWeight: '600' },
                content: { background: '#ffffff', color: '#4c566a' },
                loading: { iconSize: '2rem' }
            },
            datascroller: {
                header: { background: '#ffffff', color: '#4c566a', fontWeight: '600' },
                footer: { background: '#eceff4', color: '#4c566a', fontWeight: '600' },
                content: { background: '#ffffff', color: '#4c566a' },
                emptyMessage: { color: '{datascroller.content.color}' }
            },
            tree: { root: { background: '#ffffff', color: '#4c566a', borderRadius: '4px', padding: '1rem' }, loading: { iconSize: '2rem' }, node: { dragoverColor: '#4c566a', dragoverBackground: 'transparent' }, emptyMessage: { color: '#4c566a' } },
            orderlist: {
                header: { background: '#ffffff', color: '#4c566a', fontWeight: '600', borderRadius: '4px' },
                list: { background: '#ffffff', color: '#4c566a', padding: '0.5rem 0' },
                filterContainer: { background: '#ffffff', padding: '1rem' }
            },
            picklist: {
                header: { background: '#ffffff', color: '#4c566a', fontWeight: '600', borderRadius: '4px' },
                list: { background: '#ffffff', color: '#4c566a', padding: '0.5rem 0' },
                filterContainer: { background: '#ffffff', padding: '1rem' }
            },
            breadcrumb: { root: { background: '#ffffff', borderRadius: '4px', padding: '1rem' }, item: { activeColor: '#4c566a' } },
            dock: { container: { background: 'rgba(255, 255, 255, 0.1)', borderRadius: '0.5rem', padding: '0.5rem 0.5rem' }, item: { activeColor: '{dock.icon.hoverColor}' }, icon: { color: '{dock.icon.hoverColor}' } },
            menubar: {
                root: { background: '#eceff4', color: '#4c566a', borderRadius: '4px', padding: '0.5rem' },
                item: { color: '#4c566a', borderRadius: '0', activeColor: '{menubar.item.color}' },
                submenu: { background: '#ffffff', padding: '0.25rem 0', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)' }
            },
            panelmenu: { content: { background: '#ffffff', color: '#4c566a', padding: '0.25rem 0' }, header: { activeColor: '#4c566a', activeBackground: '{panelmenu.header.background}' }, item: { activeColor: '#4c566a' } },
            steps: { connector: { offset: '50%' } },
            badge: {
                root: { background: '#5e81ac', color: '#141414', fontSize: '0.75rem', fontWeight: '700', size: '1.5rem' },
                large: { fontSize: '1.125rem', size: '2.25rem' },
                xlarge: { fontSize: '1.5rem', size: '3rem' },
                success: { background: '#7fa366', color: '#303030' },
                info: { background: '#639bb2', color: '#2b2b2b' },
                warning: { background: '#d08770', color: '#303030' },
                danger: { background: '#bf616a', color: '#121212' },
                secondary: { background: '#4c566a', color: '#ffffff' }
            },
            chip: { root: { background: '#e5e9f0', color: '#4c566a', borderRadius: '16px' }, label: { lineHeight: '1.5' }, image: { size: '2rem' }, removeIcon: { borderRadius: '4px', focusRing: { offset: '0' } } },
            message: {
                root: { borderRadius: '4px', padding: '0.5rem 0.5rem', borderWidth: '0px' },
                icon: { size: '1rem' },
                text: { fontSize: '1rem' },
                success: { background: '#c8d8ba', color: '#202919', borderColor: '#3f5332' },
                info: { background: '#b8d9e3', color: '#2e4f5d', borderColor: '#2e4f5d' },
                warn: { background: '#f1d6ca', color: '#3c1d14', borderColor: '#783b28' },
                error: { background: '#e8b8b8', color: '#331518', borderColor: '#662a2f' }
            },
            messages: {
                root: { borderRadius: '4px', margin: '1rem 0' },
                wrapper: { padding: '1rem 1.5rem' },
                icon: { size: '1.5rem' },
                summary: { fontWeight: '700' },
                closeButton: { background: 'transparent', borderRadius: '50%', size: '2rem' },
                success: { background: '#c8d8ba', color: '#202919' },
                info: { background: '#b8d9e3', color: '#2e4f5d' },
                warn: { background: '#f1d6ca', color: '#3c1d14' },
                error: { background: '#e8b8b8', color: '#331518' }
            },
            toast: {
                message: { borderRadius: '4px', margin: '0 0 1rem 0', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)' },
                success: { background: '#c8d8ba', color: '#202919' },
                info: { background: '#b8d9e3', color: '#2e4f5d' },
                warn: { background: '#f1d6ca', color: '#3c1d14' },
                error: { background: '#e8b8b8', color: '#331518' }
            },
            progressbar: { root: { background: '#e5e9f0', borderRadius: '4px', height: '1.5rem' }, value: { background: '#5e81ac' }, label: { color: '#000000' } },
            skeleton: { root: { background: '#e5e9f0', borderRadius: '4px' }, wave: { background: 'linear-gradient(90deg, rgba(255, 255, 255, 0), rgba(255, 255, 255, 0.4), rgba(255, 255, 255, 0))' } },
            tag: {
                root: { background: '#5e81ac', color: '#ffffff', borderRadius: '4px', fontSize: '0.75rem', fontWeight: '700', padding: '0.25rem 0.4rem' },
                icon: { size: '0.75rem' },
                success: { background: '#7fa366', color: '#ffffff' },
                info: { background: '#639bb2', color: '#ffffff' },
                warning: { background: '#d08770', color: '#ffffff' },
                danger: { background: '#bf616a', color: '#ffffff' }
            },
            avatar: { root: { background: '#e5e9f0', borderRadius: '4px' }, large: { width: '3rem', height: '3rem', fontSize: '1.5rem', iconSize: '1.5rem' }, xlarge: { width: '4rem', height: '4rem', fontSize: '2rem', iconSize: '2rem' } },
            carousel: { indicators: { padding: '1rem' }, navigator: { hoverColor: '#4c566a', hoverBackground: '#ffffff', activeColor: '#4c566a', activeBackground: '#ffffff' } },
            galleria: {
                closeButton: { background: 'transparent', color: '#eceff4', borderRadius: '50%', size: '4rem' },
                caption: { background: 'rgba(0, 0, 0, 0.5)', color: '#eceff4', padding: '1rem' },
                thumbnailContainer: { background: 'rgba(0, 0, 0, 0.9)', padding: '1rem 0.25rem' },
                indicators: { padding: '1rem', onItemBackground: 'rgba(0, 0, 0, 0.5)' },
                mask: { background: 'rgba(0, 0, 0, 0.9)' }
            },
            timeline: {
                marker: { background: '#5e81ac', borderRadius: '50%', size: '1rem' },
                connector: { color: '#e5e9f0', size: '2px' },
                content: { horizontalPadding: '1rem 0' },
                opposite: { horizontalPadding: '1rem 0', color: '{timeline.root.color}' }
            },
            inplace: { display: { borderRadius: '4px', padding: '0.5rem 0.5rem', hoverBackground: '#ffffff', hoverColor: '#4c566a' } },
            terminal: { root: { background: '#ffffff', color: '#4c566a', padding: '1rem' }, prompt: { color: '{terminal.root.color}' }, response: { color: '{terminal.root.color}' }, input: { placeholderColor: '#4c566a' } },
            metergroup: { meterContainer: { background: '#e5e9f0', borderRadius: '4px', size: '0.5rem' }, meter: { background: '#5e81ac' }, root: { gap: '1rem' } },
            organizationchart: {
                node: { background: '#ffffff', color: '#4c566a', padding: '1rem', selectedBackground: '#d8dee9', selectedColor: '#2e3440' },
                connector: { color: '#e5e9f0' },
                toggler: { background: 'inherit', color: 'inherit', borderRadius: '50%' }
            },
            scrolltop: {
                root: { background: 'rgba(0, 0, 0, 0.7)', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', hoverBackground: 'rgba(0, 0, 0, 0.8)' },
                icon: { color: '#eceff4', size: '1.5rem' }
            },
            speeddial: { mask: { background: 'rgba(112, 120, 136, 0.5)', borderRadius: '4px' } },
            stepper: {
                nav: { padding: '0' },
                header: { padding: '0.5rem' },
                action: { background: '#ffffff', borderRadius: '4px' },
                number: { activeBackground: '#d8dee9', activeColor: '#2e3440', color: 'rgb(76, 86, 106)', completedColor: 'rgb(76, 86, 106)' },
                title: { activeColor: '#4c566a' },
                separator: { color: '#e5e9f0', size: '2px', horizontalMargin: '1rem', completedColor: '#5e81ac', verticalMargin: 'calc(1.75rem + 2px)' },
                panels: { background: '#ffffff', color: '#4c566a', padding: '1rem' },
                content: { background: '#ffffff', color: '#4c566a' }
            },
            floatlabel: { label: { color: '#4c566a', offsetX: '0.5rem', transitionDuration: '0.2s', invalidColor: '#bf616a', activeColor: '{floatlabel.label.color}', activeFontSize: '12px' } },
            iconfield: { root: { iconOffset: '0.5rem', inputPadding: '2rem' } },
            colorpicker: { panel: { background: '#323232' }, handle: { borderColor: '#ffffff' }, alpha: { color: '#fff' } },
            fileupload: { buttonbar: { background: '#ffffff', color: '#4c566a', padding: '1rem', gap: '0.5rem' }, content: { background: '#ffffff', color: '#4c566a', padding: '2rem 1rem' } },
            inputmask: { root: { focusShadow: '0 0 0 0.2rem #c0d0e0', invalidBorderColor: '#bf616a', invalidFocusShadow: '0 0 0 0.2rem #c0d0e0', filledFocusBackground: '#ffffff' } },
            inputtextarea: { root: { focusShadow: '0 0 0 0.2rem #c0d0e0', invalidBorderColor: '#bf616a', invalidFocusShadow: '0 0 0 0.2rem #c0d0e0' } },
            inputnumber: { input: { focusShadow: '0 0 0 0.2rem #c0d0e0', invalidBorderColor: '#bf616a', invalidFocusShadow: '0 0 0 0.2rem #c0d0e0', filledFocusBackground: '#ffffff' } },
            inputgroup: { addon: { minWidth: '2.357rem', paddingX: '0.5rem', paddingY: '0.5rem' } },
            multistatecheckbox: { root: { invalidBorderColor: '#bf616a' } },
            tristatecheckbox: { root: { invalidBorderColor: '#bf616a' } },
            mobilenav: { mask: { unstyledBackground: 'rgba(0, 0, 0, 0.4)' } },
            tabmenu: {
                item: {
                    activeColor: 'rgb(76, 86, 106)',
                    activeBackground: 'rgb(255, 255, 255)',
                    color: 'rgb(76, 86, 106)',
                    background: 'rgb(255, 255, 255)',
                    hoverColor: 'rgb(76, 86, 106)',
                    hoverBackground: 'rgb(255, 255, 255)',
                    focusColor: 'rgb(76, 86, 106)',
                    focusBackground: 'rgb(255, 255, 255)',
                    pressedColor: 'rgb(76, 86, 106)',
                    pressedBackground: 'rgb(255, 255, 255)'
                }
            },
            accordion: { header: { focusShadow: 'inset 0 0 0 2px {accordion.header.color}' } }
        },
        semantic: {
            colorSchemeValue: 'light',
            typography: { fontFamily: '"Inter", sans-serif', fontSize: '1rem', componentFontSize: '1rem' },
            spacing: { inline: '0.5rem', content: '1rem' },
            disabledOpacity: '0.6',
            primary: {
                50: '#f7f9fb',
                100: '#d8e1eb',
                200: '#bac9db',
                300: '#9bb1cc',
                400: '#7d99bc',
                500: '#5e81ac',
                600: '#506e92',
                700: '#425a78',
                800: '#34475f',
                900: '#263445',
                950: '#263445',
                color: '#5e81ac',
                contrastColor: '#ffffff',
                hoverColor: '#81a1c1',
                activeColor: '#48678c'
            },
            buttonPalette: { primary: '#ffffff', primaryActive: '#ffffff', primaryQuiet: '#5e81ac' },
            text: { color: '#4c566a', mutedColor: '#81a1c1' },
            surface: {
                0: '#ffffff',
                50: '#edeef0',
                100: '#dbdde1',
                200: '#b7bbc3',
                300: '#949aa6',
                400: '#707888',
                500: '#4c566a',
                600: '#3d4555',
                700: '#2e3440',
                800: '#1e222a',
                900: '#0f1115',
                950: '#0f1115',
                ground: '#eceff4',
                section: '#ffffff',
                card: '#ffffff',
                overlay: '#ffffff',
                border: '#e5e9f0'
            },
            overlay: { background: '#ffffff', color: '#4c566a', borderColor: '#e5e9f0' },
            selectionSurface: { subtle: '#eceff4', filled: '#d8dee9', hover: '#d8dee9', active: '#e5e9f0', selectedText: '#2e3440', selectedBackground: '#d8dee9' },
            focusRing: { width: '0.2rem', color: '#c0d0e0', shadow: '0 0 0 0.2rem #c0d0e0' },
            formField: {
                paddingX: '0.5rem',
                paddingY: '0.5rem',
                borderWidth: '1px',
                borderStyle: 'solid',
                borderColor: '#d8dee9',
                color: '#4c566a',
                background: '#ffffff',
                borderRadius: '4px',
                hoverBorderColor: '#81a1c1',
                focusBorderColor: '#81a1c1',
                filledBackground: '#eceff4'
            }
        },
        primitive: { borderRadius: { sm: '4px', md: '4px', lg: '4px', xl: '4px' } },
        extend: {
            legacyFlex: {
                gray: { 50: '#edeef0', 100: '#dbdde1', 200: '#b7bbc3', 300: '#949aa6', 400: '#707888', 500: '#4c566a', 600: '#3d4555', 700: '#2e3440', 800: '#1e222a', 900: '#0f1115' },
                blue: { 50: '#f7f9fb', 100: '#d8e1eb', 200: '#bac9db', 300: '#9bb1cc', 400: '#7d99bc', 500: '#5e81ac', 600: '#506e92', 700: '#425a78', 800: '#34475f', 900: '#263445' },
                green: { 50: '#f9faf7', 100: '#e0e9da', 200: '#c8d7bd', 300: '#b0c6a0', 400: '#97b483', 500: '#7fa366', 600: '#6c8b57', 700: '#597247', 800: '#465a38', 900: '#334129' },
                yellow: { 50: '#fdfcf8', 100: '#f6f1df', 200: '#efe6c6', 300: '#e8dbad', 400: '#e1d093', 500: '#dac57a', 600: '#b9a768', 700: '#998a55', 800: '#786c43', 900: '#574f31' },
                cyan: { 50: '#f8fbfc', 100: '#ddebf0', 200: '#c2dbe5', 300: '#a7cbd9', 400: '#8cbbce', 500: '#71abc2', 600: '#6091a5', 700: '#4f7888', 800: '#3e5e6b', 900: '#2d444e' },
                pink: { 50: '#fcf7f9', 100: '#f0d9e2', 200: '#e3bbcb', 300: '#d79db3', 400: '#cb7f9c', 500: '#bf6185', 600: '#a25271', 700: '#86445d', 800: '#693549', 900: '#4c2735' },
                indigo: { 50: '#f6f8fa', 100: '#d5dbe9', 200: '#b3bfd8', 300: '#91a3c7', 400: '#7086b5', 500: '#4e6aa4', 600: '#425a8b', 700: '#374a73', 800: '#2b3a5a', 900: '#1f2a42' },
                teal: { 50: '#f7fbf9', 100: '#d8ebe4', 200: '#badbcf', 300: '#9bccba', 400: '#7dbca5', 500: '#5eac90', 600: '#50927a', 700: '#427865', 800: '#345f4f', 900: '#26453a' },
                orange: { 50: '#fdf9f8', 100: '#f4e2dd', 200: '#ebcbc2', 300: '#e2b5a6', 400: '#d99e8b', 500: '#d08770', 600: '#b1735f', 700: '#925f4e', 800: '#724a3e', 900: '#53362d' },
                bluegray: { 50: '#f9f9fa', 100: '#e0e4e8', 200: '#c8ced6', 300: '#afb8c3', 400: '#97a3b1', 500: '#7e8d9f', 600: '#6b7887', 700: '#58636f', 800: '#454e57', 900: '#323840' },
                purple: { 50: '#faf7fa', 100: '#e7dbe6', 200: '#d4bed2', 300: '#c0a1be', 400: '#ad84aa', 500: '#9a6796', 600: '#835880', 700: '#6c4869', 800: '#553953', 900: '#3e293c' },
                red: { 50: '#fcf7f8', 100: '#f0d9db', 200: '#e3bbbf', 300: '#d79da3', 400: '#cb7f86', 500: '#bf616a', 600: '#a2525a', 700: '#86444a', 800: '#69353a', 900: '#4c272a' },
                surfaceHover: '#d8dee9'
            }
        }
    }
};

export default legacyPresetOverrides;
