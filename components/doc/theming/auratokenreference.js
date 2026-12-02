import { Aura, resolvePreset } from '@/components/lib/themes/themes';
import { useState } from 'react';

const light = resolvePreset(Aura, 'light');
const dark = resolvePreset(Aura, 'dark');
const tokenPaths = [...new Set([...Object.keys(light), ...Object.keys(dark)])].sort();
const components = Object.keys(Aura.components).sort();
const groups = new Set(components);
const pageSize = 40;

export function AuraTokenReference() {
    const [group, setGroup] = useState('button');
    const [query, setQuery] = useState('');
    const [limit, setLimit] = useState(pageSize);
    const search = query.trim().toLowerCase();
    const matches = tokenPaths.filter((token) => {
        const name = token.split('.')[0];
        const inGroup = group === 'all' || (group === 'shared' ? !groups.has(name) : name === group);

        return inGroup && token.toLowerCase().includes(search);
    });

    return (
        <section aria-labelledby="aura-reference-heading">
            <h3 id="aura-reference-heading">Aura token reference</h3>
            <p>
                Browse tokens by component or choose <strong>All tokens</strong> to search across Aura. The table shows resolved defaults. For example, <code>button.root.paddingX</code> becomes <code>components.button.root.paddingX</code> in a
                preset, or just <code>root.paddingX</code> on a Button&apos;s <code>dt</code> prop.
            </p>
            <div className="flex flex-wrap gap-3 mb-3">
                <label className="flex flex-column gap-2">
                    Token group
                    <select
                        id="aura-reference-group"
                        value={group}
                        onChange={(event) => {
                            setGroup(event.target.value);
                            setLimit(pageSize);
                        }}
                    >
                        <option value="all">All tokens</option>
                        <option value="shared">Shared tokens</option>
                        <optgroup label="Component groups">
                            {components.map((name) => (
                                <option key={name} value={name}>
                                    {name}
                                </option>
                            ))}
                        </optgroup>
                    </select>
                </label>
                <label className="flex flex-column gap-2">
                    Find a token
                    <input
                        id="aura-reference-search"
                        type="search"
                        placeholder="e.g. background"
                        value={query}
                        onChange={(event) => {
                            setQuery(event.target.value);
                            setLimit(pageSize);
                        }}
                    />
                </label>
            </div>
            <p role="status">{matches.length ? 'Showing ' + Math.min(limit, matches.length) + ' of ' + matches.length + ' matching tokens.' : 'No matching tokens. Try a different group or search.'}</p>
            {matches.length > 0 && (
                <div className="overflow-auto">
                    <table className="doc-table">
                        <thead>
                            <tr>
                                <th scope="col">Token path</th>
                                <th scope="col">Light</th>
                                <th scope="col">Dark</th>
                            </tr>
                        </thead>
                        <tbody>
                            {matches.slice(0, limit).map((token) => (
                                <tr key={token}>
                                    <th scope="row" style={{ textTransform: 'none' }}>
                                        <code>{token}</code>
                                    </th>
                                    <td>{light[token] ?? 'Not set'}</td>
                                    <td>{dark[token] ?? 'Not set'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
            {limit < matches.length && (
                <button type="button" className="mt-3" onClick={() => setLimit(limit + pageSize)}>
                    Show more tokens
                </button>
            )}
        </section>
    );
}
