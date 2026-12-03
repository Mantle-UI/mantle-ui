import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { Tag } from './Tag';

import { snapshot } from '../../test';

describe('Tag', () => {
    snapshot(<Tag />, 'default');
    snapshot(<Tag value={'jest'} />, 'value');
    snapshot(<Tag severity="success" />, 'sevrity success');
    snapshot(<Tag severity="info" />, 'sevrity info');
    snapshot(<Tag severity="warning" />, 'sevrity warning');
    snapshot(<Tag severity="danger" />, 'sevrity danger');
    snapshot(<Tag rounded />, 'rounded');
    snapshot(<Tag icon="pi pi-check" />, 'icon');
    snapshot(
        <Tag>
            <div>hello</div>
        </Tag>,
        'templating'
    );

    it.each([
        ['omitted', undefined],
        ['null', null],
        ['false', false],
        ['empty string', ''],
        ['empty array', []],
        ['empty fragment', <>{null}</>]
    ])('does not render a children flex item for %s content', (_name, children) => {
        render(
            <Tag data-testid="tag" value="Online" pt={{ value: { 'data-testid': 'tag-value' } }}>
                {children}
            </Tag>
        );

        expect(screen.getByTestId('tag').children).toHaveLength(1);
        expect(screen.getByTestId('tag-value')).toHaveTextContent('Online');
    });

    it('preserves the icon, value passthrough, and a numeric zero child', () => {
        render(
            <Tag data-testid="tag" icon="pi pi-check" value="Online" pt={{ value: { 'data-testid': 'tag-value' } }}>
                {0}
            </Tag>
        );

        const [icon, value, children] = screen.getByTestId('tag').children;

        expect(icon).toHaveClass('p-tag-icon');
        expect(value).toBe(screen.getByTestId('tag-value'));
        expect(children).toHaveTextContent('0');
    });
});
