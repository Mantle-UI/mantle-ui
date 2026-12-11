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
                    borderColor: '#7254f3',
                    color: '{primary.contrastColor}',
                    hoverBackground: '{primary.hoverColor}',
                    hoverColor: '#ffffff',
                    activeBackground: '{primary.activeColor}',
                    activeColor: '#ffffff',
                    fontWeight: '700',
                    gap: '0px',
                    iconOnlyWidth: '3rem',
                    iconOnlyPadding: '0.75rem 0',
                    focusShadow: '0 0 0 1px #c7bbfa',
                    focusOutline: '0 none'
                },
                small: { fontSize: '0.875rem', paddingX: '1.09375rem', paddingY: '0.65625rem' },
                large: { fontSize: '1.25rem', paddingX: '1.5625rem', paddingY: '0.9375rem' },
                outlined: { background: 'transparent' },
                quiet: { color: '#7254f3', hoverBackground: 'rgba(114, 84, 243, 0.04)', hoverBorderColor: 'transparent' },
                text: { background: 'transparent', borderColor: 'transparent' },
                secondary: { quietHoverBackground: 'rgba(161, 195, 13, 0.04)', background: '#a1c30d', color: '#ffffff', hoverBackground: '#91b00c', hoverColor: '#ffffff', activeBackground: '#819c0a', activeColor: '#ffffff', quietColor: '#a1c30d' },
                success: { quietHoverBackground: 'rgba(41, 199, 111, 0.04)', background: '#29c76f', color: '#ffffff', hoverBackground: '#25b364', hoverColor: '#ffffff', activeBackground: '#219f59', activeColor: '#ffffff', quietColor: '#29c76f' },
                info: { quietHoverBackground: 'rgba(84, 134, 243, 0.04)', background: '#5486f3', color: '#ffffff', hoverBackground: '#3570f1', hoverColor: '#ffffff', activeBackground: '#175bef', activeColor: '#ffffff', quietColor: '#5486f3' },
                warning: { quietHoverBackground: 'rgba(255, 159, 66, 0.04)', background: '#ff9f42', color: '#ffffff', hoverBackground: '#ff8f22', hoverColor: '#ffffff', activeBackground: '#ff7e02', activeColor: '#ffffff', quietColor: '#ff9f42' },
                danger: { quietHoverBackground: 'rgba(234, 84, 85, 0.04)', background: '#ea5455', color: '#ffffff', hoverBackground: '#e73839', hoverColor: '#ffffff', activeBackground: '#e31c1d', activeColor: '#ffffff', quietColor: '#ea5455' },
                help: { quietHoverBackground: 'rgba(62, 201, 214, 0.04)', background: '#3ec9d6', color: '#ffffff', hoverBackground: '#2cbfcd', hoverColor: '#ffffff', activeBackground: '#27aab6', activeColor: '#ffffff', quietColor: '#3ec9d6' },
                contrast: { background: '#212529', color: '#ffffff', hoverBackground: '#343a40', hoverColor: '#ffffff', activeBackground: '#043d75', activeColor: '#ffffff', quietColor: '#212529', quietHoverBackground: 'rgba(33, 37, 41, 0.04)' },
                link: {
                    color: '#5935f1',
                    background: 'transparent',
                    borderColor: 'transparent',
                    hoverColor: '#5935f1',
                    hoverBackground: 'transparent',
                    hoverBorderColor: 'transparent',
                    activeColor: '#5935f1',
                    activeBackground: 'transparent',
                    activeBorderColor: 'transparent'
                }
            },
            selectButton: {
                button: { invalidBorderColor: '#ff6767', selectedBackground: '#7254f3', selectedBorderColor: '#7254f3', selectedColor: '#ffffff', selectedHoverBackground: '#6545f2', selectedHoverBorderColor: '#6545f2' },
                label: { selectedHoverColor: '#ffffff' }
            },
            toggleButton: {
                root: { invalidBorderColor: '#ff6767', selectedBackground: '#7254f3', selectedBorderColor: '#7254f3', selectedColor: '#ffffff', selectedHoverBackground: '#6545f2', selectedHoverBorderColor: '#6545f2', selectedHoverColor: '#ffffff' },
                icon: { selectedHoverColor: '#ffffff' }
            },
            inputtext: {
                root: {
                    background: '#ffffff',
                    borderRadius: '6px',
                    color: '#043d75',
                    hoverBorderColor: '#7254f3',
                    focusBorderColor: '#7254f3',
                    focusShadow: '0 0 0 1px #c7bbfa',
                    filledBackground: '#f6f9fc',
                    invalidBorderColor: '#ff6767',
                    invalidFocusShadow: '0 0 0 1px #c7bbfa',
                    filledFocusBackground: '#ffffff'
                },
                small: { paddingX: '0.65625rem', paddingY: '0.65625rem', fontSize: '0.875rem' },
                large: { paddingX: '0.9375rem', paddingY: '0.9375rem', fontSize: '1.25rem' }
            },
            dropdown: {
                root: {
                    background: '#ffffff',
                    borderRadius: '6px',
                    hoverBorderColor: '#7254f3',
                    focusBorderColor: '#7254f3',
                    filledBackground: '#f6f9fc',
                    focusShadow: '0 0 0 1px #c7bbfa',
                    invalidBorderColor: '#ff6767',
                    invalidFocusShadow: '0 0 0 1px #c7bbfa'
                },
                label: { placeholderColor: '#708da9' },
                trigger: { color: '#708da9', width: '3rem' },
                panel: { borderRadius: '6px', shadow: '0 2px 12px 0 rgba(0, 0, 0, 0.1)', listPadding: '0.75rem 0' },
                header: { padding: '0.75rem 1.25rem' },
                option: { color: '#043d75', padding: '0.75rem 1.25rem', focusBackground: '#f6f9fc', selectedBackground: '#e2dcfc', selectedFocusBackground: '#cbc0fa' },
                optionGroup: { padding: '0.75rem 1.25rem', color: '#708da9', background: '#eff3f8', fontWeight: '700' }
            },
            autocomplete: {
                panel: { background: '#ffffff', borderRadius: '6px', color: '#043d75', shadow: '0 2px 12px 0 rgba(0, 0, 0, 0.1)' },
                option: { color: '#043d75', background: 'transparent', borderRadius: '0', groupColor: '#708da9', groupBackground: '#eff3f8', selectedBackground: '#e2dcfc', selectedColor: '#7254f3' },
                multipleContainer: {
                    gap: '0.5rem',
                    hoverBorderColor: '#7254f3',
                    focusBorderColor: '#7254f3',
                    focusShadow: '0 0 0 1px #c7bbfa',
                    invalidBorderColor: '#ff6767',
                    invalidFocusShadow: '0 0 0 1px #c7bbfa',
                    joinedInvalidFocusShadow: '{autocomplete.multipleContainer.invalidFocusShadow}'
                },
                multipleInput: { color: '#043d75' },
                token: { background: '#e2dcfc', borderRadius: '6px', color: '#7254f3' },
                input: {
                    focusShadow: '0 0 0 1px #c7bbfa',
                    invalidBorderColor: '#ff6767',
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
                    color: '#043d75',
                    height: '22px',
                    width: '22px',
                    borderRadius: '6px',
                    checkedBackground: '#7254f3',
                    checkedBorderColor: '#7254f3',
                    checkedHoverBackground: '#5935f1',
                    checkedHoverBorderColor: '#5935f1',
                    focusBorderColor: '#7254f3',
                    invalidBorderColor: '#ff6767',
                    invalidHoverBorderColor: 'color-mix(in srgb, {checkbox.root.invalidBorderColor} 92%, black)',
                    invalidCheckedHoverBackground: '{checkbox.root.invalidHoverBorderColor}',
                    invalidCheckedColor: '#18181b'
                }
            },
            radiobutton: {
                root: {
                    background: '#ffffff',
                    color: '#043d75',
                    borderRadius: '50%',
                    height: '22px',
                    width: '22px',
                    checkedBackground: '#7254f3',
                    checkedBorderColor: '#7254f3',
                    checkedHoverBackground: '#5935f1',
                    checkedHoverBorderColor: '#5935f1',
                    focusBorderColor: '#7254f3',
                    invalidBorderColor: '#ff6767'
                },
                icon: { size: '12px' }
            },
            inputswitch: {
                root: {
                    height: '1.75rem',
                    width: '3rem',
                    background: '#d3dbe3',
                    borderRadius: '30px',
                    handleBackground: '#ffffff',
                    checkedBackground: '#7254f3',
                    checkedHandleBackground: '#ffffff',
                    checkedHoverBackground: '#6545f2',
                    invalidBorderColor: '#ff6767'
                },
                handle: { size: '1.25rem', offset: '0.25rem', borderRadius: '50%', transitionDuration: '0.2s' }
            },
            dialog: {
                root: { borderRadius: '6px', shadow: '0 1px 3px rgba(0, 0, 0, 0.3)', borderWidth: '0', borderStyle: 'none', borderColor: 'currentColor', background: '#ffffff', color: '#043d75' },
                header: { background: '#ffffff', color: '#708da9', padding: '1.5rem' },
                content: { background: '#ffffff', color: '#043d75', padding: '0 1.5rem 2rem 1.5rem' },
                footer: { background: '#ffffff', color: '#043d75', padding: '0 1.5rem 1.5rem 1.5rem' },
                title: { fontSize: '1.25rem', fontWeight: '700' },
                closeButton: { background: 'transparent', color: '#708da9', borderRadius: '50%', size: '2rem', hoverBackground: '#f6f9fc', hoverColor: '#043d75' },
                mask: { background: 'rgba(0, 0, 0, 0.4)' }
            },
            sidebar: { root: { background: '#ffffff', shadow: '0 1px 3px rgba(0, 0, 0, 0.3)', color: '#043d75', borderRadius: '0' }, header: { padding: '1.25rem' }, content: { padding: '0 1.25rem 1.25rem' } },
            overlaypanel: {
                root: { background: '#ffffff', borderRadius: '6px', shadow: '0 1px 3px rgba(0, 0, 0, 0.3)', color: '#043d75' },
                content: { padding: '1.25rem' },
                closeButton: { background: '#7254f3', borderRadius: '50%', color: '#ffffff', size: '2rem', hoverBackground: '#6545f2', hoverColor: '#ffffff' },
                arrow: { color: '#ffffff' }
            },
            menu: {
                root: { background: '#eff3f8', borderRadius: '6px', color: '#043d75', padding: '0.25rem 0' },
                item: { color: '#043d75', borderRadius: '0', activeColor: 'rgb(4, 61, 117)', activeBackground: 'rgb(246, 249, 252)' },
                separator: { margin: '0.25rem 0' },
                submenuHeader: { background: '#eff3f8', color: '#708da9', padding: '0.75rem 1.25rem', fontWeight: '700' },
                icon: { activeColor: 'rgb(112, 141, 169)' }
            },
            tieredmenu: {
                root: { background: '#eff3f8', borderRadius: '6px', color: '#043d75', padding: '0.25rem 0', width: '12.5rem' },
                item: { color: '#043d75', borderRadius: '0' },
                submenu: { background: '#eff3f8', shadow: '0 2px 12px 0 rgba(0, 0, 0, 0.1)', padding: '0.25rem 0' },
                submenuIcon: { size: '0.875rem' },
                separator: { margin: '0.25rem 0' }
            },
            contextmenu: {
                root: { background: '#eff3f8', borderRadius: '6px', shadow: '0 2px 12px 0 rgba(0, 0, 0, 0.1)', color: '#043d75', padding: '0.25rem 0' },
                item: { color: '#043d75', borderRadius: '0', stockActiveColor: '{primary.color}', activeColor: 'initial', expandedColor: '{contextmenu.item.color}' },
                submenu: { background: '#eff3f8', borderRadius: '6px', shadow: '0 2px 12px 0 rgba(0, 0, 0, 0.1)', padding: '0.25rem 0' },
                submenuIcon: { size: '0.875rem' },
                separator: { margin: '0.25rem 0' }
            },
            megamenu: {
                root: { background: '#eff3f8', borderRadius: '6px', color: '#043d75', padding: '0.5rem' },
                item: {
                    color: '#043d75',
                    borderRadius: '0',
                    rootPressedColor: 'rgb(4, 61, 117)',
                    rootPressedBackground: 'rgb(246, 249, 252)',
                    activeColor: 'rgb(4, 61, 117)',
                    activeBackground: 'rgb(203, 192, 250)',
                    leafPressedColor: 'rgb(4, 61, 117)',
                    leafPressedBackground: 'rgb(246, 249, 252)'
                },
                button: { color: '#708da9', borderRadius: '50%', size: '2rem' },
                panel: { background: '#eff3f8', color: '#043d75', shadow: '0 2px 12px 0 rgba(0, 0, 0, 0.1)' }
            },
            listbox: {
                root: { background: '#ffffff', borderRadius: '6px', color: '#043d75', invalidBorderColor: '#ff6767' },
                option: { hoverBackground: '#f6f9fc', hoverColor: '#043d75' },
                list: { padding: '0.75rem 0' },
                header: { background: '#eff3f8', color: '#708da9', padding: '0.75rem 1.25rem' },
                emptyMessage: { color: '#043d75' }
            },
            multiselect: {
                panel: { background: '#ffffff', borderRadius: '6px', shadow: '0 2px 12px 0 rgba(0, 0, 0, 0.1)', color: '#043d75' },
                root: { background: '#ffffff', borderRadius: '6px', filledBackground: '#f6f9fc', invalidBorderColor: '#ff6767', focusShadow: '0 0 0 1px #c7bbfa', focusRing: { width: '0px', offset: '0px' } },
                label: { placeholderColor: '#708da9' },
                trigger: { color: '#708da9', width: '3rem' },
                list: { padding: '0.75rem 0' },
                header: { background: '#eff3f8', color: '#708da9', padding: '0.75rem 1.25rem' },
                emptyMessage: { color: '#043d75' }
            },
            calendar: {
                panel: { background: 'linear-gradient(90deg, #7254f3 0%, #9554f3 100%)', borderRadius: '6px', color: '#ffffff', padding: '0.5rem' },
                header: { background: 'linear-gradient(90deg, #7254f3 0%, #9554f3 100%)', color: '#ffffff', padding: '0.5rem', fontWeight: '700' },
                navigationButton: {
                    color: '#ffffff',
                    size: '2rem',
                    borderRadius: '50%',
                    hoverColor: '#ffffff',
                    hoverBackground: 'rgba(255, 255, 255, 0.2)',
                    overlayActiveColor: '{calendar.navigationButton.hoverColor}',
                    overlayActiveBackground: '{calendar.navigationButton.hoverBackground}'
                },
                grid: { headerPadding: '0.5rem', cellPadding: '0.5rem', compactHeaderPadding: '0', compactCellPadding: '0' },
                day: {
                    size: '2.5rem',
                    borderRadius: '50%',
                    selectedBackground: 'rgba(255, 255, 255, 0.3)',
                    selectedColor: '#ffffff',
                    hoverBackground: 'rgba(255, 255, 255, 0.2)',
                    hoverColor: '{calendar.day.color}',
                    todayHoverColor: '#ffffff',
                    todayBackground: 'rgba(255, 255, 255, 0.1)',
                    todayColor: '#ffffff',
                    color: '#ffffff',
                    otherMonthColor: '#ffffff'
                },
                timePicker: { padding: '0.5rem', color: '#ffffff' },
                buttonbar: { padding: '1rem 0', button: { color: '#ffffff', hoverColor: '#ffffff', hoverBackground: 'rgba(255, 255, 255, 0.2)' } },
                input: {
                    focusShadow: '0 0 0 1px #c7bbfa',
                    focusBorderColor: '#7254f3',
                    invalidBorderColor: '#ff6767',
                    invalidOpenFocusShadow: '0 0 0 1px #c7bbfa',
                    invalidOpenFocusBorderColor: '#7254f3',
                    joinedFrameWidth: '0px',
                    joinedFrameFocusShadow: 'none',
                    joinedFrameInvalidFocusShadow: 'none',
                    joinedBorderWidth: '1px',
                    joinedFocusShadow: '{calendar.input.focusShadow}',
                    joinedOpenFocusShadow: '{calendar.input.openFocusShadow}',
                    joinedInvalidOpenFocusShadow: '{calendar.input.openFocusShadow}',
                    joinedInvalidFocusBorderColor: '#7254f3',
                    joinedInvalidFocusShadow: '{calendar.input.invalidOpenFocusShadow}'
                },
                dropdown: { joinedBorderWidth: '1px' },
                month: { color: '#ffffff' },
                year: { color: '#ffffff' }
            },
            card: {
                root: { background: '#ffffff', color: '#043d75', borderRadius: '6px', shadow: '0 2px 1px -1px rgba(0, 0, 0, 0.2), 0 1px 1px 0 rgba(0, 0, 0, 0.14), 0 1px 3px 0 rgba(0, 0, 0, 0.12)', borderWidth: '0px' },
                body: { padding: '1.25rem' },
                title: { fontSize: '1.5rem', fontWeight: '700', marginBottom: '0.5rem' },
                subtitle: { fontSize: '1em', fontWeight: '400', marginBottom: '0.5rem' },
                content: { paddingY: '1.25rem' },
                footer: { paddingTop: '1.25rem' }
            },
            paginator: { root: { background: '#ffffff', color: '#708da9', borderRadius: '6px' }, current: { color: '#708da9' }, pageButton: { selectedHoverColor: 'rgb(100, 74, 214)', selectedHoverBackground: 'rgb(226, 220, 252)' } },
            datatable: {
                columnHeader: { background: '#eff3f8', color: '#708da9', fontWeight: '700' },
                cell: { borderWidth: '0 0 1px 0', selectedBackground: '#e2dcfc', selectedColor: '#7254f3' },
                header: { background: '#eff3f8', color: '#708da9', fontWeight: '700' },
                footer: { background: '#eff3f8', color: '#708da9', fontWeight: '700' },
                row: { background: '#ffffff', color: '#043d75', selectedBackground: '#e2dcfc', selectedColor: '#7254f3' },
                sortIcon: { selectedColor: '#7254f3' },
                loading: { iconSize: '2rem' },
                columnResize: { color: '#7254f3' },
                filterPanel: { background: '#ffffff', color: '#043d75', borderRadius: '6px', shadow: '0 2px 12px 0 rgba(0, 0, 0, 0.1)' },
                dragSelection: { background: 'rgba(114, 84, 243, 0.16)' }
            },
            chips: {
                multipleContainer: { focusBorderColor: '#7254f3', focusShadow: '0 0 0 1px #c7bbfa', invalidBorderColor: '#ff6767', invalidFocusShadow: '0 0 0 1px #c7bbfa', minHeight: 'calc(38rem / 14 + 2px)' },
                input: { color: '#043d75' },
                token: { background: '#dfe7ef', borderRadius: '16px', color: '#043d75' }
            },
            inputotp: { root: { gap: '0.5rem' }, input: { focusShadow: '0 0 0 1px #c7bbfa', invalidBorderColor: '#ff6767', invalidFocusShadow: '0 0 0 1px #c7bbfa' } },
            password: {
                panel: { background: '#ffffff', borderRadius: '6px', shadow: '0 2px 12px 0 rgba(0, 0, 0, 0.1)', color: '#043d75', padding: '1.25rem' },
                meter: { background: '#dfe7ef', marginBottom: '0.5rem' },
                input: { focusShadow: '0 0 0 1px #c7bbfa', invalidBorderColor: '#ff6767', invalidFocusShadow: '0 0 0 1px #c7bbfa' },
                info: { color: 'currentColor', weakColor: 'currentColor', mediumColor: 'currentColor' }
            },
            mention: {
                panel: { background: '#ffffff', borderRadius: '6px', shadow: '0 2px 12px 0 rgba(0, 0, 0, 0.1)', color: '#043d75' },
                option: { background: 'transparent', borderRadius: '0', color: '#043d75', selectedBackground: '#e2dcfc', selectedColor: '#7254f3' },
                input: { focusShadow: '0 0 0 1px #c7bbfa', invalidFocusShadow: '0 0 0 1px #c7bbfa' },
                root: { invalidBorderColor: '#ff6767' }
            },
            treeselect: {
                root: { background: '#ffffff', borderRadius: '6px', filledBackground: '#f6f9fc', filledFocusBackground: '#ffffff', invalidBorderColor: '#ff6767', focusShadow: '0 0 0 1px #c7bbfa', focusRing: { width: '0px', offset: '0px' } },
                label: { placeholderColor: '#708da9', clearance: '1rem' },
                trigger: { color: '#708da9', width: '3rem' },
                panel: { background: '#ffffff', borderRadius: '6px', color: '#043d75', shadow: '0 2px 12px 0 rgba(0, 0, 0, 0.1)' },
                header: { background: '#eff3f8', color: '#708da9', padding: '0.75rem 1.25rem' },
                node: { selectedHoverBackground: '#e2dcfc', selectedFocusBackground: '#e2dcfc', selectedHoverColor: '#644ad6', selectedFocusColor: '#644ad6', legacyFocusShadow: 'inset 0 0 0 0.15rem #c7bbfa' },
                emptyMessage: { color: '#043d75' }
            },
            cascadeselect: {
                root: { background: '#ffffff', borderRadius: '6px', filledBackground: '#f6f9fc', focusShadow: '0 0 0 1px #c7bbfa', focusRing: { width: '0px', offset: '0px' }, invalidBorderColor: '#ff6767' },
                label: { placeholderColor: '#708da9' },
                trigger: { color: '#708da9', width: '3rem' },
                panel: { borderWidth: '0px' }
            },
            slider: {
                root: { background: '#dfe7ef', borderRadius: '6px', size: '0.286rem' },
                range: { background: '#7254f3' },
                handle: { background: '#ffffff', borderRadius: '50%', width: '1.143rem', height: '1.143rem', hoverBackground: '#7254f3', hoverBorderColor: '#7254f3' }
            },
            rating: { root: { gap: '0.5rem' }, item: { borderRadius: '50%' }, icon: { activeColor: '#7254f3', hoverColor: '#7254f3' } },
            tooltip: { root: { background: '#043d75', borderRadius: '6px', shadow: '0 2px 12px 0 rgba(0, 0, 0, 0.1)', color: '#ffffff' }, text: { padding: '0.75rem 0.75rem' }, arrow: { color: '#043d75' } },
            confirmpopup: {
                root: { background: '#ffffff', borderRadius: '6px', shadow: '0 1px 3px rgba(0, 0, 0, 0.3)', color: '#043d75' },
                content: { padding: '1.25rem' },
                footer: { padding: '0 1.25rem 1.25rem 1.25rem' },
                icon: { size: '1.5rem' },
                arrow: { color: '#ffffff' }
            },
            slidemenu: { root: { background: '#eff3f8', borderRadius: '6px', color: '#043d75', padding: '0.25rem 0' }, backward: { color: '#043d75', padding: '0.75rem 1.25rem' }, item: { activeColor: '{slidemenu.item.color}' } },
            divider: { root: { horizontalMargin: '1.25rem 0', verticalMargin: '0 1.25rem' } },
            fieldset: { root: { background: '#ffffff', borderRadius: '6px', color: '#043d75' } },
            splitter: { root: { background: '#ffffff', borderRadius: '6px', color: '#043d75' } },
            tabview: { nav: { background: '#ffffff' } },
            toolbar: { root: { background: '#eff3f8', borderRadius: '6px', gap: '0.5rem', padding: '1.25rem' } },
            treetable: {
                header: { background: '#eff3f8', color: '#708da9', fontWeight: '700' },
                footer: { background: '#eff3f8', color: '#708da9', fontWeight: '700' },
                columnHeader: { background: '#eff3f8', color: '#708da9', fontWeight: '700' },
                row: { background: '#ffffff', color: '#043d75', selectedBackground: '#e2dcfc', selectedColor: '#7254f3' },
                cell: { borderWidth: '0 0 1px 0' },
                sortIcon: { selectedColor: '#7254f3' },
                loading: { iconSize: '2rem' },
                columnResize: { color: '#7254f3' }
            },
            dataview: {
                header: { background: '#eff3f8', color: '#708da9', fontWeight: '700' },
                footer: { background: '#eff3f8', color: '#708da9', fontWeight: '700' },
                content: { background: '#ffffff', color: '#043d75' },
                loading: { iconSize: '2rem' }
            },
            datascroller: {
                header: { background: '#eff3f8', color: '#708da9', fontWeight: '700' },
                footer: { background: '#eff3f8', color: '#708da9', fontWeight: '700' },
                content: { background: '#ffffff', color: '#043d75' },
                emptyMessage: { color: '{datascroller.content.color}' }
            },
            tree: { root: { background: '#ffffff', color: '#043d75', borderRadius: '6px', padding: '1.25rem' }, loading: { iconSize: '2rem' }, node: { dragoverColor: '#043d75', dragoverBackground: '#f6f9fc' }, emptyMessage: { color: '#043d75' } },
            orderlist: {
                header: { background: '#eff3f8', color: '#708da9', fontWeight: '700', borderRadius: '6px' },
                list: { background: '#ffffff', color: '#043d75', padding: '0.75rem 0' },
                filterContainer: { background: '#ffffff', padding: '1.25rem' }
            },
            picklist: {
                header: { background: '#eff3f8', color: '#708da9', fontWeight: '700', borderRadius: '6px' },
                list: { background: '#ffffff', color: '#043d75', padding: '0.75rem 0' },
                filterContainer: { background: '#ffffff', padding: '1.25rem' }
            },
            breadcrumb: { root: { background: '#eff3f8', borderRadius: '6px', padding: '1rem' }, item: { activeColor: '#043d75' } },
            dock: { container: { background: 'rgba(255, 255, 255, 0.1)', borderRadius: '0.5rem', padding: '0.5rem 0.5rem' } },
            menubar: {
                root: { background: '#eff3f8', color: '#043d75', borderRadius: '6px', padding: '0.5rem' },
                item: { color: '#043d75', borderRadius: '0' },
                submenu: { background: '#eff3f8', padding: '0.25rem 0', shadow: '0 2px 12px 0 rgba(0, 0, 0, 0.1)' }
            },
            panelmenu: { content: { background: '#ffffff', color: '#043d75', padding: '0.25rem 0' }, item: { activeColor: '#043d75' } },
            steps: { connector: { offset: '50%' } },
            badge: {
                root: { background: '#7254f3', color: '#ffffff', fontSize: '0.75rem', fontWeight: '700', size: '1.5rem' },
                large: { fontSize: '1.125rem', size: '2.25rem' },
                xlarge: { fontSize: '1.5rem', size: '3rem' },
                success: { background: '#29c76f', color: '#404040' },
                info: { background: '#5486f3', color: '#212121' },
                warning: { background: '#ff9f42', color: '#474747' },
                danger: { background: '#ea5455', color: '#1f1f1f' },
                secondary: { background: '#a1c30d', color: '#474747' }
            },
            chip: { root: { background: '#dfe7ef', color: '#043d75', borderRadius: '16px' }, label: { lineHeight: '1.5' }, image: { size: '2.25rem' }, removeIcon: { borderRadius: '6px', focusRing: { offset: '0' } } },
            message: {
                root: { borderRadius: '6px', padding: '0.75rem 0.75rem', borderWidth: '0px' },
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
                message: { borderRadius: '6px', margin: '0 0 1rem 0', shadow: '0 2px 12px 0 rgba(0, 0, 0, 0.1)' },
                success: { background: '#e4f8f0', color: '#1ea97c', closeButton: { hoverBackground: 'rgba(255, 255, 255, 0.5)', activeBackground: 'rgba(255, 255, 255, 0.5)' } },
                info: { background: '#e9e9ff', color: '#696cff', closeButton: { activeBackground: 'rgba(255, 255, 255, 0.5)' } },
                warn: { background: '#fff2e2', color: '#cc8925', closeButton: { hoverBackground: 'rgba(255, 255, 255, 0.5)', activeBackground: 'rgba(255, 255, 255, 0.5)' } },
                error: { background: '#ffe7e6', color: '#ff5757', closeButton: { hoverBackground: 'rgba(255, 255, 255, 0.5)', activeBackground: 'rgba(255, 255, 255, 0.5)' } },
                closeButton: { activeBackground: 'initial', hoverBackground: 'initial' }
            },
            progressbar: { root: { background: '#dfe7ef', borderRadius: '6px', height: '1.5rem' }, value: { background: '#7254f3' }, label: { color: '#ffffff' } },
            skeleton: { root: { background: '#dfe7ef', borderRadius: '6px' }, wave: { background: 'linear-gradient(90deg, rgba(255, 255, 255, 0), rgba(255, 255, 255, 0.4), rgba(255, 255, 255, 0))' } },
            tag: {
                root: { background: '#7254f3', color: '#ffffff', borderRadius: '6px', fontSize: '0.75rem', fontWeight: '700', padding: '0.25rem 0.4rem' },
                icon: { size: '0.75rem' },
                success: { background: '#29c76f', color: '#ffffff' },
                info: { background: '#5486f3', color: '#ffffff' },
                warning: { background: '#ff9f42', color: '#ffffff' },
                danger: { background: '#ea5455', color: '#ffffff' }
            },
            avatar: { root: { background: '#dfe7ef', borderRadius: '6px' }, large: { width: '3rem', height: '3rem', fontSize: '1.5rem', iconSize: '1.5rem' }, xlarge: { width: '4rem', height: '4rem', fontSize: '2rem', iconSize: '2rem' } },
            carousel: { indicators: { padding: '1rem' } },
            galleria: {
                closeButton: { background: 'transparent', color: '#eff3f8', borderRadius: '50%', size: '4rem' },
                caption: { background: 'rgba(0, 0, 0, 0.5)', color: '#eff3f8', padding: '1rem' },
                thumbnailContainer: { background: 'rgba(0, 0, 0, 0.9)', padding: '1rem 0.25rem' },
                indicators: { padding: '1rem', onItemBackground: 'rgba(0, 0, 0, 0.5)' },
                mask: { background: 'rgba(0, 0, 0, 0.9)' }
            },
            timeline: {
                marker: { background: '#ffffff', borderRadius: '50%', size: '1rem' },
                connector: { color: '#dfe7ef', size: '2px' },
                content: { horizontalPadding: '1rem 0' },
                opposite: { horizontalPadding: '1rem 0', color: '{timeline.root.color}' }
            },
            inplace: { display: { borderRadius: '6px', padding: '0.75rem 0.75rem', hoverBackground: '#f6f9fc', hoverColor: '#043d75' } },
            terminal: { root: { background: '#ffffff', color: '#043d75', padding: '1.25rem' }, response: { color: '{terminal.root.color}' } },
            metergroup: { meterContainer: { background: '#dfe7ef', borderRadius: '6px', size: '0.5rem' }, meter: { background: '#7254f3' }, root: { gap: '1rem' } },
            organizationchart: {
                node: { background: '#ffffff', color: '#043d75', padding: '1.25rem', selectedBackground: '#e2dcfc', selectedColor: '#7254f3' },
                connector: { color: '#dfe7ef' },
                toggler: { background: 'inherit', color: 'inherit', borderRadius: '50%' }
            },
            scrolltop: { root: { background: 'rgba(0, 0, 0, 0.7)', shadow: '0 2px 12px 0 rgba(0, 0, 0, 0.1)' }, icon: { color: '#eff3f8', size: '1.5rem' } },
            speeddial: { mask: { background: 'rgba(0, 0, 0, 0.4)', borderRadius: '6px' } },
            stepper: {
                nav: { padding: '0' },
                header: { padding: '0.5rem' },
                action: { background: '#ffffff', borderRadius: '6px' },
                number: { activeBackground: '#e2dcfc', activeColor: '#7254f3', color: 'rgb(4, 61, 117)', completedColor: 'rgb(4, 61, 117)' },
                title: { activeColor: '#043d75' },
                separator: { color: '#dfe7ef', size: '2px', horizontalMargin: '1rem', completedColor: '#7254f3', verticalMargin: 'calc(1.75rem + 2px)' },
                panels: { background: '#ffffff', color: '#043d75', padding: '1.25rem' },
                content: { background: '#ffffff', color: '#043d75' }
            },
            floatlabel: { label: { color: '#708da9', offsetX: '0.75rem', transitionDuration: '0.2s', invalidColor: '#ff6767', activeColor: '{floatlabel.label.color}', activeFontSize: '12px' } },
            iconfield: { root: { iconOffset: '0.75rem', inputPadding: '2.5rem' } },
            colorpicker: { panel: { background: '#323232' }, handle: { borderColor: '#ffffff' }, alpha: { color: '#fff' } },
            fileupload: { buttonbar: { background: '#eff3f8', color: '#708da9', padding: '1.25rem', gap: '0.5rem' }, content: { background: '#ffffff', color: '#043d75', padding: '2rem 1rem' } },
            inputmask: { root: { focusShadow: '0 0 0 1px #c7bbfa', invalidBorderColor: '#ff6767', invalidFocusShadow: '0 0 0 1px #c7bbfa', filledFocusBackground: '#ffffff' } },
            inputtextarea: { root: { focusShadow: '0 0 0 1px #c7bbfa', invalidBorderColor: '#ff6767', invalidFocusShadow: '0 0 0 1px #c7bbfa' } },
            inputnumber: { input: { focusShadow: '0 0 0 1px #c7bbfa', invalidBorderColor: '#ff6767', invalidFocusShadow: '0 0 0 1px #c7bbfa', filledFocusBackground: '#ffffff' } },
            inputgroup: { addon: { minWidth: '3rem', paddingX: '0.75rem', paddingY: '0.75rem' } },
            multistatecheckbox: { root: { invalidBorderColor: '#ff6767' } },
            tristatecheckbox: { root: { invalidBorderColor: '#ff6767' } },
            mobilenav: { item: { activeBackground: 'transparent', hoverBackground: 'transparent' }, mask: { unstyledBackground: 'rgba(0, 0, 0, 0.4)' } },
            accordion: { header: { focusShadow: 'inset 0 0 0 2px {accordion.header.color}' } }
        },
        semantic: {
            colorSchemeValue: 'light',
            typography: { fontFamily: 'Lato, Helvetica, sans-serif', fontSize: '1rem', componentFontSize: '1rem' },
            spacing: { inline: '0.5rem', content: '1.25rem' },
            disabledOpacity: '0.6',
            primary: {
                50: '#f8f6fe',
                100: '#ddd6fc',
                200: '#c2b5fa',
                300: '#a895f8',
                400: '#8d74f5',
                500: '#7254f3',
                600: '#6147cf',
                700: '#503baa',
                800: '#3f2e86',
                900: '#2e2261',
                950: '#2e2261',
                color: '#7254f3',
                contrastColor: '#ffffff',
                hoverColor: '#6545f2',
                activeColor: '#5935f1'
            },
            buttonPalette: { primary: '#ffffff', primaryActive: '#ffffff', primaryQuiet: '#7254f3' },
            text: { color: '#043d75', mutedColor: '#708da9' },
            surface: {
                0: '#ffffff',
                50: '#f1f4f6',
                100: '#e2e8ee',
                200: '#c6d1dd',
                300: '#a9bbcb',
                400: '#8da4ba',
                500: '#708da9',
                600: '#5a7187',
                700: '#435565',
                800: '#2d3844',
                900: '#161c22',
                950: '#161c22',
                ground: '#eff3f8',
                section: '#ffffff',
                card: '#ffffff',
                overlay: '#ffffff',
                border: '#dfe7ef'
            },
            overlay: { background: '#ffffff', color: '#043d75', borderColor: '#dfe7ef' },
            selectionSurface: { subtle: '#eff3f8', filled: '#f6f9fc', hover: '#f6f9fc', active: '#dfe7ef', selectedText: '#7254f3', selectedBackground: '#e2dcfc' },
            focusRing: { width: '1px', color: '#c7bbfa', shadow: '0 0 0 1px #c7bbfa' },
            formField: {
                paddingX: '0.75rem',
                paddingY: '0.75rem',
                borderWidth: '1px',
                borderStyle: 'solid',
                borderColor: '#d3dbe3',
                color: '#043d75',
                background: '#ffffff',
                borderRadius: '6px',
                hoverBorderColor: '#7254f3',
                focusBorderColor: '#7254f3',
                filledBackground: '#f6f9fc'
            }
        },
        primitive: { borderRadius: { sm: '6px', md: '6px', lg: '6px', xl: '6px' } },
        extend: {
            legacyFlex: {
                gray: { 50: '#f1f4f6', 100: '#e2e8ee', 200: '#c6d1dd', 300: '#a9bbcb', 400: '#8da4ba', 500: '#708da9', 600: '#5a7187', 700: '#435565', 800: '#2d3844', 900: '#161c22' },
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
                red: { 50: '#fff5f6', 100: '#ffcfd4', 200: '#ffa9b2', 300: '#ff848f', 400: '#ff5e6d', 500: '#ff384b', 600: '#d93040', 700: '#b32735', 800: '#8c1f29', 900: '#66161e' }
            }
        }
    }
};

export default legacyPresetOverrides;
