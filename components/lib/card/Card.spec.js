import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { snapshot } from '../../test';
import { MantleProvider } from '../api/Api';
import { Button } from '../button/Button';
import { Card } from './Card';

const header = <img alt="Card" src="/images/usercard.png" />;
const footer = (
    <span>
        <Button label="Save" icon="pi pi-check" />
        <Button label="Cancel" icon="pi pi-times" className="p-button-secondary ml-2" />
    </span>
);

describe('Card', () => {
    snapshot(
        <MantleProvider>
            <Card />
        </MantleProvider>,
        'default'
    );
    snapshot(
        <MantleProvider>
            <Card title="Simple Card">Content</Card>
        </MantleProvider>,
        'title'
    );
    snapshot(
        <MantleProvider>
            <Card title="subtitle" subTitle="subtitle">
                Content
            </Card>
        </MantleProvider>,
        'subtitle'
    );
    snapshot(
        <MantleProvider>
            <Card id="card" title="Advanced Card" style={{ width: '25rem', marginBottom: '2em' }} subTitle="Subtitle" footer={footer} header={header}>
                <p>
                    Lorem ipsum dolor sit amet, consectetur adipisicing elit. Inventore sed consequuntur error repudiandae numquam deserunt quisquam repellat libero asperiores earum nam nobis, culpa ratione quam perferendis esse, cupiditate neque
                    quas!
                </p>
            </Card>
        </MantleProvider>,
        'advanced'
    );

    it('renders zero within every supplied region', () => {
        render(
            <Card header={0} title={0} subTitle={0} footer={0}>
                0
            </Card>
        );

        expect(screen.getAllByText('0').map((region) => [...region.classList])).toEqual(['header', 'title', 'subtitle', 'content', 'footer'].map((part) => ['p-card-' + part, 'mantle-card-' + part]));
    });
});
