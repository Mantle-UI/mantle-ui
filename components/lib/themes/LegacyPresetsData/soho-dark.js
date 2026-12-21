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
                    borderColor: '#b19df7',
                    color: '{primary.contrastColor}',
                    hoverBackground: '{primary.hoverColor}',
                    hoverColor: 'hsl(234, 15%, 13%)',
                    activeBackground: '{primary.activeColor}',
                    activeColor: 'hsl(234, 15%, 13%)',
                    fontWeight: 'normal',
                    gap: '0px',
                    iconOnlyWidth: '3rem',
                    iconOnlyPadding: '0.75rem 0',
                    focusShadow: '0 0 0 1px #e0d8fc',
                    focusOutline: '0 none'
                },
                small: { fontSize: '0.875rem', paddingX: '1.09375rem', paddingY: '0.65625rem' },
                large: { fontSize: '1.25rem', paddingX: '1.5625rem', paddingY: '0.9375rem' },
                outlined: { background: 'transparent' },
                quiet: { color: '#b19df7', hoverBackground: 'rgba(177, 157, 247, 0.04)', hoverBorderColor: 'transparent' },
                text: { background: 'transparent', borderColor: 'transparent' },
                secondary: { quietHoverBackground: 'rgba(212, 234, 147, 0.04)', background: '#d4ea93', color: '#1d1e27', hoverBackground: '#c7e473', hoverColor: '#1d1e27', activeBackground: '#bbde53', activeColor: '#1d1e27', quietColor: '#d4ea93' },
                success: { quietHoverBackground: 'rgba(147, 222, 172, 0.04)', background: '#93deac', color: '#1d1e27', hoverBackground: '#77d596', hoverColor: '#1d1e27', activeBackground: '#5acd81', activeColor: '#1d1e27', quietColor: '#93deac' },
                info: { quietHoverBackground: 'rgba(155, 202, 255, 0.04)', background: '#9bcaff', color: '#1d1e27', hoverBackground: '#72b4ff', hoverColor: '#1d1e27', activeBackground: '#499fff', activeColor: '#1d1e27', quietColor: '#9bcaff' },
                warning: { quietHoverBackground: 'rgba(255, 207, 145, 0.04)', background: '#ffcf91', color: '#1d1e27', hoverBackground: '#ffbe69', hoverColor: '#1d1e27', activeBackground: '#ffac41', activeColor: '#1d1e27', quietColor: '#ffcf91' },
                danger: { quietHoverBackground: 'rgba(235, 154, 156, 0.04)', background: '#eb9a9c', color: '#1d1e27', hoverBackground: '#e57a7c', hoverColor: '#1d1e27', activeBackground: '#de595c', activeColor: '#1d1e27', quietColor: '#eb9a9c' },
                help: { quietHoverBackground: 'rgba(134, 224, 231, 0.04)', background: '#86e0e7', color: '#1d1e27', hoverBackground: '#68d8e1', hoverColor: '#1d1e27', activeBackground: '#49d0db', activeColor: '#1d1e27', quietColor: '#86e0e7' },
                contrast: { background: '#ffffff', color: '#1d1e27', hoverBackground: '#d2d2d4', hoverColor: '#1d1e27', activeBackground: '#bbbcbe', activeColor: '#1d1e27', quietColor: '#ffffff', quietHoverBackground: 'rgba(255, 255, 255, 0.04)' }
            },
            selectButton: { button: { invalidBorderColor: '#ff9a9a' } },
            toggleButton: { root: { invalidBorderColor: '#ff9a9a' } },
            inputtext: {
                root: {
                    background: '#1d1e27',
                    borderRadius: '6px',
                    color: 'rgba(255, 255, 255, 0.87)',
                    hoverBorderColor: '#b19df7',
                    focusBorderColor: '#b19df7',
                    focusShadow: '0 0 0 1px #e0d8fc',
                    filledBackground: '#3e4053',
                    invalidBorderColor: '#ff9a9a',
                    invalidFocusShadow: '0 0 0 1px #e0d8fc',
                    placeholderColor: 'rgba(255, 255, 255, 0.6)'
                },
                small: { paddingX: '0.65625rem', paddingY: '0.65625rem', fontSize: '0.875rem' },
                large: { paddingX: '0.9375rem', paddingY: '0.9375rem', fontSize: '1.25rem' }
            },
            dropdown: {
                root: {
                    background: '#1d1e27',
                    borderRadius: '6px',
                    hoverBorderColor: '#b19df7',
                    focusBorderColor: '#b19df7',
                    filledBackground: '#3e4053',
                    focusShadow: '0 0 0 1px #e0d8fc',
                    invalidBorderColor: '#ff9a9a',
                    invalidFocusShadow: '0 0 0 1px #e0d8fc'
                },
                label: { placeholderColor: 'rgba(255, 255, 255, 0.6)' },
                trigger: { color: 'rgba(255, 255, 255, 0.6)', width: '3rem' },
                panel: {
                    background: '#282936',
                    color: 'rgba(255, 255, 255, 0.87)',
                    borderRadius: '6px',
                    shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)',
                    listPadding: '0.75rem 0',
                    borderWidth: '1px',
                    borderColor: '#3e4053'
                },
                header: { padding: '0.75rem 1.25rem' },
                option: { color: 'rgba(255, 255, 255, 0.87)', padding: '0.75rem 1.25rem', focusBackground: 'rgba(255, 255, 255, 0.03)', selectedBackground: 'rgba(177, 157, 247, 0.16)', selectedFocusBackground: 'rgba(177, 157, 247, 0.24)' },
                optionGroup: { padding: '0.75rem 1.25rem', color: 'rgba(255, 255, 255, 0.87)', background: '#333544', fontWeight: '700' }
            },
            autocomplete: {
                panel: { background: '#282936', borderRadius: '6px', color: 'rgba(255, 255, 255, 0.87)', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)' },
                option: {
                    color: 'rgba(255, 255, 255, 0.87)',
                    background: 'transparent',
                    borderRadius: '0',
                    groupColor: 'rgba(255, 255, 255, 0.87)',
                    groupBackground: '#333544',
                    selectedBackground: 'rgba(177, 157, 247, 0.16)',
                    selectedColor: '#b19df7'
                },
                multipleContainer: {
                    gap: '0.5rem',
                    hoverBorderColor: '#b19df7',
                    focusBorderColor: '#b19df7',
                    focusShadow: '0 0 0 1px #e0d8fc',
                    invalidBorderColor: '#ff9a9a',
                    invalidFocusShadow: '0 0 0 1px #e0d8fc',
                    joinedInvalidFocusShadow: '{autocomplete.multipleContainer.invalidFocusShadow}'
                },
                multipleInput: { color: 'rgba(255, 255, 255, 0.87)' },
                token: { background: 'rgba(177, 157, 247, 0.16)', borderRadius: '6px', color: '#b19df7' },
                input: {
                    focusShadow: '0 0 0 1px #e0d8fc',
                    invalidBorderColor: '#ff9a9a',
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
                    background: '#1d1e27',
                    color: 'rgba(255, 255, 255, 0.87)',
                    height: '22px',
                    width: '22px',
                    borderRadius: '6px',
                    checkedBackground: '#b19df7',
                    checkedBorderColor: '#b19df7',
                    checkedHoverBackground: '#9378f4',
                    checkedHoverBorderColor: '#9378f4',
                    focusBorderColor: '#b19df7',
                    invalidBorderColor: '#ff9a9a',
                    invalidHoverBorderColor: 'color-mix(in srgb, {checkbox.root.invalidBorderColor} 92%, black)',
                    invalidCheckedHoverBackground: '{checkbox.root.invalidHoverBorderColor}'
                }
            },
            radiobutton: {
                root: {
                    background: '#1d1e27',
                    color: 'rgba(255, 255, 255, 0.87)',
                    borderRadius: '50%',
                    height: '22px',
                    width: '22px',
                    checkedBackground: '#b19df7',
                    checkedBorderColor: '#b19df7',
                    checkedHoverBackground: '#9378f4',
                    checkedHoverBorderColor: '#9378f4',
                    focusBorderColor: '#b19df7',
                    invalidBorderColor: '#ff9a9a'
                },
                icon: { size: '12px' }
            },
            inputswitch: {
                root: {
                    height: '1.75rem',
                    width: '3rem',
                    background: '#3e4053',
                    borderRadius: '30px',
                    handleBackground: 'rgba(255, 255, 255, 0.6)',
                    checkedBackground: '#b19df7',
                    checkedHandleBackground: 'rgba(255, 255, 255, 0.87)',
                    checkedHoverBackground: '#a28af5',
                    invalidBorderColor: '#ff9a9a'
                },
                handle: { size: '1.25rem', offset: '0.25rem', borderRadius: '50%', transitionDuration: '0.2s' }
            },
            dialog: {
                root: {
                    borderRadius: '6px',
                    shadow: '0px 11px 15px -7px rgba(0, 0, 0, 0.2), 0px 24px 38px 3px rgba(0, 0, 0, 0.14), 0px 9px 46px 8px rgba(0, 0, 0, 0.12)',
                    borderWidth: '1px',
                    borderStyle: 'solid',
                    borderColor: '#3e4053',
                    background: '#282936',
                    color: 'rgba(255, 255, 255, 0.87)'
                },
                header: { background: '#282936', color: 'rgba(255, 255, 255, 0.87)', padding: '1.5rem' },
                content: { background: '#282936', color: 'rgba(255, 255, 255, 0.87)', padding: '0 1.5rem 2rem 1.5rem' },
                footer: { background: '#282936', color: 'rgba(255, 255, 255, 0.87)', padding: '0 1.5rem 1.5rem 1.5rem' },
                title: { fontSize: '1.25rem', fontWeight: '700' },
                closeButton: { background: 'transparent', color: 'rgba(255, 255, 255, 0.6)', borderRadius: '50%', size: '2rem', hoverBackground: 'rgba(255, 255, 255, 0.03)', hoverColor: 'rgba(255, 255, 255, 0.87)' },
                mask: { background: 'rgba(0, 0, 0, 0.4)' }
            },
            sidebar: {
                root: { background: '#282936', shadow: '0px 11px 15px -7px rgba(0, 0, 0, 0.2), 0px 24px 38px 3px rgba(0, 0, 0, 0.14), 0px 9px 46px 8px rgba(0, 0, 0, 0.12)', color: 'rgba(255, 255, 255, 0.87)', borderRadius: '0' },
                header: { padding: '1.25rem' },
                content: { padding: '0 1.25rem 1.25rem' }
            },
            overlaypanel: {
                root: { background: '#282936', borderRadius: '6px', shadow: '0px 11px 15px -7px rgba(0, 0, 0, 0.2), 0px 24px 38px 3px rgba(0, 0, 0, 0.14), 0px 9px 46px 8px rgba(0, 0, 0, 0.12)', color: 'rgba(255, 255, 255, 0.87)' },
                content: { padding: '1.25rem' },
                closeButton: { background: '#b19df7', borderRadius: '50%', color: 'hsl(234, 15%, 13%)', size: '2rem', hoverBackground: '#a28af5', hoverColor: 'hsl(234, 15%, 13%)' },
                arrow: { color: '#282936' }
            },
            menu: {
                root: { background: '#333544', borderRadius: '6px', color: 'rgba(255, 255, 255, 0.87)', padding: '0.25rem 0' },
                item: { color: 'rgba(255, 255, 255, 0.87)', borderRadius: '0', activeColor: 'rgba(255, 255, 255, 0.87)', activeBackground: 'rgb(57, 59, 74)' },
                separator: { margin: '0.25rem 0' },
                submenuHeader: { background: '#333544', color: 'rgba(255, 255, 255, 0.87)', padding: '0.75rem 1.25rem', fontWeight: '700' },
                icon: { activeColor: 'rgba(255, 255, 255, 0.87)' }
            },
            tieredmenu: {
                root: { background: '#333544', borderRadius: '6px', color: 'rgba(255, 255, 255, 0.87)', padding: '0.25rem 0', width: '12.5rem' },
                item: { color: 'rgba(255, 255, 255, 0.87)', borderRadius: '0' },
                submenu: { background: '#333544', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', padding: '0.25rem 0' },
                submenuIcon: { size: '0.875rem' },
                separator: { margin: '0.25rem 0' }
            },
            contextmenu: {
                root: { background: '#333544', borderRadius: '6px', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', color: 'rgba(255, 255, 255, 0.87)', padding: '0.25rem 0' },
                item: { color: 'rgba(255, 255, 255, 0.87)', borderRadius: '0', stockActiveColor: '{primary.color}', activeColor: 'initial', expandedColor: '{contextmenu.item.color}' },
                submenu: { background: '#333544', borderRadius: '6px', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', padding: '0.25rem 0' },
                submenuIcon: { size: '0.875rem' },
                separator: { margin: '0.25rem 0' }
            },
            megamenu: {
                root: { background: '#333544', borderRadius: '6px', color: 'rgba(255, 255, 255, 0.87)', padding: '0.5rem' },
                item: {
                    color: 'rgba(255, 255, 255, 0.87)',
                    borderRadius: '0',
                    rootPressedColor: 'rgba(255, 255, 255, 0.87)',
                    rootPressedBackground: 'rgb(57, 59, 74)',
                    activeColor: 'rgba(255, 255, 255, 0.87)',
                    activeBackground: 'rgb(81, 78, 111)',
                    leafPressedColor: 'rgba(255, 255, 255, 0.87)',
                    leafPressedBackground: 'rgb(57, 59, 74)'
                },
                button: { color: 'rgba(255, 255, 255, 0.6)', borderRadius: '50%', size: '2rem' },
                panel: { background: '#333544', color: 'rgba(255, 255, 255, 0.87)', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)' }
            },
            listbox: {
                root: { background: '#282936', borderRadius: '6px', color: 'rgba(255, 255, 255, 0.87)', invalidBorderColor: '#ff9a9a' },
                option: { hoverBackground: 'rgba(255, 255, 255, 0.03)', hoverColor: 'rgba(255, 255, 255, 0.87)', selectedHoverBackground: 'rgba(177, 157, 247, 0.16)' },
                list: { padding: '0.75rem 0' },
                header: { background: '#282936', color: 'rgba(255, 255, 255, 0.87)', padding: '0.75rem 1.25rem' }
            },
            multiselect: {
                panel: { background: '#282936', borderRadius: '6px', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', color: 'rgba(255, 255, 255, 0.87)' },
                root: { background: '#1d1e27', borderRadius: '6px', filledBackground: '#3e4053', invalidBorderColor: '#ff9a9a', focusShadow: '0 0 0 1px #e0d8fc', focusRing: { width: '0px', offset: '0px' } },
                label: { placeholderColor: 'rgba(255, 255, 255, 0.6)' },
                trigger: { color: 'rgba(255, 255, 255, 0.6)', width: '3rem' },
                list: { padding: '0.75rem 0' },
                header: { background: '#282936', color: 'rgba(255, 255, 255, 0.87)', padding: '0.75rem 1.25rem' },
                option: { selectedHoverBackground: 'rgba(177, 157, 247, 0.16)' }
            },
            calendar: {
                panel: { background: '#282936', borderRadius: '6px', color: 'rgba(255, 255, 255, 0.87)', padding: '0.5rem' },
                header: { background: '#282936', color: 'rgba(255, 255, 255, 0.87)', padding: '0.5rem', fontWeight: '700' },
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
                    selectedBackground: 'rgba(177, 157, 247, 0.16)',
                    selectedColor: '#b19df7',
                    hoverBackground: 'rgba(255, 255, 255, 0.03)',
                    hoverColor: '{calendar.day.color}',
                    todayHoverColor: '#b19df7',
                    todayBackground: 'transparent',
                    todayColor: '#b19df7'
                },
                timePicker: { padding: '0.5rem' },
                buttonbar: { padding: '1rem 0' },
                input: {
                    focusShadow: '0 0 0 1px #e0d8fc',
                    focusBorderColor: '#b19df7',
                    invalidBorderColor: '#ff9a9a',
                    invalidOpenFocusShadow: '0 0 0 1px #e0d8fc',
                    invalidOpenFocusBorderColor: '#b19df7',
                    joinedFrameWidth: '0px',
                    joinedFrameFocusShadow: 'none',
                    joinedFrameInvalidFocusShadow: 'none',
                    joinedBorderWidth: '1px',
                    joinedFocusShadow: '{calendar.input.focusShadow}',
                    joinedOpenFocusShadow: '{calendar.input.openFocusShadow}',
                    joinedInvalidOpenFocusShadow: '{calendar.input.openFocusShadow}',
                    joinedInvalidFocusBorderColor: '#b19df7',
                    joinedInvalidFocusShadow: '{calendar.input.invalidOpenFocusShadow}'
                },
                dropdown: { joinedBorderWidth: '1px' }
            },
            card: {
                root: { background: '#282936', color: 'rgba(255, 255, 255, 0.87)', borderRadius: '6px', shadow: '0 2px 1px -1px rgba(0, 0, 0, 0.2), 0 1px 1px 0 rgba(0, 0, 0, 0.14), 0 1px 3px 0 rgba(0, 0, 0, 0.12)', borderWidth: '0px' },
                body: { padding: '1.25rem' },
                title: { fontSize: '1.5rem', fontWeight: '700', marginBottom: '0.5rem' },
                subtitle: { fontSize: '1em', fontWeight: '400', marginBottom: '0.5rem' },
                content: { paddingY: '1.25rem' },
                footer: { paddingTop: '1.25rem' }
            },
            panel: { root: { background: '#282936', color: 'rgba(255, 255, 255, 0.87)' } },
            paginator: {
                root: { background: '#282936', color: 'rgba(255, 255, 255, 0.6)', borderRadius: '6px' },
                current: { color: 'rgba(255, 255, 255, 0.6)' },
                pageButton: { selectedHoverColor: 'rgb(200, 185, 249)', selectedHoverBackground: 'rgba(177, 157, 247, 0.16)' }
            },
            datatable: {
                columnHeader: { background: '#282936', color: 'rgba(255, 255, 255, 0.87)', fontWeight: '700' },
                cell: { borderWidth: '0 0 1px 0', selectedBackground: 'rgba(177, 157, 247, 0.16)', selectedColor: '#b19df7' },
                header: { background: '#282936', color: 'rgba(255, 255, 255, 0.6)', fontWeight: '700' },
                footer: { background: '#282936', color: 'rgba(255, 255, 255, 0.87)', fontWeight: '700' },
                row: { background: '#282936', color: 'rgba(255, 255, 255, 0.87)', selectedBackground: 'rgba(177, 157, 247, 0.16)', selectedColor: '#b19df7' },
                sortIcon: { selectedColor: '#b19df7' },
                loading: { iconSize: '2rem' },
                columnResize: { color: '#b19df7' },
                filterPanel: { background: '#282936', color: 'rgba(255, 255, 255, 0.87)', borderRadius: '6px', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)' },
                dragSelection: { background: 'rgba(177, 157, 247, 0.16)' }
            },
            chips: {
                multipleContainer: { focusBorderColor: '#b19df7', focusShadow: '0 0 0 1px #e0d8fc', invalidBorderColor: '#ff9a9a', invalidFocusShadow: '0 0 0 1px #e0d8fc', minHeight: 'calc(38rem / 14 + 2px)' },
                input: { color: 'rgba(255, 255, 255, 0.87)' },
                token: { background: '#3e4053', borderRadius: '16px', color: 'rgba(255, 255, 255, 0.87)' }
            },
            inputotp: { root: { gap: '0.5rem' }, input: { focusShadow: '0 0 0 1px #e0d8fc', invalidBorderColor: '#ff9a9a', invalidFocusShadow: '0 0 0 1px #e0d8fc' } },
            password: {
                panel: { background: '#282936', borderRadius: '6px', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', color: 'rgba(255, 255, 255, 0.87)', padding: '1.25rem' },
                meter: { background: '#3e4053', marginBottom: '0.5rem', weakBackground: '#eb9a9c' },
                input: { focusShadow: '0 0 0 1px #e0d8fc', invalidBorderColor: '#ff9a9a', invalidFocusShadow: '0 0 0 1px #e0d8fc' },
                info: { weakColor: 'currentColor' }
            },
            mention: {
                panel: { background: '#282936', borderRadius: '6px', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', color: 'rgba(255, 255, 255, 0.87)' },
                option: { background: 'transparent', borderRadius: '0', color: 'rgba(255, 255, 255, 0.87)', selectedBackground: 'rgba(177, 157, 247, 0.16)', selectedColor: '#b19df7' },
                input: { focusShadow: '0 0 0 1px #e0d8fc', invalidFocusShadow: '0 0 0 1px #e0d8fc' },
                root: { invalidBorderColor: '#ff9a9a' }
            },
            treeselect: {
                root: { background: '#1d1e27', borderRadius: '6px', filledBackground: '#3e4053', invalidBorderColor: '#ff9a9a', focusShadow: '0 0 0 1px #e0d8fc', focusRing: { width: '0px', offset: '0px' } },
                label: { placeholderColor: 'rgba(255, 255, 255, 0.6)', clearance: '1rem' },
                trigger: { color: 'rgba(255, 255, 255, 0.6)', width: '3rem' },
                panel: { background: '#282936', borderRadius: '6px', color: 'rgba(255, 255, 255, 0.87)', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)' },
                header: { background: '#282936', color: 'rgba(255, 255, 255, 0.87)', padding: '0.75rem 1.25rem' },
                node: { selectedHoverBackground: 'rgba(177, 157, 247, 0.16)', selectedFocusBackground: 'rgba(177, 157, 247, 0.16)', legacyFocusShadow: 'inset 0 0 0 0.15rem #e0d8fc' }
            },
            cascadeselect: {
                root: { background: '#1d1e27', borderRadius: '6px', filledBackground: '#3e4053', focusShadow: '0 0 0 1px #e0d8fc', focusRing: { width: '0px', offset: '0px' }, invalidBorderColor: '#ff9a9a' },
                label: { placeholderColor: 'rgba(255, 255, 255, 0.6)' },
                trigger: { color: 'rgba(255, 255, 255, 0.6)', width: '3rem' },
                panel: { borderWidth: '1px', borderColor: '#3e4053' },
                option: { selectedColor: '{cascadeselect.option.color}' }
            },
            slider: {
                root: { background: '#3e4053', borderRadius: '6px', size: '0.286rem' },
                range: { background: '#b19df7' },
                handle: { background: '#3e4053', borderRadius: '50%', width: '1.143rem', height: '1.143rem', hoverBackground: '#b19df7', hoverBorderColor: '#b19df7' }
            },
            rating: { root: { gap: '0.5rem' }, item: { borderRadius: '50%' }, icon: { activeColor: '#b19df7', hoverColor: '#b19df7' } },
            tooltip: {
                root: { background: '#3e4053', borderRadius: '6px', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', color: 'rgba(255, 255, 255, 0.87)' },
                text: { padding: '0.75rem 0.75rem' },
                arrow: { color: '#3e4053' }
            },
            confirmpopup: {
                root: { background: '#282936', borderRadius: '6px', shadow: '0px 11px 15px -7px rgba(0, 0, 0, 0.2), 0px 24px 38px 3px rgba(0, 0, 0, 0.14), 0px 9px 46px 8px rgba(0, 0, 0, 0.12)', color: 'rgba(255, 255, 255, 0.87)' },
                content: { padding: '1.25rem' },
                footer: { padding: '0 1.25rem 1.25rem 1.25rem' },
                icon: { size: '1.5rem' },
                arrow: { color: '#282936' }
            },
            slidemenu: {
                root: { background: '#333544', borderRadius: '6px', color: 'rgba(255, 255, 255, 0.87)', padding: '0.25rem 0' },
                backward: { color: 'rgba(255, 255, 255, 0.87)', padding: '0.75rem 1.25rem' },
                item: { activeColor: '{slidemenu.item.color}' }
            },
            divider: { root: { horizontalMargin: '1.25rem 0', verticalMargin: '0 1.25rem' } },
            fieldset: { root: { background: '#282936', borderRadius: '6px', color: 'rgba(255, 255, 255, 0.87)' } },
            splitter: { root: { background: '#282936', borderRadius: '6px', color: 'rgba(255, 255, 255, 0.87)' } },
            tabview: { nav: { background: 'transparent' } },
            toolbar: { root: { background: '#282936', borderRadius: '6px', gap: '0.5rem', padding: '1.25rem' } },
            treetable: {
                header: { background: '#282936', color: 'rgba(255, 255, 255, 0.6)', fontWeight: '700' },
                footer: { background: '#282936', color: 'rgba(255, 255, 255, 0.87)', fontWeight: '700' },
                columnHeader: { background: '#282936', color: 'rgba(255, 255, 255, 0.87)', fontWeight: '700', selectedHoverBackground: 'rgba(177, 157, 247, 0.16)' },
                row: { background: '#282936', color: 'rgba(255, 255, 255, 0.87)', selectedBackground: 'rgba(177, 157, 247, 0.16)', selectedColor: '#b19df7' },
                cell: { borderWidth: '0 0 1px 0' },
                sortIcon: { selectedColor: '#b19df7' },
                loading: { iconSize: '2rem' },
                columnResize: { color: '#b19df7' }
            },
            dataview: {
                header: { background: '#282936', color: 'rgba(255, 255, 255, 0.6)', fontWeight: '700' },
                footer: { background: '#282936', color: 'rgba(255, 255, 255, 0.87)', fontWeight: '700' },
                content: { background: '#282936', color: 'rgba(255, 255, 255, 0.87)' },
                loading: { iconSize: '2rem' }
            },
            datascroller: {
                header: { background: '#282936', color: 'rgba(255, 255, 255, 0.6)', fontWeight: '700' },
                footer: { background: '#282936', color: 'rgba(255, 255, 255, 0.87)', fontWeight: '700' },
                content: { background: '#282936', color: 'rgba(255, 255, 255, 0.87)' }
            },
            tree: {
                root: { background: '#282936', color: 'rgba(255, 255, 255, 0.87)', borderRadius: '6px', padding: '1.25rem' },
                loading: { iconSize: '2rem' },
                node: { dragoverColor: 'rgba(255, 255, 255, 0.87)', dragoverBackground: 'rgba(255, 255, 255, 0.03)' }
            },
            orderlist: {
                header: { background: '#282936', color: 'rgba(255, 255, 255, 0.87)', fontWeight: '700', borderRadius: '6px' },
                list: { background: '#282936', color: 'rgba(255, 255, 255, 0.87)', padding: '0.75rem 0' },
                filterContainer: { background: '#282936', padding: '1.25rem' }
            },
            picklist: {
                header: { background: '#282936', color: 'rgba(255, 255, 255, 0.87)', fontWeight: '700', borderRadius: '6px' },
                list: { background: '#282936', color: 'rgba(255, 255, 255, 0.87)', padding: '0.75rem 0' },
                filterContainer: { background: '#282936', padding: '1.25rem' }
            },
            breadcrumb: { root: { background: '#333544', borderRadius: '6px', padding: '1rem' }, item: { activeColor: 'rgba(255, 255, 255, 0.87)' } },
            dock: { container: { background: 'rgba(255, 255, 255, 0.1)', borderRadius: '0.5rem', padding: '0.5rem 0.5rem' } },
            menubar: {
                root: { background: '#333544', color: 'rgba(255, 255, 255, 0.87)', borderRadius: '6px', padding: '0.5rem' },
                item: { color: 'rgba(255, 255, 255, 0.87)', borderRadius: '0' },
                submenu: { background: '#333544', padding: '0.25rem 0', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)' }
            },
            panelmenu: { content: { background: '#282936', color: 'rgba(255, 255, 255, 0.87)', padding: '0.25rem 0' }, header: { activeColor: '{primary.color}', activeBackground: '{panelmenu.header.background}' } },
            steps: { connector: { offset: '50%' } },
            badge: {
                root: { background: '#b19df7', color: 'hsl(234, 15%, 13%)', fontSize: '0.75rem', fontWeight: '700', size: '1.5rem' },
                large: { fontSize: '1.125rem', size: '2.25rem' },
                xlarge: { fontSize: '1.5rem', size: '3rem' },
                success: { background: '#93deac', color: '#1d1e27' },
                info: { background: '#9bcaff', color: '#1d1e27' },
                warning: { background: '#ffcf91', color: '#1d1e27' },
                danger: { background: '#eb9a9c', color: '#1d1e27' },
                secondary: { background: '#d4ea93', color: '#1d1e27' }
            },
            chip: { root: { background: '#3e4053', color: 'rgba(255, 255, 255, 0.87)', borderRadius: '16px' }, label: { lineHeight: '1.5' }, image: { size: '2.25rem' }, removeIcon: { borderRadius: '6px', focusRing: { offset: '0' } } },
            message: {
                root: { borderRadius: '6px', padding: '0.75rem 0.75rem', borderWidth: '1px' },
                icon: { size: '1rem' },
                text: { fontSize: '1rem' },
                success: { background: '#e4f8f0', color: '#1ea97c', borderColor: '#1ea97c' },
                info: { background: '#e9e9ff', color: '#696cff', borderColor: '#696cff' },
                warn: { background: '#fff2e2', color: '#cc8925', borderColor: '#cc8925' },
                error: { background: '#ffe7e6', color: '#ff5757', borderColor: '#ff5757' }
            },
            messages: {
                root: { borderRadius: '6px', margin: '1rem 0' },
                wrapper: { padding: '1.25rem 1.75rem' },
                icon: { size: '1.5rem' },
                summary: { fontWeight: '700' },
                closeButton: { background: 'transparent', borderRadius: '50%', size: '2rem', activeBackground: 'initial' },
                success: { background: '#e4f8f0', color: '#1ea97c' },
                info: { background: '#e9e9ff', color: '#696cff', closeButton: { activeBackground: 'rgba(255, 255, 255, 0.5)' } },
                warn: { background: '#fff2e2', color: '#cc8925' },
                error: { background: '#ffe7e6', color: '#ff5757' }
            },
            toast: {
                message: { borderRadius: '6px', margin: '0 0 1rem 0', shadow: 'none' },
                success: { background: '#e4f8f0', color: '#1ea97c', closeButton: { hoverBackground: 'rgba(255, 255, 255, 0.5)', activeBackground: 'rgba(255, 255, 255, 0.5)' } },
                info: { background: '#e9e9ff', color: '#696cff', closeButton: { activeBackground: 'rgba(255, 255, 255, 0.5)' } },
                warn: { background: '#fff2e2', color: '#cc8925', closeButton: { hoverBackground: 'rgba(255, 255, 255, 0.5)', activeBackground: 'rgba(255, 255, 255, 0.5)' } },
                error: { background: '#ffe7e6', color: '#ff5757', closeButton: { hoverBackground: 'rgba(255, 255, 255, 0.5)', activeBackground: 'rgba(255, 255, 255, 0.5)' } },
                closeButton: { activeBackground: 'initial', hoverBackground: 'initial' }
            },
            progressbar: { root: { background: '#3e4053', borderRadius: '6px', height: '1.5rem' }, value: { background: '#b19df7' }, label: { color: 'hsl(234, 15%, 13%)' } },
            skeleton: { root: { background: 'rgba(255, 255, 255, 0.06)', borderRadius: '6px' }, wave: { background: 'linear-gradient(90deg, rgba(255, 255, 255, 0), rgba(255, 255, 255, 0.04), rgba(255, 255, 255, 0))' } },
            tag: {
                root: { background: '#b19df7', color: 'hsl(234, 15%, 13%)', borderRadius: '6px', fontSize: '0.75rem', fontWeight: '700', padding: '0.25rem 0.4rem' },
                icon: { size: '0.75rem' },
                success: { background: '#93deac', color: '#1d1e27' },
                info: { background: '#9bcaff', color: '#1d1e27' },
                warning: { background: '#ffcf91', color: '#1d1e27' },
                danger: { background: '#eb9a9c', color: '#1d1e27' }
            },
            avatar: { root: { background: '#3e4053', borderRadius: '6px' }, large: { width: '3rem', height: '3rem', fontSize: '1.5rem', iconSize: '1.5rem' }, xlarge: { width: '4rem', height: '4rem', fontSize: '2rem', iconSize: '2rem' } },
            carousel: { indicators: { padding: '1rem' } },
            galleria: {
                closeButton: { background: 'transparent', color: '#f8f9fa', borderRadius: '50%', size: '4rem' },
                caption: { background: 'rgba(0, 0, 0, 0.5)', color: '#f8f9fa', padding: '1rem' },
                thumbnailContainer: { background: 'rgba(0, 0, 0, 0.9)', padding: '1rem 0.25rem' },
                indicators: { padding: '1rem', onItemBackground: 'rgba(0, 0, 0, 0.5)' },
                mask: { background: 'rgba(0, 0, 0, 0.9)' }
            },
            timeline: { marker: { background: 'hsl(234, 15%, 13%)', borderRadius: '50%', size: '1rem' }, connector: { color: '#3e4053', size: '2px' }, content: { horizontalPadding: '1rem 0' }, opposite: { horizontalPadding: '1rem 0' } },
            inplace: { display: { borderRadius: '6px', padding: '0.75rem 0.75rem', hoverBackground: 'rgba(255, 255, 255, 0.03)', hoverColor: 'rgba(255, 255, 255, 0.87)' } },
            terminal: { root: { background: '#282936', color: 'rgba(255, 255, 255, 0.87)', padding: '1.25rem' } },
            metergroup: { meterContainer: { background: '#3e4053', borderRadius: '6px', size: '0.5rem' }, meter: { background: '#b19df7' }, root: { gap: '1rem' } },
            organizationchart: {
                node: { background: '#282936', color: 'rgba(255, 255, 255, 0.87)', padding: '1.25rem', selectedBackground: 'rgba(177, 157, 247, 0.16)', selectedColor: '#b19df7' },
                connector: { color: '#3e4053' },
                toggler: { background: 'inherit', color: 'inherit', borderRadius: '50%' }
            },
            scrolltop: {
                root: {
                    background: 'rgba(177, 157, 247, 0.16)',
                    shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)',
                    hoverBackground: 'rgba(177, 157, 247, 0.3616)',
                    activeBackground: 'rgba(177, 157, 247, 0.16)'
                },
                icon: { color: '#b19df7', size: '1.5rem' }
            },
            speeddial: { mask: { background: 'rgba(0, 0, 0, 0.4)', borderRadius: '6px' } },
            stepper: {
                nav: { padding: '0' },
                header: { padding: '0.5rem' },
                action: { background: 'transparent', borderRadius: '6px' },
                number: { activeBackground: 'rgba(177, 157, 247, 0.16)', activeColor: '#b19df7' },
                title: { activeColor: 'rgba(255, 255, 255, 0.87)' },
                separator: { color: '#3e4053', size: '2px', horizontalMargin: '1rem', completedColor: '#b19df7', verticalMargin: 'calc(1.75rem + 2px)' },
                panels: { background: '#282936', color: 'rgba(255, 255, 255, 0.87)', padding: '1.25rem' },
                content: { background: '#282936', color: 'rgba(255, 255, 255, 0.87)' }
            },
            floatlabel: { label: { color: 'rgba(255, 255, 255, 0.6)', offsetX: '0.75rem', transitionDuration: '0.2s', invalidColor: '#ff9a9a', activeColor: '{floatlabel.label.color}', activeFontSize: '12px' } },
            iconfield: { root: { iconOffset: '0.75rem', inputPadding: '2.5rem' } },
            colorpicker: { panel: { background: '#282936' }, handle: { borderColor: 'rgba(255, 255, 255, 0.87)' } },
            fileupload: { buttonbar: { background: '#282936', color: 'rgba(255, 255, 255, 0.87)', padding: '1.25rem', gap: '0.5rem' }, content: { background: '#282936', color: 'rgba(255, 255, 255, 0.87)', padding: '2rem 1rem' } },
            inputmask: { root: { focusShadow: '0 0 0 1px #e0d8fc', invalidBorderColor: '#ff9a9a', invalidFocusShadow: '0 0 0 1px #e0d8fc', placeholderColor: 'rgba(255, 255, 255, 0.6)' } },
            inputtextarea: { root: { focusShadow: '0 0 0 1px #e0d8fc', invalidBorderColor: '#ff9a9a', invalidFocusShadow: '0 0 0 1px #e0d8fc' } },
            inputnumber: { input: { focusShadow: '0 0 0 1px #e0d8fc', invalidBorderColor: '#ff9a9a', invalidFocusShadow: '0 0 0 1px #e0d8fc', placeholderColor: 'rgba(255, 255, 255, 0.6)' } },
            inputgroup: { addon: { minWidth: '3rem', paddingX: '0.75rem', paddingY: '0.75rem' } },
            multistatecheckbox: { root: { invalidBorderColor: '#ff9a9a' } },
            tristatecheckbox: { root: { invalidBorderColor: '#ff9a9a' } },
            image: { indicator: { color: '#f8f9fa' }, action: { color: '#f8f9fa', hoverColor: '#f8f9fa', activeColor: '#f8f9fa' }, mask: { color: '#fff' } },
            mobilenav: { mask: { background: 'rgba(0, 0, 0, 0.4)', unstyledBackground: 'rgba(0, 0, 0, 0.4)' } }
        },
        semantic: {
            colorSchemeValue: 'dark',
            typography: { fontFamily: 'Lato, Helvetica, sans-serif', fontSize: '1rem', componentFontSize: '1rem' },
            spacing: { inline: '0.5rem', content: '1.25rem' },
            disabledOpacity: '0.4',
            primary: { 500: '#b19df7', color: '#b19df7', contrastColor: 'hsl(234, 15%, 13%)', hoverColor: '#a28af5', activeColor: '#9378f4' },
            buttonPalette: { primary: 'hsl(234, 15%, 13%)', primaryActive: 'hsl(234, 15%, 13%)', primaryQuiet: '#b19df7' },
            text: { color: 'rgba(255, 255, 255, 0.87)', mutedColor: 'rgba(255, 255, 255, 0.6)' },
            surface: {
                0: '#1d1e27',
                50: '#34343d',
                100: '#4a4b52',
                200: '#616268',
                300: '#77787d',
                400: '#8e8f93',
                500: '#a5a5a9',
                600: '#bbbcbe',
                700: '#d2d2d4',
                800: '#e8e9e9',
                900: '#ffffff',
                950: '#ffffff',
                ground: '#1d1e27',
                section: '#1d1e27',
                card: '#282936',
                overlay: '#282936',
                border: '#3e4053'
            },
            overlay: { background: '#282936', color: 'rgba(255, 255, 255, 0.87)', borderColor: '#3e4053' },
            selectionSurface: { subtle: '#1d1e27', filled: 'rgba(255, 255, 255, 0.03)', hover: 'rgba(255, 255, 255, 0.03)', active: '#3e4053', selectedText: '#b19df7', selectedBackground: 'rgba(177, 157, 247, 0.16)' },
            focusRing: { width: '1px', color: '#e0d8fc', shadow: '0 0 0 1px #e0d8fc' },
            formField: {
                paddingX: '0.75rem',
                paddingY: '0.75rem',
                borderWidth: '1px',
                borderStyle: 'solid',
                borderColor: '#3e4053',
                color: 'rgba(255, 255, 255, 0.87)',
                background: '#1d1e27',
                borderRadius: '6px',
                hoverBorderColor: '#b19df7',
                focusBorderColor: '#b19df7',
                filledBackground: '#3e4053'
            }
        },
        primitive: { borderRadius: { sm: '6px', md: '6px', lg: '6px', xl: '6px' } },
        extend: {
            legacyFlex: {
                gray: { 50: '#e8e9e9', 100: '#d2d2d4', 200: '#bbbcbe', 300: '#a5a5a9', 400: '#8e8f93', 500: '#77787d', 600: '#616268', 700: '#4a4b52', 800: '#34343d', 900: '#1d1e27' },
                blue: { 50: '#f6fbfe', 100: '#d6ecfc', 200: '#b5ddfa', 300: '#95cef8', 400: '#74bff5', 500: '#54b0f3', 600: '#4796cf', 700: '#3b7baa', 800: '#2e6186', 900: '#224661' },
                green: { 50: '#f4fcf8', 100: '#ccf2dc', 200: '#a3e7c1', 300: '#7adca6', 400: '#52d28a', 500: '#29c76f', 600: '#23a95e', 700: '#1d8b4e', 800: '#176d3d', 900: '#10502c' },
                yellow: { 50: '#fefdf6', 100: '#fcf4d6', 200: '#faebb5', 300: '#f8e295', 400: '#f5d974', 500: '#f3d054', 600: '#cfb147', 700: '#aa923b', 800: '#86722e', 900: '#615322' },
                cyan: { 50: '#f5fcfd', 100: '#d1f2f5', 200: '#ace8ed', 300: '#87dee6', 400: '#63d3de', 500: '#3ec9d6', 600: '#35abb6', 700: '#2b8d96', 800: '#226f76', 900: '#195056' },
                pink: { 50: '#fef6f7', 100: '#fad6d6', 200: '#f6b5b6', 300: '#f29596', 400: '#ee7475', 500: '#ea5455', 600: '#c74748', 700: '#a43b3c', 800: '#812e2f', 900: '#5e2222' },
                indigo: { 50: '#f6f7fe', 100: '#d6dafc', 200: '#b5bcfa', 300: '#959ff8', 400: '#7481f5', 500: '#5464f3', 600: '#4755cf', 700: '#3b46aa', 800: '#2e3786', 900: '#222861' },
                teal: { 50: '#f3fcf9', 100: '#c5f1e1', 200: '#97e5c9', 300: '#69dab1', 400: '#3bce99', 500: '#0dc381', 600: '#0ba66e', 700: '#09895a', 800: '#076b47', 900: '#054e34' },
                orange: { 50: '#fffaf6', 100: '#ffe8d2', 200: '#ffd6ae', 300: '#ffc38a', 400: '#ffb166', 500: '#ff9f42', 600: '#d98738', 700: '#b36f2e', 800: '#8c5724', 900: '#66401a' },
                bluegray: { 50: '#f7f8fa', 100: '#dbdfe8', 200: '#bec5d6', 300: '#a1abc4', 400: '#8592b2', 500: '#6878a0', 600: '#586688', 700: '#495470', 800: '#394258', 900: '#2a3040' },
                purple: { 50: '#f8f6fe', 100: '#ddd6fc', 200: '#c2b5fa', 300: '#a895f8', 400: '#8d74f5', 500: '#7254f3', 600: '#6147cf', 700: '#503baa', 800: '#3f2e86', 900: '#2e2261' },
                red: { 50: '#fff5f6', 100: '#ffcfd4', 200: '#ffa9b2', 300: '#ff848f', 400: '#ff5e6d', 500: '#ff384b', 600: '#d93040', 700: '#b32735', 800: '#8c1f29', 900: '#66161e' },
                surfaceSection: '#1d1e27'
            }
        }
    }
};

export default legacyPresetOverrides;
