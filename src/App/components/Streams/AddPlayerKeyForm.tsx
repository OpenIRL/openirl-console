// Form that adds a generated or custom player key to the stream.
import {useFetcher} from 'react-router';
import {type FC, useEffect, useRef} from 'react';
import {Button, Form} from 'react-bootstrap';

// Add-key form as its own fetcher so it submits independently and can clear
// the custom-key input once the relay has accepted the new key.
type AddPlayerKeyFormProps = {selfAction: string};

const AddPlayerKeyForm: FC<AddPlayerKeyFormProps> = ({selfAction}) => {
    const fetcher = useFetcher<{ok?: boolean; error?: string}>();
    const formRef = useRef<HTMLFormElement>(null);
    const submitting = fetcher.state !== 'idle';
    const wasSubmitting = useRef(false);

    useEffect(() => {
        if (wasSubmitting.current && fetcher.state === 'idle' && fetcher.data?.ok) {
            formRef.current?.reset();
        }
        wasSubmitting.current = submitting;
    }, [fetcher.state, fetcher.data, submitting]);

    return (
        <fetcher.Form ref={formRef} method="post" action={selfAction} className="add-player-form">
            <input type="hidden" name="intent" value="add-egress" />
            <Form.Control
        size="sm"
        name="egress_key"
        placeholder="Custom key (optional)"
        autoComplete="off"
        aria-label="Custom player key"
            />
            <Button type="submit" size="sm" variant="outline-secondary" disabled={submitting} className="text-nowrap">
                <i className="bi bi-plus-lg me-1"></i>
                Add player key
            </Button>
        </fetcher.Form>
    );
};

export default AddPlayerKeyForm;
