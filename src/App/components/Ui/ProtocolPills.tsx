// Protocol switch for the setup dialogs (SRT / SRTLA / RTMP …): one pill per
// URL the relay advertises, so a new adapter shows up as soon as
// urls.server.ts knows how to build its URL. Hidden with a single choice.
import type {FC} from 'react';
import {Nav} from 'react-bootstrap';

type ProtocolPillsProps = {
    protocols: string[];
    active: string;
    onSelect: (protocol: string) => void;
};

const ProtocolPills: FC<ProtocolPillsProps> = ({
    protocols,
    active,
    onSelect
}) => {
    if (protocols.length < 2) {
        return null;
    }
    return (
        <Nav
      variant="pills"
      className="proto-pills mb-3"
      activeKey={active}
      onSelect={(key) => key && onSelect(key)}
        >
            {protocols.map((protocol) => (
                <Nav.Item key={protocol}>
                    <Nav.Link eventKey={protocol}>{protocol.toUpperCase()}</Nav.Link>
                </Nav.Item>
            ))}
        </Nav>
    );
};

export default ProtocolPills;
