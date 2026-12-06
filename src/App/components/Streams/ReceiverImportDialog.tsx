// "Set up in OBS / NOALBS" for one player key. OBS has no import (no URL
// scheme, and a scene collection can't be merged into an existing one), so
// it gets the Media Source fields to add to the streamer's own scenes;
// NOALBS gets the streamServers entry for its OpenIRL server type. Keys stay
// masked until revealed.
import type {FC} from 'react';
import {Button, Modal} from 'react-bootstrap';

import type {UrlInfo} from '~/api/services/streamUrls.server';
import NoalbsBody from '~/App/components/Streams/NoalbsBody';
import ObsBody from '~/App/components/Streams/ObsBody';
import {type ReceiverApp, RECEIVER_APPS} from '~/App/components/Streams/receiverApps';
import {appStreamName} from '~/utils/integrations';

type ReceiverImportDialogProps = {
    app: ReceiverApp;
    show: boolean;
    streamName: string;
    egressKey: string;
    playUrls: UrlInfo[];
    statsUrl: string | null;
    onClose: () => void;
};

const ReceiverImportDialog: FC<ReceiverImportDialogProps> = ({
    app,
    show,
    streamName,
    egressKey,
    playUrls,
    statsUrl,
    onClose
}) => {
    const name = appStreamName(streamName);
    return (
        <Modal show={show} onHide={onClose} centered={true}>
            <Modal.Header closeButton={true}>
                <Modal.Title as="h5">Set up in {RECEIVER_APPS[app].title}</Modal.Title>
            </Modal.Header>
            <Modal.Body>
                {app === 'obs' ? (
                    <ObsBody name={name} egressKey={egressKey} playUrls={playUrls} />
                ) : (
                    <NoalbsBody name={name} egressKey={egressKey} statsUrl={statsUrl} />
                )}
            </Modal.Body>
            <Modal.Footer>
                <Button variant="outline-secondary" onClick={onClose}>
                    Close
                </Button>
            </Modal.Footer>
        </Modal>
    );
};

export default ReceiverImportDialog;
