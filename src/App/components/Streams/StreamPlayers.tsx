// Players card: each player key is an independent play URL, so viewers can be
// revoked individually. Add and remove player keys here; each key also offers
// receiver setup (OBS Media Source fields, NOALBS config entry).
import {Form as RemixForm} from 'react-router';
import {type FC, type ReactNode, useState} from 'react';
import {Button, Card} from 'react-bootstrap';

import type {UrlInfo} from '~/api/services/streamUrls.server';
import AddPlayerKeyForm from '~/App/components/Streams/AddPlayerKeyForm';
import {type ReceiverApp, RECEIVER_APPS} from '~/App/components/Streams/receiverApps';
import ReceiverImportDialog from '~/App/components/Streams/ReceiverImportDialog';
import SecretField from '~/App/components/Ui/SecretField';
import {maskUrl} from '~/utils/mask';

interface PlayerUrls {
    egressKey: string;
    urls: UrlInfo[];
    statsUrl: string | null;
}

type StreamPlayersProps = {
    players: PlayerUrls[];
    busy: boolean;
    selfAction: string;
    streamName: string;
    /** The plugins' status of the player at this place (0-based), shown after its title. */
    playerStatus?: (index: number) => ReactNode;
    /** The plugins' controls for the player at this place, next to its remove button. */
    playerAction?: (index: number) => ReactNode;
    /** The plugins' content for the player at this place, under its title. */
    playerPanel?: (index: number) => ReactNode;
};

const StreamPlayers: FC<StreamPlayersProps> = ({
    players,
    busy,
    selfAction,
    streamName,
    playerStatus,
    playerAction,
    playerPanel
}) => {
    // One dialog for the whole card; it remembers which player/app opened it so
    // the fade-out still shows the right content.
    const [dialog, setDialog] = useState<{app: ReceiverApp; egressKey: string} | null>(null);
    const [open, setOpen] = useState(false);
    const target = players.find((player) => player.egressKey === dialog?.egressKey) ?? null;

    return (
        <Card className="mb-3">
            <Card.Body>
                <div className="d-flex justify-content-between align-items-baseline gap-2 flex-wrap mb-3">
                    <div className="panel-title mb-0">Players ({players.length})</div>
                    <AddPlayerKeyForm selfAction={selfAction} />
                </div>
                <p className="text-muted small">
                    Each player key is an independent play URL — hand every viewer their own key so
                    access can be revoked individually. Leave the key field empty to let the relay
                    generate one.
                </p>
                {players.map(({egressKey, urls: playUrls, statsUrl}, index) => (
                    <div className="player-block" key={egressKey}>
                        <div className="d-flex justify-content-between align-items-center mb-2">
                            <span className="d-flex align-items-center flex-wrap gap-2">
                                <span className="player-block-title">Player {index + 1}</span>
                                {playerStatus?.(index)}
                            </span>
                            <span className="player-actions d-flex align-items-center gap-2">
                                {playerAction?.(index)}
                                <RemixForm
                method="post"
                action={selfAction}
                onSubmit={(event) => {
                    if (players.length === 1) {
                        alert('A stream needs at least one player key.');
                        event.preventDefault();
                        return;
                    }
                    if (!confirm('Remove this player key? Viewers using it lose access.')) {
                        event.preventDefault();
                    }
                }}
                                >
                                    <input type="hidden" name="intent" value="remove-egress" />
                                    <input type="hidden" name="egress_key" value={egressKey} />
                                    <button
                  type="submit"
                  className="icon-btn text-danger"
                  disabled={busy}
                  title="Remove player key"
                  aria-label="Remove player key"
                                    >
                                        <i className="bi bi-trash"></i>
                                    </button>
                                </RemixForm>
                            </span>
                        </div>
                        {playerPanel?.(index)}
                        {playUrls.map((info) => (
                            <SecretField
                key={info.label}
                label={info.label}
                value={info.url}
                masked={maskUrl(info.url, egressKey)}
                            />
                        ))}
                        {statsUrl ? (
                            <SecretField
                label="Stats URL (JSON)"
                value={statsUrl}
                masked={maskUrl(statsUrl, egressKey)}
                actions={(
                    <a
                    href={statsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="icon-btn"
                    title="Open stats in a new tab"
                    aria-label="Open stats in a new tab"
                    >
                        <i className="bi bi-box-arrow-up-right"></i>
                    </a>
                )}
                            />
                        ) : null}
                        <div className="app-import">
                            <span className="app-import-label">Set up in</span>
                            {(Object.keys(RECEIVER_APPS) as ReceiverApp[]).map((app) => (
                                <Button
                  key={app}
                  size="sm"
                  variant="outline-secondary"
                  onClick={() => {
                      setDialog({app, egressKey});
                      setOpen(true);
                  }}
                                >
                                    <i className={`bi ${RECEIVER_APPS[app].icon} me-1`}></i>
                                    {RECEIVER_APPS[app].title}
                                </Button>
                            ))}
                        </div>
                    </div>
                ))}
            </Card.Body>

            {dialog && target ? (
                <ReceiverImportDialog
          app={dialog.app}
          show={open}
          streamName={streamName}
          egressKey={target.egressKey}
          playUrls={target.urls}
          statsUrl={target.statsUrl}
          onClose={() => setOpen(false)}
                />
            ) : null}
        </Card>
    );
};

export default StreamPlayers;
