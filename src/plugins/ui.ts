// Console UI that plugins may use, so their pages look like the console's.
export {default as TimeSeriesChart, type ChartSeries} from '~/App/components/Chart/TimeSeriesChart';
export {default as CopyField} from '~/App/components/Ui/CopyField';
export {default as Led} from '~/App/components/Ui/Led';
export {default as LocalTime} from '~/App/components/Ui/LocalTime';
export {default as ProtocolPills} from '~/App/components/Ui/ProtocolPills';
export {default as QrCode} from '~/App/components/Ui/QrCode';
export {default as RefreshTimer} from '~/App/components/Ui/RefreshTimer';
export {default as SecretField} from '~/App/components/Ui/SecretField';
export {default as StatItem} from '~/App/components/Ui/StatItem';
export {default as StatusNote} from '~/App/components/Ui/StatusNote';
export {default as StatusPill} from '~/App/components/Ui/StatusPill';
export {default as Toast} from '~/App/components/Ui/Toast';
export {useHydrated} from '~/hooks/useHydrated';
export {useRefreshCadence} from '~/hooks/useRefreshCadence';
export {CATEGORICAL_COLORS, DEEMPHASIS_COLOR, SERIES_COLORS} from '~/utils/chartColors';
export * from '~/utils/format';
export {encodeKeyPath, maskKey, maskUrl} from '~/utils/mask';
