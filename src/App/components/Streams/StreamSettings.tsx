// Settings card: rename and delete.
import type {FC} from 'react';
import {Form as RemixForm} from 'react-router';
import {Button, Card, Form} from 'react-bootstrap';

type StreamSettingsProps = {
    name: string;
    busy: boolean;
    selfAction: string;
};

const StreamSettings: FC<StreamSettingsProps> = ({
    name,
    busy,
    selfAction
}) => {
    return (
        <Card className="mb-3">
            <Card.Body>
                <div className="panel-title">Settings</div>
                <div className="d-flex gap-2 align-items-end flex-wrap">
                    <RemixForm method="post" action={selfAction} className="d-flex gap-2 align-items-end flex-wrap">
                        <input type="hidden" name="intent" value="rename" />
                        <Form.Group style={{minWidth: '16rem'}}>
                            <Form.Label htmlFor="name">Name</Form.Label>
                            <Form.Control id="name" name="name" defaultValue={name} required={true} />
                        </Form.Group>
                        <Button type="submit" variant="outline-secondary" disabled={busy}>
                            Save name
                        </Button>
                    </RemixForm>
                    <RemixForm
            method="post"
            action={selfAction}
            className="ms-auto"
            onSubmit={(event) => {
                if (!confirm(`Delete stream "${name || '(unnamed)'}"? This disconnects the publisher and all viewers.`)) {
                    event.preventDefault();
                }
            }}
                    >
                        <input type="hidden" name="intent" value="delete" />
                        <Button type="submit" variant="outline-danger" disabled={busy}>
                            <i className="bi bi-trash me-1"></i>
                            Delete stream
                        </Button>
                    </RemixForm>
                </div>
            </Card.Body>
        </Card>
    );
};

export default StreamSettings;
