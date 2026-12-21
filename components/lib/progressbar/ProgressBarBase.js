import { ComponentBase } from '../componentbase/ComponentBase';
import { classNames } from '../utils/Utils';

const classes = {
    root: ({ props }) => (props.mode === 'indeterminate' ? classNames('p-progressbar p-component p-progressbar-indeterminate') : classNames('p-progressbar p-component p-progressbar-determinate')),
    value: 'p-progressbar-value p-progressbar-value-animate',
    label: 'p-progressbar-label',
    labelOverlay: ({ labelPlacement }) => classNames('p-progressbar-label-overlay', 'p-progressbar-label-overlay-' + labelPlacement),
    container: 'p-progressbar-indeterminate-container'
};

const styles = `
@layer primereact {
  .mantle-progressbar {
      position: relative;
      overflow: hidden;
  }
  
  .mantle-progressbar-determinate .mantle-progressbar-value {
      height: 100%;
      width: 0%;
      position: absolute;
      display: none;
      border: 0 none;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
  }
  
  .mantle-progressbar-determinate .mantle-progressbar-label {
      display: inline-flex;
  }
  
  .mantle-progressbar-determinate .mantle-progressbar-label-overlay {
      position: absolute;
      inset-block: 0;
      inset-inline-start: 0;
      inline-size: var(--mantle-progressbar-value-size);
      display: flex;
      align-items: center;
      justify-content: center;
  }

  .mantle-progressbar-determinate .mantle-progressbar-label-overlay > .mantle-progressbar-label {
      display: block;
      min-inline-size: 0;
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
  }

  .mantle-progressbar-determinate .mantle-progressbar-label-overlay-track {
      inset-inline-start: var(--mantle-progressbar-value-size);
      inset-inline-end: 0;
      inline-size: auto;
      padding-inline: .375rem;
      justify-content: flex-start;
  }

  .mantle-progressbar-determinate .mantle-progressbar-label-overlay-track-overlap {
      inline-size: 100%;
      box-sizing: border-box;
      padding-inline: .125rem;
  }

  /* Track captions use a paired overlay surface and ink instead of assuming
     that the unfilled track follows the document's light/dark palette. */
  .mantle-progressbar-determinate .mantle-progressbar-label-overlay-track > .mantle-progressbar-label,
  .mantle-progressbar-determinate .mantle-progressbar-label-overlay-track-overlap > .mantle-progressbar-label {
      padding-inline: .25rem;
      border-radius: .25rem;
      background: var(--mantle-overlay-background, var(--mantle-surface-overlay, Canvas));
  }

  .mantle-progressbar-determinate .mantle-progressbar-value-animate {
      transition: width 1s ease-in-out;
  }
  
  .mantle-progressbar-indeterminate .mantle-progressbar-value::before {
        content: '';
        position: absolute;
        background-color: inherit;
        top: 0;
        left: 0;
        bottom: 0;
        will-change: left, right;
        -webkit-animation: mantle-progressbar-indeterminate-anim 2.1s cubic-bezier(0.65, 0.815, 0.735, 0.395) infinite;
                animation: mantle-progressbar-indeterminate-anim 2.1s cubic-bezier(0.65, 0.815, 0.735, 0.395) infinite;
  }
  
  .mantle-progressbar-indeterminate .mantle-progressbar-value::after {
      content: '';
      position: absolute;
      background-color: inherit;
      top: 0;
      left: 0;
      bottom: 0;
      will-change: left, right;
      -webkit-animation: mantle-progressbar-indeterminate-anim-short 2.1s cubic-bezier(0.165, 0.84, 0.44, 1) infinite;
              animation: mantle-progressbar-indeterminate-anim-short 2.1s cubic-bezier(0.165, 0.84, 0.44, 1) infinite;
      -webkit-animation-delay: 1.15s;
              animation-delay: 1.15s;
  }
}

@-webkit-keyframes mantle-progressbar-indeterminate-anim {
  0% {
    left: -35%;
    right: 100%; }
  60% {
    left: 100%;
    right: -90%; }
  100% {
    left: 100%;
    right: -90%; }
}
@keyframes mantle-progressbar-indeterminate-anim {
  0% {
    left: -35%;
    right: 100%; }
  60% {
    left: 100%;
    right: -90%; }
  100% {
    left: 100%;
    right: -90%; }
}

@-webkit-keyframes mantle-progressbar-indeterminate-anim-short {
  0% {
    left: -200%;
    right: 100%; }
  60% {
    left: 107%;
    right: -8%; }
  100% {
    left: 107%;
    right: -8%; }
}
@keyframes mantle-progressbar-indeterminate-anim-short {
  0% {
    left: -200%;
    right: 100%; }
  60% {
    left: 107%;
    right: -8%; }
  100% {
    left: 107%;
    right: -8%; }
}
`;

const inlineStyles = {
    value: ({ props }) => {
        const valueWidth = Math.max(props.value, 2); // min 2 to display full label of 0% and 1%
        const valueColor = props.value ? props.color : 'transparent';

        return props.mode === 'indeterminate' ? { backgroundColor: props.color } : { width: valueWidth + '%', display: 'flex', backgroundColor: valueColor };
    }
};

export const ProgressBarBase = ComponentBase.extend({
    defaultProps: {
        __TYPE: 'ProgressBar',
        __parentMetadata: null,
        id: null,
        value: null,
        showValue: true,
        unit: '%',
        style: null,
        className: null,
        mode: 'determinate',
        displayValueTemplate: null,
        color: null,
        children: undefined
    },
    css: {
        classes,
        styles,
        inlineStyles
    }
});
