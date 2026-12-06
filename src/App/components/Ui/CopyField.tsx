// Non-secret sibling of SecretField (hosts, ports): same box, copy only.
import type {FC} from 'react';

import {useCopy} from '~/hooks/useCopy';

type CopyFieldProps = {label: string; value: string};

const CopyField: FC<CopyFieldProps> = ({label, value}) => {
    const {copied, copy} = useCopy(value);
    return (
        <div className="secret-field">
            <div className="secret-label">{label}</div>
            <div className="secret-box">
                <span className="secret-value">{value}</span>
                <button
          type="button"
          className={`icon-btn ${copied ? 'text-success' : ''}`}
          onClick={copy}
          title="Copy to clipboard"
          aria-label="Copy to clipboard"
                >
                    <i className={`bi bi-${copied ? 'check2' : 'clipboard'}`}></i>
                </button>
            </div>
        </div>
    );
};

export default CopyField;
