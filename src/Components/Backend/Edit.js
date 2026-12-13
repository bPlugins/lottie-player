import { useBlockProps } from '@wordpress/block-editor';

import useIframeAssetSync from '../../../../bpl-tools/hooks/useIframeAssetSync';

import Settings from './Settings/Settings';
import Style from '../Common/Style';
import DotLottiePlayer from '../Common/DotLottiePlayer';
import { prefix } from '../../utils/data';

const Edit = props => {
	const { attributes, setAttributes } = props;
	const blockProps = useBlockProps();

	useIframeAssetSync(['lpb-lottie-player-editor-style-css', 'lpb-lottie-player-style-css']);

	return <>
		<Settings attributes={attributes} setAttributes={setAttributes} />

		<div {...blockProps}>
			<Style attributes={attributes} id={blockProps.id} />

			<div className={prefix}>
				{/* Built again whenever a player option changes, see DotLottiePlayer */}
				<DotLottiePlayer attributes={attributes} />
			</div>
		</div>
	</>;
};
export default Edit;