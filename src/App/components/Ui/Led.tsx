// LED status language — the console's signal vocabulary.
import type {FC} from 'react';

type LedProps = {live: boolean};

const Led: FC<LedProps> = ({live}) => {
    return (
        <span className={`led${live ? ' live' : ''}`} aria-hidden="true" />
    );
};

export default Led;
