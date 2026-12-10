// Generated with scripts/generate-legacy-presets.mjs. Do not edit directly.
const legacyPresetOverrides = {
    colorScheme: 'light',
    tokens: {
        components: {
            button: {
                root: {
                    borderRadius: '2px',
                    fontSize: '1rem',
                    iconGap: '0.5rem',
                    roundedRadius: '2rem',
                    raisedShadow: '0 3px 1px -2px rgba(0, 0, 0, 0.2), 0 2px 2px 0 rgba(0, 0, 0, 0.14), 0 1px 5px 0 rgba(0, 0, 0, 0.12)',
                    paddingX: '1rem',
                    paddingY: '0.5rem',
                    background: '{primary.color}',
                    borderWidth: '1px',
                    borderStyle: 'solid',
                    borderColor: '#0078d4',
                    color: '{primary.contrastColor}',
                    hoverBackground: '{primary.hoverColor}',
                    hoverColor: '#ffffff',
                    activeBackground: '{primary.activeColor}',
                    activeColor: '#ffffff',
                    fontWeight: 'normal',
                    gap: '0px',
                    iconOnlyWidth: '2.357rem',
                    iconOnlyPadding: '0.5rem 0',
                    focusShadow: 'inset 0 0 0 1px #605e5c',
                    focusOutline: '0 none'
                },
                small: { fontSize: '0.875rem', paddingX: '0.875rem', paddingY: '0.4375rem' },
                large: { fontSize: '1.25rem', paddingX: '1.25rem', paddingY: '0.625rem' },
                outlined: { background: 'transparent' },
                quiet: { color: '#0078d4', hoverBackground: 'rgba(0, 120, 212, 0.04)', hoverBorderColor: 'transparent' },
                text: { background: 'transparent', borderColor: 'transparent' },
                secondary: { quietHoverBackground: 'rgba(212, 92, 0, 0.04)', background: '#d45c00', color: '#ffffff', hoverBackground: '#bf5300', hoverColor: '#ffffff', activeBackground: '#aa4a00', activeColor: '#ffffff', quietColor: '#d45c00' },
                success: { quietHoverBackground: 'rgba(73, 130, 5, 0.04)', background: '#498205', color: '#ffffff', hoverBackground: '#427505', hoverColor: '#ffffff', activeBackground: '#3a6804', activeColor: '#ffffff', quietColor: '#498205' },
                info: { quietHoverBackground: 'rgba(0, 183, 195, 0.04)', background: '#00b7c3', color: '#ffffff', hoverBackground: '#00a5b0', hoverColor: '#ffffff', activeBackground: '#00929c', activeColor: '#ffffff', quietColor: '#00b7c3' },
                warning: { quietHoverBackground: 'rgba(255, 170, 68, 0.04)', background: '#ffaa44', color: '#323130', hoverBackground: '#ff9b24', hoverColor: '#323130', activeBackground: '#ff8d03', activeColor: '#323130', quietColor: '#ffaa44' },
                danger: { quietHoverBackground: 'rgba(209, 52, 56, 0.04)', background: '#d13438', color: '#ffffff', hoverBackground: '#c02b2f', hoverColor: '#ffffff', activeBackground: '#aa272a', activeColor: '#ffffff', quietColor: '#d13438' },
                help: { quietHoverBackground: 'rgba(131, 120, 222, 0.04)', background: '#8378de', color: '#ffffff', hoverBackground: '#6a5dd7', hoverColor: '#ffffff', activeBackground: '#5141d1', activeColor: '#ffffff', quietColor: '#8378de' },
                label: { fontWeight: '600' },
                link: {
                    color: '#0078d4',
                    background: 'transparent',
                    borderColor: 'transparent',
                    hoverColor: '#005a9e',
                    hoverBackground: 'transparent',
                    hoverBorderColor: 'transparent',
                    activeColor: '#0078d4',
                    activeBackground: 'transparent',
                    activeBorderColor: 'transparent'
                }
            },
            selectButton: {
                button: { invalidBorderColor: '#a4252c', selectedBackground: '#edebe9', selectedBorderColor: '#605e5c', selectedColor: '#323130', selectedHoverBackground: '#edebe9', selectedHoverBorderColor: '#605e5c' },
                label: { selectedHoverColor: '#323130' }
            },
            toggleButton: {
                root: { invalidBorderColor: '#a4252c', selectedBackground: '#edebe9', selectedBorderColor: '#605e5c', selectedColor: '#323130', selectedHoverBackground: '#edebe9', selectedHoverBorderColor: '#605e5c', selectedHoverColor: '#323130' },
                icon: { selectedHoverColor: '#323130' }
            },
            inputtext: {
                root: {
                    background: '#ffffff',
                    borderRadius: '2px',
                    color: '#323130',
                    hoverBorderColor: '#323130',
                    focusBorderColor: '#0078d4',
                    focusShadow: 'inset 0 0 0 1px #0078d4',
                    filledBackground: '#faf9f8',
                    disabledOpacity: '1',
                    invalidBorderColor: '#a4252c',
                    invalidFocusShadow: 'inset 0 0 0 1px #0078d4',
                    disabledBackground: '#f3f2f1',
                    disabledBorderColor: '#f3f2f1',
                    disabledColor: '#a19f9d'
                },
                small: { paddingX: '0.4375rem', paddingY: '0.4375rem', fontSize: '0.875rem' },
                large: { paddingX: '0.625rem', paddingY: '0.625rem', fontSize: '1.25rem' }
            },
            dropdown: {
                root: {
                    background: '#ffffff',
                    borderRadius: '2px',
                    hoverBorderColor: '#323130',
                    focusBorderColor: '#0078d4',
                    filledBackground: '#faf9f8',
                    disabledOpacity: '1',
                    focusShadow: 'inset 0 0 0 1px #0078d4',
                    invalidBorderColor: '#a4252c',
                    invalidFocusShadow: 'inset 0 0 0 1px #0078d4'
                },
                label: { placeholderColor: '#605e5c', clearPadding: '1.5rem' },
                trigger: { color: '#605e5c', width: '2.357rem' },
                panel: { background: '#ffffff', color: '#323130', borderRadius: '2px', shadow: 'rgba(0, 0, 0, 0.133) 0px 3.2px 7.2px 0px, rgba(0, 0, 0, 0.11) 0px 0.6px 1.8px 0px', listPadding: '0' },
                header: { padding: '0.75rem 0.5rem', filterPadding: '1.5rem', filterIconOffset: '0.5rem' },
                option: { color: '#323130', padding: '0.75rem 0.5rem', focusBackground: '#f3f2f1', selectedBackground: '#edebe9', selectedFocusBackground: '#e1dfdd', disabledOpacity: '0.6' },
                optionGroup: { padding: '0.75rem 0.5rem', color: '#0078d4', background: '#ffffff', fontWeight: '600' }
            },
            autocomplete: {
                panel: { background: '#ffffff', borderRadius: '2px', color: '#323130', shadow: 'rgba(0, 0, 0, 0.133) 0px 3.2px 7.2px 0px, rgba(0, 0, 0, 0.11) 0px 0.6px 1.8px 0px' },
                option: { color: '#323130', background: 'transparent', borderRadius: '0', groupColor: '#0078d4', groupBackground: '#ffffff', selectedBackground: '#edebe9', selectedColor: '#323130' },
                multipleContainer: {
                    gap: '0.5rem',
                    hoverBorderColor: '#323130',
                    focusBorderColor: '#0078d4',
                    focusShadow: 'inset 0 0 0 1px #0078d4',
                    invalidBorderColor: '#a4252c',
                    invalidFocusShadow: 'inset 0 0 0 1px #0078d4',
                    joinedInvalidFocusShadow: '{autocomplete.multipleContainer.invalidFocusShadow}'
                },
                multipleInput: { color: '#323130' },
                token: { background: '#edebe9', borderRadius: '2px', color: '#323130' },
                input: {
                    focusShadow: 'inset 0 0 0 1px #0078d4',
                    invalidBorderColor: '#a4252c',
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
                    color: '#323130',
                    height: '20px',
                    width: '20px',
                    borderRadius: '2px',
                    checkedBackground: '#0078d4',
                    checkedBorderColor: '#0078d4',
                    checkedHoverBackground: '#005a9e',
                    checkedHoverBorderColor: '#005a9e',
                    focusBorderColor: '#0078d4',
                    invalidBorderColor: '#a4252c',
                    invalidHoverBorderColor: 'color-mix(in srgb, {checkbox.root.invalidBorderColor} 92%, black)',
                    invalidCheckedHoverBackground: '{checkbox.root.invalidHoverBorderColor}'
                }
            },
            radiobutton: {
                root: {
                    background: '#ffffff',
                    color: '#323130',
                    borderRadius: '50%',
                    height: '20px',
                    width: '20px',
                    checkedBackground: '#ffffff',
                    checkedBorderColor: '#0078d4',
                    checkedHoverBackground: '#ffffff',
                    checkedHoverBorderColor: '#005a9e',
                    focusBorderColor: '#0078d4',
                    invalidBorderColor: '#a4252c'
                },
                icon: { size: '12px', color: '#0078d4' }
            },
            inputswitch: {
                root: {
                    height: '20px',
                    width: '40px',
                    background: '#ffffff',
                    borderRadius: '30px',
                    handleBackground: '#605e5c',
                    checkedBackground: '#0078d4',
                    checkedHandleBackground: '#ffffff',
                    checkedHoverBackground: '#005a9e',
                    invalidBorderColor: '#a4252c',
                    hoverBackground: '#ffffff',
                    borderColor: '#605e5c',
                    hoverBorderColor: '#323130',
                    hoverHandleBackground: '#323130'
                },
                handle: { size: '12px', offset: '0.25rem', borderRadius: '50%', transitionDuration: '0.2s' }
            },
            dialog: {
                root: { borderRadius: '2px', shadow: 'rgba(0, 0, 0, 0.133) 0px 6.4px 14.4px 0px, rgba(0, 0, 0, 0.11) 0px 1.2px 3.6px 0px', borderWidth: '0', borderStyle: 'none', borderColor: 'currentColor', background: '#ffffff', color: '#323130' },
                header: { background: '#ffffff', color: '#323130', padding: '1.5rem' },
                content: { background: '#ffffff', color: '#323130', padding: '0 1.5rem 2rem 1.5rem' },
                footer: { background: '#ffffff', color: '#323130', padding: '0 1.5rem 1.5rem 1.5rem' },
                title: { fontSize: '1.5rem', fontWeight: '600' },
                closeButton: { background: 'transparent', color: '#605e5c', borderRadius: '2px', size: '2rem', hoverBackground: '#f3f2f1', hoverColor: '#605e5c' },
                mask: { background: 'rgba(0, 0, 0, 0.4)' }
            },
            sidebar: {
                root: { background: '#ffffff', shadow: 'rgba(0, 0, 0, 0.133) 0px 6.4px 14.4px 0px, rgba(0, 0, 0, 0.11) 0px 1.2px 3.6px 0px', color: '#323130', borderRadius: '0' },
                header: { padding: '1rem' },
                content: { padding: '0 1rem 1rem' }
            },
            overlaypanel: {
                root: { background: '#ffffff', borderRadius: '2px', shadow: 'rgba(0, 0, 0, 0.133) 0px 6.4px 14.4px 0px, rgba(0, 0, 0, 0.11) 0px 1.2px 3.6px 0px', color: '#323130' },
                content: { padding: '1rem' },
                closeButton: { background: '#0078d4', borderRadius: '2px', color: '#ffffff', size: '2rem', hoverBackground: '#106ebe', hoverColor: '#ffffff' },
                arrow: { color: '#ffffff' }
            },
            menu: {
                root: { background: '#ffffff', borderRadius: '2px', color: '#323130', padding: '0' },
                item: { color: '#323130', borderRadius: '0', activeColor: 'rgb(50, 49, 48)', activeBackground: 'rgb(243, 242, 241)' },
                separator: { margin: '0.25rem 0' },
                submenuHeader: { background: '#ffffff', color: '#0078d4', padding: '0.75rem 0.5rem', fontWeight: '600' },
                icon: { activeColor: 'rgb(0, 120, 212)' }
            },
            tieredmenu: {
                root: { background: '#ffffff', borderRadius: '2px', color: '#323130', padding: '0', width: '12.5rem' },
                item: { color: '#323130', borderRadius: '0', activeColor: '#323130' },
                submenu: { background: '#ffffff', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', padding: '0' },
                submenuIcon: { size: '0.875rem' },
                separator: { margin: '0.25rem 0' }
            },
            contextmenu: {
                root: { background: '#ffffff', borderRadius: '2px', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', color: '#323130', padding: '0' },
                item: { color: '#323130', borderRadius: '0', stockActiveColor: '{primary.color}', activeColor: 'initial', expandedColor: '{contextmenu.item.color}' },
                submenu: { background: '#ffffff', borderRadius: '2px', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', padding: '0' },
                submenuIcon: { size: '0.875rem' },
                separator: { margin: '0.25rem 0' }
            },
            megamenu: {
                root: { background: '#ffffff', borderRadius: '2px', color: '#323130', padding: '0.5rem' },
                item: {
                    color: '#323130',
                    borderRadius: '0',
                    rootPressedColor: 'rgb(50, 49, 48)',
                    rootPressedBackground: 'rgb(243, 242, 241)',
                    activeColor: 'rgb(50, 49, 48)',
                    activeBackground: 'rgb(225, 223, 221)',
                    leafPressedColor: 'rgb(50, 49, 48)',
                    leafPressedBackground: 'rgb(243, 242, 241)'
                },
                button: { color: '#0078d4', borderRadius: '2px', size: '2rem' },
                panel: { background: '#ffffff', color: '#323130', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)' }
            },
            listbox: {
                root: { background: '#ffffff', borderRadius: '2px', color: '#323130', invalidBorderColor: '#a4252c' },
                option: { hoverBackground: '#f3f2f1', hoverColor: '#323130' },
                list: { padding: '0' },
                header: { background: '#ffffff', color: '#323130', padding: '0.75rem 0.5rem' }
            },
            multiselect: {
                panel: { background: '#ffffff', borderRadius: '2px', shadow: 'rgba(0, 0, 0, 0.133) 0px 3.2px 7.2px 0px, rgba(0, 0, 0, 0.11) 0px 0.6px 1.8px 0px', color: '#323130' },
                root: { background: '#ffffff', borderRadius: '2px', filledBackground: '#faf9f8', disabledOpacity: '1', invalidBorderColor: '#a4252c', focusShadow: 'inset 0 0 0 1px #0078d4', focusRing: { width: '0px', offset: '0px' } },
                label: { placeholderColor: '#605e5c' },
                trigger: { color: '#605e5c', width: '2.357rem' },
                list: { padding: '0' },
                header: { background: '#ffffff', color: '#323130', padding: '0.75rem 0.5rem' }
            },
            calendar: {
                panel: { background: '#ffffff', borderRadius: '2px', color: '#323130', padding: '0.75rem' },
                header: { background: '#ffffff', color: '#323130', padding: '0 0.5rem 0.5rem 0.5rem', fontWeight: '600' },
                navigationButton: {
                    color: '#605e5c',
                    size: '2rem',
                    borderRadius: '2px',
                    hoverColor: '#605e5c',
                    hoverBackground: '#f3f2f1',
                    overlayActiveColor: '{calendar.navigationButton.hoverColor}',
                    overlayActiveBackground: '{calendar.navigationButton.hoverBackground}'
                },
                grid: { headerPadding: '0.5rem', cellPadding: '1px', compactHeaderPadding: '0', compactCellPadding: '0' },
                day: { size: '2rem', borderRadius: '2px', selectedBackground: '#edebe9', selectedColor: '#323130', hoverBackground: '#f3f2f1', hoverColor: '{calendar.day.color}', todayHoverColor: '#ffffff' },
                timePicker: { padding: '0.5rem' },
                buttonbar: { padding: '1rem 0' },
                input: {
                    focusShadow: 'inset 0 0 0 1px #605e5c',
                    focusBorderColor: '#0078d4',
                    invalidBorderColor: '#a4252c',
                    invalidOpenFocusShadow: 'inset 0 0 0 1px #605e5c',
                    invalidOpenFocusBorderColor: '#0078d4',
                    joinedFrameWidth: '0px',
                    joinedFrameFocusShadow: 'none',
                    joinedFrameInvalidFocusShadow: 'none',
                    joinedBorderWidth: '1px',
                    joinedFocusShadow: '{calendar.input.focusShadow}',
                    joinedOpenFocusShadow: '{calendar.input.openFocusShadow}',
                    joinedInvalidOpenFocusShadow: '{calendar.input.openFocusShadow}',
                    joinedInvalidFocusBorderColor: '#0078d4',
                    joinedInvalidFocusShadow: '{calendar.input.invalidOpenFocusShadow}'
                },
                dropdown: { joinedBorderWidth: '1px' }
            },
            card: {
                root: { background: '#ffffff', color: '#323130', borderRadius: '2px', shadow: 'rgba(0, 0, 0, 0.133) 0px 1.6px 3.6px 0px, rgba(0, 0, 0, 0.11) 0px 0.3px 0.9px 0px', borderWidth: '0px' },
                body: { padding: '1rem' },
                title: { fontSize: '1.5rem', fontWeight: '700', marginBottom: '0.5rem' },
                subtitle: { fontSize: '1em', fontWeight: '400', marginBottom: '0.5rem' },
                content: { paddingY: '1rem' },
                footer: { paddingTop: '1rem' }
            },
            panel: { root: { color: '#323130' } },
            paginator: { root: { background: '#ffffff', color: '#605e5c', borderRadius: '2px' }, current: { color: '#605e5c' } },
            datatable: {
                columnHeader: { background: '#ffffff', color: '#323130', fontWeight: '600' },
                cell: { borderWidth: '0 0 1px 0', selectedBackground: '#edebe9', selectedColor: '#323130' },
                header: { background: '#ffffff', color: '#323130', fontWeight: '600' },
                footer: { background: '#ffffff', color: '#323130', fontWeight: '600' },
                row: { background: '#ffffff', color: '#323130', selectedBackground: '#edebe9', selectedColor: '#323130' },
                sortIcon: { selectedColor: '#323130' },
                loading: { iconSize: '2rem' },
                columnResize: { color: '#0078d4' },
                filterPanel: { background: '#ffffff', color: '#323130', borderRadius: '2px', shadow: 'rgba(0, 0, 0, 0.133) 0px 3.2px 7.2px 0px, rgba(0, 0, 0, 0.11) 0px 0.6px 1.8px 0px' },
                dragSelection: { background: 'rgba(0, 120, 212, 0.16)' }
            },
            chips: {
                multipleContainer: { focusBorderColor: '#0078d4', focusShadow: 'inset 0 0 0 1px #605e5c', invalidBorderColor: '#a4252c', invalidFocusShadow: 'inset 0 0 0 1px #605e5c', minHeight: 'calc(33rem / 14 + 2px)' },
                input: { color: '#323130' },
                token: { background: '#edebe9', borderRadius: '16px', color: '#323130' }
            },
            inputotp: { root: { gap: '0.5rem' }, input: { focusShadow: 'inset 0 0 0 1px #0078d4', invalidBorderColor: '#a4252c', invalidFocusShadow: 'inset 0 0 0 1px #0078d4' } },
            password: {
                panel: { background: '#ffffff', borderRadius: '2px', shadow: 'rgba(0, 0, 0, 0.133) 0px 3.2px 7.2px 0px, rgba(0, 0, 0, 0.11) 0px 0.6px 1.8px 0px', color: '#323130', padding: '1rem' },
                meter: { background: '#edebe9', marginBottom: '0.5rem' },
                input: { focusShadow: 'inset 0 0 0 1px #0078d4', invalidBorderColor: '#a4252c', invalidFocusShadow: 'inset 0 0 0 1px #0078d4' },
                info: { weakColor: 'currentColor', mediumColor: 'currentColor' }
            },
            mention: {
                panel: { background: '#ffffff', borderRadius: '2px', shadow: 'rgba(0, 0, 0, 0.133) 0px 3.2px 7.2px 0px, rgba(0, 0, 0, 0.11) 0px 0.6px 1.8px 0px', color: '#323130' },
                option: { background: 'transparent', borderRadius: '0', color: '#323130', selectedBackground: '#edebe9', selectedColor: '#323130' },
                input: { focusShadow: 'inset 0 0 0 1px #0078d4', invalidFocusShadow: 'inset 0 0 0 1px #0078d4' },
                root: { invalidBorderColor: '#a4252c' }
            },
            treeselect: {
                root: { background: '#ffffff', borderRadius: '2px', filledBackground: '#faf9f8', invalidBorderColor: '#a4252c', focusShadow: 'inset 0 0 0 1px #605e5c', focusRing: { width: '0px', offset: '0px' } },
                label: { placeholderColor: '#605e5c', clearance: '1rem' },
                trigger: { color: '#605e5c', width: '2.357rem' },
                panel: { background: '#ffffff', borderRadius: '2px', color: '#323130', shadow: 'rgba(0, 0, 0, 0.133) 0px 3.2px 7.2px 0px, rgba(0, 0, 0, 0.11) 0px 0.6px 1.8px 0px' },
                header: { background: '#ffffff', color: '#323130', padding: '0.75rem 0.5rem' }
            },
            cascadeselect: {
                root: { background: '#ffffff', borderRadius: '2px', filledBackground: '#faf9f8', focusShadow: 'inset 0 0 0 1px #605e5c', focusRing: { width: '0px', offset: '0px' }, invalidBorderColor: '#a4252c' },
                label: { placeholderColor: '#605e5c' },
                trigger: { color: '#605e5c', width: '2.357rem' },
                panel: { borderWidth: '0px' }
            },
            slider: {
                root: { background: '#c8c6c4', borderRadius: '2px', size: '4px', hoverBackground: '#deecf9' },
                range: { background: '#605e5c', hoverBackground: '#0078d4' },
                handle: { background: '#ffffff', borderRadius: '50%', width: '16px', height: '16px', hoverBackground: '#ffffff', hoverBorderColor: '#005a9e' }
            },
            rating: { root: { gap: '0.5rem' }, item: { borderRadius: '50%' }, icon: { activeColor: '#323130', hoverColor: '#0078d4' } },
            tooltip: {
                root: { background: '#ffffff', borderRadius: '2px', shadow: 'rgba(0, 0, 0, 0.133) 0px 3.2px 7.2px 0px, rgba(0, 0, 0, 0.11) 0px 0.6px 1.8px 0px', color: '#323130' },
                text: { padding: '0.5rem 0.5rem', fontSize: '90%' },
                arrow: { color: '#ffffff' }
            },
            confirmpopup: {
                root: { background: '#ffffff', borderRadius: '2px', shadow: 'rgba(0, 0, 0, 0.133) 0px 6.4px 14.4px 0px, rgba(0, 0, 0, 0.11) 0px 1.2px 3.6px 0px', color: '#323130' },
                content: { padding: '1rem' },
                footer: { padding: '0 1rem 1rem 1rem' },
                icon: { size: '1.5rem' },
                arrow: { color: '#ffffff' }
            },
            slidemenu: { root: { background: '#ffffff', borderRadius: '2px', color: '#323130', padding: '0' }, backward: { color: '#323130', padding: '0.75rem 0.5rem' }, item: { activeColor: '{slidemenu.item.color}' } },
            divider: { root: { horizontalMargin: '1rem 0', verticalMargin: '0 1rem' } },
            fieldset: { root: { background: '#ffffff', borderRadius: '2px', color: '#323130' } },
            splitter: { root: { background: '#ffffff', borderRadius: '2px', color: '#323130' } },
            tabview: { nav: { background: '#ffffff' } },
            toolbar: { root: { background: '#faf9f8', borderRadius: '2px', gap: '0.5rem', padding: '1rem' } },
            treetable: {
                header: { background: '#ffffff', color: '#323130', fontWeight: '600' },
                footer: { background: '#ffffff', color: '#323130', fontWeight: '600' },
                columnHeader: { background: '#ffffff', color: '#323130', fontWeight: '600' },
                row: { background: '#ffffff', color: '#323130', selectedBackground: '#edebe9', selectedColor: '#323130' },
                cell: { borderWidth: '0 0 1px 0' },
                sortIcon: { selectedColor: '#323130' },
                loading: { iconSize: '2rem' },
                columnResize: { color: '#0078d4' }
            },
            dataview: {
                header: { background: '#ffffff', color: '#323130', fontWeight: '600' },
                footer: { background: '#ffffff', color: '#323130', fontWeight: '600' },
                content: { background: '#ffffff', color: '#323130' },
                loading: { iconSize: '2rem' },
                layoutButton: { selectedHoverBackground: '#edebe9', selectedHoverBorderColor: '#605e5c' }
            },
            datascroller: { header: { background: '#ffffff', color: '#323130', fontWeight: '600' }, footer: { background: '#ffffff', color: '#323130', fontWeight: '600' }, content: { background: '#ffffff', color: '#323130' } },
            tree: { root: { background: '#ffffff', color: '#323130', borderRadius: '2px', padding: '1rem' }, loading: { iconSize: '2rem' }, node: { dragoverColor: '#323130', dragoverBackground: '#f3f2f1' } },
            orderlist: { header: { background: '#faf9f8', color: '#323130', fontWeight: '600', borderRadius: '2px' }, list: { background: '#ffffff', color: '#323130', padding: '0' }, filterContainer: { background: '#ffffff', padding: '1rem' } },
            picklist: { header: { background: '#faf9f8', color: '#323130', fontWeight: '600', borderRadius: '2px' }, list: { background: '#ffffff', color: '#323130', padding: '0' }, filterContainer: { background: '#ffffff', padding: '1rem' } },
            breadcrumb: { root: { background: '#ffffff', borderRadius: '2px', padding: '1rem' }, item: { activeColor: '#323130' } },
            dock: { container: { background: 'rgba(255, 255, 255, 0.1)', borderRadius: '0.5rem', padding: '0.5rem 0.5rem' } },
            menubar: {
                root: { background: '#ffffff', color: '#323130', borderRadius: '2px', padding: '0.5rem' },
                item: { color: '#323130', borderRadius: '0', activeColor: '{menubar.item.color}' },
                submenu: { background: '#ffffff', padding: '0', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)' }
            },
            panelmenu: { content: { background: '#ffffff', color: '#323130', padding: '0' }, header: { activeColor: '#323130', activeBackground: '#faf9f8' }, item: { activeColor: '#323130' } },
            steps: { connector: { offset: '50%' } },
            badge: {
                root: { background: '#0078d4', color: '#ffffff', fontSize: '0.75rem', fontWeight: '700', size: '1.5rem' },
                large: { fontSize: '1.125rem', size: '2.25rem' },
                xlarge: { fontSize: '1.5rem', size: '3rem' },
                success: { background: '#498205', color: '#ffffff' },
                info: { background: '#00b7c3', color: '#3b3b3b' },
                warning: { background: '#ffaa44', color: '#323130' },
                danger: { background: '#d13438', color: '#ffffff' },
                secondary: { background: '#d45c00', color: '#171717' }
            },
            chip: { root: { background: '#edebe9', color: '#323130', borderRadius: '16px' }, label: { lineHeight: '1.5' }, image: { size: '2rem' }, removeIcon: { borderRadius: '2px', focusRing: { offset: '0' } } },
            message: {
                root: { borderRadius: '2px', padding: '0.5rem 0.5rem', borderWidth: '0px' },
                icon: { size: '1rem' },
                text: { fontSize: '90%' },
                success: { background: '#dff6dd', color: '#323130' },
                info: { background: '#f3f2f1', color: '#323130' },
                warn: { background: '#fff4ce', color: '#323130' },
                error: { background: '#fde7e9', color: '#323130' }
            },
            messages: {
                root: { borderRadius: '2px', margin: '1rem 0' },
                wrapper: { padding: '0.5rem' },
                icon: { size: '1rem' },
                summary: { fontWeight: '700' },
                closeButton: { background: 'transparent', borderRadius: '2px', size: '2rem' },
                success: { background: '#dff6dd', color: '#323130' },
                info: { background: '#f3f2f1', color: '#323130' },
                warn: { background: '#fff4ce', color: '#323130' },
                error: { background: '#fde7e9', color: '#323130' }
            },
            toast: {
                message: { borderRadius: '2px', margin: '0 0 1rem 0', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)' },
                closeIcon: { size: '90%' },
                success: { background: '#dff6dd', color: '#323130' },
                info: { background: '#f3f2f1', color: '#323130' },
                warn: { background: '#fff4ce', color: '#323130' },
                error: { background: '#fde7e9', color: '#323130' }
            },
            progressbar: { root: { background: '#edebe9', borderRadius: '2px', height: '2px' }, value: { background: '#0078d4' }, label: { color: '#ffffff' } },
            skeleton: { root: { background: '#edebe9', borderRadius: '2px' }, wave: { background: 'linear-gradient(90deg, rgba(255, 255, 255, 0), rgba(255, 255, 255, 0.4), rgba(255, 255, 255, 0))' } },
            tag: {
                root: { background: '#0078d4', color: '#ffffff', borderRadius: '2px', fontSize: '0.75rem', fontWeight: '700', padding: '0.25rem 0.4rem' },
                icon: { size: '0.75rem' },
                success: { background: '#498205', color: '#ffffff' },
                info: { background: '#00b7c3', color: '#ffffff' },
                warning: { background: '#ffaa44', color: '#323130' },
                danger: { background: '#d13438', color: '#ffffff' }
            },
            avatar: { root: { background: '#edebe9', borderRadius: '2px' }, large: { width: '3rem', height: '3rem', fontSize: '1.5rem', iconSize: '1.5rem' }, xlarge: { width: '4rem', height: '4rem', fontSize: '2rem', iconSize: '2rem' } },
            carousel: { indicators: { padding: '1rem' } },
            galleria: {
                closeButton: { background: 'transparent', color: '#faf9f8', borderRadius: '50%', size: '4rem' },
                caption: { background: 'rgba(0, 0, 0, 0.5)', color: '#faf9f8', padding: '1rem' },
                thumbnailContainer: { background: 'rgba(0, 0, 0, 0.9)', padding: '1rem 0.25rem' },
                indicators: { padding: '1rem', onItemBackground: 'rgba(0, 0, 0, 0.5)' },
                mask: { background: 'rgba(0, 0, 0, 0.9)' }
            },
            timeline: { marker: { background: '#0078d4', borderRadius: '50%', size: '1rem' }, connector: { color: '#a19f9d', size: '2px' }, content: { horizontalPadding: '1rem 0' }, opposite: { horizontalPadding: '1rem 0' } },
            inplace: { display: { borderRadius: '2px', padding: '0.5rem 0.5rem', hoverBackground: '#f3f2f1', hoverColor: '#323130' } },
            terminal: { root: { background: '#ffffff', color: '#323130', padding: '1rem' } },
            metergroup: { meterContainer: { background: '#edebe9', borderRadius: '2px', size: '0.5rem' }, meter: { background: '#0078d4' }, root: { gap: '1rem' } },
            organizationchart: {
                node: { background: '#ffffff', color: '#323130', padding: '1rem', selectedBackground: '#edebe9', selectedColor: '#323130' },
                connector: { color: '#a19f9d' },
                toggler: { background: 'inherit', color: 'inherit', borderRadius: '50%' }
            },
            scrolltop: { root: { background: 'rgba(0, 0, 0, 0.7)', shadow: 'rgba(0, 0, 0, 0.133) 0px 3.2px 7.2px 0px, rgba(0, 0, 0, 0.11) 0px 0.6px 1.8px 0px' }, icon: { color: '#faf9f8', size: '1.5rem' } },
            speeddial: { mask: { background: 'rgba(0, 0, 0, 0.4)', borderRadius: '2px' } },
            stepper: {
                nav: { padding: '0' },
                header: { padding: '0.5rem' },
                action: { background: '#ffffff', borderRadius: '2px' },
                number: { activeBackground: '#edebe9', activeColor: '#323130', completedColor: 'rgb(50, 49, 48)' },
                title: { activeColor: '#323130', hoverColor: 'rgb(96, 94, 92)' },
                separator: { color: '#a19f9d', size: '2px', horizontalMargin: '1rem', verticalMargin: 'calc(1.75rem + 2px)' },
                panels: { background: '#ffffff', color: '#323130', padding: '1rem' },
                content: { background: '#ffffff', color: '#323130' }
            },
            floatlabel: { label: { color: '#605e5c', offsetX: '0.5rem', transitionDuration: '0.2s', invalidColor: '#a4252c', activeColor: '{floatlabel.label.color}', activeFontSize: '12px' } },
            iconfield: { root: { iconOffset: '0.5rem', inputPadding: '2rem' } },
            colorpicker: { panel: { background: '#323232' }, handle: { borderColor: '#ffffff' }, alpha: { color: '#fff' } },
            fileupload: { buttonbar: { background: '#faf9f8', color: '#323130', padding: '1rem', gap: '0.5rem' }, content: { background: '#ffffff', color: '#323130', padding: '2rem 1rem' } },
            inputmask: { root: { focusShadow: 'inset 0 0 0 1px #0078d4', invalidBorderColor: '#a4252c', invalidFocusShadow: 'inset 0 0 0 1px #0078d4' } },
            inputtextarea: { root: { focusShadow: 'inset 0 0 0 1px #0078d4', invalidBorderColor: '#a4252c', invalidFocusShadow: 'inset 0 0 0 1px #0078d4' } },
            inputnumber: { input: { focusShadow: 'inset 0 0 0 1px #0078d4', invalidBorderColor: '#a4252c', invalidFocusShadow: 'inset 0 0 0 1px #0078d4' } },
            inputgroup: { addon: { minWidth: '2.357rem', paddingX: '0.5rem', paddingY: '0.5rem' } },
            multistatecheckbox: { root: { invalidBorderColor: '#a4252c' } },
            tristatecheckbox: { root: { invalidBorderColor: '#a4252c' } },
            mobilenav: { item: { activeBackground: 'transparent', hoverBackground: 'transparent' }, mask: { unstyledBackground: 'rgba(0, 0, 0, 0.4)' } },
            accordion: { header: { focusColor: '{focusRing.color}' } }
        },
        semantic: {
            colorSchemeValue: 'light',
            typography: { fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol"', fontSize: '1rem', componentFontSize: '1rem' },
            spacing: { inline: '0.5rem', content: '1rem' },
            disabledOpacity: '0.6',
            primary: { 500: '#0078d4', color: '#0078d4', contrastColor: '#ffffff', hoverColor: '#106ebe', activeColor: '#005a9e' },
            buttonPalette: { primary: '#ffffff', primaryActive: '#ffffff', primaryQuiet: '#0078d4' },
            text: { color: '#323130', mutedColor: '#605e5c' },
            surface: {
                0: '#ffffff',
                50: '#f3f2f1',
                100: '#e1dfdd',
                200: '#bebbb8',
                300: '#a19f9d',
                400: '#797775',
                500: '#484644',
                600: '#323130',
                700: '#252423',
                800: '#1b1a19',
                900: '#11100f',
                950: '#11100f',
                ground: '#faf9f8',
                section: '#ffffff',
                card: '#ffffff',
                overlay: '#ffffff',
                border: '#edebe9'
            },
            overlay: { background: '#ffffff', color: '#323130', borderColor: '#edebe9' },
            selectionSurface: { subtle: '#faf9f8', filled: '#f3f2f1', hover: '#f3f2f1', active: '#edebe9', selectedText: '#323130', selectedBackground: '#edebe9' },
            focusRing: { width: '1px', color: '#605e5c', offset: '0', shadow: 'inset 0 0 0 1px #605e5c' },
            formField: {
                paddingX: '0.5rem',
                paddingY: '0.5rem',
                borderWidth: '1px',
                borderStyle: 'solid',
                borderColor: '#605e5c',
                color: '#323130',
                background: '#ffffff',
                borderRadius: '2px',
                hoverBorderColor: '#323130',
                focusBorderColor: '#0078d4',
                filledBackground: '#faf9f8'
            }
        },
        primitive: { borderRadius: { sm: '2px', md: '2px', lg: '2px', xl: '2px' } },
        extend: {
            legacyFlex: {
                gray: { 50: '#f3f2f1', 100: '#e1dfdd', 200: '#bebbb8', 300: '#a19f9d', 400: '#797775', 500: '#484644', 600: '#323130', 700: '#252423', 800: '#1b1a19', 900: '#11100f' },
                blue: { 50: '#f3f8fc', 100: '#c6dcef', 200: '#98c1e3', 300: '#6ba5d7', 400: '#3d8aca', 500: '#106ebe', 600: '#0e5ea2', 700: '#0b4d85', 800: '#093d69', 900: '#062c4c' },
                green: { 50: '#f7fbf3', 100: '#d9eac4', 200: '#bbda96', 300: '#9cca67', 400: '#7eb939', 500: '#60a90a', 600: '#529009', 700: '#437607', 800: '#355d06', 900: '#264404' },
                yellow: { 50: '#fffcf2', 100: '#ffeec2', 200: '#ffe191', 300: '#ffd461', 400: '#ffc630', 500: '#ffb900', 600: '#d99d00', 700: '#b38200', 800: '#8c6600', 900: '#664a00' },
                cyan: { 50: '#f2fbfc', 100: '#c2eef1', 200: '#91e0e5', 300: '#61d2da', 400: '#30c5ce', 500: '#00b7c3', 600: '#009ca6', 700: '#008089', 800: '#00656b', 900: '#00494e' },
                pink: { 50: '#fef2f9', 100: '#f8c2e3', 200: '#f391ce', 300: '#ee61b8', 400: '#e830a2', 500: '#e3008c', 600: '#c10077', 700: '#9f0062', 800: '#7d004d', 900: '#5b0038' },
                indigo: { 50: '#f5f6fc', 100: '#cdd3f1', 200: '#a5b0e6', 300: '#7d8edc', 400: '#566bd1', 500: '#2e48c6', 600: '#273da8', 700: '#20328b', 800: '#19286d', 900: '#121d4f' },
                teal: { 50: '#f2f9f8', 100: '#c2e1dd', 200: '#91c9c2', 300: '#61b2a8', 400: '#309a8d', 500: '#008272', 600: '#006f61', 700: '#005b50', 800: '#00483f', 900: '#00342e' },
                orange: { 50: '#fdf7f2', 100: '#f5d8c2', 200: '#edb991', 300: '#e49a61', 400: '#dc7b30', 500: '#d45c00', 600: '#b44e00', 700: '#944000', 800: '#753300', 900: '#552500' },
                bluegray: { 50: '#f8f9fb', 100: '#dee4ed', 200: '#c4cfe0', 300: '#a9bad2', 400: '#8fa4c4', 500: '#758fb6', 600: '#637a9b', 700: '#52647f', 800: '#404f64', 900: '#2f3949' },
                purple: { 50: '#f9f8fd', 100: '#e1dff7', 200: '#cac5f1', 300: '#b2abeb', 400: '#9b92e4', 500: '#8378de', 600: '#6f66bd', 700: '#5c549b', 800: '#48427a', 900: '#343059' },
                red: { 50: '#fdf5f5', 100: '#f4cecf', 200: '#eba8a9', 300: '#e28184', 400: '#da5b5e', 500: '#d13438', 600: '#b22c30', 700: '#922427', 800: '#731d1f', 900: '#541516' },
                surfaceHover: '#f3f2f1'
            }
        }
    }
};

export default legacyPresetOverrides;
