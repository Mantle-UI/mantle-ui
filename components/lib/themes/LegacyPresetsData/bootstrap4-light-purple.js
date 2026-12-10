// Generated with scripts/generate-legacy-presets.mjs. Do not edit directly.
const legacyPresetOverrides = {
    colorScheme: 'light',
    tokens: {
        components: {
            button: {
                root: {
                    borderRadius: '4px',
                    fontSize: '1rem',
                    iconGap: '0.5rem',
                    roundedRadius: '2rem',
                    raisedShadow: '0 3px 1px -2px rgba(0, 0, 0, 0.2), 0 2px 2px 0 rgba(0, 0, 0, 0.14), 0 1px 5px 0 rgba(0, 0, 0, 0.12)',
                    paddingX: '0.75rem',
                    paddingY: '0.5rem',
                    background: '{primary.color}',
                    borderWidth: '1px',
                    borderStyle: 'solid',
                    borderColor: '#883cae',
                    color: '{primary.contrastColor}',
                    hoverBackground: '{primary.hoverColor}',
                    hoverColor: '#ffffff',
                    activeBackground: '{primary.activeColor}',
                    activeColor: '#ffffff',
                    fontWeight: 'normal',
                    gap: '0px',
                    iconOnlyWidth: '2.357rem',
                    iconOnlyPadding: '0.5rem 0',
                    focusShadow: '0 0 0 0.2rem rgba(136, 60, 174, 0.5)',
                    focusOutline: '0 none'
                },
                small: { fontSize: '0.875rem', paddingX: '0.65625rem', paddingY: '0.4375rem' },
                large: { fontSize: '1.25rem', paddingX: '0.9375rem', paddingY: '0.625rem' },
                outlined: { background: 'transparent' },
                quiet: { color: '#883cae', hoverBackground: 'rgba(136, 60, 174, 0.04)', hoverBorderColor: 'transparent' },
                text: { background: 'transparent', borderColor: 'transparent' },
                secondary: { quietHoverBackground: 'rgba(108, 117, 125, 0.04)', background: '#6c757d', color: '#ffffff', hoverBackground: '#5a6268', hoverColor: '#ffffff', activeBackground: '#545b62', activeColor: '#ffffff', quietColor: '#6c757d' },
                success: { quietHoverBackground: 'rgba(40, 167, 69, 0.04)', background: '#28a745', color: '#ffffff', hoverBackground: '#218838', hoverColor: '#ffffff', activeBackground: '#1e7e34', activeColor: '#ffffff', quietColor: '#28a745' },
                info: { quietHoverBackground: 'rgba(23, 162, 184, 0.04)', background: '#17a2b8', color: '#ffffff', hoverBackground: '#138496', hoverColor: '#ffffff', activeBackground: '#138496', activeColor: '#ffffff', quietColor: '#17a2b8' },
                warning: { quietHoverBackground: 'rgba(255, 193, 7, 0.04)', background: '#ffc107', color: '#212529', hoverBackground: '#e0a800', hoverColor: '#212529', activeBackground: '#d39e00', activeColor: '#212529', quietColor: '#ffc107' },
                danger: { quietHoverBackground: 'rgba(220, 53, 69, 0.04)', background: '#dc3545', color: '#ffffff', hoverBackground: '#c82333', hoverColor: '#ffffff', activeBackground: '#bd2130', activeColor: '#ffffff', quietColor: '#dc3545' },
                help: { quietHoverBackground: 'rgba(111, 66, 193, 0.04)', background: '#6f42c1', color: '#ffffff', hoverBackground: '#633bad', hoverColor: '#ffffff', activeBackground: '#58349a', activeColor: '#ffffff', quietColor: '#6f42c1' },
                contrast: { background: '#212529', color: '#ffffff', hoverBackground: '#343a40', hoverColor: '#ffffff', activeBackground: '#495057', activeColor: '#ffffff', quietColor: '#212529', quietHoverBackground: 'rgba(33, 37, 41, 0.04)' },
                link: {
                    color: '#883cae',
                    background: 'transparent',
                    borderColor: 'transparent',
                    hoverColor: '#7a38a7',
                    hoverBackground: 'transparent',
                    hoverBorderColor: 'transparent',
                    activeColor: '#883cae',
                    activeBackground: 'transparent',
                    activeBorderColor: 'transparent'
                }
            },
            selectButton: {
                button: { invalidBorderColor: '#dc3545', selectedBackground: '#545b62', selectedBorderColor: '#4e555b', selectedColor: '#ffffff', selectedHoverBackground: '#545b62', selectedHoverBorderColor: '#4e555b' },
                label: { selectedHoverColor: '#ffffff' }
            },
            toggleButton: {
                root: { invalidBorderColor: '#dc3545', selectedBackground: '#545b62', selectedBorderColor: '#4e555b', selectedColor: '#ffffff', selectedHoverBackground: '#545b62', selectedHoverBorderColor: '#4e555b', selectedHoverColor: '#ffffff' },
                icon: { selectedHoverColor: '#ffffff' }
            },
            inputtext: {
                root: {
                    background: '#ffffff',
                    borderRadius: '4px',
                    color: '#495057',
                    hoverBorderColor: '#ced4da',
                    focusBorderColor: '#883cae',
                    focusShadow: '0 0 0 0.2rem rgba(136, 60, 174, 0.5)',
                    filledBackground: '#efefef',
                    invalidBorderColor: '#dc3545',
                    invalidFocusShadow: '0 0 0 0.2rem rgba(136, 60, 174, 0.5)',
                    placeholderColor: '#6c757d'
                },
                small: { paddingX: '0.65625rem', paddingY: '0.4375rem', fontSize: '0.875rem' },
                large: { paddingX: '0.9375rem', paddingY: '0.625rem', fontSize: '1.25rem' }
            },
            dropdown: {
                root: {
                    background: '#ffffff',
                    borderRadius: '4px',
                    hoverBorderColor: '#ced4da',
                    focusBorderColor: '#883cae',
                    filledBackground: '#efefef',
                    focusShadow: '0 0 0 0.2rem rgba(136, 60, 174, 0.5)',
                    invalidBorderColor: '#dc3545',
                    invalidFocusShadow: '0 0 0 0.2rem rgba(136, 60, 174, 0.5)'
                },
                label: { placeholderColor: '#6c757d' },
                trigger: { color: '#495057', width: '2.357rem' },
                panel: { color: '#212529', borderRadius: '4px', shadow: 'none', listPadding: '0.5rem 0', borderWidth: '1px', borderColor: 'rgba(0, 0, 0, 0.15)' },
                header: { padding: '0.75rem 1.5rem', borderColor: '#dee2e6' },
                option: { color: '#212529', padding: '0.5rem 1.5rem', focusBackground: '#e9ecef', selectedBackground: '#883cae', selectedFocusBackground: '#703290', selectedColor: '#ffffff', selectedFocusColor: '#ffffff' },
                optionGroup: { padding: '0.75rem 1rem', color: '#212529', background: '#ffffff', fontWeight: '600' }
            },
            autocomplete: {
                panel: { background: '#ffffff', borderRadius: '4px', color: '#212529', shadow: 'none' },
                option: { color: '#212529', background: 'transparent', borderRadius: '0', groupColor: '#212529', groupBackground: '#ffffff', selectedBackground: '#883cae', selectedColor: '#ffffff' },
                multipleContainer: {
                    gap: '0.5rem',
                    hoverBorderColor: '#ced4da',
                    focusBorderColor: '#883cae',
                    focusShadow: '0 0 0 0.2rem rgba(136, 60, 174, 0.5)',
                    invalidBorderColor: '#dc3545',
                    invalidFocusShadow: '0 0 0 0.2rem rgba(136, 60, 174, 0.5)',
                    joinedInvalidFocusShadow: '{autocomplete.multipleContainer.invalidFocusShadow}'
                },
                multipleInput: { color: '#212529' },
                token: { background: '#883cae', borderRadius: '4px', color: '#ffffff' },
                input: {
                    focusShadow: '0 0 0 0.2rem rgba(136, 60, 174, 0.5)',
                    invalidBorderColor: '#dc3545',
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
                    color: '#212529',
                    height: '20px',
                    width: '20px',
                    borderRadius: '4px',
                    checkedBackground: '#883cae',
                    checkedBorderColor: '#883cae',
                    checkedHoverBackground: '#68329e',
                    checkedHoverBorderColor: '#68329e',
                    focusBorderColor: '#883cae',
                    invalidBorderColor: '#dc3545',
                    invalidHoverBorderColor: 'color-mix(in srgb, {checkbox.root.invalidBorderColor} 92%, black)',
                    invalidCheckedHoverBackground: '{checkbox.root.invalidHoverBorderColor}'
                }
            },
            radiobutton: {
                root: {
                    background: '#ffffff',
                    color: '#212529',
                    borderRadius: '50%',
                    height: '20px',
                    width: '20px',
                    checkedBackground: '#883cae',
                    checkedBorderColor: '#883cae',
                    checkedHoverBackground: '#68329e',
                    checkedHoverBorderColor: '#68329e',
                    focusBorderColor: '#883cae',
                    invalidBorderColor: '#dc3545'
                },
                icon: { size: '12px' }
            },
            inputswitch: {
                root: {
                    height: '1.75rem',
                    width: '3rem',
                    background: '#ced4da',
                    borderRadius: '4px',
                    handleBackground: '#ffffff',
                    checkedBackground: '#883cae',
                    checkedHandleBackground: '#ffffff',
                    checkedHoverBackground: '#883cae',
                    invalidBorderColor: '#dc3545'
                },
                handle: { size: '1.25rem', offset: '0.25rem', borderRadius: '4px', transitionDuration: '0.15s' }
            },
            dialog: {
                root: { borderRadius: '4px', shadow: 'none', borderWidth: '1px', borderStyle: 'solid', borderColor: 'rgba(0, 0, 0, 0.2)', background: '#ffffff', color: '#212529' },
                header: { background: '#ffffff', color: '#212529', padding: '1rem' },
                content: { background: '#ffffff', color: '#212529', padding: '1rem' },
                footer: { background: '#ffffff', color: '#212529', padding: '1rem' },
                title: { fontSize: '1.25rem', fontWeight: '600' },
                closeButton: { background: 'transparent', color: '#6c757d', borderRadius: '50%', size: '2rem', hoverBackground: 'transparent', hoverColor: '#495057' },
                mask: { background: 'rgba(0, 0, 0, 0.4)' }
            },
            sidebar: { root: { background: '#ffffff', shadow: 'none', color: '#212529', borderRadius: '0' }, header: { padding: '1rem 1.25rem' }, content: { padding: '0 1.25rem 1.25rem' } },
            overlaypanel: {
                root: { background: '#ffffff', borderRadius: '4px', shadow: 'none', color: '#212529' },
                content: { padding: '1.25rem' },
                closeButton: { background: '#883cae', borderRadius: '50%', color: '#ffffff', size: '2rem', hoverBackground: '#7a38a7', hoverColor: '#ffffff' },
                arrow: { borderColor: 'rgba(0, 0, 0, 0.2)', color: '#ffffff' }
            },
            menu: {
                root: { background: '#ffffff', borderRadius: '4px', color: '#212529', padding: '0.5rem 0' },
                item: { color: '#212529', borderRadius: '0' },
                separator: { margin: '0.5rem 0' },
                submenuHeader: { background: '#ffffff', color: '#212529', padding: '0.75rem 1rem', fontWeight: '600' }
            },
            tieredmenu: {
                root: { background: '#ffffff', borderRadius: '4px', color: '#212529', padding: '0.5rem 0', width: '12.5rem' },
                item: { color: '#212529', borderRadius: '0' },
                submenu: { background: '#ffffff', shadow: 'none', padding: '0.5rem 0' },
                submenuIcon: { size: '0.875rem' },
                separator: { margin: '0.5rem 0' }
            },
            contextmenu: {
                root: { background: '#ffffff', borderRadius: '4px', shadow: 'none', color: '#212529', padding: '0.5rem 0' },
                item: { color: '#212529', borderRadius: '0' },
                submenu: { background: '#ffffff', borderRadius: '4px', shadow: 'none', padding: '0.5rem 0' },
                submenuIcon: { size: '0.875rem' },
                separator: { margin: '0.5rem 0' }
            },
            megamenu: {
                root: { background: '#efefef', borderRadius: '4px', color: 'rgba(0, 0, 0, 0.9)', padding: '0.5rem 1rem' },
                item: { color: '#212529', borderRadius: '0', rootPressedColor: 'rgba(0, 0, 0, 0.7)', rootPressedBackground: 'rgb(239, 239, 239)' },
                button: { color: 'rgba(0, 0, 0, 0.5)', borderRadius: '50%', size: '2rem' },
                panel: { background: '#ffffff', color: '#212529', shadow: 'none' }
            },
            listbox: {
                root: { background: '#ffffff', borderRadius: '4px', color: '#212529', invalidBorderColor: '#dc3545' },
                option: { hoverBackground: '#e9ecef', hoverColor: '#212529', selectedBackground: '#883cae', selectedHoverBackground: '#883cae', selectedFocusBackground: '#703290' },
                list: { padding: '0.5rem 0' },
                header: { background: '#efefef', color: '#212529', padding: '0.75rem 1.5rem' }
            },
            multiselect: {
                panel: { background: '#ffffff', borderRadius: '4px', shadow: 'none', color: '#212529' },
                root: { background: '#ffffff', borderRadius: '4px', filledBackground: '#efefef', invalidBorderColor: '#dc3545', focusShadow: '0 0 0 0.2rem rgba(136, 60, 174, 0.5)', focusRing: { width: '0px', offset: '0px' } },
                label: { placeholderColor: '#6c757d' },
                trigger: { color: '#495057', width: '2.357rem' },
                list: { padding: '0.5rem 0' },
                header: { background: '#efefef', color: '#212529', padding: '0.75rem 1.5rem' },
                option: { selectedBackground: '#883cae', selectedHoverBackground: '#883cae', selectedFocusBackground: '#703290' }
            },
            calendar: {
                panel: { background: '#ffffff', borderRadius: '4px', color: '#212529', padding: '0' },
                header: { background: '#ffffff', color: '#212529', padding: '0.5rem', fontWeight: '600' },
                navigationButton: {
                    color: '#6c757d',
                    size: '2rem',
                    borderRadius: '50%',
                    hoverColor: '#495057',
                    hoverBackground: 'transparent',
                    overlayActiveColor: '{calendar.navigationButton.hoverColor}',
                    overlayActiveBackground: '{calendar.navigationButton.hoverBackground}'
                },
                grid: { headerPadding: '0.5rem', cellPadding: '0.5rem', compactHeaderPadding: '0', compactCellPadding: '0' },
                day: { size: '2.5rem', borderRadius: '4px', selectedBackground: '#883cae', selectedColor: '#ffffff', hoverBackground: '#e9ecef', hoverColor: '{calendar.day.color}', todayHoverColor: '#212529' },
                timePicker: { padding: '0.5rem' },
                buttonbar: { padding: '1rem 0' },
                input: {
                    focusShadow: '0 0 0 0.2rem rgba(136, 60, 174, 0.5)',
                    focusBorderColor: '#883cae',
                    invalidBorderColor: '#dc3545',
                    invalidOpenFocusShadow: '0 0 0 0.2rem rgba(136, 60, 174, 0.5)',
                    invalidOpenFocusBorderColor: '#883cae',
                    joinedFrameWidth: '0px',
                    joinedFrameFocusShadow: 'none',
                    joinedFrameInvalidFocusShadow: 'none',
                    joinedBorderWidth: '1px',
                    joinedFocusShadow: '{calendar.input.focusShadow}',
                    joinedOpenFocusShadow: '{calendar.input.openFocusShadow}',
                    joinedInvalidOpenFocusShadow: '{calendar.input.openFocusShadow}',
                    joinedInvalidFocusBorderColor: '#883cae',
                    joinedInvalidFocusShadow: '{calendar.input.invalidOpenFocusShadow}'
                },
                dropdown: { joinedBorderWidth: '1px' }
            },
            card: {
                root: { background: '#ffffff', color: '#212529', borderRadius: '4px', shadow: '0 2px 1px -1px rgba(0, 0, 0, 0.2), 0 1px 1px 0 rgba(0, 0, 0, 0.14), 0 1px 3px 0 rgba(0, 0, 0, 0.12)', borderWidth: '0px' },
                body: { padding: '1.5rem' },
                title: { fontSize: '1.5rem', fontWeight: '700', marginBottom: '0.5rem' },
                subtitle: { fontSize: '1em', fontWeight: '400', marginBottom: '0.5rem' },
                content: { paddingY: '1rem' },
                footer: { paddingTop: '1rem' }
            },
            panel: { root: { color: '#212529' } },
            paginator: { root: { background: '#ffffff', color: '#883cae', borderRadius: '4px' }, current: { color: '#883cae' }, pageButton: { selectedBackground: 'rgb(136, 60, 174)', selectedHoverBackground: 'rgb(136, 60, 174)' } },
            datatable: {
                columnHeader: { background: '#ffffff', color: '#212529', fontWeight: '600' },
                cell: { borderWidth: '1px 0 0 0', selectedBackground: '#883cae', selectedColor: '#ffffff' },
                header: { background: '#efefef', color: '#212529', fontWeight: '600' },
                footer: { color: '#212529', fontWeight: '600' },
                row: { background: '#ffffff', color: '#212529', selectedBackground: '#883cae', selectedColor: '#ffffff' },
                sortIcon: { selectedColor: '#883cae' },
                loading: { iconSize: '2rem' },
                columnResize: { color: '#883cae' },
                filterPanel: { background: '#ffffff', color: '#212529', borderRadius: '4px', shadow: 'none' },
                dragSelection: { background: 'rgba(136, 60, 174, 0.16)' }
            },
            chips: {
                multipleContainer: { focusBorderColor: '#883cae', focusShadow: '0 0 0 0.2rem rgba(136, 60, 174, 0.5)', invalidBorderColor: '#dc3545', invalidFocusShadow: '0 0 0 0.2rem rgba(136, 60, 174, 0.5)', minHeight: 'calc(33rem / 14 + 2px)' },
                input: { color: '#212529', placeholderColor: '#6c757d' },
                token: { background: '#dee2e6', borderRadius: '16px', color: '#212529' }
            },
            inputotp: { root: { gap: '0.5rem' }, input: { focusShadow: '0 0 0 0.2rem rgba(136, 60, 174, 0.5)', invalidBorderColor: '#dc3545', invalidFocusShadow: '0 0 0 0.2rem rgba(136, 60, 174, 0.5)' } },
            password: {
                panel: { background: '#ffffff', borderRadius: '4px', shadow: 'none', color: '#212529', padding: '1.25rem' },
                meter: { background: '#e9ecef', marginBottom: '0.5rem' },
                input: { focusShadow: '0 0 0 0.2rem rgba(136, 60, 174, 0.5)', invalidBorderColor: '#dc3545', invalidFocusShadow: '0 0 0 0.2rem rgba(136, 60, 174, 0.5)' },
                info: { weakColor: 'currentColor', mediumColor: 'currentColor' }
            },
            mention: {
                panel: { background: '#ffffff', borderRadius: '4px', shadow: 'none', color: '#212529' },
                option: { background: 'transparent', borderRadius: '0', color: '#212529', selectedBackground: '#883cae', selectedColor: '#ffffff' },
                input: { focusShadow: '0 0 0 0.2rem rgba(136, 60, 174, 0.5)', invalidFocusShadow: '0 0 0 0.2rem rgba(136, 60, 174, 0.5)' },
                root: { invalidBorderColor: '#dc3545' }
            },
            treeselect: {
                root: { background: '#ffffff', borderRadius: '4px', filledBackground: '#efefef', invalidBorderColor: '#dc3545', focusShadow: '0 0 0 0.2rem rgba(136, 60, 174, 0.5)', focusRing: { width: '0px', offset: '0px' } },
                label: { placeholderColor: '#6c757d', clearance: '1rem' },
                trigger: { color: '#495057', width: '2.357rem' },
                panel: { background: '#ffffff', borderRadius: '4px', color: '#212529', shadow: 'none' },
                header: { background: '#efefef', color: '#212529', padding: '0.75rem 1.5rem' },
                node: { selectedBackground: '#883cae', selectedHoverBackground: '#883cae', selectedFocusBackground: '#883cae', legacyFocusShadow: 'inset 0 0 0 0.15rem rgba(136, 60, 174, 0.5)' }
            },
            cascadeselect: {
                root: { background: '#ffffff', borderRadius: '4px', filledBackground: '#efefef', focusShadow: '0 0 0 0.2rem rgba(136, 60, 174, 0.5)', focusRing: { width: '0px', offset: '0px' }, invalidBorderColor: '#dc3545' },
                label: { placeholderColor: '#6c757d' },
                trigger: { color: '#495057', width: '2.357rem' },
                panel: { borderWidth: '1px', borderColor: 'rgba(0, 0, 0, 0.15)' },
                option: { selectedColor: '{cascadeselect.option.color}' }
            },
            slider: {
                root: { background: '#e9ecef', borderRadius: '4px', size: '0.286rem' },
                range: { background: '#883cae' },
                handle: { background: '#883cae', borderRadius: '4px', width: '1.143rem', height: '1.143rem', hoverBackground: '#7a38a7', hoverBorderColor: '#7a38a7' }
            },
            rating: { root: { gap: '0.5rem' }, item: { borderRadius: '50%' }, icon: { activeColor: '#883cae', hoverColor: '#883cae' } },
            tooltip: { root: { background: '#212529', borderRadius: '4px', shadow: 'none', color: '#ffffff' }, text: { padding: '0.5rem 0.75rem' }, arrow: { color: '#212529' } },
            confirmpopup: {
                root: { background: '#ffffff', borderRadius: '4px', shadow: 'none', color: '#212529' },
                content: { padding: '1.25rem' },
                footer: { padding: '0 1.25rem 1.25rem 1.25rem' },
                icon: { size: '1.5rem' },
                arrow: { borderColor: 'rgba(0, 0, 0, 0.2)', color: '#ffffff' }
            },
            slidemenu: { root: { background: '#ffffff', borderRadius: '4px', color: '#212529', padding: '0.5rem 0' }, backward: { color: '#212529', padding: '0.75rem 1rem' } },
            divider: { root: { horizontalMargin: '1rem 0', verticalMargin: '0 1rem' } },
            fieldset: { root: { background: '#ffffff', borderRadius: '4px', color: '#212529' } },
            splitter: { root: { background: '#ffffff', borderRadius: '4px', color: '#212529' } },
            tabview: { nav: { background: 'transparent' } },
            toolbar: { root: { background: '#efefef', borderRadius: '4px', gap: '0.5rem', padding: '1rem 1.25rem' } },
            treetable: {
                header: { background: '#efefef', color: '#212529', fontWeight: '600' },
                footer: { color: '#212529', fontWeight: '600' },
                columnHeader: { background: '#ffffff', color: '#212529', fontWeight: '600', selectedColor: 'rgb(136, 60, 174)' },
                row: { background: '#ffffff', color: '#212529', selectedBackground: '#883cae', selectedColor: '#ffffff' },
                cell: { borderWidth: '1px 0 0 0' },
                sortIcon: { selectedColor: '#883cae' },
                loading: { iconSize: '2rem' },
                columnResize: { color: '#883cae' }
            },
            dataview: {
                header: { background: '#efefef', color: '#212529', fontWeight: '600' },
                footer: { background: '#efefef', color: '#212529', fontWeight: '600' },
                content: { background: '#ffffff', color: '#212529' },
                loading: { iconSize: '2rem' }
            },
            datascroller: { header: { background: '#efefef', color: '#212529', fontWeight: '600' }, footer: { background: '#efefef', color: '#212529', fontWeight: '600' }, content: { background: '#ffffff', color: '#212529' } },
            tree: { root: { background: '#ffffff', color: '#212529', borderRadius: '4px', padding: '1.25rem' }, loading: { iconSize: '2rem' }, node: { dragoverColor: '#212529', dragoverBackground: '#e9ecef' } },
            orderlist: {
                header: { background: '#efefef', color: '#212529', fontWeight: '600', borderRadius: '4px' },
                list: { background: '#ffffff', color: '#212529', padding: '0.5rem 0' },
                filterContainer: { background: '#ffffff', padding: '1rem 1.25rem' }
            },
            picklist: {
                header: { background: '#efefef', color: '#212529', fontWeight: '600', borderRadius: '4px' },
                list: { background: '#ffffff', color: '#212529', padding: '0.5rem 0' },
                filterContainer: { background: '#ffffff', padding: '1rem 1.25rem' }
            },
            breadcrumb: { root: { background: '#efefef', borderRadius: '4px', padding: '1rem' } },
            dock: { container: { background: 'rgba(255, 255, 255, 0.1)', borderRadius: '0.5rem', padding: '0.5rem 0.5rem' } },
            menubar: {
                root: { background: '#efefef', color: 'rgba(0, 0, 0, 0.9)', borderRadius: '4px', padding: '0.5rem 1rem' },
                item: { color: '#212529', borderRadius: '0', activeColor: '{menubar.item.color}' },
                submenu: { background: '#ffffff', padding: '0.5rem 0', shadow: 'none' }
            },
            panelmenu: { content: { background: '#ffffff', color: '#212529', padding: '0.5rem 0' }, header: { activeColor: '#212529', activeBackground: '#efefef' } },
            steps: { connector: { offset: '50%' } },
            badge: {
                root: { background: '#883cae', color: '#ffffff', fontSize: '0.75rem', fontWeight: '700', size: '1.5rem' },
                large: { fontSize: '1.125rem', size: '2.25rem' },
                xlarge: { fontSize: '1.5rem', size: '3rem' },
                success: { background: '#28a745', color: '#292929' },
                info: { background: '#17a2b8', color: '#2b2b2b' },
                warning: { background: '#ffc107', color: '#212529' },
                danger: { background: '#dc3545', color: '#ffffff' },
                secondary: { background: '#6c757d', color: '#ffffff' }
            },
            chip: { root: { background: '#dee2e6', color: '#212529', borderRadius: '16px' }, label: { lineHeight: '1.5' }, image: { size: '2rem' }, removeIcon: { borderRadius: '4px', focusRing: { offset: '0' } } },
            message: {
                root: { borderRadius: '4px', padding: '0.5rem 0.75rem', borderWidth: '0px' },
                icon: { size: '1rem' },
                text: { fontSize: '1rem' },
                success: { background: '#d4edda', color: '#155724', borderColor: '#c3e6cb' },
                info: { background: '#cce5ff', color: '#004085', borderColor: '#b8daff' },
                warn: { background: '#fff3cd', color: '#856404', borderColor: '#ffeeba' },
                error: { background: '#f8d7da', color: '#721c24', borderColor: '#f5c6cb' }
            },
            messages: {
                root: { borderRadius: '4px', margin: '1rem 0' },
                wrapper: { padding: '1rem 1.25rem' },
                icon: { size: '1.5rem' },
                summary: { fontWeight: '700' },
                closeButton: { background: 'transparent', borderRadius: '50%', size: '2rem' },
                success: { background: '#d4edda', color: '#155724' },
                info: { background: '#cce5ff', color: '#004085' },
                warn: { background: '#fff3cd', color: '#856404' },
                error: { background: '#f8d7da', color: '#721c24' }
            },
            toast: {
                message: { borderRadius: '4px', margin: '0 0 1rem 0', shadow: '0 0.25rem 0.75rem rgba(0, 0, 0, 0.1)' },
                success: { background: '#d4edda', color: '#155724' },
                info: { background: '#cce5ff', color: '#004085' },
                warn: { background: '#fff3cd', color: '#856404' },
                error: { background: '#f8d7da', color: '#721c24' }
            },
            progressbar: { root: { background: '#e9ecef', borderRadius: '4px', height: '1.5rem' }, value: { background: '#883cae' }, label: { color: '#ffffff' } },
            skeleton: { root: { background: '#e9ecef', borderRadius: '4px' }, wave: { background: 'linear-gradient(90deg, rgba(255, 255, 255, 0), rgba(255, 255, 255, 0.4), rgba(255, 255, 255, 0))' } },
            tag: {
                root: { background: '#883cae', color: '#ffffff', borderRadius: '4px', fontSize: '0.75rem', fontWeight: '700', padding: '0.25rem 0.4rem' },
                icon: { size: '0.75rem' },
                success: { background: '#28a745', color: '#ffffff' },
                info: { background: '#17a2b8', color: '#ffffff' },
                warning: { background: '#ffc107', color: '#212529' },
                danger: { background: '#dc3545', color: '#ffffff' }
            },
            avatar: { root: { background: '#dee2e6', borderRadius: '4px' }, large: { width: '3rem', height: '3rem', fontSize: '1.5rem', iconSize: '1.5rem' }, xlarge: { width: '4rem', height: '4rem', fontSize: '2rem', iconSize: '2rem' } },
            carousel: { indicators: { padding: '1rem' } },
            galleria: {
                closeButton: { background: 'transparent', color: '#efefef', borderRadius: '4px', size: '4rem' },
                caption: { background: 'rgba(0, 0, 0, 0.5)', color: '#efefef', padding: '1rem' },
                thumbnailContainer: { background: 'rgba(0, 0, 0, 0.9)', padding: '1rem 0.25rem' },
                indicators: { padding: '1rem', onItemBackground: 'rgba(0, 0, 0, 0.5)' },
                mask: { background: 'rgba(0, 0, 0, 0.9)' }
            },
            timeline: {
                marker: { background: '#883cae', borderRadius: '50%', size: '1rem' },
                connector: { color: '#dee2e6', size: '2px' },
                content: { horizontalPadding: '1rem 0' },
                opposite: { horizontalPadding: '1rem 0', color: '{timeline.root.color}' }
            },
            inplace: { display: { borderRadius: '4px', padding: '0.5rem 0.75rem', hoverBackground: '#e9ecef', hoverColor: '#212529' } },
            terminal: { root: { background: '#ffffff', color: '#212529', padding: '1.25rem' } },
            metergroup: { meterContainer: { background: '#e9ecef', borderRadius: '4px', size: '0.5rem' }, meter: { background: '#883cae' }, root: { gap: '1rem' } },
            organizationchart: {
                node: { background: '#ffffff', color: '#212529', padding: '1.25rem', selectedBackground: '#883cae', selectedColor: '#ffffff' },
                connector: { color: '#dee2e6' },
                toggler: { background: 'inherit', color: 'inherit', borderRadius: '50%' }
            },
            scrolltop: { root: { background: 'rgba(0, 0, 0, 0.7)', shadow: 'none' }, icon: { color: '#efefef', size: '1.5rem' } },
            speeddial: { mask: { background: 'rgba(0, 0, 0, 0.4)', borderRadius: '4px' } },
            stepper: {
                nav: { padding: '0' },
                header: { padding: '0.5rem' },
                action: { background: 'transparent', borderRadius: '4px' },
                number: { activeBackground: '#883cae', activeColor: '#ffffff' },
                title: { activeColor: '#212529' },
                separator: { color: '#dee2e6', size: '2px', horizontalMargin: '1rem', completedColor: '#883cae', verticalMargin: 'calc(1.75rem + 2px)' },
                panels: { background: '#ffffff', color: '#212529', padding: '1.25rem' },
                content: { background: '#ffffff', color: '#212529' }
            },
            floatlabel: { label: { color: '#6c757d', offsetX: '0.75rem', transitionDuration: '0.15s', invalidColor: '#dc3545', activeColor: '{floatlabel.label.color}', activeFontSize: '12px' } },
            iconfield: { root: { iconOffset: '0.75rem', inputPadding: '2.5rem' } },
            colorpicker: { panel: { background: '#212529' }, handle: { borderColor: '#ffffff' }, alpha: { color: '#fff' } },
            fileupload: { buttonbar: { background: '#efefef', color: '#212529', padding: '1rem 1.25rem', gap: '0.5rem' }, content: { background: '#ffffff', color: '#212529', padding: '2rem 1rem' } },
            inputmask: { root: { focusShadow: '0 0 0 0.2rem rgba(136, 60, 174, 0.5)', invalidBorderColor: '#dc3545', invalidFocusShadow: '0 0 0 0.2rem rgba(136, 60, 174, 0.5)', placeholderColor: '#6c757d' } },
            inputtextarea: { root: { focusShadow: '0 0 0 0.2rem rgba(136, 60, 174, 0.5)', invalidBorderColor: '#dc3545', invalidFocusShadow: '0 0 0 0.2rem rgba(136, 60, 174, 0.5)' } },
            inputnumber: { input: { focusShadow: '0 0 0 0.2rem rgba(136, 60, 174, 0.5)', invalidBorderColor: '#dc3545', invalidFocusShadow: '0 0 0 0.2rem rgba(136, 60, 174, 0.5)', placeholderColor: '#6c757d' } },
            inputgroup: { addon: { minWidth: '2.357rem', paddingX: '0.75rem', paddingY: '0.5rem' } },
            multistatecheckbox: { root: { invalidBorderColor: '#dc3545' } },
            tristatecheckbox: { root: { invalidBorderColor: '#dc3545' } },
            mobilenav: { mask: { unstyledBackground: 'rgba(0, 0, 0, 0.4)' } },
            tabmenu: { item: { hoverColor: 'rgb(108, 117, 125)', hoverBackground: 'rgb(255, 255, 255)', focusColor: 'rgb(108, 117, 125)', focusBackground: 'rgb(255, 255, 255)' } },
            accordion: { header: { focusShadow: 'inset 0 0 0 2px {accordion.header.color}' } }
        },
        semantic: {
            colorSchemeValue: 'light',
            typography: { fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol"', fontSize: '1rem', componentFontSize: '1rem' },
            spacing: { inline: '0.5rem', content: '1.25rem' },
            disabledOpacity: '0.65',
            primary: {
                50: '#f8f6fc',
                100: '#dcd2f0',
                200: '#c1aee4',
                300: '#a68ad9',
                400: '#8a66cd',
                500: '#6f42c1',
                600: '#5e38a4',
                700: '#4e2e87',
                800: '#3d246a',
                900: '#2c1a4d',
                950: '#2c1a4d',
                color: '#883cae',
                contrastColor: '#ffffff',
                hoverColor: '#7a38a7',
                activeColor: '#68329e'
            },
            buttonPalette: { primary: '#ffffff', primaryActive: '#ffffff', primaryQuiet: '#883cae' },
            text: { color: '#212529', mutedColor: '#6c757d' },
            surface: {
                0: '#ffffff',
                50: '#f9fafb',
                100: '#f8f9fa',
                200: '#e9ecef',
                300: '#dee2e6',
                400: '#ced4da',
                500: '#adb5bd',
                600: '#6c757d',
                700: '#495057',
                800: '#343a40',
                900: '#212529',
                950: '#212529',
                ground: '#efefef',
                section: '#ffffff',
                card: '#ffffff',
                overlay: '#ffffff',
                border: '#dee2e6'
            },
            overlay: { background: '#ffffff', color: '#212529', borderColor: '#dee2e6' },
            selectionSurface: { subtle: '#efefef', filled: '#e9ecef', hover: '#e9ecef', active: '#dee2e6', selectedText: '#ffffff', selectedBackground: '#883cae' },
            focusRing: { width: '0.2rem', color: 'rgba(136, 60, 174, 0.5)', shadow: '0 0 0 0.2rem rgba(136, 60, 174, 0.5)' },
            formField: {
                paddingX: '0.75rem',
                paddingY: '0.5rem',
                borderWidth: '1px',
                borderStyle: 'solid',
                borderColor: '#ced4da',
                color: '#495057',
                background: '#ffffff',
                borderRadius: '4px',
                hoverBorderColor: '#ced4da',
                focusBorderColor: '#883cae',
                filledBackground: '#efefef'
            }
        },
        primitive: { borderRadius: { sm: '4px', md: '4px', lg: '4px', xl: '4px' } },
        extend: {
            legacyFlex: {
                gray: { 100: '#f8f9fa', 200: '#e9ecef', 300: '#dee2e6', 400: '#ced4da', 500: '#adb5bd', 600: '#6c757d', 700: '#495057', 800: '#343a40', 900: '#212529' },
                blue: { 50: '#f3f8ff', 100: '#c5dcff', 200: '#97c1fe', 300: '#69a5fe', 400: '#3b8afd', 500: '#0d6efd', 600: '#0b5ed7', 700: '#094db1', 800: '#073d8b', 900: '#052c65' },
                green: { 50: '#f4f9f6', 100: '#c8e2d6', 200: '#9ccbb5', 300: '#70b595', 400: '#459e74', 500: '#198754', 600: '#157347', 700: '#125f3b', 800: '#0e4a2e', 900: '#0a3622' },
                yellow: { 50: '#fffcf3', 100: '#fff0c3', 200: '#ffe494', 300: '#ffd965', 400: '#ffcd36', 500: '#ffc107', 600: '#d9a406', 700: '#b38705', 800: '#8c6a04', 900: '#664d03' },
                cyan: { 50: '#f3fcfe', 100: '#c5f2fb', 200: '#97e8f9', 300: '#69def6', 400: '#3bd4f3', 500: '#0dcaf0', 600: '#0baccc', 700: '#098da8', 800: '#076f84', 900: '#055160' },
                pink: { 50: '#fdf5f9', 100: '#f5cee1', 200: '#eda7ca', 300: '#e681b3', 400: '#de5a9b', 500: '#d63384', 600: '#b62b70', 700: '#96245c', 800: '#761c49', 900: '#561435' },
                indigo: { 50: '#f7f3fe', 100: '#dac6fc', 200: '#bd98f9', 300: '#a06bf7', 400: '#833df4', 500: '#6610f2', 600: '#570ece', 700: '#470ba9', 800: '#380985', 900: '#290661' },
                teal: { 50: '#f4fcfa', 100: '#c9f2e6', 200: '#9fe8d2', 300: '#75debf', 400: '#4ad3ab', 500: '#20c997', 600: '#1bab80', 700: '#168d6a', 800: '#126f53', 900: '#0d503c' },
                orange: { 50: '#fff9f3', 100: '#ffe0c7', 200: '#fec89a', 300: '#feaf6d', 400: '#fd9741', 500: '#fd7e14', 600: '#d76b11', 700: '#b1580e', 800: '#8b450b', 900: '#653208' },
                bluegray: { 50: '#f8f9fb', 100: '#e0e4ea', 200: '#c7ced9', 300: '#aeb9c8', 400: '#95a3b8', 500: '#7c8ea7', 600: '#69798e', 700: '#576375', 800: '#444e5c', 900: '#323943' },
                purple: { 50: '#f8f6fc', 100: '#dcd2f0', 200: '#c1aee4', 300: '#a68ad9', 400: '#8a66cd', 500: '#6f42c1', 600: '#5e38a4', 700: '#4e2e87', 800: '#3d246a', 900: '#2c1a4d' },
                red: { 50: '#fdf5f6', 100: '#f7cfd2', 200: '#f0a8af', 300: '#e9828c', 400: '#e35b68', 500: '#dc3545', 600: '#bb2d3b', 700: '#9a2530', 800: '#791d26', 900: '#58151c' },
                surfaceHover: '#e9ecef'
            }
        }
    }
};

export default legacyPresetOverrides;
