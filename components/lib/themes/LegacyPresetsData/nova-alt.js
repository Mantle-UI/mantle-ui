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
                    raisedShadow: '0px 3px 1px -2px rgba(0, 0, 0, 0.2), 0px 2px 2px 0px rgba(0, 0, 0, 0.14), 0px 1px 5px 0px rgba(0, 0, 0, 0.12)',
                    paddingX: '1rem',
                    paddingY: '0.429rem',
                    background: '{primary.color}',
                    borderWidth: '1px',
                    borderStyle: 'solid',
                    borderColor: '#007ad9',
                    color: '{primary.contrastColor}',
                    hoverBackground: '{primary.hoverColor}',
                    hoverColor: '#ffffff',
                    activeBackground: '{primary.activeColor}',
                    activeColor: '#ffffff',
                    fontWeight: 'normal',
                    gap: '0px',
                    iconOnlyWidth: '2.357rem',
                    iconOnlyPadding: '0.429rem 0',
                    focusShadow: '0 0 0 0.2rem #8dcdff',
                    focusOutline: '0 none'
                },
                small: { fontSize: '0.875rem', paddingX: '0.875rem', paddingY: '0.375375rem' },
                large: { fontSize: '1.25rem', paddingX: '1.25rem', paddingY: '0.53625rem' },
                outlined: { background: 'transparent' },
                quiet: { color: '#007ad9', hoverBackground: 'rgba(0, 122, 217, 0.04)', hoverBorderColor: 'transparent' },
                text: { background: 'transparent', borderColor: 'transparent' },
                secondary: { quietHoverBackground: 'rgba(96, 125, 139, 0.04)', background: '#607d8b', color: '#ffffff', hoverBackground: '#546e7a', hoverColor: '#ffffff', activeBackground: '#455a64', activeColor: '#ffffff', quietColor: '#607d8b' },
                success: { quietHoverBackground: 'rgba(52, 168, 53, 0.04)', background: '#34a835', color: '#ffffff', hoverBackground: '#107d11', hoverColor: '#ffffff', activeBackground: '#0c6b0d', activeColor: '#ffffff', quietColor: '#34a835' },
                info: { quietHoverBackground: 'rgba(0, 122, 217, 0.04)', background: '#007ad9', color: '#ffffff', hoverBackground: '#116fbf', hoverColor: '#ffffff', activeBackground: '#005b9f', activeColor: '#ffffff', quietColor: '#007ad9' },
                warning: { quietHoverBackground: 'rgba(255, 186, 1, 0.04)', background: '#ffba01', color: '#333333', hoverBackground: '#ed990b', hoverColor: '#333333', activeBackground: '#d38b10', activeColor: '#333333', quietColor: '#ffba01' },
                danger: { quietHoverBackground: 'rgba(233, 18, 36, 0.04)', background: '#e91224', color: '#ffffff', hoverBackground: '#c01120', hoverColor: '#ffffff', activeBackground: '#a90000', activeColor: '#ffffff', quietColor: '#e91224' },
                help: { quietHoverBackground: 'rgba(156, 39, 176, 0.04)', background: '#9c27b0', color: '#ffffff', hoverBackground: '#8e24aa', hoverColor: '#ffffff', activeBackground: '#7b1fa2', activeColor: '#ffffff', quietColor: '#9c27b0' },
                link: {
                    color: '#005b9f',
                    background: 'transparent',
                    borderColor: 'transparent',
                    hoverColor: '#005b9f',
                    hoverBackground: 'transparent',
                    hoverBorderColor: 'transparent',
                    activeColor: '#005b9f',
                    activeBackground: 'transparent',
                    activeBorderColor: 'transparent'
                }
            },
            selectButton: { button: { invalidBorderColor: '#a80000', selectedHoverBackground: '#116fbf', selectedHoverBorderColor: '#116fbf' }, label: { selectedHoverColor: '#ffffff' } },
            toggleButton: { root: { invalidBorderColor: '#a80000', selectedHoverBackground: '#116fbf', selectedHoverBorderColor: '#116fbf', selectedHoverColor: '#ffffff' }, icon: { selectedHoverColor: '#ffffff' } },
            inputtext: {
                root: {
                    background: '#ffffff',
                    borderRadius: '3px',
                    color: '#333333',
                    hoverBorderColor: '#212121',
                    focusBorderColor: '#007ad9',
                    focusShadow: '0 0 0 0.2rem #8dcdff',
                    filledBackground: '#f4f4f4',
                    invalidBorderColor: '#a80000',
                    invalidFocusShadow: '0 0 0 0.2rem #8dcdff'
                },
                small: { paddingX: '0.375375rem', paddingY: '0.375375rem', fontSize: '0.875rem' },
                large: { paddingX: '0.53625rem', paddingY: '0.53625rem', fontSize: '1.25rem' }
            },
            dropdown: {
                root: {
                    background: '#ffffff',
                    borderRadius: '3px',
                    hoverBorderColor: '#212121',
                    focusBorderColor: '#007ad9',
                    filledBackground: '#f4f4f4',
                    focusShadow: '0 0 0 0.2rem #8dcdff',
                    invalidBorderColor: '#a80000',
                    invalidFocusShadow: '0 0 0 0.2rem #8dcdff'
                },
                label: { placeholderColor: '#666666', clearPadding: '1.429rem' },
                trigger: { color: '#848484', width: '2.357rem' },
                panel: { background: '#ffffff', color: '#333333', borderRadius: '3px', shadow: '0 3px 6px 0 rgba(0, 0, 0, 0.16)', listPadding: '0', borderWidth: '1px', borderColor: '#c8c8c8' },
                header: { padding: '0.429rem 0.857rem', filterPadding: '1.429rem', filterIconOffset: '0.429rem', borderColor: '#eaeaea' },
                option: { color: '#333333', padding: '0.429rem 0.857rem', focusBackground: '#eaeaea', selectedBackground: '#007ad9', selectedFocusBackground: '#007ad9', selectedColor: '#ffffff', selectedFocusColor: '#ffffff' },
                optionGroup: { padding: '0.857rem', color: '#333333', background: '#f4f4f4', fontWeight: '700' }
            },
            autocomplete: {
                panel: { background: '#ffffff', borderRadius: '3px', color: '#333333', shadow: '0 3px 6px 0 rgba(0, 0, 0, 0.16)' },
                option: { color: '#333333', background: 'transparent', borderRadius: '0', groupColor: '#333333', groupBackground: '#f4f4f4', selectedBackground: '#007ad9', selectedColor: '#ffffff' },
                multipleContainer: {
                    gap: '0.5rem',
                    hoverBorderColor: '#212121',
                    focusBorderColor: '#007ad9',
                    focusShadow: '0 0 0 0.2rem #8dcdff',
                    invalidBorderColor: '#a80000',
                    invalidFocusShadow: '0 0 0 0.2rem #8dcdff',
                    joinedInvalidFocusShadow: '{autocomplete.multipleContainer.invalidFocusShadow}'
                },
                multipleInput: { color: '#333333' },
                token: { background: '#007ad9', borderRadius: '3px', color: '#ffffff' },
                input: {
                    focusShadow: '0 0 0 0.2rem #8dcdff',
                    invalidBorderColor: '#a80000',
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
                    color: '#333333',
                    height: '20px',
                    width: '20px',
                    borderRadius: '3px',
                    checkedBackground: '#007ad9',
                    checkedBorderColor: '#007ad9',
                    checkedHoverBackground: '#005b9f',
                    checkedHoverBorderColor: '#005b9f',
                    focusBorderColor: '#007ad9',
                    invalidBorderColor: '#a80000',
                    invalidHoverBorderColor: 'color-mix(in srgb, {checkbox.root.invalidBorderColor} 92%, black)',
                    invalidCheckedHoverBackground: '{checkbox.root.invalidHoverBorderColor}'
                }
            },
            radiobutton: {
                root: {
                    background: '#ffffff',
                    color: '#333333',
                    borderRadius: '50%',
                    height: '20px',
                    width: '20px',
                    checkedBackground: '#007ad9',
                    checkedBorderColor: '#007ad9',
                    checkedHoverBackground: '#005b9f',
                    checkedHoverBorderColor: '#005b9f',
                    focusBorderColor: '#007ad9',
                    invalidBorderColor: '#a80000'
                },
                icon: { size: '12px' }
            },
            inputswitch: {
                root: {
                    height: '1.75rem',
                    width: '3rem',
                    background: '#cccccc',
                    borderRadius: '30px',
                    handleBackground: '#ffffff',
                    checkedBackground: '#007ad9',
                    checkedHandleBackground: '#cccccc',
                    checkedHoverBackground: '#116fbf',
                    invalidBorderColor: '#a80000'
                },
                handle: { size: '1.25rem', offset: '0.25rem', borderRadius: '50%', transitionDuration: '0.2s' }
            },
            dialog: {
                root: { borderRadius: '3px', shadow: '0 0 6px 0 rgba(0, 0, 0, 0.16)', borderWidth: '1px', borderStyle: 'solid', borderColor: '#c8c8c8', background: '#ffffff', color: '#333333' },
                header: { background: '#333333', color: '#ffffff', padding: '1rem' },
                content: { background: '#ffffff', color: '#333333', padding: '1rem' },
                footer: { background: '#ffffff', color: '#333333', padding: '0.571rem 1rem' },
                title: { fontSize: '1rem', fontWeight: '700' },
                closeButton: { background: 'transparent', color: '#ffffff', borderRadius: '50%', size: '2rem', hoverBackground: 'transparent', hoverColor: '#b4b4b4' },
                mask: { background: 'rgba(0, 0, 0, 0.4)' }
            },
            sidebar: { root: { background: '#ffffff', shadow: '0 0 6px 0 rgba(0, 0, 0, 0.16)', color: '#333333', borderRadius: '0' }, header: { padding: '0.857rem 1rem' }, content: { padding: '0 1rem 0.571rem' } },
            overlaypanel: {
                root: { background: '#ffffff', borderRadius: '3px', shadow: '0 0 6px 0 rgba(0, 0, 0, 0.16)', color: '#333333' },
                content: { padding: '0.571rem 1rem' },
                closeButton: { background: '#007ad9', borderRadius: '50%', color: '#ffffff', size: '2rem', hoverBackground: '#116fbf', hoverColor: '#ffffff' },
                arrow: { color: '#ffffff' }
            },
            menu: {
                root: { background: '#ffffff', borderRadius: '3px', color: '#333333', padding: '0' },
                item: { color: '#333333', borderRadius: '0', activeColor: 'rgb(51, 51, 51)', activeBackground: 'rgb(234, 234, 234)' },
                separator: { margin: '0' },
                submenuHeader: { background: '#f4f4f4', color: '#333333', padding: '0.857rem', fontWeight: '700' },
                icon: { activeColor: 'rgb(51, 51, 51)' }
            },
            tieredmenu: {
                root: { background: '#ffffff', borderRadius: '3px', color: '#333333', padding: '0', width: '12.5rem' },
                item: { color: '#333333', borderRadius: '0', activeColor: '#333333' },
                submenu: { background: '#ffffff', shadow: '0 0px 6px 0 rgba(0, 0, 0, 0.16)', padding: '0' },
                submenuIcon: { size: '0.875rem' },
                separator: { margin: '0' }
            },
            contextmenu: {
                root: { background: '#ffffff', borderRadius: '3px', shadow: '0 0px 6px 0 rgba(0, 0, 0, 0.16)', color: '#333333', padding: '0' },
                item: { color: '#333333', borderRadius: '0', stockActiveColor: '{primary.color}', activeColor: 'initial', expandedColor: '{contextmenu.item.color}' },
                submenu: { background: '#ffffff', borderRadius: '3px', shadow: '0 0px 6px 0 rgba(0, 0, 0, 0.16)', padding: '0' },
                submenuIcon: { size: '0.875rem' },
                separator: { margin: '0' }
            },
            megamenu: {
                root: { background: '#ffffff', borderRadius: '3px', color: '#333333', padding: '0.5rem' },
                item: {
                    color: '#333333',
                    borderRadius: '0',
                    rootPressedColor: 'rgb(51, 51, 51)',
                    rootPressedBackground: 'rgb(234, 234, 234)',
                    activeColor: 'rgb(51, 51, 51)',
                    activeBackground: 'rgb(234, 234, 234)',
                    leafPressedColor: 'rgb(51, 51, 51)',
                    leafPressedBackground: 'rgb(234, 234, 234)'
                },
                button: { color: '#333333', borderRadius: '50%', size: '2rem' },
                panel: { background: '#ffffff', color: '#333333', shadow: '0 0px 6px 0 rgba(0, 0, 0, 0.16)' }
            },
            listbox: {
                root: { background: '#ffffff', borderRadius: '3px', color: '#333333', invalidBorderColor: '#a80000' },
                option: { hoverBackground: '#eaeaea', hoverColor: '#333333' },
                list: { padding: '0' },
                header: { background: '#ffffff', color: '#333333', padding: '0.429rem 0.857rem' },
                emptyMessage: { color: '#333333' }
            },
            multiselect: {
                panel: { background: '#ffffff', borderRadius: '3px', shadow: '0 3px 6px 0 rgba(0, 0, 0, 0.16)', color: '#333333' },
                root: { background: '#ffffff', borderRadius: '3px', filledBackground: '#f4f4f4', invalidBorderColor: '#a80000', focusShadow: '0 0 0 0.2rem #8dcdff', focusRing: { width: '0px', offset: '0px' } },
                label: { placeholderColor: '#666666' },
                trigger: { color: '#848484', width: '2.357rem' },
                list: { padding: '0' },
                header: { background: '#ffffff', color: '#333333', padding: '0.429rem 0.857rem' },
                emptyMessage: { color: '#333333' }
            },
            calendar: {
                panel: { background: '#ffffff', borderRadius: '3px', color: '#333333', padding: '0.857rem' },
                header: { background: '#ffffff', color: '#333333', padding: '0.5rem', fontWeight: '700' },
                navigationButton: {
                    color: '#a6a6a6',
                    size: '2rem',
                    borderRadius: '50%',
                    hoverColor: '#007ad9',
                    hoverBackground: 'transparent',
                    overlayActiveColor: '{calendar.navigationButton.hoverColor}',
                    overlayActiveBackground: '{calendar.navigationButton.hoverBackground}'
                },
                grid: { headerPadding: '0.5rem', cellPadding: '0.5rem', compactHeaderPadding: '0.25rem', compactCellPadding: '0.25rem' },
                day: { size: '2.5rem', borderRadius: '3px', selectedBackground: '#007ad9', selectedColor: '#ffffff', hoverBackground: '#eaeaea', hoverColor: '{calendar.day.color}', todayHoverColor: '#333333' },
                timePicker: { padding: '0.857rem 0 0.429rem 0' },
                buttonbar: { padding: '0.857rem 0 0.429rem 0' },
                input: {
                    focusShadow: '0 0 0 0.2rem #8dcdff',
                    focusBorderColor: '#007ad9',
                    invalidBorderColor: '#a80000',
                    invalidOpenFocusShadow: '0 0 0 0.2rem #8dcdff',
                    invalidOpenFocusBorderColor: '#007ad9',
                    joinedFrameWidth: '0px',
                    joinedFrameFocusShadow: 'none',
                    joinedFrameInvalidFocusShadow: 'none',
                    joinedBorderWidth: '1px',
                    joinedFocusShadow: '{calendar.input.focusShadow}',
                    joinedOpenFocusShadow: '{calendar.input.openFocusShadow}',
                    joinedInvalidOpenFocusShadow: '{calendar.input.openFocusShadow}',
                    joinedInvalidFocusBorderColor: '#007ad9',
                    joinedInvalidFocusShadow: '{calendar.input.invalidOpenFocusShadow}'
                },
                dropdown: { joinedBorderWidth: '1px' }
            },
            card: {
                root: { background: '#ffffff', color: '#333333', borderRadius: '3px', shadow: '0 1px 3px rgba(0, 0, 0, 0.12), 0 1px 2px rgba(0, 0, 0, 0.24)', borderWidth: '0px' },
                body: { padding: '1rem' },
                title: { fontSize: '1.5rem', fontWeight: '700', marginBottom: '0.5rem' },
                subtitle: { fontSize: '1em', fontWeight: '700', marginBottom: '0.5rem' },
                content: { paddingY: '1rem' },
                footer: { paddingTop: '1rem' }
            },
            paginator: {
                root: { background: '#f4f4f4', color: '#333333', borderRadius: '3px' },
                current: { color: '#848484' },
                pageButton: { selectedColor: 'rgb(8, 8, 8)', selectedBackground: 'rgb(0, 122, 217)', selectedHoverColor: 'rgb(8, 8, 8)', selectedHoverBackground: 'rgb(0, 122, 217)' }
            },
            datatable: {
                columnHeader: { background: '#f4f4f4', color: '#333333', fontWeight: '700' },
                cell: { borderWidth: '1px', selectedBackground: '#007ad9', selectedColor: '#ffffff' },
                header: { background: '#333333', color: '#ffffff', fontWeight: '700' },
                footer: { color: '#333333' },
                row: { background: '#ffffff', color: '#333333', selectedBackground: '#007ad9', selectedColor: '#ffffff' },
                sortIcon: { selectedColor: '#ffffff' },
                loading: { iconSize: '2rem' },
                columnResize: { color: '#007ad9' },
                filterPanel: { background: '#ffffff', color: '#333333', borderRadius: '3px', shadow: '0 3px 6px 0 rgba(0, 0, 0, 0.16)' },
                dragSelection: { background: 'rgba(0, 122, 217, 0.16)' }
            },
            chips: {
                multipleContainer: { focusBorderColor: '#007ad9', focusShadow: '0 0 0 0.2rem #8dcdff', invalidBorderColor: '#a80000', invalidFocusShadow: '0 0 0 0.2rem #8dcdff', minHeight: 'calc(31rem / 14 + 2px)' },
                input: { color: '#333333' },
                token: { background: '#c8c8c8', borderRadius: '16px', color: '#333333' }
            },
            inputotp: { root: { gap: '0.5rem' }, input: { focusShadow: '0 0 0 0.2rem #8dcdff', invalidBorderColor: '#a80000', invalidFocusShadow: '0 0 0 0.2rem #8dcdff' } },
            password: {
                panel: { background: '#ffffff', borderRadius: '3px', shadow: '0 3px 6px 0 rgba(0, 0, 0, 0.16)', color: '#333333', padding: '0.571rem 1rem' },
                meter: { background: '#eaeaea', marginBottom: '0.5rem' },
                input: { focusShadow: '0 0 0 0.2rem #8dcdff', invalidBorderColor: '#a80000', invalidFocusShadow: '0 0 0 0.2rem #8dcdff' },
                info: { color: 'currentColor', weakColor: 'currentColor', mediumColor: 'currentColor', strongColor: 'currentColor' }
            },
            mention: {
                panel: { background: '#ffffff', borderRadius: '3px', shadow: '0 3px 6px 0 rgba(0, 0, 0, 0.16)', color: '#333333' },
                option: { background: 'transparent', borderRadius: '0', color: '#333333', selectedBackground: '#007ad9', selectedColor: '#ffffff' },
                input: { focusShadow: '0 0 0 0.2rem #8dcdff', invalidFocusShadow: '0 0 0 0.2rem #8dcdff' },
                root: { invalidBorderColor: '#a80000' }
            },
            treeselect: {
                root: { background: '#ffffff', borderRadius: '3px', filledBackground: '#f4f4f4', invalidBorderColor: '#a80000', focusShadow: '0 0 0 0.2rem #8dcdff', focusRing: { width: '0px', offset: '0px' } },
                label: { placeholderColor: '#666666', clearance: '1rem' },
                trigger: { color: '#848484', width: '2.357rem' },
                panel: { background: '#ffffff', borderRadius: '3px', color: '#333333', shadow: '0 3px 6px 0 rgba(0, 0, 0, 0.16)' },
                header: { background: '#ffffff', color: '#333333', padding: '0.429rem 0.857rem' },
                node: { selectedBackground: '#007ad9', selectedHoverBackground: '#007ad9', selectedFocusBackground: '#007ad9', selectedColor: '#080808', legacyFocusShadow: 'inset 0 0 0 0.15rem #8dcdff' },
                emptyMessage: { color: '#333333' }
            },
            cascadeselect: {
                root: { background: '#ffffff', borderRadius: '3px', filledBackground: '#f4f4f4', focusShadow: '0 0 0 0.2rem #8dcdff', focusRing: { width: '0px', offset: '0px' }, invalidBorderColor: '#a80000' },
                label: { placeholderColor: '#666666' },
                trigger: { color: '#848484', width: '2.357rem' },
                panel: { borderWidth: '1px', borderColor: '#c8c8c8' },
                option: { selectedColor: '{cascadeselect.option.color}' }
            },
            slider: {
                root: { background: '#c8c8c8', borderRadius: '3px', size: '0.286rem' },
                range: { background: '#007ad9' },
                handle: { background: '#ffffff', borderRadius: '100%', width: '1.143rem', height: '1.143rem', hoverBackground: '2px solid #666666', hoverBorderColor: '#007ad9' }
            },
            rating: { root: { gap: '0.5rem' }, item: { borderRadius: '50%' }, icon: { activeColor: '#007ad9', hoverColor: '#007ad9' } },
            tooltip: { root: { background: '#333333', borderRadius: '3px', shadow: '0 3px 6px 0 rgba(0, 0, 0, 0.16)', color: '#ffffff' }, text: { padding: '0.429rem 0.429rem' }, arrow: { color: '#333333' } },
            confirmpopup: {
                root: { background: '#ffffff', borderRadius: '3px', shadow: '0 0 6px 0 rgba(0, 0, 0, 0.16)', color: '#333333' },
                content: { padding: '0.571rem 1rem' },
                footer: { padding: '0 1rem 0.571rem 1rem' },
                icon: { size: '1.5rem' },
                arrow: { color: '#ffffff' }
            },
            slidemenu: { root: { background: '#ffffff', borderRadius: '3px', color: '#333333', padding: '0' }, backward: { color: '#333333', padding: '0.857rem' }, item: { activeColor: '{slidemenu.item.color}' } },
            divider: { root: { horizontalMargin: '1rem 0', verticalMargin: '0 1rem' } },
            fieldset: { root: { background: '#ffffff', borderRadius: '3px', color: '#333333' } },
            splitter: { root: { background: '#ffffff', borderRadius: '3px', color: '#333333' } },
            tabview: { nav: { background: 'transparent' }, header: { background: '#333333', color: '#ffffff', selectedBackground: '#007ad9', selectedColor: '#ffffff' } },
            toolbar: { root: { background: '#333333', borderRadius: '3px', gap: '0.5rem', padding: '0.857rem 1rem' } },
            treetable: {
                header: { background: '#333333', color: '#ffffff', fontWeight: '700' },
                footer: { color: '#333333' },
                columnHeader: { background: '#f4f4f4', color: '#333333', fontWeight: '700', selectedBackground: 'rgb(0, 122, 217)', selectedHoverBackground: 'rgb(0, 122, 217)', selectedColor: 'rgb(8, 8, 8)' },
                row: { background: '#ffffff', color: '#333333', selectedBackground: '#007ad9', selectedColor: '#ffffff' },
                cell: { borderWidth: '1px' },
                sortIcon: { selectedColor: '#ffffff' },
                loading: { iconSize: '2rem' },
                columnResize: { color: '#007ad9' }
            },
            dataview: {
                header: { background: '#333333', color: '#ffffff', fontWeight: '700' },
                footer: { background: '#ffffff', color: '#333333', fontWeight: 'normal' },
                content: { background: '#ffffff', color: '#333333' },
                loading: { iconSize: '2rem' }
            },
            datascroller: {
                header: { background: '#333333', color: '#ffffff', fontWeight: '700' },
                footer: { background: '#ffffff', color: '#333333', fontWeight: 'normal' },
                content: { background: '#ffffff', color: '#333333' },
                emptyMessage: { color: '{datascroller.content.color}' }
            },
            tree: {
                root: { background: '#ffffff', color: '#333333', borderRadius: '3px', padding: '0.571rem 1rem' },
                loading: { iconSize: '2rem' },
                node: { dragoverColor: '#333333', dragoverBackground: '#eaeaea' },
                emptyMessage: { color: '#333333' }
            },
            orderlist: {
                header: { background: '#333333', color: '#ffffff', fontWeight: '700', borderRadius: '3px' },
                list: { background: '#ffffff', color: '#333333', padding: '0' },
                filterContainer: { background: '#ffffff', padding: '0.857rem 1rem' }
            },
            picklist: {
                header: { background: '#333333', color: '#ffffff', fontWeight: '700', borderRadius: '3px' },
                list: { background: '#ffffff', color: '#333333', padding: '0' },
                filterContainer: { background: '#ffffff', padding: '0.857rem 1rem' }
            },
            breadcrumb: { root: { background: '#ffffff', borderRadius: '3px', padding: '0.571rem 1rem' }, item: { activeColor: '#333333' } },
            dock: { container: { background: 'rgba(255, 255, 255, 0.1)', borderRadius: '0.5rem', padding: '0.5rem 0.5rem' }, item: { activeColor: '{dock.icon.hoverColor}' } },
            menubar: {
                root: { background: '#ffffff', color: '#333333', borderRadius: '3px', padding: '0.5rem' },
                item: { color: '#333333', borderRadius: '0', activeColor: '{menubar.item.color}' },
                submenu: { background: '#ffffff', padding: '0', shadow: '0 0px 6px 0 rgba(0, 0, 0, 0.16)' }
            },
            panelmenu: { content: { background: '#ffffff', color: '#333333', padding: '0' }, header: { activeColor: '{panelmenu.header.color}' }, item: { activeColor: '#333333' } },
            steps: { connector: { offset: '50%' } },
            badge: {
                root: { background: '#007ad9', color: '#080808', fontSize: '0.75rem', fontWeight: '700', size: '1.5rem' },
                large: { fontSize: '1.125rem', size: '2.25rem' },
                xlarge: { fontSize: '1.5rem', size: '3rem' },
                success: { background: '#34a835', color: '#2b2b2b' },
                info: { background: '#007ad9', color: '#080808' },
                warning: { background: '#ffba01', color: '#333333' },
                danger: { background: '#e91224', color: '#ffffff' },
                secondary: { background: '#607d8b', color: '#080808' }
            },
            chip: { root: { background: '#c8c8c8', color: '#333333', borderRadius: '16px' }, label: { lineHeight: '1.5' }, image: { size: '1.929rem' }, removeIcon: { borderRadius: '3px', focusRing: { offset: '0' } } },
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
            progressbar: { root: { background: '#eaeaea', borderRadius: '3px', height: '24px' }, value: { background: '#007ad9' }, label: { color: '#000000' } },
            skeleton: { root: { background: '#eaeaea', borderRadius: '3px' }, wave: { background: 'linear-gradient(90deg, rgba(255, 255, 255, 0), rgba(255, 255, 255, 0.4), rgba(255, 255, 255, 0))' } },
            tag: {
                root: { background: '#007ad9', color: '#ffffff', borderRadius: '3px', fontSize: '0.75rem', fontWeight: '700', padding: '0.25rem 0.4rem' },
                icon: { size: '0.75rem' },
                success: { background: '#34a835', color: '#ffffff' },
                info: { background: '#007ad9', color: '#ffffff' },
                warning: { background: '#ffba01', color: '#333333' },
                danger: { background: '#e91224', color: '#ffffff' }
            },
            avatar: { root: { background: '#c8c8c8', borderRadius: '3px' }, large: { width: '3rem', height: '3rem', fontSize: '1.5rem', iconSize: '1.5rem' }, xlarge: { width: '4rem', height: '4rem', fontSize: '2rem', iconSize: '2rem' } },
            carousel: { indicators: { padding: '1rem' } },
            galleria: {
                closeButton: { background: 'transparent', color: '#ebedef', borderRadius: '50%', size: '4rem' },
                caption: { background: 'rgba(0, 0, 0, 0.5)', color: '#ebedef', padding: '1rem' },
                thumbnailContainer: { background: 'rgba(0, 0, 0, 0.9)', padding: '1rem 0.25rem' },
                indicators: { padding: '1rem', onItemBackground: 'rgba(0, 0, 0, 0.5)' },
                mask: { background: 'rgba(0, 0, 0, 0.9)' }
            },
            timeline: {
                marker: { background: '#007ad9', borderRadius: '50%', size: '1rem' },
                connector: { color: '#c8c8c8', size: '2px' },
                content: { horizontalPadding: '1rem 0' },
                opposite: { horizontalPadding: '1rem 0', color: '{timeline.root.color}' }
            },
            inplace: { display: { borderRadius: '3px', padding: '0.429rem 0.429rem', hoverBackground: '#eaeaea', hoverColor: '#333333' } },
            terminal: { root: { background: '#ffffff', color: '#333333', padding: '0.571rem 1rem' }, prompt: { color: '{terminal.root.color}' }, response: { color: '{terminal.root.color}' }, input: { placeholderColor: '#666666' } },
            metergroup: { meterContainer: { background: '#eaeaea', borderRadius: '3px', size: '0.5rem' }, meter: { background: '#007ad9' }, root: { gap: '1rem' } },
            organizationchart: {
                node: { background: '#ffffff', color: '#333333', padding: '0.571rem 1rem', selectedBackground: '#007ad9', selectedColor: '#ffffff' },
                connector: { color: '#c8c8c8' },
                toggler: { background: 'inherit', color: 'inherit', borderRadius: '50%' }
            },
            scrolltop: { root: { background: 'rgba(0, 0, 0, 0.7)', shadow: '0 3px 6px 0 rgba(0, 0, 0, 0.16)' }, icon: { color: '#f4f4f4', size: '1.5rem' } },
            speeddial: { mask: { background: 'rgba(0, 0, 0, 0.4)', borderRadius: '3px' } },
            stepper: {
                nav: { padding: '0' },
                header: { padding: '0.5rem' },
                action: { background: '#ffffff', borderRadius: '3px' },
                number: { activeBackground: '#007ad9', activeColor: '#ffffff', color: 'rgb(51, 51, 51)', completedColor: 'rgb(51, 51, 51)' },
                title: { activeColor: '#333333' },
                separator: { color: '#c8c8c8', size: '2px', horizontalMargin: '1rem', completedColor: '#007ad9', verticalMargin: 'calc(1.75rem + 2px)' },
                panels: { background: '#ffffff', color: '#333333', padding: '0.571rem 1rem' },
                content: { background: '#ffffff', color: '#333333' }
            },
            floatlabel: { label: { color: '#666666', offsetX: '0.429rem', transitionDuration: '0.2s', invalidColor: '#a80000', activeColor: '{floatlabel.label.color}', activeFontSize: '12px' } },
            iconfield: { root: { iconOffset: '0.429rem', inputPadding: '1.858rem' } },
            colorpicker: { panel: { background: '#323232' }, handle: { borderColor: '#ffffff' }, alpha: { color: '#fff' } },
            fileupload: { buttonbar: { background: '#333333', color: '#ffffff', padding: '0.857rem 1rem', gap: '0.5rem' }, content: { background: '#ffffff', color: '#333333', padding: '0.571rem 1rem' } },
            inputmask: { root: { focusShadow: '0 0 0 0.2rem #8dcdff', invalidBorderColor: '#a80000', invalidFocusShadow: '0 0 0 0.2rem #8dcdff' } },
            inputtextarea: { root: { focusShadow: '0 0 0 0.2rem #8dcdff', invalidBorderColor: '#a80000', invalidFocusShadow: '0 0 0 0.2rem #8dcdff' } },
            inputnumber: { input: { focusShadow: '0 0 0 0.2rem #8dcdff', invalidBorderColor: '#a80000', invalidFocusShadow: '0 0 0 0.2rem #8dcdff' } },
            inputgroup: { addon: { minWidth: '2.357rem', paddingX: '0.429rem', paddingY: '0.429rem' } },
            multistatecheckbox: { root: { invalidBorderColor: '#a80000' } },
            tristatecheckbox: { root: { invalidBorderColor: '#a80000' } },
            mobilenav: { mask: { unstyledBackground: 'rgba(0, 0, 0, 0.4)' } },
            tabmenu: {
                item: {
                    color: 'rgb(255, 255, 255)',
                    background: 'rgb(51, 51, 51)',
                    hoverColor: 'rgb(51, 51, 51)',
                    hoverBackground: 'rgb(219, 219, 219)',
                    focusColor: 'rgb(255, 255, 255)',
                    focusBackground: 'rgb(51, 51, 51)',
                    pressedColor: 'rgb(51, 51, 51)',
                    pressedBackground: 'rgb(219, 219, 219)'
                }
            },
            accordion: { header: { focusShadow: 'inset 0 0 0 2px {accordion.header.color}' } }
        },
        semantic: {
            colorSchemeValue: 'light',
            typography: { fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol"', fontSize: '1rem', componentFontSize: '1rem' },
            spacing: { inline: '0.5rem', content: '0.571rem 1rem' },
            disabledOpacity: '0.5',
            primary: { 500: '#007ad9', color: '#007ad9', contrastColor: '#ffffff', hoverColor: '#116fbf', activeColor: '#005b9f' },
            buttonPalette: { primary: '#ffffff', primaryActive: '#ffffff', primaryQuiet: '#007ad9' },
            text: { color: '#333333', mutedColor: '#848484' },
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
                border: '#c8c8c8'
            },
            overlay: { background: '#ffffff', color: '#333333', borderColor: '#c8c8c8' },
            selectionSurface: { subtle: '#f4f4f4', filled: '#eaeaea', hover: '#eaeaea', active: '#c8c8c8', selectedText: '#ffffff', selectedBackground: '#007ad9' },
            focusRing: { width: '0.2rem', color: '#8dcdff', shadow: '0 0 0 0.2rem #8dcdff' },
            formField: {
                paddingX: '0.429rem',
                paddingY: '0.429rem',
                borderWidth: '1px',
                borderStyle: 'solid',
                borderColor: '#a6a6a6',
                color: '#333333',
                background: '#ffffff',
                borderRadius: '3px',
                hoverBorderColor: '#212121',
                focusBorderColor: '#007ad9',
                filledBackground: '#f4f4f4'
            }
        },
        primitive: { borderRadius: { sm: '3px', md: '3px', lg: '3px', xl: '3px' } },
        extend: {
            legacyFlex: {
                gray: { 50: '#eef1f2', 100: '#dde2e4', 200: '#bbc5ca', 300: '#98a8af', 400: '#768b95', 500: '#546e7a', 600: '#435862', 700: '#324249', 800: '#222c31', 900: '#111618' },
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
                surfaceHover: '#eaeaea'
            }
        }
    }
};

export default legacyPresetOverrides;
