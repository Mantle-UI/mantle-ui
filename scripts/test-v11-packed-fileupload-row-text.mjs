/* Screenshot regression for FileUpload row text actions and upload-specific filled tokens. */
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const directory = process.env.MANTLE_TEST_SCREENSHOTS;

assert.ok(directory, 'Set MANTLE_TEST_SCREENSHOTS to an evidence directory');
await mkdir(directory, { recursive: true });

const fixture = `
import {createElement as h} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {FileUpload} from '@mantle-ui/react/fileupload';
import {Button} from '@mantle-ui/react/button';
import {TimesIcon} from '@mantle-ui/react/icons/times';
IMPORT_PRESET
const css=document.createElement('style');css.textContent='body{margin:0;font:16px system-ui}.fixture{padding:24px;width:810px}.reference{padding:16px;margin-top:12px}.basic{margin-top:12px}.fixture h1{margin-top:0}.section{margin-top:14px}';document.head.append(css);
const overrides={'--mantle-fileupload-button-background':'#5941a9','--mantle-fileupload-button-hover-background':'#452494'};
const app=h('main',{className:'fixture'},h('h1',null,'FileUpload row actions'),
 h('section',{id:'standard'},h(FileUpload,{mode:'advanced',name:'example',multiple:true})),
 h('div',{className:'reference'},h(Button,{id:'reference',icon:h(TimesIcon),text:true,rounded:true,severity:'danger','aria-label':'Standalone danger text action'})),
 h('section',{className:'basic',id:'basic'},h(FileUpload,{mode:'basic',chooseLabel:'Basic choose'})),
 h('section',{className:'section',id:'custom'},h(FileUpload,{style:overrides,mode:'advanced',name:'custom',itemTemplate:()=>h(Button,{id:'custom-filled',label:'Custom filled row action'})})));
createRoot(document.querySelector('#app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false,ripple:false}},app));
`;

const paint = (locator) =>
    locator.evaluate((element) => {
        const styles = getComputedStyle(element);
        const box = element.getBoundingClientRect();
        const icon = element.querySelector('svg');

        const inheritedColor = (token) => {
            const probe = document.createElement('span');

            probe.style.backgroundColor = 'var(--mantle-fileupload-button-' + token + ')';
            element.append(probe);
            const color = getComputedStyle(probe).backgroundColor;

            probe.remove();

            return color;
        };

        return {
            background: styles.backgroundColor,
            border: styles.borderColor,
            ink: getComputedStyle(icon || element).color,
            outline: styles.outline,
            shadow: styles.boxShadow,
            radius: styles.borderRadius,
            width: box.width,
            height: box.height,
            uploadBackground: inheritedColor('background'),
            uploadHover: inheritedColor('hover-background')
        };
    });
const luminance = (rgb) =>
    rgb
        .slice(0, 3)
        .map((channel) => channel / 255)
        .map((channel) => (channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4))
        .reduce((sum, channel, index) => sum + channel * [0.2126, 0.7152, 0.0722][index], 0);

const ratio = (ink, background) => {
    const [low, high] = [luminance(ink), luminance(background)].sort((a, b) => a - b);

    return Math.round(100 * ((high + 0.05) / (low + 0.05))) / 100;
};

async function paintedContrast(page, buffer, locator) {
    const box = await locator.boundingBox();
    const icon = await locator.locator('svg').boundingBox();

    assert.ok(box && icon, 'The rendered action and its glyph must be visible.');

    const [ink, background] = await page.evaluate(
        async ({ screenshot, box, icon }) => {
            const image = new Image();

            image.src = 'data:image/png;base64,' + screenshot;
            await image.decode();
            const canvas = document.createElement('canvas');

            canvas.width = image.width;
            canvas.height = image.height;
            const context = canvas.getContext('2d');

            context.drawImage(image, 0, 0);
            const read = (x, y) => Array.from(context.getImageData(Math.floor(x), Math.floor(y), 1, 1).data).slice(0, 3);

            return [read(icon.x + icon.width / 2, icon.y + icon.height / 2), read(box.x + box.width * 0.55, box.y + box.height * 0.22)];
        },
        { screenshot: buffer.toString('base64'), box, icon }
    );

    return { ink, background, ratio: ratio(ink, background) };
}

async function verify(page, url, mode, scheme, theme) {
    const png = async (label) => {
        const file = [theme, mode, scheme, label].join('-') + '.png';
        const buffer = await page.screenshot({ path: join(directory, file) });

        return { file, buffer };
    };

    const stop = process.env.MANTLE_TEST_FILEUPLOAD_TEXT_OBSERVE === '1';
    const screenshots = [];
    const findings = [];
    const data = (name) => ({ name, mimeType: 'text/plain', buffer: Buffer.from('local fixture only') });

    await page.goto(url);
    const standard = page.locator('#standard');
    const custom = page.locator('#custom');

    await standard.locator('input[type=file]').setInputFiles(data('standard.txt'));
    await custom.locator('input[type=file]').setInputFiles(data('custom.txt'));
    const row = standard.locator('.p-fileupload-row button.p-button-danger');
    const standalone = page.locator('#reference');
    const filled = custom.locator('#custom-filled');

    await row.waitFor();
    await filled.waitFor();
    await page.locator('.reference').evaluate((host) => {
        host.style.backgroundColor = getComputedStyle(document.querySelector('#standard .p-fileupload-content')).backgroundColor;
    });

    const standardControls = [
        standard.locator('.p-fileupload-buttonbar .p-fileupload-choose'),
        standard.getByRole('button', { name: 'Upload', exact: true }),
        standard.getByRole('button', { name: 'Cancel', exact: true }),
        page.locator('#basic .p-fileupload-choose')
    ];
    const controls = [];

    for (const control of standardControls) {
        const rest = await paint(control);

        await control.hover();
        const hovered = await paint(control);

        assert.equal(rest.background, rest.uploadBackground);
        assert.equal(hovered.background, hovered.uploadHover);
        controls.push({ rest: rest.background, hover: hovered.background });
    }

    assert.equal((await paint(filled)).background, 'rgb(89, 65, 169)');
    await filled.hover();
    assert.equal((await paint(filled)).background, 'rgb(69, 36, 148)');
    const customToolbar = await paint(custom.locator('.p-fileupload-buttonbar .p-fileupload-choose'));

    assert.equal(customToolbar.background, 'rgb(89, 65, 169)');
    await page.mouse.move(960, 680);

    const states = [];
    const locators = { row, standalone };

    for (const phase of ['rest', 'hover', 'pressed']) {
        const painted = {};

        for (const [name, locator] of Object.entries(locators)) {
            if (phase !== 'rest') {
                await locator.hover();
            }

            if (phase === 'pressed') {
                await page.mouse.down();
                assert.ok(await locator.evaluate((element) => element.matches(':active')));
            }

            const { file, buffer } = await png(name + '-' + phase);

            screenshots.push(file);
            painted[name] = { style: await paint(locator), pixels: await paintedContrast(page, buffer, locator) };
            await page.mouse.move(960, 680);

            if (phase === 'pressed') {
                await page.mouse.up();
            }
        }

        for (const property of ['background', 'border', 'ink', 'radius', 'width', 'height']) {
            if (painted.row.style[property] !== painted.standalone.style[property]) {
                findings.push({ phase, property, row: painted.row.style[property], standalone: painted.standalone.style[property] });
            }
        }

        if (JSON.stringify(painted.row.pixels) !== JSON.stringify(painted.standalone.pixels)) {
            findings.push({ phase, difference: 'painted pixels differ', row: painted.row.pixels, standalone: painted.standalone.pixels });
        }

        states.push({ phase, ...painted });
    }

    await row.click();
    assert.equal(await standard.locator('.p-fileupload-row').count(), 0, 'Removing a pending file still works.');
    const { file } = await png('pending-removed');

    screenshots.push(file);

    return { controls, states, findings, screenshots, observe: stop };
}

const report = await runPackedAuraBrowser({ fixture, verify, name: 'fileupload-row-text', pageOptions: { viewport: { width: 990, height: 714 } } });
const findings = report.flatMap(({ theme, mode, scheme, findings }) => findings.map((finding) => ({ theme, mode, scheme, ...finding })));

process.stdout.write(JSON.stringify({ contexts: report.length, screenshots: report.reduce((total, row) => total + row.screenshots.length, 0), findings }) + '\n');

if (!report[0]?.observe) {
    assert.deepEqual(findings, [], 'A FileUpload row text action must keep standard danger text Button appearance in every state.');
}
