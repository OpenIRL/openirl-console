// QR code as inline SVG — no <img>, no canvas, so it needs nothing the CSP
// doesn't already allow and stays crisp at any size. Always black on white
// with the spec's quiet zone: scanners need the contrast, whatever the
// page theme. Encoded on the client, only while the containing dialog is
// open (the payload carries a stream key).
import {create} from 'qrcode';
import {type FC, useMemo} from 'react';

const QUIET_ZONE = 4; // modules on every side, per ISO/IEC 18004

type QrCodeProps = {value: string; label: string; className?: string};

const QrCode: FC<QrCodeProps> = ({value, label, className}) => {
    const {size, path} = useMemo(() => {
        const modules = create(value, {errorCorrectionLevel: 'M'}).modules;
        let d = '';
        for (let row = 0; row < modules.size; row++) {
            for (let col = 0; col < modules.size; col++) {
                if (modules.get(row, col)) {
                    d += `M${col + QUIET_ZONE} ${row + QUIET_ZONE}h1v1h-1z`;
                }
            }
        }
        return {size: modules.size + 2 * QUIET_ZONE, path: d};
    }, [value]);

    return (
        <svg
      className={className}
      viewBox={`0 0 ${size} ${size}`}
      role="img"
      aria-label={label}
      shapeRendering="crispEdges"
        >
            <rect width={size} height={size} fill="#fff" />
            <path d={path} fill="#000" />
        </svg>
    );
};

export default QrCode;
