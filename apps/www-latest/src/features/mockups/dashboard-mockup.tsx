'use client';

import { CalendarDays, Code, Globe, KeyRound, LayoutDashboard, Link2, Megaphone, Menu, MousePointerClick, Plug, QrCode, Search, TrendingUp, Users } from 'lucide-react';
import { type ReactNode, useEffect, useState } from 'react';
import { Button } from '~/components/ui/actions-controls/button/button';
import { Avatar } from '~/components/ui/data-display/avatar/avatar';
import { Card } from '~/components/ui/data-display/card/card';
import { CHART_COLORS, Chart } from '~/components/ui/data-display/charts/charts';
import { type ChoroplethGeoJSON, ChoroplethMap } from '~/components/ui/data-display/choropleth-map/choropleth-map';
import { DatePicker } from '~/components/ui/forms-inputs/date-picker/date-picker';
import { Select } from '~/components/ui/forms-inputs/select/select';
import { Icon } from '~/components/ui/foundations/icon/icon';
import { Link } from '~/components/ui/foundations/link/link';
import { Layout } from '~/components/ui/layout/layout/layout';
import { Page } from '~/components/ui/layout/page/page';
import { OrganizationSwitcher } from '~/components/ui/navigation/organization-switcher/organization-switcher';
import { SidebarFloat } from '~/components/ui/navigation/sidebar-float/sidebar-float';
import { UserProfile } from '~/components/ui/navigation/user-profile/user-profile';
import { cn } from '~/components/ui/utils/tailwind/cn';
import { sampleByHour, sampleByWeekday, sampleCountries, sampleDaily, sampleDevices, samplePreviousTotal, sampleRange, sampleReferrers, sampleTotal } from './sample-stats';

const LOCALE = 'en-US';
const ALL = '__all__';
const number = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 1 });
const percent = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 0, signDisplay: 'exceptZero', style: 'percent' });
const format = (value: number) => value.toLocaleString(LOCALE);

const toDate = (day: string) => new Date(`${day}T00:00:00Z`);
const shortDay = (day: string) => new Intl.DateTimeFormat(LOCALE, { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(toDate(day));
const longDay = (day: string) => new Intl.DateTimeFormat(LOCALE, { dateStyle: 'medium', timeZone: 'UTC' }).format(toDate(day));
const weekday = (index: number) => new Intl.DateTimeFormat(LOCALE, { timeZone: 'UTC', weekday: 'short' }).format(new Date(Date.UTC(2023, 0, 1 + index)));
const pickerDate = (day: string) => {
	const [year, month, date] = day.split('-').map(Number);
	return new Date(year, month - 1, date);
};
function countryName(code: string) {
	if (code === 'unknown') return 'Unknown';
	try {
		return new Intl.DisplayNames([LOCALE], { type: 'region' }).of(code) ?? code;
	} catch {
		return code;
	}
}

const NAV = [
	{ icon: LayoutDashboard, label: 'Dashboard' },
	{ icon: Link2, label: 'Links' },
	{ icon: QrCode, label: 'QR Codes' },
	{ icon: Megaphone, label: 'Campaigns' },
	{ icon: Globe, label: 'Domains' },
	{ icon: Users, label: 'Users' },
	{ icon: KeyRound, label: 'API Keys' },
	{ icon: Code, label: 'Docs' },
	{ icon: Plug, label: 'MCP' },
] as const;

export type NavLabel = (typeof NAV)[number]['label'];

/** The apps/web dashboard (layout + dashboard page) rendered with the same components and fixed sample data. */
export function DashboardMockup({ className }: { className?: string }) {
	const [active, setActive] = useState<NavLabel>('Dashboard');
	return (
		<AppShell active={active} className={className} onActiveChange={setActive}>
			<DashboardPage />
		</AppShell>
	);
}

/**
 * The apps/web layout: the floating sidebar and the scrolling content area, around `children` as the page.
 * It fills its parent, which must be `relative` with a height: the sidebar floats inside it instead of the viewport.
 */
export function AppShell({
	active,
	onActiveChange,
	defaultCollapsed = false,
	className,
	children,
}: {
	active: NavLabel;
	onActiveChange?: (label: NavLabel) => void;
	defaultCollapsed?: boolean;
	className?: string;
	children: ReactNode;
}) {
	const [collapsed, setCollapsed] = useState(defaultCollapsed);
	const [mobileOpen, setMobileOpen] = useState(false);

	return (
		<div className={cn('relative h-full w-full overflow-hidden bg-background font-primary text-foreground', className)}>
			<SidebarFloat
				className={cn('absolute inset-y-3', mobileOpen ? 'translate-x-0' : '')}
				collapsed={collapsed}
				lang={{ closeMenu: 'Close menu', collapseSidebar: 'Collapse sidebar', expandSidebar: 'Expand sidebar', primary: 'Primary' }}
				mobileOpen={mobileOpen}
				onCollapsedChange={setCollapsed}
				onMobileOpenChange={setMobileOpen}
			>
				<SidebarFloat.Header>
					<SidebarFloat.Brand as='span' label='shortly'>
						<img alt='' className='size-7 object-contain' height={28} src='/useshortly-logo.png' width={28} />
					</SidebarFloat.Brand>
					<SidebarFloat.CollapseTrigger />
					<SidebarFloat.MobileCloseTrigger />
				</SidebarFloat.Header>
				<OrganizationMenu collapsed={collapsed} />
				<SidebarFloat.Nav>
					{NAV.map(item => (
						<SidebarFloat.Item
							active={active === item.label}
							as='button'
							className='text-left'
							icon={item.icon}
							key={item.label}
							label={item.label}
							onClick={() => onActiveChange?.(item.label)}
							type='button'
						/>
					))}
				</SidebarFloat.Nav>
				<SidebarFloat.Footer>
					<SidebarFloat.Item as='button' className='border border-border' icon={Search} label='Open to search' type='button' />
					<SidebarFloat.Divider className='mx-0 w-full' />
					<li>
						<SidebarFloat.Hint label='John Doe'>
							<UserProfile>
								<UserProfile.Trigger
									avatar={
										<Avatar size='sm'>
											<div className='absolute inset-0 flex items-center justify-center bg-muted text-muted-foreground'>JD</div>
										</Avatar>
									}
									className={cn(collapsed && 'md:h-9 md:justify-center md:p-0 md:[&>span]:hidden')}
									email='john.doe@acme.com'
									name='John Doe'
								/>
							</UserProfile>
						</SidebarFloat.Hint>
					</li>
				</SidebarFloat.Footer>
			</SidebarFloat>

			<div
				className={cn('flex h-full flex-col overflow-y-auto scrollbar-quiet transition-[padding] duration-300 ease-in-out motion-reduce:transition-none', collapsed ? 'md:pl-20' : 'md:pl-68')}
			>
				<Layout.HStack className='w-full p-2 md:hidden'>
					<Button aria-label='Open menu' className='rounded-md p-2' onClick={() => setMobileOpen(true)} type='button' variant='secondary'>
						<Button.Icon icon={<Icon icon={Menu} size='md' />} />
					</Button>
				</Layout.HStack>
				<main className='min-h-0 flex-1'>{children}</main>
			</div>
		</div>
	);
}

function OrganizationMenu({ collapsed }: { collapsed: boolean }) {
	return (
		<SidebarFloat.Hint label='Acme Inc.'>
			<OrganizationSwitcher value='1'>
				<OrganizationSwitcher.Trigger
					aria-label='Switch organization'
					className={cn('w-full', collapsed ? ['md:justify-center md:px-0', 'md:[&>:not(:first-child)]:hidden'] : 'border border-border')}
					wrapperClassName='w-full'
				>
					<OrganizationSwitcher.Logo name='Acme Inc.' size='sm' />
					<OrganizationSwitcher.Details>
						<OrganizationSwitcher.Name>Acme Inc.</OrganizationSwitcher.Name>
						<OrganizationSwitcher.Description>Marketing team</OrganizationSwitcher.Description>
					</OrganizationSwitcher.Details>
				</OrganizationSwitcher.Trigger>
				<OrganizationSwitcher.Content>
					<OrganizationSwitcher.Item selectedLabel='Selected' value='1'>
						<OrganizationSwitcher.Logo name='Acme Inc.' size='sm' />
						<OrganizationSwitcher.Details>
							<OrganizationSwitcher.Name>Acme Inc.</OrganizationSwitcher.Name>
							<OrganizationSwitcher.Description>Marketing team</OrganizationSwitcher.Description>
						</OrganizationSwitcher.Details>
					</OrganizationSwitcher.Item>
					<OrganizationSwitcher.Item selectedLabel='Selected' value='2'>
						<OrganizationSwitcher.Logo name='Side Project' size='sm' />
						<OrganizationSwitcher.Details>
							<OrganizationSwitcher.Name>Side Project</OrganizationSwitcher.Name>
						</OrganizationSwitcher.Details>
					</OrganizationSwitcher.Item>
				</OrganizationSwitcher.Content>
			</OrganizationSwitcher>
		</SidebarFloat.Hint>
	);
}

function DashboardPage() {
	const [link, setLink] = useState('1');
	const [range, setRange] = useState(sampleRange);
	const days = sampleDaily.length;

	return (
		<Page.Root className='min-h-full py-3 sm:py-3' size='full'>
			<Page.Header>
				<div>
					<Page.Title>Dashboard</Page.Title>
					<Page.Description>Click analytics of one link. Days and hours are in UTC.</Page.Description>
				</div>
				<Page.Actions>
					<div className='w-full sm:w-72'>
						<Select.Root<string> onChange={setLink} value={link}>
							<Select.Trigger aria-label='Link'>
								<Select.Value placeholder='Select a link' />
							</Select.Trigger>
							<Select.Content>
								<Select.ItemList>
									<Select.Item label='go.acme.com/launch' value='1'>
										go.acme.com/launch
									</Select.Item>
									<Select.Item label='go.acme.com/black-friday' value='2'>
										go.acme.com/black-friday
									</Select.Item>
									<Select.Item label='go.acme.com/newsletter' value='3'>
										go.acme.com/newsletter
									</Select.Item>
								</Select.ItemList>
							</Select.Content>
						</Select.Root>
					</div>
				</Page.Actions>
			</Page.Header>

			<Page.Body className='gap-4'>
				<div className='grid grid-cols-1 items-end gap-3 sm:grid-cols-2 xl:grid-cols-4'>
					<div className='min-w-0'>
						<DatePicker.Root
							lang={{
								apply: 'Apply',
								calendar: 'Calendar',
								clear: 'Clear',
								from: 'From',
								nextMonth: 'Next month',
								previousMonth: 'Previous month',
								to: 'To',
								weekdays: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'],
							}}
							locale={LOCALE}
							maxDate={pickerDate(sampleRange.to)}
							mode='range'
							onChange={value => {
								if (!value.from || !value.to) return;
								const day = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
								setRange({ from: day(value.from), to: day(value.to) });
							}}
							value={{ from: pickerDate(range.from), to: pickerDate(range.to) }}
						>
							<DatePicker.Label>Period</DatePicker.Label>
							<DatePicker.Trigger placeholder='Select a period' />
							<DatePicker.Content />
						</DatePicker.Root>
					</div>
					<FilterSelect items={sampleCountries.filter(country => country.name !== 'unknown').map(country => ({ label: countryName(country.name), value: country.name }))} label='Country' />
					<FilterSelect items={['Mobile', 'Tablet', 'Desktop', 'Unknown'].map(device => ({ label: device, value: device }))} label='Device' />
					<FilterSelect items={sampleReferrers.map(referrer => ({ label: referrer.name, value: referrer.name }))} label='Referrer' />
				</div>

				<div className='grid grid-cols-12 gap-4'>
					<Metrics days={days} />
					<Panel className='col-span-12 lg:col-span-8' title='Clicks over time'>
						<Chart.Area
							areas={[{ dataKey: 'clicks', name: 'Clicks' }]}
							data={sampleDaily.map(day => ({ clicks: day.clicks, label: shortDay(day.date) }))}
							legend={false}
							valueFormatter={format}
							xAxisKey='label'
						/>
					</Panel>
					<Panel className='col-span-12 lg:col-span-4' title='Devices'>
						<Chart.Donut centerLabel='Clicks' centerValue={format(sampleTotal)} data={sampleDevices.map(device => ({ name: device.name, value: device.clicks }))} />
					</Panel>
					<WorldMap className='col-span-12 lg:col-span-8' />
					<Panel className='col-span-12 lg:col-span-4' title='Top countries'>
						<Ranking items={sampleCountries.slice(0, 8).map(country => ({ clicks: country.clicks, name: countryName(country.name) }))} />
					</Panel>
					<Panel className='col-span-12 lg:col-span-6' title='Top referrers'>
						<Ranking items={sampleReferrers.map(referrer => ({ clicks: referrer.clicks, name: referrer.name }))} />
					</Panel>
					<Panel className='col-span-12 lg:col-span-6' title='Clicks by hour'>
						<Chart.Bar
							bars={[{ color: CHART_COLORS.blue, dataKey: 'clicks', name: 'Clicks', radius: [4, 4, 0, 0] }]}
							data={sampleByHour.map((clicks, hour) => ({ clicks, label: String(hour).padStart(2, '0') }))}
							xAxisKey='label'
						/>
					</Panel>
					<Panel className='col-span-12' title='Clicks by weekday'>
						<Chart.Bar
							bars={[{ color: CHART_COLORS.blue, dataKey: 'clicks', name: 'Clicks', radius: [4, 4, 0, 0] }]}
							data={sampleByWeekday.map((clicks, index) => ({ clicks, label: weekday(index) }))}
							size='sm'
							xAxisKey='label'
						/>
					</Panel>
				</div>
			</Page.Body>
		</Page.Root>
	);
}

function FilterSelect({ label, items }: { label: string; items: { label: string; value: string }[] }) {
	const [value, setValue] = useState(ALL);
	return (
		<div className='min-w-0'>
			<Select.Root<string> onChange={setValue} value={value}>
				<Select.Label>{label}</Select.Label>
				<Select.Trigger>
					<Select.Value />
				</Select.Trigger>
				<Select.Content>
					<Select.ItemList>
						<Select.Item label='All' value={ALL}>
							All
						</Select.Item>
						{items.map(item => (
							<Select.Item key={item.value} label={item.label} value={item.value}>
								{item.label}
							</Select.Item>
						))}
					</Select.ItemList>
				</Select.Content>
			</Select.Root>
		</div>
	);
}

export function Panel({ title, className, children }: { title: string; className?: string; children: ReactNode }) {
	return (
		<Card as='section' className={className}>
			<Card.Header>
				<Card.Title>{title}</Card.Title>
			</Card.Header>
			<Card.Content>{children}</Card.Content>
		</Card>
	);
}

export function Ranking({ items }: { items: { name: string; clicks: number }[] }) {
	return <Chart.Bar bars={[{ color: CHART_COLORS.blue, dataKey: 'clicks', name: 'Clicks', radius: [0, 4, 4, 0] }]} data={items} layout='vertical' valueFormatter={format} xAxisKey='name' />;
}

function Metrics({ days }: { days: number }) {
	const peak = sampleDaily.reduce((best, day) => (day.clicks > best.clicks ? day : best));
	const top = sampleCountries[0];
	const change = (sampleTotal - samplePreviousTotal) / samplePreviousTotal;

	return (
		<>
			<Chart.Stat
				className='col-span-12 sm:col-span-6 lg:col-span-3'
				description='Clicks in the selected period that match the filters.'
				hint={`${percent.format(change)} vs the previous ${days} days`}
				icon={<Icon icon={MousePointerClick} size='sm' />}
				label='Total clicks'
				tone='positive'
				value={number.format(sampleTotal)}
			/>
			<Chart.Stat
				className='col-span-12 sm:col-span-6 lg:col-span-3'
				description='Total clicks divided by the days in the period.'
				hint='clicks per day'
				icon={<Icon icon={TrendingUp} size='sm' />}
				label='Daily average'
				value={number.format(sampleTotal / days)}
			/>
			<Chart.Stat
				className='col-span-12 sm:col-span-6 lg:col-span-3'
				description='The day of the period with the most clicks.'
				hint={longDay(peak.date)}
				icon={<Icon icon={CalendarDays} size='sm' />}
				label='Best day'
				value={number.format(peak.clicks)}
			/>
			<Chart.Stat
				className='col-span-12 sm:col-span-6 lg:col-span-3'
				description='The country that brought the most clicks.'
				hint={`Clicks: ${number.format(top.clicks)}`}
				icon={<Icon icon={Globe} size='sm' />}
				label='Top country'
				value={countryName(top.name)}
			/>
		</>
	);
}

const mapValues = Object.fromEntries(sampleCountries.filter(country => country.name !== 'unknown').map(country => [country.name, country.clicks]));
const withoutCountry = sampleCountries.find(country => country.name === 'unknown')?.clicks ?? 0;

/** The same world map as apps/web, fed from the copy of `public/geo/world.geojson`. */
export function WorldMap({ className }: { className?: string }) {
	const [world, setWorld] = useState<ChoroplethGeoJSON | null>(null);
	const [selected, setSelected] = useState<string | null>(null);

	useEffect(() => {
		let cancelled = false;
		fetch('/geo/world.geojson')
			.then(response => response.json() as Promise<ChoroplethGeoJSON>)
			.then(data => {
				if (!cancelled) setWorld(data);
			})
			.catch(() => undefined);
		return () => {
			cancelled = true;
		};
	}, []);

	return (
		<Panel className={className} title='Clicks by country'>
			{world ? (
				<ChoroplethMap
					color={CHART_COLORS.blue}
					data={world}
					formatValue={format}
					idKey='id'
					onSelectedChange={region => setSelected(region?.id ?? null)}
					projection='equalEarth'
					selected={selected}
					valueLabel='Clicks'
					values={mapValues}
				>
					<ChoroplethMap.Canvas
						renderTooltip={region => (
							<div className='flex flex-col gap-1'>
								<p className='font-medium'>{countryName(region.id)}</p>
								<p className='text-muted-foreground'>Clicks: {region.value === undefined ? '0' : format(region.value)}</p>
							</div>
						)}
					/>
					<ChoroplethMap.Legend noDataLabel='No clicks' />
				</ChoroplethMap>
			) : (
				<div className='aspect-video w-full animate-pulse rounded-md bg-muted' />
			)}
			<p className='mt-3 text-muted-foreground text-xs'>{withoutCountry} clicks without a known country.</p>
			<Link className='mt-2 text-xs' href='https://db-ip.com' target='_blank' variant='muted'>
				IP Geolocation by DB-IP
			</Link>
		</Panel>
	);
}
