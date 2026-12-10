// Generated with scripts/generate-legacy-presets.mjs. Do not edit directly.
const legacyPresetOverrides = {
    colorScheme: 'light',
    tokens: {
        components: {
            button: {
                root: {
                    borderRadius: '0.375rem',
                    fontSize: '1rem',
                    iconGap: '0.5rem',
                    roundedRadius: '2rem',
                    raisedShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
                    paddingX: '1rem',
                    paddingY: '0.75rem',
                    background: '{primary.color}',
                    borderWidth: '1px',
                    borderStyle: 'solid',
                    borderColor: '#4f46e5',
                    color: '{primary.contrastColor}',
                    hoverBackground: '{primary.hoverColor}',
                    hoverColor: '#ffffff',
                    activeBackground: '{primary.activeColor}',
                    activeColor: '#ffffff',
                    fontWeight: 'normal',
                    gap: '0px',
                    iconOnlyWidth: '3rem',
                    iconOnlyPadding: '0.75rem 0',
                    focusShadow: '0 0 0 2px #ffffff, 0 0 0 4px #6366f1, 0 1px 2px 0 rgba(0, 0, 0, 0)',
                    focusOutline: '0 none'
                },
                small: { fontSize: '0.875rem', paddingX: '0.875rem', paddingY: '0.65625rem' },
                large: { fontSize: '1.25rem', paddingX: '1.25rem', paddingY: '0.9375rem' },
                outlined: { background: 'transparent' },
                quiet: { color: '#4f46e5', hoverBackground: 'rgba(79, 70, 229, 0.04)', hoverBorderColor: 'transparent' },
                text: { background: 'transparent', borderColor: 'transparent' },
                secondary: { quietHoverBackground: 'rgba(100, 116, 139, 0.04)', background: '#64748b', color: '#ffffff', hoverBackground: '#475569', hoverColor: '#ffffff', activeBackground: '#475569', activeColor: '#ffffff', quietColor: '#64748b' },
                success: { quietHoverBackground: 'rgba(34, 197, 94, 0.04)', background: '#22c55e', color: '#ffffff', hoverBackground: '#16a34a', hoverColor: '#ffffff', activeBackground: '#16a34a', activeColor: '#ffffff', quietColor: '#22c55e' },
                info: { quietHoverBackground: 'rgba(59, 130, 246, 0.04)', background: '#3b82f6', color: '#ffffff', hoverBackground: '#2563eb', hoverColor: '#ffffff', activeBackground: '#2563eb', activeColor: '#ffffff', quietColor: '#3b82f6' },
                warning: { quietHoverBackground: 'rgba(245, 158, 11, 0.04)', background: '#f59e0b', color: '#ffffff', hoverBackground: '#d97706', hoverColor: '#ffffff', activeBackground: '#d97706', activeColor: '#ffffff', quietColor: '#f59e0b' },
                danger: { quietHoverBackground: 'rgba(239, 68, 68, 0.04)', background: '#ef4444', color: '#ffffff', hoverBackground: '#dc2626', hoverColor: '#ffffff', activeBackground: '#dc2626', activeColor: '#ffffff', quietColor: '#ef4444' },
                help: { quietHoverBackground: 'rgba(168, 85, 247, 0.04)', background: '#a855f7', color: '#ffffff', hoverBackground: '#9333ea', hoverColor: '#ffffff', activeBackground: '#9333ea', activeColor: '#ffffff', quietColor: '#a855f7' },
                label: { fontWeight: '500' },
                link: {
                    color: '#4f46e5',
                    background: 'transparent',
                    borderColor: 'transparent',
                    hoverColor: '#4f46e5',
                    hoverBackground: 'transparent',
                    hoverBorderColor: 'transparent',
                    activeColor: '#4f46e5',
                    activeBackground: 'transparent',
                    activeBorderColor: 'transparent'
                }
            },
            selectButton: {
                button: {
                    invalidBorderColor: '#f0a9a7',
                    invalidKeyboardFocusColor: '#6366f1',
                    selectedBackground: '#4f46e5',
                    selectedBorderColor: '#4f46e5',
                    selectedColor: '#ffffff',
                    selectedHoverBackground: '#4338ca',
                    selectedHoverBorderColor: '#4338ca'
                },
                label: { selectedHoverColor: '#ffffff' }
            },
            toggleButton: {
                root: {
                    invalidBorderColor: '#f0a9a7',
                    invalidKeyboardFocusColor: '#6366f1',
                    selectedBackground: '#4f46e5',
                    selectedBorderColor: '#4f46e5',
                    selectedColor: '#ffffff',
                    selectedHoverBackground: '#4338ca',
                    selectedHoverBorderColor: '#4338ca',
                    selectedHoverColor: '#ffffff'
                },
                icon: { selectedHoverColor: '#ffffff' }
            },
            inputtext: {
                root: {
                    background: '#ffffff',
                    borderRadius: '0.375rem',
                    color: '#3f3f46',
                    hoverBorderColor: '#d4d4d8',
                    focusBorderColor: '#4f46e5',
                    focusShadow: '0 0 0 1px #6366f1',
                    filledBackground: '#fafafa',
                    invalidBorderColor: '#f0a9a7',
                    invalidFocusShadow: '0 0 0 1px #f0a9a7',
                    filledFocusBackground: '#ffffff'
                },
                small: { paddingX: '0.65625rem', paddingY: '0.65625rem', fontSize: '0.875rem' },
                large: { paddingX: '0.9375rem', paddingY: '0.9375rem', fontSize: '1.25rem' }
            },
            dropdown: {
                root: {
                    background: '#ffffff',
                    borderRadius: '0.375rem',
                    hoverBorderColor: '#d4d4d8',
                    focusBorderColor: '#4f46e5',
                    filledBackground: '#fafafa',
                    focusShadow: '0 0 0 1px #6366f1',
                    invalidBorderColor: '#f0a9a7',
                    invalidFocusShadow: '0 0 0 1px #6366f1'
                },
                label: { placeholderColor: '#71717a' },
                trigger: { color: '#71717a', width: '3rem' },
                panel: { color: '#3f3f46', borderRadius: '0.375rem', shadow: '0 0 rgba(0, 0, 0, 0), 0 0 rgba(0, 0, 0, 0), 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)', listPadding: '0.25rem 0' },
                header: { padding: '0.5rem 0.75rem', borderWidth: '0' },
                option: { padding: '0.75rem 1rem', focusBackground: '#f4f4f5', selectedBackground: '#eef2ff', selectedFocusBackground: '#e0e7ff' },
                optionGroup: { padding: '0.75rem 1rem', color: '#3f3f46', background: '#ffffff', fontWeight: '600' }
            },
            autocomplete: {
                panel: { background: '#ffffff', borderRadius: '0.375rem', color: '#3f3f46', shadow: '0 0 rgba(0, 0, 0, 0), 0 0 rgba(0, 0, 0, 0), 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)' },
                option: { color: '#3f3f46', background: 'transparent', borderRadius: '0', groupColor: '#3f3f46', groupBackground: '#ffffff', selectedBackground: '#eef2ff', selectedColor: '#312e81' },
                multipleContainer: {
                    gap: '0.5rem',
                    hoverBorderColor: '#d4d4d8',
                    focusBorderColor: '#4f46e5',
                    focusShadow: '0 0 0 1px #6366f1',
                    invalidBorderColor: '#f0a9a7',
                    invalidFocusShadow: '0 0 0 1px #6366f1',
                    joinedInvalidFocusShadow: '{autocomplete.multipleContainer.invalidFocusShadow}'
                },
                multipleInput: { color: '#3f3f46' },
                token: { background: '#eef2ff', borderRadius: '0.375rem', color: '#312e81' },
                input: {
                    focusShadow: '0 0 0 1px #6366f1',
                    invalidBorderColor: '#f0a9a7',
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
                    color: '#3f3f46',
                    height: '16px',
                    width: '16px',
                    borderRadius: '0.25rem',
                    checkedBackground: '#4f46e5',
                    checkedBorderColor: '#4f46e5',
                    checkedHoverBackground: '#4f46e5',
                    checkedHoverBorderColor: '#4f46e5',
                    focusBorderColor: '#4f46e5',
                    invalidBorderColor: '#f0a9a7',
                    invalidHoverBorderColor: 'color-mix(in srgb, {checkbox.root.invalidBorderColor} 92%, black)',
                    invalidCheckedHoverBackground: '{checkbox.root.invalidHoverBorderColor}',
                    invalidKeyboardFocusColor: '#6366f1',
                    invalidCheckedColor: '#18181b'
                }
            },
            radiobutton: {
                root: {
                    background: '#ffffff',
                    color: '#3f3f46',
                    borderRadius: '50%',
                    height: '16px',
                    width: '16px',
                    checkedBackground: '#4f46e5',
                    checkedBorderColor: '#4f46e5',
                    checkedHoverBackground: '#4f46e5',
                    checkedHoverBorderColor: '#4f46e5',
                    focusBorderColor: '#4f46e5',
                    invalidBorderColor: '#f0a9a7'
                },
                icon: { size: '6px' }
            },
            inputswitch: {
                root: {
                    height: '1.75rem',
                    width: '3rem',
                    background: '#d4d4d8',
                    borderRadius: '30px',
                    handleBackground: '#ffffff',
                    checkedBackground: '#4f46e5',
                    checkedHandleBackground: '#ffffff',
                    checkedHoverBackground: '#4338ca',
                    invalidBorderColor: '#f0a9a7',
                    invalidKeyboardFocusColor: '#6366f1'
                },
                handle: { size: '1.25rem', offset: '0.25rem', borderRadius: '50%', transitionDuration: '0.2s' }
            },
            dialog: {
                root: { borderRadius: '0.375rem', shadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)', borderWidth: '0', borderStyle: 'none', borderColor: 'currentColor', background: '#ffffff', color: '#3f3f46' },
                header: { background: '#ffffff', color: '#3f3f46', padding: '1.5rem' },
                content: { background: '#ffffff', color: '#3f3f46', padding: '0 1.5rem 1.5rem 1.5rem' },
                footer: { background: '#ffffff', color: '#3f3f46', padding: '0 1.5rem 1.5rem 1.5rem' },
                title: { fontSize: '1.5rem', fontWeight: '600' },
                closeButton: { background: 'transparent', color: '#71717a', borderRadius: '50%', size: '2rem', hoverBackground: '#f4f4f5', hoverColor: '#18181b' },
                mask: { background: 'rgba(0, 0, 0, 0.4)' }
            },
            sidebar: {
                root: { background: '#ffffff', shadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)', color: '#3f3f46', borderRadius: '0' },
                header: { padding: '1.25rem' },
                content: { padding: '0 1.25rem 1.25rem' }
            },
            overlaypanel: {
                root: { background: '#ffffff', borderRadius: '0.375rem', shadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)', color: '#3f3f46' },
                content: { padding: '1.25rem' },
                closeButton: { background: '#4f46e5', borderRadius: '50%', color: '#ffffff', size: '2rem', hoverBackground: '#4338ca', hoverColor: '#ffffff' },
                arrow: { color: '#ffffff' }
            },
            menu: {
                root: { background: '#ffffff', borderRadius: '0.375rem', color: '#3f3f46', padding: '0.25rem 0' },
                item: { color: '#3f3f46', borderRadius: '0' },
                separator: { margin: '0.25rem 0' },
                submenuHeader: { background: '#ffffff', color: '#3f3f46', padding: '0.75rem 1rem', fontWeight: '600' }
            },
            tieredmenu: {
                root: { background: '#ffffff', borderRadius: '0.375rem', color: '#3f3f46', padding: '0.25rem 0', width: '12.5rem' },
                item: { color: '#3f3f46', borderRadius: '0' },
                submenu: { background: '#ffffff', shadow: '0 0 rgba(0, 0, 0, 0), 0 0 rgba(0, 0, 0, 0), 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)', padding: '0.25rem 0' },
                submenuIcon: { size: '0.875rem' },
                separator: { margin: '0.25rem 0' }
            },
            contextmenu: {
                root: { background: '#ffffff', borderRadius: '0.375rem', shadow: '0 0 rgba(0, 0, 0, 0), 0 0 rgba(0, 0, 0, 0), 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)', color: '#3f3f46', padding: '0.25rem 0' },
                item: { color: '#3f3f46', borderRadius: '0' },
                submenu: { background: '#ffffff', borderRadius: '0.375rem', shadow: '0 0 rgba(0, 0, 0, 0), 0 0 rgba(0, 0, 0, 0), 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)', padding: '0.25rem 0' },
                submenuIcon: { size: '0.875rem' },
                separator: { margin: '0.25rem 0' }
            },
            megamenu: {
                root: { background: '#fafafa', borderRadius: '0.375rem', color: '#3f3f46', padding: '1rem' },
                item: { color: '#3f3f46', borderRadius: '0' },
                button: { color: '#71717a', borderRadius: '50%', size: '2rem' },
                panel: { background: '#ffffff', color: '#3f3f46', shadow: '0 0 rgba(0, 0, 0, 0), 0 0 rgba(0, 0, 0, 0), 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)' }
            },
            listbox: {
                root: { background: '#ffffff', borderRadius: '0.375rem', color: '#3f3f46', invalidBorderColor: '#f0a9a7' },
                option: { hoverBackground: '#f4f4f5', hoverColor: '#18181b' },
                list: { padding: '0.25rem 0' },
                header: { background: '#fafafa', color: '#3f3f46', padding: '0.5rem 0.75rem' }
            },
            multiselect: {
                panel: { background: '#ffffff', borderRadius: '0.375rem', shadow: '0 0 rgba(0, 0, 0, 0), 0 0 rgba(0, 0, 0, 0), 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)', color: '#3f3f46' },
                root: { background: '#ffffff', borderRadius: '0.375rem', filledBackground: '#fafafa', invalidBorderColor: '#f0a9a7', focusShadow: '0 0 0 1px #6366f1', focusRing: { width: '0px', offset: '0px' } },
                label: { placeholderColor: '#71717a' },
                trigger: { color: '#71717a', width: '3rem' },
                list: { padding: '0.25rem 0' },
                header: { background: '#fafafa', color: '#3f3f46', padding: '0.5rem 0.75rem' }
            },
            calendar: {
                panel: { background: '#ffffff', borderRadius: '0.375rem', color: '#3f3f46', padding: '0.5rem' },
                header: { background: '#ffffff', color: '#3f3f46', padding: '0.5rem', fontWeight: '600' },
                navigationButton: {
                    color: '#71717a',
                    size: '2rem',
                    borderRadius: '50%',
                    hoverColor: '#18181b',
                    hoverBackground: '#f4f4f5',
                    overlayActiveColor: '{calendar.navigationButton.hoverColor}',
                    overlayActiveBackground: '{calendar.navigationButton.hoverBackground}'
                },
                grid: { headerPadding: '0.5rem', cellPadding: '0.5rem', compactHeaderPadding: '0', compactCellPadding: '0' },
                day: { size: '2.5rem', borderRadius: '50%', selectedBackground: '#eef2ff', selectedColor: '#312e81', hoverBackground: '#f4f4f5', hoverColor: '{calendar.day.color}', todayHoverColor: '#3f3f46' },
                timePicker: { padding: '0.5rem' },
                buttonbar: { padding: '1rem 0' },
                input: {
                    focusShadow: '0 0 0 1px #6366f1',
                    focusBorderColor: '#4f46e5',
                    restShadow: '0 0 rgba(0, 0, 0, 0), 0 0 rgba(0, 0, 0, 0), 0 1px 2px 0 rgba(0, 0, 0, 0.05)',
                    invalidBorderColor: '#f0a9a7',
                    invalidOpenFocusShadow: '0 0 0 1px #6366f1',
                    invalidOpenFocusBorderColor: '#4f46e5',
                    joinedFrameWidth: '0px',
                    joinedFrameFocusShadow: 'none',
                    joinedFrameInvalidFocusShadow: 'none',
                    joinedBorderWidth: '1px',
                    joinedFocusShadow: '{calendar.input.focusShadow}',
                    joinedOpenFocusShadow: '{calendar.input.openFocusShadow}',
                    joinedInvalidOpenFocusShadow: '{calendar.input.openFocusShadow}',
                    joinedInvalidFocusBorderColor: '#4f46e5',
                    joinedInvalidFocusShadow: '{calendar.input.invalidOpenFocusShadow}'
                },
                dropdown: { joinedBorderWidth: '1px' }
            },
            card: {
                root: { background: '#ffffff', color: '#3f3f46', borderRadius: '0.375rem', shadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)', borderWidth: '0px' },
                body: { padding: '1.25rem' },
                title: { fontSize: '1.5rem', fontWeight: '700', marginBottom: '0.5rem' },
                subtitle: { fontSize: '1em', fontWeight: '400', marginBottom: '0.5rem' },
                content: { paddingY: '1.25rem' },
                footer: { paddingTop: '1.25rem' }
            },
            panel: { root: { color: '#3f3f46' } },
            paginator: { root: { background: '#ffffff', color: '#71717a', borderRadius: '0.375rem' }, current: { color: '#71717a' } },
            datatable: {
                columnHeader: { background: '#fafafa', color: '#6b7280', fontWeight: '500' },
                cell: { borderWidth: '0 0 1px 0', selectedBackground: '#eef2ff', selectedColor: '#312e81' },
                header: { background: '#fafafa', color: '#3f3f46', fontWeight: '600' },
                footer: { background: '#fafafa', color: '#3f3f46', fontWeight: '600' },
                row: { background: '#ffffff', color: '#3f3f46', selectedBackground: '#eef2ff', selectedColor: '#312e81' },
                sortIcon: { selectedColor: '#4f46e5' },
                loading: { iconSize: '2rem' },
                columnResize: { color: '#4f46e5' },
                filterPanel: { background: '#ffffff', color: '#3f3f46', borderRadius: '0.375rem', shadow: '0 0 rgba(0, 0, 0, 0), 0 0 rgba(0, 0, 0, 0), 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)' },
                dragSelection: { background: 'rgba(79, 70, 229, 0.16)' }
            },
            chips: {
                multipleContainer: { focusBorderColor: '#4f46e5', focusShadow: '0 0 0 1px #6366f1', invalidBorderColor: '#f0a9a7', invalidFocusShadow: '0 0 0 1px #6366f1', minHeight: 'calc(38rem / 14 + 2px)' },
                input: { color: '#3f3f46' },
                token: { background: '#e5e7eb', borderRadius: '16px', color: '#3f3f46' }
            },
            inputotp: { root: { gap: '0.5rem' }, input: { focusShadow: '0 0 0 1px #6366f1', invalidBorderColor: '#f0a9a7', invalidFocusShadow: '0 0 0 1px #f0a9a7' } },
            password: {
                panel: { background: '#ffffff', borderRadius: '0.375rem', shadow: '0 0 rgba(0, 0, 0, 0), 0 0 rgba(0, 0, 0, 0), 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)', color: '#3f3f46', padding: '1.25rem' },
                meter: { background: '#e5e7eb', marginBottom: '0.5rem' },
                input: { focusShadow: '0 0 0 1px #6366f1', invalidBorderColor: '#f0a9a7', invalidFocusShadow: '0 0 0 1px #f0a9a7' },
                info: { weakColor: 'currentColor', mediumColor: 'currentColor' }
            },
            mention: {
                panel: { background: '#ffffff', borderRadius: '0.375rem', shadow: '0 0 rgba(0, 0, 0, 0), 0 0 rgba(0, 0, 0, 0), 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)', color: '#3f3f46' },
                option: { background: 'transparent', borderRadius: '0', color: '#3f3f46', selectedBackground: '#eef2ff', selectedColor: '#312e81' },
                input: { focusShadow: '0 0 0 1px #6366f1', invalidFocusShadow: '0 0 0 1px #f0a9a7' },
                root: { invalidBorderColor: '#f0a9a7' }
            },
            treeselect: {
                root: { background: '#ffffff', borderRadius: '0.375rem', filledBackground: '#fafafa', invalidBorderColor: '#f0a9a7', focusShadow: '0 0 0 1px #6366f1', focusRing: { width: '0px', offset: '0px' } },
                label: { placeholderColor: '#71717a', clearance: '1rem' },
                trigger: { color: '#71717a', width: '3rem' },
                panel: { background: '#ffffff', borderRadius: '0.375rem', color: '#3f3f46', shadow: '0 0 rgba(0, 0, 0, 0), 0 0 rgba(0, 0, 0, 0), 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)' },
                header: { background: '#fafafa', color: '#3f3f46', padding: '0.5rem 0.75rem' }
            },
            cascadeselect: {
                root: { background: '#ffffff', borderRadius: '0.375rem', filledBackground: '#fafafa', focusShadow: '0 0 0 1px #6366f1', focusRing: { width: '0px', offset: '0px' }, invalidBorderColor: '#f0a9a7' },
                label: { placeholderColor: '#71717a' },
                trigger: { color: '#71717a', width: '3rem' },
                panel: { borderWidth: '0px' }
            },
            slider: {
                root: { background: '#e5e7eb', borderRadius: '0.375rem', size: '0.286rem' },
                range: { background: '#4f46e5' },
                handle: { background: '#ffffff', borderRadius: '50%', width: '1.143rem', height: '1.143rem', hoverBackground: '#4f46e5', hoverBorderColor: '#4f46e5' }
            },
            rating: { root: { gap: '0.5rem' }, item: { borderRadius: '50%' }, icon: { activeColor: '#4f46e5', hoverColor: '#4f46e5' } },
            tooltip: {
                root: { background: '#3f3f46', borderRadius: '0.375rem', shadow: '0 0 rgba(0, 0, 0, 0), 0 0 rgba(0, 0, 0, 0), 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)', color: '#ffffff' },
                text: { padding: '0.75rem 0.75rem' },
                arrow: { color: '#3f3f46' }
            },
            confirmpopup: {
                root: { background: '#ffffff', borderRadius: '0.375rem', shadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)', color: '#3f3f46' },
                content: { padding: '1.25rem' },
                footer: { padding: '0 1rem 1rem 1rem' },
                icon: { size: '1.5rem' },
                arrow: { color: '#ffffff' }
            },
            slidemenu: { root: { background: '#ffffff', borderRadius: '0.375rem', color: '#3f3f46', padding: '0.25rem 0' }, backward: { color: '#3f3f46', padding: '0.75rem 1rem' } },
            divider: { root: { horizontalMargin: '1rem 0', verticalMargin: '0 1rem' } },
            fieldset: { root: { background: '#ffffff', borderRadius: '0.375rem', color: '#3f3f46' } },
            splitter: { root: { background: '#ffffff', borderRadius: '0.375rem', color: '#3f3f46' } },
            tabview: { nav: { background: '#ffffff' } },
            toolbar: { root: { background: '#fafafa', borderRadius: '0.375rem', gap: '0.5rem', padding: '1.25rem' } },
            treetable: {
                header: { background: '#fafafa', color: '#3f3f46', fontWeight: '600' },
                footer: { background: '#fafafa', color: '#3f3f46', fontWeight: '600' },
                columnHeader: { background: '#fafafa', color: '#6b7280', fontWeight: '500' },
                row: { background: '#ffffff', color: '#3f3f46', selectedBackground: '#eef2ff', selectedColor: '#312e81' },
                cell: { borderWidth: '0 0 1px 0' },
                sortIcon: { selectedColor: '#4f46e5' },
                loading: { iconSize: '2rem' },
                columnResize: { color: '#4f46e5' }
            },
            dataview: {
                header: { background: '#fafafa', color: '#3f3f46', fontWeight: '600' },
                footer: { background: '#fafafa', color: '#3f3f46', fontWeight: '600' },
                content: { background: '#ffffff', color: '#3f3f46' },
                loading: { iconSize: '2rem' }
            },
            datascroller: { header: { background: '#fafafa', color: '#3f3f46', fontWeight: '600' }, footer: { background: '#fafafa', color: '#3f3f46', fontWeight: '600' }, content: { background: '#ffffff', color: '#3f3f46' } },
            tree: { root: { background: '#ffffff', color: '#3f3f46', borderRadius: '0.375rem', padding: '1.25rem' }, loading: { iconSize: '2rem' }, node: { dragoverColor: '#18181b', dragoverBackground: '#f4f4f5' } },
            orderlist: {
                header: { background: '#fafafa', color: '#3f3f46', fontWeight: '700', borderRadius: '0.375rem' },
                list: { background: '#ffffff', color: '#3f3f46', padding: '0.25rem 0' },
                filterContainer: { background: '#ffffff', padding: '1.25rem' }
            },
            picklist: {
                header: { background: '#fafafa', color: '#3f3f46', fontWeight: '700', borderRadius: '0.375rem' },
                list: { background: '#ffffff', color: '#3f3f46', padding: '0.25rem 0' },
                filterContainer: { background: '#ffffff', padding: '1.25rem' }
            },
            breadcrumb: { root: { background: '#ffffff', borderRadius: '0.375rem', padding: '1rem' } },
            dock: { container: { background: 'rgba(255, 255, 255, 0.1)', borderRadius: '0.5rem', padding: '0.5rem 0.5rem' } },
            menubar: {
                root: { background: '#fafafa', color: '#3f3f46', borderRadius: '0.375rem', padding: '1rem' },
                item: { color: '#3f3f46', borderRadius: '0' },
                submenu: { background: '#ffffff', padding: '0.25rem 0', shadow: '0 0 rgba(0, 0, 0, 0), 0 0 rgba(0, 0, 0, 0), 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)' }
            },
            panelmenu: { content: { background: '#ffffff', color: '#3f3f46', padding: '0.25rem 0' } },
            steps: { connector: { offset: '50%' } },
            badge: {
                root: { background: '#4f46e5', color: '#ffffff', fontSize: '0.75rem', fontWeight: '700', size: '1.5rem' },
                large: { fontSize: '1.125rem', size: '2.25rem' },
                xlarge: { fontSize: '1.5rem', size: '3rem' },
                success: { background: '#22c55e', color: '#404040' },
                info: { background: '#3b82f6', color: '#1c1c1c' },
                warning: { background: '#f59e0b', color: '#424242' },
                danger: { background: '#ef4444', color: '#1a1a1a' },
                secondary: { background: '#64748b', color: '#ffffff' }
            },
            chip: { root: { background: '#e5e7eb', color: '#3f3f46', borderRadius: '16px' }, label: { lineHeight: '1.5' }, image: { size: '2.25rem' }, removeIcon: { borderRadius: '0.375rem', focusRing: { offset: '0' } } },
            message: {
                root: { borderRadius: '0.375rem', padding: '0.75rem 0.75rem', borderWidth: '0px' },
                icon: { size: '1rem' },
                text: { fontSize: '1rem' },
                success: { background: '#ecfdf5', color: '#059669', borderColor: '#059669' },
                info: { background: '#eff6ff', color: '#2563eb', borderColor: '#2563eb' },
                warn: { background: '#fef3c7', color: '#d97706', borderColor: '#d97706' },
                error: { background: '#fef3c7', color: '#dc2626', borderColor: '#dc2626' }
            },
            messages: {
                root: { borderRadius: '0.375rem', margin: '1rem 0' },
                wrapper: { padding: '1.25rem 1.75rem' },
                icon: { size: '1.5rem' },
                summary: { fontWeight: '700' },
                closeButton: { background: 'transparent', borderRadius: '50%', size: '2rem', activeBackground: 'initial', hoverBackground: 'initial' },
                success: { background: '#ecfdf5', color: '#059669', closeButton: { activeBackground: 'rgba(255, 255, 255, 0.5)' } },
                info: { background: '#eff6ff', color: '#2563eb' },
                warn: { background: '#fef3c7', color: '#d97706', closeButton: { activeBackground: 'rgba(255, 255, 255, 0.5)', hoverBackground: 'rgba(255, 255, 255, 0.5)' } },
                error: { background: '#fef3c7', color: '#dc2626' }
            },
            toast: {
                message: { borderRadius: '0.375rem', margin: '0 0 1rem 0', shadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)' },
                success: { background: '#ecfdf5', color: '#059669', closeButton: { activeBackground: 'rgba(255, 255, 255, 0.5)' } },
                info: { background: '#eff6ff', color: '#2563eb' },
                warn: { background: '#fef3c7', color: '#d97706', closeButton: { hoverBackground: 'rgba(255, 255, 255, 0.5)', activeBackground: 'rgba(255, 255, 255, 0.5)' } },
                error: { background: '#fef3c7', color: '#dc2626' },
                closeButton: { hoverBackground: 'initial', activeBackground: 'initial' }
            },
            progressbar: { root: { background: '#e5e7eb', borderRadius: '0.375rem', height: '1.5rem' }, value: { background: '#4f46e5' }, label: { color: '#ffffff' } },
            skeleton: { root: { background: '#f4f4f5', borderRadius: '0.375rem' }, wave: { background: 'linear-gradient(90deg, rgba(255, 255, 255, 0), rgba(255, 255, 255, 0.4), rgba(255, 255, 255, 0))' } },
            tag: {
                root: { background: '#4f46e5', color: '#ffffff', borderRadius: '0.375rem', fontSize: '0.75rem', fontWeight: '700', padding: '0.25rem 0.4rem' },
                icon: { size: '0.75rem' },
                success: { background: '#22c55e', color: '#ffffff' },
                info: { background: '#3b82f6', color: '#ffffff' },
                warning: { background: '#f59e0b', color: '#ffffff' },
                danger: { background: '#ef4444', color: '#ffffff' }
            },
            avatar: { root: { background: '#e5e7eb', borderRadius: '0.375rem' }, large: { width: '3rem', height: '3rem', fontSize: '1.5rem', iconSize: '1.5rem' }, xlarge: { width: '4rem', height: '4rem', fontSize: '2rem', iconSize: '2rem' } },
            carousel: { indicators: { padding: '1rem' } },
            galleria: {
                closeButton: { background: 'transparent', color: '#fafafa', borderRadius: '50%', size: '4rem' },
                caption: { background: 'rgba(0, 0, 0, 0.5)', color: '#fafafa', padding: '1rem' },
                thumbnailContainer: { background: 'rgba(0, 0, 0, 0.9)', padding: '1rem 0.25rem' },
                indicators: { padding: '1rem', onItemBackground: 'rgba(0, 0, 0, 0.5)' },
                mask: { background: 'rgba(0, 0, 0, 0.9)' }
            },
            timeline: { marker: { background: '#ffffff', borderRadius: '50%', size: '1rem' }, connector: { color: '#e5e7eb', size: '2px' }, content: { horizontalPadding: '1rem 0' }, opposite: { horizontalPadding: '1rem 0' } },
            inplace: { display: { borderRadius: '0.375rem', padding: '0.75rem 0.75rem', hoverBackground: '#f4f4f5', hoverColor: '#18181b' } },
            terminal: { root: { background: '#ffffff', color: '#3f3f46', padding: '1.25rem' } },
            metergroup: { meterContainer: { background: '#e5e7eb', borderRadius: '0.375rem', size: '0.5rem' }, meter: { background: '#4f46e5' }, root: { gap: '1rem' } },
            organizationchart: {
                node: { background: '#ffffff', color: '#3f3f46', padding: '1.25rem', selectedBackground: '#eef2ff', selectedColor: '#312e81' },
                connector: { color: '#e5e7eb' },
                toggler: { background: 'inherit', color: 'inherit', borderRadius: '50%' }
            },
            scrolltop: { root: { background: 'rgba(0, 0, 0, 0.7)', shadow: '0 0 rgba(0, 0, 0, 0), 0 0 rgba(0, 0, 0, 0), 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)' }, icon: { color: '#fafafa', size: '1.5rem' } },
            speeddial: { mask: { background: 'rgba(0, 0, 0, 0.4)', borderRadius: '0.375rem' } },
            stepper: {
                nav: { padding: '0' },
                header: { padding: '0.5rem' },
                action: { background: '#ffffff', borderRadius: '0.375rem' },
                number: { activeBackground: '#eef2ff', activeColor: '#312e81' },
                title: { activeColor: '#3f3f46' },
                separator: { color: '#e5e7eb', size: '2px', horizontalMargin: '1rem', completedColor: '#4f46e5', verticalMargin: 'calc(1.75rem + 2px)' },
                panels: { background: '#ffffff', color: '#3f3f46', padding: '1.25rem' },
                content: { background: '#ffffff', color: '#3f3f46' }
            },
            floatlabel: { label: { color: '#71717a', offsetX: '0.75rem', transitionDuration: '0.2s', invalidColor: '#f0a9a7', activeColor: '{floatlabel.label.color}', activeFontSize: '12px' } },
            iconfield: { root: { iconOffset: '0.75rem', inputPadding: '2.5rem' } },
            colorpicker: { panel: { background: '#27272a' }, handle: { borderColor: '#ffffff' }, alpha: { color: '#fff' } },
            fileupload: { buttonbar: { background: '#fafafa', color: '#3f3f46', padding: '1.25rem', gap: '0.5rem' }, content: { background: '#ffffff', color: '#3f3f46', padding: '2rem 1rem' } },
            inputmask: { root: { focusShadow: '0 0 0 1px #6366f1', invalidBorderColor: '#f0a9a7', invalidFocusShadow: '0 0 0 1px #f0a9a7', filledFocusBackground: '#ffffff' } },
            inputtextarea: { root: { focusShadow: '0 0 0 1px #6366f1', invalidBorderColor: '#f0a9a7', invalidFocusShadow: '0 0 0 1px #f0a9a7' } },
            inputnumber: { input: { focusShadow: '0 0 0 1px #6366f1', invalidBorderColor: '#f0a9a7', invalidFocusShadow: '0 0 0 1px #6366f1', filledFocusBackground: '#ffffff' } },
            inputgroup: { addon: { minWidth: '3rem', paddingX: '0.75rem', paddingY: '0.75rem' } },
            multistatecheckbox: { root: { invalidBorderColor: '#f0a9a7' } },
            tristatecheckbox: { root: { invalidBorderColor: '#f0a9a7' } },
            mobilenav: { mask: { unstyledBackground: 'rgba(0, 0, 0, 0.4)' } },
            tabmenu: { item: { hoverColor: 'rgb(113, 113, 122)', hoverBackground: 'rgb(255, 255, 255)', focusColor: 'rgb(113, 113, 122)', focusBackground: 'rgb(255, 255, 255)' } },
            accordion: { header: { focusColor: '{focusRing.color}' } }
        },
        semantic: {
            colorSchemeValue: 'light',
            typography: {
                fontFamily: 'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji"',
                fontSize: '1rem',
                componentFontSize: '1rem'
            },
            spacing: { inline: '0.5rem', content: '1.25rem' },
            disabledOpacity: '0.6',
            primary: { 500: '#4f46e5', color: '#4f46e5', contrastColor: '#ffffff', hoverColor: '#4338ca', activeColor: '#4338ca' },
            buttonPalette: { primary: '#ffffff', primaryActive: '#ffffff', primaryQuiet: '#4f46e5' },
            text: { color: '#3f3f46', mutedColor: '#71717a' },
            surface: {
                0: '#ffffff',
                50: '#fafafa',
                100: '#f4f4f5',
                200: '#e4e4e7',
                300: '#d4d4d8',
                400: '#a1a1aa',
                500: '#71717a',
                600: '#52525b',
                700: '#3f3f46',
                800: '#27272a',
                900: '#18181b',
                950: '#18181b',
                ground: '#fafafa',
                section: '#ffffff',
                card: '#ffffff',
                overlay: '#ffffff',
                border: '#e5e7eb'
            },
            overlay: { background: '#ffffff', color: '#3f3f46', borderColor: '#e5e7eb' },
            selectionSurface: { subtle: '#fafafa', filled: '#f4f4f5', hover: '#f4f4f5', active: '#e5e7eb', selectedText: '#312e81', selectedBackground: '#eef2ff' },
            focusRing: { width: '1px', color: '#6366f1', shadow: '0 0 0 1px #6366f1' },
            formField: {
                paddingX: '0.75rem',
                paddingY: '0.75rem',
                borderWidth: '1px',
                borderStyle: 'solid',
                borderColor: '#d4d4d8',
                color: '#3f3f46',
                background: '#ffffff',
                borderRadius: '0.375rem',
                hoverBorderColor: '#d4d4d8',
                focusBorderColor: '#4f46e5',
                filledBackground: '#fafafa'
            }
        },
        primitive: { borderRadius: { sm: '0.375rem', md: '0.375rem', lg: '0.375rem', xl: '0.375rem' } },
        extend: {
            legacyFlex: {
                gray: { 50: '#fafafa', 100: '#f4f4f5', 200: '#e4e4e7', 300: '#d4d4d8', 400: '#a1a1aa', 500: '#71717a', 600: '#52525b', 700: '#3f3f46', 800: '#27272a', 900: '#18181b' },
                blue: { 500: '#3b82f6' },
                red: { 50: '#fef6f6', 100: '#fbd2d2', 200: '#f8afaf', 300: '#f58b8b', 400: '#f26868', 500: '#ef4444', 600: '#cb3a3a', 700: '#a73030', 800: '#832525', 900: '#601b1b' },
                surfaceHover: '#f4f4f5'
            }
        }
    }
};

export default legacyPresetOverrides;
