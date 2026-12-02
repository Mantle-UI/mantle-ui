import * as React from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { MantleProvider } from '../../components/lib/api/Api';
import { Calendar } from '../../components/lib/calendar/Calendar';
import { Dialog } from '../../components/lib/dialog/Dialog';
import { Dropdown } from '../../components/lib/dropdown/Dropdown';
import { Aura, definePreset } from '../../components/lib/themes/themes';

const results = [];
const root = createRoot(document.getElementById('app'));
const report = document.getElementById('portal-theme-test-results');
const open = window.open;
let popup;
let mounts = 0;
let hideCount = 0;
let detachCount = 0;
let attachCount = 0;
let showCount = 0;
const dialogRef = React.createRef();
const dropdownRef = React.createRef();
const theme = {
    preset: definePreset(Aura, {
        semantic: { colorScheme: { light: { overlay: { background: '#112233' } }, dark: { overlay: { background: '#223344' } } } }
    }),
    options: { darkModeSelector: '.app-dark' }
};

const settle = () => new Promise((resolve) => setTimeout(resolve, 70));
const assert = (label, condition) => {
    if (!condition) {
        throw new Error(label);
    }

    results.push(label);
};
const click = (node) => flushSync(() => node.click());
const query = (label, doc = document) => doc.querySelector(`button[aria-label="${label}"]`);

function Content() {
    const [count, setCount] = React.useState(0);
    const [option, setOption] = React.useState(null);
    const [text, setText] = React.useState('');
    const [nestedVisible, setNestedVisible] = React.useState(false);

    React.useEffect(() => {
        mounts++;
    }, []);

    return (
        <>
            <button id="counter" onClick={() => setCount(count + 1)}>
                {count}
            </button>
            <input id="uncontrolled" defaultValue="initial" />
            <input id="file" type="file" />
            <input id="controlled" value={text} onChange={(event) => setText(event.target.value)} />
            <output id="typed">{text}</output>
            <div id="scroller" style={{ height: 40, overflow: 'auto' }}>
                <div style={{ height: 200 }}>Scrollable</div>
            </div>
            <Calendar inputId="nested-date" showOnFocus showIcon />
            <button id="open-nested" onClick={() => setNestedVisible(true)}>
                Open nested dialog
            </button>
            <Dialog id="nested-dialog" header="Nested dialog" visible={nestedVisible} onHide={() => setNestedVisible(false)}>
                <input id="nested-input" />
            </Dialog>
            <Dropdown ref={dropdownRef} id="nested-dropdown" value={option} options={['First choice', 'Second choice']} onChange={(event) => setOption(event.value)} />
        </>
    );
}

const render = (visible = true, closable = true, provider = true) => {
    const dialog = (
        <Dialog ref={dialogRef} id="detachable" header="Detachable test" visible={visible} detachable closable={closable} blockScroll onDetach={() => detachCount++} onAttach={() => attachCount++} onShow={() => showCount++} onHide={() => hideCount++}>
            <Content />
        </Dialog>
    );

    flushSync(() => root.render(provider ? <MantleProvider value={{ theme, cssTransition: false }}>{dialog}</MantleProvider> : dialog));
};

window.open = (...args) => {
    popup = open.apply(window, args);

    return popup;
};

const run = async () => {
    render();
    await settle();
    const dialog = dialogRef.current.getElement();
    const input = document.getElementById('uncontrolled');
    const file = document.getElementById('file');
    const scroller = document.getElementById('scroller');
    const counter = document.getElementById('counter');

    input.value = 'unsaved edit';
    const files = new DataTransfer();

    files.items.add(new File(['hello'], 'example.txt'));
    file.files = files.files;
    scroller.scrollTop = 90;
    click(counter);

    let detach = query('Detach dialog');

    assert('modal initially blocks the opener scroll', document.body.classList.contains('p-overflow-hidden'));
    click(detach);
    await settle();
    assert('real browser popup opened', popup && !popup.closed);
    assert('React kept the same dialog, input and file elements', dialogRef.current.getElement() === dialog && input.ownerDocument === popup.document && file.ownerDocument === popup.document);
    assert('uncontrolled value survived detach', input.value === 'unsaved edit');
    assert('file selection survived detach', file.files[0]?.name === 'example.txt');
    assert(`scroll survived detach (got ${scroller.scrollTop})`, scroller.scrollTop === 90);
    assert('component mounted only once', mounts === 1 && showCount === 1);
    assert('detached modal stopped blocking the opener', !document.body.classList.contains('p-overflow-hidden') && !dialog.hasAttribute('aria-modal'));
    assert('popup title is set', popup.document.title === 'Detachable test');
    assert('Aura light tokens render in the popup', popup.getComputedStyle(dialog).backgroundColor === 'rgb(17, 34, 51)');
    document.documentElement.classList.add('app-dark');
    await settle();
    assert('Aura changes from light to dark while detached', popup.getComputedStyle(dialog).backgroundColor === 'rgb(34, 51, 68)');

    click(popup.document.getElementById('counter'));
    assert('React state and click handlers work in the popup', counter.textContent === '2');
    const controlled = popup.document.getElementById('controlled');
    const setValue = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;

    controlled.focus();
    flushSync(() => {
        setValue.call(controlled, 'typed in popup');
        controlled.dispatchEvent(new popup.InputEvent('input', { bubbles: true, inputType: 'insertText', data: 'typed in popup' }));
    });
    assert('React input change events work in the popup', popup.document.getElementById('typed').textContent === 'typed in popup');

    click(dropdownRef.current.getElement());
    await settle();
    const choice = popup.document.querySelector('[role=option]');

    assert('nested dropdown opens in the popup, not the opener', !!choice && !document.querySelector('[role=option]'));
    click(choice);
    await settle();
    assert('nested dropdown selection works in the popup', dropdownRef.current.getElement().textContent.includes('First choice'));

    const escape = (node) => {
        const view = node.ownerDocument.defaultView;

        flushSync(() => node.dispatchEvent(new view.KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true, cancelable: true })));
    };

    click(popup.document.querySelector('.p-datepicker-trigger'));
    await settle();
    assert('Calendar opens only in the popup document', !!popup.document.querySelector('.p-datepicker') && !document.querySelector('.p-datepicker'));
    escape(popup.document.getElementById('nested-date'));
    await settle();
    assert('first Escape dismisses Calendar and leaves the parent Dialog open', !popup.document.querySelector('.p-datepicker') && hideCount === 0);

    click(popup.document.getElementById('open-nested'));
    await settle();
    const nestedInput = popup.document.getElementById('nested-input');
    assert('nested Dialog opens only in the popup document', !!nestedInput && !document.getElementById('nested-input'));
    escape(nestedInput);
    await settle();
    assert('first Escape closes nested Dialog but does not close its parent', !popup.document.getElementById('nested-dialog') && hideCount === 0);

    escape(document.body);
    assert('Escape in the opener does not hide the detached dialog', hideCount === 0);
    escape(popup.document.getElementById('uncontrolled'));
    assert('Escape in the popup reaches onHide', hideCount === 1);
    hideCount = 0;

    click(query('Attach dialog', popup.document));
    await settle();
    assert(
        'reattach closed the popup and retained the live content',
        popup.closed && input.ownerDocument === document && input.value === 'unsaved edit' && counter.textContent === '2' && file.files[0]?.name === 'example.txt' && scroller.scrollTop === 90 && mounts === 1
    );
    assert('reattach restores focus and opener modality', document.activeElement === detach && document.body.classList.contains('p-overflow-hidden'));

    window.open = () => null;
    click(detach);
    assert('lifecycle callbacks only ran for actual detach and attach', detachCount === 1 && attachCount === 1);
    assert('blocked popup leaves the original dialog and its state in place', input.ownerDocument === document && input.isConnected && query('Detach dialog') === detach);
    window.open = (...args) => (popup = open.apply(window, args));
    click(detach);
    await settle();
    popup.close();
    await settle();
    assert('native popup close calls onHide once, not onAttach', popup.closed && hideCount === 1 && attachCount === 1 && detachCount === 2);
    hideCount = 0;
    detach = query('Detach dialog');
    render(true, false);
    click(detach);
    await settle();
    assert('non-closable dialog still offers reattach but no close icon', !!query('Attach dialog', popup.document) && !query('Close', popup.document));
    render(false, false);
    await settle();
    assert('hiding the dialog closes its popup', popup.closed);

    render(true, true, false);
    await new Promise((resolve) => setTimeout(resolve, 200));
    click(query('Detach dialog'));
    await settle();
    assert('detaching without MantleProvider is supported', !!query('Attach dialog', popup.document));
    click(dropdownRef.current.getElement());
    await settle();
    assert('nested dropdown works without MantleProvider', !!popup.document.querySelector('[role=option]'));
    click(popup.document.querySelector('[role=option]'));
    flushSync(() => root.unmount());
    assert('unmounting the dialog closes its popup', popup.closed);

    const controlledRoot = createRoot(document.getElementById('app'));
    const requests = [];
    let controlledDetaches = 0;
    let controlledAttaches = 0;
    let allowRequests = false;
    let setDetached;
    let setVisible;

    function ControlledDialog() {
        const [detached, setDetachedValue] = React.useState(false);
        const [visible, setVisibleValue] = React.useState(true);

        setDetached = setDetachedValue;
        setVisible = setVisibleValue;

        return (
            <MantleProvider value={{ theme, cssTransition: false }}>
                <Dialog
                    header="Controlled popup"
                    visible={visible}
                    detachable
                    detached={detached}
                    onDetachedChange={(next) => {
                        requests.push(next);

                        if (allowRequests) {
                            setDetachedValue(next);
                        }
                    }}
                    onDetach={() => controlledDetaches++}
                    onAttach={() => controlledAttaches++}
                    onHide={() => setVisibleValue(false)}
                >
                    <input id="controlled-popup-draft" defaultValue="Keep this draft" />
                </Dialog>
            </MantleProvider>
        );
    }

    flushSync(() => controlledRoot.render(<ControlledDialog />));
    await settle();
    const draft = document.getElementById('controlled-popup-draft');

    click(query('Detach dialog'));
    await settle();
    assert('controlled false vetoes detach and closes the unused popup', popup.closed && draft.ownerDocument === document && requests[0] === true && controlledDetaches === 0);
    allowRequests = true;
    click(query('Detach dialog'));
    await settle();
    assert('controlled true moves the exact draft into the reserved popup', popup.document.getElementById(draft.id) === draft && controlledDetaches === 1);
    allowRequests = false;
    click(query('Attach dialog', popup.document));
    await settle();
    assert('controlled true vetoes an attach request', !popup.closed && requests[2] === false && controlledAttaches === 0);
    flushSync(() => setDetached(false));
    await settle();
    assert('programmatic controlled false reattaches the existing draft', popup.closed && document.getElementById(draft.id) === draft && controlledAttaches === 1);
    window.open = () => null;
    flushSync(() => setDetached(true));
    await settle();
    assert('blocked programmatic detach leaves the current draft attached', document.getElementById(draft.id) === draft && controlledDetaches === 1 && requests.length === 3);
    window.open = (...args) => (popup = open.apply(window, args));
    allowRequests = true;
    click(query('Detach dialog'));
    await settle();
    assert('a click can retry after a blocked programmatic attempt', !popup.closed && popup.document.getElementById(draft.id) === draft && controlledDetaches === 2);
    popup.close();
    await settle();
    assert('native close reports false and lets the owner hide the dialog', requests.at(-1) === false && !document.getElementById(draft.id) && controlledAttaches === 1);
    flushSync(() => setVisible(true));
    await settle();
    assert('reopening controlled Dialog after native close stays attached', !!document.getElementById(draft.id) && popup.closed);
    click(query('Detach dialog'));
    await settle();
    allowRequests = false;
    const dialogCloseCount = requests.length;

    click(query('Close', popup.document));
    await settle();
    assert('closing with the Dialog X reports the end of detachment exactly once', popup.closed && requests.length === dialogCloseCount + 1 && requests.at(-1) === false);
    flushSync(() => setVisible(true));
    await settle();
    assert('Dialog X reopens attached even when controlled state still says detached', popup.closed && !!document.getElementById(draft.id));

    allowRequests = true;
    click(query('Detach dialog'));
    await settle();
    assert('the detach button still works after reopening', !popup.closed && !!popup.document.getElementById(draft.id));
    flushSync(() => setVisible(false));
    await settle();
    flushSync(() => setVisible(true));
    await settle();
    assert('hiding a detached Dialog from the app also resets it for the next open', popup.closed && requests.at(-1) === false && !!document.getElementById(draft.id));
    flushSync(() => controlledRoot.unmount());
};

run().then(
    () => {
        report.textContent = JSON.stringify({ passed: true, assertions: results });
    },
    (error) => {
        report.textContent = JSON.stringify({ passed: false, error: error.message, assertions: results });
    }
);
