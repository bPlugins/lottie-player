import './style.scss';

/**
 * The info notice under a setting. It has the markup and look of the bpl-tools Notice, without the
 * statuses this plugin never uses.
 */
const Notice = ({ children }) => <div className='bPlNotice info bPlMT10'>
	<span>{children}</span>
</div>;
export default Notice;
