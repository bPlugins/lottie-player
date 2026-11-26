import { __, sprintf } from '@wordpress/i18n';
import { withSelect } from '@wordpress/data';
import { InspectorControls, AlignmentToolbar, BlockControls } from '@wordpress/block-editor';
import { TabPanel, PanelBody, TextControl, __experimentalNumberControl as NumberControl, ToggleControl, RangeControl, SelectControl, __experimentalUnitControl as UnitControl } from '@wordpress/components';
import { produce } from 'immer';

import { Label, ColorControl, BtnGroup, HelpPanel, InlineMediaUpload, BBlocksAds, Notice } from '../../../../../bpl-tools/Components';
import { AdvertiseCard, PremiumBadge, PremiumPanel } from '../../../../../bpl-tools/ProControls';
import { pxUnit, perUnit, emUnit } from '../../../../../bpl-tools/utils/options';
import { tabController } from '../../../../../bpl-tools/utils/functions';
import { primaryColor, secondaryColor } from '../../../../../bpl-tools/utils/data';

import { modes, directions, interactivities, freeInteractivities, generalStyleTabs } from '../../../utils/options';
import { actionsOnInteractivityChange } from '../../../utils/functions';
import { pricingUrl } from '../../../utils/data';

const Settings = ({ attributes, setAttributes }) => {
	const { playerAlign, file, isControls, isAutoplay, isLoop, isHover, mode, direction, count, speed, description, isLazyLoad, isReducedMotion, link, isLinkInNewTab, interactivity, interactivityActions, width, background, controlsHeight, controlsBG, controlsIconColor, controlsIconHoverColor, controlsIconActiveColor, controlsTrackColor, controlsThumbColor } = attributes;

	const panelBodyIF = {
		className: 'bPlPanelBody',
		initialOpen: false
	}

	// Pro interactivities stay visible but can't be picked in the free version
	const interactivityOptions = interactivities.map(option => freeInteractivities.includes(option.value) ? option : { ...option, label: `${option.label} (${__('Pro', 'embed-lottie-player')})`, disabled: true });

	return <>
		<InspectorControls>
			<div className='bPlInspectorInfo'>
				<BBlocksAds />
			</div>


			<TabPanel className='bPlTabPanel' activeClass='activeTab' tabs={generalStyleTabs} onSelect={tabController}>{tab => <>
				{'general' === tab.name && <>
					<HelpPanel slug='embed-lottie-player' docsLink='https://bplugins.com/docs/lottie-player/' />


					<PanelBody className='bPlPanelBody' title={__('Player', 'embed-lottie-player')}>
						<Label className='mb5'>{__('Lottie file url:', 'embed-lottie-player')}</Label>
						<InlineMediaUpload value={file} types={['application/json']} onChange={val => setAttributes({ file: val })} placeholder={__('Enter lottie file url', 'embed-lottie-player')} />
						<Notice>{__('Support only .json or .lottie file!', 'embed-lottie-player')}</Notice>

						<ToggleControl className='mt20' label={__('Show Controls', 'embed-lottie-player')} checked={isControls} onChange={val => setAttributes({ isControls: val })} />

						<ToggleControl className='mt10' label={__('Enable Autoplay', 'embed-lottie-player')} checked={isAutoplay} onChange={val => setAttributes({ isAutoplay: val })} />

						<ToggleControl className='mt10' label={__('Enable Loop', 'embed-lottie-player')} checked={isLoop} onChange={val => setAttributes({ isLoop: val })} />

						<ToggleControl className='mt10' label={__('Enable Hover', 'embed-lottie-player')} checked={isHover} onChange={val => setAttributes({ isHover: val })} />

						<BtnGroup className='mt20' label={__('Mode:', 'embed-lottie-player')} value={mode} onChange={val => setAttributes({ mode: val })} options={modes} />

						<BtnGroup className='mt20' label={__('Direction:', 'embed-lottie-player')} value={direction} onChange={val => setAttributes({ direction: parseInt(val) })} options={directions} />

						<RangeControl className='mt20' label={__('Count (Set 0 to infinite):', 'embed-lottie-player')} value={count} onChange={val => setAttributes({ count: val })} min={0} max={50} step={1} />

						<RangeControl className='mt20' label={__('Speed:', 'embed-lottie-player')} value={speed} onChange={val => setAttributes({ speed: val })} min={0.01} max={20} step={.01} />

						<Label>{__('Link the player:', 'embed-lottie-player')}</Label>
						<TextControl value={link} onChange={val => setAttributes({ link: val })} />
						<Notice>{__('If you want to link the player, enter the link here. Otherwise, leave as blank.', 'embed-lottie-player')}</Notice>

						<ToggleControl className='mt20' label={__('Open link in a new tab', 'embed-lottie-player')} checked={isLinkInNewTab} onChange={val => setAttributes({ isLinkInNewTab: val })} />

						<Notice status='premium' isIcon={true}>{__('Unlock interval between loops, play segment, scroll & cursor interactivity and caption with Premium version.', 'embed-lottie-player')}</Notice>
					</PanelBody>


					<PanelBody title={__('Interactivity', 'embed-lottie-player')} {...panelBodyIF}>
						<SelectControl label={__('Interactivity:', 'embed-lottie-player')} value={interactivity} onChange={val => {
							if (!freeInteractivities.includes(val)) return;

							setAttributes({
								interactivity: val,
								interactivityMode: 'playAnimationWhenVisible' === val ? 'scroll' : '',
								interactivityActions: actionsOnInteractivityChange(val)
							});
						}} options={interactivityOptions} />

						<Notice>{__('Interactivity will not working in backend(editor).', 'embed-lottie-player')}</Notice>

						{'playAnimationWhenVisible' === interactivity && <>
							<NumberControl className='mt20' label={__('Offset (%)', 'embed-lottie-player')} labelPosition='left' value={interactivityActions?.[0]?.visibility?.[0] * 100} onChange={val => setAttributes({
								interactivityActions: produce(interactivityActions, draft => {
									draft[0].visibility[0] = parseFloat(val) / 100;
								})
							})} />

							<Notice>{sprintf(/* translators: %s: Viewport offset percentage. */ __('Play animation when lottie player reached at %s %% of viewport', 'embed-lottie-player'), interactivityActions?.[0]?.visibility?.[0] * 100)}</Notice>
						</>}

						<Notice status='premium' isIcon={true}>{__('Sync with scroll, scroll relative to container, scroll with offset, cursor position and movement, and play on click are available in the Premium version.', 'embed-lottie-player')}</Notice>
					</PanelBody>


					<PanelBody title={<>
						{__('Caption', 'embed-lottie-player')}
						<PremiumBadge />
					</>} {...panelBodyIF}>
						<PremiumPanel title={__('Lottie Caption', 'embed-lottie-player')} description={__('Add engaging captions to your animations - control text, alignment, typography, colors & spacing to match your brand.', 'embed-lottie-player')} pricingUrl={pricingUrl} />
					</PanelBody>


					<PanelBody title={__('Performance & Accessibility', 'embed-lottie-player')} {...panelBodyIF}>
						<ToggleControl label={__('Lazy Load', 'embed-lottie-player')} checked={isLazyLoad} onChange={val => setAttributes({ isLazyLoad: val })} />
						<Notice>{__('Load the animation only when it is about to enter the viewport.', 'embed-lottie-player')}</Notice>

						<ToggleControl className='mt20' label={__('Respect Reduced Motion', 'embed-lottie-player')} checked={isReducedMotion} onChange={val => setAttributes({ isReducedMotion: val })} />
						<Notice>{__('Disable autoplay and motion driven interactivity for visitors who prefer reduced motion.', 'embed-lottie-player')}</Notice>

						{isReducedMotion && <Notice>{__('Works only when Reduce Motion is on in the visitor\'s device settings.', 'embed-lottie-player')}</Notice>}

						<Label className='mt20'>{__('Description:', 'embed-lottie-player')}</Label>
						<TextControl value={description} onChange={val => setAttributes({ description: val })} />
						<Notice>{__('Describe the animation for screen reader users.', 'embed-lottie-player')}</Notice>
					</PanelBody>
				</>}


				{'style' === tab.name && <>
					<PanelBody className='bPlPanelBody' title={__('Player', 'embed-lottie-player')}>
						<UnitControl label={__('Width:', 'embed-lottie-player')} labelPosition='left' value={width} onChange={val => setAttributes({ width: val })} units={[pxUnit(), perUnit(), emUnit()]} />

						<ColorControl label={__('Background Color:', 'embed-lottie-player')} value={background} onChange={val => setAttributes({ background: val })} defaultColor='#0000' />
					</PanelBody>


					{isControls && <PanelBody title={__('Controls', 'embed-lottie-player')}{...panelBodyIF}>
						<UnitControl label={__('Height:', 'embed-lottie-player')} labelPosition='left' value={controlsHeight} onChange={val => setAttributes({ controlsHeight: val })} units={[pxUnit(), perUnit(), emUnit()]} />

						<ColorControl label={__('Background Color:', 'embed-lottie-player')} value={controlsBG} onChange={val => setAttributes({ controlsBG: val })} defaultColor='#0000' />

						<ColorControl label={__('Icons Color:', 'embed-lottie-player')} value={controlsIconColor} onChange={val => setAttributes({ controlsIconColor: val })} defaultColor={primaryColor} />

						<ColorControl label={__('Icons Hover Color:', 'embed-lottie-player')} value={controlsIconHoverColor} onChange={val => setAttributes({ controlsIconHoverColor: val })} defaultColor={secondaryColor} />

						<ColorControl label={__('Icons Active Color:', 'embed-lottie-player')} value={controlsIconActiveColor} onChange={val => setAttributes({ controlsIconActiveColor: val })} defaultColor={secondaryColor} />

						<ColorControl label={__('Track Color:', 'embed-lottie-player')} value={controlsTrackColor} onChange={val => setAttributes({ controlsTrackColor: val })} defaultColor={secondaryColor} />

						<ColorControl label={__('Thumb Color:', 'embed-lottie-player')} value={controlsThumbColor} onChange={val => setAttributes({ controlsThumbColor: val })} defaultColor={primaryColor} />
					</PanelBody>}
				</>}
			</>}</TabPanel>


			<AdvertiseCard planLink={pricingUrl} />
		</InspectorControls>


		<BlockControls>
			<AlignmentToolbar value={playerAlign} onChange={val => setAttributes({ playerAlign: val })} describedBy={__('Player Alignment', 'embed-lottie-player')} alignmentControls={[
				{ title: __('Player in left', 'embed-lottie-player'), align: 'left', icon: 'align-left' },
				{ title: __('Player in center', 'embed-lottie-player'), align: 'center', icon: 'align-center' },
				{ title: __('Player in right', 'embed-lottie-player'), align: 'right', icon: 'align-right' }
			]} />
		</BlockControls>
	</>;
};
export default withSelect((select) => {
	return {
		currentPostId: select('core/editor').getCurrentPostId()
	};
})(Settings);
