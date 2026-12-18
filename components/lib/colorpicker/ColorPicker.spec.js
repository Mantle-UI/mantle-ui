import * as React from 'react';
import '@testing-library/jest-dom';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MantleProvider } from '../api/Api';
import { ColorPicker } from './ColorPicker';

beforeEach(() => {
    // jsdom has no layout, so every offsetParent is null. Give overlay alignment the visible-element path.
    jest.spyOn(HTMLElement.prototype, 'offsetParent', 'get').mockImplementation(function () {
        return this.parentElement;
    });
});

afterEach(() => {
    jest.restoreAllMocks();
});

const rectangle = (element) => jest.spyOn(element, 'getBoundingClientRect').mockReturnValue({ left: 0, top: 0, width: 150, height: 150, right: 150, bottom: 150, x: 0, y: 0 });

const selectGreen = (container) => {
    const hue = container.querySelector('.p-colorpicker-hue');

    rectangle(hue);
    fireEvent.mouseDown(hue, { clientY: 100 });
    fireEvent.mouseUp(document);
};

const selectPartialColor = (container) => {
    const selector = container.querySelector('.p-colorpicker-color-selector');

    rectangle(selector);
    fireEvent.mouseDown(selector, { clientX: 75, clientY: 75 });
    fireEvent.mouseUp(document);
};

const tabForwardFromPopup = async (user, slider, preview) => {
    // user-event calculates Tab's destination from the original event target, ignoring focus changes in handlers.
    // Test the handler's contract, then let its Tab utility continue from the restored preview focus.
    expect(fireEvent.keyDown(slider, { key: 'Tab', code: 'Tab', keyCode: 9 })).toBe(true);
    expect(preview).toHaveFocus();
    await user.tab();
};

const dismissPopup = async (method, { user, api, preview, slider, outside }) => {
    switch (method) {
        case 'Tab':
            expect(fireEvent.keyDown(slider, { key: 'Tab', code: 'Tab', keyCode: 9 })).toBe(true);
            break;

        case 'Escape':
            fireEvent.keyDown(slider, { key: 'Escape', code: 'Escape', keyCode: 27 });
            break;

        case 'preview toggle':
            await user.click(preview);
            break;

        case 'outside click':
            await user.click(outside);
            break;

        case 'imperative hide':
            act(() => api.current.hide());
            break;

        default:
            throw new Error(`Unknown dismissal method: ${method}`);
    }
};

describe('ColorPicker legacy value contract', () => {
    it.each([false, true])('initializes an inline appear transition with alpha=%s', (alpha) => {
        const onChange = jest.fn();
        const { container } = render(<ColorPicker inline alpha={alpha} value={alpha ? '00ff0080' : '00ff00'} onChange={onChange} pt={{ transition: { appear: true } }} />);

        expect(container.querySelector('.p-colorpicker-color-selector')).toHaveStyle({ backgroundColor: 'rgb(0, 255, 0)' });
        expect(container.querySelector('.p-colorpicker-color-handle')).toHaveStyle({ left: '100%', top: '0%' });

        if (alpha) expect(screen.getByRole('slider', { name: 'Opacity' })).toHaveValue('50');

        expect(onChange).not.toHaveBeenCalled();
    });

    it.each([
        ['hex', 'ff0000', '00ff00'],
        ['rgb', { r: 255, g: 0, b: 0 }, { r: 0, g: 255, b: 0 }],
        ['hsb', { h: 0, s: 100, b: 100 }, { h: 120, s: 100, b: 100 }]
    ])('keeps %s output and event metadata unchanged with alpha omitted or false', (format, value, expected) => {
        const onChange = jest.fn();
        const { container, rerender } = render(<ColorPicker inline format={format} value={value} onChange={onChange} name="color" id="picker" />);

        expect(screen.queryByRole('slider', { name: 'Opacity' })).not.toBeInTheDocument();
        selectGreen(container);
        expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ value: expected, target: { value: expected, name: 'color', id: 'picker' } }));
        rerender(<ColorPicker inline alpha={false} format={format} value={value} onChange={onChange} />);
        selectGreen(container);
        expect(onChange.mock.calls[1][0].value).toEqual(expected);
        expect(screen.queryByRole('slider', { name: 'Opacity' })).not.toBeInTheDocument();
    });
});

describe('ColorPicker alpha values', () => {
    it.each([
        ['ff000000', 0, '00ff0000'],
        ['#ff000080', 50, '00ff0080'],
        ['FF0000FF', 100, '00ff00ff'],
        ['#ff0000', 100, '00ff00ff'],
        ['ff0000', 100, '00ff00ff']
    ])('reads hex %s and preserves alpha when hue changes', (value, percent, expected) => {
        const onChange = jest.fn();
        const { container } = render(<ColorPicker inline alpha value={value} onChange={onChange} />);

        expect(screen.getByRole('slider', { name: 'Opacity' })).toHaveValue(String(percent));
        selectGreen(container);
        expect(onChange.mock.calls[0][0].value).toBe(expected);
        expect(onChange.mock.calls[0][0].target.value).toBe(expected);
    });

    it.each(['rgb', 'hsb'])('preserves zero, partial, opaque and supplied fractional alpha for %s', (format) => {
        const onChange = jest.fn();
        const base = format === 'rgb' ? { r: 255, g: 0, b: 0 } : { h: 0, s: 100, b: 100 };
        const expected = format === 'rgb' ? { r: 0, g: 255, b: 0 } : { h: 120, s: 100, b: 100 };
        const { container, rerender } = render(<ColorPicker inline alpha format={format} value={{ ...base, a: 0 }} onChange={onChange} />);

        for (const a of [0, 0.5, 0.123456, 1]) {
            rerender(<ColorPicker inline alpha format={format} value={{ ...base, a }} onChange={onChange} />);
            expect(screen.getByRole('slider', { name: 'Opacity' })).toHaveValue(String(Math.round(a * 100)));
            selectGreen(container);
            expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ value: { ...expected, a } }));
        }
    });

    it.each(['rgb', 'hsb'])('normalizes missing, non-finite and out-of-range %s alpha', (format) => {
        const onChange = jest.fn();
        const base = format === 'rgb' ? { r: 255, g: 0, b: 0 } : { h: 0, s: 100, b: 100 };
        const { container, rerender } = render(<ColorPicker inline alpha format={format} value={base} onChange={onChange} />);

        for (const [a, expected] of [
            [undefined, 1],
            [NaN, 1],
            [Infinity, 1],
            [-Infinity, 1],
            [-0.25, 0],
            [1.25, 1]
        ]) {
            rerender(<ColorPicker inline alpha format={format} value={{ ...base, a }} onChange={onChange} />);
            expect(screen.getByRole('slider', { name: 'Opacity' })).toHaveValue(String(expected * 100));
            selectGreen(container);
            expect(onChange.mock.lastCall[0].value.a).toBe(expected);
        }
    });

    it.each([
        ['hex', 'ff000000', '80404000'],
        ['hex', 'ff00007f', '8040407f'],
        ['rgb', { r: 255, g: 0, b: 0, a: 0.123456 }, { r: 128, g: 64, b: 64, a: 0.123456 }],
        ['hsb', { h: 0, s: 100, b: 100, a: 0 }, { h: 0, s: 50, b: 50, a: 0 }]
    ])('preserves alpha during saturation/brightness edits in %s', (format, value, expected) => {
        const onChange = jest.fn();
        const { container } = render(<ColorPicker inline alpha format={format} value={value} onChange={onChange} />);

        selectPartialColor(container);
        expect(onChange.mock.lastCall[0].value).toEqual(expected);
    });

    it.each([
        ['hex', 'ff000080', ['ff000000', 'ff000040', 'ff000080', 'ff0000ff']],
        ['rgb', { r: 255, g: 0, b: 0, a: 0.123456 }, [0, 0.25, 0.5, 1].map((a) => ({ r: 255, g: 0, b: 0, a }))],
        ['hsb', { h: 0, s: 100, b: 100, a: 0.123456 }, [0, 0.25, 0.5, 1].map((a) => ({ h: 0, s: 100, b: 100, a }))]
    ])('emits transparent, partial and opaque opacity edits in %s', (format, value, expected) => {
        const onChange = jest.fn();

        render(<ColorPicker inline alpha format={format} value={value} onChange={onChange} name="color" id="picker" />);
        const slider = screen.getByRole('slider', { name: 'Opacity' });

        for (const [index, percent] of [0, 25, 50, 100].entries()) {
            fireEvent.change(slider, { target: { value: String(percent) } });
            expect(onChange.mock.lastCall[0].value).toEqual(expected[index]);
            expect(onChange.mock.lastCall[0].target).toEqual({ name: 'color', id: 'picker', value: expected[index] });
            expect(slider).toHaveValue(String(percent));
        }
    });

    it('synchronizes controlled alpha values, formats, defaultColor and alpha toggling without emitting', () => {
        const onChange = jest.fn();
        const { rerender } = render(<ColorPicker inline alpha value="ff000000" onChange={onChange} />);

        expect(screen.getByRole('slider', { name: 'Opacity' })).toHaveValue('0');
        rerender(<ColorPicker inline alpha value="0000ff80" onChange={onChange} />);
        expect(screen.getByRole('slider', { name: 'Opacity' })).toHaveValue('50');
        rerender(<ColorPicker inline alpha format="rgb" value={{ r: 0, g: 255, b: 0, a: 0.25 }} onChange={onChange} />);
        expect(screen.getByRole('slider', { name: 'Opacity' })).toHaveValue('25');
        rerender(<ColorPicker inline alpha format="hsb" value={{ h: 240, s: 100, b: 100, a: 0.75 }} onChange={onChange} />);
        expect(screen.getByRole('slider', { name: 'Opacity' })).toHaveValue('75');
        rerender(<ColorPicker inline alpha defaultColor="ff000000" onChange={onChange} />);
        expect(screen.getByRole('slider', { name: 'Opacity' })).toHaveValue('0');
        rerender(<ColorPicker inline alpha defaultColor="00ff00ff" onChange={onChange} />);
        expect(screen.getByRole('slider', { name: 'Opacity' })).toHaveValue('100');
        rerender(<ColorPicker inline alpha={false} value="ff0000" onChange={onChange} />);
        expect(screen.queryByRole('slider', { name: 'Opacity' })).not.toBeInTheDocument();
        rerender(<ColorPicker inline alpha value="ff0000" onChange={onChange} />);
        expect(screen.getByRole('slider', { name: 'Opacity' })).toHaveValue('100');
        expect(onChange).not.toHaveBeenCalled();
    });

    it.each(['value', 'alpha'])('cancels a drag and applies a controlled %s replacement immediately', (property) => {
        const onChange = jest.fn();
        const { container, rerender } = render(<ColorPicker inline alpha value="ff000080" onChange={onChange} />);
        const selector = container.querySelector('.p-colorpicker-color-selector');

        rectangle(selector);
        fireEvent.mouseDown(selector, { clientX: 75, clientY: 75 });
        expect(onChange).toHaveBeenCalledTimes(1);

        if (property === 'value') {
            rerender(<ColorPicker inline alpha value="0000ff40" onChange={onChange} />);
            expect(screen.getByRole('slider', { name: 'Opacity' })).toHaveValue('25');
            expect(container.querySelector('.p-colorpicker-alpha-preview').style.getPropertyValue('--mantle-colorpicker-preview-color')).toBe(`rgba(0, 0, 255, ${64 / 255})`);
        } else {
            rerender(<ColorPicker inline alpha={false} value="ff0000" onChange={onChange} />);
            expect(screen.queryByRole('slider', { name: 'Opacity' })).not.toBeInTheDocument();
        }

        fireEvent.mouseMove(document, { clientX: 100, clientY: 100 });
        fireEvent.mouseUp(document);
        expect(onChange).toHaveBeenCalledTimes(1);
    });

    it('continues a drag when the controlled parent accepts emitted values', () => {
        const onChange = jest.fn();

        const ControlledPicker = () => {
            const [value, setValue] = React.useState({ r: 255, g: 0, b: 0, a: 0.5 });

            return (
                <ColorPicker
                    inline
                    alpha
                    format="rgb"
                    value={value}
                    onChange={(event) => {
                        onChange(event);
                        setValue(event.value);
                    }}
                />
            );
        };

        const { container } = render(<ControlledPicker />);
        const selector = container.querySelector('.p-colorpicker-color-selector');

        rectangle(selector);
        fireEvent.mouseDown(selector, { clientX: 75, clientY: 75 });
        fireEvent.mouseMove(document, { clientX: 100, clientY: 50 });
        fireEvent.mouseMove(document, { clientX: 125, clientY: 25 });
        fireEvent.mouseUp(document);
        expect(onChange).toHaveBeenCalledTimes(3);
        expect(onChange.mock.calls[1][0].value).not.toEqual(onChange.mock.calls[0][0].value);
        expect(onChange.mock.calls[2][0].value).not.toEqual(onChange.mock.calls[1][0].value);

        for (const [event] of onChange.mock.calls) expect(event.value.a).toBe(0.5);

        expect(screen.getByRole('slider', { name: 'Opacity' })).toHaveValue('50');
    });

    it.each([
        ['hex', 'ff000080', '80'],
        ['rgb', { r: 255, g: 0, b: 0, a: 0.5 }, 0.5],
        ['hsb', { h: 0, s: 100, b: 100, a: 0.5 }, 0.5]
    ])('continues a held %s drag when the parent acknowledges an earlier color', (format, value, opacity) => {
        const onChange = jest.fn();
        const picker = (selectedValue) => <ColorPicker inline alpha format={format} value={selectedValue} onChange={onChange} />;
        const { container, rerender } = render(picker(value));
        const selector = container.querySelector('.p-colorpicker-color-selector');

        rectangle(selector);
        fireEvent.mouseDown(selector, { clientX: 75, clientY: 75 });
        fireEvent.mouseMove(document, { clientX: 100, clientY: 50 });

        const earlierValue = onChange.mock.calls[0][0].value;

        expect(onChange.mock.calls[1][0].value).not.toEqual(earlierValue);
        const handle = container.querySelector('.p-colorpicker-color-handle');
        const latestPosition = [handle.style.left, handle.style.top];

        rerender(picker(earlierValue));
        expect([handle.style.left, handle.style.top]).toEqual(latestPosition);
        fireEvent.mouseMove(document, { clientX: 125, clientY: 25 });
        expect(onChange).toHaveBeenCalledTimes(3);
        expect(onChange.mock.calls[2][0].value).not.toEqual(earlierValue);

        for (const [{ value: emitted }] of onChange.mock.calls) {
            expect(typeof emitted === 'string' ? emitted.slice(-2) : emitted.a).toBe(opacity);
        }

        fireEvent.mouseUp(document);
        fireEvent.mouseMove(document, { clientX: 150, clientY: 60 });
        expect(onChange).toHaveBeenCalledTimes(3);
    });

    it('uses defaultColor as hex even with an object value format', () => {
        const onChange = jest.fn();

        render(<ColorPicker inline alpha format="rgb" defaultColor="0000ff80" onChange={onChange} />);
        const slider = screen.getByRole('slider', { name: 'Opacity' });

        expect(slider).toHaveValue('50');
        fireEvent.change(slider, { target: { value: '25' } });
        expect(onChange.mock.lastCall[0].value).toEqual({ r: 0, g: 0, b: 255, a: 0.25 });
    });

    it('preserves caller-owned object values when opacity or hue changes', () => {
        const value = Object.freeze({ h: 0, s: 100, b: 100, a: 0.123456 });
        const onChange = jest.fn();
        const { container } = render(<ColorPicker inline alpha format="hsb" value={value} onChange={onChange} />);

        fireEvent.change(screen.getByRole('slider', { name: 'Opacity' }), { target: { value: '25' } });
        expect(value).toEqual({ h: 0, s: 100, b: 100, a: 0.123456 });
        selectGreen(container);
        expect(value).toEqual({ h: 0, s: 100, b: 100, a: 0.123456 });
        expect(onChange.mock.lastCall[0].value).toEqual({ h: 120, s: 100, b: 100, a: 0.25 });
    });

    it.each([
        ['hex', '001177ff', '00117780'],
        ['rgb', { r: 0, g: 17, b: 119, a: 1 }, { r: 0, g: 17, b: 119, a: 0.5 }]
    ])('preserves exact %s channels when only opacity changes', (format, value, expected) => {
        const onChange = jest.fn();
        const { container } = render(<ColorPicker inline alpha format={format} value={value} onChange={onChange} />);
        const preview = container.querySelector('.p-colorpicker-alpha-preview');

        expect(preview.style.getPropertyValue('--mantle-colorpicker-preview-color')).toBe('rgba(0, 17, 119, 1)');
        fireEvent.change(screen.getByRole('slider', { name: 'Opacity' }), { target: { value: '50' } });
        expect(onChange.mock.lastCall[0].value).toEqual(expected);
        expect(preview.style.getPropertyValue('--mantle-colorpicker-preview-color')).toBe('rgba(0, 17, 119, 0.5)');
    });
});

describe('ColorPicker opacity interaction', () => {
    it.each([true, false])('updates the transparency preview in inline=%s mode', (inline) => {
        const inputRef = React.createRef();
        const { container } = render(<ColorPicker inline={inline} alpha format="rgb" value={{ r: 255, g: 0, b: 0, a: 0.5 }} inputRef={inputRef} transitionOptions={{ disabled: true }} />);

        if (!inline) fireEvent.click(inputRef.current);

        const preview = document.querySelector('.p-colorpicker-alpha-preview');
        const slider = screen.getByRole('slider', { name: 'Opacity' });

        expect(preview).toBeVisible();
        expect(preview.style.getPropertyValue('--mantle-colorpicker-preview-color')).toBe('rgba(255, 0, 0, 0.5)');
        fireEvent.change(slider, { target: { value: '0' } });
        expect(preview.style.getPropertyValue('--mantle-colorpicker-preview-color')).toBe('rgba(255, 0, 0, 0)');
        fireEvent.change(slider, { target: { value: '100' } });
        expect(preview.style.getPropertyValue('--mantle-colorpicker-preview-color')).toBe('rgba(255, 0, 0, 1)');
        const panel = inline ? container : preview.closest('.p-colorpicker-panel');

        selectGreen(panel);
        expect(preview.style.getPropertyValue('--mantle-colorpicker-preview-color')).toBe('rgba(0, 255, 0, 1)');

        if (!inline) expect(inputRef.current.style.getPropertyValue('--mantle-colorpicker-preview-color')).toBe('rgba(0, 255, 0, 1)');
    });

    it('provides a labelled native percent slider and supports a translated label', () => {
        const { rerender } = render(<ColorPicker inline alpha value="ff000080" />);
        const slider = screen.getByRole('slider', { name: 'Opacity' });

        expect(slider).toHaveAttribute('type', 'range');
        expect(slider).toHaveAttribute('min', '0');
        expect(slider).toHaveAttribute('max', '100');
        expect(slider).toHaveAttribute('step', '1');
        expect(slider).toHaveAttribute('aria-valuetext', '50%');
        rerender(<ColorPicker inline alpha alphaLabel="Deckkraft" value="ff000080" />);
        expect(screen.getByRole('slider', { name: 'Deckkraft' })).toBe(slider);
    });

    it.each(['disabled', 'readOnly'])('blocks opacity, mouse and touch edits when %s', (property) => {
        const onChange = jest.fn();
        const { container } = render(<ColorPicker inline alpha value="ff000080" onChange={onChange} {...{ [property]: true }} />);
        const slider = screen.getByRole('slider', { name: 'Opacity' });
        const selector = container.querySelector('.p-colorpicker-color-selector');
        const hue = container.querySelector('.p-colorpicker-hue');

        rectangle(selector);
        rectangle(hue);
        expect(slider).toBeDisabled();
        fireEvent.change(slider, { target: { value: '25' } });
        fireEvent.mouseDown(selector, { clientX: 75, clientY: 75 });
        fireEvent.mouseDown(hue, { clientY: 100 });
        fireEvent.touchStart(selector, { changedTouches: [{ pageX: 75, pageY: 75, clientX: 75, clientY: 75 }] });
        fireEvent.touchStart(hue, { changedTouches: [{ pageY: 100, clientY: 100 }] });
        fireEvent.touchEnd(selector);
        fireEvent.mouseUp(document);
        expect(onChange).not.toHaveBeenCalled();
    });

    it.each(['disabled', 'readOnly'])('stops an active drag when %s changes', (property) => {
        const onChange = jest.fn();
        const { container, rerender } = render(<ColorPicker inline alpha value="ff000080" onChange={onChange} />);
        const selector = container.querySelector('.p-colorpicker-color-selector');

        rectangle(selector);
        fireEvent.mouseDown(selector, { clientX: 75, clientY: 75 });
        expect(onChange).toHaveBeenCalledTimes(1);
        rerender(<ColorPicker inline alpha value="ff000080" onChange={onChange} {...{ [property]: true }} />);
        fireEvent.mouseMove(document, { clientX: 100, clientY: 100 });
        fireEvent.mouseUp(document);
        expect(onChange).toHaveBeenCalledTimes(1);
    });

    it.each([' ', 'Enter'])('opens the alpha popup with %s and focuses opacity; Escape returns focus', async (key) => {
        const user = userEvent.setup();
        const inputRef = React.createRef();

        render(<ColorPicker alpha inputRef={inputRef} value="ff000080" transitionOptions={{ disabled: true }} />);
        inputRef.current.focus();
        await user.keyboard(key === ' ' ? '[Space]' : '[Enter]');
        const slider = await screen.findByRole('slider', { name: 'Opacity' });

        await waitFor(() => expect(slider).toHaveFocus());
        await user.keyboard('[Escape]');
        await waitFor(() => expect(screen.queryByRole('slider', { name: 'Opacity' })).not.toBeInTheDocument());
        expect(inputRef.current).toHaveFocus();
    });

    it.each(['[Space]', '[Enter]'])('focuses opacity with %s when the popup is already open', async (key) => {
        const user = userEvent.setup();
        const inputRef = React.createRef();

        render(<ColorPicker alpha inputRef={inputRef} value="ff000080" transitionOptions={{ disabled: true }} />);
        await user.click(inputRef.current);
        const slider = screen.getByRole('slider', { name: 'Opacity' });

        inputRef.current.focus();
        await user.keyboard(key);
        expect(slider).toHaveFocus();
        expect(slider).toBeVisible();
    });

    it('lets Tab reach opacity from the popup trigger', async () => {
        const user = userEvent.setup();
        const inputRef = React.createRef();

        render(<ColorPicker alpha inputRef={inputRef} value="ff000080" appendTo="self" transitionOptions={{ disabled: true }} />);
        await user.click(inputRef.current);
        const slider = screen.getByRole('slider', { name: 'Opacity' });

        inputRef.current.focus();
        await user.tab();
        expect(slider).toHaveFocus();
        expect(slider).toBeVisible();
    });

    it.each([false, true])('closes the popup and restores logical focus when tabbing out, shift=%s', async (shift) => {
        const user = userEvent.setup();
        const inputRef = React.createRef();

        render(
            <>
                <ColorPicker alpha inputRef={inputRef} value="ff000080" transitionOptions={{ disabled: true }} />
                <button type="button">Next control</button>
            </>
        );
        inputRef.current.focus();
        await user.keyboard('[Enter]');
        const slider = screen.getByRole('slider', { name: 'Opacity' });

        expect(slider).toHaveFocus();

        if (shift) await user.tab({ shift: true });
        else await tabForwardFromPopup(user, slider, inputRef.current);

        expect(screen.queryByRole('slider', { name: 'Opacity' })).not.toBeInTheDocument();
        expect(shift ? inputRef.current : screen.getByRole('button', { name: 'Next control' })).toHaveFocus();
    });

    it('tabs from opacity to an ordinary anchor and skips unavailable controls', async () => {
        const user = userEvent.setup();
        const inputRef = React.createRef();

        render(
            <>
                <ColorPicker alpha inputRef={inputRef} value="ff000080" transitionOptions={{ disabled: true }} />
                <button type="button" disabled>
                    Disabled control
                </button>
                <div hidden>
                    <button type="button">Hidden control</button>
                </div>
                <a href="#target">Next link</a>
                <button type="button">Later control</button>
            </>
        );
        inputRef.current.focus();
        await user.keyboard('[Enter]');
        const slider = screen.getByRole('slider', { name: 'Opacity' });

        expect(slider).toHaveFocus();
        await tabForwardFromPopup(user, slider, inputRef.current);
        expect(screen.queryByRole('slider', { name: 'Opacity' })).not.toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Next link' })).toHaveFocus();
    });

    it.each([
        ['portalled', undefined],
        ['self', 'self']
    ])('tabs to the checked radio in the next group when appended %s', async (name, appendTo) => {
        const user = userEvent.setup();
        const inputRef = React.createRef();

        render(
            <>
                <ColorPicker alpha inputRef={inputRef} value="ff000080" appendTo={appendTo} transitionOptions={{ disabled: true }} />
                <input type="radio" name="next-option" aria-label="Unchecked option" />
                <input type="radio" name="next-option" aria-label="Checked option" defaultChecked />
                <button type="button">Later control</button>
            </>
        );
        inputRef.current.focus();
        await user.keyboard('[Enter]');
        const slider = screen.getByRole('slider', { name: 'Opacity' });

        expect(slider).toHaveFocus();
        await tabForwardFromPopup(user, slider, inputRef.current);
        expect(screen.getByRole('radio', { name: 'Checked option' })).toHaveFocus();
        expect(screen.queryByRole('slider', { name: 'Opacity' })).not.toBeInTheDocument();
    });

    it.each([
        ['portalled', undefined],
        ['self', 'self']
    ])('leaves forward Tab to the browser for a native details summary when appended %s', async (name, appendTo) => {
        const user = userEvent.setup();
        const inputRef = React.createRef();

        render(
            <>
                <ColorPicker alpha inputRef={inputRef} value="ff000080" appendTo={appendTo} transitionOptions={{ disabled: true }} />
                <details>
                    <summary>Next disclosure</summary>
                    <button type="button">Closed disclosure action</button>
                </details>
                <button type="button">Later control</button>
            </>
        );
        inputRef.current.focus();
        await user.keyboard('[Enter]');
        const slider = screen.getByRole('slider', { name: 'Opacity' });

        expect(slider).toHaveFocus();
        // user-event omits native summary from its Tab candidates and does not model closed details content.
        // Assert the component preserves default navigation here; the browser suite verifies the destination.
        expect(fireEvent.keyDown(slider, { key: 'Tab', code: 'Tab', keyCode: 9 })).toBe(true);
        expect(inputRef.current).toHaveFocus();
        expect(screen.queryByRole('slider', { name: 'Opacity' })).not.toBeInTheDocument();
    });

    it.each(['portalled', 'self'].flatMap((name) => ['Tab', 'Escape', 'preview toggle', 'outside click', 'imperative hide'].map((method) => [name, method])))(
        'isolates an exiting %s panel after %s and restores it on reopening',
        async (name, method) => {
            const user = userEvent.setup();
            const inputRef = React.createRef();
            const api = React.createRef();
            const onChange = jest.fn();

            render(
                <>
                    <ColorPicker alpha ref={api} inputRef={inputRef} value="ff000080" onChange={onChange} appendTo={name === 'self' ? 'self' : undefined} transitionOptions={{ timeout: { enter: 0, exit: 1000 } }} />
                    <button type="button">Outside control</button>
                </>,
                { wrapper: MantleProvider }
            );
            inputRef.current.focus();
            await user.keyboard('[Enter]');
            const slider = screen.getByRole('slider', { name: 'Opacity' });
            const panel = api.current.getOverlay();
            const outside = screen.getByRole('button', { name: 'Outside control' });

            await waitFor(() => expect(slider).toHaveFocus());
            await dismissPopup(method, { user, api, preview: inputRef.current, slider, outside });

            if (['Tab', 'Escape', 'preview toggle'].includes(method)) expect(inputRef.current).toHaveFocus();
            if (method === 'outside click') expect(outside).toHaveFocus();

            expect(panel).toBeInTheDocument();
            expect(panel).toHaveAttribute('inert');
            expect(slider).toHaveAttribute('tabindex', '-1');
            await user.click(inputRef.current);
            expect(api.current.getOverlay()).toBe(panel);
            expect(panel).not.toHaveAttribute('inert');
            expect(slider.tabIndex).toBe(0);
            expect(slider).toHaveValue('50');
            expect(onChange).not.toHaveBeenCalled();
        }
    );

    it.each(['Tab', 'Escape', 'preview toggle', 'outside click', 'imperative hide'])('preserves consumer attributes after %s and repeated hide during an interrupted exit', async (method) => {
        const user = userEvent.setup();
        const inputRef = React.createRef();
        const api = React.createRef();
        const onShow = jest.fn();

        render(
            <>
                <ColorPicker alpha ref={api} inputRef={inputRef} value="ff000080" onShow={onShow} transitionOptions={{ timeout: { enter: 0, exit: 1000 } }} pt={{ panel: { inert: true }, alphaSlider: { tabIndex: 4 } }} />
                <button type="button">Outside control</button>
            </>,
            { wrapper: MantleProvider }
        );
        fireEvent.click(inputRef.current);
        const panel = api.current.getOverlay();
        const slider = panel.querySelector('input[type="range"]');
        const outside = screen.getByRole('button', { name: 'Outside control' });

        await waitFor(() => expect(onShow).toHaveBeenCalledTimes(1));
        expect(panel).toHaveAttribute('inert');
        expect(slider).toHaveAttribute('tabindex', '4');
        // Synthetic key events exercise snapshot restoration while consumer-provided inert suppresses real interaction.
        await dismissPopup(method, { user, api, preview: inputRef.current, slider, outside });
        act(() => api.current.hide());
        expect(slider).toHaveAttribute('tabindex', '-1');
        fireEvent.click(inputRef.current);
        expect(api.current.getOverlay()).toBe(panel);
        expect(panel).toHaveAttribute('inert');
        expect(slider).toHaveAttribute('tabindex', '4');
    });

    it.each(['portalled', 'self'])('leaves the default alpha-off %s panel attributes unchanged on hide', async (name) => {
        const inputRef = React.createRef();
        const api = React.createRef();
        const onShow = jest.fn();

        render(<ColorPicker ref={api} inputRef={inputRef} value="ff0000" appendTo={name === 'self' ? 'self' : undefined} onShow={onShow} transitionOptions={{ timeout: { enter: 0, exit: 1000 } }} pt={{ hue: { tabIndex: 4 } }} />);
        fireEvent.click(inputRef.current);
        const panel = api.current.getOverlay();
        const hue = panel.querySelector('.p-colorpicker-hue');

        await waitFor(() => expect(onShow).toHaveBeenCalledTimes(1));
        expect(panel).not.toHaveAttribute('inert');
        expect(hue).toHaveAttribute('tabindex', '4');
        act(() => api.current.hide());
        expect(panel).toBeInTheDocument();
        expect(panel).not.toHaveAttribute('inert');
        expect(hue).toHaveAttribute('tabindex', '4');
        expect(panel.querySelector('.p-colorpicker-alpha')).not.toBeInTheDocument();
        fireEvent.click(inputRef.current);
        expect(api.current.getOverlay()).toBe(panel);
        expect(panel).not.toHaveAttribute('inert');
        expect(hue).toHaveAttribute('tabindex', '4');
    });

    it('handles opacity edits in a popup and preserves the imperative/input refs', () => {
        const api = React.createRef();
        const inputRef = React.createRef();
        const onChange = jest.fn();

        render(<ColorPicker alpha ref={api} inputRef={inputRef} value="ff000080" onChange={onChange} transitionOptions={{ disabled: true }} />);
        expect(api.current.getInput()).toBe(inputRef.current);
        fireEvent.click(inputRef.current);
        const slider = screen.getByRole('slider', { name: 'Opacity' });

        expect(api.current.getOverlay()).toContainElement(slider);
        fireEvent.change(slider, { target: { value: '0' } });
        expect(onChange.mock.lastCall[0].value).toBe('ff000000');
    });
});

const auraRectangle = (element, { left = 10, top = 10, width = 200, height = 100 } = {}) => jest.spyOn(element, 'getBoundingClientRect').mockReturnValue({ left, top, width, height, right: left + width, bottom: top + height, x: left, y: top });

describe('ColorPicker selected color', () => {
    it.each([
        ['hex', 'ff0000', '0000ff', '404080'],
        ['rgb', { r: 255, g: 0, b: 0 }, { r: 0, g: 0, b: 255 }, { r: 64, g: 64, b: 128 }],
        ['hsb', { h: 0, s: 100, b: 100 }, { h: 240, s: 100, b: 100 }, { h: 240, s: 50, b: 50 }]
    ])('emits %s values using the rendered selector and hue dimensions', (format, initial, blue, selected) => {
        const onChange = jest.fn();
        const { container } = render(<ColorPicker inline format={format} value={initial} onChange={onChange} />);
        const hue = container.querySelector('.p-colorpicker-hue');
        const selector = container.querySelector('.p-colorpicker-color-selector');

        auraRectangle(hue, { height: 180 });
        auraRectangle(selector, { top: 20 });
        fireEvent.mouseDown(hue, { clientY: 70 });
        fireEvent.mouseUp(document);
        expect(onChange.mock.calls[0][0].value).toEqual(blue);
        fireEvent.mouseDown(selector, { clientX: 110, clientY: 70 });
        fireEvent.mouseUp(document);
        expect(onChange.mock.calls[1][0].value).toEqual(selected);
        expect(onChange.mock.calls[1][0].target.value).toEqual(selected);
        expect(selector).toHaveStyle({ backgroundColor: 'rgb(0, 0, 255)' });
        const handle = container.querySelector('.p-colorpicker-color-handle');

        expect(handle).toHaveStyle({ left: '50%', top: '50%' });
    });

    it('updates the preview on hue selection without an onChange handler and preserves refs', () => {
        const api = React.createRef();
        const input = React.createRef();
        const { container } = render(<ColorPicker ref={api} inputRef={input} value="ff0000" />);

        fireEvent.click(input.current);
        const hue = api.current.getOverlay().querySelector('.p-colorpicker-hue');

        auraRectangle(hue, { height: 150 });
        fireEvent.mouseDown(hue, { clientY: 110 });
        fireEvent.mouseUp(document);
        expect(input.current).toHaveStyle({ backgroundColor: 'rgb(0, 255, 0)' });
        expect(api.current.getInput()).toBe(input.current);
        expect(api.current.getElement()).toBe(container.querySelector('.p-colorpicker'));
    });

    it('supports touch coordinates at zero without falling back to absent mouse data', () => {
        const onChange = jest.fn();
        const { container } = render(<ColorPicker inline value="ff0000" onChange={onChange} />);
        const selector = container.querySelector('.p-colorpicker-color-selector');

        auraRectangle(selector, { left: 0, top: 0, width: 240, height: 80 });
        fireEvent.touchStart(selector, { changedTouches: [{ clientX: 0, clientY: 0 }] });
        expect(onChange.mock.calls[0][0].value).toBe('ffffff');
        fireEvent.touchMove(selector, { changedTouches: [{ clientX: 120, clientY: 40 }] });
        fireEvent.touchEnd(selector);
        expect(onChange.mock.calls[1][0].value).toBe('804040');
    });

    it('updates the preview and handles on controlled value and defaultColor replacement', () => {
        const { container, rerender } = render(<ColorPicker value="ff0000" />);
        const input = container.querySelector('input');

        rerender(<ColorPicker value="0000ff" />);
        expect(input).toHaveStyle({ backgroundColor: 'rgb(0, 0, 255)' });
        rerender(<ColorPicker defaultColor="00ff00" />);
        expect(input).toHaveStyle({ backgroundColor: 'rgb(0, 255, 0)' });
        rerender(<ColorPicker defaultColor="0000ff" />);
        expect(input).toHaveStyle({ backgroundColor: 'rgb(0, 0, 255)' });
    });

    it('keeps disabled inline selectors from changing the value', () => {
        const onChange = jest.fn();
        const { container } = render(<ColorPicker inline disabled value="ff0000" onChange={onChange} />);
        const selector = container.querySelector('.p-colorpicker-color-selector');

        auraRectangle(selector);
        fireEvent.mouseDown(selector, { clientX: 50, clientY: 50 });
        expect(onChange).not.toHaveBeenCalled();
    });

    it('keeps an inline inputRef empty because inline mode has no preview input', () => {
        const input = React.createRef();
        const api = React.createRef();

        render(
            <React.StrictMode>
                <ColorPicker inline value="ff0000" ref={api} inputRef={input} />
            </React.StrictMode>
        );
        expect(input.current).toBeNull();
        expect(api.current.getInput()).toBeNull();
        expect(api.current.getOverlay().querySelector('.p-colorpicker-color-selector')).toHaveStyle({ backgroundColor: 'rgb(255, 0, 0)' });
    });
});
