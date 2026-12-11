// Generated with scripts/generate-legacy-presets.mjs. Do not edit directly.
const legacyPresetOverrides = {
    colorScheme: 'dark',
    tokens: {
        components: {
            button: {
                root: {
                    borderRadius: '6px',
                    fontSize: '1rem',
                    iconGap: '0.5rem',
                    roundedRadius: '2rem',
                    raisedShadow: '0px 3px 1px -2px rgba(0, 0, 0, 0.2), 0px 2px 2px 0px rgba(0, 0, 0, 0.14), 0px 1px 5px 0px rgba(0, 0, 0, 0.12)',
                    paddingX: '1rem',
                    paddingY: '0.5rem',
                    background: '{primary.color}',
                    borderWidth: '2px',
                    borderStyle: 'solid',
                    borderColor: '#9eade6',
                    color: '{primary.contrastColor}',
                    hoverBackground: '{primary.hoverColor}',
                    hoverColor: '#121212',
                    activeBackground: '{primary.activeColor}',
                    activeColor: '#121212',
                    fontWeight: '600',
                    gap: '0px',
                    iconOnlyWidth: '2.857rem',
                    iconOnlyPadding: '0.5rem 0',
                    focusShadow: '0 0 0 1px #9eade6',
                    focusOutline: '0 none'
                },
                small: { fontSize: '0.875rem', paddingX: '0.875rem', paddingY: '0.4375rem' },
                large: { fontSize: '1.25rem', paddingX: '1.25rem', paddingY: '0.625rem' },
                outlined: { background: 'transparent' },
                quiet: { color: '#9eade6', hoverBackground: 'rgba(158, 173, 230, 0.04)', hoverBorderColor: 'transparent' },
                text: { background: 'transparent', borderColor: 'transparent' },
                secondary: { quietHoverBackground: 'rgba(180, 191, 205, 0.04)', background: '#b4bfcd', color: '#0e1315', hoverBackground: '#9dabbe', hoverColor: '#0e1315', activeBackground: '#8698ae', activeColor: '#0e1315', quietColor: '#b4bfcd' },
                success: { quietHoverBackground: 'rgba(206, 222, 156, 0.04)', background: '#cede9c', color: '#0e1315', hoverBackground: '#c0d580', hoverColor: '#0e1315', activeBackground: '#b2cb63', activeColor: '#0e1315', quietColor: '#cede9c' },
                info: { quietHoverBackground: 'rgba(53, 164, 204, 0.04)', background: '#35a4cc', color: '#ffffff', hoverBackground: '#2f94b9', hoverColor: '#ffffff', activeBackground: '#2984a4', activeColor: '#ffffff', quietColor: '#35a4cc' },
                warning: { quietHoverBackground: 'rgba(255, 224, 138, 0.04)', background: '#ffe08a', color: '#0e1315', hoverBackground: '#ffd663', hoverColor: '#0e1315', activeBackground: '#ffcb3b', activeColor: '#0e1315', quietColor: '#ffe08a' },
                danger: { quietHoverBackground: 'rgba(230, 147, 169, 0.04)', background: '#e693a9', color: '#0e1315', hoverBackground: '#df7491', hoverColor: '#0e1315', activeBackground: '#d85678', activeColor: '#0e1315', quietColor: '#e693a9' },
                help: { quietHoverBackground: 'rgba(176, 156, 229, 0.04)', background: '#b09ce5', color: '#0e1315', hoverBackground: '#987edd', hoverColor: '#0e1315', activeBackground: '#7f5fd5', activeColor: '#0e1315', quietColor: '#b09ce5' },
                contrast: { background: '#ffffff', color: '#0e1315', hoverBackground: '#cfd0d0', hoverColor: '#0e1315', activeBackground: '#b7b8b9', activeColor: '#0e1315', quietColor: '#ffffff', quietHoverBackground: 'rgba(255, 255, 255, 0.04)' }
            },
            selectButton: { button: { invalidBorderColor: '#f78c79' } },
            toggleButton: { root: { invalidBorderColor: '#f78c79' } },
            inputtext: {
                root: {
                    background: '#0e1315',
                    borderRadius: '6px',
                    color: 'rgba(255, 255, 255, 0.87)',
                    hoverBorderColor: '#2d3e44',
                    focusBorderColor: '#9eade6',
                    focusShadow: 'none',
                    filledBackground: '#263238',
                    invalidBorderColor: '#f78c79',
                    invalidFocusShadow: 'none',
                    placeholderColor: 'rgba(255, 255, 255, 0.6)'
                },
                small: { paddingX: '0.65625rem', paddingY: '0.4375rem', fontSize: '0.875rem' },
                large: { paddingX: '0.9375rem', paddingY: '0.625rem', fontSize: '1.25rem' }
            },
            dropdown: {
                root: {
                    background: '#0e1315',
                    borderRadius: '6px',
                    hoverBorderColor: '#2d3e44',
                    focusBorderColor: '#9eade6',
                    filledBackground: '#263238',
                    focusShadow: 'none',
                    borderWidth: '2px',
                    invalidBorderColor: '#f78c79',
                    invalidFocusShadow: 'none',
                    invalidKeyboardOutline: '2px solid {formField.focusBorderColor}'
                },
                label: { placeholderColor: 'rgba(255, 255, 255, 0.6)' },
                trigger: { color: 'rgba(255, 255, 255, 0.6)', width: '2.857rem' },
                panel: {
                    background: '#161d21',
                    color: 'rgba(255, 255, 255, 0.87)',
                    borderRadius: '6px',
                    shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)',
                    listPadding: '0.5rem 0.5rem',
                    borderWidth: '1px',
                    borderColor: '#263238'
                },
                header: { padding: '0.5rem 1.5rem', borderWidth: '0' },
                option: { color: 'rgba(255, 255, 255, 0.87)', padding: '0.5rem 1rem', focusBackground: 'rgba(158, 173, 230, 0.08)', selectedBackground: 'rgba(158, 173, 230, 0.16)', selectedFocusBackground: 'rgba(158, 173, 230, 0.24)' },
                optionGroup: { padding: '0.75rem 1rem', color: 'rgba(255, 255, 255, 0.87)', background: '#161d21', fontWeight: '600' }
            },
            autocomplete: {
                panel: { background: '#161d21', borderRadius: '6px', color: 'rgba(255, 255, 255, 0.87)', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)' },
                option: {
                    color: 'rgba(255, 255, 255, 0.87)',
                    background: 'transparent',
                    borderRadius: '6px',
                    groupColor: 'rgba(255, 255, 255, 0.87)',
                    groupBackground: '#161d21',
                    selectedBackground: 'rgba(158, 173, 230, 0.16)',
                    selectedColor: '#9eade6'
                },
                multipleContainer: {
                    gap: '0.5rem',
                    hoverBorderColor: '#2d3e44',
                    focusBorderColor: '#9eade6',
                    focusShadow: '0 0 0 1px #9eade6',
                    invalidBorderColor: '#f78c79',
                    invalidFocusShadow: '0 0 0 1px #9eade6',
                    joinedInvalidFocusShadow: '{autocomplete.multipleContainer.invalidFocusShadow}'
                },
                multipleInput: { color: 'rgba(255, 255, 255, 0.87)' },
                token: { background: 'rgba(158, 173, 230, 0.16)', borderRadius: '6px', color: '#9eade6' },
                input: {
                    focusShadow: 'none',
                    invalidBorderColor: '#f78c79',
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
                    background: '#0e1315',
                    color: 'rgba(255, 255, 255, 0.87)',
                    height: '20px',
                    width: '20px',
                    borderRadius: '6px',
                    checkedBackground: '#9eade6',
                    checkedBorderColor: '#9eade6',
                    checkedHoverBackground: '#7f93de',
                    checkedHoverBorderColor: '#7f93de',
                    focusBorderColor: '#9eade6',
                    invalidBorderColor: '#f78c79',
                    invalidHoverBorderColor: 'color-mix(in srgb, {checkbox.root.invalidBorderColor} 92%, black)',
                    invalidCheckedHoverBackground: '{checkbox.root.invalidHoverBorderColor}'
                }
            },
            radiobutton: {
                root: {
                    background: '#0e1315',
                    color: 'rgba(255, 255, 255, 0.87)',
                    borderRadius: '50%',
                    height: '20px',
                    width: '20px',
                    checkedBackground: '#9eade6',
                    checkedBorderColor: '#9eade6',
                    checkedHoverBackground: '#7f93de',
                    checkedHoverBorderColor: '#7f93de',
                    focusBorderColor: '#9eade6',
                    invalidBorderColor: '#f78c79'
                },
                icon: { size: '12px' }
            },
            inputswitch: {
                root: {
                    height: '1.75rem',
                    width: '3rem',
                    background: '#263238',
                    borderRadius: '6px',
                    handleBackground: 'rgba(255, 255, 255, 0.6)',
                    checkedBackground: '#9eade6',
                    checkedHandleBackground: 'rgba(255, 255, 255, 0.87)',
                    checkedHoverBackground: '#8fa0e2',
                    invalidBorderColor: '#f78c79'
                },
                handle: { size: '1.25rem', offset: '0.25rem', borderRadius: '6px', transitionDuration: '0.3s' }
            },
            dialog: {
                root: {
                    borderRadius: '6px',
                    shadow: '0px 11px 15px -7px rgba(0, 0, 0, 0.2), 0px 24px 38px 3px rgba(0, 0, 0, 0.14), 0px 9px 46px 8px rgba(0, 0, 0, 0.12)',
                    borderWidth: '2px',
                    borderStyle: 'solid',
                    borderColor: '#263238',
                    background: '#161d21',
                    color: 'rgba(255, 255, 255, 0.87)'
                },
                header: { background: '#161d21', color: 'rgba(255, 255, 255, 0.87)', padding: '1.5rem' },
                content: { background: '#161d21', color: 'rgba(255, 255, 255, 0.87)', padding: '0 1.5rem 2rem 1.5rem' },
                footer: { background: '#161d21', color: 'rgba(255, 255, 255, 0.87)', padding: '0 1.5rem 1.5rem 1.5rem' },
                title: { fontSize: '1.25rem', fontWeight: '600' },
                closeButton: { background: 'transparent', color: 'rgba(255, 255, 255, 0.6)', borderRadius: '50%', size: '2rem', hoverBackground: 'rgba(158, 173, 230, 0.08)', hoverColor: 'rgba(255, 255, 255, 0.87)' },
                mask: { background: 'rgba(0, 0, 0, 0.4)' }
            },
            sidebar: {
                root: { background: '#161d21', shadow: '0px 11px 15px -7px rgba(0, 0, 0, 0.2), 0px 24px 38px 3px rgba(0, 0, 0, 0.14), 0px 9px 46px 8px rgba(0, 0, 0, 0.12)', color: 'rgba(255, 255, 255, 0.87)', borderRadius: '0' },
                header: { padding: '1rem' },
                content: { padding: '0 1rem 1rem' }
            },
            overlaypanel: {
                root: { background: '#161d21', borderRadius: '6px', shadow: '0px 11px 15px -7px rgba(0, 0, 0, 0.2), 0px 24px 38px 3px rgba(0, 0, 0, 0.14), 0px 9px 46px 8px rgba(0, 0, 0, 0.12)', color: 'rgba(255, 255, 255, 0.87)' },
                content: { padding: '1rem' },
                closeButton: { background: '#9eade6', borderRadius: '50%', color: '#121212', size: '2rem', hoverBackground: '#8fa0e2', hoverColor: '#121212' },
                arrow: { color: '#161d21' }
            },
            menu: {
                root: { background: '#161d21', borderRadius: '6px', color: 'rgba(255, 255, 255, 0.87)', padding: '0.5rem 0.5rem' },
                item: { color: 'rgba(255, 255, 255, 0.87)', borderRadius: '6px' },
                separator: { margin: '4px 0' },
                submenuHeader: { background: '#161d21', color: 'rgba(255, 255, 255, 0.87)', padding: '0.75rem 1rem', fontWeight: '600' }
            },
            tieredmenu: {
                root: { background: '#161d21', borderRadius: '6px', color: 'rgba(255, 255, 255, 0.87)', padding: '0.5rem 0.5rem', width: '12.5rem' },
                item: { color: 'rgba(255, 255, 255, 0.87)', borderRadius: '6px' },
                submenu: { background: '#161d21', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', padding: '0.5rem 0.5rem' },
                submenuIcon: { size: '0.875rem' },
                separator: { margin: '4px 0' }
            },
            contextmenu: {
                root: { background: '#161d21', borderRadius: '6px', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', color: 'rgba(255, 255, 255, 0.87)', padding: '0.5rem 0.5rem' },
                item: { color: 'rgba(255, 255, 255, 0.87)', borderRadius: '6px' },
                submenu: { background: '#161d21', borderRadius: '6px', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', padding: '0.5rem 0.5rem' },
                submenuIcon: { size: '0.875rem' },
                separator: { margin: '4px 0' }
            },
            megamenu: {
                root: { background: '#161d21', borderRadius: '6px', color: 'rgba(255, 255, 255, 0.87)', padding: '0.5rem' },
                item: { color: 'rgba(255, 255, 255, 0.87)', borderRadius: '6px' },
                button: { color: 'rgba(255, 255, 255, 0.6)', borderRadius: '50%', size: '2rem' },
                panel: { background: '#161d21', color: 'rgba(255, 255, 255, 0.87)', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)' }
            },
            listbox: {
                root: { background: '#161d21', borderRadius: '6px', color: 'rgba(255, 255, 255, 0.87)', invalidBorderColor: '#f78c79' },
                option: { hoverBackground: 'rgba(158, 173, 230, 0.08)', hoverColor: 'rgba(255, 255, 255, 0.87)', selectedFocusBackground: 'rgba(158, 173, 230, 0.24)' },
                list: { padding: '0.5rem 0.5rem' },
                header: { background: '#161d21', color: 'rgba(255, 255, 255, 0.87)', padding: '0.5rem 1.5rem' }
            },
            multiselect: {
                panel: { background: '#161d21', borderRadius: '6px', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', color: 'rgba(255, 255, 255, 0.87)' },
                root: {
                    background: '#0e1315',
                    borderRadius: '6px',
                    filledBackground: '#263238',
                    invalidBorderColor: '#f78c79',
                    invalidKeyboardOutline: '2px solid {formField.focusBorderColor}',
                    focusShadow: 'none',
                    focusRing: { width: '0px', offset: '0px' }
                },
                label: { placeholderColor: 'rgba(255, 255, 255, 0.6)' },
                trigger: { color: 'rgba(255, 255, 255, 0.6)', width: '2.857rem' },
                list: { padding: '0.5rem 0.5rem' },
                header: { background: '#161d21', color: 'rgba(255, 255, 255, 0.87)', padding: '0.5rem 1.5rem' },
                option: { selectedFocusBackground: 'rgba(158, 173, 230, 0.24)' }
            },
            calendar: {
                panel: { background: '#161d21', borderRadius: '6px', color: 'rgba(255, 255, 255, 0.87)', padding: '0.5rem' },
                header: { background: '#161d21', color: 'rgba(255, 255, 255, 0.87)', padding: '0.5rem', fontWeight: '600' },
                navigationButton: {
                    color: 'rgba(255, 255, 255, 0.6)',
                    size: '2rem',
                    borderRadius: '50%',
                    hoverColor: 'rgba(255, 255, 255, 0.87)',
                    hoverBackground: 'rgba(158, 173, 230, 0.08)',
                    overlayActiveColor: '{calendar.navigationButton.hoverColor}',
                    overlayActiveBackground: '{calendar.navigationButton.hoverBackground}'
                },
                grid: { headerPadding: '0.5rem', cellPadding: '0.5rem', compactHeaderPadding: '0', compactCellPadding: '0' },
                day: {
                    size: '2.5rem',
                    borderRadius: '50%',
                    selectedBackground: 'rgba(158, 173, 230, 0.16)',
                    selectedColor: '#9eade6',
                    hoverBackground: 'rgba(158, 173, 230, 0.08)',
                    hoverColor: '{calendar.day.color}',
                    todayHoverColor: '#9eade6',
                    todayBackground: 'transparent',
                    todayColor: '#9eade6'
                },
                timePicker: { padding: '0.5rem' },
                buttonbar: { padding: '1rem 0' },
                input: {
                    focusShadow: '0 0 0 1px #9eade6',
                    focusBorderColor: '#9eade6',
                    borderWidth: '2px',
                    invalidBorderColor: '#f78c79',
                    invalidOpenFocusShadow: '0 0 0 1px #9eade6',
                    invalidOpenFocusBorderColor: '#9eade6',
                    joinedFrameWidth: '0px',
                    joinedFrameFocusShadow: 'none',
                    joinedFrameInvalidFocusShadow: 'none',
                    joinedBorderWidth: '2px',
                    joinedFocusShadow: '{calendar.input.focusShadow}',
                    joinedOpenFocusShadow: '{calendar.input.openFocusShadow}',
                    joinedInvalidOpenFocusShadow: '{calendar.input.openFocusShadow}',
                    joinedInvalidFocusBorderColor: '#9eade6',
                    joinedInvalidFocusShadow: '{calendar.input.invalidOpenFocusShadow}'
                },
                dropdown: { joinedBorderWidth: '2px' }
            },
            panel: { root: { borderRadius: '6px', background: '#161d21', color: 'rgba(255, 255, 255, 0.87)' } },
            card: {
                root: { background: '#161d21', color: 'rgba(255, 255, 255, 0.87)', borderRadius: '6px', shadow: '0 2px 1px -1px rgba(0, 0, 0, 0.2), 0 1px 1px 0 rgba(0, 0, 0, 0.14), 0 1px 3px 0 rgba(0, 0, 0, 0.12)', borderWidth: '0px' },
                body: { padding: '1rem' },
                title: { fontSize: '1.5rem', fontWeight: '600', marginBottom: '0.5rem' },
                subtitle: { fontSize: '1em', fontWeight: '400', marginBottom: '0.5rem' },
                content: { paddingY: '1rem' },
                footer: { paddingTop: '1rem' }
            },
            paginator: { root: { background: '#161d21', color: 'rgba(255, 255, 255, 0.6)', borderRadius: '6px' }, current: { color: 'rgba(255, 255, 255, 0.6)' } },
            datatable: {
                columnHeader: { background: '#161d21', color: 'rgba(255, 255, 255, 0.87)', fontWeight: '600' },
                cell: { borderWidth: '0 0 2px 0', selectedBackground: 'rgba(158, 173, 230, 0.16)', selectedColor: '#9eade6' },
                header: { background: '#161d21', color: 'rgba(255, 255, 255, 0.6)', fontWeight: '600' },
                footer: { background: '#161d21', color: 'rgba(255, 255, 255, 0.87)', fontWeight: '600' },
                row: { background: '#161d21', color: 'rgba(255, 255, 255, 0.87)', selectedBackground: 'rgba(158, 173, 230, 0.16)', selectedColor: '#9eade6' },
                sortIcon: { selectedColor: '#9eade6' },
                loading: { iconSize: '2rem' },
                columnResize: { color: '#9eade6' },
                filterPanel: { background: '#161d21', color: 'rgba(255, 255, 255, 0.87)', borderRadius: '6px', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)' },
                dragSelection: { background: 'rgba(158, 173, 230, 0.16)' }
            },
            chips: {
                multipleContainer: { focusBorderColor: '#9eade6', focusShadow: '0 0 0 1px #9eade6', invalidBorderColor: '#f78c79', invalidFocusShadow: '0 0 0 1px #9eade6', minHeight: 'calc(35rem / 14 + 4px)' },
                input: { color: 'rgba(255, 255, 255, 0.87)' },
                token: { background: '#263238', borderRadius: '16px', color: 'rgba(255, 255, 255, 0.87)' }
            },
            inputotp: { root: { gap: '0.5rem' }, input: { focusShadow: 'none', invalidBorderColor: '#f78c79', invalidFocusShadow: 'none' } },
            password: {
                panel: { background: '#161d21', borderRadius: '6px', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', color: 'rgba(255, 255, 255, 0.87)', padding: '1rem' },
                meter: { background: '#263238', marginBottom: '0.5rem' },
                input: { focusShadow: 'none', invalidBorderColor: '#f78c79', invalidFocusShadow: 'none' }
            },
            mention: {
                panel: { background: '#161d21', borderRadius: '6px', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', color: 'rgba(255, 255, 255, 0.87)' },
                option: { background: 'transparent', borderRadius: '6px', color: 'rgba(255, 255, 255, 0.87)', selectedBackground: 'rgba(158, 173, 230, 0.16)', selectedColor: '#9eade6' },
                input: { focusShadow: 'none', invalidFocusShadow: 'none' },
                root: { invalidBorderColor: '#f78c79' }
            },
            treeselect: {
                root: { background: '#0e1315', borderRadius: '6px', filledBackground: '#263238', invalidBorderColor: '#f78c79', focusShadow: '0 0 0 1px #9eade6', focusRing: { width: '0px', offset: '0px' } },
                label: { placeholderColor: 'rgba(255, 255, 255, 0.6)', clearance: '1rem' },
                trigger: { color: 'rgba(255, 255, 255, 0.6)', width: '2.857rem' },
                panel: { background: '#161d21', borderRadius: '6px', color: 'rgba(255, 255, 255, 0.87)', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)' },
                header: { background: '#161d21', color: 'rgba(255, 255, 255, 0.87)', padding: '0.5rem 1.5rem' }
            },
            cascadeselect: {
                root: {
                    background: '#0e1315',
                    borderRadius: '6px',
                    filledBackground: '#263238',
                    focusShadow: 'none',
                    focusRing: { width: '0px', offset: '0px' },
                    borderWidth: '2px',
                    invalidBorderColor: '#f78c79',
                    invalidKeyboardOutline: '2px solid {formField.focusBorderColor}'
                },
                label: { placeholderColor: 'rgba(255, 255, 255, 0.6)' },
                trigger: { color: 'rgba(255, 255, 255, 0.6)', width: '2.857rem' },
                panel: { borderWidth: '1px', borderColor: '#263238' },
                option: { selectedColor: '{cascadeselect.option.color}' }
            },
            slider: {
                root: { background: '#263238', borderRadius: '6px', size: '0.286rem' },
                range: { background: '#9eade6' },
                handle: { background: '#263238', borderRadius: '50%', width: '1.143rem', height: '1.143rem', hoverBackground: '#9eade6', hoverBorderColor: '#9eade6' }
            },
            rating: { root: { gap: '0.5rem' }, item: { borderRadius: '50%' }, icon: { activeColor: '#9eade6', hoverColor: '#9eade6' } },
            tooltip: {
                root: { background: '#263238', borderRadius: '6px', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', color: 'rgba(255, 255, 255, 0.87)' },
                text: { padding: '0.5rem 0.75rem' },
                arrow: { color: '#263238' }
            },
            confirmpopup: {
                root: { background: '#161d21', borderRadius: '6px', shadow: '0px 11px 15px -7px rgba(0, 0, 0, 0.2), 0px 24px 38px 3px rgba(0, 0, 0, 0.14), 0px 9px 46px 8px rgba(0, 0, 0, 0.12)', color: 'rgba(255, 255, 255, 0.87)' },
                content: { padding: '1rem' },
                footer: { padding: '0 1rem 1rem 1rem' },
                icon: { size: '1.5rem' },
                arrow: { color: '#161d21' }
            },
            slidemenu: { root: { background: '#161d21', borderRadius: '6px', color: 'rgba(255, 255, 255, 0.87)', padding: '0.5rem 0.5rem' }, backward: { color: 'rgba(255, 255, 255, 0.87)', padding: '0.75rem 1rem' } },
            divider: { root: { horizontalMargin: '1rem 0', verticalMargin: '0 1rem' } },
            fieldset: { root: { background: '#161d21', borderRadius: '6px', color: 'rgba(255, 255, 255, 0.87)' } },
            splitter: { root: { background: '#161d21', borderRadius: '6px', color: 'rgba(255, 255, 255, 0.87)' } },
            tabview: { nav: { background: 'transparent' } },
            toolbar: { root: { background: '#161d21', borderRadius: '6px', gap: '0.5rem', padding: '1rem' } },
            treetable: {
                header: { background: '#161d21', color: 'rgba(255, 255, 255, 0.6)', fontWeight: '600' },
                footer: { background: '#161d21', color: 'rgba(255, 255, 255, 0.87)', fontWeight: '600' },
                columnHeader: { background: '#161d21', color: 'rgba(255, 255, 255, 0.87)', fontWeight: '600' },
                row: { background: '#161d21', color: 'rgba(255, 255, 255, 0.87)', selectedBackground: 'rgba(158, 173, 230, 0.16)', selectedColor: '#9eade6' },
                cell: { borderWidth: '0 0 2px 0' },
                sortIcon: { selectedColor: '#9eade6' },
                loading: { iconSize: '2rem' },
                columnResize: { color: '#9eade6' }
            },
            dataview: {
                header: { background: '#161d21', color: 'rgba(255, 255, 255, 0.6)', fontWeight: '600' },
                footer: { background: '#161d21', color: 'rgba(255, 255, 255, 0.87)', fontWeight: '600' },
                content: { background: '#161d21', color: 'rgba(255, 255, 255, 0.87)' },
                loading: { iconSize: '2rem' }
            },
            datascroller: {
                header: { background: '#161d21', color: 'rgba(255, 255, 255, 0.6)', fontWeight: '600' },
                footer: { background: '#161d21', color: 'rgba(255, 255, 255, 0.87)', fontWeight: '600' },
                content: { background: '#161d21', color: 'rgba(255, 255, 255, 0.87)' }
            },
            tree: { root: { background: '#161d21', color: 'rgba(255, 255, 255, 0.87)', borderRadius: '6px', padding: '1rem' }, loading: { iconSize: '2rem' } },
            orderlist: {
                header: { background: '#161d21', color: 'rgba(255, 255, 255, 0.87)', fontWeight: '600', borderRadius: '6px' },
                list: { background: '#161d21', color: 'rgba(255, 255, 255, 0.87)', padding: '0.5rem 0.5rem' },
                filterContainer: { background: '#161d21', padding: '1rem' }
            },
            picklist: {
                header: { background: '#161d21', color: 'rgba(255, 255, 255, 0.87)', fontWeight: '600', borderRadius: '6px' },
                list: { background: '#161d21', color: 'rgba(255, 255, 255, 0.87)', padding: '0.5rem 0.5rem' },
                filterContainer: { background: '#161d21', padding: '1rem' }
            },
            breadcrumb: { root: { background: '#161d21', borderRadius: '6px', padding: '1rem' } },
            dock: { container: { background: 'rgba(255, 255, 255, 0.1)', borderRadius: '0.5rem', padding: '0.5rem 0.5rem' } },
            menubar: {
                root: { background: '#161d21', color: 'rgba(255, 255, 255, 0.87)', borderRadius: '6px', padding: '0.5rem' },
                item: { color: 'rgba(255, 255, 255, 0.87)', borderRadius: '6px' },
                submenu: { background: '#161d21', padding: '0.5rem 0.5rem', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)' }
            },
            panelmenu: { content: { background: '#161d21', color: 'rgba(255, 255, 255, 0.87)', padding: '0.5rem 0.5rem' }, header: { activeColor: '{primary.color}', activeBackground: '{panelmenu.header.background}' } },
            steps: { connector: { offset: '50%' } },
            badge: {
                root: { background: '#9eade6', color: '#121212', fontSize: '0.75rem', fontWeight: '700', size: '1.5rem' },
                large: { fontSize: '1.125rem', size: '2.25rem' },
                xlarge: { fontSize: '1.5rem', size: '3rem' },
                success: { background: '#cede9c', color: '#0e1315' },
                info: { background: '#35a4cc', color: '#303030' },
                warning: { background: '#ffe08a', color: '#0e1315' },
                danger: { background: '#e693a9', color: '#0e1315' },
                secondary: { background: '#b4bfcd', color: '#0e1315' }
            },
            chip: { root: { background: '#263238', color: 'rgba(255, 255, 255, 0.87)', borderRadius: '16px' }, label: { lineHeight: '1.5' }, image: { size: '2rem' }, removeIcon: { borderRadius: '6px', focusRing: { offset: '0' } } },
            message: {
                root: { borderRadius: '6px', padding: '0.5rem 0.75rem', borderWidth: '2px' },
                icon: { size: '1rem' },
                text: { fontSize: '1rem' },
                success: { background: '#bfd47f', borderColor: '#bfd47f', color: '#0e1315' },
                info: { background: '#a3d7e6', borderColor: '#a3d7e6', color: '#0e1315' },
                warn: { background: '#ff9c3e', borderColor: '#ff9c3e', color: '#0e1315' },
                error: { background: '#e6a3b2', borderColor: '#e6a3b2', color: '#0e1315' }
            },
            messages: {
                root: { borderRadius: '6px', margin: '1rem 0' },
                wrapper: { padding: '1rem 1.5rem' },
                icon: { size: '1.5rem' },
                summary: { fontWeight: '700' },
                closeButton: { background: 'transparent', borderRadius: '50%', size: '2rem' },
                success: { background: '#bfd47f', color: '#0e1315' },
                info: { background: '#a3d7e6', color: '#0e1315' },
                warn: { background: '#ff9c3e', color: '#0e1315' },
                error: { background: '#e6a3b2', color: '#0e1315' }
            },
            toast: {
                message: { borderRadius: '6px', margin: '0 0 1rem 0', shadow: 'none' },
                success: { background: '#bfd47f', color: '#0e1315' },
                info: { background: '#a3d7e6', color: '#0e1315' },
                warn: { background: '#ff9c3e', color: '#0e1315' },
                error: { background: '#e6a3b2', color: '#0e1315' }
            },
            progressbar: { root: { background: '#263238', borderRadius: '6px', height: '1.5rem' }, value: { background: '#9eade6' }, label: { color: '#121212' } },
            skeleton: { root: { background: 'rgba(255, 255, 255, 0.06)', borderRadius: '6px' }, wave: { background: 'linear-gradient(90deg, rgba(255, 255, 255, 0), rgba(255, 255, 255, 0.04), rgba(255, 255, 255, 0))' } },
            tag: {
                root: { background: '#9eade6', color: '#121212', borderRadius: '6px', fontSize: '0.75rem', fontWeight: '700', padding: '0.25rem 0.4rem' },
                icon: { size: '0.75rem' },
                success: { background: '#cede9c', color: '#0e1315' },
                info: { background: '#35a4cc', color: '#ffffff' },
                warning: { background: '#ffe08a', color: '#0e1315' },
                danger: { background: '#e693a9', color: '#0e1315' }
            },
            avatar: { root: { background: '#263238', borderRadius: '6px' }, large: { width: '3rem', height: '3rem', fontSize: '1.5rem', iconSize: '1.5rem' }, xlarge: { width: '4rem', height: '4rem', fontSize: '2rem', iconSize: '2rem' } },
            carousel: { indicators: { padding: '1rem' } },
            galleria: {
                closeButton: { background: 'transparent', color: '#f8f9fa', borderRadius: '50%', size: '4rem' },
                caption: { background: 'rgba(0, 0, 0, 0.5)', color: '#f8f9fa', padding: '1rem' },
                thumbnailContainer: { background: 'rgba(0, 0, 0, 0.9)', padding: '1rem 0.25rem' },
                indicators: { padding: '1rem', onItemBackground: 'rgba(0, 0, 0, 0.5)' },
                mask: { background: 'rgba(0, 0, 0, 0.9)' }
            },
            timeline: { marker: { background: '#161d21', borderRadius: '50%', size: '1rem' }, connector: { color: '#263238', size: '2px' }, content: { horizontalPadding: '1rem 0' }, opposite: { horizontalPadding: '1rem 0' } },
            inplace: { display: { borderRadius: '6px', padding: '0.5rem 0.75rem', hoverBackground: 'rgba(158, 173, 230, 0.08)', hoverColor: 'rgba(255, 255, 255, 0.87)' } },
            terminal: { root: { background: '#161d21', color: 'rgba(255, 255, 255, 0.87)', padding: '1rem' } },
            metergroup: { meterContainer: { background: '#263238', borderRadius: '6px', size: '0.5rem' }, meter: { background: '#9eade6' }, root: { gap: '1rem' } },
            organizationchart: {
                node: { background: '#161d21', color: 'rgba(255, 255, 255, 0.87)', padding: '1rem', selectedBackground: 'rgba(158, 173, 230, 0.16)', selectedColor: '#9eade6' },
                connector: { color: '#263238' },
                toggler: { background: 'inherit', color: 'inherit', borderRadius: '50%' }
            },
            scrolltop: {
                root: {
                    background: 'rgba(158, 173, 230, 0.16)',
                    shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)',
                    hoverBackground: 'rgba(158, 173, 230, 0.3616)',
                    activeBackground: 'rgba(158, 173, 230, 0.16)'
                },
                icon: { color: '#9eade6', size: '1.5rem' }
            },
            speeddial: { mask: { background: 'rgba(0, 0, 0, 0.4)', borderRadius: '6px' } },
            stepper: {
                nav: { padding: '0' },
                header: { padding: '0.5rem' },
                action: { background: 'transparent', borderRadius: '6px' },
                number: { activeBackground: 'rgba(158, 173, 230, 0.16)', activeColor: '#9eade6' },
                title: { activeColor: 'rgba(255, 255, 255, 0.87)' },
                separator: { color: '#263238', size: '2px', horizontalMargin: '1rem', completedColor: '#9eade6', verticalMargin: 'calc(1.75rem + 2px)' },
                panels: { background: '#161d21', color: 'rgba(255, 255, 255, 0.87)', padding: '1rem' },
                content: { background: '#161d21', color: 'rgba(255, 255, 255, 0.87)' }
            },
            floatlabel: { label: { color: 'rgba(255, 255, 255, 0.6)', offsetX: '0.75rem', transitionDuration: '0.3s', invalidColor: '#f78c79', activeColor: '{floatlabel.label.color}', activeFontSize: '12px' } },
            iconfield: { root: { iconOffset: '0.75rem', inputPadding: '2.5rem' } },
            colorpicker: { panel: { background: '#161d21' }, handle: { borderColor: 'rgba(255, 255, 255, 0.87)' } },
            fileupload: { buttonbar: { background: '#161d21', color: 'rgba(255, 255, 255, 0.87)', padding: '1rem', gap: '0.5rem' }, content: { background: '#161d21', color: 'rgba(255, 255, 255, 0.87)', padding: '2rem 1rem' } },
            inputmask: { root: { focusShadow: 'none', invalidBorderColor: '#f78c79', invalidFocusShadow: 'none', placeholderColor: 'rgba(255, 255, 255, 0.6)' } },
            inputtextarea: { root: { focusShadow: 'none', invalidBorderColor: '#f78c79', invalidFocusShadow: 'none' } },
            inputnumber: { input: { focusShadow: 'none', invalidBorderColor: '#f78c79', invalidFocusShadow: 'none', placeholderColor: 'rgba(255, 255, 255, 0.6)' } },
            inputgroup: { addon: { minWidth: '2.857rem', paddingX: '0.75rem', paddingY: '0.5rem' } },
            multistatecheckbox: { root: { invalidBorderColor: '#f78c79' } },
            tristatecheckbox: { root: { invalidBorderColor: '#f78c79' } },
            image: { indicator: { color: '#f8f9fa' }, action: { color: '#f8f9fa', hoverColor: '#f8f9fa', activeColor: '#f8f9fa' }, mask: { color: '#fff' } },
            mobilenav: { mask: { background: 'rgba(0, 0, 0, 0.4)', unstyledBackground: 'rgba(0, 0, 0, 0.4)' } }
        },
        semantic: {
            colorSchemeValue: 'dark',
            typography: { fontFamily: 'Poppins, sans-serif', fontSize: '1rem', componentFontSize: '1rem' },
            spacing: { inline: '0.5rem', content: '1rem' },
            disabledOpacity: '0.4',
            primary: { 500: '#9eade6', color: '#9eade6', contrastColor: '#121212', hoverColor: '#8fa0e2', activeColor: '#7f93de' },
            buttonPalette: { primary: '#121212', primaryActive: '#121212', primaryQuiet: '#9eade6' },
            text: { color: 'rgba(255, 255, 255, 0.87)', mutedColor: 'rgba(255, 255, 255, 0.6)' },
            surface: {
                0: '#0e1315',
                50: '#262b2c',
                100: '#3e4244',
                200: '#565a5b',
                300: '#6e7173',
                400: '#87898a',
                500: '#9fa1a1',
                600: '#b7b8b9',
                700: '#cfd0d0',
                800: '#e7e7e8',
                900: '#ffffff',
                950: '#ffffff',
                ground: '#0e1315',
                section: '#0e1315',
                card: '#161d21',
                overlay: '#161d21',
                border: '#263238'
            },
            overlay: { background: '#161d21', color: 'rgba(255, 255, 255, 0.87)', borderColor: '#263238' },
            selectionSurface: { subtle: '#0e1315', filled: 'rgba(158, 173, 230, 0.08)', hover: 'rgba(158, 173, 230, 0.08)', active: '#263238', selectedText: '#9eade6', selectedBackground: 'rgba(158, 173, 230, 0.16)' },
            focusRing: { width: '1px', color: '#9eade6', shadow: '0 0 0 1px #9eade6' },
            formField: {
                paddingX: '0.75rem',
                paddingY: '0.5rem',
                borderWidth: '2px',
                borderStyle: 'solid',
                borderColor: '#263238',
                color: 'rgba(255, 255, 255, 0.87)',
                background: '#0e1315',
                borderRadius: '6px',
                hoverBorderColor: '#2d3e44',
                focusBorderColor: '#9eade6',
                filledBackground: '#263238'
            }
        },
        primitive: { borderRadius: { sm: '6px', md: '6px', lg: '6px', xl: '6px' } },
        extend: {
            legacyFlex: {
                gray: { 50: '#e7e7e8', 100: '#cfd0d0', 200: '#b7b8b9', 300: '#9fa1a1', 400: '#87898a', 500: '#6e7173', 600: '#565a5b', 700: '#3e4244', 800: '#262b2c', 900: '#0e1315' },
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
                surfaceSection: '#0e1315',
                surfaceHover: 'rgba(158, 173, 230, 0.08)'
            }
        }
    }
};

export default legacyPresetOverrides;
