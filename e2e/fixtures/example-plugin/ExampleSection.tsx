import type {FC} from 'react';
import {Card} from 'react-bootstrap';

import type {StreamDetailSlotProps} from '~/plugins/api';

import type {ExampleStreamData} from './types';

const ExampleSection: FC<StreamDetailSlotProps<ExampleStreamData>> = ({data}) => (
    <Card className="mb-3" data-testid="example-section">
        <Card.Body>
            <div className="panel-title">Example plugin</div>
            <p className="mb-0">{data ? `Pings: ${data.pings}` : 'No example data.'}</p>
        </Card.Body>
    </Card>
);

export default ExampleSection;
