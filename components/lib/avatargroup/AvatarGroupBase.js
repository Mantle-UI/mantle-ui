import { ComponentBase } from '../componentbase/ComponentBase';

const classes = {
    root: 'p-avatar-group p-component'
};

const styles = `
@layer primereact {
    .mantle-avatar-group .mantle-avatar + .mantle-avatar {
        margin-left: -1rem;
    }
    
    .mantle-avatar-group {
        display: flex;
        align-items: center;
    }
}
`;

export const AvatarGroupBase = ComponentBase.extend({
    defaultProps: {
        __TYPE: 'AvatarGroup',
        style: null,
        className: null,
        children: undefined
    },
    css: {
        classes,
        styles
    }
});
