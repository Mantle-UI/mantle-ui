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
                    raisedShadow: '0px 3px 1px -2px rgba(0, 0, 0, 0.2), 0px 2px 2px 0px rgba(0, 0, 0, 0.14), 0px 1px 5px 0px rgba(0, 0, 0, 0.12)',
                    paddingX: '1rem',
                    paddingY: '0.429rem',
                    background: '{primary.color}',
                    borderWidth: '1px',
                    borderStyle: 'solid',
                    borderColor: '#7b95a3',
                    color: '{primary.contrastColor}',
                    hoverBackground: '{primary.hoverColor}',
                    hoverColor: '#ffffff',
                    activeBackground: '{primary.activeColor}',
                    activeColor: '#ffffff',
                    fontWeight: 'normal',
                    gap: '0px',
                    iconOnlyWidth: '2.357rem',
                    iconOnlyPadding: '0.429rem 0',
                    focusShadow: '0 0 0 0.2rem #e4e9ec',
                    focusOutline: '0 none'
                },
                small: { fontSize: '0.875rem', paddingX: '0.875rem', paddingY: '0.375375rem' },
                large: { fontSize: '1.25rem', paddingX: '1.25rem', paddingY: '0.53625rem' },
                outlined: { background: 'transparent' },
                quiet: { color: '#7b95a3', hoverBackground: 'rgba(123, 149, 163, 0.04)', hoverBorderColor: 'transparent' },
                text: { background: 'transparent', borderColor: 'transparent' },
                secondary: { quietHoverBackground: 'rgba(163, 137, 123, 0.04)', background: '#a3897b', color: '#ffffff', hoverBackground: '#8e6f5f', hoverColor: '#ffffff', activeBackground: '#7a5743', activeColor: '#ffffff', quietColor: '#a3897b' },
                success: { quietHoverBackground: 'rgba(163, 226, 198, 0.04)', background: '#a3e2c6', color: '#323e39', hoverBackground: '#80caaa', hoverColor: '#323e39', activeBackground: '#31b57c', activeColor: '#323e39', quietColor: '#a3e2c6' },
                info: { quietHoverBackground: 'rgba(163, 222, 248, 0.04)', background: '#a3def8', color: '#3d4447', hoverBackground: '#81cbec', hoverColor: '#3d4447', activeBackground: '#3ea9db', activeColor: '#3d4447', quietColor: '#a3def8' },
                warning: { quietHoverBackground: 'rgba(255, 227, 142, 0.04)', background: '#ffe38e', color: '#333333', hoverBackground: '#ffd95e', hoverColor: '#333333', activeBackground: '#ffce3c', activeColor: '#333333', quietColor: '#ffe38e' },
                danger: { quietHoverBackground: 'rgba(244, 182, 182, 0.04)', background: '#f4b6b6', color: '#262222', hoverBackground: '#ef9999', hoverColor: '#262222', activeBackground: '#eb5656', activeColor: '#262222', quietColor: '#f4b6b6' },
                help: { quietHoverBackground: 'rgba(233, 190, 241, 0.04)', background: '#e9bef1', color: '#333333', hoverBackground: '#de9eea', hoverColor: '#333333', activeBackground: '#d37de3', activeColor: '#333333', quietColor: '#e9bef1' },
                link: {
                    color: '#617c8a',
                    background: 'transparent',
                    borderColor: 'transparent',
                    hoverColor: '#617c8a',
                    hoverBackground: 'transparent',
                    hoverBorderColor: 'transparent',
                    activeColor: '#617c8a',
                    activeBackground: 'transparent',
                    activeBorderColor: 'transparent'
                }
            },
            selectButton: { button: { invalidBorderColor: '#e7a3a3' } },
            toggleButton: { root: { invalidBorderColor: '#e7a3a3' } },
            inputtext: {
                root: {
                    background: '#ffffff',
                    borderRadius: '2px',
                    color: '#666666',
                    hoverBorderColor: '#a6a6a6',
                    focusBorderColor: '#7b95a3',
                    focusShadow: '0 0 0 0.2rem #e4e9ec',
                    filledBackground: '#f4f4f4',
                    invalidBorderColor: '#e7a3a3',
                    invalidFocusShadow: '0 0 0 0.2rem #e4e9ec'
                },
                small: { paddingX: '0.375375rem', paddingY: '0.375375rem', fontSize: '0.875rem' },
                large: { paddingX: '0.53625rem', paddingY: '0.53625rem', fontSize: '1.25rem' }
            },
            dropdown: {
                root: {
                    background: '#ffffff',
                    borderRadius: '2px',
                    hoverBorderColor: '#a6a6a6',
                    focusBorderColor: '#7b95a3',
                    filledBackground: '#f4f4f4',
                    focusShadow: '0 0 0 0.2rem #e4e9ec',
                    invalidBorderColor: '#e7a3a3',
                    invalidFocusShadow: '0 0 0 0.2rem #e4e9ec'
                },
                label: { placeholderColor: '#a6a6a6', clearPadding: '1.429rem' },
                trigger: { color: '#a6a6a6', width: '2.357rem' },
                panel: { background: '#ffffff', color: '#666666', borderRadius: '2px', shadow: '0 0 6px 0 rgba(0, 0, 0, 0.16)', listPadding: '0', borderWidth: '1px', borderColor: '#eaeaea' },
                header: { padding: '0.429rem 0.857rem', filterPadding: '1.429rem', filterIconOffset: '0.429rem', borderColor: '#dadada' },
                option: { color: '#666666', padding: '0.429rem 0.857rem', focusBackground: '#f4f4f4', selectedBackground: '#afd3c8', selectedFocusBackground: '#aed3c7' },
                optionGroup: { padding: '0.857rem', color: '#666666', background: '#f4f4f4', fontWeight: '700' }
            },
            autocomplete: {
                panel: { background: '#ffffff', borderRadius: '2px', color: '#666666', shadow: '0 0 6px 0 rgba(0, 0, 0, 0.16)' },
                option: { color: '#666666', background: 'transparent', borderRadius: '0', groupColor: '#666666', groupBackground: '#f4f4f4', selectedBackground: '#afd3c8', selectedColor: '#385048' },
                multipleContainer: {
                    gap: '0.5rem',
                    hoverBorderColor: '#a6a6a6',
                    focusBorderColor: '#7b95a3',
                    focusShadow: '0 0 0 0.2rem #e4e9ec',
                    invalidBorderColor: '#e7a3a3',
                    invalidFocusShadow: '0 0 0 0.2rem #e4e9ec',
                    joinedInvalidFocusShadow: '{autocomplete.multipleContainer.invalidFocusShadow}'
                },
                multipleInput: { color: '#666666' },
                token: { background: '#afd3c8', borderRadius: '2px', color: '#385048' },
                input: {
                    focusShadow: '0 0 0 0.2rem #e4e9ec',
                    invalidBorderColor: '#e7a3a3',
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
                    color: '#666666',
                    height: '20px',
                    width: '20px',
                    borderRadius: '2px',
                    checkedBackground: '#7b95a3',
                    checkedBorderColor: '#7b95a3',
                    checkedHoverBackground: '#617c8a',
                    checkedHoverBorderColor: '#617c8a',
                    focusBorderColor: '#7b95a3',
                    invalidBorderColor: '#e7a3a3',
                    invalidHoverBorderColor: 'color-mix(in srgb, {checkbox.root.invalidBorderColor} 92%, black)',
                    invalidCheckedHoverBackground: '{checkbox.root.invalidHoverBorderColor}',
                    invalidCheckedColor: '#18181b'
                }
            },
            radiobutton: {
                root: {
                    background: '#ffffff',
                    color: '#666666',
                    borderRadius: '50%',
                    height: '20px',
                    width: '20px',
                    checkedBackground: '#7b95a3',
                    checkedBorderColor: '#7b95a3',
                    checkedHoverBackground: '#617c8a',
                    checkedHoverBorderColor: '#617c8a',
                    focusBorderColor: '#7b95a3',
                    invalidBorderColor: '#e7a3a3'
                },
                icon: { size: '12px' }
            },
            inputswitch: {
                root: {
                    height: '1.75rem',
                    width: '3rem',
                    background: '#ffffff',
                    borderRadius: '30px',
                    handleBackground: '#7b95a3',
                    checkedBackground: '#afd3c8',
                    checkedHandleBackground: '#385048',
                    checkedHoverBackground: '#afd3c8',
                    invalidBorderColor: '#e7a3a3'
                },
                handle: { size: '1.25rem', offset: '0.25rem', borderRadius: '50%', transitionDuration: '0.2s' }
            },
            dialog: {
                root: { borderRadius: '2px', shadow: '0 0 6px 0 rgba(0, 0, 0, 0.16)', borderWidth: '1px', borderStyle: 'solid', borderColor: '#f1f1f1', background: '#ffffff', color: '#666666' },
                header: { background: '#7b95a3', color: '#ffffff', padding: '1rem' },
                content: { background: '#ffffff', color: '#666666', padding: '1rem' },
                footer: { background: '#ffffff', color: '#666666', padding: '0.571rem 1rem' },
                title: { fontSize: '1rem', fontWeight: '700' },
                closeButton: { background: 'transparent', color: '#ffffff', borderRadius: '50%', size: '2rem', hoverBackground: 'transparent', hoverColor: '#ffffff' },
                mask: { background: 'rgba(0, 0, 0, 0.4)' }
            },
            sidebar: { root: { background: '#ffffff', shadow: '0 0 6px 0 rgba(0, 0, 0, 0.16)', color: '#666666', borderRadius: '0' }, header: { padding: '0.857rem 1rem' }, content: { padding: '0 1rem 0.571rem' } },
            overlaypanel: {
                root: { background: '#ffffff', borderRadius: '2px', shadow: '0 0 6px 0 rgba(0, 0, 0, 0.16)', color: '#666666' },
                content: { padding: '0.571rem 1rem' },
                closeButton: { background: '#7b95a3', borderRadius: '50%', color: '#ffffff', size: '2rem', hoverBackground: '#6c8999', hoverColor: '#ffffff' },
                arrow: { color: '#ffffff' }
            },
            menu: {
                root: { background: '#ffffff', borderRadius: '2px', color: '#666666', padding: '0' },
                item: { color: '#666666', borderRadius: '0', activeColor: 'rgb(102, 102, 102)', activeBackground: 'rgb(234, 234, 234)' },
                separator: { margin: '0' },
                submenuHeader: { background: '#f4f4f4', color: '#666666', padding: '0.857rem', fontWeight: '700' },
                icon: { activeColor: 'rgb(102, 102, 102)' }
            },
            tieredmenu: {
                root: { background: '#ffffff', borderRadius: '2px', color: '#666666', padding: '0', width: '12.5rem' },
                item: { color: '#666666', borderRadius: '0', activeColor: '#666666' },
                submenu: { background: '#ffffff', shadow: '0 0px 6px 0 rgba(0, 0, 0, 0.16)', padding: '0' },
                submenuIcon: { size: '0.875rem' },
                separator: { margin: '0' }
            },
            contextmenu: {
                root: { background: '#ffffff', borderRadius: '2px', shadow: '0 0px 6px 0 rgba(0, 0, 0, 0.16)', color: '#666666', padding: '0' },
                item: { color: '#666666', borderRadius: '0', stockActiveColor: '{primary.color}', activeColor: 'initial', expandedColor: '{contextmenu.item.color}' },
                submenu: { background: '#ffffff', borderRadius: '2px', shadow: '0 0px 6px 0 rgba(0, 0, 0, 0.16)', padding: '0' },
                submenuIcon: { size: '0.875rem' },
                separator: { margin: '0' }
            },
            megamenu: {
                root: { background: '#ffffff', borderRadius: '2px', color: '#666666', padding: '0.5rem' },
                item: {
                    color: '#666666',
                    borderRadius: '0',
                    rootPressedColor: 'rgb(102, 102, 102)',
                    rootPressedBackground: 'rgb(234, 234, 234)',
                    activeColor: 'rgb(102, 102, 102)',
                    activeBackground: 'rgb(234, 234, 234)',
                    leafPressedColor: 'rgb(102, 102, 102)',
                    leafPressedBackground: 'rgb(234, 234, 234)'
                },
                button: { color: '#666666', borderRadius: '50%', size: '2rem' },
                panel: { background: '#ffffff', color: '#666666', shadow: '0 0px 6px 0 rgba(0, 0, 0, 0.16)' }
            },
            listbox: {
                root: { background: '#ffffff', borderRadius: '2px', color: '#666666', invalidBorderColor: '#e7a3a3' },
                option: { hoverBackground: '#f4f4f4', hoverColor: '#666666' },
                list: { padding: '0' },
                header: { background: '#ffffff', color: '#666666', padding: '0.429rem 0.857rem' }
            },
            multiselect: {
                panel: { background: '#ffffff', borderRadius: '2px', shadow: '0 0 6px 0 rgba(0, 0, 0, 0.16)', color: '#666666' },
                root: { background: '#ffffff', borderRadius: '2px', filledBackground: '#f4f4f4', invalidBorderColor: '#e7a3a3', focusShadow: '0 0 0 0.2rem #e4e9ec', focusRing: { width: '0px', offset: '0px' } },
                label: { placeholderColor: '#a6a6a6' },
                trigger: { color: '#a6a6a6', width: '2.357rem' },
                list: { padding: '0' },
                header: { background: '#ffffff', color: '#666666', padding: '0.429rem 0.857rem' }
            },
            calendar: {
                panel: { background: '#ffffff', borderRadius: '2px', color: '#666666', padding: '0.857rem' },
                header: { background: '#ffffff', color: '#666666', padding: '0.5rem', fontWeight: '700' },
                navigationButton: {
                    color: '#a6a6a6',
                    size: '2rem',
                    borderRadius: '50%',
                    hoverColor: '#666666',
                    hoverBackground: 'transparent',
                    overlayActiveColor: '{calendar.navigationButton.hoverColor}',
                    overlayActiveBackground: '{calendar.navigationButton.hoverBackground}'
                },
                grid: { headerPadding: '0.5rem', cellPadding: '0.5rem', compactHeaderPadding: '0.25rem', compactCellPadding: '0.25rem' },
                day: { size: '2.5rem', borderRadius: '2px', selectedBackground: '#afd3c8', selectedColor: '#385048', color: '#666666', hoverBackground: '#f4f4f4', hoverColor: '{calendar.day.color}', todayHoverColor: '#666666' },
                timePicker: { padding: '0.857rem 0 0.429rem 0' },
                buttonbar: { padding: '0.857rem 0 0.429rem 0' },
                input: {
                    focusShadow: '0 0 0 0.2rem #e4e9ec',
                    focusBorderColor: '#7b95a3',
                    invalidBorderColor: '#e7a3a3',
                    invalidOpenFocusShadow: '0 0 0 0.2rem #e4e9ec',
                    invalidOpenFocusBorderColor: '#7b95a3',
                    joinedFrameWidth: '0px',
                    joinedFrameFocusShadow: 'none',
                    joinedFrameInvalidFocusShadow: 'none',
                    joinedBorderWidth: '1px',
                    joinedFocusShadow: '{calendar.input.focusShadow}',
                    joinedOpenFocusShadow: '{calendar.input.openFocusShadow}',
                    joinedInvalidOpenFocusShadow: '{calendar.input.openFocusShadow}',
                    joinedInvalidFocusBorderColor: '#7b95a3',
                    joinedInvalidFocusShadow: '{calendar.input.invalidOpenFocusShadow}'
                },
                dropdown: { joinedBorderWidth: '1px' }
            },
            card: {
                root: { background: '#ffffff', color: '#666666', borderRadius: '2px', shadow: '0 1px 3px rgba(0, 0, 0, 0.12), 0 1px 2px rgba(0, 0, 0, 0.24)', borderWidth: '0px' },
                body: { padding: '1rem' },
                title: { fontSize: '1.5rem', fontWeight: '700', marginBottom: '0.5rem' },
                subtitle: { fontSize: '1em', fontWeight: '700', marginBottom: '0.5rem' },
                content: { paddingY: '1rem' },
                footer: { paddingTop: '1rem' }
            },
            paginator: { root: { background: '#ffffff', color: '#666666', borderRadius: '2px' }, current: { color: '#666666' } },
            datatable: {
                columnHeader: { background: '#ffffff', color: '#666666', fontWeight: '700' },
                cell: { borderWidth: '1px', selectedBackground: '#afd3c8', selectedColor: '#385048' },
                header: { background: '#7b95a3', color: '#ffffff', fontWeight: '700' },
                footer: { background: '#ffffff', color: '#666666' },
                row: { background: '#ffffff', color: '#666666', selectedBackground: '#afd3c8', selectedColor: '#385048' },
                sortIcon: { selectedColor: '#385048' },
                loading: { iconSize: '2rem' },
                columnResize: { color: '#7b95a3' },
                filterPanel: { background: '#ffffff', color: '#666666', borderRadius: '2px', shadow: '0 0 6px 0 rgba(0, 0, 0, 0.16)' },
                dragSelection: { background: 'rgba(123, 149, 163, 0.16)' },
                reorderIndicator: { rowColor: '#afd3c8' }
            },
            chips: {
                multipleContainer: { focusBorderColor: '#7b95a3', focusShadow: '0 0 0 0.2rem #e4e9ec', invalidBorderColor: '#e7a3a3', invalidFocusShadow: '0 0 0 0.2rem #e4e9ec', minHeight: 'calc(31rem / 14 + 2px)' },
                input: { color: '#666666' },
                token: { background: '#dadada', borderRadius: '16px', color: '#666666' }
            },
            inputotp: { root: { gap: '0.5rem' }, input: { focusShadow: '0 0 0 0.2rem #e4e9ec', invalidBorderColor: '#e7a3a3', invalidFocusShadow: '0 0 0 0.2rem #e4e9ec' } },
            password: {
                panel: { background: '#ffffff', borderRadius: '2px', shadow: '0 0 6px 0 rgba(0, 0, 0, 0.16)', color: '#666666', padding: '0.571rem 1rem' },
                meter: { background: '#efefef', marginBottom: '0.5rem' },
                input: { focusShadow: '0 0 0 0.2rem #e4e9ec', invalidBorderColor: '#e7a3a3', invalidFocusShadow: '0 0 0 0.2rem #e4e9ec' },
                info: { weakColor: 'currentColor', mediumColor: 'currentColor', strongColor: 'currentColor' }
            },
            mention: {
                panel: { background: '#ffffff', borderRadius: '2px', shadow: '0 0 6px 0 rgba(0, 0, 0, 0.16)', color: '#666666' },
                option: { background: 'transparent', borderRadius: '0', color: '#666666', selectedBackground: '#afd3c8', selectedColor: '#385048' },
                input: { focusShadow: '0 0 0 0.2rem #e4e9ec', invalidFocusShadow: '0 0 0 0.2rem #e4e9ec' },
                root: { invalidBorderColor: '#e7a3a3' }
            },
            treeselect: {
                root: { background: '#ffffff', borderRadius: '2px', filledBackground: '#f4f4f4', invalidBorderColor: '#e7a3a3', focusShadow: '0 0 0 0.2rem #e4e9ec', focusRing: { width: '0px', offset: '0px' } },
                label: { placeholderColor: '#a6a6a6', clearance: '1rem' },
                trigger: { color: '#a6a6a6', width: '2.357rem' },
                panel: { background: '#ffffff', borderRadius: '2px', color: '#666666', shadow: '0 0 6px 0 rgba(0, 0, 0, 0.16)' },
                header: { background: '#ffffff', color: '#666666', padding: '0.429rem 0.857rem' }
            },
            cascadeselect: {
                root: { background: '#ffffff', borderRadius: '2px', filledBackground: '#f4f4f4', focusShadow: '0 0 0 0.2rem #e4e9ec', focusRing: { width: '0px', offset: '0px' }, invalidBorderColor: '#e7a3a3' },
                label: { placeholderColor: '#a6a6a6' },
                trigger: { color: '#a6a6a6', width: '2.357rem' },
                panel: { borderWidth: '1px', borderColor: '#eaeaea' }
            },
            slider: {
                root: { background: '#c4c4c4', borderRadius: '2px', size: '0.286rem' },
                range: { background: '#7b95a3' },
                handle: { background: '#ffffff', borderRadius: '50%', width: '1.429rem', height: '1.429rem', hoverBackground: '2px solid #7f7f7f', hoverBorderColor: '#7b95a3' }
            },
            rating: { root: { gap: '0.5rem' }, item: { borderRadius: '50%' }, icon: { activeColor: '#7b95a3', hoverColor: '#7b95a3' } },
            tooltip: { root: { background: '#afd3c8', borderRadius: '2px', shadow: '0 0 6px 0 rgba(0, 0, 0, 0.16)', color: '#385048' }, text: { padding: '0.429rem 0.429rem' }, arrow: { color: '#afd3c8' } },
            confirmpopup: {
                root: { background: '#ffffff', borderRadius: '2px', shadow: '0 0 6px 0 rgba(0, 0, 0, 0.16)', color: '#666666' },
                content: { padding: '0.571rem 1rem' },
                footer: { padding: '0 1rem 0.571rem 1rem' },
                icon: { size: '1.5rem' },
                arrow: { color: '#ffffff' }
            },
            slidemenu: { root: { background: '#ffffff', borderRadius: '2px', color: '#666666', padding: '0' }, backward: { color: '#666666', padding: '0.857rem' }, item: { activeColor: '{slidemenu.item.color}' } },
            divider: { root: { horizontalMargin: '1rem 0', verticalMargin: '0 1rem' } },
            fieldset: { root: { background: '#ffffff', borderRadius: '2px', color: '#666666' } },
            splitter: { root: { background: '#ffffff', borderRadius: '2px', color: '#666666' } },
            tabview: { nav: { background: 'transparent' }, header: { selectedBackground: '#afd3c8', selectedColor: '#385048' } },
            toolbar: { root: { background: '#7b95a3', borderRadius: '2px', gap: '0.5rem', padding: '0.857rem 1rem' } },
            treetable: {
                header: { background: '#7b95a3', color: '#ffffff', fontWeight: '700' },
                footer: { background: '#ffffff', color: '#666666' },
                columnHeader: { background: '#ffffff', color: '#666666', fontWeight: '700' },
                row: { background: '#ffffff', color: '#666666', selectedBackground: '#afd3c8', selectedColor: '#385048' },
                cell: { borderWidth: '1px' },
                sortIcon: { selectedColor: '#385048' },
                loading: { iconSize: '2rem' },
                columnResize: { color: '#7b95a3' }
            },
            dataview: {
                header: { background: '#7b95a3', color: '#ffffff', fontWeight: '700' },
                footer: { background: '#ffffff', color: '#666666', fontWeight: 'normal' },
                content: { background: '#ffffff', color: '#666666' },
                loading: { iconSize: '2rem' }
            },
            datascroller: { header: { background: '#7b95a3', color: '#ffffff', fontWeight: '700' }, footer: { background: '#ffffff', color: '#666666', fontWeight: 'normal' }, content: { background: '#ffffff', color: '#666666' } },
            tree: {
                root: { background: '#ffffff', color: '#666666', borderRadius: '2px', padding: '0.571rem 1rem' },
                loading: { iconSize: '2rem' },
                node: { color: '#666666', focusColor: '#666666', hoverColor: '#666666', selectedColor: '{text.color}', dragoverColor: '#666666', dragoverBackground: '#f4f4f4' }
            },
            orderlist: {
                header: { background: '#7b95a3', color: '#ffffff', fontWeight: '700', borderRadius: '2px' },
                list: { background: '#ffffff', color: '#666666', padding: '0' },
                filterContainer: { background: '#ffffff', padding: '0.857rem 1rem' }
            },
            picklist: {
                header: { background: '#7b95a3', color: '#ffffff', fontWeight: '700', borderRadius: '2px' },
                list: { background: '#ffffff', color: '#666666', padding: '0' },
                filterContainer: { background: '#ffffff', padding: '0.857rem 1rem' }
            },
            breadcrumb: { root: { background: '#ffffff', borderRadius: '2px', padding: '0.571rem 1rem' }, item: { activeColor: '#666666' } },
            dock: { container: { background: 'rgba(255, 255, 255, 0.1)', borderRadius: '0.5rem', padding: '0.5rem 0.5rem' }, item: { activeColor: '{dock.icon.hoverColor}' } },
            menubar: {
                root: { background: '#ffffff', color: '#666666', borderRadius: '2px', padding: '0.5rem' },
                item: { color: '#666666', borderRadius: '0', activeColor: '{menubar.item.color}' },
                submenu: { background: '#ffffff', padding: '0', shadow: '0 0px 6px 0 rgba(0, 0, 0, 0.16)' }
            },
            panelmenu: { content: { background: '#ffffff', color: '#666666', padding: '0' }, item: { activeColor: '#666666' } },
            steps: { connector: { offset: '50%' } },
            badge: {
                root: { background: '#7b95a3', color: '#292929', fontSize: '0.75rem', fontWeight: '700', size: '1.5rem' },
                large: { fontSize: '1.125rem', size: '2.25rem' },
                xlarge: { fontSize: '1.5rem', size: '3rem' },
                success: { background: '#a3e2c6', color: '#323e39' },
                info: { background: '#a3def8', color: '#3d4447' },
                warning: { background: '#ffe38e', color: '#333333' },
                danger: { background: '#f4b6b6', color: '#262222' },
                secondary: { background: '#a3897b', color: '#262626' }
            },
            chip: { root: { background: '#dadada', color: '#666666', borderRadius: '16px' }, label: { lineHeight: '1.5' }, image: { size: '1.929rem' }, removeIcon: { borderRadius: '2px', focusRing: { offset: '0' } } },
            message: {
                root: { borderRadius: '2px', padding: '0.5rem', borderWidth: '1px' },
                icon: { size: '1rem' },
                text: { fontSize: '1rem' },
                success: { background: '#a3e2c6', color: '#212121', borderColor: '#a3e2c6' },
                info: { background: '#a3def8', color: '#212121', borderColor: '#79c8eb' },
                warn: { background: '#ffe277', color: '#212121', borderColor: '#ffe277' },
                error: { background: '#ff8b8b', color: '#212121', borderColor: '#ff8b8b' }
            },
            messages: {
                root: { borderRadius: '2px', margin: '1rem 0' },
                wrapper: { padding: '1rem' },
                icon: { size: '1.5rem' },
                summary: { fontWeight: '700' },
                closeButton: { background: 'transparent', borderRadius: '50%', size: '2rem' },
                success: { background: '#a3e2c6', color: '#212121' },
                info: { background: '#a3def8', color: '#212121' },
                warn: { background: '#ffe277', color: '#212121' },
                error: { background: '#ff8b8b', color: '#212121' }
            },
            toast: {
                message: { borderRadius: '2px', margin: '0 0 1rem 0', shadow: '0 3px 6px 0 rgba(0, 0, 0, 0.16)' },
                success: { background: '#a3e2c6', color: '#212121' },
                info: { background: '#a3def8', color: '#212121' },
                warn: { background: '#ffe277', color: '#212121' },
                error: { background: '#ff8b8b', color: '#212121' }
            },
            progressbar: { root: { background: '#efefef', borderRadius: '2px', height: '24px' }, value: { background: '#7b95a3' }, label: { color: '#000000' } },
            skeleton: { root: { background: '#dadada', borderRadius: '2px' }, wave: { background: 'linear-gradient(90deg, rgba(255, 255, 255, 0), rgba(255, 255, 255, 0.4), rgba(255, 255, 255, 0))' } },
            tag: {
                root: { background: '#7b95a3', color: '#ffffff', borderRadius: '2px', fontSize: '0.75rem', fontWeight: '700', padding: '0.25rem 0.4rem' },
                icon: { size: '0.75rem' },
                success: { background: '#a3e2c6', color: '#323e39' },
                info: { background: '#a3def8', color: '#3d4447' },
                warning: { background: '#ffe38e', color: '#333333' },
                danger: { background: '#f4b6b6', color: '#262222' }
            },
            avatar: { root: { background: '#dadada', borderRadius: '2px' }, large: { width: '3rem', height: '3rem', fontSize: '1.5rem', iconSize: '1.5rem' }, xlarge: { width: '4rem', height: '4rem', fontSize: '2rem', iconSize: '2rem' } },
            carousel: { indicators: { padding: '1rem' }, navigator: { hoverColor: '#666666', hoverBackground: 'transparent', activeColor: '#666666', activeBackground: 'transparent' } },
            galleria: {
                closeButton: { background: 'transparent', color: '#ebedef', borderRadius: '50%', size: '4rem' },
                caption: { background: 'rgba(0, 0, 0, 0.5)', color: '#ebedef', padding: '1rem' },
                thumbnailContainer: { background: 'rgba(0, 0, 0, 0.9)', padding: '1rem 0.25rem' },
                indicators: { padding: '1rem', onItemBackground: 'rgba(0, 0, 0, 0.5)' },
                mask: { background: 'rgba(0, 0, 0, 0.9)' }
            },
            timeline: {
                marker: { background: '#afd3c8', borderRadius: '50%', size: '1rem', borderWidth: '0' },
                connector: { color: '#c8c8c8', size: '2px' },
                content: { horizontalPadding: '1rem 0' },
                opposite: { horizontalPadding: '1rem 0', color: '{timeline.root.color}' }
            },
            inplace: { display: { borderRadius: '2px', padding: '0.429rem 0.429rem', hoverBackground: '#f4f4f4', hoverColor: '#666666' } },
            terminal: { root: { background: '#ffffff', color: '#666666', padding: '0.571rem 1rem' }, prompt: { color: '{terminal.root.color}' } },
            metergroup: { meterContainer: { background: '#efefef', borderRadius: '2px', size: '0.5rem' }, meter: { background: '#7b95a3' }, root: { gap: '1rem' } },
            organizationchart: {
                node: { background: '#ffffff', color: '#666666', padding: '0.571rem 1rem', selectedBackground: '#afd3c8', selectedColor: '#385048' },
                connector: { color: '#c8c8c8' },
                toggler: { background: 'inherit', color: 'inherit', borderRadius: '50%' }
            },
            scrolltop: { root: { background: 'rgba(0, 0, 0, 0.7)', shadow: '0 0 6px 0 rgba(0, 0, 0, 0.16)' }, icon: { color: '#f4f4f4', size: '1.5rem' } },
            speeddial: { mask: { background: 'rgba(0, 0, 0, 0.4)', borderRadius: '2px' } },
            stepper: {
                nav: { padding: '0' },
                header: { padding: '0.5rem' },
                action: { background: '#ffffff', borderRadius: '2px' },
                number: { activeBackground: '#afd3c8', activeColor: '#385048' },
                title: { activeColor: '#666666' },
                separator: { color: '#c8c8c8', size: '2px', horizontalMargin: '1rem', completedColor: '#7b95a3', verticalMargin: 'calc(1.75rem + 2px)' },
                panels: { background: '#ffffff', color: '#666666', padding: '0.571rem 1rem' },
                content: { background: '#ffffff', color: '#666666' }
            },
            floatlabel: { label: { color: '#a6a6a6', offsetX: '0.429rem', transitionDuration: '0.2s', invalidColor: '#e7a3a3', activeColor: '{floatlabel.label.color}', activeFontSize: '12px' } },
            iconfield: { root: { iconOffset: '0.429rem', inputPadding: '1.858rem' } },
            colorpicker: { panel: { background: '#323232' }, handle: { borderColor: '#ffffff' }, alpha: { color: '#fff' } },
            fileupload: { buttonbar: { background: '#7b95a3', color: '#ffffff', padding: '0.857rem 1rem', gap: '0.5rem' }, content: { background: '#ffffff', color: '#666666', padding: '0.571rem 1rem' } },
            inputmask: { root: { focusShadow: '0 0 0 0.2rem #e4e9ec', invalidBorderColor: '#e7a3a3', invalidFocusShadow: '0 0 0 0.2rem #e4e9ec' } },
            inputtextarea: { root: { focusShadow: '0 0 0 0.2rem #e4e9ec', invalidBorderColor: '#e7a3a3', invalidFocusShadow: '0 0 0 0.2rem #e4e9ec' } },
            inputnumber: { input: { focusShadow: '0 0 0 0.2rem #e4e9ec', invalidBorderColor: '#e7a3a3', invalidFocusShadow: '0 0 0 0.2rem #e4e9ec' } },
            inputgroup: { addon: { minWidth: '2.357rem', paddingX: '0.429rem', paddingY: '0.429rem' } },
            multistatecheckbox: { root: { invalidBorderColor: '#e7a3a3' } },
            tristatecheckbox: { root: { invalidBorderColor: '#e7a3a3' } },
            mobilenav: { mask: { unstyledBackground: 'rgba(0, 0, 0, 0.4)' } },
            tabmenu: { item: { activeColor: 'rgb(56, 80, 72)', activeBackground: 'rgb(175, 211, 200)' } },
            accordion: { header: { focusShadow: 'inset 0 0 0 2px {accordion.header.color}' } }
        },
        semantic: {
            colorSchemeValue: 'light',
            typography: { fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol"', fontSize: '1rem', componentFontSize: '1rem' },
            spacing: { inline: '0.5rem', content: '0.571rem 1rem' },
            disabledOpacity: '0.5',
            primary: { 500: '#7b95a3', color: '#7b95a3', contrastColor: '#ffffff', hoverColor: '#6c8999', activeColor: '#617c8a' },
            buttonPalette: { primary: '#ffffff', primaryActive: '#ffffff', primaryQuiet: '#7b95a3' },
            text: { color: '#495057', mutedColor: '#6c757d' },
            surface: {
                0: '#ffffff',
                50: '#eef1f2',
                100: '#dde2e4',
                200: '#bbc5ca',
                300: '#98a8af',
                400: '#768b95',
                500: '#546e7a',
                600: '#435862',
                700: '#324249',
                800: '#222c31',
                900: '#111618',
                950: '#111618',
                ground: '#f4f4f4',
                section: '#ffffff',
                card: '#ffffff',
                overlay: '#ffffff',
                border: '#dadada'
            },
            overlay: { background: '#ffffff', color: '#495057', borderColor: '#dadada' },
            selectionSurface: { subtle: '#f4f4f4', filled: '#eaeaea', hover: '#eaeaea', active: '#dadada', selectedText: '#385048', selectedBackground: '#afd3c8' },
            focusRing: { width: '0.2rem', color: '#e4e9ec', shadow: '0 0 0 0.2rem #e4e9ec' },
            formField: {
                paddingX: '0.429rem',
                paddingY: '0.429rem',
                borderWidth: '1px',
                borderStyle: 'solid',
                borderColor: '#dadada',
                color: '#666666',
                background: '#ffffff',
                borderRadius: '2px',
                hoverBorderColor: '#a6a6a6',
                focusBorderColor: '#7b95a3',
                filledBackground: '#f4f4f4'
            }
        },
        primitive: { borderRadius: { sm: '2px', md: '2px', lg: '2px', xl: '2px' } },
        extend: {
            legacyFlex: {
                gray: { 50: '#eef1f2', 100: '#dde2e4', 200: '#bbc5ca', 300: '#98a8af', 400: '#768b95', 500: '#546e7a', 600: '#435862', 700: '#324249', 800: '#222c31', 900: '#111618' },
                blue: { 50: '#f6fbfe', 100: '#d4edfb', 200: '#b2e0f7', 300: '#91d2f4', 400: '#6fc4f0', 500: '#4db6ed', 600: '#419bc9', 700: '#367fa6', 800: '#2a6482', 900: '#1f495f' },
                green: { 50: '#f7fcf9', 100: '#daeee4', 200: '#bce1ce', 300: '#9fd4b8', 400: '#81c7a3', 500: '#64ba8d', 600: '#559e78', 700: '#468263', 800: '#37664e', 900: '#284a38' },
                yellow: { 50: '#fffdf6', 100: '#fef4d5', 200: '#fdecb4', 300: '#fce493', 400: '#fbdb71', 500: '#fad350', 600: '#d5b344', 700: '#af9438', 800: '#8a742c', 900: '#645420' },
                cyan: { 50: '#f7fefe', 100: '#daf8fa', 200: '#bdf3f6', 300: '#a0edf2', 400: '#83e8ee', 500: '#66e2ea', 600: '#57c0c7', 700: '#479ea4', 800: '#387c81', 900: '#295a5e' },
                pink: { 50: '#fef8fc', 100: '#fadeef', 200: '#f7c4e2', 300: '#f3a9d5', 400: '#f08fc9', 500: '#ec75bc', 600: '#c963a0', 700: '#a55284', 800: '#824067', 900: '#5e2f4b' },
                indigo: { 50: '#f7f9fe', 100: '#d6e4f8', 200: '#b6cef2', 300: '#96b8ec', 400: '#75a3e7', 500: '#558de1', 600: '#4878bf', 700: '#3c639e', 800: '#2f4e7c', 900: '#22385a' },
                teal: { 50: '#f6fbfa', 100: '#d4ebe7', 200: '#b2dbd4', 300: '#90ccc1', 400: '#6ebcae', 500: '#4cac9b', 600: '#419284', 700: '#35786d', 800: '#2a5f55', 900: '#1e453e' },
                orange: { 50: '#fefbf6', 100: '#fbebd2', 200: '#f9dbae', 300: '#f6cb8a', 400: '#f3bb67', 500: '#f0ab43', 600: '#cc9139', 700: '#a8782f', 800: '#845e25', 900: '#60441b' },
                bluegray: { 50: '#f9fafa', 100: '#e0e5e9', 200: '#c8d1d7', 300: '#b0bdc5', 400: '#97a8b4', 500: '#7f94a2', 600: '#6c7e8a', 700: '#596871', 800: '#465159', 900: '#333b41' },
                purple: { 50: '#fbf8fc', 100: '#ecddf1', 200: '#ddc2e6', 300: '#cea7dc', 400: '#bf8cd1', 500: '#b071c6', 600: '#9660a8', 700: '#7b4f8b', 800: '#613e6d', 900: '#462d4f' },
                red: { 50: '#fff7f5', 100: '#ffd7cf', 200: '#ffb7a8', 300: '#ff9782', 400: '#ff775b', 500: '#ff5735', 600: '#d94a2d', 700: '#b33d25', 800: '#8c301d', 900: '#662315' },
                surfaceHover: '#eaeaea'
            }
        }
    }
};

export default legacyPresetOverrides;
