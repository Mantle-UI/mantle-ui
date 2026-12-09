/**
 * InputGroup combines form controls with adjoining elements, such as currency labels or buttons.
 * @module inputgroup
 */
import * as React from 'react';
import { ComponentHooks } from '../componentbase/componentbase';
import { PassThroughOptions } from '../passthrough';
import { ComponentThemeProps } from '../themes/themes';
import { PassThroughType } from '../utils/utils';

/** Passthrough properties for the group wrapper. */
export interface InputGroupPassThroughOptions {
    /** Attributes passed to the group's div. */
    root?: PassThroughType<React.HTMLAttributes<HTMLDivElement>, { props: InputGroupProps }>;
    /** Component lifecycle hooks. */
    hooks?: ComponentHooks;
}

/** Passthrough properties for an add-on. */
export interface InputGroupAddonPassThroughOptions {
    /** Attributes passed to the add-on's span. */
    root?: PassThroughType<React.HTMLAttributes<HTMLSpanElement>, { props: InputGroupAddonProps }>;
    /** Component lifecycle hooks. */
    hooks?: ComponentHooks;
}

/**
 * Properties accepted by InputGroup, in addition to the attributes of its div.
 * @group Properties
 */
export interface InputGroupProps extends React.HTMLAttributes<HTMLDivElement>, ComponentThemeProps<'inputgroup'> {
    /** Attributes or callbacks for the wrapper. */
    pt?: InputGroupPassThroughOptions;
    /** Configuration for merging passthrough attributes. */
    ptOptions?: PassThroughOptions;
    /** When enabled, the wrapper is rendered without Mantle classes. */
    unstyled?: boolean;
}

/**
 * Properties accepted by InputGroupAddon, in addition to the attributes of its span.
 * @group Properties
 */
export interface InputGroupAddonProps extends React.HTMLAttributes<HTMLSpanElement> {
    /** Attributes or callbacks for the add-on. */
    pt?: InputGroupAddonPassThroughOptions;
    /** Configuration for merging passthrough attributes. */
    ptOptions?: PassThroughOptions;
    /** When enabled, the add-on is rendered without Mantle classes. */
    unstyled?: boolean;
}

/**
 * Joins inputs, add-ons and buttons while providing their shared theme scope.
 *
 * @group Component
 */
export declare const InputGroup: React.ForwardRefExoticComponent<InputGroupProps & React.RefAttributes<HTMLDivElement>>;

/**
 * Displays adjoining content, styled by its InputGroup.
 *
 * @group Component
 */
export declare const InputGroupAddon: React.ForwardRefExoticComponent<InputGroupAddonProps & React.RefAttributes<HTMLSpanElement>>;
