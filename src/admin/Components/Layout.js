import { __ } from '@wordpress/i18n';
import { Outlet, Link, useLocation } from 'react-router-dom';

import Header from '../../../../bpl-tools/Admin/Header/Free';

const navigation = [
	{ name: __('Welcome', 'embed-lottie-player'), href: '/welcome' },
	{ name: __('Demos', 'embed-lottie-player'), href: '/demos' },
	{ name: __('Pricing', 'embed-lottie-player'), href: '/pricing' },
	{ name: __('Feature Comparison', 'embed-lottie-player'), href: '/feature-comparison' }
];

const Layout = (props) => {
	const location = useLocation();

	return <div className='bPlDashboard'>
		<Header {...props}>
			<nav className='bPlDashboardNav'>
				{navigation?.map((item, index) => <Link
					key={index}
					to={item.href}
					className={`navLink ${location.pathname === item.href ? 'active' : ''}`}
				>
					{item.name}
				</Link>)}
			</nav>
		</Header>

		<main className='bPlDashboardMain'>
			<Outlet />
		</main>
	</div>
}
export default Layout;