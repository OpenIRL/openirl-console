// "Set up in BELABOX": belaUI has no import of any kind, so this hands over
// the SRTLA receiver as the separate fields its settings page asks for. The
// stream id is a credential — masked like everywhere else.
import type {FC} from 'react';
import {Button, Modal} from 'react-bootstrap';

import type {UrlInfo} from '~/api/services/streamUrls.server';
import CopyField from '~/App/components/Ui/CopyField';
import SecretField from '~/App/components/Ui/SecretField';
import {BELABOX_SRT_LATENCY_MS, belaboxFields} from '~/utils/integrations';
import {maskKey} from '~/utils/mask';

type BelaboxSetupDialogProps = {
    show: boolean;
    urls: UrlInfo[];
    onClose: () => void;
};

const BelaboxSetupDialog: FC<BelaboxSetupDialogProps> = ({
    show,
    urls,
    onClose
}) => {
    const srtla = urls.find((info) => info.protocol === 'srtla');
    const fields = srtla ? belaboxFields(srtla.url) : null;

    return (
        <Modal show={show} onHide={onClose} centered={true}>
            <Modal.Header closeButton={true}>
                <Modal.Title as="h5">Set up in BELABOX</Modal.Title>
            </Modal.Header>
            <Modal.Body>
                {fields ? (
                    <>
                        <p className="text-muted small">
                            Open BELABOX settings, set <strong>Relay server</strong> to <em>Manual configuration</em>
                            and fill in the receiver fields below. BELABOX bonds over SRTLA only.
                        </p>
                        <CopyField label="SRTLA receiver address" value={fields.address}/>
                        <CopyField label="SRTLA receiver port" value={fields.port}/>
                        <SecretField label="SRT streamid" value={fields.streamId} masked={maskKey(fields.streamId)}/>
                        <table className="kv-table mt-3">
                            <tbody>
                                <tr>
                                    <th scope="row">SRT latency</th>
                                    <td>{BELABOX_SRT_LATENCY_MS} ms</td>
                                </tr>
                            </tbody>
                        </table>
                    </>
                ) : (
                    <p className="text-muted small mb-0">
                        No SRTLA publisher URL to hand to BELABOX — the relay doesn&apos;t advertise an SRTLA
                        ingest endpoint.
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

export default BelaboxSetupDialog;
