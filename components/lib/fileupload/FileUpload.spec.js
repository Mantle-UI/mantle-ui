import '@testing-library/jest-dom';
import React from 'react';
import { fireEvent, render } from '@testing-library/react';
import { MantleProvider } from '../api/Api';
import { FileUpload } from './FileUpload';

function file(name) {
    return new File(['contents'], name, { type: 'text/plain' });
}

function setup(props = {}) {
    const ref = React.createRef();
    const onSelect = jest.fn();
    const { container } = render(
        <MantleProvider>
            <FileUpload ref={ref} onSelect={onSelect} {...props} />
        </MantleProvider>
    );
    const choose = (...files) => fireEvent.change(ref.current.getInput(), { target: { files } });
    const drop = (...files) => fireEvent.drop(container.querySelector('.p-fileupload-content'), { dataTransfer: { files } });

    return { choose, drop, onSelect, getFiles: () => ref.current.getFiles() };
}

describe('FileUpload selection', () => {
    const originalCreateObjectURL = URL.createObjectURL;

    beforeEach(() => {
        URL.createObjectURL = jest.fn(() => 'blob:test');
    });

    afterEach(() => {
        if (originalCreateObjectURL) {
            URL.createObjectURL = originalCreateObjectURL;
        } else {
            delete URL.createObjectURL;
        }
    });

    test('a single drop replaces a file previously selected using the picker', () => {
        const { choose, drop, getFiles, onSelect } = setup();
        const first = file('first.txt');
        const second = file('second.txt');

        choose(first);
        drop(second);

        expect(getFiles()).toEqual([second]);
        expect(onSelect).toHaveBeenLastCalledWith(expect.objectContaining({ files: [second] }));
    });

    test('successive single drops replace the previous selection', () => {
        const { drop, getFiles, onSelect } = setup();
        const first = file('first.txt');
        const second = file('second.txt');

        drop(first);
        drop(second);

        expect(getFiles()).toEqual([second]);
        expect(onSelect).toHaveBeenCalledTimes(2);
    });

    test('single mode ignores empty drops and drops containing several files', () => {
        const { drop, getFiles, onSelect } = setup();
        const first = file('first.txt');

        drop(first);
        drop();
        drop(file('second.txt'), file('third.txt'));

        expect(getFiles()).toEqual([first]);
        expect(onSelect).toHaveBeenCalledTimes(1);
    });

    test('multiple mode continues accumulating unique files', () => {
        const { choose, drop, getFiles, onSelect } = setup({ multiple: true });
        const first = file('first.txt');
        const second = file('second.txt');

        choose(first);
        drop(first, second);

        expect(getFiles()).toEqual([first, second]);
        expect(onSelect).toHaveBeenLastCalledWith(expect.objectContaining({ files: [first, second] }));
    });

    test('honors a consumer veto when dropping a replacement', () => {
        const { choose, drop, getFiles, onSelect } = setup({ onBeforeDrop: () => false });
        const first = file('first.txt');

        choose(first);
        drop(file('second.txt'));

        expect(getFiles()).toEqual([first]);
        expect(onSelect).toHaveBeenCalledTimes(1);
    });

    test('honors the single-file limit when a replacement is dropped', () => {
        const { choose, drop, getFiles, onSelect } = setup({ fileLimit: 1 });
        const first = file('first.txt');

        choose(first);
        drop(file('second.txt'));

        expect(getFiles()).toEqual([first]);
        expect(onSelect).toHaveBeenCalledTimes(1);
    });
});
