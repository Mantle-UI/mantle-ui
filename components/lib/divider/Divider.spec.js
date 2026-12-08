import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { Divider } from './Divider';

import { snapshot } from '../../test';

describe('Divider', () => {
    snapshot(<Divider />, 'default');
    snapshot(<Divider layout="horizontal" align="left" />, 'horizontal left');
    snapshot(<Divider layout="horizontal" align="right" />, 'horizontal right');
    snapshot(<Divider layout="horizontal" align="center" />, 'horizontal center');
    snapshot(<Divider layout="vertical" align="center" />, 'vertical center');
    snapshot(<Divider layout="vertical" align="top" />, 'vertical top');
    snapshot(<Divider layout="vertical" align="bottom" />, 'vertical bottom');
    snapshot(<Divider type="dashed" />, 'type dashed');
    snapshot(<Divider type="dotted" />, 'type dotted');

    it.each([false, true])('keeps the submitted class and style when unstyled=%s', (unstyled) => {
        render(<Divider unstyled={unstyled} className="custom-divider" style={{ marginTop: '12px' }} />);

        const divider = screen.getByRole('separator');

        expect(divider).toHaveClass('custom-divider');
        expect(divider).toHaveStyle({ marginTop: '12px' });
    });
});
