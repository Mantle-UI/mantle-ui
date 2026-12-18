import MantleUI, { FilterMatchMode } from '../api/Api';
import { ComponentBase } from '../componentbase/ComponentBase';
import { ObjectUtils, classNames } from '../utils/Utils';

const styles = `
@layer primereact {
    .mantle-datatable {
        position: relative;
    }

    .mantle-datatable > .mantle-datatable-wrapper {
        overflow: auto;
    }

    .mantle-datatable-table {
        border-spacing: 0px;
        width: 100%;
    }

    .mantle-datatable .mantle-sortable-disabled {
        cursor: auto;
    }

    .mantle-datatable .mantle-sortable-column {
        cursor: pointer;
        user-select: none;
    }

    .mantle-datatable .mantle-sortable-column .mantle-column-title,
    .mantle-datatable .mantle-sortable-column .mantle-sortable-column-icon,
    .mantle-datatable .mantle-sortable-column .mantle-sortable-column-badge {
        vertical-align: middle;
    }

    .mantle-datatable .mantle-sortable-column .mantle-sortable-column-badge {
        display: inline-flex;
        align-items: center;
        justify-content: center;
    }

    .mantle-datatable-selectable .mantle-selectable-row,
    .mantle-datatable-selectable-cell .mantle-selectable-cell {
        cursor: pointer;
    }

    .mantle-datatable-drag-selection-helper {
        position: absolute;
        z-index: 99999999;
    }

    /* Scrollable */
    .mantle-datatable-scrollable > .mantle-datatable-wrapper {
        position: relative;
    }

    .mantle-datatable-scrollable-table > .mantle-datatable-thead {
        position: sticky;
        top: 0;
        z-index: 2;
    }

    .mantle-datatable.mantle-datatable-gridlines .mantle-datatable-scrollable-table > .mantle-datatable-thead {
        top: -1px;
    }

    .mantle-datatable-scrollable-table > .mantle-datatable-frozen-tbody {
        position: sticky;
        z-index: 1;
    }

    .mantle-datatable-scrollable-table > .mantle-datatable-tfoot {
        position: sticky;
        bottom: 0;
        z-index: 1;
    }

    .mantle-datatable-scrollable .mantle-frozen-column {
        position: sticky;
        background: inherit;
    }

    .mantle-datatable-scrollable th.mantle-frozen-column {
        z-index: 1;
    }

    .mantle-datatable-flex-scrollable {
        display: flex;
        flex-direction: column;
        height: 100%;
    }

    .mantle-datatable-flex-scrollable > .mantle-datatable-wrapper {
        display: flex;
        flex-direction: column;
        flex: 1;
        height: 100%;
    }

    .mantle-datatable-scrollable-table > .mantle-datatable-tbody > .mantle-rowgroup-header {
        position: sticky;
        z-index: 1;
    }

    /* Resizable */
    .mantle-datatable-resizable-table > .mantle-datatable-thead > tr > th,
    .mantle-datatable-resizable-table > .mantle-datatable-tfoot > tr > td,
    .mantle-datatable-resizable-table > .mantle-datatable-tbody > tr > td {
        overflow: hidden;
        white-space: nowrap;
    }

    .mantle-datatable-resizable-table > .mantle-datatable-thead > tr > th.mantle-resizable-column:not(.mantle-frozen-column) {
        background-clip: padding-box;
        position: relative;
    }

    .mantle-datatable-resizable-table-fit > .mantle-datatable-thead > tr > th.mantle-resizable-column:last-child .mantle-column-resizer {
        display: none;
    }

    .mantle-datatable .mantle-column-resizer {
        display: block;
        position: absolute;
        top: 0;
        right: 0;
        margin: 0;
        width: 0.5rem;
        height: 100%;
        padding: 0px;
        cursor: col-resize;
        border: 1px solid transparent;
    }

    .mantle-datatable .mantle-column-header-content {
        display: flex;
        align-items: center;
    }

    .mantle-datatable .mantle-column-resizer-helper {
        width: 1px;
        position: absolute;
        z-index: 10;
        display: none;
    }

    .mantle-datatable .mantle-row-editor-init,
    .mantle-datatable .mantle-row-editor-save,
    .mantle-datatable .mantle-row-editor-cancel {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
        position: relative;
    }

    /* Expand */
    .mantle-datatable .mantle-row-toggler {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
        position: relative;
    }

    /* Reorder */
    .mantle-datatable-reorder-indicator-up,
    .mantle-datatable-reorder-indicator-down {
        position: absolute;
        display: none;
    }

    .mantle-reorderable-column,
    .mantle-datatable-reorderablerow-handle {
        cursor: move;
    }

    /* Loader */
    .mantle-datatable .mantle-datatable-loading-overlay {
        position: absolute;
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 2;
    }

    /* Filter */
    .mantle-column-filter-row {
        display: flex;
        align-items: center;
        width: 100%;
    }

    .mantle-column-filter-menu {
        display: inline-flex;
        margin-left: auto;
    }

    .mantle-column-filter-row .mantle-column-filter-element {
        flex: 1 1 auto;
        width: 1%;
    }

    .mantle-column-filter-menu-button,
    .mantle-column-filter-clear-button {
        display: inline-flex;
        justify-content: center;
        align-items: center;
        cursor: pointer;
        text-decoration: none;
        overflow: hidden;
        position: relative;
    }

    .mantle-column-filter-overlay {
        position: absolute;
        top: 0;
        left: 0;
    }

    .mantle-column-filter-row-items {
        margin: 0;
        padding: 0;
        list-style: none;
    }

    .mantle-column-filter-row-item {
        cursor: pointer;
    }

    .mantle-column-filter-add-button,
    .mantle-column-filter-remove-button {
        justify-content: center;
    }

    .mantle-column-filter-add-button .mantle-button-label,
    .mantle-column-filter-remove-button .mantle-button-label {
        flex-grow: 0;
    }

    .mantle-column-filter-buttonbar {
        display: flex;
        align-items: center;
        justify-content: space-between;
    }

    .mantle-column-filter-buttonbar .mantle-button:not(.mantle-button-icon-only) {
        width: auto;
    }

    /* Responsive */
    .mantle-datatable .mantle-datatable-tbody > tr > td > .mantle-column-title {
        display: none;
    }

    /* VirtualScroller */
    .mantle-datatable-virtualscroller-spacer {
        display: flex;
    }

    .mantle-datatable .mantle-virtualscroller .mantle-virtualscroller-loading {
        transform: none;
        min-height: 0;
        position: sticky;
        top: 0;
        left: 0;
    }

    /* Alignment */
    .mantle-datatable .mantle-datatable-thead > tr > th.mantle-align-left > .mantle-column-header-content,
    .mantle-datatable .mantle-datatable-tbody > tr > td.mantle-align-left,
    .mantle-datatable .mantle-datatable-tfoot > tr > td.mantle-align-left {
        text-align: left;
        justify-content: flex-start;
    }

    .mantle-datatable .mantle-datatable-thead > tr > th.mantle-align-right > .mantle-column-header-content,
    .mantle-datatable .mantle-datatable-tbody > tr > td.mantle-align-right,
    .mantle-datatable .mantle-datatable-tfoot > tr > td.mantle-align-right {
        text-align: right;
        justify-content: flex-end;
    }

    .mantle-datatable .mantle-datatable-thead > tr > th.mantle-align-center > .mantle-column-header-content,
    .mantle-datatable .mantle-datatable-tbody > tr > td.mantle-align-center,
    .mantle-datatable .mantle-datatable-tfoot > tr > td.mantle-align-center {
        text-align: center;
        justify-content: center;
    }
}
`;

const classes = {
    root: ({ props, selectable }) =>
        classNames('p-datatable p-component', {
            'p-datatable-hoverable-rows': props.rowHover,
            'p-datatable-selectable': selectable && !props.cellSelection,
            'p-datatable-selectable-cell': selectable && props.cellSelection,
            'p-datatable-resizable': props.resizableColumns,
            'p-datatable-resizable-fit': props.resizableColumns && props.columnResizeMode === 'fit',
            'p-datatable-scrollable': props.scrollable,
            'p-datatable-flex-scrollable': props.scrollable && props.scrollHeight === 'flex',
            'p-datatable-responsive-stack': props.responsiveLayout === 'stack',
            'p-datatable-responsive-scroll': props.responsiveLayout === 'scroll',
            'p-datatable-striped': props.stripedRows,
            'p-datatable-gridlines': props.showGridlines,
            'p-datatable-grouped-header': props.headerColumnGroup != null,
            'p-datatable-grouped-footer': props.footerColumnGroup != null,
            'p-datatable-sm': props.size === 'small',
            'p-datatable-lg': props.size === 'large'
        }),
    loadingIcon: 'p-datatable-loading-icon',
    loadingOverlay: 'p-datatable-loading-overlay p-component-overlay',
    header: 'p-datatable-header',
    wrapper: 'p-datatable-wrapper',
    table: ({ props }) =>
        classNames('p-datatable-table', {
            'p-datatable-scrollable-table': props.scrollable,
            'p-datatable-resizable-table': props.resizableColumns,
            'p-datatable-resizable-table-fit': props.resizableColumns && props.columnResizeMode === 'fit'
        }),
    thead: 'p-datatable-thead',
    tfoot: 'p-datatable-tfoot',
    footer: 'p-datatable-footer',
    checkIcon: 'p-checkbox-icon',
    resizeHelper: 'p-column-resizer-helper',
    reorderIndicatorUp: 'p-datatable-reorder-indicator-up',
    reorderIndicatorDown: 'p-datatable-reorder-indicator-down',
    paginator: ({ position }) => classNames('p-paginator-' + position),
    bodyCell: ({ selectionMode, editor, editingState, frozen, cellSelected, align, bodyProps: props, getCellParams }) =>
        classNames({
            'p-selection-column': selectionMode !== null,
            'p-editable-column': editor,
            'p-cell-editing': editor && editingState,
            'p-frozen-column': frozen,
            'p-selectable-cell': props.allowCellSelection && props.isSelectable({ data: getCellParams(), index: props.rowIndex }),
            'p-highlight': cellSelected,
            [`p-align-${align}`]: !!align
        }),
    columnTitle: 'p-column-title',
    bodyRow: ({ rowProps: props }) =>
        classNames({
            'p-highlight': (!props.allowCellSelection && props.selected) || props.contextMenuSelected,
            'p-highlight-contextmenu': props.contextMenuSelected,
            'p-selectable-row': props.allowRowSelection && props.isSelectable({ data: props.rowData, index: props.rowIndex }),
            'p-row-odd': props.rowIndex % 2 !== 0
        }),
    rowGroupTogglerIcon: 'p-row-toggler-icon',
    rowGroupToggler: 'p-row-toggler p-link',
    rowGroupHeader: 'p-rowgroup-header',
    rowGroupHeaderName: 'p-rowgroup-header-name',
    rowGroupFooter: 'p-rowgroup-footer',
    rowReorderIcon: 'p-datatable-reorderablerow-handle',
    rowTogglerIcon: 'p-row-toggler-icon',
    rowToggler: 'p-row-toggler p-link',
    rowEditorSaveIcon: 'p-row-editor-save-icon',
    rowEditorSaveButton: 'p-row-editor-save p-link',
    rowEditorCancelIcon: 'p-row-editor-cancel-icon',
    rowEditorCancelButton: 'p-row-editor-cancel p-link',
    rowEditorInitIcon: 'p-row-editor-init-icon',
    rowEditorInitButton: 'p-row-editor-init p-link',
    rowExpansion: 'p-datatable-row-expansion',
    virtualScrollerSpacer: ({ className }) => className,
    tbody: ({ className }) => className,
    filterInput: 'p-fluid p-column-filter-element',
    filterMenuButton: ({ overlayVisibleState, hasFilter }) =>
        classNames('p-column-filter-menu-button p-link', {
            'p-column-filter-menu-button-open': overlayVisibleState,
            'p-column-filter-menu-button-active': hasFilter()
        }),
    headerFilterClearButton: ({ hasRowFilter }) =>
        classNames('p-column-filter-clear-button p-link', {
            'p-hidden-space': !hasRowFilter()
        }),
    filterSeparator: 'p-column-filter-separator',
    filterRowItem: ({ isRowMatchModeSelected, isShowMatchModes, value }) => (isShowMatchModes() ? classNames('p-column-filter-row-item', { 'p-highlight': value && isRowMatchModeSelected(value) }) : undefined),
    filterRowItems: 'p-column-filter-row-items',
    filterOperator: 'p-column-filter-operator',
    filterConstraints: 'p-column-filter-constraints',
    filterConstraint: 'p-column-filter-constraint',
    filterAddRule: 'p-column-filter-add-rule',
    filterButtonBar: 'p-column-filter-buttonbar',
    filterOverlay: ({ columnFilterProps: props, context, getColumnProp }) =>
        classNames('p-column-filter-overlay p-component p-fluid', getColumnProp('filterMenuClassName'), {
            'p-column-filter-overlay-menu': props.display === 'menu',
            'p-input-filled': (context && context.inputStyle === 'filled') || MantleUI.inputStyle === 'filled',
            'p-ripple-disabled': (context && context.ripple === false) || MantleUI.ripple === false
        }),
    columnFilter: ({ columnFilterProps: props }) =>
        classNames('p-column-filter p-fluid', {
            'p-column-filter-row': props.display === 'row',
            'p-column-filter-menu': props.display === 'menu'
        }),
    columnResizer: 'p-column-resizer',
    emptyMessage: 'p-datatable-emptymessage',
    sortBadge: 'p-sortable-column-badge',
    sortIcon: 'p-sortable-column-icon',
    headerTitle: 'p-column-title',
    headerContent: 'p-column-header-content',
    headerCell: ({ headerProps: props, frozen, sortMeta, align, _isSortableDisabled, getColumnProp }) =>
        ObjectUtils.isEmpty(props)
            ? classNames('p-filter-column', { 'p-frozen-column': frozen })
            : classNames({
                  'p-filter-column': !props.headerColumnGroup && props.filterDisplay === 'row',
                  'p-sortable-column': getColumnProp('sortable'),
                  'p-resizable-column': props.resizableColumns && getColumnProp('resizeable'),
                  'p-highlight': sortMeta.sorted,
                  'p-frozen-column': frozen,
                  'p-selection-column': getColumnProp('selectionMode'),
                  'p-sortable-disabled': getColumnProp('sortable') && _isSortableDisabled,
                  'p-reorderable-column': props.reorderableColumns && getColumnProp('reorderable') && !frozen,
                  [`p-align-${align}`]: !!align
              }),
    footerCell: ({ getColumnProp, align }) =>
        classNames({
            'p-frozen-column': getColumnProp('frozen'),
            [`p-align-${align}`]: !!align
        }),
    transition: 'p-connected-overlay'
};

const inlineStyles = {
    wrapper: { overflow: 'auto' },
    resizeHelper: { display: 'none' },
    reorderIndicatorUp: ({ style }) => ({ ...style }),
    reorderIndicatorDown: ({ style }) => ({ ...style })
};

export const DataTableBase = ComponentBase.extend({
    defaultProps: {
        __TYPE: 'DataTable',
        alwaysShowPaginator: true,
        breakpoint: '960px',
        cellClassName: null,
        cellMemo: true,
        cellMemoProps: ['rowData', 'field', 'allowCellSelection', 'isCellSelected', 'editMode', 'rowIndex', 'tabIndex', 'editing', 'expanded', 'editingMeta', 'frozenCol', 'alignFrozenCol'],
        cellMemoPropsDepth: 1,
        cellSelection: false,
        checkIcon: null,
        className: null,
        collapsedRowIcon: null,
        columnResizeMode: 'fit',
        compareSelectionBy: 'deepEquals',
        contextMenuSelection: null,
        csvSeparator: ',',
        currentPageReportTemplate: '({currentPage} of {totalPages})',
        customRestoreState: null,
        customSaveState: null,
        dataKey: null,
        defaultSortOrder: 1,
        dragSelection: false,
        editMode: null,
        editingRows: null,
        emptyMessage: null,
        expandableRowGroups: false,
        expandedRowIcon: null,
        expandedRows: null,
        exportFilename: 'download',
        exportFunction: null,
        filterClearIcon: null,
        filterDelay: 300,
        filterDisplay: 'menu',
        filterIcon: null,
        filterLocale: undefined,
        filters: null,
        first: 0,
        footer: null,
        footerColumnGroup: null,
        frozenRow: false,
        frozenValue: null,
        frozenWidth: null,
        globalFilter: null,
        globalFilterFields: null,
        globalFilterMatchMode: FilterMatchMode.CONTAINS,
        groupRowsBy: null,
        header: null,
        headerColumnGroup: null,
        id: null,
        isDataSelectable: null,
        lazy: false,
        loading: false,
        loadingIcon: null,
        metaKeySelection: false,
        multiSortMeta: null,
        onAllRowsSelect: null,
        onAllRowsUnselect: null,
        onCellClick: null,
        onCellSelect: null,
        onCellUnselect: null,
        onColReorder: null,
        onColumnResizeEnd: null,
        onColumnResizerClick: null,
        onColumnResizerDoubleClick: null,
        onContextMenu: null,
        onContextMenuSelectionChange: null,
        onFilter: null,
        onPage: null,
        onRowClick: null,
        onRowCollapse: null,
        onRowDoubleClick: null,
        onRowEditCancel: null,
        onRowEditChange: null,
        onRowEditComplete: null,
        onRowEditInit: null,
        onRowEditSave: null,
        onRowExpand: null,
        onRowMouseEnter: null,
        onRowMouseLeave: null,
        onRowPointerDown: null,
        onRowPointerUp: null,
        onRowReorder: null,
        onRowSelect: null,
        onRowToggle: null,
        onRowUnselect: null,
        onSelectAllChange: null,
        onSelectionChange: null,
        onSort: null,
        onStateRestore: null,
        onStateSave: null,
        onValueChange: null,
        pageLinkSize: 5,
        paginator: false,
        paginatorClassName: null,
        paginatorDropdownAppendTo: null,
        paginatorLeft: null,
        paginatorPosition: 'bottom',
        paginatorRight: null,
        paginatorTemplate: 'FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown',
        removableSort: false,
        reorderIndicatorDownIcon: null,
        reorderIndicatorUpIcon: null,
        reorderableColumns: false,
        reorderableRows: false,
        resizableColumns: false,
        responsiveLayout: 'scroll',
        rowClassName: null,
        rowEditValidator: null,
        rowEditorCancelIcon: null,
        rowEditorInitIcon: null,
        rowEditorSaveIcon: null,
        rowExpansionTemplate: null,
        rowGroupFooterTemplate: null,
        rowGroupHeaderTemplate: null,
        rowGroupMode: null,
        rowHover: false,
        rows: null,
        rowsPerPageOptions: null,
        scrollHeight: null,
        scrollable: false,
        selectAll: false,
        selectOnEdit: true,
        selection: null,
        selectionAriaLabel: null,
        selectionAutoFocus: true,
        selectionMode: null,
        selectionPageOnly: false,
        showGridlines: false,
        showHeaders: true,
        showRowReorderElement: null,
        showSelectAll: true,
        showSelectionElement: null,
        size: 'normal',
        sortField: null,
        sortIcon: null,
        sortMode: 'single',
        sortOrder: null,
        stateKey: null,
        stateStorage: 'session',
        stripedRows: false,
        style: null,
        tabIndex: 0,
        tableClassName: null,
        tableStyle: null,
        totalRecords: null,
        value: null,
        virtualScrollerOptions: null,
        children: undefined
    },
    css: {
        styles,
        classes,
        inlineStyles
    }
});
