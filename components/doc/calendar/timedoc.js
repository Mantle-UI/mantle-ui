import { DocSectionCode } from '@/components/doc/common/docsectioncode';
import { DocSectionText } from '@/components/doc/common/docsectiontext';
import { Calendar } from '@/components/lib/calendar/Calendar';
import { useState } from 'react';

export function TimeDoc(props) {
    const [datetime12h, setDateTime12h] = useState(null);
    const [datetime24h, setDateTime24h] = useState(null);
    const [time, setTime] = useState(null);

    const code = {
        basic: `
<Calendar value={datetime12h} onChange={(e) => setDateTime12h(e.value)} showTime hourFormat="12" />
<Calendar value={datetime24h} onChange={(e) => setDateTime24h(e.value)} showTime hourFormat="24" />
<Calendar value={time} onChange={(e) => setTime(e.value)} timeOnly showSeconds showMillisec />
        `,
        javascript: `
import React, { useState } from "react";
import { Calendar } from '@mantle-ui/react/calendar';

export default function TimeDemo() {
    const [datetime12h, setDateTime12h] = useState(null);
    const [datetime24h, setDateTime24h] = useState(null);
    const [time, setTime] = useState(null);

    return (
        <div className="card flex flex-wrap gap-3 p-fluid">
            <div className="flex-auto">
                <label htmlFor="calendar-12h" className="font-bold block mb-2">
                    12h Format
                </label>
                <Calendar id="calendar-12h" value={datetime12h} onChange={(e) => setDateTime12h(e.value)} showTime hourFormat="12" />
            </div>
            <div className="flex-auto">
                <label htmlFor="calendar-24h" className="font-bold block mb-2">
                    24h Format
                </label>
                <Calendar id="calendar-24h" value={datetime24h} onChange={(e) => setDateTime24h(e.value)} showTime hourFormat="24" />
            </div>
            <div className="flex-auto">
                <label htmlFor="calendar-timeonly" className="font-bold block mb-2">
                    Time Only
                </label>
                <Calendar id="calendar-timeonly" value={time} onChange={(e) => setTime(e.value)} timeOnly showSeconds showMillisec />
            </div>
        </div>
    )
}
        `,
        typescript: `
import React, { useState } from "react";
import { Calendar} from '@mantle-ui/react/calendar';
import { Nullable } from "@mantle-ui/react/ts-helpers";

export default function TimeDemo() {
    const [datetime12h, setDateTime12h] = useState<Nullable<Date>>(null);
    const [datetime24h, setDateTime24h] = useState<Nullable<Date>>(null);
    const [time, setTime] = useState<Nullable<Date>>(null);

    return (
        <div className="card flex flex-wrap gap-3 p-fluid">
            <div className="flex-auto">
                <label htmlFor="calendar-12h" className="font-bold block mb-2">
                    12h Format
                </label>
                <Calendar id="calendar-12h" value={datetime12h} onChange={(e) => setDateTime12h(e.value)} showTime hourFormat="12" />
            </div>
            <div className="flex-auto">
                <label htmlFor="calendar-24h" className="font-bold block mb-2">
                    24h Format
                </label>
                <Calendar id="calendar-24h" value={datetime24h} onChange={(e) => setDateTime24h(e.value)} showTime hourFormat="24" />
            </div>
            <div className="flex-auto">
                <label htmlFor="calendar-timeonly" className="font-bold block mb-2">
                    Time Only
                </label>
                <Calendar id="calendar-timeonly" value={time} onChange={(e) => setTime(e.value)} timeOnly showSeconds showMillisec />
            </div>
        </div>
    )
}
        `
    };

    return (
        <>
            <DocSectionText {...props}>
                <p>
                    Enable <i>showTime</i> to display a time picker and use <i>hourFormat</i> to choose 12- or 24-hour time. With <i>timeOnly</i>, the date section is hidden. Use <i>showSeconds</i> and <i>showMillisec</i> to show those fields.
                </p>
                <p>
                    Type directly into any time field, or adjust it with its arrow buttons. Press Enter or leave the field to apply the edit. Escape cancels an edit, and empty or invalid entries leave the previous time in place. Step settings apply
                    to the arrow buttons, not to values you type.
                </p>
            </DocSectionText>
            <div className="card flex flex-wrap gap-3 p-fluid">
                <div className="flex-auto">
                    <label htmlFor="calendar-12h" className="font-bold block mb-2">
                        12h Format
                    </label>
                    <Calendar id="calendar-12h" value={datetime12h} onChange={(e) => setDateTime12h(e.value)} showTime hourFormat="12" />
                </div>
                <div className="flex-auto">
                    <label htmlFor="calendar-24h" className="font-bold block mb-2">
                        24h Format
                    </label>
                    <Calendar id="calendar-24h" value={datetime24h} onChange={(e) => setDateTime24h(e.value)} showTime hourFormat="24" />
                </div>
                <div className="flex-auto">
                    <label htmlFor="calendar-timeonly" className="font-bold block mb-2">
                        Time Only
                    </label>
                    <Calendar id="calendar-timeonly" value={time} onChange={(e) => setTime(e.value)} timeOnly showSeconds showMillisec />
                </div>
            </div>
            <DocSectionCode code={code} />
        </>
    );
}
