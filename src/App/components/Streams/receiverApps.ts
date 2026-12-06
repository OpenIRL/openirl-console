// Player-side apps with a setup dialog for a player key.
export type ReceiverApp = 'obs' | 'noalbs';

export const RECEIVER_APPS: Record<ReceiverApp, {title: string; icon: string}> = {
    obs: {title: 'OBS Studio', icon: 'bi-display'},
    noalbs: {title: 'NOALBS', icon: 'bi-arrow-left-right'}
};
