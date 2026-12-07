// Publisher card: the ingest connection URLs to configure in the encoder /
// bonding sender, plus one-tap setup for the phone apps (QR deep links) and
// the field hand-over for BELABOX. Keys are credentials — masked until
// revealed.
import {type FC, type ReactNode, useState} from 'react';
import {Button, Card} from 'react-bootstrap';

import type {UrlInfo} from '~/api/services/streamUrls.server';
import BelaboxSetupDialog from '~/App/components/Streams/BelaboxSetupDialog';
import {type EncoderApp, ENCODER_APPS, encoderTargets} from '~/App/components/Streams/encoderApps';
import EncoderImportDialog from '~/App/components/Streams/EncoderImportDialog';
import SecretField from '~/App/components/Ui/SecretField';
import {maskUrl} from '~/utils/mask';

type StreamPublisherProps = {
    publisherUrls: UrlInfo[];
    ingestKey: string;
    streamName: string;
    /** The plugins' controls, next to the title. */
    action?: ReactNode;
    /** The plugins' content, under the title. */
    panel?: ReactNode;
};

const StreamPublisher: FC<StreamPublisherProps> = ({
    publisherUrls,
    ingestKey,
    streamName,
    action,
    panel
}) => {
    const [app, setApp] = useState<EncoderApp>('moblin');
    const [open, setOpen] = useState(false);
    const [belaboxOpen, setBelaboxOpen] = useState(false);
    // Only offer apps that can import at least one of the advertised protocols.
    const apps = (Object.keys(ENCODER_APPS) as EncoderApp[]).filter(
        (candidate) => encoderTargets(candidate, publisherUrls).length > 0
    );
    const hasSrtla = publisherUrls.some((info) => info.protocol === 'srtla');

    return (
        <Card className="mb-3">
            <Card.Body>
                <div className="d-flex justify-content-between align-items-baseline gap-2 flex-wrap mb-3">
                    <div className="panel-title mb-0">Publisher</div>
                    {action}
                </div>
                {panel}
                {publisherUrls.length === 0 ? (
                    <p className="text-muted small mb-0">
                        The relay doesn&apos;t advertise a public endpoint — set{' '}
                        <code>RELAY_PUBLIC_HOST</code> on the relay to get connection URLs here.
                    </p>
                ) : (
                    <>
                        <p className="text-muted small">
                            Configure these in the encoder / bonding sender. Keys are credentials — they stay
                            hidden until revealed, and Copy works without revealing.
                        </p>
                        {publisherUrls.map((info) => (
                            <SecretField
                key={info.label}
                label={info.description ? `${info.label} — ${info.description}` : info.label}
                value={info.url}
                masked={maskUrl(info.url, ingestKey)}
                            />
                        ))}
                        {apps.length > 0 || hasSrtla ? (
                            <div className="app-import">
                                <span className="app-import-label">Set up in</span>
                                {apps.map((candidate) => (
                                    <Button
                    key={candidate}
                    size="sm"
                    variant="outline-secondary"
                    onClick={() => {
                        setApp(candidate);
                        setOpen(true);
                    }}
                                    >
                                        <i className="bi bi-qr-code me-1"></i>
                                        {ENCODER_APPS[candidate].title}
                                    </Button>
                                ))}
                                {hasSrtla ? (
                                    <Button size="sm" variant="outline-secondary" onClick={() => setBelaboxOpen(true)}>
                                        <i className="bi bi-backpack me-1"></i>
                                        BELABOX
                                    </Button>
                                ) : null}
                            </div>
                        ) : null}
                    </>
                )}
            </Card.Body>

            <EncoderImportDialog
        app={app}
        show={open}
        streamName={streamName}
        urls={publisherUrls}
        ingestKey={ingestKey}
        onClose={() => setOpen(false)}
            />
            <BelaboxSetupDialog show={belaboxOpen} urls={publisherUrls} onClose={() => setBelaboxOpen(false)} />
        </Card>
    );
};

export default StreamPublisher;
