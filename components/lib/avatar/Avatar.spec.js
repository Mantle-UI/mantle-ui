import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import { Badge } from '../badge/Badge';
import { Avatar } from './Avatar';

import { snapshot } from '../../test';

describe('Avatar', () => {
    snapshot(<Avatar />, 'default');
    snapshot(<Avatar label="P" />, 'label');
    snapshot(<Avatar icon="pi pi-search" />, 'icon');
    snapshot(<Avatar image="user.png" />, 'image');
    snapshot(<Avatar size="large" />, 'size large');
    snapshot(<Avatar size="xlarge" />, 'size xlarge');
    snapshot(<Avatar shape="square" />, 'shape square');
    snapshot(<Avatar size="cirle" />, 'shape cirle');
    snapshot(<Avatar>Content</Avatar>, 'templating');

    it('tries each explicit fallback once and recovers when the fallback or primary image changes', () => {
        const failedSources = [];
        const onImageError = jest.fn((event) => {
            failedSources.push(event.currentTarget.getAttribute('src'));
        });
        const props = { image: 'broken.png', imageFallback: 'broken-fallback.png', imageAlt: 'Portrait', label: 'PR', onImageError };
        const { rerender } = render(<Avatar {...props} />);

        fireEvent.error(screen.getByRole('img', { name: 'Portrait' }));
        expect(screen.getByRole('img', { name: 'Portrait' })).toHaveAttribute('src', 'broken-fallback.png');
        fireEvent.error(screen.getByRole('img', { name: 'Portrait' }));
        expect(screen.queryByRole('img')).not.toBeInTheDocument();
        expect(screen.getByText('PR')).toBeInTheDocument();
        expect(failedSources).toEqual(['broken.png', 'broken-fallback.png']);

        rerender(<Avatar {...props} />);
        expect(screen.queryByRole('img')).not.toBeInTheDocument();
        expect(onImageError).toHaveBeenCalledTimes(2);

        rerender(<Avatar {...props} imageFallback="new-fallback.png" />);
        const fallback = screen.getByRole('img', { name: 'Portrait' });

        expect(fallback).toHaveAttribute('src', 'new-fallback.png');
        fireEvent.load(fallback);
        expect(fallback).toHaveAttribute('src', 'new-fallback.png');

        rerender(<Avatar {...props} image="new-primary.png" />);
        const primary = screen.getByRole('img', { name: 'Portrait' });

        expect(primary).toHaveAttribute('src', 'new-primary.png');
        fireEvent.load(primary);
        expect(onImageError).toHaveBeenCalledTimes(2);
    });

    it('does not reattempt the primary source when the explicit fallback is the same URL', () => {
        const onImageError = jest.fn();

        render(<Avatar image="same.png" imageFallback="same.png" imageAlt="Portrait" label="PR" onImageError={onImageError} />);
        fireEvent.error(screen.getByRole('img', { name: 'Portrait' }));
        expect(screen.queryByRole('img')).not.toBeInTheDocument();
        expect(screen.getByText('PR')).toBeInTheDocument();
        expect(onImageError).toHaveBeenCalledTimes(1);
    });

    it('lets a caller-managed default fallback handle the image error without replacing the image', () => {
        const onImageError = jest.fn();
        const { rerender } = render(<Avatar image="broken.png" imageAlt="Portrait" label="PR" onImageError={onImageError} />);
        const image = screen.getByRole('img', { name: 'Portrait' });

        fireEvent.error(image);
        expect(onImageError).toHaveBeenCalledTimes(1);
        expect(image).toHaveAttribute('src', 'broken.png');
        expect(screen.queryByText('PR')).not.toBeInTheDocument();

        rerender(<Avatar image="replacement.png" imageAlt="Portrait" label="PR" onImageError={onImageError} />);
        expect(screen.getByRole('img', { name: 'Portrait' })).toHaveAttribute('src', 'replacement.png');
    });
    snapshot(
        <Avatar image="user.png" size="xlarge">
            <Badge value="4" severity="danger" />
        </Avatar>,
        'badge'
    );
});
