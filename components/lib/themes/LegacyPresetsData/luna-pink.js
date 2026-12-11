// Generated with scripts/generate-legacy-presets.mjs. Do not edit directly.
const legacyPresetOverrides = {
    colorScheme: 'dark',
    tokens: {
        components: {
            button: {
                root: {
                    borderRadius: '3px',
                    fontSize: '1rem',
                    iconGap: '0.5rem',
                    roundedRadius: '2rem',
                    raisedShadow: '0px 3px 1px -2px rgba(0, 0, 0, 0.2), 0px 2px 2px 0px rgba(0, 0, 0, 0.14), 0px 1px 5px 0px rgba(0, 0, 0, 0.12)',
                    paddingX: '1rem',
                    paddingY: '0.429rem',
                    background: '{primary.color}',
                    borderWidth: '1px',
                    borderStyle: 'solid',
                    borderColor: '#f48fb1',
                    color: '{primary.contrastColor}',
                    hoverBackground: '{primary.hoverColor}',
                    hoverColor: '#212529',
                    activeBackground: '{primary.activeColor}',
                    activeColor: '#212529',
                    fontWeight: 'normal',
                    gap: '0px',
                    iconOnlyWidth: '2.357rem',
                    iconOnlyPadding: '0.429rem 0',
                    focusShadow: '0 0 0 0.1rem white',
                    focusOutline: '0 none'
                },
                small: { fontSize: '0.875rem', paddingX: '0.875rem', paddingY: '0.375375rem' },
                large: { fontSize: '1.25rem', paddingX: '1.25rem', paddingY: '0.53625rem' },
                outlined: { background: 'transparent' },
                quiet: { color: '#f48fb1', hoverBackground: 'rgba(244, 143, 177, 0.04)', hoverBorderColor: 'transparent' },
                text: { background: 'transparent', borderColor: 'transparent' },
                secondary: { quietHoverBackground: 'rgba(176, 190, 197, 0.04)', background: '#b0bec5', color: '#121212', hoverBackground: '#90a4ae', hoverColor: '#121212', activeBackground: '#78909c', activeColor: '#121212', quietColor: '#b0bec5' },
                success: { quietHoverBackground: 'rgba(174, 213, 129, 0.04)', background: '#aed581', color: '#212529', hoverBackground: '#9ccc65', hoverColor: '#212529', activeBackground: '#8bc34a', activeColor: '#212529', quietColor: '#aed581' },
                info: { quietHoverBackground: 'rgba(79, 195, 247, 0.04)', background: '#4fc3f7', color: '#212529', hoverBackground: '#29b6f6', hoverColor: '#212529', activeBackground: '#03a9f4', activeColor: '#212529', quietColor: '#4fc3f7' },
                warning: { quietHoverBackground: 'rgba(255, 183, 77, 0.04)', background: '#ffb74d', color: '#212529', hoverBackground: '#ffa726', hoverColor: '#212529', activeBackground: '#ff9800', activeColor: '#212529', quietColor: '#ffb74d' },
                danger: { quietHoverBackground: 'rgba(229, 115, 115, 0.04)', background: '#e57373', color: '#212529', hoverBackground: '#ef5350', hoverColor: '#212529', activeBackground: '#f44336', activeColor: '#212529', quietColor: '#e57373' },
                help: { quietHoverBackground: 'rgba(206, 147, 216, 0.04)', background: '#ce93d8', color: '#121212', hoverBackground: '#ba68c8', hoverColor: '#121212', activeBackground: '#ab47bc', activeColor: '#121212', quietColor: '#ce93d8' },
                contrast: { quietColor: '{text.color}' }
            },
            selectButton: { button: { invalidBorderColor: '#e57373' } },
            toggleButton: { root: { invalidBorderColor: '#e57373' } },
            inputtext: {
                root: {
                    background: '#191919',
                    borderRadius: '3px',
                    color: '#dedede',
                    hoverBorderColor: '#f48fb1',
                    focusBorderColor: '#f48fb1',
                    focusShadow: '0 0 0 0.1rem white',
                    filledBackground: '#4b4b4b',
                    invalidBorderColor: '#e57373',
                    invalidFocusShadow: '0 0 0 0.1rem white',
                    placeholderColor: '#9b9b9b'
                },
                small: { paddingX: '0.375375rem', paddingY: '0.375375rem', fontSize: '0.875rem' },
                large: { paddingX: '0.53625rem', paddingY: '0.53625rem', fontSize: '1.25rem' }
            },
            dropdown: {
                root: {
                    background: '#191919',
                    borderRadius: '3px',
                    hoverBorderColor: '#f48fb1',
                    focusBorderColor: '#f48fb1',
                    filledBackground: '#4b4b4b',
                    focusShadow: '0 0 0 0.1rem white',
                    invalidBorderColor: '#e57373',
                    invalidFocusShadow: '0 0 0 0.1rem white'
                },
                label: { placeholderColor: '#9b9b9b', clearPadding: '1.429rem' },
                trigger: { color: '#888888', width: '2.357rem' },
                panel: { color: '#dedede', borderRadius: '3px', shadow: '0 3px 6px 0 rgba(0, 0, 0, 0.16)', listPadding: '0', borderWidth: '1px', borderColor: '#191919' },
                header: { padding: '0.429rem 0.857rem', filterPadding: '1.429rem', filterIconOffset: '0.429rem' },
                option: { color: '#dedede', padding: '0.429rem 0.857rem', focusBackground: '#4c4c4c', selectedBackground: '#f48fb1', selectedFocusBackground: 'rgba(244, 143, 177, 0.24)', selectedColor: '#212529' },
                optionGroup: { padding: '0.857rem', color: '#dedede', background: '#191919', fontWeight: '700' }
            },
            autocomplete: {
                panel: { background: '#323232', borderRadius: '3px', color: '#dedede', shadow: '0 3px 6px 0 rgba(0, 0, 0, 0.16)' },
                option: { color: '#dedede', background: 'transparent', borderRadius: '0', groupColor: '#dedede', groupBackground: '#191919', selectedBackground: '#f48fb1', selectedColor: '#212529' },
                multipleContainer: {
                    gap: '0.5rem',
                    hoverBorderColor: '#f48fb1',
                    focusBorderColor: '#f48fb1',
                    focusShadow: '0 0 0 0.1rem white',
                    invalidBorderColor: '#e57373',
                    invalidFocusShadow: '0 0 0 0.1rem white',
                    joinedInvalidFocusShadow: '{autocomplete.multipleContainer.invalidFocusShadow}'
                },
                multipleInput: { color: '#dedede' },
                token: { background: '#f48fb1', borderRadius: '3px', color: '#212529' },
                input: {
                    focusShadow: '0 0 0 0.1rem white',
                    invalidBorderColor: '#e57373',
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
                    background: '#191919',
                    color: '#dedede',
                    height: '20px',
                    width: '20px',
                    borderRadius: '3px',
                    checkedBackground: '#f48fb1',
                    checkedBorderColor: '#f48fb1',
                    checkedHoverBackground: '#ec407a',
                    checkedHoverBorderColor: '#ec407a',
                    focusBorderColor: '#f48fb1',
                    invalidBorderColor: '#e57373',
                    invalidHoverBorderColor: 'color-mix(in srgb, {checkbox.root.invalidBorderColor} 92%, black)',
                    invalidCheckedHoverBackground: '{checkbox.root.invalidHoverBorderColor}'
                }
            },
            radiobutton: {
                root: {
                    background: '#191919',
                    color: '#dedede',
                    borderRadius: '50%',
                    height: '20px',
                    width: '20px',
                    checkedBackground: '#f48fb1',
                    checkedBorderColor: '#f48fb1',
                    checkedHoverBackground: '#ec407a',
                    checkedHoverBorderColor: '#ec407a',
                    focusBorderColor: '#f48fb1',
                    invalidBorderColor: '#e57373'
                },
                icon: { size: '12px' }
            },
            inputswitch: {
                root: {
                    height: '1.75rem',
                    width: '3rem',
                    background: '#4b4b4b',
                    borderRadius: '30px',
                    handleBackground: '#323232',
                    checkedBackground: '#f48fb1',
                    checkedHandleBackground: '#323232',
                    checkedHoverBackground: '#f06292',
                    invalidBorderColor: '#e57373'
                },
                handle: { size: '1.25rem', offset: '0.25rem', borderRadius: '50%', transitionDuration: '0.2s' }
            },
            dialog: {
                root: { borderRadius: '3px', shadow: '0 0 6px 0 rgba(0, 0, 0, 0.16)', borderWidth: '1px', borderStyle: 'solid', borderColor: '#191919', background: '#323232', color: '#dedede' },
                header: { background: '#191919', color: '#dedede', padding: '1rem' },
                content: { background: '#323232', color: '#dedede', padding: '1rem' },
                footer: { background: '#323232', color: '#dedede', padding: '0.571rem 1rem' },
                title: { fontSize: '1rem', fontWeight: '700' },
                closeButton: { background: 'transparent', color: 'rgba(136, 136, 136, 0.5333333333)', borderRadius: '50%', size: '2rem', hoverBackground: 'transparent', hoverColor: '#dedede' },
                mask: { background: 'rgba(0, 0, 0, 0.4)' }
            },
            sidebar: { root: { background: '#323232', shadow: '0 0 6px 0 rgba(0, 0, 0, 0.16)', color: '#dedede', borderRadius: '0' }, header: { padding: '0.857rem 1rem' }, content: { padding: '0 1rem 0.571rem' } },
            overlaypanel: {
                root: { background: '#323232', borderRadius: '3px', shadow: '0 0 6px 0 rgba(0, 0, 0, 0.16)', color: '#dedede' },
                content: { padding: '0.571rem 1rem' },
                closeButton: { background: '#f48fb1', borderRadius: '50%', color: '#212529', size: '2rem', hoverBackground: '#f06292', hoverColor: '#212529' },
                arrow: { color: '#323232' }
            },
            menu: {
                root: { background: '#252525', borderRadius: '3px', color: '#dedede', padding: '0' },
                item: { color: '#dedede', borderRadius: '0' },
                separator: { margin: '0' },
                submenuHeader: { background: '#191919', color: '#dedede', padding: '0.857rem', fontWeight: '700' }
            },
            tieredmenu: {
                root: { background: '#252525', borderRadius: '3px', color: '#dedede', padding: '0', width: '12.5rem' },
                item: { color: '#dedede', borderRadius: '0' },
                submenu: { background: '#252525', shadow: '0 0px 6px 0 rgba(0, 0, 0, 0.16)', padding: '0' },
                submenuIcon: { size: '0.875rem' },
                separator: { margin: '0' }
            },
            contextmenu: {
                root: { background: '#252525', borderRadius: '3px', shadow: '0 0px 6px 0 rgba(0, 0, 0, 0.16)', color: '#dedede', padding: '0' },
                item: { color: '#dedede', borderRadius: '0' },
                submenu: { background: '#252525', borderRadius: '3px', shadow: '0 0px 6px 0 rgba(0, 0, 0, 0.16)', padding: '0' },
                submenuIcon: { size: '0.875rem' },
                separator: { margin: '0' }
            },
            megamenu: {
                root: { background: '#252525', borderRadius: '3px', color: '#dedede', padding: '0.5rem' },
                item: { color: '#dedede', borderRadius: '0' },
                button: { color: '#dedede', borderRadius: '50%', size: '2rem' },
                panel: { background: '#252525', color: '#dedede', shadow: '0 0px 6px 0 rgba(0, 0, 0, 0.16)' }
            },
            listbox: {
                root: { background: '#323232', borderRadius: '3px', color: '#dedede', invalidBorderColor: '#e57373' },
                option: { hoverBackground: '#4c4c4c', hoverColor: '#dedede', selectedBackground: '#f48fb1', selectedHoverBackground: '#f48fb1' },
                list: { padding: '0' },
                header: { background: '#252525', color: '#dedede', padding: '0.429rem 0.857rem' },
                emptyMessage: { color: '#dedede' }
            },
            multiselect: {
                panel: { background: '#323232', borderRadius: '3px', shadow: '0 3px 6px 0 rgba(0, 0, 0, 0.16)', color: '#dedede' },
                root: { background: '#191919', borderRadius: '3px', filledBackground: '#4b4b4b', invalidBorderColor: '#e57373', focusShadow: '0 0 0 0.1rem white', focusRing: { width: '0px', offset: '0px' } },
                label: { placeholderColor: '#9b9b9b' },
                trigger: { color: '#888888', width: '2.357rem' },
                list: { padding: '0' },
                header: { background: '#252525', color: '#dedede', padding: '0.429rem 0.857rem' },
                option: { selectedBackground: '#f48fb1', selectedHoverBackground: '#f48fb1' },
                emptyMessage: { color: '#dedede' }
            },
            calendar: {
                panel: { background: '#323232', borderRadius: '3px', color: '#dedede', padding: '0.857rem' },
                header: { background: '#323232', color: '#dedede', padding: '0.5rem', fontWeight: '700' },
                navigationButton: {
                    color: 'rgba(136, 136, 136, 0.5333333333)',
                    size: '2rem',
                    borderRadius: '50%',
                    hoverColor: '#dedede',
                    hoverBackground: 'transparent',
                    overlayActiveColor: '{calendar.navigationButton.hoverColor}',
                    overlayActiveBackground: '{calendar.navigationButton.hoverBackground}'
                },
                grid: { headerPadding: '0.5rem', cellPadding: '0.5rem', compactHeaderPadding: '0', compactCellPadding: '0' },
                day: {
                    size: '2.5rem',
                    borderRadius: '3px',
                    selectedBackground: '#f48fb1',
                    selectedColor: '#212529',
                    hoverBackground: '#4c4c4c',
                    hoverColor: '{calendar.day.color}',
                    todayHoverColor: '#212529',
                    todayBackground: '#ec407a',
                    todayColor: '#212529'
                },
                timePicker: { padding: '0.857rem 0 0.429rem 0' },
                buttonbar: { padding: '0.857rem 0 0.429rem 0' },
                input: {
                    focusShadow: '0 0 0 0.1rem white',
                    focusBorderColor: '#f48fb1',
                    invalidBorderColor: '#e57373',
                    invalidOpenFocusShadow: '0 0 0 0.1rem white',
                    invalidOpenFocusBorderColor: '#f48fb1',
                    joinedFrameWidth: '0px',
                    joinedFrameFocusShadow: 'none',
                    joinedFrameInvalidFocusShadow: 'none',
                    joinedBorderWidth: '1px',
                    joinedFocusShadow: '{calendar.input.focusShadow}',
                    joinedOpenFocusShadow: '{calendar.input.openFocusShadow}',
                    joinedInvalidOpenFocusShadow: '{calendar.input.openFocusShadow}',
                    joinedInvalidFocusBorderColor: '#f48fb1',
                    joinedInvalidFocusShadow: '{calendar.input.invalidOpenFocusShadow}'
                },
                dropdown: { joinedBorderWidth: '1px' }
            },
            card: {
                root: { background: '#323232', color: '#dedede', borderRadius: '3px', shadow: '0 2px 1px -1px rgba(0, 0, 0, 0.2), 0 1px 1px 0 rgba(0, 0, 0, 0.14), 0 1px 3px 0 rgba(0, 0, 0, 0.12)', borderWidth: '0px' },
                body: { padding: '1rem' },
                title: { fontSize: '1.5rem', fontWeight: '700', marginBottom: '0.5rem' },
                subtitle: { fontSize: '1em', fontWeight: '700', marginBottom: '0.5rem' },
                content: { paddingY: '1rem' },
                footer: { paddingTop: '1rem' }
            },
            panel: { root: { color: '#dedede' } },
            paginator: { root: { background: '#252525', color: '#dedede', borderRadius: '3px' }, current: { color: '#dedede' }, pageButton: { selectedBackground: 'rgb(244, 143, 177)', selectedHoverBackground: 'rgb(244, 143, 177)' } },
            datatable: {
                columnHeader: { background: '#252525', color: '#dedede', fontWeight: '700' },
                cell: { borderWidth: '1px', selectedBackground: '#f48fb1', selectedColor: '#212529' },
                header: { background: '#191919', color: '#dedede', fontWeight: '700' },
                footer: { color: '#dedede' },
                row: { background: '#323232', color: '#dedede', selectedBackground: '#f48fb1', selectedColor: '#212529' },
                sortIcon: { selectedColor: '#212529' },
                loading: { iconSize: '2rem' },
                columnResize: { color: '#f48fb1' },
                filterPanel: { background: '#323232', color: '#dedede', borderRadius: '3px', shadow: '0 3px 6px 0 rgba(0, 0, 0, 0.16)' },
                dragSelection: { background: 'rgba(244, 143, 177, 0.16)' }
            },
            chips: {
                multipleContainer: { focusBorderColor: '#f48fb1', focusShadow: '0 0 0 0.1rem white', invalidBorderColor: '#e57373', invalidFocusShadow: '0 0 0 0.1rem white', minHeight: 'calc(31rem / 14 + 2px)' },
                input: { color: '#dedede' },
                token: { background: '#4b4b4b', borderRadius: '16px', color: '#dedede' }
            },
            inputotp: { root: { gap: '0.5rem' }, input: { focusShadow: '0 0 0 0.1rem white', invalidBorderColor: '#e57373', invalidFocusShadow: '0 0 0 0.1rem white' } },
            password: {
                panel: { background: '#323232', borderRadius: '3px', shadow: '0 3px 6px 0 rgba(0, 0, 0, 0.16)', color: '#dedede', padding: '0.571rem 1rem' },
                meter: { background: '#eaeaea', marginBottom: '0.5rem' },
                input: { focusShadow: '0 0 0 0.1rem white', invalidBorderColor: '#e57373', invalidFocusShadow: '0 0 0 0.1rem white' },
                info: { color: 'currentColor', weakColor: 'currentColor' }
            },
            mention: {
                panel: { background: '#323232', borderRadius: '3px', shadow: '0 3px 6px 0 rgba(0, 0, 0, 0.16)', color: '#dedede' },
                option: { background: 'transparent', borderRadius: '0', color: '#dedede', selectedBackground: '#f48fb1', selectedColor: '#212529' },
                input: { focusShadow: '0 0 0 0.1rem white', invalidFocusShadow: '0 0 0 0.1rem white' },
                root: { invalidBorderColor: '#e57373' }
            },
            treeselect: {
                root: { background: '#191919', borderRadius: '3px', filledBackground: '#4b4b4b', invalidBorderColor: '#e57373', focusShadow: '0 0 0 0.1rem white', focusRing: { width: '0px', offset: '0px' } },
                label: { placeholderColor: '#9b9b9b', clearance: '1rem' },
                trigger: { color: '#888888', width: '2.357rem' },
                panel: { background: '#323232', borderRadius: '3px', color: '#dedede', shadow: '0 3px 6px 0 rgba(0, 0, 0, 0.16)' },
                header: { background: '#252525', color: '#dedede', padding: '0.429rem 0.857rem' },
                node: { selectedBackground: '#f48fb1', selectedHoverBackground: '#f48fb1', selectedFocusBackground: '#f48fb1', legacyFocusShadow: 'inset 0 0 0 0.15rem white' },
                emptyMessage: { color: '#dedede' }
            },
            cascadeselect: {
                root: { background: '#191919', borderRadius: '3px', filledBackground: '#4b4b4b', focusShadow: '0 0 0 0.1rem white', focusRing: { width: '0px', offset: '0px' }, invalidBorderColor: '#e57373' },
                label: { placeholderColor: '#9b9b9b' },
                trigger: { color: '#888888', width: '2.357rem' },
                panel: { borderWidth: '1px', borderColor: '#191919' },
                option: { selectedColor: '#fff' }
            },
            slider: {
                root: { background: '#4b4b4b', borderRadius: '3px', size: '0.286rem' },
                range: { background: '#f48fb1' },
                handle: { background: '#4c4c4c', borderRadius: '100%', width: '1.143rem', height: '1.143rem', hoverBackground: '#f48fb1', hoverBorderColor: '#f48fb1' }
            },
            rating: { root: { gap: '0.5rem' }, item: { borderRadius: '50%' }, icon: { activeColor: '#f48fb1', hoverColor: '#f48fb1' } },
            tooltip: { root: { background: '#4c4c4c', borderRadius: '3px', shadow: '0 3px 6px 0 rgba(0, 0, 0, 0.16)', color: '#dedede' }, text: { padding: '0.429rem 0.429rem' }, arrow: { color: '#4c4c4c' } },
            confirmpopup: {
                root: { background: '#323232', borderRadius: '3px', shadow: '0 0 6px 0 rgba(0, 0, 0, 0.16)', color: '#dedede' },
                content: { padding: '0.571rem 1rem' },
                footer: { padding: '0 1rem 0.571rem 1rem' },
                icon: { size: '1.5rem' },
                arrow: { color: '#323232' }
            },
            slidemenu: { root: { background: '#252525', borderRadius: '3px', color: '#dedede', padding: '0' }, backward: { color: '#dedede', padding: '0.857rem' } },
            divider: { root: { horizontalMargin: '1rem 0', verticalMargin: '0 1rem' } },
            fieldset: { root: { background: '#323232', borderRadius: '3px', color: '#dedede' } },
            splitter: { root: { background: '#323232', borderRadius: '3px', color: '#dedede' } },
            tabview: { nav: { background: 'transparent' }, header: { background: '#191919', color: '#dedede' } },
            toolbar: { root: { background: '#191919', borderRadius: '3px', gap: '0.5rem', padding: '0.857rem 1rem' } },
            treetable: {
                header: { background: '#191919', color: '#dedede', fontWeight: '700' },
                footer: { color: '#dedede' },
                columnHeader: { background: '#252525', color: '#dedede', fontWeight: '700', selectedBackground: 'rgb(244, 143, 177)', selectedHoverBackground: 'rgb(244, 143, 177)' },
                row: { background: '#323232', color: '#dedede', selectedBackground: '#f48fb1', selectedColor: '#212529' },
                cell: { borderWidth: '1px' },
                sortIcon: { selectedColor: '#212529' },
                loading: { iconSize: '2rem' },
                columnResize: { color: '#f48fb1' }
            },
            dataview: {
                header: { background: '#191919', color: '#dedede', fontWeight: '700' },
                footer: { background: '#323232', color: '#dedede', fontWeight: 'normal' },
                content: { background: '#323232', color: '#dedede' },
                loading: { iconSize: '2rem' }
            },
            datascroller: {
                header: { background: '#191919', color: '#dedede', fontWeight: '700' },
                footer: { background: '#323232', color: '#dedede', fontWeight: 'normal' },
                content: { background: '#323232', color: '#dedede' },
                emptyMessage: { color: '{datascroller.content.color}' }
            },
            tree: {
                root: { background: '#323232', color: '#dedede', borderRadius: '3px', padding: '0.571rem 1rem' },
                loading: { iconSize: '2rem' },
                node: { dragoverColor: '#dedede', dragoverBackground: '#4c4c4c' },
                emptyMessage: { color: '#dedede' }
            },
            orderlist: {
                header: { background: '#191919', color: '#dedede', fontWeight: '700', borderRadius: '3px' },
                list: { background: '#323232', color: '#dedede', padding: '0' },
                filterContainer: { background: '#323232', padding: '0.857rem 1rem' }
            },
            picklist: {
                header: { background: '#191919', color: '#dedede', fontWeight: '700', borderRadius: '3px' },
                list: { background: '#323232', color: '#dedede', padding: '0' },
                filterContainer: { background: '#323232', padding: '0.857rem 1rem' }
            },
            breadcrumb: { root: { background: '#252525', borderRadius: '3px', padding: '0.571rem 1rem' } },
            dock: { container: { background: 'rgba(255, 255, 255, 0.1)', borderRadius: '0.5rem', padding: '0.5rem 0.5rem' } },
            menubar: {
                root: { background: '#252525', color: '#dedede', borderRadius: '3px', padding: '0.5rem' },
                item: { color: '#dedede', borderRadius: '0' },
                submenu: { background: '#252525', padding: '0', shadow: '0 0px 6px 0 rgba(0, 0, 0, 0.16)' }
            },
            panelmenu: { content: { background: '#323232', color: '#dedede', padding: '0' }, item: { activeColor: '#dedede' } },
            steps: { connector: { offset: '50%' } },
            badge: {
                root: { background: '#f48fb1', color: '#212529', fontSize: '0.75rem', fontWeight: '700', size: '1.5rem' },
                large: { fontSize: '1.125rem', size: '2.25rem' },
                xlarge: { fontSize: '1.5rem', size: '3rem' },
                success: { background: '#aed581', color: '#212529' },
                info: { background: '#4fc3f7', color: '#212529' },
                warning: { background: '#ffb74d', color: '#212529' },
                danger: { background: '#e57373', color: '#212529' },
                secondary: { background: '#b0bec5', color: '#121212' }
            },
            chip: { root: { background: '#4b4b4b', color: '#dedede', borderRadius: '16px' }, label: { lineHeight: '1.5' }, image: { size: '1.929rem' }, removeIcon: { borderRadius: '3px', focusRing: { offset: '0' } } },
            message: {
                root: { borderRadius: '3px', padding: '0.5rem', borderWidth: '0' },
                icon: { size: '1rem' },
                text: { fontSize: '1rem' },
                success: { background: '#b7d8b7', color: '#212121' },
                info: { background: '#7fbcec', color: '#212121' },
                warn: { background: '#ffe399', color: '#212121' },
                error: { background: '#f8b7bd', color: '#212121' }
            },
            messages: {
                root: { borderRadius: '3px', margin: '1rem 0' },
                wrapper: { padding: '1rem' },
                icon: { size: '1.5rem' },
                summary: { fontWeight: '700' },
                closeButton: { background: 'transparent', borderRadius: '50%', size: '2rem' },
                success: { background: '#b7d8b7', color: '#212121' },
                info: { background: '#7fbcec', color: '#212121' },
                warn: { background: '#ffe399', color: '#212121' },
                error: { background: '#f8b7bd', color: '#212121' }
            },
            toast: {
                message: { borderRadius: '3px', margin: '0 0 1rem 0', shadow: '0 3px 6px 0 rgba(0, 0, 0, 0.16)' },
                success: { background: '#b7d8b7', color: '#212121' },
                info: { background: '#7fbcec', color: '#212121' },
                warn: { background: '#ffe399', color: '#212121' },
                error: { background: '#f8b7bd', color: '#212121' }
            },
            progressbar: { root: { background: '#eaeaea', borderRadius: '3px', height: '24px' }, value: { background: '#f48fb1' }, label: { color: '#212529' } },
            skeleton: { root: { background: 'rgba(255, 255, 255, 0.06)', borderRadius: '3px' }, wave: { background: 'linear-gradient(90deg, rgba(255, 255, 255, 0), rgba(255, 255, 255, 0.04), rgba(255, 255, 255, 0))' } },
            tag: {
                root: { background: '#f48fb1', color: '#212529', borderRadius: '3px', fontSize: '0.75rem', fontWeight: '700', padding: '0.25rem 0.4rem' },
                icon: { size: '0.75rem' },
                success: { background: '#aed581', color: '#212529' },
                info: { background: '#4fc3f7', color: '#212529' },
                warning: { background: '#ffb74d', color: '#212529' },
                danger: { background: '#e57373', color: '#212529' }
            },
            avatar: { root: { background: '#4b4b4b', borderRadius: '3px' }, large: { width: '3rem', height: '3rem', fontSize: '1.5rem', iconSize: '1.5rem' }, xlarge: { width: '4rem', height: '4rem', fontSize: '2rem', iconSize: '2rem' } },
            carousel: { indicators: { padding: '1rem' } },
            galleria: {
                closeButton: { background: 'transparent', color: '#ebedef', borderRadius: '50%', size: '4rem' },
                caption: { background: 'rgba(0, 0, 0, 0.5)', color: '#ebedef', padding: '1rem' },
                thumbnailContainer: { background: 'rgba(0, 0, 0, 0.9)', padding: '1rem 0.25rem' },
                indicators: { padding: '1rem', onItemBackground: 'rgba(0, 0, 0, 0.5)' },
                mask: { background: 'rgba(0, 0, 0, 0.9)' }
            },
            timeline: { marker: { background: '#f48fb1', borderRadius: '50%', size: '1rem' }, connector: { color: '#191919', size: '2px' }, content: { horizontalPadding: '1rem 0' }, opposite: { horizontalPadding: '1rem 0' } },
            inplace: { display: { borderRadius: '3px', padding: '0.429rem 0.429rem', hoverBackground: '#4c4c4c', hoverColor: '#dedede' } },
            terminal: { root: { background: '#323232', color: '#dedede', padding: '0.571rem 1rem' }, response: { color: '{terminal.root.color}' }, input: { placeholderColor: '#9b9b9b' } },
            metergroup: { meterContainer: { background: '#eaeaea', borderRadius: '3px', size: '0.5rem' }, meter: { background: '#f48fb1' }, root: { gap: '1rem' } },
            organizationchart: {
                node: { background: '#323232', color: '#dedede', padding: '0.571rem 1rem', selectedBackground: '#f48fb1', selectedColor: '#212529' },
                connector: { color: '#191919' },
                toggler: { background: 'inherit', color: 'inherit', borderRadius: '50%' }
            },
            scrolltop: { root: { background: '#f48fb1', shadow: '0 3px 6px 0 rgba(0, 0, 0, 0.16)' }, icon: { color: '#212529', size: '1.5rem' } },
            speeddial: { mask: { background: 'rgba(0, 0, 0, 0.4)', borderRadius: '3px' } },
            stepper: {
                nav: { padding: '0' },
                header: { padding: '0.5rem' },
                action: { background: '#191919', borderRadius: '3px' },
                number: { activeBackground: '#f48fb1', activeColor: '#212529', color: 'rgb(222, 222, 222)' },
                title: { activeColor: '#dedede' },
                separator: { color: '#191919', size: '2px', horizontalMargin: '1rem', completedColor: '#f48fb1', verticalMargin: 'calc(1.75rem + 2px)' },
                panels: { background: '#323232', color: '#dedede', padding: '0.571rem 1rem' },
                content: { background: '#323232', color: '#dedede' }
            },
            floatlabel: { label: { color: '#9b9b9b', offsetX: '0.429rem', transitionDuration: '0.2s', invalidColor: '#e57373', activeColor: '{floatlabel.label.color}', activeFontSize: '12px' } },
            iconfield: { root: { iconOffset: '0.429rem', inputPadding: '1.858rem' } },
            colorpicker: { panel: { background: '#323232' }, handle: { borderColor: '#ffffff' } },
            fileupload: { buttonbar: { background: '#191919', color: '#dedede', padding: '0.857rem 1rem', gap: '0.5rem' }, content: { background: '#323232', color: '#dedede', padding: '0.571rem 1rem' } },
            inputmask: { root: { focusShadow: '0 0 0 0.1rem white', invalidBorderColor: '#e57373', invalidFocusShadow: '0 0 0 0.1rem white', placeholderColor: '#9b9b9b' } },
            inputtextarea: { root: { focusShadow: '0 0 0 0.1rem white', invalidBorderColor: '#e57373', invalidFocusShadow: '0 0 0 0.1rem white' } },
            inputnumber: { input: { focusShadow: '0 0 0 0.1rem white', invalidBorderColor: '#e57373', invalidFocusShadow: '0 0 0 0.1rem white', placeholderColor: '#9b9b9b' } },
            inputgroup: { addon: { minWidth: '2.357rem', paddingX: '0.429rem', paddingY: '0.429rem' } },
            multistatecheckbox: { root: { invalidBorderColor: '#e57373' } },
            tristatecheckbox: { root: { invalidBorderColor: '#e57373' } },
            image: { indicator: { color: '#f8f9fa' }, action: { color: '#f8f9fa', hoverColor: '#f8f9fa', activeColor: '#f8f9fa' }, mask: { color: '#fff' } },
            mobilenav: { mask: { background: 'rgba(0, 0, 0, 0.4)', unstyledBackground: 'rgba(0, 0, 0, 0.4)' } },
            tabmenu: { item: { color: 'rgb(222, 222, 222)', background: 'rgb(25, 25, 25)', hoverColor: 'rgb(244, 143, 177)', hoverBackground: 'rgb(25, 25, 25)', focusColor: 'rgb(222, 222, 222)', focusBackground: 'rgb(25, 25, 25)' } }
        },
        semantic: {
            colorSchemeValue: 'dark',
            typography: { fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol"', fontSize: '1rem', componentFontSize: '1rem' },
            spacing: { inline: '0.5rem', content: '0.571rem 1rem' },
            disabledOpacity: '0.5',
            primary: {
                50: '#fdf4f9',
                100: '#f6cce0',
                200: '#eea3c7',
                300: '#e77aae',
                400: '#df5296',
                500: '#d8297d',
                600: '#b8236a',
                700: '#971d58',
                800: '#771745',
                900: '#561032',
                950: '#561032',
                color: '#f48fb1',
                contrastColor: '#212529',
                hoverColor: '#f06292',
                activeColor: '#ec407a'
            },
            buttonPalette: { primary: '#212529', primaryActive: '#212529', primaryQuiet: '#f48fb1' },
            text: { color: '#dedede', mutedColor: '#888888' },
            surface: {
                0: '#191919',
                50: '#303030',
                100: '#474747',
                200: '#5e5e5e',
                300: '#757575',
                400: '#8c8c8c',
                500: '#a3a3a3',
                600: '#bababa',
                700: '#d1d1d1',
                800: '#e8e8e8',
                900: '#ffffff',
                950: '#ffffff',
                ground: '#191919',
                section: '#191919',
                card: '#323232',
                overlay: '#323232',
                border: '#4b4b4b'
            },
            overlay: { background: '#323232', color: '#dedede', borderColor: '#4b4b4b' },
            selectionSurface: { subtle: '#191919', filled: '#4c4c4c', hover: '#4c4c4c', active: '#4b4b4b', selectedText: '#212529', selectedBackground: '#f48fb1' },
            focusRing: { width: '0.1rem', color: 'white', shadow: '0 0 0 0.1rem white' },
            formField: {
                paddingX: '0.429rem',
                paddingY: '0.429rem',
                borderWidth: '1px',
                borderStyle: 'solid',
                borderColor: '#4b4b4b',
                color: '#dedede',
                background: '#191919',
                borderRadius: '3px',
                hoverBorderColor: '#f48fb1',
                focusBorderColor: '#f48fb1',
                filledBackground: '#4b4b4b'
            }
        },
        primitive: { borderRadius: { sm: '3px', md: '3px', lg: '3px', xl: '3px' } },
        extend: {
            legacyFlex: {
                gray: { 50: '#e8e8e8', 100: '#d1d1d1', 200: '#bababa', 300: '#a3a3a3', 400: '#8c8c8c', 500: '#757575', 600: '#5e5e5e', 700: '#474747', 800: '#303030', 900: '#191919' },
                blue: { 50: '#f3f8fc', 100: '#c6dcef', 200: '#98c1e3', 300: '#6ba5d7', 400: '#3d8aca', 500: '#106ebe', 600: '#0e5ea2', 700: '#0b4d85', 800: '#093d69', 900: '#062c4c' },
                green: { 50: '#f7fbf6', 100: '#d6ead1', 200: '#b6d9ad', 300: '#96c889', 400: '#76b765', 500: '#56a641', 600: '#498d37', 700: '#3c742e', 800: '#2f5b24', 900: '#22421a' },
                yellow: { 50: '#fffcf5', 100: '#fdefcd', 200: '#fbe3a6', 300: '#f9d67f', 400: '#f8ca57', 500: '#f6bd30', 600: '#d1a129', 700: '#ac8422', 800: '#87681a', 900: '#624c13' },
                cyan: { 50: '#f4fbfd', 100: '#ccebf5', 200: '#a4dbed', 300: '#7ccce5', 400: '#54bcdd', 500: '#2cacd5', 600: '#2592b5', 700: '#1f7895', 800: '#185f75', 900: '#124555' },
                pink: { 50: '#fdf4f9', 100: '#f6cce0', 200: '#eea3c7', 300: '#e77aae', 400: '#df5296', 500: '#d8297d', 600: '#b8236a', 700: '#971d58', 800: '#771745', 900: '#561032' },
                indigo: { 50: '#f4f6fd', 100: '#ccd3f5', 200: '#a4b0ed', 300: '#7c8de5', 400: '#546add', 500: '#2c47d5', 600: '#253cb5', 700: '#1f3295', 800: '#182775', 900: '#121c55' },
                teal: { 50: '#f6fbfa', 100: '#d1eae5', 200: '#add9d1', 300: '#89c8bd', 400: '#65b7a8', 500: '#41a694', 600: '#378d7e', 700: '#2e7468', 800: '#245b51', 900: '#1a423b' },
                orange: { 50: '#fff9f5', 100: '#fde4cd', 200: '#fbcfa6', 300: '#f9ba7f', 400: '#f8a457', 500: '#f68f30', 600: '#d17a29', 700: '#ac6422', 800: '#874f1a', 900: '#623913' },
                bluegray: { 100: '#dae0e3', 200: '#bdc7cd', 300: '#a0aeb6', 400: '#8295a0', 500: '#657c8a', 600: '#566975', 700: '#475761', 800: '#38444c', 900: '#283237' },
                purple: { 50: '#f9f8fd', 100: '#e1dff7', 200: '#cac5f1', 300: '#b2abeb', 400: '#9b92e4', 500: '#8378de', 600: '#6f66bd', 700: '#5c549b', 800: '#48427a', 900: '#343059' },
                red: { 50: '#fdf4f3', 100: '#f6ccc6', 200: '#eea39a', 300: '#e77b6d', 400: '#df5240', 500: '#d82a13', 600: '#b82410', 700: '#971d0d', 800: '#77170a', 900: '#561108' },
                surfaceSection: '#191919',
                surfaceHover: '#4c4c4c'
            }
        }
    }
};

export default legacyPresetOverrides;
