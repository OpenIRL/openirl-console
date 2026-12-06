// System overview cards: product/edition, usage counters, entitlements and
// loaded plugins.
import type {FC} from 'react';
import {Badge, Card, Table} from 'react-bootstrap';

import type {SystemInfo} from '~/api/services/system.server';
import StatItem from '~/App/components/Ui/StatItem';

type SystemOverviewProps = {system: SystemInfo};

const SystemOverview: FC<SystemOverviewProps> = ({system}) => {
    return (
        <>
            <Card className="mb-3">
                <Card.Body>
                    <div className="stats-grid">
                        <StatItem icon="bi bi-box-seam" label="Product" value={system.product} />
                        <StatItem icon="bi bi-tag" label="Version" value={system.version} />
                        <StatItem icon="bi bi-award" label="Edition" value={system.edition} />
                        <StatItem icon="bi bi-patch-check" label="Licensed" value={system.licensed ? 'yes' : 'no'} />
                    </div>
                </Card.Body>
            </Card>

            <Card className="mb-3">
                <Card.Body>
                    <div className="panel-title">Usage</div>
                    <div className="stats-grid">
                        <StatItem icon="bi bi-collection" label="Configured streams" value={system.usage.ingest_streams} />
                        <StatItem icon="bi bi-broadcast" label="Live streams" value={system.usage.live_streams} />
                        <StatItem icon="bi bi-people" label="Players" value={system.usage.players} />
                    </div>
                </Card.Body>
            </Card>

            <Card className="mb-3">
                <Card.Body>
                    <div className="panel-title">Entitlements</div>
                    {system.entitlements.map((entitlement) => (
                        <Badge bg="success" className="me-2 mb-1" key={entitlement}>
                            {entitlement}
                        </Badge>
                    ))}
                </Card.Body>
            </Card>

            <Card className="mb-3">
                <Card.Body>
                    <div className="panel-title">Plugins</div>
                    {system.plugins.length === 0 ? (
                        <p className="text-muted mb-0">No plugins loaded.</p>
                    ) : (
                        <Table size="sm" responsive={true} className="mb-0">
                            <thead>
                                <tr>
                                    <th>Id</th>
                                    <th>Name</th>
                                    <th>Version</th>
                                </tr>
                            </thead>
                            <tbody>
                                {system.plugins.map((plugin) => (
                                    <tr key={plugin.id}>
                                        <td>
                                            <code>{plugin.id}</code>
                                        </td>
                                        <td>{plugin.name}</td>
                                        <td>
                                            <code>{plugin.version}</code>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </Table>
                    )}
                </Card.Body>
            </Card>
        </>
    );
};

export default SystemOverview;
