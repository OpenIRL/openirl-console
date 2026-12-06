// OBS has no import: the Media Source fields to add to the own scenes.
import {type FC, useState} from 'react';

import type {UrlInfo} from '~/api/services/streamUrls.server';
import ProtocolPills from '~/App/components/Ui/ProtocolPills';
import SecretField from '~/App/components/Ui/SecretField';
import {obsMediaSourceFields} from '~/utils/integrations';
import {maskUrl} from '~/utils/mask';

type ObsBodyProps = {
    name: string;
    egressKey: string;
    playUrls: UrlInfo[];
};

const ObsBody: FC<ObsBodyProps> = ({
    name,
    egressKey,
    playUrls
}) => {
    // One pill per play URL the relay advertises; SRT first (lowest latency,
    // mpegts), then whatever the streamer picks.
    const [chosen, setChosen] = useState<string | null>(null);
    const play =
        playUrls.find((info) => info.protocol === chosen) ??
    playUrls.find((info) => info.protocol === 'srt') ??
    playUrls[0];
    if (!play) {
        return (
            <p className="text-muted small mb-0">
                No play URL to hand to OBS — the relay doesn&apos;t advertise an egress endpoint.
            </p>
        );
    }
    const fields = obsMediaSourceFields(play.protocol);

    return (
        <>
            <ProtocolPills
        protocols={playUrls.map((info) => info.protocol)}
        active={play.protocol}
        onSelect={setChosen}
            />
            <p className="text-muted small">
                OBS has no import link, so add the feed to your own scene as a Media Source: in the scene,
                Sources → <i className="bi bi-plus-lg"></i> → <strong>Media Source</strong>, name it (e.g.{' '}
                <em>{name}</em>), then set:
            </p>
            <SecretField
        label={`Input — ${play.description ?? play.label}`}
        value={play.url}
        masked={maskUrl(play.url, egressKey)}
            />
            <table className="kv-table mt-3">
                <tbody>
                    {fields.map((field) => (
                        <tr key={field.field}>
                            <th scope="row">{field.field}</th>
                            <td>{field.value}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </>
    );
};

export default ObsBody;
