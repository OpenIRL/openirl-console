// Masked credential field: stream keys stay hidden unless revealed. Copy
// always copies the real value (so it never has to be shown to be used).
import {type FC, useState} from 'react';

import {useCopy} from '~/hooks/useCopy';

type SecretFieldProps = {
    label: string;
    value: string;
    masked: string;
    actions?: React.ReactNode;
    /** Render as a code block (config snippets) instead of a single line. */
    multiline?: boolean;
};

const SecretField: FC<SecretFieldProps> = ({
    label,
    value,
    masked,
    actions,
    multiline = false
}) => {
    const [revealed, setRevealed] = useState(false);
    const {copied, copy} = useCopy(value);
    const shown = revealed ? value : masked;

    return (
        <div className="secret-field">
            <div className="secret-label">{label}</div>
            <div className={`secret-box${multiline ? ' multiline' : ''}`}>
                {multiline ? (
                    <pre className={`secret-value${revealed ? '' : ' masked'}`}>{shown}</pre>
                ) : (
                    <span className={`secret-value${revealed ? '' : ' masked'}`}>{shown}</span>
                )}
                <button
          type="button"
          className="icon-btn"
          onClick={() => setRevealed(!revealed)}
          title={revealed ? 'Hide' : 'Reveal'}
          aria-label={revealed ? 'Hide value' : 'Reveal value'}
                >
                    <i className={`bi bi-eye${revealed ? '-slash' : ''}`}></i>
                </button>
                <button
          type="button"
          className={`icon-btn ${copied ? 'text-success' : ''}`}
          onClick={copy}
          title="Copy to clipboard"
          aria-label="Copy to clipboard"
                >
                    <i className={`bi bi-${copied ? 'check2' : 'clipboard'}`}></i>
                </button>
                {actions}
            </div>
        </div>
    );
};

export default SecretField;
