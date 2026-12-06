// License card: credential presence, seats/validity and the online-activation
// lease state.
import type {FC} from 'react';
import {Badge, Card, Table} from 'react-bootstrap';

import type {LicenseInfo} from '~/api/services/license.server';
import StatItem from '~/App/components/Ui/StatItem';

type LicenseCardProps = {license: LicenseInfo};

const LicenseCard: FC<LicenseCardProps> = ({license}) => {
    const activation = license.activation;

    return (
        <Card className="mb-3">
            <Card.Body>
                <div className="panel-title">License</div>
                {!license.present ? (
                    <p className="mb-0">
                        No credential configured — the relay runs the <strong>free base</strong> (SRT/SRTLA in,
                        SRT out, unlimited own use). Premium entitlements require a credential and online
                        activation.
                    </p>
                ) : (
                    <>
                        <div className="stats-grid mb-3">
                            <StatItem icon="bi bi-person" label="Customer" value={license.customer ?? '—'} />
                            <StatItem icon="bi bi-award" label="Edition" value={license.edition ?? '—'} />
                            <StatItem icon="bi bi-people" label="Seats" value={license.seat_cap ?? '—'} />
                            <StatItem icon="bi bi-calendar-check" label="Valid thru" value={license.valid_thru ?? '—'} />
                        </div>
                        <p>
                            {license.activated ? (
                                <Badge bg="success">active lease</Badge>
                            ) : (
                                <Badge bg="danger">{activation?.last_error ?? 'no lease'}</Badge>
                            )}
                        </p>
                        <Table size="sm" responsive={true} className="mb-0">
                            <tbody>
                                <tr>
                                    <th>License id</th>
                                    <td>
                                        <code>{license.license_id}</code>
                                    </td>
                                </tr>
                                <tr>
                                    <th>Endpoint</th>
                                    <td>
                                        <code>{activation?.url}</code>
                                    </td>
                                </tr>
                                <tr>
                                    <th>Last success</th>
                                    <td>{activation?.last_success ? activation.last_success : '—'}</td>
                                </tr>
                                <tr>
                                    <th>Lease expires</th>
                                    <td>{activation?.lease_expires_at ? activation.lease_expires_at : '—'}</td>
                                </tr>
                                <tr>
                                    <th>Next renewal</th>
                                    <td>{activation?.next_renewal_at ? activation.next_renewal_at : '—'}</td>
                                </tr>
                                <tr>
                                    <th>Last error</th>
                                    <td>{activation?.last_error ?? '—'}</td>
                                </tr>
                                <tr>
                                    <th>Credential source</th>
                                    <td>{license.source}</td>
                                </tr>
                            </tbody>
                        </Table>
                    </>
                )}
            </Card.Body>
        </Card>
    );
};

export default LicenseCard;
