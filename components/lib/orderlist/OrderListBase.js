import { ComponentBase } from '../componentbase/ComponentBase';
import { classNames } from '../utils/Utils';

const classes = {
    root: 'p-orderlist p-component',
    controls: 'p-orderlist-controls',
    droppoint: 'p-orderlist-droppoint',
    header: 'p-orderlist-header',
    list: 'p-orderlist-list',
    icon: 'p-orderlist-filter',
    filter: 'p-orderlist-filter',
    filterInput: 'p-orderlist-filter-input p-inputtext p-component',
    filterIcon: 'p-orderlist-filter-icon',
    filterContainer: 'p-orderlist-filter-container',
    container: 'p-orderlist-list-container',
    item: ({ selected, focused }) => classNames('p-orderlist-item', { 'p-highlight': selected, 'p-focus': focused })
};

const styles = `
@layer primereact {
    .mantle-orderlist {
        display: flex;
    }

    .mantle-orderlist-controls {
        display: flex;
        flex-direction: column;
        justify-content: center;
    }

    .mantle-orderlist-list-container {
        flex: 1 1 auto;
    }

    .mantle-orderlist-list {
        list-style-type: none;
        margin: 0;
        padding: 0;
        overflow: auto;
        min-height: 12rem;
        max-height: 24rem;
    }

    .mantle-orderlist-item {
        cursor: pointer;
        overflow: hidden;
        position: relative;
    }

    .mantle-orderlist-item .mantle-ink {
        pointer-events: none;
    }

    .mantle-orderlist-filter {
        position: relative;
    }

    .mantle-orderlist-filter-icon {
        position: absolute;
        top: 50%;
        margin-top: -.5rem;
    }

    .mantle-orderlist-filter-input {
        width: 100%;
    }

    .mantle-orderlist.mantle-state-disabled .mantle-orderlist-item,
    .mantle-orderlist.mantle-state-disabled .mantle-button {
        cursor: default;
    }

    .mantle-orderlist.mantle-state-disabled .mantle-orderlist-list {
        overflow: hidden;
    }

    .mantle-orderlist .mantle-orderlist-droppoint {
        height: 0.5rem;
    }

    .mantle-orderlist .mantle-orderlist-droppoint.mantle-orderlist-droppoint-highlight {
        background: var(--primary-color);
    }
}
`;

export const OrderListBase = ComponentBase.extend({
    defaultProps: {
        __TYPE: 'OrderList',
        id: null,
        ariaLabel: null,
        ariaLabelledBy: null,
        value: null,
        header: null,
        style: null,
        className: null,
        listStyle: null,
        dragdrop: false,
        tabIndex: 0,
        filterIcon: null,
        moveUpIcon: null,
        moveTopIcon: null,
        moveDownIcon: null,
        moveBottomIcon: null,
        dataKey: null,
        autoOptionFocus: true,
        focusOnHover: true,
        breakpoint: '960px',
        onChange: null,
        itemTemplate: null,
        filter: false,
        filterBy: null,
        filterMatchMode: 'contains',
        filterLocale: undefined,
        filterPlaceholder: null,
        filterTemplate: null,
        onFilter: null,
        children: undefined
    },
    css: {
        classes,
        styles
    }
});
