// "Set up in Moblin / IRL Pro": a QR code (and the deep link behind it) that
// imports the publisher connection into the phone app. The link carries the
// ingest key, so it is encoded only while this dialog is open — never on the
// page — and shown masked like every other credential.
import {type FC, useState} from 'react';
import {Button, Modal} from 'react-bootstrap';

import type {UrlInfo} from '~/api/services/streamUrls.server';
import {
    type EncoderApp,
    ENCODER_APPS,
    encoderTargets
} from '~/App/components/Streams/encoderApps';
import ProtocolPills from '~/App/components/Ui/ProtocolPills';
import QrCode from '~/App/components/Ui/QrCode';
import SecretField from '~/App/components/Ui/SecretField';
import {appStreamName} from '~/utils/integrations';
import {maskUrl} from '~/utils/mask';

type EncoderImportDialogProps = {
    app: EncoderApp;
    show: boolean;
    streamName: string;
    urls: UrlInfo[];
    ingestKey: string;
    onClose: () => void;
};

const EncoderImportDialog: FC<EncoderImportDialogProps> = ({
    app,
    show,
    streamName,
    urls,
    ingestKey,
    onClose
}) => {
    // The chosen protocol survives app switches when both apps offer it.
    const [chosen, setChosen] = useState<string | null>(null);
    const info = ENCODER_APPS[app];
    const targets = encoderTargets(app, urls);
    const current = targets.find((info) => info.protocol === chosen) ?? targets[0];
    const name = current ? appStreamName(streamName, current.protocol) : '';
    const link = current ? info.link({name, url: current.url, protocol: current.protocol}) : null;

    return (
        <Modal show={show} onHide={onClose} centered={true}>
            <Modal.Header closeButton={true}>
                <Modal.Title as="h5">
                    Set up in {info.title}
                    <span className="text-muted fw-normal small ms-2">{info.platform}</span>
                </Modal.Title>
            </Modal.Header>

            <Modal.Body>
                {current ? (
                    <ProtocolPills
            protocols={targets.map((info) => info.protocol)}
            active={current.protocol}
            onSelect={setChosen}
                    />
                ) : null}

                {current && link ? (
                    <>
                        {current.description ? (
                            <p className="text-muted small">{current.description}.</p>
                        ) : null}
                        <div className="qr-panel">
                            <div className="qr-box">
                                <QrCode value={link} label={`QR code that imports the ${current.protocol.toUpperCase()} connection into ${info.title}`} />
                            </div>
                            <div className="small text-muted text-center">
                                Scan with the phone&apos;s camera app (not from inside {info.title}) and confirm the import.
                            </div>
                        </div>
                        <SecretField
              label="Deep link"
              value={link}
              masked={maskUrl(link, ingestKey)}
              actions={(
                  <a
                  href={link}
                  className="icon-btn"
                  title={`Open in ${info.title} — when viewing this page on the phone`}
                  aria-label={`Open in ${info.title}`}
                  >
                      <i className="bi bi-box-arrow-up-right"></i>
                  </a>
              )}
                        />
                        <dl className="import-facts mt-3 mb-0">
                            <dt>Name</dt>
                            <dd>{name}</dd>
                            <dt>Sets</dt>
                            <dd>{info.sets(current.protocol)}</dd>
                        </dl>
                        <p className="text-muted small mt-2 mb-0">{info.hint}</p>
                    </>
                ) : (
                    <p className="text-muted small mb-0">
                        No publisher URL {info.title} can import — the relay advertises none of{' '}
                        {info.protocols.map((protocol) => protocol.toUpperCase()).join(' / ')}.
                    </p>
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

export default EncoderImportDialog;
