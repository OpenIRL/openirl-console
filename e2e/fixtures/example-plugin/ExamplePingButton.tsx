import type {FC} from 'react';
import {Form} from 'react-router';
import {Button} from 'react-bootstrap';

import type {StreamDetailSlotProps} from '~/plugins/api';

import type {ExampleStreamData} from './types';

const ExamplePingButton: FC<StreamDetailSlotProps<ExampleStreamData>> = ({live, busy, selfAction}) => live ? (
    <Form method="post" action={selfAction}>
        <input type="hidden" name="intent" value="example-ping" />
        <Button type="submit" size="sm" variant="outline-secondary" disabled={busy}>
            Ping
        </Button>
    </Form>
) : null;

export default ExamplePingButton;
