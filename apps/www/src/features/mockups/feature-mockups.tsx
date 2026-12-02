'use client';

import type { ColumnDef } from '@tanstack/react-table';
import { BadgeCheck, Download, Palette, Pencil, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { type ReactNode, useState } from 'react';
import { Button } from '~/components/ui/actions-controls/button/button';
import { Avatar } from '~/components/ui/data-display/avatar/avatar';
import { Badge } from '~/components/ui/data-display/badge/badge';
import { ColorPicker } from '~/components/ui/data-display/color-picker/color-picker';
import { DataTable, type DataTableFeatures } from '~/components/ui/data-display/data-table/data-table';
import { Combobox } from '~/components/ui/forms-inputs/combobox/combobox';
import { DatePicker } from '~/components/ui/forms-inputs/date-picker/date-picker';
import { Input } from '~/components/ui/forms-inputs/input/input';
import { NumberInput } from '~/components/ui/forms-inputs/number-input/number-input';
import { Page } from '~/components/ui/layout/page/page';
import { Modal } from '~/components/ui/overlays-feedback/modal/modal';
import { cn } from '~/components/ui/utils/tailwind/cn';

const LOCALE = 'en-US';
const dateTime = (value: string) => new Intl.DateTimeFormat(LOCALE, { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' }).format(new Date(value));

/** The panel of an apps/web `Modal.Content`, drawn in place instead of in a portal over the page. */
function DialogFrame({ className, children }: { className?: string; children: ReactNode }) {
	return <div className={cn('relative w-full max-w-lg rounded-lg border border-border bg-background p-6 text-foreground shadow-lg', className)}>{children}</div>;
}

/** The "New link" dialog of the Links page, filled in. */
export function CreateLinkMockup({ className }: { className?: string }) {
	const [expiresAt, setExpiresAt] = useState<Date | null>(new Date(Date.UTC(2026, 11, 31, 23, 55)));
	const [maxClicks, setMaxClicks] = useState<number | null>(500);
	const [domain, setDomain] = useState<string | null>('1');
	const [campaign, setCampaign] = useState<string | null>('1');
	const [channel, setChannel] = useState<string | null>('1');

	return (
		<DialogFrame className={cn('max-w-2xl', className)}>
			<Modal.Header>
				<Modal.Title>New link</Modal.Title>
				<Modal.Description>Paste a long URL and, if you want, shape how the short link behaves.</Modal.Description>
			</Modal.Header>
			<Modal.Body>
				<div className='grid gap-4 sm:grid-cols-2'>
					<div className='sm:col-span-2'>
						<Input>
							<Input.Label required>Destination URL</Input.Label>
							<Input.Field autoComplete='off' defaultValue='https://acme.com/blog/launch-week-2026' inputMode='url' />
						</Input>
					</div>
					<Input>
						<Input.Label>Custom alias</Input.Label>
						<Input.Help description='Leave empty for a random code. 3 to 15 letters, numbers, - or _ (not 7 characters).' />
						<Input.Field autoComplete='off' defaultValue='launch' />
					</Input>
					<Combobox lang={{ clearSelection: 'Clear' }} onValueChange={setDomain} value={domain}>
						<Combobox.Label>Domain</Combobox.Label>
						<Combobox.Input placeholder='Default domain' />
						<Combobox.Content>
							<Combobox.Item value='1'>go.acme.com</Combobox.Item>
							<Combobox.Item value='2'>links.acme.com</Combobox.Item>
						</Combobox.Content>
					</Combobox>
					<DatePicker.Root granularity='minute' minuteStep={5} onChange={setExpiresAt} value={expiresAt}>
						<DatePicker.Label>Expires on</DatePicker.Label>
						<DatePicker.Trigger />
						<DatePicker.Content />
					</DatePicker.Root>
					<NumberInput.Root min={1} onValueChange={setMaxClicks} value={maxClicks}>
						<NumberInput.Label>Click limit</NumberInput.Label>
						<NumberInput.Decrement />
						<NumberInput.Field />
						<NumberInput.Increment />
					</NumberInput.Root>
					<Combobox lang={{ clearSelection: 'Remove campaign' }} onValueChange={setCampaign} value={campaign}>
						<Combobox.Label>Campaign (optional)</Combobox.Label>
						<Combobox.Input placeholder='No campaign' />
						<Combobox.Content>
							<Combobox.Item value='1'>launch-week</Combobox.Item>
							<Combobox.Item value='2'>black-friday</Combobox.Item>
						</Combobox.Content>
					</Combobox>
					<Combobox lang={{ clearSelection: 'Remove channel' }} onValueChange={setChannel} value={channel}>
						<Combobox.Label>Channel</Combobox.Label>
						<Combobox.Input placeholder='Choose a channel' />
						<Combobox.Content>
							<Combobox.Item value='1'>newsletter</Combobox.Item>
							<Combobox.Item value='2'>linkedin</Combobox.Item>
						</Combobox.Content>
					</Combobox>
					<div className='flex flex-col gap-2 sm:col-span-2'>
						<p className='font-medium text-sm'>Final destination</p>
						<code className='break-all rounded-md bg-muted px-3 py-2 font-mono text-xs'>
							https://acme.com/blog/launch-week-2026?utm_source=newsletter&amp;utm_medium=useshortly&amp;utm_campaign=launch-week
						</code>
					</div>
					<div className='sm:col-span-2'>
						<Input>
							<Input.Label>Password</Input.Label>
							<Input.Field autoComplete='new-password' defaultValue='launch-2026' type='password' />
							<Input.PasswordToggle />
						</Input>
					</div>
				</div>
			</Modal.Body>
			<Modal.Footer>
				<Button type='button' variant='secondary'>
					<Button.Text>Cancel</Button.Text>
				</Button>
				<Button type='button'>
					<Button.Text>Create link</Button.Text>
				</Button>
			</Modal.Footer>
		</DialogFrame>
	);
}

const QR_LOGO_RATIO = 0.22;

/** A link's QR code with the colors and logo of its style, as `QrImage` draws it. */
function QrImage({ value, foreground, background, logo, size }: { value: string; foreground: string; background: string; logo?: string; size: number }) {
	const logoSize = Math.round(size * QR_LOGO_RATIO);
	return (
		<QRCodeSVG
			bgColor={background}
			className='size-full'
			fgColor={foreground}
			imageSettings={logo ? { excavate: true, height: logoSize, src: logo, width: logoSize } : undefined}
			level={logo ? 'H' : 'M'}
			marginSize={4}
			size={size}
			value={value}
		/>
	);
}

/** The "Customize QR code" dialog: the live preview next to the color pickers and the logo field. */
export function QrStyleMockup() {
	const [foreground, setForeground] = useState('#1d4ed8');
	const [background, setBackground] = useState('#ffffff');

	return (
		<DialogFrame className='max-w-2xl'>
			<Modal.Header>
				<Modal.Title>Customize QR code</Modal.Title>
				<Modal.Description>/launch</Modal.Description>
			</Modal.Header>
			<Modal.Body>
				<div className='grid gap-6 sm:grid-cols-[auto_1fr]'>
					<div className='flex items-start justify-center'>
						<div className='size-48 overflow-hidden rounded-lg border border-border'>
							<QrImage background={background} foreground={foreground} logo='/useshortly-logo.png' size={192} value='https://go.acme.com/launch' />
						</div>
					</div>
					<div className='flex flex-col gap-4'>
						<ColorField label='Code color' onChange={setForeground} value={foreground} />
						<ColorField label='Background color' onChange={setBackground} value={background} />
						<Input>
							<Input.Label>Logo (optional)</Input.Label>
							<Input.Field autoComplete='off' defaultValue='https://acme.com/logo.png' inputMode='url' />
						</Input>
					</div>
				</div>
			</Modal.Body>
			<Modal.Footer>
				<Button type='button' variant='ghost'>
					<Button.Icon icon={RotateCcw} />
					<Button.Text>Use default</Button.Text>
				</Button>
				<Button type='button'>
					<Button.Text>Save style</Button.Text>
				</Button>
			</Modal.Footer>
		</DialogFrame>
	);
}

function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
	return (
		<div className='flex flex-col gap-1.5'>
			<span className='font-medium font-primary text-foreground text-sm'>{label}</span>
			<ColorPicker onValueChange={onChange} value={value}>
				<ColorPicker.Trigger aria-label={label} />
				<ColorPicker.Content aria-label={label} className='z-[1000]'>
					<ColorPicker.Gradient />
					<div className='flex items-center gap-2'>
						<ColorPicker.HexField />
						<ColorPicker.EyeDropper />
					</div>
				</ColorPicker.Content>
			</ColorPicker>
		</div>
	);
}

/** One tile of the QR Codes gallery. */
export function QrCardMockup({ code, origin, foreground, background, logo }: { code: string; origin: string; foreground: string; background: string; logo?: string }) {
	return (
		<figure className='flex flex-col gap-3'>
			<div className='flex aspect-square items-center justify-center rounded-2xl border border-border p-4' style={{ backgroundColor: background }}>
				<QrImage background={background} foreground={foreground} logo={logo} size={256} value={`https://go.acme.com/${code}`} />
			</div>
			<figcaption className='flex items-start justify-between gap-2'>
				<div className='min-w-0'>
					<p className='truncate font-primary font-semibold text-foreground text-sm'>go.acme.com/{code}</p>
					<p className='truncate font-primary text-muted-foreground text-xs'>{origin}</p>
				</div>
				<div className='-mr-1.5 flex shrink-0 gap-0.5'>
					<Button aria-label='Customize QR code' size='icon' title='Customize QR code' variant='ghost'>
						<Button.Icon icon={Palette} />
					</Button>
					<Button aria-label='Download PNG' size='icon' title='Download PNG' variant='ghost'>
						<Button.Icon icon={Download} />
					</Button>
				</div>
			</figcaption>
		</figure>
	);
}

/**
 * The default unlock page a visitor sees (internal/adapter/http/handler/unlock.html) with the footer the API adds.
 * Its styles are the page's own, so it does not use the app components.
 */
export function UnlockPageMockup() {
	return (
		<div className='flex w-full max-w-[380px] flex-col items-center' style={{ fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif' }}>
			<main className='w-full rounded-[8px] border border-white/60 bg-white/55 px-6 py-7 text-[#0a0a0a] shadow-[0_30px_80px_-20px_rgb(0_0_0/0.35)] backdrop-blur-2xl backdrop-saturate-150'>
				<h1 className='mb-1 font-semibold text-xl leading-[1.3]'>This link is protected</h1>
				<p className='mb-5 text-black/64 text-sm'>Enter the password to continue.</p>
				<label className='mb-1.5 block font-medium text-sm' htmlFor='unlock-mockup-password'>
					Password
				</label>
				<input
					autoComplete='off'
					className='block w-full rounded-[6px] border border-black/10 bg-white/60 px-3 py-2 text-sm outline-0 transition-colors focus:border-[#0a0a0a]'
					defaultValue='launch-2026'
					id='unlock-mockup-password'
					type='password'
				/>
				<button
					className='mt-3.5 flex w-full items-center justify-center rounded-[8px] bg-[#0a0a0a] px-4 py-2 font-medium text-sm text-white leading-none transition-opacity hover:opacity-85'
					type='button'
				>
					Continue
				</button>
			</main>
			<div className='mt-6 w-full rounded-[8px] border border-white/60 bg-white/70 backdrop-blur-xl px-4 py-3 text-center text-[#444] text-[13px] leading-[1.5]'>
				This link was shared by <strong>Acme Inc.</strong> <span className='text-[#0b5cd5] underline'>Report abuse</span>
			</div>
		</div>
	);
}

/** A table in a mockup never scrolls: what does not fit is clipped by its frame, like a screenshot. */
export const STATIC_TABLE = '[&>div]:overflow-hidden';

interface CampaignRow {
	channels: number;
	createdAt: string;
	description?: string;
	links: number;
	name: string;
}

const CAMPAIGNS: CampaignRow[] = [
	{ channels: 4, createdAt: '2026-11-03T14:20:00Z', description: 'Product launch, first week of December', links: 12, name: 'launch-week' },
	{ channels: 3, createdAt: '2026-10-21T09:05:00Z', description: 'Deals for the holiday season', links: 8, name: 'black-friday' },
	{ channels: 2, createdAt: '2026-09-12T17:40:00Z', description: 'Monthly product updates', links: 24, name: 'newsletter' },
	{ channels: 5, createdAt: '2026-08-30T11:15:00Z', links: 6, name: 'webinar-q3' },
];

/** The Campaigns page: the table of campaigns with their channels and links. */
export function CampaignsMockup() {
	const columns: ColumnDef<DataTableFeatures, CampaignRow>[] = [
		{
			cell: ({ row }) => (
				<div className='min-w-0'>
					<p className='truncate font-medium'>{row.original.name}</p>
					{row.original.description && <p className='truncate text-muted-foreground text-xs'>{row.original.description}</p>}
				</div>
			),
			header: 'Campaign',
			id: 'name',
			size: 240,
		},
		{ cell: ({ row }) => row.original.channels, header: 'Channels', id: 'channels', size: 90 },
		{ cell: ({ row }) => row.original.links, header: 'Links', id: 'links', size: 70 },
		{ cell: ({ row }) => dateTime(row.original.createdAt), header: 'Created', id: 'createdAt', size: 170 },
		{
			cell: () => (
				<div className='flex justify-end gap-1'>
					<Button aria-label='Edit campaign' size='icon' variant='ghost'>
						<Button.Icon icon={Pencil} />
					</Button>
					<Button aria-label='Delete campaign' size='icon' variant='ghost'>
						<Button.Icon icon={Trash2} />
					</Button>
				</div>
			),
			header: '',
			id: 'actions',
			size: 90,
		},
	];

	return (
		<Page.Root className='py-3 sm:py-3' size='full'>
			<Page.Header>
				<div>
					<Page.Title>Campaigns</Page.Title>
					<Page.Description>Group links by initiative and compare how each channel performs.</Page.Description>
				</div>
				<Page.Actions>
					<Button>
						<Button.Icon icon={Plus} />
						<Button.Text>New campaign</Button.Text>
					</Button>
				</Page.Actions>
			</Page.Header>
			<Page.Body>
				<DataTable className={STATIC_TABLE} columns={columns} data={CAMPAIGNS} />
			</Page.Body>
		</Page.Root>
	);
}

interface DomainRow {
	createdAt: string;
	host: string;
	record?: string;
	verified: boolean;
	verifiedAt?: string;
}

const DOMAINS: DomainRow[] = [
	{ createdAt: '2026-10-02T10:12:00Z', host: 'go.acme.com', verified: true, verifiedAt: '2026-10-02T10:31:00Z' },
	{ createdAt: '2026-11-18T16:48:00Z', host: 'links.acme.com', record: 'TXT _useshortly-verify.links.acme.com useshortly-verify=8f3a1c92e7b04d55a6c1e0b2d94f7a31', verified: false },
	{ createdAt: '2026-11-25T08:02:00Z', host: 'acme.link', verified: true, verifiedAt: '2026-11-25T08:20:00Z' },
	{ createdAt: '2026-11-26T13:37:00Z', host: 'go.acme.dev', record: 'TXT _useshortly-verify.go.acme.dev useshortly-verify=c41e9b07d2a85f3e6b19a0d4e7c2f851', verified: false },
	{ createdAt: '2026-11-27T09:14:00Z', host: 'share.acme.com', verified: true, verifiedAt: '2026-11-27T09:26:00Z' },
	{ createdAt: '2026-11-28T18:05:00Z', host: 'acme.to', verified: true, verifiedAt: '2026-11-28T18:41:00Z' },
	{ createdAt: '2026-11-30T07:52:00Z', host: 'promo.acme.com', record: 'TXT _useshortly-verify.promo.acme.com useshortly-verify=5d0a7e3f91c64b28e0f7a1c9b3d6e240', verified: false },
];

/** The Domains page: each domain with its verification status and the TXT record still to add. */
export function DomainsMockup() {
	const columns: ColumnDef<DataTableFeatures, DomainRow>[] = [
		{ cell: ({ row }) => <span className='font-medium'>{row.original.host}</span>, header: 'Domain', id: 'host', size: 150 },
		{
			cell: ({ row }) => (
				<Badge variant={row.original.verified ? 'success' : 'warning'}>
					<Badge.Text>{row.original.verified ? 'Verified' : 'Pending'}</Badge.Text>
				</Badge>
			),
			header: 'Status',
			id: 'status',
			size: 100,
		},
		{
			cell: ({ row }) =>
				row.original.verified || !row.original.record ? (
					dateTime(row.original.verifiedAt ?? row.original.createdAt)
				) : (
					<code className='block max-w-64 truncate font-mono text-xs' title={row.original.record}>
						{row.original.record}
					</code>
				),
			header: 'DNS record',
			id: 'record',
			size: 280,
		},
		{
			cell: ({ row }) => (
				<div className='flex justify-end gap-1'>
					{!row.original.verified && (
						<Button aria-label='Verify domain' size='icon' variant='ghost'>
							<Button.Icon icon={BadgeCheck} />
						</Button>
					)}
					<Button aria-label='Delete domain' size='icon' variant='ghost'>
						<Button.Icon icon={Trash2} />
					</Button>
				</div>
			),
			header: '',
			id: 'actions',
			size: 90,
		},
	];

	return (
		<Page.Root className='py-3 sm:py-3' size='full'>
			<Page.Header>
				<div>
					<Page.Title>Domains</Page.Title>
					<Page.Description>Use your own domain for short links.</Page.Description>
				</div>
				<Page.Actions>
					<Button>
						<Button.Icon icon={Plus} />
						<Button.Text>Add domain</Button.Text>
					</Button>
				</Page.Actions>
			</Page.Header>
			<Page.Body>
				<DataTable className={STATIC_TABLE} columns={columns} data={DOMAINS} />
			</Page.Body>
		</Page.Root>
	);
}

interface MemberRow {
	email: string;
	name: string;
	role: 'Owner' | 'Admin';
}

const MEMBERS: MemberRow[] = [
	{ email: 'john.doe@acme.com', name: 'John Doe', role: 'Owner' },
	{ email: 'maria.lopez@acme.com', name: 'María López', role: 'Admin' },
	{ email: 'kenji.sato@acme.com', name: 'Kenji Sato', role: 'Admin' },
	{ email: 'amara.okafor@acme.com', name: 'Amara Okafor', role: 'Admin' },
];

/** The Users page: the members of the organization and their roles. */
export function MembersMockup() {
	const columns: ColumnDef<DataTableFeatures, MemberRow>[] = [
		{
			cell: ({ row }) => (
				<div className='flex items-center gap-3'>
					<Avatar size='sm'>
						<div className='absolute inset-0 flex items-center justify-center bg-muted text-muted-foreground'>{row.original.name.slice(0, 2).toUpperCase()}</div>
					</Avatar>
					<span className='font-medium'>{row.original.name}</span>
				</div>
			),
			header: 'Name',
			id: 'name',
			size: 160,
		},
		{
			cell: ({ row }) => (
				<Badge variant={row.original.role === 'Owner' ? 'success' : 'default'}>
					<Badge.Text>{row.original.role}</Badge.Text>
				</Badge>
			),
			header: 'Role',
			id: 'role',
			size: 80,
		},
		{ cell: ({ row }) => row.original.email, header: 'Email', id: 'email', size: 180 },
	];

	return (
		<Page.Root className='py-3 sm:py-3' size='full'>
			<Page.Header>
				<div>
					<Page.Title>Users</Page.Title>
					<Page.Description>People with access to this organization.</Page.Description>
				</div>
				<Page.Actions>
					<Button>
						<Button.Icon icon={Plus} />
						<Button.Text>Add user</Button.Text>
					</Button>
				</Page.Actions>
			</Page.Header>
			<Page.Body>
				<DataTable className={STATIC_TABLE} columns={columns} data={MEMBERS} />
			</Page.Body>
		</Page.Root>
	);
}
