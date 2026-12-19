import * as React from 'react';
import { render } from '@testing-library/react';
import { Checkbox } from './Checkbox';

describe('Checkbox native form value', () => {
    it('submits the supplied value without changing the browser default for omitted values', () => {
        const { getByTestId } = render(
            <form data-testid="form">
                <Checkbox name="explicit" value="enabled" checked />
                <Checkbox name="default" checked />
                <Checkbox name="empty" value="" checked />
                <Checkbox name="zero" value={0} checked />
                <Checkbox name="unchecked" value="excluded" />
            </form>
        );

        expect(Array.from(new FormData(getByTestId('form')).entries())).toEqual([
            ['explicit', 'enabled'],
            ['default', 'on'],
            ['empty', ''],
            ['zero', '0']
        ]);
    });
});
