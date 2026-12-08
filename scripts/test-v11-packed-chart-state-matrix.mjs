/* Installed Chart.js consumer: all documented plot families, canvas and lifecycle. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = [
    'import {createElement as h,useState} from "react";',
    'import {createRoot} from "react-dom/client";',
    'import {MantleProvider} from "@mantle-ui/react/api";',
    'import {Chart} from "@mantle-ui/react/chart";',
    'IMPORT_PRESET',
    'const config={theme:PRESET,cssTransition:false};',
    'const audit={refs:{},events:[],samples:{}};',
    'window.chartAudit=audit;',
    'const styles=document.createElement("style");',
    'styles.textContent="body{margin:0;background:#788397;color:#243148;font:16px/1.35 Arial,sans-serif} #charts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;width:930px;padding:14px;box-sizing:border-box} .example{box-sizing:border-box;min-width:0;height:204px;padding:8px} .example h2{margin:0 0 4px;font:600 16px Arial;line-height:20px} #charts.switched #chart-bar{--mantle-chart-theme-text-color:#a01a67;--mantle-chart-theme-primary-color:#b45512} #chart-tools{display:flex;gap:8px;padding:8px} #chart-tools button{appearance:none;box-sizing:border-box;background:#fff;color:#243148;border:1px solid #536781;padding:4px 8px} #chart-custom{--mantle-chart-theme-text-color:#23568c} .palette{min-height:1px}";',
    'document.head.append(styles);',
    'const figures=[',
    '    {id:"bar",type:"bar"}, {id:"horizontal",type:"bar",extra:{indexAxis:"y"}},',
    '    {id:"stacked",type:"bar",extra:{scales:{x:{stacked:true},y:{stacked:true}}},groups:true},',
    '    {id:"line",type:"line",extra:{scales:{y:{min:0,max:35}}}},',
    '    {id:"linestyles",type:"line",dataset:{pointStyle:"rectRot",tension:0.35,borderDash:[4,3],fill:true}},',
    '    {id:"multiaxis",type:"line",groups:true,dataset:{yAxisID:"east"},secondary:{yAxisID:"west"},extra:{scales:{east:{type:"linear",position:"left"},west:{type:"linear",position:"right",min:0,max:80,grid:{drawOnChartArea:false}}}}},',
    '    {id:"combo",type:"bar",groups:true,secondary:{type:"line"}},',
    '    {id:"pie",type:"pie"}, {id:"doughnut",type:"doughnut",extra:{cutout:"66%"}},',
    '    {id:"polar",type:"polarArea"}, {id:"radar",type:"radar"},',
    '    {id:"custom",type:"bar",override:true}, {id:"unstyled",type:"line",unstyled:true},',
    '    {id:"fallback",type:"line",fallback:true}',
    '];',
    'const makeData=({id,groups,dataset,secondary,unstyled},value=11)=>({labels:["Apr","May","Jun"],datasets:[',
    '    {label:"Series A",data:[value,19,15],...dataset,...(unstyled?{backgroundColor:"#54a685",borderColor:"#3c6b5b"}:{})},',
    '    ...(groups?[{label:"Series B",data:[20,10,26],...secondary}]:[])',
    ']});',
    'const originals=Object.fromEntries(figures.map(figure=>[figure.id,makeData(figure)]));',
    'const common={responsive:false,animation:false,devicePixelRatio:1};',
    'const allOptions=Object.fromEntries(figures.map(figure=>[figure.id,{...common, ...figure.extra, plugins:{title:{display:true,text:"Chart "+figure.id,...(figure.unstyled?{color:"#3c6b5b"}:{})},legend:{display:true}}, ...(figure.id==="bar"?{onClick:(event,active)=>audit.events.push(["click",active[0]?.index??null,event.type])}:{}), ...(figure.id==="custom"?{color:"#c1326b",plugins:{title:{display:true,text:"Explicit title",color:"#c1326b"},legend:false},scales:{x:{ticks:{color:()=>"#436d32"}}}}:{}), ...(figure.id==="fallback"?{responsive:true,maintainAspectRatio:false}:{})}]));',
    'const plugin={id:"audit-lifecycle",afterInit(chart){audit.events.push(["init",chart.id]);},afterDestroy(chart){audit.events.push(["destroy",chart.id]);}};',
    'const plugins=[plugin];',
    'const callbackById=Object.fromEntries(figures.map(({id})=>[id,ref=>{audit.refs[id]=ref;} ]));',
    'const pt={root:{"data-chart-part":"root"},canvas:{"data-chart-part":"canvas"}};',
    'function App(){',
    '    const [barData,setBarData]=useState(originals.bar),[mounted,setMounted]=useState(true),[wide,setWide]=useState(false);',
    '    function plot(figure){',
    '        const {id,type,fallback,unstyled}=figure;',
    '        if(id==="bar"&&!mounted){return null;}',
    '        const dt=id==="custom"&&config.theme?{theme:{textColor:"#23568c"}}:undefined;',
    '        const viewport=fallback&&wide?344:274;',
    '        return h("section",{className:"example",key:id,"data-plot":id},h("h2",null,id),',
    '            h(Chart,{id:"chart-"+id, type,data:id==="bar"?barData:originals[id],options:allOptions[id],',
    '                ref:callbackById[id],pt,dt,unstyled,width:String(viewport),height:"170",style:{width:viewport+"px",height:"170px"},',
    '                ...(id==="bar"?{plugins,ariaLabel:"Order volumes"}:{})},',
    '                fallback?h("span",{"data-table-fallback":true},"Monthly orders in table form"):null));',
    '    }',
    '    return h("main",null,h("div",{id:"chart-tools"},',
    '        h("button",{id:"data",onClick:()=>setBarData(makeData(figures[0],26))},"New data"),',
    '        h("button",{id:"mount",onClick:()=>setMounted(value=>!value)},"Toggle bar"),',
    '        h("button",{id:"resize",onClick:()=>setWide(value=>!value)},"Wider responsive chart")),',
    '        h("div",{id:"charts"},figures.map(plot)));',
    '}',
    'audit.read=(id)=>{',
    '    const api=audit.refs[id]; const chart=api?.getChart();',
    '    if(!chart){return null;}',
    '    const el=api.getElement(); const canvas=api.getCanvas();',
    '    const paint=document.createElement("canvas").getContext("2d");',
    '    const rgba=value=>{if(typeof value!=="string"){return null;}paint.clearRect(0,0,1,1);paint.fillStyle="#000000";paint.fillStyle=value;paint.fillRect(0,0,1,1);return Array.from(paint.getImageData(0,0,1,1).data);};',
    '    const context=canvas.getContext("2d"), image=context.getImageData(0,0,canvas.width,canvas.height).data;',
    '    let hash=2166136261, painted=0; for(let i=0;i<image.length;i+=4){if(image[i+3])painted++; hash=Math.imul(hash^(image[i]+(image[i+1]<<8)+(image[i+2]<<16)+(image[i+3]<<24)),16777619)>>>0;}',
    '    const css=getComputedStyle(el); const title=chart.options.plugins.title;',
    '    const hits=chart.getDatasetMeta(0).data.map(point=>[point.x,point.y]);',
    '    return {id:chart.id,pixels:painted,hash,width:canvas.width,height:canvas.height,title:rgba(title.color),cssText:rgba(css.getPropertyValue("--mantle-chart-theme-text-color").trim()),ink:rgba(chart.data.datasets[0].borderColor),begin:chart.data.datasets[0].data[0],hits,base64:api.getBase64Image().startsWith("data:image/png"),legendAbsent:api.generateLegend()==null,context:api.getCanvas()===canvas,instance:chart.canvas===canvas,classes:el.className,dataMarker:canvas.dataset.chartPart};',
    '};',
    'createRoot(document.getElementById("app")).render(h(MantleProvider,{themeMode:"controlled",value:config},h(App)));'
].join('\n');

const ids = ['bar', 'horizontal', 'stacked', 'line', 'linestyles', 'multiaxis', 'combo', 'pie', 'doughnut', 'polar', 'radar', 'custom', 'unstyled', 'fallback'];

async function verify(page, url, mode, scheme, theme) {
    const painted = {};
    const captures = {};
    const errors = [];
    let checks = 0;
    const pass = (predicate, label) => {
        checks++;
        assert.ok(predicate, label);
    };
    const call = (id) => page.evaluate((name) => window.chartAudit.read(name), id);
    const chart = (id) => page.locator('#chart-' + id + ' canvas');
    const chartReady = (id) => page.waitForFunction((name) => window.chartAudit?.refs[name]?.getChart()?.getDatasetMeta(0).data.length === 3, id);
    const frame = () =>
        page.evaluate(async () => {
            await document.fonts.ready;
            await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        });
    const digest = async (id, locator) => {
        if (!process.env.MANTLE_TEST_SCREENSHOTS) {
            return;
        }
        const dir = process.env.MANTLE_TEST_SCREENSHOTS;
        await mkdir(dir, { recursive: true });
        const file = join(dir, [theme, mode, scheme, id].join('-') + '.png');
        const png = await locator.screenshot({ path: file, animations: 'disabled', caret: 'hide' });
        captures[id] = { file, sha: createHash('sha256').update(png).digest('hex') };
    };
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    await page.waitForFunction((names) => names.every((name) => window.chartAudit?.refs[name]?.getChart()?.getDatasetMeta(0).data.length === 3), ids);
    await page.evaluate(() => {
        const css = getComputedStyle(document.getElementById('chart-bar'));
        const board = document.getElementById('charts');
        board.style.backgroundColor = css.getPropertyValue('--mantle-chart-theme-background-color').trim() || css.getPropertyValue('--mantle-content-background').trim() || '#fff';
        board.style.color = css.getPropertyValue('--mantle-chart-theme-text-color').trim() || css.getPropertyValue('--mantle-text-color').trim() || '#243148';
    });
    await frame();
    for (const id of ids) {
        const { id: handle, ...state } = await call(id);
        painted[id] = state;
        pass(state.pixels > 100 && state.width > 0 && state.height > 0, id + ' Chart.js draws a nonempty canvas');
        pass(state.context && state.instance && state.base64 && state.legendAbsent, id + ' imperative exported renderer/PNG');
        pass(state.dataMarker === 'canvas', id + ' authored canvas pass-through');
        if (!['custom', 'unstyled'].includes(id)) {
            pass(JSON.stringify(state.title) === JSON.stringify(state.cssText) && Boolean(state.title), id + ' default renderer title pigment follows installed token');
        }
    }
    pass(painted.unstyled.classes === '', 'unstyled leaves the wrapper style class off');
    pass(JSON.stringify(painted.unstyled.title) === JSON.stringify([60, 107, 91, 255]), 'unstyled explicit Chart.js title pigment retained');
    pass(JSON.stringify(painted.custom.title) === JSON.stringify([193, 50, 107, 255]), 'explicit Chart.js pigment wins over theme');
    pass(JSON.stringify(painted.custom.cssText) === JSON.stringify([35, 86, 140, 255]), 'CSS and per-instance dt can both override renderer text');
    pass((await page.getByRole('img', { name: 'Order volumes', exact: true }).count()) === 1, 'canvas accessible name override');
    pass((await page.getByRole('img', { name: 'Chart doughnut', exact: true }).count()) === 1, 'title falls back to canvas name');
    pass((await chart('fallback').getAttribute('role')) === null && (await page.locator('[data-table-fallback]').count()) === 1, 'custom fallback markup preserved');
    await digest('catalog', page.locator('#charts'));
    const barBefore = await call('bar');
    const point = await page.evaluate(() => {
        const ref = window.chartAudit.refs.bar;
        const instance = ref.getChart(),
            target = instance.getDatasetMeta(0).data[0];
        const rect = ref.getCanvas().getBoundingClientRect();
        return [rect.left + target.x, rect.top + (target.y + target.base) / 2];
    });
    await page.mouse.move(...point);
    await page.waitForFunction(() => window.chartAudit.refs.bar.getChart().tooltip.getActiveElements().length === 1);
    await digest('tooltip', page.locator('#chart-bar'));
    await page.mouse.click(...point);
    pass((await page.waitForFunction(() => window.chartAudit.events.some((e) => e[0] === 'click' && e[1] === 0))) !== null, 'onClick receives the actual first bar');
    const legend = await page.evaluate(() => {
        const ref = window.chartAudit.refs.bar;
        const hit = ref.getChart().legend.legendHitBoxes[0];
        const rect = ref.getCanvas().getBoundingClientRect();
        return [rect.left + hit.left + hit.width / 2, rect.top + hit.top + hit.height / 2];
    });
    await page.mouse.click(...legend);
    await page.waitForFunction(() => !window.chartAudit.refs.bar.getChart().isDatasetVisible(0));
    await digest('hidden-series', page.locator('#chart-bar'));
    await page.mouse.click(...legend);
    await page.waitForFunction(() => window.chartAudit.refs.bar.getChart().isDatasetVisible(0));
    await paintMutation();
    async function paintMutation() {
        await page.locator('#charts').evaluate((board) => board.classList.add('switched'));
        await page.waitForFunction(() => JSON.stringify(window.chartAudit.read('bar').title) === '[160,26,103,255]');
        const switched = await call('bar');
        pass(switched.id === barBefore.id && switched.hash !== barBefore.hash, 'CSS theme refresh redraws without remounting renderer');
        pass(JSON.stringify(switched.ink) === JSON.stringify([180, 85, 18, 255]), 'live dataset palette follows renderer tokens');
        await page.locator('#charts').evaluate((board) => board.classList.remove('switched'));
        await page.waitForFunction((original) => JSON.stringify(window.chartAudit.read('bar').title) === JSON.stringify(original), barBefore.title);
    }
    await page.locator('#data').click();
    await page.waitForFunction(() => window.chartAudit.read('bar')?.begin === 26);
    const changed = await call('bar');
    pass(changed.hash !== barBefore.hash && changed.id !== barBefore.id, 'React data update recreates renderer and repaints');
    pass(await page.evaluate((id) => window.chartAudit.events.some((e) => e[0] === 'destroy' && e[1] === id), barBefore.id), 'old canvas renderer destroyed');
    await page.locator('#resize').click();
    await page.waitForFunction(() => window.chartAudit.read('fallback').width > 300);
    pass((await call('fallback')).width > 300, 'responsive canvas width follows wrapper');
    await page.locator('#mount').click();
    await chart('bar').waitFor({ state: 'detached' });
    pass(await page.evaluate((id) => window.chartAudit.events.some((e) => e[0] === 'destroy' && e[1] === id), changed.id), 'unmount cleans Chart.js instance');
    await page.locator('#mount').click();
    await chartReady('bar');
    pass((await call('bar')).begin === 26, 'remounted chart receives current application model');
    pass(!errors.length, 'no browser errors: ' + errors.join('; '));
    return { painted, captures, checks };
}

const rows = await runPackedAuraBrowser({ fixture, verify, name: 'chart-state-matrix', useInstalledPackage: true, pageOptions: { viewport: { width: 1000, height: 1080 }, deviceScaleFactor: 1 } });
const diff = [];
const shots = [];
for (const row of rows.filter((r) => r.mode === 'static')) {
    const next = rows.find((i) => i.theme === row.theme && i.scheme === row.scheme && i.mode === 'runtime');
    assert.ok(next);
    for (const [id, value] of Object.entries(row.painted)) {
        if (JSON.stringify(value) !== JSON.stringify(next.painted[id])) diff.push({ theme: row.theme, scheme: row.scheme, id, static: value, runtime: next.painted[id] });
    }
    for (const [id, shot] of Object.entries(row.captures)) {
        const other = next.captures[id];
        shots.push({ theme: row.theme, scheme: row.scheme, id, exact: shot.sha === other.sha, files: [shot.file, other.file] });
    }
}
const summary = { count: rows.length, checks: rows.reduce((n, r) => n + r.checks, 0), diff, shots };
if (process.env.MANTLE_TEST_OUTPUT) await writeFile(process.env.MANTLE_TEST_OUTPUT + '.summary.json', JSON.stringify(summary, null, 2));
console.log(JSON.stringify({ contexts: summary.count, checks: summary.checks, paintDiffs: diff.length, pairs: shots.length, exact: shots.filter((shot) => shot.exact).length }));
