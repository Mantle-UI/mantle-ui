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
                    paddingX: '1.25rem',
                    paddingY: '0.75rem',
                    background: '{primary.color}',
                    borderWidth: '1px',
                    borderStyle: 'solid',
                    borderColor: '#f59e0b',
                    color: '{primary.contrastColor}',
                    hoverBackground: '{primary.hoverColor}',
                    hoverColor: '#ffffff',
                    activeBackground: '{primary.activeColor}',
                    activeColor: '#ffffff',
                    fontWeight: 'normal',
                    gap: '0px',
                    iconOnlyWidth: '3rem',
                    iconOnlyPadding: '0.75rem 0',
                    focusShadow: '0 0 0 2px #ffffff, 0 0 0 4px #facf85, 0 1px 2px 0 rgb(0, 0, 0)',
                    focusOutline: '0 none'
                },
                small: { fontSize: '0.875rem', paddingX: '1.09375rem', paddingY: '0.65625rem' },
                large: { fontSize: '1.25rem', paddingX: '1.5625rem', paddingY: '0.9375rem' },
                outlined: { background: 'transparent' },
                quiet: { color: '#f59e0b', hoverBackground: 'rgba(245, 158, 11, 0.04)', hoverBorderColor: 'transparent' },
                text: { background: 'transparent', borderColor: 'transparent' },
                secondary: { quietHoverBackground: 'rgba(100, 116, 139, 0.04)', background: '#64748b', color: '#ffffff', hoverBackground: '#475569', hoverColor: '#ffffff', activeBackground: '#334155', activeColor: '#ffffff', quietColor: '#64748b' },
                success: { quietHoverBackground: 'rgba(34, 197, 94, 0.04)', background: '#22c55e', color: '#ffffff', hoverBackground: '#16a34a', hoverColor: '#ffffff', activeBackground: '#15803d', activeColor: '#ffffff', quietColor: '#22c55e' },
                info: { quietHoverBackground: 'rgba(14, 165, 233, 0.04)', background: '#0ea5e9', color: '#ffffff', hoverBackground: '#0284c7', hoverColor: '#ffffff', activeBackground: '#0369a1', activeColor: '#ffffff', quietColor: '#0ea5e9' },
                warning: { quietHoverBackground: 'rgba(249, 115, 22, 0.04)', background: '#f97316', color: '#ffffff', hoverBackground: '#ea580c', hoverColor: '#ffffff', activeBackground: '#c2410c', activeColor: '#ffffff', quietColor: '#f97316' },
                danger: { quietHoverBackground: 'rgba(239, 68, 68, 0.04)', background: '#ef4444', color: '#ffffff', hoverBackground: '#dc2626', hoverColor: '#ffffff', activeBackground: '#b91c1c', activeColor: '#ffffff', quietColor: '#ef4444' },
                help: { quietHoverBackground: 'rgba(168, 85, 247, 0.04)', background: '#a855f7', color: '#ffffff', hoverBackground: '#9333ea', hoverColor: '#ffffff', activeBackground: '#7e22ce', activeColor: '#ffffff', quietColor: '#a855f7' },
                label: { fontWeight: '700' },
                contrast: { background: '#1f2937', color: '#ffffff', hoverBackground: '#374151', hoverColor: '#ffffff', activeBackground: '#4b5563', activeColor: '#ffffff', quietColor: '#1f2937', quietHoverBackground: 'rgba(31, 41, 55, 0.04)' },
                link: {
                    color: '#b45309',
                    background: 'transparent',
                    borderColor: 'transparent',
                    hoverColor: '#b45309',
                    hoverBackground: 'transparent',
                    hoverBorderColor: 'transparent',
                    activeColor: '#b45309',
                    activeBackground: 'transparent',
                    activeBorderColor: 'transparent'
                }
            },
            selectButton: { button: { invalidBorderColor: '#e24c4c' } },
            toggleButton: { root: { invalidBorderColor: '#e24c4c' } },
            inputtext: {
                root: {
                    background: '#ffffff',
                    borderRadius: '6px',
                    color: '#4b5563',
                    hoverBorderColor: '#f59e0b',
                    focusBorderColor: '#f59e0b',
                    focusShadow: '0 0 0 0.2rem #fef08a',
                    filledBackground: '#f3f4f6',
                    invalidBorderColor: '#e24c4c',
                    invalidFocusShadow: '0 0 0 0.2rem #fef08a'
                },
                small: { paddingX: '0.65625rem', paddingY: '0.65625rem', fontSize: '0.875rem' },
                large: { paddingX: '0.9375rem', paddingY: '0.9375rem', fontSize: '1.25rem' }
            },
            dropdown: {
                root: {
                    background: '#ffffff',
                    borderRadius: '6px',
                    hoverBorderColor: '#f59e0b',
                    focusBorderColor: '#f59e0b',
                    filledBackground: '#f3f4f6',
                    focusShadow: '0 0 0 0.2rem #fef08a',
                    invalidBorderColor: '#e24c4c',
                    invalidFocusShadow: '0 0 0 0.2rem #fef08a'
                },
                label: { placeholderColor: '#6b7280' },
                trigger: { color: '#6b7280', width: '3rem' },
                panel: { borderRadius: '6px', shadow: '0 2px 12px 0 rgba(0, 0, 0, 0.1)', listPadding: '0.75rem 0' },
                header: { padding: '0.75rem 1.25rem' },
                option: { color: '#4b5563', padding: '0.75rem 1.25rem', focusBackground: '#f3f4f6', selectedBackground: '#fffbeb', selectedFocusBackground: 'rgba(245, 158, 11, 0.24)' },
                optionGroup: { padding: '0.75rem 1.25rem', color: '#374151', background: '#ffffff', fontWeight: '700' }
            },
            autocomplete: {
                panel: { background: '#ffffff', borderRadius: '6px', color: '#4b5563', shadow: '0 2px 12px 0 rgba(0, 0, 0, 0.1)' },
                option: { color: '#4b5563', background: 'transparent', borderRadius: '0', groupColor: '#374151', groupBackground: '#ffffff', selectedBackground: '#fffbeb', selectedColor: '#b45309' },
                multipleContainer: {
                    gap: '0.5rem',
                    hoverBorderColor: '#f59e0b',
                    focusBorderColor: '#f59e0b',
                    focusShadow: '0 0 0 0.2rem #fef08a',
                    invalidBorderColor: '#e24c4c',
                    invalidFocusShadow: '0 0 0 0.2rem #fef08a',
                    joinedInvalidFocusShadow: '{autocomplete.multipleContainer.invalidFocusShadow}'
                },
                multipleInput: { color: '#4b5563' },
                token: { background: '#fffbeb', borderRadius: '6px', color: '#b45309' },
                input: {
                    focusShadow: '0 0 0 0.2rem #fef08a',
                    invalidBorderColor: '#e24c4c',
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
                    color: '#4b5563',
                    height: '22px',
                    width: '22px',
                    borderRadius: '6px',
                    checkedBackground: '#f59e0b',
                    checkedBorderColor: '#f59e0b',
                    checkedHoverBackground: '#b45309',
                    checkedHoverBorderColor: '#b45309',
                    focusBorderColor: '#f59e0b',
                    invalidBorderColor: '#e24c4c',
                    invalidHoverBorderColor: 'color-mix(in srgb, {checkbox.root.invalidBorderColor} 92%, black)',
                    invalidCheckedHoverBackground: '{checkbox.root.invalidHoverBorderColor}'
                }
            },
            radiobutton: {
                root: {
                    background: '#ffffff',
                    color: '#4b5563',
                    borderRadius: '50%',
                    height: '22px',
                    width: '22px',
                    checkedBackground: '#f59e0b',
                    checkedBorderColor: '#f59e0b',
                    checkedHoverBackground: '#b45309',
                    checkedHoverBorderColor: '#b45309',
                    focusBorderColor: '#f59e0b',
                    invalidBorderColor: '#e24c4c'
                },
                icon: { size: '12px' }
            },
            inputswitch: {
                root: {
                    height: '1.75rem',
                    width: '3rem',
                    background: '#d1d5db',
                    borderRadius: '30px',
                    handleBackground: '#ffffff',
                    checkedBackground: '#f59e0b',
                    checkedHandleBackground: '#ffffff',
                    checkedHoverBackground: '#d97706',
                    invalidBorderColor: '#e24c4c'
                },
                handle: { size: '1.25rem', offset: '0.25rem', borderRadius: '50%', transitionDuration: '0.2s' }
            },
            dialog: {
                root: { borderRadius: '6px', shadow: '0 1px 3px rgba(0, 0, 0, 0.3)', borderWidth: '0', borderStyle: 'none', borderColor: 'currentColor', background: '#ffffff', color: '#4b5563' },
                header: { background: '#ffffff', color: '#374151', padding: '1.5rem' },
                content: { background: '#ffffff', color: '#4b5563', padding: '0 1.5rem 2rem 1.5rem' },
                footer: { background: '#ffffff', color: '#4b5563', padding: '0 1.5rem 1.5rem 1.5rem' },
                title: { fontSize: '1.25rem', fontWeight: '700' },
                closeButton: { background: 'transparent', color: '#6b7280', borderRadius: '50%', size: '2rem', hoverBackground: '#f3f4f6', hoverColor: '#374151' },
                mask: { background: 'rgba(0, 0, 0, 0.4)' }
            },
            sidebar: { root: { background: '#ffffff', shadow: '0 1px 3px rgba(0, 0, 0, 0.3)', color: '#4b5563', borderRadius: '0' }, header: { padding: '1.25rem' }, content: { padding: '0 1.25rem 1.25rem' } },
            overlaypanel: {
                root: { background: '#ffffff', borderRadius: '6px', shadow: '0 1px 3px rgba(0, 0, 0, 0.3)', color: '#4b5563' },
                content: { padding: '1.25rem' },
                closeButton: { background: '#f59e0b', borderRadius: '50%', color: '#ffffff', size: '2rem', hoverBackground: '#d97706', hoverColor: '#ffffff' },
                arrow: { color: '#ffffff' }
            },
            menu: {
                root: { background: '#ffffff', borderRadius: '6px', color: '#4b5563', padding: '0.5rem 0' },
                item: { color: '#4b5563', borderRadius: '0', activeColor: 'rgb(75, 85, 99)', activeBackground: 'rgb(243, 244, 246)' },
                separator: { margin: '0.25rem 0' },
                submenuHeader: { background: '#ffffff', color: '#374151', padding: '0.75rem 1.25rem', fontWeight: '700' },
                icon: { activeColor: 'rgb(107, 114, 128)' }
            },
            tieredmenu: {
                root: { background: '#ffffff', borderRadius: '6px', color: '#4b5563', padding: '0.5rem 0', width: '12.5rem' },
                item: { color: '#4b5563', borderRadius: '0', activeColor: '#92400e' },
                submenu: { background: '#ffffff', shadow: '0 2px 12px 0 rgba(0, 0, 0, 0.1)', padding: '0.5rem 0' },
                submenuIcon: { size: '0.875rem' },
                separator: { margin: '0.25rem 0' }
            },
            contextmenu: {
                root: { background: '#ffffff', borderRadius: '6px', shadow: '0 2px 12px 0 rgba(0, 0, 0, 0.1)', color: '#4b5563', padding: '0.5rem 0' },
                item: { color: '#4b5563', borderRadius: '0', stockActiveColor: '{primary.color}', activeColor: 'initial', expandedColor: '{contextmenu.item.color}' },
                submenu: { background: '#ffffff', borderRadius: '6px', shadow: '0 2px 12px 0 rgba(0, 0, 0, 0.1)', padding: '0.5rem 0' },
                submenuIcon: { size: '0.875rem' },
                separator: { margin: '0.25rem 0' }
            },
            megamenu: {
                root: { background: '#f9fafb', borderRadius: '6px', color: '#4b5563', padding: '0.5rem' },
                item: {
                    color: '#4b5563',
                    borderRadius: '0',
                    rootPressedColor: 'rgb(75, 85, 99)',
                    rootPressedBackground: 'rgb(243, 244, 246)',
                    activeColor: 'rgb(75, 85, 99)',
                    activeBackground: 'rgb(248, 228, 193)',
                    leafPressedColor: 'rgb(75, 85, 99)',
                    leafPressedBackground: 'rgb(243, 244, 246)'
                },
                button: { color: '#6b7280', borderRadius: '50%', size: '2rem' },
                panel: { background: '#ffffff', color: '#4b5563', shadow: '0 2px 12px 0 rgba(0, 0, 0, 0.1)' }
            },
            listbox: {
                root: { background: '#ffffff', borderRadius: '6px', color: '#4b5563', invalidBorderColor: '#e24c4c' },
                option: { hoverBackground: '#f3f4f6', hoverColor: '#4b5563', selectedBackground: '#fffbeb', selectedHoverBackground: '#fffbeb' },
                list: { padding: '0.75rem 0' },
                header: { background: '#f9fafb', color: '#374151', padding: '0.75rem 1.25rem' }
            },
            multiselect: {
                panel: { background: '#ffffff', borderRadius: '6px', shadow: '0 2px 12px 0 rgba(0, 0, 0, 0.1)', color: '#4b5563' },
                root: { background: '#ffffff', borderRadius: '6px', filledBackground: '#f3f4f6', invalidBorderColor: '#e24c4c', focusShadow: '0 0 0 0.2rem #fef08a', focusRing: { width: '0px', offset: '0px' } },
                label: { placeholderColor: '#6b7280' },
                trigger: { color: '#6b7280', width: '3rem' },
                list: { padding: '0.75rem 0' },
                header: { background: '#f9fafb', color: '#374151', padding: '0.75rem 1.25rem' },
                option: { selectedBackground: '#fffbeb', selectedHoverBackground: '#fffbeb' }
            },
            calendar: {
                panel: { background: '#ffffff', borderRadius: '6px', color: '#4b5563', padding: '0.5rem' },
                header: { background: '#ffffff', color: '#4b5563', padding: '0.5rem', fontWeight: '600' },
                navigationButton: {
                    color: '#6b7280',
                    size: '2rem',
                    borderRadius: '50%',
                    hoverColor: '#374151',
                    hoverBackground: '#f3f4f6',
                    overlayActiveColor: '{calendar.navigationButton.hoverColor}',
                    overlayActiveBackground: '{calendar.navigationButton.hoverBackground}'
                },
                grid: { headerPadding: '0.5rem', cellPadding: '0.5rem', compactHeaderPadding: '0', compactCellPadding: '0' },
                day: { size: '2.5rem', borderRadius: '50%', selectedBackground: '#fffbeb', selectedColor: '#b45309', hoverBackground: '#f3f4f6', hoverColor: '{calendar.day.color}', todayHoverColor: '#4b5563' },
                timePicker: { padding: '0.5rem' },
                buttonbar: { padding: '1rem 0' },
                input: {
                    focusShadow: '0 0 0 0.2rem #fef08a',
                    focusBorderColor: '#f59e0b',
                    invalidBorderColor: '#e24c4c',
                    invalidOpenFocusShadow: '0 0 0 0.2rem #fef08a',
                    invalidOpenFocusBorderColor: '#f59e0b',
                    joinedFrameWidth: '0px',
                    joinedFrameFocusShadow: 'none',
                    joinedFrameInvalidFocusShadow: 'none',
                    joinedBorderWidth: '1px',
                    joinedFocusShadow: '{calendar.input.focusShadow}',
                    joinedOpenFocusShadow: '{calendar.input.openFocusShadow}',
                    joinedInvalidOpenFocusShadow: '{calendar.input.openFocusShadow}',
                    joinedInvalidFocusBorderColor: '#f59e0b',
                    joinedInvalidFocusShadow: '{calendar.input.invalidOpenFocusShadow}'
                },
                dropdown: { joinedBorderWidth: '1px' }
            },
            card: {
                root: { background: '#ffffff', color: '#4b5563', borderRadius: '6px', shadow: '0 2px 1px -1px rgba(0, 0, 0, 0.2), 0 1px 1px 0 rgba(0, 0, 0, 0.14), 0 1px 3px 0 rgba(0, 0, 0, 0.12)', borderWidth: '0px' },
                body: { padding: '1.25rem' },
                title: { fontSize: '1.5rem', fontWeight: '700', marginBottom: '0.5rem' },
                subtitle: { fontSize: '1em', fontWeight: '400', marginBottom: '0.5rem' },
                content: { paddingY: '1.25rem' },
                footer: { paddingTop: '1.25rem' }
            },
            paginator: { root: { background: '#ffffff', color: '#6b7280', borderRadius: '6px' }, current: { color: '#6b7280' }, pageButton: { selectedBackground: 'rgb(255, 251, 235)', selectedHoverBackground: 'rgb(255, 251, 235)' } },
            datatable: {
                columnHeader: { background: '#f9fafb', color: '#374151', fontWeight: '700' },
                cell: { borderWidth: '0 0 1px 0', selectedBackground: '#fffbeb', selectedColor: '#b45309' },
                header: { background: '#f9fafb', color: '#374151', fontWeight: '700' },
                footer: { background: '#f9fafb', color: '#374151', fontWeight: '700' },
                row: { background: '#ffffff', color: '#4b5563', selectedBackground: '#fffbeb', selectedColor: '#b45309' },
                sortIcon: { selectedColor: '#b45309' },
                loading: { iconSize: '2rem' },
                columnResize: { color: '#f59e0b' },
                filterPanel: { background: '#ffffff', color: '#4b5563', borderRadius: '6px', shadow: '0 2px 12px 0 rgba(0, 0, 0, 0.1)' },
                dragSelection: { background: 'rgba(245, 158, 11, 0.16)' }
            },
            chips: {
                multipleContainer: { focusBorderColor: '#f59e0b', focusShadow: '0 0 0 0.2rem #fef08a', invalidBorderColor: '#e24c4c', invalidFocusShadow: '0 0 0 0.2rem #fef08a', minHeight: 'calc(38rem / 14 + 2px)' },
                input: { color: '#4b5563' },
                token: { background: '#e5e7eb', borderRadius: '16px', color: '#4b5563' }
            },
            inputotp: { root: { gap: '0.5rem' }, input: { focusShadow: '0 0 0 0.2rem #fef08a', invalidBorderColor: '#e24c4c', invalidFocusShadow: '0 0 0 0.2rem #fef08a' } },
            password: {
                panel: { background: '#ffffff', borderRadius: '6px', shadow: '0 2px 12px 0 rgba(0, 0, 0, 0.1)', color: '#4b5563', padding: '1.25rem' },
                meter: { background: '#e5e7eb', marginBottom: '0.5rem' },
                input: { focusShadow: '0 0 0 0.2rem #fef08a', invalidBorderColor: '#e24c4c', invalidFocusShadow: '0 0 0 0.2rem #fef08a' },
                info: { weakColor: 'currentColor', mediumColor: 'currentColor', strongColor: 'currentColor' }
            },
            mention: {
                panel: { background: '#ffffff', borderRadius: '6px', shadow: '0 2px 12px 0 rgba(0, 0, 0, 0.1)', color: '#4b5563' },
                option: { background: 'transparent', borderRadius: '0', color: '#4b5563', selectedBackground: '#fffbeb', selectedColor: '#b45309' },
                input: { focusShadow: '0 0 0 0.2rem #fef08a', invalidFocusShadow: '0 0 0 0.2rem #fef08a' },
                root: { invalidBorderColor: '#e24c4c' }
            },
            treeselect: {
                root: { background: '#ffffff', borderRadius: '6px', filledBackground: '#f3f4f6', filledFocusBackground: '#ffffff', invalidBorderColor: '#e24c4c', focusShadow: '0 0 0 0.2rem #fef08a', focusRing: { width: '0px', offset: '0px' } },
                label: { placeholderColor: '#6b7280', clearance: '1rem' },
                trigger: { color: '#6b7280', width: '3rem' },
                panel: { background: '#ffffff', borderRadius: '6px', color: '#4b5563', shadow: '0 2px 12px 0 rgba(0, 0, 0, 0.1)' },
                header: { background: '#f9fafb', color: '#374151', padding: '0.75rem 1.25rem' },
                node: { selectedBackground: '#fffbeb', selectedHoverBackground: '#fffbeb', selectedFocusBackground: '#fffbeb', legacyFocusShadow: 'inset 0 0 0 0.15rem #fef08a' }
            },
            cascadeselect: {
                root: { background: '#ffffff', borderRadius: '6px', filledBackground: '#f3f4f6', focusShadow: '0 0 0 0.2rem #fef08a', focusRing: { width: '0px', offset: '0px' }, invalidBorderColor: '#e24c4c' },
                label: { placeholderColor: '#6b7280' },
                trigger: { color: '#6b7280', width: '3rem' },
                panel: { borderWidth: '0px' },
                option: { selectedColor: '{cascadeselect.option.color}' }
            },
            slider: {
                root: { background: '#e5e7eb', borderRadius: '6px', size: '0.286rem' },
                range: { background: '#f59e0b' },
                handle: { background: '#ffffff', borderRadius: '50%', width: '1.143rem', height: '1.143rem', hoverBackground: '#f59e0b', hoverBorderColor: '#f59e0b' }
            },
            rating: { root: { gap: '0.5rem' }, item: { borderRadius: '50%' }, icon: { activeColor: '#f59e0b', hoverColor: '#f59e0b' } },
            tooltip: { root: { background: '#4b5563', borderRadius: '6px', shadow: '0 2px 12px 0 rgba(0, 0, 0, 0.1)', color: '#ffffff' }, text: { padding: '0.75rem 0.75rem' }, arrow: { color: '#4b5563' } },
            confirmpopup: {
                root: { background: '#ffffff', borderRadius: '6px', shadow: '0 1px 3px rgba(0, 0, 0, 0.3)', color: '#4b5563' },
                content: { padding: '1.25rem' },
                footer: { padding: '0 1.25rem 1.25rem 1.25rem' },
                icon: { size: '1.5rem' },
                arrow: { color: '#ffffff' }
            },
            slidemenu: { root: { background: '#ffffff', borderRadius: '6px', color: '#4b5563', padding: '0.5rem 0' }, backward: { color: '#4b5563', padding: '0.75rem 1.25rem' }, item: { activeColor: '{slidemenu.item.color}' } },
            divider: { root: { horizontalMargin: '1.25rem 0', verticalMargin: '0 1.25rem' } },
            fieldset: { root: { background: '#ffffff', borderRadius: '6px', color: '#4b5563' } },
            splitter: { root: { background: '#ffffff', borderRadius: '6px', color: '#4b5563' } },
            tabview: { nav: { background: '#ffffff' } },
            toolbar: { root: { background: '#f9fafb', borderRadius: '6px', gap: '0.5rem', padding: '1.25rem' } },
            treetable: {
                header: { background: '#f9fafb', color: '#374151', fontWeight: '700' },
                footer: { background: '#f9fafb', color: '#374151', fontWeight: '700' },
                columnHeader: { background: '#f9fafb', color: '#374151', fontWeight: '700', selectedHoverBackground: 'rgb(255, 251, 235)' },
                row: { background: '#ffffff', color: '#4b5563', selectedBackground: '#fffbeb', selectedColor: '#b45309' },
                cell: { borderWidth: '0 0 1px 0' },
                sortIcon: { selectedColor: '#b45309' },
                loading: { iconSize: '2rem' },
                columnResize: { color: '#f59e0b' }
            },
            dataview: {
                header: { background: '#f9fafb', color: '#374151', fontWeight: '700' },
                footer: { background: '#f9fafb', color: '#374151', fontWeight: '700' },
                content: { background: '#ffffff', color: '#4b5563' },
                loading: { iconSize: '2rem' }
            },
            datascroller: { header: { background: '#f9fafb', color: '#374151', fontWeight: '700' }, footer: { background: '#f9fafb', color: '#374151', fontWeight: '700' }, content: { background: '#ffffff', color: '#4b5563' } },
            tree: { root: { background: '#ffffff', color: '#4b5563', borderRadius: '6px', padding: '1.25rem' }, loading: { iconSize: '2rem' }, node: { dragoverColor: '#4b5563', dragoverBackground: '#f3f4f6' } },
            orderlist: {
                header: { background: '#f9fafb', color: '#374151', fontWeight: '700', borderRadius: '6px' },
                list: { background: '#ffffff', color: '#4b5563', padding: '0.75rem 0' },
                filterContainer: { background: '#ffffff', padding: '1.25rem' }
            },
            picklist: {
                header: { background: '#f9fafb', color: '#374151', fontWeight: '700', borderRadius: '6px' },
                list: { background: '#ffffff', color: '#4b5563', padding: '0.75rem 0' },
                filterContainer: { background: '#ffffff', padding: '1.25rem' }
            },
            breadcrumb: { root: { background: '#ffffff', borderRadius: '6px', padding: '1rem' }, item: { activeColor: '#4b5563' } },
            dock: { container: { background: 'rgba(255, 255, 255, 0.1)', borderRadius: '0.5rem', padding: '0.5rem 0.5rem' }, item: { activeColor: '{dock.icon.hoverColor}' } },
            menubar: {
                root: { background: '#f9fafb', color: '#4b5563', borderRadius: '6px', padding: '0.5rem' },
                item: { color: '#4b5563', borderRadius: '0', activeColor: '{menubar.item.color}' },
                submenu: { background: '#ffffff', padding: '0.5rem 0', shadow: '0 2px 12px 0 rgba(0, 0, 0, 0.1)' }
            },
            panelmenu: { content: { background: '#ffffff', color: '#4b5563', padding: '0.5rem 0' }, header: { activeColor: '#6b7280', activeBackground: '{surface.50}' }, item: { activeColor: '#4b5563' } },
            steps: { connector: { offset: '50%' } },
            badge: {
                root: { background: '#f59e0b', color: '#424242', fontSize: '0.75rem', fontWeight: '700', size: '1.5rem' },
                large: { fontSize: '1.125rem', size: '2.25rem' },
                xlarge: { fontSize: '1.5rem', size: '3rem' },
                success: { background: '#22c55e', color: '#404040' },
                info: { background: '#0ea5e9', color: '#333333' },
                warning: { background: '#f97316', color: '#303030' },
                danger: { background: '#ef4444', color: '#1a1a1a' },
                secondary: { background: '#64748b', color: '#ffffff' }
            },
            chip: { root: { background: '#e5e7eb', color: '#4b5563', borderRadius: '16px' }, label: { lineHeight: '1.5' }, image: { size: '2.25rem' }, removeIcon: { borderRadius: '6px', focusRing: { offset: '0' } } },
            message: {
                root: { borderRadius: '6px', padding: '0.75rem 0.75rem', borderWidth: '0px' },
                icon: { size: '1rem' },
                text: { fontSize: '1rem' },
                success: { background: 'rgba(228, 248, 240, 0.7)', color: '#1ea97c', borderColor: '#1ea97c' },
                info: { background: 'rgba(219, 234, 254, 0.7)', color: '#3b82f6', borderColor: '#3b82f6' },
                warn: { background: 'rgba(255, 242, 226, 0.7)', color: '#cc8925', borderColor: '#cc8925' },
                error: { background: 'rgba(255, 231, 230, 0.7)', color: '#ff5757', borderColor: '#ff5757' }
            },
            messages: {
                root: { borderRadius: '6px', margin: '1rem 0' },
                wrapper: { padding: '1.25rem 1.75rem' },
                icon: { size: '1.5rem' },
                summary: { fontWeight: '700' },
                closeButton: { background: 'transparent', borderRadius: '50%', size: '2rem', activeBackground: 'initial', hoverBackground: 'initial' },
                success: { background: 'rgba(228, 248, 240, 0.7)', color: '#1ea97c' },
                info: { background: 'rgba(219, 234, 254, 0.7)', color: '#3b82f6', closeButton: { activeBackground: 'rgba(255, 255, 255, 0.5)', hoverBackground: 'rgba(255, 255, 255, 0.5)' } },
                warn: { background: 'rgba(255, 242, 226, 0.7)', color: '#cc8925' },
                error: { background: 'rgba(255, 231, 230, 0.7)', color: '#ff5757' }
            },
            toast: {
                message: { borderRadius: '6px', margin: '0 0 1rem 0', shadow: '0 2px 12px 0 rgba(0, 0, 0, 0.1)' },
                success: { background: 'rgba(228, 248, 240, 0.7)', color: '#1ea97c', closeButton: { hoverBackground: 'rgba(255, 255, 255, 0.5)', activeBackground: 'rgba(255, 255, 255, 0.5)' } },
                info: { background: 'rgba(219, 234, 254, 0.7)', color: '#3b82f6', closeButton: { hoverBackground: 'rgba(255, 255, 255, 0.5)', activeBackground: 'rgba(255, 255, 255, 0.5)' } },
                warn: { background: 'rgba(255, 242, 226, 0.7)', color: '#cc8925', closeButton: { hoverBackground: 'rgba(255, 255, 255, 0.5)', activeBackground: 'rgba(255, 255, 255, 0.5)' } },
                error: { background: 'rgba(255, 231, 230, 0.7)', color: '#ff5757', closeButton: { hoverBackground: 'rgba(255, 255, 255, 0.5)', activeBackground: 'rgba(255, 255, 255, 0.5)' } },
                closeButton: { hoverBackground: 'initial', activeBackground: 'initial' }
            },
            progressbar: { root: { background: '#e5e7eb', borderRadius: '6px', height: '1.5rem' }, value: { background: '#f59e0b' }, label: { color: '#000000' } },
            skeleton: { root: { background: '#e5e7eb', borderRadius: '6px' }, wave: { background: 'linear-gradient(90deg, rgba(255, 255, 255, 0), rgba(255, 255, 255, 0.4), rgba(255, 255, 255, 0))' } },
            tag: {
                root: { background: '#f59e0b', color: '#ffffff', borderRadius: '6px', fontSize: '0.75rem', fontWeight: '700', padding: '0.25rem 0.4rem' },
                icon: { size: '0.75rem' },
                success: { background: '#22c55e', color: '#ffffff' },
                info: { background: '#0ea5e9', color: '#ffffff' },
                warning: { background: '#f97316', color: '#ffffff' },
                danger: { background: '#ef4444', color: '#ffffff' }
            },
            avatar: { root: { background: '#e5e7eb', borderRadius: '6px' }, large: { width: '3rem', height: '3rem', fontSize: '1.5rem', iconSize: '1.5rem' }, xlarge: { width: '4rem', height: '4rem', fontSize: '2rem', iconSize: '2rem' } },
            carousel: { indicators: { padding: '1rem' }, navigator: { hoverColor: '#374151', hoverBackground: '#f3f4f6', activeColor: '#374151', activeBackground: '#f3f4f6' } },
            galleria: {
                closeButton: { background: 'transparent', color: '#f9fafb', borderRadius: '50%', size: '4rem' },
                caption: { background: 'rgba(0, 0, 0, 0.5)', color: '#f9fafb', padding: '1rem' },
                thumbnailContainer: { background: 'rgba(0, 0, 0, 0.9)', padding: '1rem 0.25rem' },
                indicators: { padding: '1rem', onItemBackground: 'rgba(0, 0, 0, 0.5)' },
                mask: { background: 'rgba(0, 0, 0, 0.9)' }
            },
            timeline: { marker: { background: '#ffffff', borderRadius: '50%', size: '1rem' }, connector: { color: '#e5e7eb', size: '2px' }, content: { horizontalPadding: '1rem 0' }, opposite: { horizontalPadding: '1rem 0' } },
            inplace: { display: { borderRadius: '6px', padding: '0.75rem 0.75rem', hoverBackground: '#f3f4f6', hoverColor: '#4b5563' } },
            terminal: { root: { background: '#ffffff', color: '#4b5563', padding: '1.25rem' }, prompt: { color: '{terminal.root.color}' } },
            metergroup: { meterContainer: { background: '#e5e7eb', borderRadius: '6px', size: '0.5rem' }, meter: { background: '#f59e0b' }, root: { gap: '1rem' } },
            organizationchart: {
                node: { background: '#ffffff', color: '#4b5563', padding: '1.25rem', selectedBackground: '#fffbeb', selectedColor: '#b45309' },
                connector: { color: '#e5e7eb' },
                toggler: { background: 'inherit', color: 'inherit', borderRadius: '50%' }
            },
            scrolltop: { root: { background: 'rgba(0, 0, 0, 0.7)', shadow: '0 2px 12px 0 rgba(0, 0, 0, 0.1)' }, icon: { color: '#f9fafb', size: '1.5rem' } },
            speeddial: { mask: { background: 'rgba(0, 0, 0, 0.4)', borderRadius: '6px' } },
            stepper: {
                nav: { padding: '0' },
                header: { padding: '0.5rem' },
                action: { background: '#ffffff', borderRadius: '6px' },
                number: { activeBackground: '#f59e0b', activeColor: '#ffffff', completedColor: 'rgb(75, 85, 99)' },
                title: { activeColor: '#4b5563', completedColor: 'rgb(107, 114, 128)', hoverColor: 'rgb(103, 109, 123)' },
                separator: { color: '#e5e7eb', size: '2px', horizontalMargin: '1rem', completedColor: '#f59e0b', verticalMargin: 'calc(1.75rem + 2px)' },
                panels: { background: '#ffffff', color: '#4b5563', padding: '1.25rem' },
                content: { background: '#ffffff', color: '#4b5563' }
            },
            floatlabel: { label: { color: '#6b7280', offsetX: '0.75rem', transitionDuration: '0.2s', invalidColor: '#e24c4c', activeColor: '{floatlabel.label.color}', activeFontSize: '12px' } },
            iconfield: { root: { iconOffset: '0.75rem', inputPadding: '2.5rem' } },
            colorpicker: { panel: { background: '#323232' }, handle: { borderColor: '#ffffff' }, alpha: { color: '#fff' } },
            fileupload: { buttonbar: { background: '#f9fafb', color: '#374151', padding: '1.25rem', gap: '0.5rem' }, content: { background: '#ffffff', color: '#4b5563', padding: '2rem 1rem' } },
            inputmask: { root: { focusShadow: '0 0 0 0.2rem #fef08a', invalidBorderColor: '#e24c4c', invalidFocusShadow: '0 0 0 0.2rem #fef08a', filledFocusBackground: '#ffffff' } },
            inputtextarea: { root: { focusShadow: '0 0 0 0.2rem #fef08a', invalidBorderColor: '#e24c4c', invalidFocusShadow: '0 0 0 0.2rem #fef08a' } },
            inputnumber: { input: { focusShadow: '0 0 0 0.2rem #fef08a', invalidBorderColor: '#e24c4c', invalidFocusShadow: '0 0 0 0.2rem #fef08a', filledFocusBackground: '#ffffff' } },
            inputgroup: { addon: { minWidth: '3rem', paddingX: '0.75rem', paddingY: '0.75rem' } },
            multistatecheckbox: { root: { invalidBorderColor: '#e24c4c' }, icon: { customSelectedColor: '#4b5563' } },
            tristatecheckbox: { root: { invalidBorderColor: '#e24c4c' }, icon: { customSelectedColor: '#4b5563' } },
            mobilenav: { mask: { unstyledBackground: 'rgba(0, 0, 0, 0.4)' } },
            tabmenu: {
                item: { hoverColor: 'rgb(107, 114, 128)', hoverBackground: 'rgb(255, 255, 255)', focusColor: 'rgb(107, 114, 128)', focusBackground: 'rgb(255, 255, 255)', pressedColor: 'rgb(107, 114, 128)', pressedBackground: 'rgb(255, 255, 255)' }
            },
            accordion: { header: { focusShadow: 'inset 0 0 0 2px {accordion.header.color}' } }
        },
        semantic: {
            colorSchemeValue: 'light',
            typography: { fontFamily: '"Inter var", sans-serif', fontSize: '1rem', componentFontSize: '1rem', featureSettings: '"cv02", "cv03", "cv04", "cv11"', variationSettings: 'normal' },
            spacing: { inline: '0.5rem', content: '1.25rem' },
            disabledOpacity: '0.6',
            primary: { 500: '#f59e0b', color: '#f59e0b', contrastColor: '#ffffff', hoverColor: '#d97706', activeColor: '#b45309' },
            buttonPalette: { primary: '#ffffff', primaryActive: '#ffffff', primaryQuiet: '#f59e0b' },
            text: { color: '#4b5563', mutedColor: '#6b7280' },
            surface: {
                0: '#ffffff',
                50: '#f9fafb',
                100: '#f3f4f6',
                200: '#e5e7eb',
                300: '#d1d5db',
                400: '#9ca3af',
                500: '#6b7280',
                600: '#4b5563',
                700: '#374151',
                800: '#1f2937',
                900: '#111827',
                950: '#111827',
                ground: '#f9fafb',
                section: '#ffffff',
                card: '#ffffff',
                overlay: '#ffffff',
                border: '#dfe7ef'
            },
            overlay: { background: '#ffffff', color: '#4b5563', borderColor: '#dfe7ef' },
            selectionSurface: { subtle: '#f9fafb', filled: '#f3f4f6', hover: '#f6f9fc', active: '#e5e7eb', selectedText: '#b45309', selectedBackground: '#fffbeb' },
            focusRing: { width: '0.2rem', color: '#fef08a', shadow: '0 0 0 0.2rem #fef08a' },
            formField: {
                paddingX: '0.75rem',
                paddingY: '0.75rem',
                borderWidth: '1px',
                borderStyle: 'solid',
                borderColor: '#d1d5db',
                color: '#4b5563',
                background: '#ffffff',
                borderRadius: '6px',
                hoverBorderColor: '#f59e0b',
                focusBorderColor: '#f59e0b',
                filledBackground: '#f3f4f6'
            }
        },
        primitive: { borderRadius: { sm: '6px', md: '6px', lg: '6px', xl: '6px' } },
        extend: { legacyFlex: { blue: { 500: '#3b82f6' } } }
    }
};

export default legacyPresetOverrides;
