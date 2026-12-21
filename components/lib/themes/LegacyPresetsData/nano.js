// Generated with scripts/generate-legacy-presets.mjs. Do not edit directly.
const legacyPresetOverrides = {
    colorScheme: 'light',
    tokens: {
        components: {
            button: {
                root: {
                    borderRadius: '1px',
                    fontSize: '1rem',
                    iconGap: '0.5rem',
                    roundedRadius: '2rem',
                    raisedShadow: '0 3px 1px -2px rgba(0, 0, 0, 0.2), 0 2px 2px 0 rgba(0, 0, 0, 0.14), 0 1px 5px 0 rgba(0, 0, 0, 0.12)',
                    paddingX: '0.5rem',
                    paddingY: '0.25rem',
                    background: '{primary.color}',
                    borderWidth: '1px',
                    borderStyle: 'solid',
                    borderColor: '#1174c0',
                    color: '{primary.contrastColor}',
                    hoverBackground: '{primary.hoverColor}',
                    hoverColor: '#ffffff',
                    activeBackground: '{primary.activeColor}',
                    activeColor: '#ffffff',
                    fontWeight: 'normal',
                    gap: '0px',
                    iconOnlyWidth: '2.357rem',
                    iconOnlyPadding: '0.25rem 0',
                    focusShadow: '0 0 0 0.2rem #90c9f5',
                    focusOutline: '0 none'
                },
                small: { fontSize: '0.875rem', paddingX: '0.4375rem', paddingY: '0.21875rem' },
                large: { fontSize: '1.25rem', paddingX: '0.625rem', paddingY: '0.3125rem' },
                outlined: { background: 'transparent' },
                quiet: { color: '#1174c0', hoverBackground: 'rgba(17, 116, 192, 0.04)', hoverBorderColor: 'transparent' },
                text: { background: 'transparent', borderColor: 'transparent' },
                secondary: { quietHoverBackground: 'rgba(105, 112, 119, 0.04)', background: '#697077', color: '#ffffff', hoverBackground: '#5f656b', hoverColor: '#ffffff', activeBackground: '#545a5f', activeColor: '#ffffff', quietColor: '#697077' },
                success: { quietHoverBackground: 'rgba(32, 127, 59, 0.04)', background: '#207f3b', color: '#ffffff', hoverBackground: '#1d7235', hoverColor: '#ffffff', activeBackground: '#1a662f', activeColor: '#ffffff', quietColor: '#207f3b' },
                info: { quietHoverBackground: 'rgba(16, 125, 121, 0.04)', background: '#107d79', color: '#ffffff', hoverBackground: '#0e716d', hoverColor: '#ffffff', activeBackground: '#0d6461', activeColor: '#ffffff', quietColor: '#107d79' },
                warning: { quietHoverBackground: 'rgba(240, 193, 53, 0.04)', background: '#f0c135', color: '#212529', hoverBackground: '#eeb91a', hoverColor: '#212529', activeBackground: '#daa710', activeColor: '#212529', quietColor: '#f0c135' },
                danger: { quietHoverBackground: 'rgba(216, 34, 47, 0.04)', background: '#d8222f', color: '#ffffff', hoverBackground: '#c21f2a', hoverColor: '#ffffff', activeBackground: '#ad1b26', activeColor: '#ffffff', quietColor: '#d8222f' },
                help: { quietHoverBackground: 'rgba(137, 73, 248, 0.04)', background: '#8949f8', color: '#ffffff', hoverBackground: '#752af7', hoverColor: '#ffffff', activeBackground: '#610bf6', activeColor: '#ffffff', quietColor: '#8949f8' },
                link: {
                    color: '#0e5d9a',
                    background: 'transparent',
                    borderColor: 'transparent',
                    hoverColor: '#0e5d9a',
                    hoverBackground: 'transparent',
                    hoverBorderColor: 'transparent',
                    activeColor: '#0e5d9a',
                    activeBackground: 'transparent',
                    activeBorderColor: 'transparent'
                }
            },
            selectButton: {
                button: { invalidBorderColor: '#d8222f', selectedBackground: '#1174c0', selectedBorderColor: '#1174c0', selectedColor: '#ffffff', selectedHoverBackground: '#0f68ad', selectedHoverBorderColor: '#0f68ad' },
                label: { selectedHoverColor: '#ffffff' }
            },
            toggleButton: {
                root: { invalidBorderColor: '#d8222f', selectedBackground: '#1174c0', selectedBorderColor: '#1174c0', selectedColor: '#ffffff', selectedHoverBackground: '#0f68ad', selectedHoverBorderColor: '#0f68ad', selectedHoverColor: '#ffffff' },
                icon: { selectedHoverColor: '#ffffff' }
            },
            inputtext: {
                root: {
                    background: '#ffffff',
                    borderRadius: '1px',
                    color: '#343a3f',
                    hoverBorderColor: '#1174c0',
                    focusBorderColor: '#1174c0',
                    focusShadow: '0 0 0 0.2rem #90c9f5',
                    filledBackground: '#f2f4f8',
                    invalidBorderColor: '#d8222f',
                    invalidFocusShadow: '0 0 0 0.2rem #90c9f5',
                    filledFocusBackground: '#ffffff'
                },
                small: { paddingX: '0.21875rem', paddingY: '0.21875rem', fontSize: '0.875rem' },
                large: { paddingX: '0.3125rem', paddingY: '0.3125rem', fontSize: '1.25rem' }
            },
            dropdown: {
                root: {
                    background: '#ffffff',
                    borderRadius: '1px',
                    hoverBorderColor: '#1174c0',
                    focusBorderColor: '#1174c0',
                    filledBackground: '#f2f4f8',
                    focusShadow: '0 0 0 0.2rem #90c9f5',
                    invalidBorderColor: '#d8222f',
                    invalidFocusShadow: '0 0 0 0.2rem #90c9f5'
                },
                label: { placeholderColor: '#697077', clearPadding: '1.25rem' },
                trigger: { color: '#697077', width: '2.357rem' },
                panel: { color: '#343a3f', borderRadius: '1px', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', listPadding: '0.25rem 0' },
                header: { padding: '0.25rem 0.5rem', borderWidth: '0', filterPadding: '1.25rem', filterIconOffset: '0.25rem' },
                option: { color: '#343a3f', padding: '0.25rem 0.5rem', focusBackground: '#dde1e6', selectedBackground: '#44a1d9', selectedFocusBackground: '#1174c0', selectedFocusColor: '#ffffff' },
                optionGroup: { padding: '0.25rem 0.5rem', color: '#343a3f', background: '#ffffff', fontWeight: '600' }
            },
            autocomplete: {
                panel: { background: '#ffffff', borderRadius: '1px', color: '#343a3f', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)' },
                option: { color: '#343a3f', background: 'transparent', borderRadius: '0', groupColor: '#343a3f', groupBackground: '#ffffff', selectedBackground: '#44a1d9', selectedColor: '#ffffff' },
                multipleContainer: {
                    gap: '0.5rem',
                    hoverBorderColor: '#1174c0',
                    focusBorderColor: '#1174c0',
                    focusShadow: '0 0 0 0.2rem #90c9f5',
                    invalidBorderColor: '#d8222f',
                    invalidFocusShadow: '0 0 0 0.2rem #90c9f5',
                    joinedInvalidFocusShadow: '{autocomplete.multipleContainer.invalidFocusShadow}'
                },
                multipleInput: { color: '#343a3f' },
                token: { background: '#44a1d9', borderRadius: '1px', color: '#ffffff' },
                input: {
                    focusShadow: '0 0 0 0.2rem #90c9f5',
                    invalidBorderColor: '#d8222f',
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
                    color: '#343a3f',
                    height: '14px',
                    width: '14px',
                    borderRadius: '1px',
                    checkedBackground: '#1174c0',
                    checkedBorderColor: '#1174c0',
                    checkedHoverBackground: '#0e5d9a',
                    checkedHoverBorderColor: '#0e5d9a',
                    focusBorderColor: '#1174c0',
                    invalidBorderColor: '#d8222f',
                    invalidHoverBorderColor: 'color-mix(in srgb, {checkbox.root.invalidBorderColor} 92%, black)',
                    invalidCheckedHoverBackground: '{checkbox.root.invalidHoverBorderColor}'
                }
            },
            radiobutton: {
                root: {
                    background: '#ffffff',
                    color: '#343a3f',
                    borderRadius: '50%',
                    height: '14px',
                    width: '14px',
                    checkedBackground: '#1174c0',
                    checkedBorderColor: '#1174c0',
                    checkedHoverBackground: '#0e5d9a',
                    checkedHoverBorderColor: '#0e5d9a',
                    focusBorderColor: '#1174c0',
                    invalidBorderColor: '#d8222f'
                },
                icon: { size: '8px' }
            },
            inputswitch: {
                root: {
                    height: '1.155rem',
                    width: '2rem',
                    background: '#a5acb3',
                    borderRadius: '30px',
                    handleBackground: '#ffffff',
                    checkedBackground: '#1174c0',
                    checkedHandleBackground: '#ffffff',
                    checkedHoverBackground: '#0f68ad',
                    invalidBorderColor: '#d8222f'
                },
                handle: { size: '0.825rem', offset: '0.165rem', borderRadius: '50%', transitionDuration: '0.2s', checkedTravelAdjustment: '-0.02rem' }
            },
            dialog: {
                root: {
                    borderRadius: '1px',
                    shadow: '0px 11px 15px -7px rgba(0, 0, 0, 0.2), 0px 24px 38px 3px rgba(0, 0, 0, 0.14), 0px 9px 46px 8px rgba(0, 0, 0, 0.12)',
                    borderWidth: '0',
                    borderStyle: 'none',
                    borderColor: 'currentColor',
                    background: '#ffffff',
                    color: '#343a3f'
                },
                header: { background: '#ffffff', color: '#343a3f', padding: '0.75rem' },
                content: { background: '#ffffff', color: '#343a3f', padding: '0 0.75rem 1rem 0.75rem' },
                footer: { background: '#ffffff', color: '#343a3f', padding: '0 0.75rem 0.75rem 0.75rem' },
                title: { fontSize: '1.25rem', fontWeight: '600' },
                closeButton: { background: 'transparent', color: '#878d96', borderRadius: '50%', size: '1rem', hoverBackground: 'transparent', hoverColor: '#343a3f' },
                mask: { background: 'rgba(0, 0, 0, 0.4)' }
            },
            sidebar: {
                root: { background: '#ffffff', shadow: '0px 11px 15px -7px rgba(0, 0, 0, 0.2), 0px 24px 38px 3px rgba(0, 0, 0, 0.14), 0px 9px 46px 8px rgba(0, 0, 0, 0.12)', color: '#343a3f', borderRadius: '0' },
                header: { padding: '0.75rem' },
                content: { padding: '0 0.5rem 0.5rem' },
                closeButton: { size: '1rem' }
            },
            overlaypanel: {
                root: { background: '#ffffff', borderRadius: '1px', shadow: '0px 11px 15px -7px rgba(0, 0, 0, 0.2), 0px 24px 38px 3px rgba(0, 0, 0, 0.14), 0px 9px 46px 8px rgba(0, 0, 0, 0.12)', color: '#343a3f' },
                content: { padding: '0.5rem' },
                closeButton: { background: '#1174c0', borderRadius: '50%', color: '#ffffff', size: '1rem', hoverBackground: '#0f68ad', hoverColor: '#ffffff' },
                arrow: { color: '#ffffff' }
            },
            menu: {
                root: { background: '#ffffff', borderRadius: '1px', color: '#343a3f', padding: '0.25rem 0' },
                item: { color: '#343a3f', borderRadius: '0', activeColor: 'rgb(52, 58, 63)', activeBackground: 'rgb(221, 225, 230)' },
                separator: { margin: '0.25rem 0' },
                submenuHeader: { background: '#ffffff', color: '#343a3f', padding: '0.25rem 0.5rem', fontWeight: '600' },
                icon: { activeColor: 'rgb(105, 112, 119)' }
            },
            tieredmenu: {
                root: { background: '#ffffff', borderRadius: '1px', color: '#343a3f', padding: '0.25rem 0', width: '12.5rem' },
                item: { color: '#343a3f', borderRadius: '0', activeColor: '#343a3f' },
                submenu: { background: '#ffffff', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', padding: '0.25rem 0' },
                submenuIcon: { size: '0.875rem' },
                separator: { margin: '0.25rem 0' }
            },
            contextmenu: {
                root: { background: '#ffffff', borderRadius: '1px', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', color: '#343a3f', padding: '0.25rem 0' },
                item: { color: '#343a3f', borderRadius: '0', stockActiveColor: '{primary.color}', activeColor: 'initial', expandedColor: '{contextmenu.item.color}' },
                submenu: { background: '#ffffff', borderRadius: '1px', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', padding: '0.25rem 0' },
                submenuIcon: { size: '0.875rem' },
                separator: { margin: '0.25rem 0' }
            },
            megamenu: {
                root: { background: '#f2f4f8', borderRadius: '1px', color: '#343a3f', padding: '0.5rem' },
                item: {
                    color: '#343a3f',
                    borderRadius: '0',
                    rootPressedColor: 'rgb(52, 58, 63)',
                    rootPressedBackground: 'rgb(221, 225, 230)',
                    activeColor: 'rgb(52, 58, 63)',
                    activeBackground: 'rgb(221, 225, 230)',
                    leafPressedColor: 'rgb(52, 58, 63)',
                    leafPressedBackground: 'rgb(221, 225, 230)'
                },
                button: { color: '#697077', borderRadius: '50%', size: '1rem' },
                panel: { background: '#ffffff', color: '#343a3f', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)' }
            },
            listbox: {
                root: { background: '#ffffff', borderRadius: '1px', color: '#343a3f', invalidBorderColor: '#d8222f' },
                option: { hoverBackground: '#dde1e6', hoverColor: '#343a3f', selectedFocusBackground: '#1174c0' },
                list: { padding: '0.25rem 0' },
                header: { background: '#f2f4f8', color: '#343a3f', padding: '0.25rem 0.5rem' }
            },
            multiselect: {
                panel: { background: '#ffffff', borderRadius: '1px', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', color: '#343a3f' },
                root: { background: '#ffffff', borderRadius: '1px', filledBackground: '#f2f4f8', invalidBorderColor: '#d8222f', focusShadow: '0 0 0 0.2rem #90c9f5', focusRing: { width: '0px', offset: '0px' } },
                label: { placeholderColor: '#697077' },
                trigger: { color: '#697077', width: '2.357rem' },
                list: { padding: '0.25rem 0' },
                header: { background: '#f2f4f8', color: '#343a3f', padding: '0.25rem 0.5rem' },
                option: { selectedFocusBackground: '#1174c0' }
            },
            calendar: {
                panel: { background: '#ffffff', borderRadius: '1px', color: '#343a3f', padding: '0.25rem' },
                header: { background: '#ffffff', color: '#343a3f', padding: '0.5rem', fontWeight: '600' },
                navigationButton: {
                    color: '#878d96',
                    size: '1rem',
                    borderRadius: '50%',
                    hoverColor: '#343a3f',
                    hoverBackground: 'transparent',
                    overlayActiveColor: '{calendar.navigationButton.hoverColor}',
                    overlayActiveBackground: '{calendar.navigationButton.hoverBackground}'
                },
                grid: { headerPadding: '0.5rem', cellPadding: '0.5rem', compactHeaderPadding: '0', compactCellPadding: '0' },
                day: { size: '1.75rem', borderRadius: '50%', selectedBackground: '#44a1d9', selectedColor: '#ffffff', hoverBackground: '#dde1e6', hoverColor: '{calendar.day.color}', todayHoverColor: '#343a3f' },
                timePicker: { padding: '0.5rem' },
                buttonbar: { padding: '0.5rem 0' },
                input: {
                    focusShadow: '0 0 0 0.2rem #90c9f5',
                    focusBorderColor: '#1174c0',
                    invalidBorderColor: '#d8222f',
                    invalidOpenFocusShadow: '0 0 0 0.2rem #90c9f5',
                    invalidOpenFocusBorderColor: '#1174c0',
                    joinedFrameWidth: '0px',
                    joinedFrameFocusShadow: 'none',
                    joinedFrameInvalidFocusShadow: 'none',
                    joinedBorderWidth: '1px',
                    joinedFocusShadow: '{calendar.input.focusShadow}',
                    joinedOpenFocusShadow: '{calendar.input.openFocusShadow}',
                    joinedInvalidOpenFocusShadow: '{calendar.input.openFocusShadow}',
                    joinedInvalidFocusBorderColor: '#1174c0',
                    joinedInvalidFocusShadow: '{calendar.input.invalidOpenFocusShadow}'
                },
                dropdown: { joinedBorderWidth: '1px' }
            },
            card: {
                root: { background: '#ffffff', color: '#343a3f', borderRadius: '1px', shadow: '0 2px 1px -1px rgba(0, 0, 0, 0.2), 0 1px 1px 0 rgba(0, 0, 0, 0.14), 0 1px 3px 0 rgba(0, 0, 0, 0.12)', borderWidth: '0px' },
                body: { padding: '1rem' },
                title: { fontSize: '1.5rem', fontWeight: '700', marginBottom: '0.5rem' },
                subtitle: { fontSize: '1em', fontWeight: '400', marginBottom: '0.5rem' },
                content: { paddingY: '1rem' },
                footer: { paddingTop: '1rem' }
            },
            panel: { root: { color: '#343a3f' } },
            paginator: {
                root: { background: '#ffffff', color: '#697077', borderRadius: '1px' },
                current: { color: '#697077' },
                pageButton: { selectedColor: 'rgb(48, 48, 48)', selectedBackground: 'rgb(68, 161, 217)', selectedHoverColor: 'rgb(48, 48, 48)', selectedHoverBackground: 'rgb(68, 161, 217)' }
            },
            datatable: {
                columnHeader: { background: '#f2f4f8', color: '#343a3f', fontWeight: '600' },
                cell: { borderWidth: '0 0 1px 0', selectedBackground: '#44a1d9', selectedColor: '#ffffff' },
                header: { background: '#f2f4f8', color: '#343a3f', fontWeight: '600' },
                footer: { background: '#f2f4f8', color: '#343a3f', fontWeight: '600' },
                row: { background: '#ffffff', color: '#343a3f', selectedBackground: '#44a1d9', selectedColor: '#ffffff' },
                sortIcon: { selectedColor: '#1174c0' },
                loading: { iconSize: '2rem' },
                columnResize: { color: '#1174c0' },
                filterPanel: { background: '#ffffff', color: '#343a3f', borderRadius: '1px', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)' },
                dragSelection: { background: 'rgba(17, 116, 192, 0.16)' },
                reorderIndicator: { rowColor: '#44a1d9' }
            },
            chips: {
                multipleContainer: { focusBorderColor: '#1174c0', focusShadow: '0 0 0 0.2rem #90c9f5', invalidBorderColor: '#d8222f', invalidFocusShadow: '0 0 0 0.2rem #90c9f5', minHeight: 'calc(26rem / 14 + 2px)' },
                input: { color: '#343a3f' },
                token: { background: '#dee2e6', borderRadius: '16px', color: '#343a3f' }
            },
            inputotp: { root: { gap: '0.5rem' }, input: { focusShadow: '0 0 0 0.2rem #90c9f5', invalidBorderColor: '#d8222f', invalidFocusShadow: '0 0 0 0.2rem #90c9f5' } },
            password: {
                panel: { background: '#ffffff', borderRadius: '1px', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', color: '#343a3f', padding: '0.5rem' },
                meter: { background: '#dee2e6', marginBottom: '0.5rem', weakBackground: '#d8222f' },
                input: { focusShadow: '0 0 0 0.2rem #90c9f5', invalidBorderColor: '#d8222f', invalidFocusShadow: '0 0 0 0.2rem #90c9f5' },
                info: { weakColor: 'currentColor', mediumColor: 'currentColor' }
            },
            mention: {
                panel: { background: '#ffffff', borderRadius: '1px', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', color: '#343a3f' },
                option: { background: 'transparent', borderRadius: '0', color: '#343a3f', selectedBackground: '#44a1d9', selectedColor: '#ffffff' },
                input: { focusShadow: '0 0 0 0.2rem #90c9f5', invalidFocusShadow: '0 0 0 0.2rem #90c9f5' },
                root: { invalidBorderColor: '#d8222f' }
            },
            treeselect: {
                root: { background: '#ffffff', borderRadius: '1px', filledBackground: '#f2f4f8', invalidBorderColor: '#d8222f', focusShadow: '0 0 0 0.2rem #90c9f5', focusRing: { width: '0px', offset: '0px' } },
                label: { placeholderColor: '#697077', clearance: '1rem' },
                trigger: { color: '#697077', width: '2.357rem' },
                panel: { background: '#ffffff', borderRadius: '1px', color: '#343a3f', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)' },
                header: { background: '#f2f4f8', color: '#343a3f', padding: '0.25rem 0.5rem' },
                node: { selectedBackground: '#44a1d9', selectedHoverBackground: '#44a1d9', selectedFocusBackground: '#44a1d9', selectedColor: '#303030', legacyFocusShadow: 'inset 0 0 0 0.15rem #90c9f5' }
            },
            cascadeselect: {
                root: { background: '#ffffff', borderRadius: '1px', filledBackground: '#f2f4f8', focusShadow: '0 0 0 0.2rem #90c9f5', focusRing: { width: '0px', offset: '0px' }, invalidBorderColor: '#d8222f' },
                label: { placeholderColor: '#697077' },
                trigger: { color: '#697077', width: '2.357rem' },
                panel: { borderWidth: '0px' },
                option: { selectedColor: '{cascadeselect.option.color}' }
            },
            slider: {
                root: { background: '#dee2e6', borderRadius: '1px', size: '0.286rem' },
                range: { background: '#1174c0' },
                handle: { background: '#ffffff', borderRadius: '50%', width: '1.143rem', height: '1.143rem', hoverBackground: '#1174c0', hoverBorderColor: '#1174c0' }
            },
            rating: { root: { gap: '0.5rem' }, item: { borderRadius: '50%' }, icon: { activeColor: '#1174c0', hoverColor: '#1174c0' } },
            tooltip: {
                root: { background: '#343a3f', borderRadius: '1px', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)', color: '#ffffff' },
                text: { padding: '0.25rem 0.25rem' },
                arrow: { color: '#343a3f' }
            },
            confirmpopup: {
                root: { background: '#ffffff', borderRadius: '1px', shadow: '0px 11px 15px -7px rgba(0, 0, 0, 0.2), 0px 24px 38px 3px rgba(0, 0, 0, 0.14), 0px 9px 46px 8px rgba(0, 0, 0, 0.12)', color: '#343a3f' },
                content: { padding: '0.5rem' },
                footer: { padding: '0 0.5rem 0.5rem 0.5rem' },
                icon: { size: '1.5rem' },
                arrow: { color: '#ffffff' }
            },
            slidemenu: { root: { background: '#ffffff', borderRadius: '1px', color: '#343a3f', padding: '0.25rem 0' }, backward: { color: '#343a3f', padding: '0.5rem 0.5rem' }, item: { activeColor: '{slidemenu.item.color}' } },
            divider: { root: { horizontalMargin: '0.5rem 0', verticalMargin: '0 0.5rem' } },
            fieldset: { root: { background: '#ffffff', borderRadius: '1px', color: '#343a3f' } },
            splitter: { root: { background: '#ffffff', borderRadius: '1px', color: '#343a3f' } },
            tabview: { nav: { background: '#ffffff' } },
            toolbar: { root: { background: '#f2f4f8', borderRadius: '1px', gap: '0.5rem', padding: '0.75rem' } },
            treetable: {
                header: { background: '#f2f4f8', color: '#343a3f', fontWeight: '600' },
                footer: { background: '#f2f4f8', color: '#343a3f', fontWeight: '600' },
                columnHeader: { background: '#f2f4f8', color: '#343a3f', fontWeight: '600', selectedBackground: 'rgb(242, 244, 248)', selectedHoverBackground: 'rgb(242, 244, 248)', selectedColor: 'rgb(17, 114, 188)' },
                row: { background: '#ffffff', color: '#343a3f', selectedBackground: '#44a1d9', selectedColor: '#ffffff' },
                cell: { borderWidth: '0 0 1px 0' },
                sortIcon: { selectedColor: '#1174c0' },
                loading: { iconSize: '2rem' },
                columnResize: { color: '#1174c0' }
            },
            dataview: {
                header: { background: '#f2f4f8', color: '#343a3f', fontWeight: '600' },
                footer: { background: '#f2f4f8', color: '#343a3f', fontWeight: '600' },
                content: { background: '#ffffff', color: '#343a3f' },
                loading: { iconSize: '2rem' }
            },
            datascroller: { header: { background: '#f2f4f8', color: '#343a3f', fontWeight: '600' }, footer: { background: '#f2f4f8', color: '#343a3f', fontWeight: '600' }, content: { background: '#ffffff', color: '#343a3f' } },
            tree: { root: { background: '#ffffff', color: '#343a3f', borderRadius: '1px', padding: '0.5rem' }, loading: { iconSize: '2rem' }, node: { dragoverColor: '#343a3f', dragoverBackground: '#dde1e6' } },
            orderlist: {
                header: { background: '#f2f4f8', color: '#343a3f', fontWeight: '600', borderRadius: '1px' },
                list: { background: '#ffffff', color: '#343a3f', padding: '0.25rem 0' },
                filterContainer: { background: '#ffffff', padding: '0.75rem' }
            },
            picklist: {
                header: { background: '#f2f4f8', color: '#343a3f', fontWeight: '600', borderRadius: '1px' },
                list: { background: '#ffffff', color: '#343a3f', padding: '0.25rem 0' },
                filterContainer: { background: '#ffffff', padding: '0.75rem' }
            },
            breadcrumb: { root: { background: '#ffffff', borderRadius: '1px', padding: '0.5rem' }, item: { activeColor: '#343a3f' } },
            dock: { container: { background: 'rgba(255, 255, 255, 0.1)', borderRadius: '0.5rem', padding: '0.5rem 0.5rem' } },
            menubar: {
                root: { background: '#f2f4f8', color: '#343a3f', borderRadius: '1px', padding: '0.5rem' },
                item: { color: '#343a3f', borderRadius: '0', activeColor: '{menubar.item.color}' },
                submenu: { background: '#ffffff', padding: '0.25rem 0', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)' }
            },
            panelmenu: { content: { background: '#ffffff', color: '#343a3f', padding: '0.25rem 0' }, header: { activeColor: '#343a3f', activeBackground: '#f2f4f8' }, item: { activeColor: '#343a3f' } },
            steps: { connector: { offset: '50%' } },
            badge: {
                root: { background: '#1174c0', color: '#ffffff', fontSize: '0.75rem', fontWeight: '700', size: '1.5rem' },
                large: { fontSize: '1.125rem', size: '2.25rem' },
                xlarge: { fontSize: '1.5rem', size: '3rem' },
                success: { background: '#207f3b', color: '#ffffff' },
                info: { background: '#107d79', color: '#ffffff' },
                warning: { background: '#f0c135', color: '#212529' },
                danger: { background: '#d8222f', color: '#ffffff' },
                secondary: { background: '#697077', color: '#ffffff' }
            },
            chip: { root: { background: '#dee2e6', color: '#343a3f', borderRadius: '16px' }, label: { lineHeight: '1.5' }, image: { size: '1.75rem' }, removeIcon: { borderRadius: '1px', focusRing: { offset: '0' } } },
            message: {
                root: { borderRadius: '1px', padding: '0.25rem 0.25rem', borderWidth: '0px' },
                icon: { size: '1rem' },
                text: { fontSize: '1rem' },
                success: { background: '#d7f8d3', color: '#196310', borderColor: '#32c620' },
                info: { background: '#cdf2fb', color: '#08576a', borderColor: '#11add3' },
                warn: { background: '#fef8d6', color: '#726203', borderColor: '#e4c306' },
                error: { background: '#fdded2', color: '#6f2205', borderColor: '#de450a' }
            },
            messages: {
                root: { borderRadius: '1px', margin: '1rem 0' },
                wrapper: { padding: '1rem 1.5rem' },
                icon: { size: '1.5rem' },
                summary: { fontWeight: '700' },
                closeButton: { background: 'transparent', borderRadius: '50%', size: '1rem' },
                success: { background: '#d7f8d3', color: '#196310' },
                info: { background: '#cdf2fb', color: '#08576a' },
                warn: { background: '#fef8d6', color: '#726203' },
                error: { background: '#fdded2', color: '#6f2205' }
            },
            toast: {
                message: { borderRadius: '1px', margin: '0 0 1rem 0', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)' },
                success: { background: '#d7f8d3', color: '#196310' },
                info: { background: '#cdf2fb', color: '#08576a' },
                warn: { background: '#fef8d6', color: '#726203' },
                error: { background: '#fdded2', color: '#6f2205' }
            },
            progressbar: { root: { background: '#dee2e6', borderRadius: '1px', height: '1.5rem' }, value: { background: '#1174c0' }, label: { color: '#ffffff' } },
            skeleton: { root: { background: '#dde1e6', borderRadius: '1px' }, wave: { background: 'linear-gradient(90deg, rgba(255, 255, 255, 0), rgba(255, 255, 255, 0.4), rgba(255, 255, 255, 0))' } },
            tag: {
                root: { background: '#1174c0', color: '#ffffff', borderRadius: '1px', fontSize: '0.75rem', fontWeight: '700', padding: '0.25rem 0.4rem' },
                icon: { size: '0.75rem' },
                success: { background: '#207f3b', color: '#ffffff' },
                info: { background: '#107d79', color: '#ffffff' },
                warning: { background: '#f0c135', color: '#212529' },
                danger: { background: '#d8222f', color: '#ffffff' }
            },
            avatar: { root: { background: '#dee2e6', borderRadius: '1px' }, large: { width: '3rem', height: '3rem', fontSize: '1.5rem', iconSize: '1.5rem' }, xlarge: { width: '4rem', height: '4rem', fontSize: '2rem', iconSize: '2rem' } },
            carousel: { indicators: { padding: '1rem' } },
            galleria: {
                closeButton: { background: 'transparent', color: '#f2f4f8', borderRadius: '50%', size: '4rem' },
                caption: { background: 'rgba(0, 0, 0, 0.5)', color: '#f2f4f8', padding: '1rem' },
                thumbnailContainer: { background: 'rgba(0, 0, 0, 0.9)', padding: '1rem 0.25rem' },
                indicators: { padding: '1rem', onItemBackground: 'rgba(0, 0, 0, 0.5)' },
                mask: { background: 'rgba(0, 0, 0, 0.9)' }
            },
            timeline: { marker: { background: '#1174c0', borderRadius: '50%', size: '1rem' }, connector: { color: '#dee2e6', size: '2px' }, content: { horizontalPadding: '1rem 0' }, opposite: { horizontalPadding: '1rem 0' } },
            inplace: { display: { borderRadius: '1px', padding: '0.25rem 0.25rem', hoverBackground: '#dde1e6', hoverColor: '#343a3f' } },
            terminal: { root: { background: '#ffffff', color: '#343a3f', padding: '0.5rem' } },
            metergroup: { meterContainer: { background: '#dee2e6', borderRadius: '1px', size: '0.5rem' }, meter: { background: '#1174c0' }, root: { gap: '1rem' } },
            organizationchart: {
                node: { background: '#ffffff', color: '#343a3f', padding: '0.5rem', selectedBackground: '#44a1d9', selectedColor: '#ffffff' },
                connector: { color: '#dee2e6' },
                toggler: { background: 'inherit', color: 'inherit', borderRadius: '50%' }
            },
            scrolltop: { root: { background: 'rgba(0, 0, 0, 0.7)', shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)' }, icon: { color: '#f2f4f8', size: '1rem' } },
            speeddial: { mask: { background: 'rgba(0, 0, 0, 0.4)', borderRadius: '1px' } },
            stepper: {
                nav: { padding: '0' },
                header: { padding: '0.5rem' },
                action: { background: '#ffffff', borderRadius: '1px' },
                number: { activeBackground: '#44a1d9', activeColor: '#ffffff', completedColor: 'rgb(52, 58, 63)' },
                title: { activeColor: '#343a3f', hoverColor: 'rgb(100, 106, 113)' },
                separator: { color: '#dee2e6', size: '2px', horizontalMargin: '1rem', completedColor: '#1174c0', verticalMargin: 'calc(1.75rem + 2px)' },
                panels: { background: '#ffffff', color: '#343a3f', padding: '0.5rem' },
                content: { background: '#ffffff', color: '#343a3f' }
            },
            floatlabel: { label: { color: '#697077', offsetX: '0.25rem', transitionDuration: '0.2s', invalidColor: '#d8222f', activeColor: '{floatlabel.label.color}', activeFontSize: '12px' } },
            iconfield: { root: { iconOffset: '0.25rem', inputPadding: '1.5rem' } },
            colorpicker: { panel: { background: '#323232' }, handle: { borderColor: '#ffffff' }, alpha: { color: '#fff' } },
            fileupload: { buttonbar: { background: '#f2f4f8', color: '#343a3f', padding: '0.75rem', gap: '0.5rem' }, content: { background: '#ffffff', color: '#343a3f', padding: '2rem 1rem' } },
            inputmask: { root: { focusShadow: '0 0 0 0.2rem #90c9f5', invalidBorderColor: '#d8222f', invalidFocusShadow: '0 0 0 0.2rem #90c9f5', filledFocusBackground: '#ffffff' } },
            inputtextarea: { root: { focusShadow: '0 0 0 0.2rem #90c9f5', invalidBorderColor: '#d8222f', invalidFocusShadow: '0 0 0 0.2rem #90c9f5' } },
            inputnumber: { input: { focusShadow: '0 0 0 0.2rem #90c9f5', invalidBorderColor: '#d8222f', invalidFocusShadow: '0 0 0 0.2rem #90c9f5', filledFocusBackground: '#ffffff' } },
            inputgroup: { addon: { minWidth: '2.357rem', paddingX: '0.25rem', paddingY: '0.25rem' } },
            multistatecheckbox: { root: { invalidBorderColor: '#d8222f' } },
            tristatecheckbox: { root: { invalidBorderColor: '#d8222f' } },
            mobilenav: { item: { activeBackground: 'transparent', hoverBackground: 'transparent' }, mask: { unstyledBackground: 'rgba(0, 0, 0, 0.4)' } },
            accordion: { header: { focusShadow: 'inset 0 0 0 2px {accordion.header.color}' } }
        },
        semantic: {
            colorSchemeValue: 'light',
            typography: { fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol"', fontSize: '1rem', componentFontSize: '1rem' },
            spacing: { inline: '0.5rem', content: '0.5rem' },
            disabledOpacity: '0.6',
            primary: { 500: '#1174c0', color: '#1174c0', contrastColor: '#ffffff', hoverColor: '#0f68ad', activeColor: '#0e5d9a' },
            buttonPalette: { primary: '#ffffff', primaryActive: '#ffffff', primaryQuiet: '#1174c0' },
            text: { color: '#343a3f', mutedColor: '#697077' },
            surface: {
                0: '#ffffff',
                50: '#eff0f0',
                100: '#dfe0e1',
                200: '#bfc1c4',
                300: '#9fa3a6',
                400: '#7f8489',
                500: '#5f656b',
                600: '#4c5156',
                700: '#393d40',
                800: '#26282b',
                900: '#131415',
                950: '#131415',
                ground: '#f2f4f8',
                section: '#ffffff',
                card: '#ffffff',
                overlay: '#ffffff',
                border: '#dee2e6'
            },
            overlay: { background: '#ffffff', color: '#343a3f', borderColor: '#dee2e6' },
            selectionSurface: { subtle: '#f2f4f8', filled: '#dde1e6', hover: '#dde1e6', active: '#dee2e6', selectedText: '#ffffff', selectedBackground: '#44a1d9' },
            focusRing: { width: '0.2rem', color: '#90c9f5', shadow: '0 0 0 0.2rem #90c9f5' },
            formField: {
                paddingX: '0.25rem',
                paddingY: '0.25rem',
                borderWidth: '1px',
                borderStyle: 'solid',
                borderColor: '#a5acb3',
                color: '#343a3f',
                background: '#ffffff',
                borderRadius: '1px',
                hoverBorderColor: '#1174c0',
                focusBorderColor: '#1174c0',
                filledBackground: '#f2f4f8'
            }
        },
        primitive: { borderRadius: { sm: '1px', md: '1px', lg: '1px', xl: '1px' } },
        extend: {
            legacyFlex: {
                gray: { 50: '#eff0f0', 100: '#dfe0e1', 200: '#bfc1c4', 300: '#9fa3a6', 400: '#7f8489', 500: '#5f656b', 600: '#4c5156', 700: '#393d40', 800: '#26282b', 900: '#131415' },
                blue: { 50: '#f4f9fd', 100: '#c9e2f4', 200: '#9ecbec', 300: '#74b3e4', 400: '#499cdb', 500: '#1e85d3', 600: '#1a71b3', 700: '#155d94', 800: '#114974', 900: '#0c3554' },
                green: { 50: '#f5fbf7', 100: '#cfead7', 200: '#a9dab7', 300: '#84ca97', 400: '#5eb978', 500: '#38a958', 600: '#30904b', 700: '#27763e', 800: '#1f5d30', 900: '#164423' },
                yellow: { 50: '#fefcf5', 100: '#fbf0cf', 200: '#f9e4a8', 300: '#f6d982', 400: '#f3cd5b', 500: '#f0c135', 600: '#cca42d', 700: '#a88725', 800: '#846a1d', 900: '#604d15' },
                cyan: { 50: '#f4fcfe', 100: '#caf0fc', 200: '#a0e4fa', 300: '#75d9f8', 400: '#4bcdf5', 500: '#21c1f3', 600: '#1ca4cf', 700: '#1787aa', 800: '#126a86', 900: '#0d4d61' },
                pink: { 50: '#fdf6f6', 100: '#f5d3d6', 200: '#eeb0b5', 300: '#e68e94', 400: '#df6b74', 500: '#d74853', 600: '#b73d47', 700: '#97323a', 800: '#76282e', 900: '#561d21' },
                indigo: { 50: '#f3f6fc', 100: '#c6d4f0', 200: '#99b2e4', 300: '#6b90d8', 400: '#3e6ecc', 500: '#114cc0', 600: '#0e41a3', 700: '#0c3586', 800: '#092a6a', 900: '#071e4d' },
                teal: { 50: '#f3f9f8', 100: '#c6e0df', 200: '#98c7c5', 300: '#6baeac', 400: '#3d9692', 500: '#107d79', 600: '#0e6a67', 700: '#0b5855', 800: '#094543', 900: '#063230' },
                orange: { 50: '#fef9f5', 100: '#fbe4cf', 200: '#f9cfa8', 300: '#f6ba82', 400: '#f3a45b', 500: '#f08f35', 600: '#cc7a2d', 700: '#a86425', 800: '#844f1d', 900: '#603915' },
                bluegray: { 50: '#f8f8f8', 100: '#dbddde', 200: '#bfc2c5', 300: '#a2a6ab', 400: '#868b91', 500: '#697077', 600: '#595f65', 700: '#4a4e53', 800: '#3a3e41', 900: '#2a2d30' },
                purple: { 50: '#f9f6ff', 100: '#e3d3fd', 200: '#ccb1fc', 300: '#b68efb', 400: '#9f6cf9', 500: '#8949f8', 600: '#743ed3', 700: '#6033ae', 800: '#4b2888', 900: '#371d63' },
                red: { 50: '#fff4f5', 100: '#ffccce', 200: '#ffa4a7', 300: '#ff7c80', 400: '#ff5359', 500: '#ff2b32', 600: '#d9252b', 700: '#b31e23', 800: '#8c181c', 900: '#661114' },
                surfaceHover: '#dde1e6'
            }
        }
    }
};

export default legacyPresetOverrides;
