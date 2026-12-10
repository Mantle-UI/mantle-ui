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
                    paddingX: '1.25rem',
                    paddingY: '0.75rem',
                    background: '{primary.color}',
                    borderWidth: '1px',
                    borderStyle: 'solid',
                    borderColor: '#818cf8',
                    color: '{primary.contrastColor}',
                    hoverBackground: '{primary.hoverColor}',
                    hoverColor: '#030712',
                    activeBackground: '{primary.activeColor}',
                    activeColor: '#030712',
                    fontWeight: 'normal',
                    gap: '0px',
                    iconOnlyWidth: '3rem',
                    iconOnlyPadding: '0.75rem 0',
                    focusShadow: '0 0 0 2px #1c2127, 0 0 0 4px rgba(129, 140, 248, 0.7), 0 1px 2px 0 rgba(0, 0, 0, 0)',
                    focusOutline: '0 none'
                },
                small: { fontSize: '0.875rem', paddingX: '1.09375rem', paddingY: '0.65625rem' },
                large: { fontSize: '1.25rem', paddingX: '1.5625rem', paddingY: '0.9375rem' },
                outlined: { background: 'transparent' },
                quiet: { color: '#818cf8', hoverBackground: 'rgba(129, 140, 248, 0.04)', hoverBorderColor: 'transparent' },
                text: { background: 'transparent', borderColor: 'transparent' },
                secondary: { quietHoverBackground: 'rgba(148, 163, 184, 0.04)', background: '#94a3b8', color: '#020617', hoverBackground: '#cbd5e1', hoverColor: '#020617', activeBackground: '#e2e8f0', activeColor: '#020617', quietColor: '#94a3b8' },
                success: { quietHoverBackground: 'rgba(74, 222, 128, 0.04)', background: '#4ade80', color: '#052e16', hoverBackground: '#86efac', hoverColor: '#052e16', activeBackground: '#bbf7d0', activeColor: '#052e16', quietColor: '#4ade80' },
                info: { quietHoverBackground: 'rgba(56, 189, 248, 0.04)', background: '#38bdf8', color: '#082f49', hoverBackground: '#7dd3fc', hoverColor: '#082f49', activeBackground: '#bae6fd', activeColor: '#082f49', quietColor: '#38bdf8' },
                warning: { quietHoverBackground: 'rgba(251, 146, 60, 0.04)', background: '#fb923c', color: '#431407', hoverBackground: '#fdba74', hoverColor: '#431407', activeBackground: '#fed7aa', activeColor: '#431407', quietColor: '#fb923c' },
                danger: { quietHoverBackground: 'rgba(248, 113, 113, 0.04)', background: '#f87171', color: '#450a0a', hoverBackground: '#fca5a5', hoverColor: '#450a0a', activeBackground: '#fecaca', activeColor: '#450a0a', quietColor: '#f87171' },
                help: { quietHoverBackground: 'rgba(192, 132, 252, 0.04)', background: '#c084fc', color: '#3b0764', hoverBackground: '#d8b4fe', hoverColor: '#3b0764', activeBackground: '#e9d5ff', activeColor: '#3b0764', quietColor: '#c084fc' },
                label: { fontWeight: '700' },
                contrast: { background: '#ffffff', color: '#111827', hoverBackground: '#f3f4f6', hoverColor: '#111827', activeBackground: '#e5e7eb', activeColor: '#111827', quietColor: '#ffffff', quietHoverBackground: 'rgba(255, 255, 255, 0.04)' }
            },
            selectButton: { button: { invalidBorderColor: '#fca5a5' } },
            toggleButton: { root: { invalidBorderColor: '#fca5a5' } },
            inputtext: {
                root: {
                    background: '#111827',
                    borderRadius: '6px',
                    color: 'rgba(255, 255, 255, 0.87)',
                    hoverBorderColor: '#818cf8',
                    focusBorderColor: '#818cf8',
                    focusShadow: '0 0 0 0.2rem rgba(129, 140, 248, 0.2)',
                    filledBackground: '#424b57',
                    invalidBorderColor: '#fca5a5',
                    invalidFocusShadow: '0 0 0 0.2rem rgba(129, 140, 248, 0.2)',
                    placeholderColor: 'rgba(255, 255, 255, 0.6)'
                },
                small: { paddingX: '0.65625rem', paddingY: '0.65625rem', fontSize: '0.875rem' },
                large: { paddingX: '0.9375rem', paddingY: '0.9375rem', fontSize: '1.25rem' }
            },
            dropdown: {
                root: {
                    background: '#111827',
                    borderRadius: '6px',
                    hoverBorderColor: '#818cf8',
                    focusBorderColor: '#818cf8',
                    filledBackground: '#424b57',
                    focusShadow: '0 0 0 0.2rem rgba(129, 140, 248, 0.2)',
                    invalidBorderColor: '#fca5a5',
                    invalidFocusShadow: '0 0 0 0.2rem rgba(129, 140, 248, 0.2)'
                },
                label: { placeholderColor: 'rgba(255, 255, 255, 0.6)' },
                trigger: { color: 'rgba(255, 255, 255, 0.6)', width: '3rem' },
                panel: {
                    background: '#1f2937',
                    color: 'rgba(255, 255, 255, 0.87)',
                    borderRadius: '6px',
                    shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)',
                    listPadding: '0.75rem 0',
                    borderWidth: '1px',
                    borderColor: '#424b57'
                },
                header: { padding: '0.75rem 1.25rem' },
                option: { color: 'rgba(255, 255, 255, 0.87)', padding: '0.75rem 1.25rem', focusBackground: 'rgba(255, 255, 255, 0.03)', selectedBackground: 'rgba(129, 140, 248, 0.16)', selectedFocusBackground: 'rgba(129, 140, 248, 0.24)' },
                optionGroup: { padding: '0.75rem 1.25rem', color: 'rgba(255, 255, 255, 0.87)', background: '#374151', fontWeight: '700' }
            },
            autocomplete: {
                panel: { background: '#1f2937', borderRadius: '6px', color: 'rgba(255, 255, 255, 0.87)', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)' },
                option: {
                    color: 'rgba(255, 255, 255, 0.87)',
                    background: 'transparent',
                    borderRadius: '0',
                    groupColor: 'rgba(255, 255, 255, 0.87)',
                    groupBackground: '#374151',
                    selectedBackground: 'rgba(129, 140, 248, 0.16)',
                    selectedColor: 'rgba(255, 255, 255, 0.87)'
                },
                multipleContainer: {
                    gap: '0.5rem',
                    hoverBorderColor: '#818cf8',
                    focusBorderColor: '#818cf8',
                    focusShadow: '0 0 0 0.2rem rgba(129, 140, 248, 0.2)',
                    invalidBorderColor: '#fca5a5',
                    invalidFocusShadow: '0 0 0 0.2rem rgba(129, 140, 248, 0.2)',
                    joinedInvalidFocusShadow: '{autocomplete.multipleContainer.invalidFocusShadow}'
                },
                multipleInput: { color: 'rgba(255, 255, 255, 0.87)' },
                token: { background: 'rgba(129, 140, 248, 0.16)', borderRadius: '6px', color: 'rgba(255, 255, 255, 0.87)' },
                input: {
                    focusShadow: '0 0 0 0.2rem rgba(129, 140, 248, 0.2)',
                    invalidBorderColor: '#fca5a5',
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
                    background: '#111827',
                    color: 'rgba(255, 255, 255, 0.87)',
                    height: '22px',
                    width: '22px',
                    borderRadius: '6px',
                    checkedBackground: '#818cf8',
                    checkedBorderColor: '#818cf8',
                    checkedHoverBackground: '#c7d2fe',
                    checkedHoverBorderColor: '#c7d2fe',
                    focusBorderColor: '#818cf8',
                    invalidBorderColor: '#fca5a5',
                    invalidHoverBorderColor: 'color-mix(in srgb, {checkbox.root.invalidBorderColor} 92%, black)',
                    invalidCheckedHoverBackground: '{checkbox.root.invalidHoverBorderColor}'
                }
            },
            radiobutton: {
                root: {
                    background: '#111827',
                    color: 'rgba(255, 255, 255, 0.87)',
                    borderRadius: '50%',
                    height: '22px',
                    width: '22px',
                    checkedBackground: '#818cf8',
                    checkedBorderColor: '#818cf8',
                    checkedHoverBackground: '#c7d2fe',
                    checkedHoverBorderColor: '#c7d2fe',
                    focusBorderColor: '#818cf8',
                    invalidBorderColor: '#fca5a5'
                },
                icon: { size: '12px' }
            },
            inputswitch: {
                root: {
                    height: '1.75rem',
                    width: '3rem',
                    background: '#6b7280',
                    borderRadius: '30px',
                    handleBackground: 'rgba(255, 255, 255, 0.6)',
                    checkedBackground: '#818cf8',
                    checkedHandleBackground: '#030712',
                    checkedHoverBackground: '#a5b4fc',
                    invalidBorderColor: '#fca5a5'
                },
                handle: { size: '1.25rem', offset: '0.25rem', borderRadius: '50%', transitionDuration: '0.2s' }
            },
            dialog: {
                root: {
                    borderRadius: '6px',
                    shadow: '0px 11px 15px -7px rgba(0, 0, 0, 0.2), 0px 24px 38px 3px rgba(0, 0, 0, 0.14), 0px 9px 46px 8px rgba(0, 0, 0, 0.12)',
                    borderWidth: '1px',
                    borderStyle: 'solid',
                    borderColor: '#424b57',
                    background: '#1f2937',
                    color: 'rgba(255, 255, 255, 0.87)'
                },
                header: { background: '#1f2937', color: 'rgba(255, 255, 255, 0.87)', padding: '1.5rem' },
                content: { background: '#1f2937', color: 'rgba(255, 255, 255, 0.87)', padding: '0 1.5rem 2rem 1.5rem' },
                footer: { background: '#1f2937', color: 'rgba(255, 255, 255, 0.87)', padding: '0 1.5rem 1.5rem 1.5rem' },
                title: { fontSize: '1.25rem', fontWeight: '700' },
                closeButton: { background: 'transparent', color: 'rgba(255, 255, 255, 0.6)', borderRadius: '50%', size: '2rem', hoverBackground: 'rgba(255, 255, 255, 0.03)', hoverColor: 'rgba(255, 255, 255, 0.87)' },
                mask: { background: 'rgba(0, 0, 0, 0.4)' }
            },
            sidebar: {
                root: { background: '#1f2937', shadow: '0px 11px 15px -7px rgba(0, 0, 0, 0.2), 0px 24px 38px 3px rgba(0, 0, 0, 0.14), 0px 9px 46px 8px rgba(0, 0, 0, 0.12)', color: 'rgba(255, 255, 255, 0.87)', borderRadius: '0' },
                header: { padding: '1.25rem' },
                content: { padding: '0 1.25rem 1.25rem' }
            },
            overlaypanel: {
                root: { background: '#1f2937', borderRadius: '6px', shadow: '0px 11px 15px -7px rgba(0, 0, 0, 0.2), 0px 24px 38px 3px rgba(0, 0, 0, 0.14), 0px 9px 46px 8px rgba(0, 0, 0, 0.12)', color: 'rgba(255, 255, 255, 0.87)' },
                content: { padding: '1.25rem' },
                closeButton: { background: '#818cf8', borderRadius: '50%', color: '#030712', size: '2rem', hoverBackground: '#a5b4fc', hoverColor: '#030712' },
                arrow: { color: '#1f2937' }
            },
            menu: {
                root: { background: '#374151', borderRadius: '6px', color: 'rgba(255, 255, 255, 0.87)', padding: '0.25rem 0' },
                item: { color: 'rgba(255, 255, 255, 0.87)', borderRadius: '0', activeColor: 'rgba(255, 255, 255, 0.87)', activeBackground: 'rgb(61, 71, 86)' },
                separator: { margin: '0.25rem 0' },
                submenuHeader: { background: '#374151', color: 'rgba(255, 255, 255, 0.87)', padding: '0.75rem 1.25rem', fontWeight: '700' },
                icon: { activeColor: 'rgba(255, 255, 255, 0.87)' }
            },
            tieredmenu: {
                root: { background: '#374151', borderRadius: '6px', color: 'rgba(255, 255, 255, 0.87)', padding: '0.25rem 0', width: '12.5rem' },
                item: { color: 'rgba(255, 255, 255, 0.87)', borderRadius: '0', activeColor: 'rgba(255, 255, 255, 0.87)' },
                submenu: { background: '#374151', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', padding: '0.25rem 0' },
                submenuIcon: { size: '0.875rem' },
                separator: { margin: '0.25rem 0' }
            },
            contextmenu: {
                root: { background: '#374151', borderRadius: '6px', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', color: 'rgba(255, 255, 255, 0.87)', padding: '0.25rem 0' },
                item: { color: 'rgba(255, 255, 255, 0.87)', borderRadius: '0', stockActiveColor: '{primary.color}', activeColor: 'initial', expandedColor: '{contextmenu.item.color}' },
                submenu: { background: '#374151', borderRadius: '6px', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', padding: '0.25rem 0' },
                submenuIcon: { size: '0.875rem' },
                separator: { margin: '0.25rem 0' }
            },
            megamenu: {
                root: { background: '#374151', borderRadius: '6px', color: 'rgba(255, 255, 255, 0.87)', padding: '0.5rem' },
                item: {
                    color: 'rgba(255, 255, 255, 0.87)',
                    borderRadius: '0',
                    rootPressedColor: 'rgba(255, 255, 255, 0.87)',
                    rootPressedBackground: 'rgb(61, 71, 86)',
                    activeColor: 'rgba(255, 255, 255, 0.87)',
                    activeBackground: 'rgb(73, 83, 121)',
                    leafPressedColor: 'rgba(255, 255, 255, 0.87)',
                    leafPressedBackground: 'rgb(61, 71, 86)'
                },
                button: { color: 'rgba(255, 255, 255, 0.6)', borderRadius: '50%', size: '2rem' },
                panel: { background: '#374151', color: 'rgba(255, 255, 255, 0.87)', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)' }
            },
            listbox: {
                root: { background: '#1f2937', borderRadius: '6px', color: 'rgba(255, 255, 255, 0.87)', invalidBorderColor: '#fca5a5' },
                option: { hoverBackground: 'rgba(255, 255, 255, 0.03)', hoverColor: 'rgba(255, 255, 255, 0.87)' },
                list: { padding: '0.75rem 0' },
                header: { background: '#1f2937', color: 'rgba(255, 255, 255, 0.87)', padding: '0.75rem 1.25rem' }
            },
            multiselect: {
                panel: { background: '#1f2937', borderRadius: '6px', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', color: 'rgba(255, 255, 255, 0.87)' },
                root: { background: '#111827', borderRadius: '6px', filledBackground: '#424b57', invalidBorderColor: '#fca5a5', focusShadow: '0 0 0 0.2rem rgba(129, 140, 248, 0.2)', focusRing: { width: '0px', offset: '0px' } },
                label: { placeholderColor: 'rgba(255, 255, 255, 0.6)' },
                trigger: { color: 'rgba(255, 255, 255, 0.6)', width: '3rem' },
                list: { padding: '0.75rem 0' },
                header: { background: '#1f2937', color: 'rgba(255, 255, 255, 0.87)', padding: '0.75rem 1.25rem' }
            },
            calendar: {
                panel: { background: '#1f2937', borderRadius: '6px', color: 'rgba(255, 255, 255, 0.87)', padding: '0.5rem' },
                header: { background: '#1f2937', color: 'rgba(255, 255, 255, 0.87)', padding: '0.5rem', fontWeight: '700' },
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
                    selectedBackground: 'rgba(129, 140, 248, 0.16)',
                    selectedColor: 'rgba(255, 255, 255, 0.87)',
                    hoverBackground: 'rgba(255, 255, 255, 0.03)',
                    hoverColor: '{calendar.day.color}',
                    todayHoverColor: '#818cf8',
                    todayBackground: 'transparent',
                    todayColor: '#818cf8'
                },
                timePicker: { padding: '0.5rem' },
                buttonbar: { padding: '1rem 0' },
                input: {
                    focusShadow: '0 0 0 0.2rem rgba(129, 140, 248, 0.2)',
                    focusBorderColor: '#818cf8',
                    invalidBorderColor: '#fca5a5',
                    invalidOpenFocusShadow: '0 0 0 0.2rem rgba(129, 140, 248, 0.2)',
                    invalidOpenFocusBorderColor: '#818cf8',
                    joinedFrameWidth: '0px',
                    joinedFrameFocusShadow: 'none',
                    joinedFrameInvalidFocusShadow: 'none',
                    joinedBorderWidth: '1px',
                    joinedFocusShadow: '{calendar.input.focusShadow}',
                    joinedOpenFocusShadow: '{calendar.input.openFocusShadow}',
                    joinedInvalidOpenFocusShadow: '{calendar.input.openFocusShadow}',
                    joinedInvalidFocusBorderColor: '#818cf8',
                    joinedInvalidFocusShadow: '{calendar.input.invalidOpenFocusShadow}'
                },
                dropdown: { joinedBorderWidth: '1px' }
            },
            card: {
                root: { background: '#1f2937', color: 'rgba(255, 255, 255, 0.87)', borderRadius: '6px', shadow: '0 2px 1px -1px rgba(0, 0, 0, 0.2), 0 1px 1px 0 rgba(0, 0, 0, 0.14), 0 1px 3px 0 rgba(0, 0, 0, 0.12)', borderWidth: '0px' },
                body: { padding: '1.25rem' },
                title: { fontSize: '1.5rem', fontWeight: '700', marginBottom: '0.5rem' },
                subtitle: { fontSize: '1em', fontWeight: '400', marginBottom: '0.5rem' },
                content: { paddingY: '1.25rem' },
                footer: { paddingTop: '1.25rem' }
            },
            panel: { root: { background: '#1f2937', color: 'rgba(255, 255, 255, 0.87)' } },
            paginator: { root: { background: '#1f2937', color: 'rgba(255, 255, 255, 0.6)', borderRadius: '6px' }, current: { color: 'rgba(255, 255, 255, 0.6)' } },
            datatable: {
                columnHeader: { background: '#1f2937', color: 'rgba(255, 255, 255, 0.87)', fontWeight: '700' },
                cell: { borderWidth: '0 0 1px 0', selectedBackground: 'rgba(129, 140, 248, 0.16)', selectedColor: 'rgba(255, 255, 255, 0.87)' },
                header: { background: '#1f2937', color: 'rgba(255, 255, 255, 0.6)', fontWeight: '700' },
                footer: { background: '#1f2937', color: 'rgba(255, 255, 255, 0.87)', fontWeight: '700' },
                row: { background: '#1f2937', color: 'rgba(255, 255, 255, 0.87)', selectedBackground: 'rgba(129, 140, 248, 0.16)', selectedColor: 'rgba(255, 255, 255, 0.87)' },
                sortIcon: { selectedColor: 'rgba(255, 255, 255, 0.87)' },
                loading: { iconSize: '2rem' },
                columnResize: { color: '#818cf8' },
                filterPanel: { background: '#1f2937', color: 'rgba(255, 255, 255, 0.87)', borderRadius: '6px', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)' },
                dragSelection: { background: 'rgba(129, 140, 248, 0.16)' }
            },
            chips: {
                multipleContainer: { focusBorderColor: '#818cf8', focusShadow: '0 0 0 0.2rem rgba(129, 140, 248, 0.2)', invalidBorderColor: '#fca5a5', invalidFocusShadow: '0 0 0 0.2rem rgba(129, 140, 248, 0.2)', minHeight: 'calc(38rem / 14 + 2px)' },
                input: { color: 'rgba(255, 255, 255, 0.87)' },
                token: { background: '#424b57', borderRadius: '16px', color: 'rgba(255, 255, 255, 0.87)' }
            },
            inputotp: { root: { gap: '0.5rem' }, input: { focusShadow: '0 0 0 0.2rem rgba(129, 140, 248, 0.2)', invalidBorderColor: '#fca5a5', invalidFocusShadow: '0 0 0 0.2rem rgba(129, 140, 248, 0.2)' } },
            password: {
                panel: { background: '#1f2937', borderRadius: '6px', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', color: 'rgba(255, 255, 255, 0.87)', padding: '1.25rem' },
                meter: { background: '#424b57', marginBottom: '0.5rem', weakBackground: '#eb9a9c', strongBackground: '#93deac' },
                input: { focusShadow: '0 0 0 0.2rem rgba(129, 140, 248, 0.2)', invalidBorderColor: '#fca5a5', invalidFocusShadow: '0 0 0 0.2rem rgba(129, 140, 248, 0.2)' },
                info: { weakColor: 'currentColor' }
            },
            mention: {
                panel: { background: '#1f2937', borderRadius: '6px', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', color: 'rgba(255, 255, 255, 0.87)' },
                option: { background: 'transparent', borderRadius: '0', color: 'rgba(255, 255, 255, 0.87)', selectedBackground: 'rgba(129, 140, 248, 0.16)', selectedColor: 'rgba(255, 255, 255, 0.87)' },
                input: { focusShadow: '0 0 0 0.2rem rgba(129, 140, 248, 0.2)', invalidFocusShadow: '0 0 0 0.2rem rgba(129, 140, 248, 0.2)' },
                root: { invalidBorderColor: '#fca5a5' }
            },
            treeselect: {
                root: { background: '#111827', borderRadius: '6px', filledBackground: '#424b57', invalidBorderColor: '#fca5a5', focusShadow: '0 0 0 0.2rem rgba(129, 140, 248, 0.2)', focusRing: { width: '0px', offset: '0px' } },
                label: { placeholderColor: 'rgba(255, 255, 255, 0.6)', clearance: '1rem' },
                trigger: { color: 'rgba(255, 255, 255, 0.6)', width: '3rem' },
                panel: { background: '#1f2937', borderRadius: '6px', color: 'rgba(255, 255, 255, 0.87)', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)' },
                header: { background: '#1f2937', color: 'rgba(255, 255, 255, 0.87)', padding: '0.75rem 1.25rem' }
            },
            cascadeselect: {
                root: { background: '#111827', borderRadius: '6px', filledBackground: '#424b57', focusShadow: '0 0 0 0.2rem rgba(129, 140, 248, 0.2)', focusRing: { width: '0px', offset: '0px' }, invalidBorderColor: '#fca5a5' },
                label: { placeholderColor: 'rgba(255, 255, 255, 0.6)' },
                trigger: { color: 'rgba(255, 255, 255, 0.6)', width: '3rem' },
                panel: { borderWidth: '1px', borderColor: '#424b57' }
            },
            slider: {
                root: { background: '#424b57', borderRadius: '6px', size: '0.286rem' },
                range: { background: '#818cf8' },
                handle: { background: '#424b57', borderRadius: '50%', width: '1.143rem', height: '1.143rem', hoverBackground: '#818cf8', hoverBorderColor: '#818cf8' }
            },
            rating: { root: { gap: '0.5rem' }, item: { borderRadius: '50%' }, icon: { activeColor: '#818cf8', hoverColor: '#818cf8' } },
            tooltip: {
                root: { background: '#424b57', borderRadius: '6px', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', color: 'rgba(255, 255, 255, 0.87)' },
                text: { padding: '0.75rem 0.75rem' },
                arrow: { color: '#424b57' }
            },
            confirmpopup: {
                root: { background: '#1f2937', borderRadius: '6px', shadow: '0px 11px 15px -7px rgba(0, 0, 0, 0.2), 0px 24px 38px 3px rgba(0, 0, 0, 0.14), 0px 9px 46px 8px rgba(0, 0, 0, 0.12)', color: 'rgba(255, 255, 255, 0.87)' },
                content: { padding: '1.25rem' },
                footer: { padding: '0 1.25rem 1.25rem 1.25rem' },
                icon: { size: '1.5rem' },
                arrow: { color: '#1f2937' }
            },
            slidemenu: {
                root: { background: '#374151', borderRadius: '6px', color: 'rgba(255, 255, 255, 0.87)', padding: '0.25rem 0' },
                backward: { color: 'rgba(255, 255, 255, 0.87)', padding: '0.75rem 1.25rem' },
                submenuIcon: { activeColor: '{slidemenu.item.color}' }
            },
            divider: { root: { horizontalMargin: '1.25rem 0', verticalMargin: '0 1.25rem' } },
            fieldset: { root: { background: '#1f2937', borderRadius: '6px', color: 'rgba(255, 255, 255, 0.87)' } },
            splitter: { root: { background: '#1f2937', borderRadius: '6px', color: 'rgba(255, 255, 255, 0.87)' } },
            tabview: { nav: { background: 'transparent' } },
            toolbar: { root: { background: '#1f2937', borderRadius: '6px', gap: '0.5rem', padding: '1.25rem' } },
            treetable: {
                header: { background: '#1f2937', color: 'rgba(255, 255, 255, 0.6)', fontWeight: '700' },
                footer: { background: '#1f2937', color: 'rgba(255, 255, 255, 0.87)', fontWeight: '700' },
                columnHeader: { background: '#1f2937', color: 'rgba(255, 255, 255, 0.87)', fontWeight: '700' },
                row: { background: '#1f2937', color: 'rgba(255, 255, 255, 0.87)', selectedBackground: 'rgba(129, 140, 248, 0.16)', selectedColor: 'rgba(255, 255, 255, 0.87)' },
                cell: { borderWidth: '0 0 1px 0' },
                sortIcon: { selectedColor: 'rgba(255, 255, 255, 0.87)' },
                loading: { iconSize: '2rem' },
                columnResize: { color: '#818cf8' }
            },
            dataview: {
                header: { background: '#1f2937', color: 'rgba(255, 255, 255, 0.6)', fontWeight: '700' },
                footer: { background: '#1f2937', color: 'rgba(255, 255, 255, 0.87)', fontWeight: '700' },
                content: { background: '#1f2937', color: 'rgba(255, 255, 255, 0.87)' },
                loading: { iconSize: '2rem' }
            },
            datascroller: {
                header: { background: '#1f2937', color: 'rgba(255, 255, 255, 0.6)', fontWeight: '700' },
                footer: { background: '#1f2937', color: 'rgba(255, 255, 255, 0.87)', fontWeight: '700' },
                content: { background: '#1f2937', color: 'rgba(255, 255, 255, 0.87)' }
            },
            tree: {
                root: { background: '#1f2937', color: 'rgba(255, 255, 255, 0.87)', borderRadius: '6px', padding: '1.25rem' },
                loading: { iconSize: '2rem' },
                node: { dragoverColor: 'rgba(255, 255, 255, 0.87)', dragoverBackground: 'rgba(255, 255, 255, 0.03)' }
            },
            orderlist: {
                header: { background: '#1f2937', color: 'rgba(255, 255, 255, 0.87)', fontWeight: '700', borderRadius: '6px' },
                list: { background: '#1f2937', color: 'rgba(255, 255, 255, 0.87)', padding: '0.75rem 0' },
                filterContainer: { background: '#1f2937', padding: '1.25rem' }
            },
            picklist: {
                header: { background: '#1f2937', color: 'rgba(255, 255, 255, 0.87)', fontWeight: '700', borderRadius: '6px' },
                list: { background: '#1f2937', color: 'rgba(255, 255, 255, 0.87)', padding: '0.75rem 0' },
                filterContainer: { background: '#1f2937', padding: '1.25rem' }
            },
            breadcrumb: { root: { background: '#374151', borderRadius: '6px', padding: '1rem' }, item: { activeColor: 'rgba(255, 255, 255, 0.87)' } },
            dock: { container: { background: 'rgba(255, 255, 255, 0.1)', borderRadius: '0.5rem', padding: '0.5rem 0.5rem' } },
            menubar: {
                root: { background: '#374151', color: 'rgba(255, 255, 255, 0.87)', borderRadius: '6px', padding: '0.5rem' },
                item: { color: 'rgba(255, 255, 255, 0.87)', borderRadius: '0', activeColor: '{menubar.item.color}' },
                submenu: { background: '#374151', padding: '0.25rem 0', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)' }
            },
            panelmenu: {
                content: { background: '#1f2937', color: 'rgba(255, 255, 255, 0.87)', padding: '0.25rem 0' },
                header: { activeColor: '{primary.color}', activeBackground: '{panelmenu.header.background}' },
                item: { activeColor: 'rgba(255, 255, 255, 0.87)' }
            },
            steps: { connector: { offset: '50%' } },
            badge: {
                root: { background: '#818cf8', color: '#030712', fontSize: '0.75rem', fontWeight: '700', size: '1.5rem' },
                large: { fontSize: '1.125rem', size: '2.25rem' },
                xlarge: { fontSize: '1.5rem', size: '3rem' },
                success: { background: '#4ade80', color: '#052e16' },
                info: { background: '#38bdf8', color: '#082f49' },
                warning: { background: '#fb923c', color: '#431407' },
                danger: { background: '#f87171', color: '#450a0a' },
                secondary: { background: '#94a3b8', color: '#020617' }
            },
            chip: { root: { background: '#424b57', color: 'rgba(255, 255, 255, 0.87)', borderRadius: '16px' }, label: { lineHeight: '1.5' }, image: { size: '2.25rem' }, removeIcon: { borderRadius: '6px', focusRing: { offset: '0' } } },
            message: {
                root: { borderRadius: '6px', padding: '0.75rem 0.75rem', borderWidth: '1px' },
                icon: { size: '1rem' },
                text: { fontSize: '1rem' },
                success: { background: 'rgba(16, 185, 129, 0.2)', color: '#6ee7b7', borderColor: '#10b981' },
                info: { background: 'rgba(59, 130, 246, 0.2)', color: '#93c5fd', borderColor: '#3b82f6' },
                warn: { background: 'rgba(234, 179, 8, 0.2)', color: '#fde047', borderColor: '#eab308' },
                error: { background: 'rgba(239, 68, 68, 0.2)', color: '#fca5a5', borderColor: '#ef4444' }
            },
            messages: {
                root: { borderRadius: '6px', margin: '1rem 0' },
                wrapper: { padding: '1.25rem 1.75rem' },
                icon: { size: '1.5rem' },
                summary: { fontWeight: '700' },
                closeButton: { background: 'transparent', borderRadius: '50%', size: '2rem' },
                success: { background: 'rgba(16, 185, 129, 0.2)', color: '#6ee7b7' },
                info: { background: 'rgba(59, 130, 246, 0.2)', color: '#93c5fd' },
                warn: { background: 'rgba(234, 179, 8, 0.2)', color: '#fde047' },
                error: { background: 'rgba(239, 68, 68, 0.2)', color: '#fca5a5' }
            },
            toast: {
                message: { borderRadius: '6px', margin: '0 0 1rem 0', shadow: 'none' },
                success: { background: 'rgba(16, 185, 129, 0.2)', color: '#6ee7b7' },
                info: { background: 'rgba(59, 130, 246, 0.2)', color: '#93c5fd' },
                warn: { background: 'rgba(234, 179, 8, 0.2)', color: '#fde047' },
                error: { background: 'rgba(239, 68, 68, 0.2)', color: '#fca5a5' }
            },
            progressbar: { root: { background: '#424b57', borderRadius: '6px', height: '1.5rem' }, value: { background: '#818cf8' }, label: { color: '#030712' } },
            skeleton: { root: { background: 'rgba(255, 255, 255, 0.06)', borderRadius: '6px' }, wave: { background: 'linear-gradient(90deg, rgba(255, 255, 255, 0), rgba(255, 255, 255, 0.04), rgba(255, 255, 255, 0))' } },
            tag: {
                root: { background: '#818cf8', color: '#030712', borderRadius: '6px', fontSize: '0.75rem', fontWeight: '700', padding: '0.25rem 0.4rem' },
                icon: { size: '0.75rem' },
                success: { background: '#4ade80', color: '#052e16' },
                info: { background: '#38bdf8', color: '#082f49' },
                warning: { background: '#fb923c', color: '#431407' },
                danger: { background: '#f87171', color: '#450a0a' }
            },
            avatar: { root: { background: '#424b57', borderRadius: '6px' }, large: { width: '3rem', height: '3rem', fontSize: '1.5rem', iconSize: '1.5rem' }, xlarge: { width: '4rem', height: '4rem', fontSize: '2rem', iconSize: '2rem' } },
            carousel: { indicators: { padding: '1rem' } },
            galleria: {
                closeButton: { background: 'transparent', color: '#f8f9fa', borderRadius: '50%', size: '4rem' },
                caption: { background: 'rgba(0, 0, 0, 0.5)', color: '#f8f9fa', padding: '1rem' },
                thumbnailContainer: { background: 'rgba(0, 0, 0, 0.9)', padding: '1rem 0.25rem' },
                indicators: { padding: '1rem', onItemBackground: 'rgba(0, 0, 0, 0.5)' },
                mask: { background: 'rgba(0, 0, 0, 0.9)' }
            },
            timeline: { marker: { background: '#030712', borderRadius: '50%', size: '1rem' }, connector: { color: '#424b57', size: '2px' }, content: { horizontalPadding: '1rem 0' }, opposite: { horizontalPadding: '1rem 0' } },
            inplace: { display: { borderRadius: '6px', padding: '0.75rem 0.75rem', hoverBackground: 'rgba(255, 255, 255, 0.03)', hoverColor: 'rgba(255, 255, 255, 0.87)' } },
            terminal: { root: { background: '#1f2937', color: 'rgba(255, 255, 255, 0.87)', padding: '1.25rem' } },
            metergroup: { meterContainer: { background: '#424b57', borderRadius: '6px', size: '0.5rem' }, meter: { background: '#818cf8' }, root: { gap: '1rem' } },
            organizationchart: {
                node: { background: '#1f2937', color: 'rgba(255, 255, 255, 0.87)', padding: '1.25rem', selectedBackground: 'rgba(129, 140, 248, 0.16)', selectedColor: 'rgba(255, 255, 255, 0.87)' },
                connector: { color: '#424b57' },
                toggler: { background: 'inherit', color: 'inherit', borderRadius: '50%' }
            },
            scrolltop: {
                root: {
                    background: 'rgba(129, 140, 248, 0.16)',
                    shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)',
                    hoverBackground: 'rgba(129, 140, 248, 0.3616)',
                    activeBackground: 'rgba(129, 140, 248, 0.16)'
                },
                icon: { color: 'rgba(255, 255, 255, 0.87)', size: '1.5rem' }
            },
            speeddial: { mask: { background: 'rgba(0, 0, 0, 0.4)', borderRadius: '6px' } },
            stepper: {
                nav: { padding: '0' },
                header: { padding: '0.5rem' },
                action: { background: 'transparent', borderRadius: '6px' },
                number: { activeBackground: 'rgba(129, 140, 248, 0.16)', activeColor: 'rgba(255, 255, 255, 0.87)', completedColor: 'rgba(255, 255, 255, 0.87)' },
                title: { activeColor: 'rgba(255, 255, 255, 0.87)' },
                separator: { color: '#424b57', size: '2px', horizontalMargin: '1rem', completedColor: '#818cf8', verticalMargin: 'calc(1.75rem + 2px)' },
                panels: { background: '#1f2937', color: 'rgba(255, 255, 255, 0.87)', padding: '1.25rem' },
                content: { background: '#1f2937', color: 'rgba(255, 255, 255, 0.87)' }
            },
            floatlabel: { label: { color: 'rgba(255, 255, 255, 0.6)', offsetX: '0.75rem', transitionDuration: '0.2s', invalidColor: '#fca5a5', activeColor: '{floatlabel.label.color}', activeFontSize: '12px' } },
            iconfield: { root: { iconOffset: '0.75rem', inputPadding: '2.5rem' } },
            colorpicker: { panel: { background: '#1f2937' }, handle: { borderColor: 'rgba(255, 255, 255, 0.87)' } },
            fileupload: { buttonbar: { background: '#1f2937', color: 'rgba(255, 255, 255, 0.87)', padding: '1.25rem', gap: '0.5rem' }, content: { background: '#1f2937', color: 'rgba(255, 255, 255, 0.87)', padding: '2rem 1rem' } },
            inputmask: { root: { focusShadow: '0 0 0 0.2rem rgba(129, 140, 248, 0.2)', invalidBorderColor: '#fca5a5', invalidFocusShadow: '0 0 0 0.2rem rgba(129, 140, 248, 0.2)', placeholderColor: 'rgba(255, 255, 255, 0.6)' } },
            inputtextarea: { root: { focusShadow: '0 0 0 0.2rem rgba(129, 140, 248, 0.2)', invalidBorderColor: '#fca5a5', invalidFocusShadow: '0 0 0 0.2rem rgba(129, 140, 248, 0.2)' } },
            inputnumber: { input: { focusShadow: '0 0 0 0.2rem rgba(129, 140, 248, 0.2)', invalidBorderColor: '#fca5a5', invalidFocusShadow: '0 0 0 0.2rem rgba(129, 140, 248, 0.2)', placeholderColor: 'rgba(255, 255, 255, 0.6)' } },
            inputgroup: { addon: { minWidth: '3rem', paddingX: '0.75rem', paddingY: '0.75rem' } },
            multistatecheckbox: { root: { invalidBorderColor: '#fca5a5' } },
            tristatecheckbox: { root: { invalidBorderColor: '#fca5a5' } },
            image: { indicator: { color: '#f8f9fa' }, action: { color: '#f8f9fa', hoverColor: '#f8f9fa', activeColor: '#f8f9fa' }, mask: { color: '#fff' } },
            mobilenav: { mask: { background: 'rgba(0, 0, 0, 0.4)', unstyledBackground: 'rgba(0, 0, 0, 0.4)' } },
            accordion: { header: { focusShadow: 'inset 0 0 0 2px {accordion.header.color}' } }
        },
        semantic: {
            colorSchemeValue: 'dark',
            typography: { fontFamily: '"Inter var", sans-serif', fontSize: '1rem', componentFontSize: '1rem', featureSettings: '"cv02", "cv03", "cv04", "cv11"', variationSettings: 'normal' },
            spacing: { inline: '0.5rem', content: '1.25rem' },
            disabledOpacity: '0.4',
            primary: {
                50: '#f7f7fe',
                100: '#dadafc',
                200: '#bcbdf9',
                300: '#9ea0f6',
                400: '#8183f4',
                500: '#6366f1',
                600: '#5457cd',
                700: '#4547a9',
                800: '#363885',
                900: '#282960',
                950: '#282960',
                color: '#818cf8',
                contrastColor: '#030712',
                hoverColor: '#a5b4fc',
                activeColor: '#c7d2fe'
            },
            buttonPalette: { primary: '#030712', primaryActive: '#030712', primaryQuiet: '#818cf8' },
            text: { color: 'rgba(255, 255, 255, 0.87)', mutedColor: 'rgba(255, 255, 255, 0.6)' },
            surface: {
                0: '#111827',
                50: '#1f2937',
                100: '#374151',
                200: '#4b5563',
                300: '#6b7280',
                400: '#9ca3af',
                500: '#d1d5db',
                600: '#e5e7eb',
                700: '#f3f4f6',
                800: '#f9fafb',
                900: '#ffffff',
                950: '#ffffff',
                ground: '#111827',
                section: '#111827',
                card: '#1f2937',
                overlay: '#1f2937',
                border: 'rgba(255, 255, 255, 0.1)'
            },
            overlay: { background: '#1f2937', color: 'rgba(255, 255, 255, 0.87)', borderColor: 'rgba(255, 255, 255, 0.1)' },
            selectionSurface: { subtle: '#111827', filled: 'rgba(255, 255, 255, 0.03)', hover: 'rgba(255, 255, 255, 0.03)', active: '#424b57', selectedText: 'rgba(255, 255, 255, 0.87)', selectedBackground: 'rgba(129, 140, 248, 0.16)' },
            focusRing: { width: '0.2rem', color: 'rgba(129, 140, 248, 0.2)', shadow: '0 0 0 0.2rem rgba(129, 140, 248, 0.2)' },
            formField: {
                paddingX: '0.75rem',
                paddingY: '0.75rem',
                borderWidth: '1px',
                borderStyle: 'solid',
                borderColor: '#424b57',
                color: 'rgba(255, 255, 255, 0.87)',
                background: '#111827',
                borderRadius: '6px',
                hoverBorderColor: '#818cf8',
                focusBorderColor: '#818cf8',
                filledBackground: '#424b57'
            }
        },
        primitive: { borderRadius: { sm: '6px', md: '6px', lg: '6px', xl: '6px' } },
        extend: { legacyFlex: { cyan: { 500: '#06b6d4' } } }
    }
};

export default legacyPresetOverrides;
