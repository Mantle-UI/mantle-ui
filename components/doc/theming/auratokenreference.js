import { Column } from '@/components/lib/column/Column';
import { DataTable } from '@/components/lib/datatable/DataTable';
import { Dropdown } from '@/components/lib/dropdown/Dropdown';
import { InputText } from '@/components/lib/inputtext/InputText';
import { Aura, resolvePreset } from '@/components/lib/themes/themes';
import { useEffect, useRef, useState } from 'react';

const light = resolvePreset(Aura, 'light');
const dark = resolvePreset(Aura, 'dark');
const tokenPaths = [...new Set([...Object.keys(light), ...Object.keys(dark)])].sort();
const components = Object.keys(Aura.components).sort();
const groups = new Set(components);
const groupOptions = [
    {
        label: 'Token collections',
        items: [
            { label: 'All tokens', value: 'all' },
            { label: 'Shared tokens', value: 'shared' }
        ]
    },
    { label: 'Component groups', items: components.map((name) => ({ label: name, value: name })) }
];
const rowHeight = 44;
const virtualScrollerOptions = { itemSize: rowHeight };
const tableStyle = { minWidth: '36rem', tableLayout: 'fixed' };
const cellStyle = { height: rowHeight, paddingBlock: 0 };
const tokenTableProps = { table: { 'aria-labelledby': 'aura-reference-heading' } };
const tokenRows = tokenPaths.map((path) => ({ path, light: light[path] ?? 'Not set', dark: dark[path] ?? 'Not set' }));
const renderValue = (field) => (row) => (
    <code className="block overflow-hidden text-overflow-ellipsis white-space-nowrap" title={row[field]}>
        {row[field]}
    </code>
);
const renderPath = renderValue('path');
const renderLight = renderValue('light');
const renderDark = renderValue('dark');

export function AuraTokenReference() {
    const [group, setGroup] = useState('button');
    const [query, setQuery] = useState('');
    const [tableHeight, setTableHeight] = useState(480);
    const tableContainer = useRef(null);
    const search = query.trim().toLowerCase();
    const matches = tokenRows.filter((token) => {
        const name = token.path.split('.')[0];
        const inGroup = group === 'all' || (group === 'shared' ? !groups.has(name) : name === group);

        return inGroup && token.path.toLowerCase().includes(search);
    });

    useEffect(() => {
        const container = tableContainer.current;

        const updateHeight = () => {
            const top = container.getBoundingClientRect().top + window.scrollY;

            setTableHeight(Math.max(240, Math.floor(window.innerHeight - top - 24)));
        };

        const observer = new ResizeObserver(updateHeight);

        updateHeight();
        observer.observe(container.parentElement);
        window.addEventListener('resize', updateHeight);

        return () => {
            observer.disconnect();
            window.removeEventListener('resize', updateHeight);
        };
    }, []);

    return (
        <section aria-labelledby="aura-reference-heading">
            <h2 id="aura-reference-heading">Browse Aura tokens</h2>
            <p>
                Browse tokens by component or choose <strong>All tokens</strong> to search across Aura. The table shows resolved defaults. For example, <code>button.root.paddingX</code> becomes <code>components.button.root.paddingX</code> in a
                preset, or just <code>root.paddingX</code> on a Button&apos;s <code>dt</code> prop.
            </p>
            <div className="flex flex-wrap gap-3 mb-3">
                <div className="flex flex-column gap-2">
                    <label id="aura-reference-group-label" htmlFor="aura-reference-group">
                        Token group
                    </label>
                    <Dropdown
                        inputId="aura-reference-group"
                        ariaLabelledBy="aura-reference-group-label"
                        value={group}
                        options={groupOptions}
                        optionGroupLabel="label"
                        optionGroupChildren="items"
                        optionLabel="label"
                        optionValue="value"
                        filter
                        pt={{ filterInput: { 'aria-label': 'Filter token groups' } }}
                        onChange={(event) => setGroup(event.value)}
                    />
                </div>
                <div className="flex flex-column gap-2">
                    <label htmlFor="aura-reference-search">Find a token</label>
                    <InputText id="aura-reference-search" type="search" placeholder="e.g. background" value={query} onChange={(event) => setQuery(event.target.value)} />
                </div>
            </div>
            <p role="status">{matches.length ? (matches.length === 1 ? '1 matching token.' : matches.length + ' matching tokens.') : 'No matching tokens. Try a different group or search.'}</p>
            <div ref={tableContainer}>
                {matches.length > 0 && (
                    <DataTable key={group + ':' + search} value={matches} dataKey="path" scrollable scrollHeight={tableHeight + 'px'} virtualScrollerOptions={virtualScrollerOptions} tableStyle={tableStyle} pt={tokenTableProps}>
                        <Column field="path" header="Token path" body={renderPath} bodyStyle={cellStyle} style={{ width: '42%' }} />
                        <Column field="light" header="Light" body={renderLight} bodyStyle={cellStyle} style={{ width: '29%' }} />
                        <Column field="dark" header="Dark" body={renderDark} bodyStyle={cellStyle} style={{ width: '29%' }} />
                    </DataTable>
                )}
            </div>
        </section>
    );
}
