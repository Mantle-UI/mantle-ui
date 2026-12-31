import * as React from 'react';
import { MultiSelect } from '../../components/lib/multiselect';

// Compile these cases with npm run type:check, using the public component declaration.
export const emptyMessages = (
    <>
        <MultiSelect emptyMessage="No options" />
        <MultiSelect emptyMessage={<span>No options</span>} />
        <MultiSelect placeholder="Teams" emptyMessage={(props) => <span>No {props.placeholder}</span>} />
    </>
);
